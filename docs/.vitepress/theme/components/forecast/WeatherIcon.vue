<script setup lang="ts">
  // One of the four weather icons: clear, partly cloudy, storm and fog. A 24 grid, a 1.75 stroke
  // with round ends, `currentColor`, and a light fill inside the shapes. The size is 1em; pass
  // `width` and `height` to change it, also inside another SVG.
  import { useId } from 'vue';

  import type { Verdict } from './types';

  defineProps<{ verdict: Verdict }>();

  // The sun of "partly cloudy" stops where the cloud starts.
  const cut = `wx-cut-${useId()}`;
  const CLOUD =
    'M8.6 20.6h9.6a4.1 4.1 0 0 0 .5-8.17 5.6 5.6 0 0 0-10.7-.9A4.55 4.55 0 0 0 8.6 20.6z';
</script>

<template>
  <svg
    class="wx"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="verdict === 'ready'">
      <circle
        cx="12"
        cy="12"
        r="4.3"
        fill="currentColor"
        fill-opacity=".18"
      />
      <path
        d="M12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.35 5.35l1.5 1.5M17.15 17.15l1.5 1.5M5.35 18.65l1.5-1.5M17.15 6.85l1.5-1.5"
      />
    </template>
    <template v-else-if="verdict === 'partial'">
      <mask :id="cut">
        <rect
          width="24"
          height="24"
          fill="#fff"
        />
        <path
          :d="CLOUD"
          fill="#000"
          stroke="#000"
          stroke-width="3.4"
        />
      </mask>
      <g :mask="`url(#${cut})`">
        <circle
          cx="8.6"
          cy="8.6"
          r="3.3"
          fill="currentColor"
          fill-opacity=".18"
        />
        <path d="M8.6 2.2v1.3M2.2 8.6h1.3M4.05 4.05l.95.95M13.15 4.05l-.95.95M4.05 13.15l.95-.95" />
      </g>
      <path
        :d="CLOUD"
        fill="currentColor"
        fill-opacity=".18"
      />
    </template>
    <template v-else-if="verdict === 'blocked'">
      <path
        d="M7.2 15.6h10.2a4.2 4.2 0 0 0 .5-8.37 5.8 5.8 0 0 0-11.1-.95A4.7 4.7 0 0 0 7.2 15.6z"
        fill="currentColor"
        fill-opacity=".18"
      />
      <path d="M12.9 13.4l-2.6 4.3h3.4l-2.5 4.3" />
    </template>
    <template v-else>
      <path d="M5.2 12.4a4.6 4.6 0 0 1 2.4-5.5 5.6 5.6 0 0 1 10.3 1.4 3.6 3.6 0 0 1 1.6 4.1" />
      <path d="M3.4 15.6h13.2M7.4 18.8h13.2M4.6 22h9.8" />
    </template>
  </svg>
</template>

<style scoped>
  .wx {
    flex: none;
    overflow: visible;
  }
</style>
