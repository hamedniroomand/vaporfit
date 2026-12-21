<script setup lang="ts">
  // A print control strip: the four process inks, three tints of key and the three overprints.
  // It is decoration only.
  const PATCHES = [
    'var(--ink-c)',
    'var(--ink-m)',
    'var(--ink-y)',
    'var(--ink-k)',
    'color-mix(in oklab, var(--ink-k) 70%, var(--background))',
    'color-mix(in oklab, var(--ink-k) 40%, var(--background))',
    'color-mix(in oklab, var(--ink-k) 15%, var(--background))',
    '#2e3192',
    '#ed1c24',
    '#00a651',
  ];
</script>

<template>
  <span
    class="bar"
    aria-hidden="true"
  >
    <span
      v-for="patch in PATCHES"
      :key="patch"
      :style="{ background: patch }"
    />
  </span>
</template>

<style scoped>
  .bar {
    display: inline-flex;
    gap: 1px;
    padding: 1px;
    vertical-align: middle;
    border: 1px solid var(--border);
  }

  .bar span {
    width: 0.75rem;
    height: 0.75rem;
  }
</style>
