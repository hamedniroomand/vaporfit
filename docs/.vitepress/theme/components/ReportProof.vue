<script setup lang="ts">
  // A part of the report of `test/fixtures/shadcn`, as the log of the weather station, with
  // circles and notes in amber.
  // The lines are the lines that vaporfit printed. The notes come from the page
  // "Verdicts and findings". A pointer on a note shows its mark in the line, and the reverse.
  import { CornerDownRight } from '@lucide/vue';
  import { ref } from 'vue';

  type Part = string | { text: string; tone?: 'danger' | 'warning'; mark?: boolean };

  const LINES: { parts: Part[]; note?: string }[] = [
    { parts: ['vaporfit 0.0.0'] },
    { parts: ['vue 3.6.0-rc.14'] },
    { parts: ['data 2026-11-12'] },
    { parts: ['components 4'] },
    {
      parts: [{ text: 'interop', mark: true }, ' 3 ready 1 blocked 0 unknown'],
      note: 'Each component gets an interop verdict and a pure verdict.',
    },
    { parts: ['pure 0 ready 4 blocked 0 unknown'] },
    { parts: [''] },
    {
      parts: [
        { text: 'error', tone: 'danger' },
        ' ',
        { text: 'silent', tone: 'warning', mark: true },
        ' vf_30bf4dc5fc',
      ],
      note: 'The failure type.',
    },
    {
      parts: [
        'as-child does not pass attributes or listeners to the child in a Vapor component. ',
        { text: 'Vue 3.6.0-rc.15 fixes this.', mark: true },
      ],
      note: 'The first Vue version with a fix.',
    },
    {
      parts: [{ text: 'src/pages/Home.vue:8:10', mark: true }],
      note: 'The file, the line and the column.',
    },
    { parts: [{ text: 'reka-ui/as-child', mark: true }], note: 'The rule.' },
    {
      parts: [
        'chain ',
        { text: 'src/pages/Home.vue > src/components/ui/dialog/Dialog.vue > reka-ui', mark: true },
      ],
      note: 'The path from your component to the cause.',
    },
    {
      parts: ['package ', { text: 'reka-ui 2.11.0', mark: true }],
      note: 'The library and its version.',
    },
  ];

  const active = ref<number | null>(null);
</script>

<template>
  <figure class="report">
    <figcaption class="head">
      <span
        class="lights"
        aria-hidden="true"
        ><i /><i /><i
      /></span>
      <span>A part of the report of test/fixtures/shadcn</span>
    </figcaption>
    <div class="body">
      <div
        v-for="(line, index) in LINES"
        :key="index"
        :class="['line', { annotated: line.note, active: active === index }]"
        @pointerenter="line.note && (active = index)"
        @pointerleave="active = null"
      >
        <span
          class="number"
          aria-hidden="true"
          >{{ index + 1 }}</span
        >
        <code class="text"
          ><template
            v-for="(part, key) in line.parts"
            :key="key"
            ><template v-if="typeof part === 'string'">{{ part }}</template
            ><span
              v-else
              :class="[part.tone && `tone-${part.tone}`, { mark: part.mark }]"
              >{{ part.text }}</span
            ></template
          ></code
        >
        <template v-if="line.note">
          <span
            class="leader"
            aria-hidden="true"
          />
          <span class="note">
            <CornerDownRight
              class="note-icon"
              aria-hidden="true"
            />
            {{ line.note }}
          </span>
        </template>
      </div>
    </div>
  </figure>
</template>

<style scoped>
  .report {
    margin: 0;
    overflow: hidden;
    background: linear-gradient(180deg, #18143f, #110e30);
    border: 1px solid var(--border);
    border-radius: 22px;
    box-shadow:
      0 40px 80px -50px rgb(0 0 0 / 0.8),
      inset 0 1px 0 rgb(255 255 255 / 0.05);
    container-type: inline-size;
  }

  .head {
    display: flex;
    gap: 0.9rem;
    align-items: center;
    padding: 0.85rem 1.25rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--faint);
    border-bottom: 1px solid var(--border);
  }

  /* Three small lights of the station: the third one is the lantern. */
  .lights {
    display: inline-flex;
    gap: 0.35rem;
  }

  .lights i {
    width: 0.5rem;
    height: 0.5rem;
    background: rgb(196 184 255 / 0.25);
    border-radius: 50%;
  }

  .lights i:last-child {
    background: var(--vf-lantern);
    box-shadow: 0 0 0.5rem rgb(245 166 35 / 0.7);
  }

  .body {
    padding-block: 1rem;
  }

  .line {
    display: grid;
    grid-template-columns: 2.75rem minmax(0, 1fr);
    column-gap: 0.75rem;
    align-items: start;
    padding-right: 1.25rem;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    line-height: 1.6rem;
  }

  .number {
    padding-right: 0.25rem;
    font-size: 0.6875rem;
    color: color-mix(in oklab, var(--faint) 70%, transparent);
    text-align: right;
    border-right: 1px solid var(--border);
    user-select: none;
  }

  .text {
    min-height: 1.6rem;
    padding: 0;
    font: inherit;
    color: var(--foreground);
    white-space: pre-wrap;
    background: none;
    border: 0;
    overflow-wrap: anywhere;
  }

  .tone-danger {
    color: var(--wx-storm);
  }

  .tone-warning {
    color: var(--wx-partly);
  }

  /* The circle of a proofreader around the part that a note is about. */
  .mark {
    padding: 0.08em 0.4em;
    margin-inline: -0.15em;
    border: 1.5px solid color-mix(in oklab, var(--vf-lantern) 70%, transparent);
    border-radius: 999px;
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
    transition: background-color 0.18s ease;
  }

  .note {
    display: flex;
    grid-column: 2;
    gap: 0.4rem;
    align-items: flex-start;
    margin: 0.1rem 0 0.6rem;
    font-family: var(--font-sans);
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1.35;
    color: var(--vf-glow);
    transition: color 0.18s ease;
  }

  .note-icon {
    width: 0.9rem;
    height: 0.9rem;
    flex: none;
    margin-top: 0.05rem;
  }

  .leader {
    display: none;
  }

  .line.active .mark {
    background: color-mix(in oklab, var(--vf-lantern) 16%, transparent);
  }

  /* In a wide frame the notes stand in the right margin, at the end of a dashed leader. */
  @container (min-width: 50rem) {
    .line {
      grid-template-columns: 2.75rem minmax(0, 1fr) 3rem 15.5rem;
    }

    .leader {
      display: block;
      align-self: start;
      height: 0.8rem;
      border-bottom: 1px dashed color-mix(in oklab, var(--vf-lantern) 50%, transparent);
      transition: border-color 0.18s ease;
    }

    .note {
      grid-column: 4;
      margin: 0.15rem 0 0;
    }

    .note-icon {
      display: none;
    }

    .line.active .leader {
      border-bottom-style: solid;
      border-color: var(--vf-lantern);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .mark,
    .note,
    .leader {
      transition: none;
    }
  }
</style>
