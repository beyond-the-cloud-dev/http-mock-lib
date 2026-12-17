<script setup>
import { computed } from 'vue';
import { useData } from 'vitepress';
import { VPLink } from 'vitepress/theme';

const { page } = useData();
// The skills cover the latest version, so archived home pages don't link to them
const isArchived = computed(() =>
  /^(versions\/)?\d+\.\d+/.test(page.value.relativePath)
);
</script>

<template>
  <div v-if="!isArchived" class="ai-eyebrow">
    <VPLink class="ai-eyebrow-link" href="/ai-skills">
      <span class="tag">AI</span>
      <span>Skills for Claude Code, Cursor and Codex</span>
      <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </VPLink>
  </div>
</template>

<style scoped>
.ai-eyebrow {
  --accent: #00739e;
  --accent-soft: #d9f0fa;
  margin-bottom: 24px;
}

.dark .ai-eyebrow {
  --accent: #7cd0f2;
  --accent-soft: #0b3a4e;
}

.ai-eyebrow-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 6px 18px 6px 8px;
  border: 1px solid var(--vp-c-border);
  border-radius: 22px;
  background: var(--vp-c-bg-soft);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-align: left;
  color: var(--vp-c-text-1);
  transition: border-color 0.2s;
}

.ai-eyebrow-link:hover {
  border-color: var(--accent);
}

.tag {
  flex: none;
  padding: 4px 12px;
  border-radius: 14px;
  background: var(--accent-soft);
  font-weight: 600;
  color: var(--accent);
}

.arrow {
  flex: none;
  width: 16px;
  height: 16px;
  fill: none;
  stroke: var(--accent);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.2s;
}

.ai-eyebrow-link:hover .arrow {
  transform: translateX(3px);
}

@media (prefers-reduced-motion: reduce) {
  .arrow {
    transition: none;
  }
}
</style>
