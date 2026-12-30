<script setup lang="ts">
// Opening block for the showcase pages: the full-width title, an optional
// summary slot below it, and a vertical kanji watermark on the right.
defineProps<{ title: string; glyph: string }>();
</script>

<template>
  <section class="page-header">
    <div class="page-header-title">
      <h1>{{ title }}<span class="hero-star" aria-hidden="true">✦</span></h1>
    </div>
    <div v-if="$slots.default" class="page-header-summary">
      <slot />
    </div>
    <span class="section-glyph" aria-hidden="true">{{ glyph }}</span>
  </section>
</template>

<style scoped>
.page-header {
  position: relative;
  display: grid;
  gap: 24px;
  margin-bottom: clamp(48px, 7vw, 96px);
  padding-bottom: 32px;
  border-bottom: 1px solid var(--line-strong);
}

.page-header-title h1 {
  font-family: var(--display);
  font-size: clamp(52px, 8vw, 128px);
  font-weight: 800;
  letter-spacing: -0.055em;
  line-height: 0.88;
  animation: letter-rise 900ms var(--ease-out) backwards;
}

/* Vertical here, unlike the home sections. Hangs down from the top, and is
   small enough to clear the content below. */
.page-header .section-glyph {
  top: 0;
  bottom: auto;
  font-size: clamp(72px, 9vw, 140px);
  white-space: nowrap;
  writing-mode: vertical-rl;
}

.page-header-summary {
  display: grid;
  gap: 10px;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.6;
}

.page-header-summary :slotted(a) {
  color: var(--ink);
  border-bottom: 1px solid var(--accent);
}

.page-header-summary :slotted(a:hover) {
  color: var(--accent);
}
</style>
