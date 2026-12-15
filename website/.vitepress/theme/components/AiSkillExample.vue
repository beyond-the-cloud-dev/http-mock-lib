<script setup>
import { computed, ref } from 'vue';
import { useData } from 'vitepress';
import { VPLink } from 'vitepress/theme';
import { data } from '../ai-skill-example.data.mjs';

const { page } = useData();
// The skills cover the latest version, so archived home pages don't show them
const isArchived = computed(() =>
  /^(versions\/)?\d+\.\d+/.test(page.value.relativePath)
);

const active = ref(0);
const copied = ref(false);
const example = computed(() => data.examples[active.value]);
const command = computed(
  () => `npx skills add beyond-the-cloud-dev/${example.value.repo}`
);
let timer;

function show(index) {
  active.value = index;
  copied.value = false;
}

async function copy() {
  try {
    await navigator.clipboard.writeText(command.value);
  } catch {
    return;
  }
  copied.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (copied.value = false), 1600);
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

      <p class="prompt"><span>You ask: </span>{{ example.prompt }}</p>

      <div class="panels">
        <div class="panel">
          <h3 class="panel-title">Standard Apex</h3>
          <div class="vp-doc" v-html="example.before"></div>
        </div>
        <div class="panel with-skill">
          <h3 class="panel-title">With the {{ example.library }} skill</h3>
          <div class="vp-doc" v-html="example.after"></div>
        </div>
      </div>

      <div class="actions">
        <div class="command">
          <code><span aria-hidden="true">$ </span>{{ command }}</code>
          <button type="button" aria-label="Copy the command" @click="copy">
            <span aria-live="polite">{{ copied ? 'Copied' : 'Copy' }}</span>
          </button>
        </div>
        <VPLink class="more" href="/ai-skills">
          See the skills <span aria-hidden="true">→</span>
        </VPLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ai-skills {
  --accent: #00739e;
  --accent-soft: #d9f0fa;
  --line: var(--vp-c-border);
  padding: 0 24px 64px;
}

.dark .ai-skills {
  --accent: #7cd0f2;
  --accent-soft: #0b3a4e;
}

.container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 1152px;
  margin: 0 auto;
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

.ai-skills .prompt {
  margin: 0;
  padding: 16px 20px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  font-size: 16px;
  line-height: 26px;
  color: var(--vp-c-text-1);
}

.prompt span {
  color: var(--vp-c-text-2);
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

.ai-skills .panel-title {
  margin: 0;
  padding: 14px 20px;
  border-bottom: 1px solid var(--line);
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

/* Placed in the page content, which has its own side padding */
.vp-doc .ai-skills {
  padding: 64px 0 0;
}

@media (min-width: 640px) {
  .ai-skills {
    padding: 0 48px 64px;
  }
}

@media (min-width: 960px) {
  .ai-skills {
    padding: 0 64px 64px;
  }

  .panels {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
