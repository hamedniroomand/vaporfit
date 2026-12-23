<script setup lang="ts">
  // A button that copies a command. The icon turns into a check for a short time after a copy.
  import { Check, Copy } from '@lucide/vue';
  import { onBeforeUnmount, ref } from 'vue';

  const props = defineProps<{ command: string; large?: boolean }>();

  const COPIED_MS = 1600;
  const copied = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy(): Promise<void> {
    await navigator.clipboard.writeText(props.command);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => {
      copied.value = false;
    }, COPIED_MS);
  }

  onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <button
    type="button"
    :class="['command', { large }]"
    @click="copy"
  >
    <span
      class="prompt"
      aria-hidden="true"
      >$</span
    >
    <code>{{ command }}</code>
    <span
      class="icon"
      :data-copied="copied"
      aria-hidden="true"
    >
      <Copy class="glyph copy" />
      <Check class="glyph check" />
    </span>
    <span
      class="sr-only"
      aria-live="polite"
      >{{ copied ? 'Copied' : 'Copy the command' }}</span
    >
  </button>
</template>

<style scoped>
  /* A pill of glass on the evening sky. */
  .command {
    display: inline-flex;
    gap: 0.75rem;
    align-items: center;
    height: 3rem;
    padding-inline: 1.15rem 0.45rem;
    font-family: var(--font-mono);
    font-size: 0.9375rem;
    color: #f6f1ff;
    cursor: pointer;
    background: rgb(14 10 36 / 0.55);
    border: 1px solid rgb(255 255 255 / 0.16);
    border-radius: 999px;
    backdrop-filter: blur(8px);
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease,
      transform 0.16s var(--vf-ease);
  }

  .command:hover {
    background: rgb(14 10 36 / 0.7);
    border-color: rgb(255 210 140 / 0.5);
  }

  .command:active {
    transform: scale(0.97);
  }

  .command:focus-visible {
    outline: 2px solid var(--vf-lantern);
    outline-offset: 3px;
  }

  .command code {
    padding: 0;
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
  }

  .prompt {
    color: var(--vf-glow);
  }

  /* The two icons sit on top of each other. The check comes in as the copy icon goes out. */
  .icon {
    display: grid;
    width: 2.125rem;
    height: 2.125rem;
    color: #ddd5f5;
    background: rgb(255 255 255 / 0.08);
    border-radius: 999px;
    place-items: center;
  }

  .glyph {
    grid-area: 1 / 1;
    width: 1rem;
    height: 1rem;
    transition:
      opacity 0.18s var(--vf-ease),
      transform 0.18s var(--vf-ease),
      filter 0.18s var(--vf-ease);
  }

  .check {
    color: var(--wx-clear);
    opacity: 0;
    filter: blur(2px);
    transform: scale(0.6);
  }

  [data-copied='true'] .copy {
    opacity: 0;
    filter: blur(2px);
    transform: scale(0.6);
  }

  [data-copied='true'] .check {
    opacity: 1;
    filter: none;
    transform: none;
  }

  .large {
    height: 3.5rem;
    padding-inline: 1.4rem 0.55rem;
    font-size: 1.0625rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .command,
    .glyph {
      transition: none;
    }
  }
</style>
