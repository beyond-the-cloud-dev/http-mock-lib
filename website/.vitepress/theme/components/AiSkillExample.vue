<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { useData } from 'vitepress';
import { VPLink } from 'vitepress/theme';
import { data } from '../ai-skill-example.data.mjs';

const { page } = useData();
// The skills cover the latest version, so archived pages don't show them
const isArchived = computed(() =>
  /^(versions\/)?\d+\.\d+/.test(page.value.relativePath)
);

const active = ref(0);
const copied = ref(false);
const example = computed(() => data.examples[active.value]);
const command = computed(
  () => `npx skills add beyond-the-cloud-dev/${example.value.repo}`
);
let copyTimer;

// The server renders the finished run, so the code is there without JavaScript
const step = ref('done');
const ready = ref({ before: true, after: true });
const box = ref(null);
const isWaiting = computed(() => ['empty', 'sending'].includes(step.value));
const isRunning = computed(() => !['empty', 'done'].includes(step.value));
const panels = computed(() =>
  ['before', 'after'].map(key => ({
    key,
    title:
      key === 'after'
        ? `With the ${example.value.library} skill`
        : 'Standard Apex',
    skill: key === 'after' ? example.value.skill : null,
    ready: ready.value[key],
    style: { '--lines': example.value[key].lines },
    ...example.value[key]
  }))
);

const LINE_MS = 90;
let timers = [];
let isCalm = false;

const later = (ms, run) => timers.push(setTimeout(run, ms));

function clear() {
  timers.forEach(clearTimeout);
  timers = [];
}

function empty() {
  step.value = 'empty';
  ready.value = { before: false, after: false };
}

function finish() {
  clear();
  step.value = 'done';
  ready.value = { before: true, after: true };
}

function play() {
  clear();
  if (isCalm) {
    finish();
    return;
  }

  const writing = key => example.value[key].lines * LINE_MS;

  empty();
  step.value = 'sending';
  later(300, () => (step.value = 'thinking'));
  later(1500, () => (step.value = 'reasoning'));
  later(2800, () => {
    step.value = 'writing';
    later(writing('before'), () => (ready.value.before = true));
    later(writing('after'), () => (ready.value.after = true));
    later(Math.max(writing('before'), writing('after')) + 50, finish);
  });
}

// Plays once, when the whole prompt is on the screen
function watchScroll() {
  if (!box.value) return;

  const top = box.value.getBoundingClientRect().top;

  if (document.documentElement.scrollHeight <= window.innerHeight + 1) {
    finish();
  } else if (top < window.innerHeight * 0.85) {
    stopWatching();
    play();
  } else if (top < window.innerHeight && step.value === 'done') {
    empty();
  }
}

function stopWatching() {
  window.removeEventListener('scroll', watchScroll);
  window.removeEventListener('resize', watchScroll);
}

onMounted(() => {
  isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isCalm) return;

  window.addEventListener('scroll', watchScroll, { passive: true });
  window.addEventListener('resize', watchScroll);
  watchScroll();
});

onBeforeUnmount(() => {
  stopWatching();
  clear();
  clearTimeout(copyTimer);
});

function playOrSkip() {
  stopWatching();
  if (isRunning.value) finish();
  else play();
}

async function show(index) {
  stopWatching();
  clear();
  if (!isCalm) empty();
  active.value = index;
  copied.value = false;
  await nextTick();
  play();
}

async function copy() {
  try {
    await navigator.clipboard.writeText(command.value);
  } catch {
    return;
  }
  copied.value = true;
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => (copied.value = false), 1600);
  window.gtag?.('event', 'copy_skill_install', {
    library: example.value.repo
  });
}
</script>

<template>
  <section v-if="!isArchived" class="ai-skills" aria-labelledby="ai-skills">
    <div class="container">
      <div>
        <h2 id="ai-skills" class="title">{{ data.title }}</h2>
        <p class="intro">{{ data.intro }}</p>
      </div>

      <div class="actions">
        <div class="command">
          <code><span aria-hidden="true">$ </span>{{ command }}</code>
          <button type="button" aria-label="Copy the command" @click="copy">
            <span aria-live="polite">{{ copied ? 'Copied' : 'Copy' }}</span>
          </button>
        </div>
        <VPLink class="more" :href="data.installLink">
          How to install <span aria-hidden="true">→</span>
        </VPLink>
      </div>

      <div
        v-if="data.examples.length > 1"
        class="tabs"
        role="group"
        aria-label="Example"
      >
        <button
          v-for="(item, index) in data.examples"
          :key="item.repo"
          type="button"
          class="tab"
          :aria-pressed="index === active"
          @click="show(index)"
        >
          {{ item.label }}
        </button>
      </div>

      <div ref="box" class="prompt" :class="{ sending: step === 'sending' }">
        <p>{{ example.prompt }}</p>
        <div class="prompt-bar">
          <span class="agent">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="8" width="16" height="11" rx="3" />
              <path d="M12 8V4.5M9 13v1.5M15 13v1.5M2 12.5v2.5M22 12.5v2.5" />
              <circle cx="12" cy="3.5" r="1" />
            </svg>
            Your AI agent
          </span>
          <button
            type="button"
            class="play"
            :class="{ running: isRunning }"
            :aria-label="isRunning ? 'Skip to the code' : 'Play the example'"
            @click="playOrSkip"
          >
            <svg class="icon solid" viewBox="0 0 24 24" aria-hidden="true">
              <path v-if="isRunning" d="M6 6v12l9-6zM19 6v12" />
              <path v-else d="M8 5.5v13l10.5-6.5z" />
            </svg>
            {{ isRunning ? 'Skip' : 'Play' }}
          </button>
        </div>
      </div>

      <div class="panels" :class="[step, { waiting: isWaiting }]">
        <div
          v-for="panel in panels"
          :key="panel.key"
          class="panel"
          :class="{ 'with-skill': panel.skill }"
          :style="panel.style"
        >
          <div class="panel-head">
            <h3 class="panel-title">{{ panel.title }}</h3>
            <span class="status">
              <svg v-if="panel.ready" class="icon small" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8.5l3.5 3.5L13 4.5" />
              </svg>
              <svg v-else class="icon small spin" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 2a6 6 0 1 1-6 6" />
              </svg>
              {{ panel.ready ? 'Done' : 'Working' }}
            </span>
          </div>

          <div class="talk">
            <div class="skill">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  v-if="panel.skill"
                  d="M5 19.5V5.5A2.5 2.5 0 0 1 7.5 3H19v18H7a2 2 0 0 1 0-4h12"
                />
                <path v-else d="M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0M6 18 18 6" />
              </svg>
              <span v-if="panel.skill">
                Loaded skill <code>{{ panel.skill }}</code>
              </span>
              <span v-else>No skill loaded</span>
            </div>
            <div class="thought">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 5h16v11H10l-4 4v-4H4zM8.5 10.5v.01M12 10.5v.01M15.5 10.5v.01" />
              </svg>
              <p>
                <span v-if="step === 'thinking'" class="pulse">Thinking…</span>
                <span class="reason">{{ panel.thought }}</span>
              </p>
            </div>
          </div>

          <div class="vp-doc" v-html="panel.html"></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ai-skills {
  --accent: #00739e;
  --accent-soft: #d9f0fa;
  --line: var(--vp-c-border);
  margin: 40px 0 48px;
  container-type: inline-size;
}

.dark .ai-skills {
  --accent: #7cd0f2;
  --accent-soft: #0b3a4e;
}

.container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ai-skills .title {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 30px;
  line-height: 38px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--vp-c-text-1);
}

.ai-skills .intro {
  max-width: 720px;
  margin: 8px 0 0;
  font-size: 16px;
  line-height: 26px;
  color: var(--vp-c-text-2);
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tab {
  min-height: 44px;
  padding: 0 18px;
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--vp-c-bg-soft);
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.tab:hover {
  border-color: var(--vp-c-brand-1);
}

.tab[aria-pressed='true'] {
  border-color: var(--vp-c-brand-1);
  background: var(--accent-soft);
}

.icon {
  flex: none;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon.solid {
  fill: currentColor;
  stroke-width: 2;
}

.icon.small {
  width: 14px;
  height: 14px;
  stroke-width: 2;
}

.spin {
  animation: spin 0.8s linear infinite;
}

.prompt {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 16px 16px 20px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.prompt.sending {
  border-color: var(--vp-c-brand-1);
}

.ai-skills .prompt p {
  margin: 0;
  font-size: 18px;
  line-height: 28px;
  color: var(--vp-c-text-1);
}

.prompt-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.agent {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.play {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 96px;
  min-height: 44px;
  padding: 0 18px 0 14px;
  border-radius: 22px;
  background: #00739e;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
}

.play:hover {
  background: #005f83;
}

.play.running {
  background: #4a4e57;
}

.panels {
  display: grid;
  gap: 16px;
}

.panel {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--vp-code-block-bg);
}

.panel.with-skill {
  border-color: var(--vp-c-brand-1);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
  line-height: 20px;
  color: var(--vp-c-text-2);
}

.with-skill .panel-head {
  color: var(--accent);
}

.status {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}

.talk {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
  line-height: 22px;
  color: var(--vp-c-text-2);
}

.skill {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 24px;
}

.ai-skills .skill code {
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--accent-soft);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  overflow-wrap: anywhere;
  color: var(--accent);
}

.thought {
  display: flex;
  gap: 10px;
  min-height: 44px;
}

.thought .icon {
  margin-top: 2px;
}

.ai-skills .thought p {
  position: relative;
  min-width: 0;
  margin: 0;
  line-height: 22px;
  text-wrap: pretty;
}

.pulse {
  position: absolute;
  top: 0;
  left: 0;
  white-space: nowrap;
  font-weight: 500;
  color: var(--vp-c-text-1);
  animation: think 1.2s ease-in-out infinite;
}

/* The reasoning and the code keep their space, so nothing moves while it plays */
.reason {
  background: linear-gradient(var(--vp-c-text-2), var(--vp-c-text-2)) no-repeat
    0 0 / 100% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.done .reason {
  background: none;
  color: inherit;
}

.waiting .reason,
.thinking .reason {
  background-size: 0% 100%;
}

.reasoning .reason {
  transition: background-size 1100ms linear;
}

.waiting .status,
.waiting .skill,
.waiting .thought {
  opacity: 0;
}

.thinking .skill,
.thinking .thought {
  transition: opacity 250ms ease-out;
}

.panel :deep(pre code) {
  clip-path: inset(0 0 0 0);
}

.waiting .panel :deep(pre code),
.thinking .panel :deep(pre code),
.reasoning .panel :deep(pre code) {
  clip-path: inset(0 0 100% 0);
}

.writing .panel :deep(pre code) {
  transition: clip-path calc(var(--lines) * 90ms) steps(var(--lines), end);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes think {
  50% {
    opacity: 0.4;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spin,
  .pulse {
    animation: none;
  }
}

.ai-skills .panel-title {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0;
  color: var(--vp-c-text-2);
}

.ai-skills .with-skill .panel-title {
  color: var(--accent);
}

.panel :deep(div[class*='language-']) {
  margin: 0;
  border-radius: 0;
  background: transparent;
}

.panel :deep(div[class*='language-'] pre) {
  padding: 16px 0;
}

.panel :deep(div[class*='language-'] code) {
  padding: 0 20px;
}

.panel :deep(span.lang) {
  display: none;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
}

.command {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
  padding: 4px 4px 4px 16px;
  border: 1px solid var(--line);
  border-radius: 8px;
}

.ai-skills .command code {
  min-width: 0;
  overflow-x: auto;
  padding: 0;
  background: transparent;
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
  line-height: 24px;
  white-space: nowrap;
  color: var(--vp-c-text-1);
}

.command code span {
  color: var(--vp-c-text-2);
}

.command button {
  flex: none;
  min-width: 76px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 6px;
  background: var(--vp-button-alt-bg);
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-button-alt-text);
}

.command button:hover {
  background: var(--vp-button-alt-hover-bg);
}

.ai-skills .more {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  color: var(--accent);
}

.ai-skills .more:hover {
  text-decoration: underline;
}

@container (min-width: 1000px) {
  .panels {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  /* Fits the longest line of the examples */
  .panel :deep(div[class*='language-'] code) {
    font-size: 12.5px;
  }
}
</style>

<style>
/* The AI Skills page has no outline, so the example gets the full width and the text stays readable */
.ai-skills-page .vp-doc > div > :is(p, ul, ol, div[class*='language-']) {
  max-width: 688px;
}

.ai-skills-page .vp-doc a[href*='/tree/main/skills/'] {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  vertical-align: middle;
  white-space: nowrap;
}

.ai-skills-page .vp-doc a[href*='/tree/main/skills/']::before {
  content: '';
  flex: none;
  width: 18px;
  height: 18px;
  background: currentColor;
  -webkit-mask: var(--github-icon) center / contain no-repeat;
  mask: var(--github-icon) center / contain no-repeat;
  --github-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'/%3E%3C/svg%3E");
}
</style>
