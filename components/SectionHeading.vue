<script setup lang="ts">
// Shared heading: the title and a large kanji watermark on the right.
defineProps<{
  title: string;
  glyph: string;
  as?: "h1" | "h2";
}>();
</script>

<template>
  <header v-reveal class="section-heading">
    <component :is="as ?? 'h2'" class="section-title">{{ title }}</component>
    <span class="section-glyph" aria-hidden="true">{{ glyph }}</span>
  </header>
</template>

<style scoped>
.section-heading {
  position: relative;
  margin-bottom: clamp(36px, 5vw, 64px);
  padding-bottom: 24px;
  border-bottom: 1px solid var(--line-strong);
}

.section-title {
  font-family: var(--display);
  font-size: clamp(44px, 7vw, 104px);
  font-weight: 800;
  letter-spacing: -0.05em;
  line-height: 0.9;
}
</style>
