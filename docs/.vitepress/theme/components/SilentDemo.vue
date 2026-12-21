<script setup lang="ts">
  // Two buttons that show the result of the probe `repros/reka-ui-as-child` with Vue 3.6.0-rc.14.
  import { ref, watch } from 'vue';

  import { useReveal } from '../reveal';

  // The attribute that the Vapor button does not get.
  const ATTRIBUTE = ' aria-haspopup="dialog"';
  const GHOST_MS = 2600;

  const root = ref<HTMLElement | null>(null);
  const reveal = useReveal(root);
  const open = ref(false);
  const clicks = ref(0);
  // When the demo comes into view, the attribute shows for a short time and goes away. Then a
  // caret, the mark of a proofreader, shows the place where it was. Without the animation, the
  // caret shows from the start.
  const ghost = ref(false);
  const marked = ref(true);

  watch(reveal, state => {
    if (state === 'out') {
      marked.value = false;
    }
    if (state === 'in') {
      ghost.value = true;
      setTimeout(() => {
        ghost.value = false;
        marked.value = true;
      }, GHOST_MS);
    }
  });
</script>

<template>
  <figure
    ref="root"
    class="demo"
  >
    <div class="vf-crop proofs">
      <section
        class="proof"
        aria-label="VDOM component"
      >
        <div class="top">
          <code class="source">&lt;script setup&gt;</code>
          <span
            class="plates"
            aria-hidden="true"
            ><i class="c" /><i class="m" /><i class="y" /><i class="k"
          /></span>
        </div>
        <div class="stage">
          <button
            type="button"
            class="try"
            aria-haspopup="dialog"
            :aria-expanded="open"
            @click="open = !open"
          >
            Open dialog
          </button>
          <Transition name="pop">
            <p
              v-if="open"
              class="result is-ok"
            >
              The dialog is open.
            </p>
          </Transition>
        </div>
        <dl class="facts">
          <dt>HTML</dt>
          <dd>&lt;button aria-haspopup="dialog"&gt;</dd>
          <dt>Console</dt>
          <dd>(empty)</dd>
        </dl>
      </section>

      <section
        class="proof"
        aria-label="Vapor component"
      >
        <div class="top">
          <code class="source">&lt;script setup <span class="flag">vapor</span>&gt;</code>
          <!-- The same plates, with one plate missing. -->
          <span
            class="plates"
            aria-hidden="true"
            ><i class="c" /><i class="m missing" /><i class="y" /><i class="k"
          /></span>
        </div>
        <div class="stage">
          <button
            type="button"
            class="try"
            @click="clicks++"
          >
            Open dialog
          </button>
          <Transition name="pop">
            <p
              v-if="clicks > 0"
              class="result is-dead"
              aria-live="polite"
            >
              Clicks: {{ clicks }}. Nothing opens.
            </p>
          </Transition>
        </div>
        <dl class="facts">
          <dt>HTML</dt>
          <dd class="html">
            &lt;button<span
              v-if="ghost"
              class="ghost"
              aria-hidden="true"
              ><span
                v-for="(char, index) in ATTRIBUTE"
                :key="index"
                :style="{ '--i': index }"
                >{{ char }}</span
              ></span
            ><span
              class="slot"
              :data-marked="marked"
              aria-hidden="true"
              ><svg
                class="caret"
                viewBox="0 0 12 9"
              >
                <path d="M1 8 6 1.5 11 8" /></svg></span
            >&gt;<span
              class="note"
              :data-marked="marked"
              >no attribute</span
            >
          </dd>
          <dt>Console</dt>
          <dd>(empty)</dd>
        </dl>
      </section>
    </div>
    <figcaption class="caption">
      <slot />
    </figcaption>
  </figure>
</template>

<style scoped>
  .demo {
    margin: 0;
  }

  .proofs {
    display: grid;
    background: var(--background);
    border: 1px solid var(--border);
  }

  .proof {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: 1.75rem 1.5rem 1.5rem;
  }

  .proof + .proof {
    border-top: 1px solid var(--border);
  }

  @media (min-width: 48rem) {
    .proofs {
      grid-template-columns: 1fr 1fr;
    }

    .proof {
      padding: 2rem 2.25rem 1.75rem;
    }

    .proof + .proof {
      border-top: 0;
      border-left: 1px solid var(--border);
    }

    /* A registration mark sits on the gutter between the two proofs. */
    .proof + .proof::before {
      position: absolute;
      top: -0.5rem;
      left: -0.5rem;
      width: 1rem;
      height: 1rem;
      content: '';
      background: var(--mark);
      -webkit-mask: var(--vf-reg) center / contain no-repeat;
      mask: var(--vf-reg) center / contain no-repeat;
    }
  }

  .top {
    display: flex;
    gap: 1rem;
    align-items: center;
    justify-content: space-between;
  }

  /* The plates of the proof. The Vapor proof has an empty place where a plate should be. */
  .plates {
    display: inline-flex;
    gap: 3px;
  }

  .plates i {
    width: 0.6rem;
    height: 0.6rem;
    background: var(--plate);
  }

  .plates .c {
    --plate: var(--ink-c);
  }

  .plates .m {
    --plate: var(--ink-m);
  }

  .plates .y {
    --plate: var(--ink-y);
  }

  .plates .k {
    --plate: var(--ink-k);
  }

  .plates .missing {
    background: none;
    outline: 1px dashed color-mix(in oklab, var(--ink-m) 70%, transparent);
    outline-offset: -1px;
  }

  .source {
    padding: 0;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    color: var(--muted-foreground);
    background: none;
    border: 0;
  }

  .flag {
    color: var(--brand);
  }

  .stage {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    align-items: flex-start;
    min-height: 4.5rem;
  }

  @media (min-width: 48rem) {
    .stage {
      min-height: 6rem;
    }
  }

  .try {
    height: 2.4rem;
    padding-inline: 1rem;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--foreground);
    cursor: pointer;
    background: var(--background);
    border: 1px solid color-mix(in oklab, var(--foreground) 28%, transparent);
    border-radius: 4px;
    box-shadow: 0 1px 0 color-mix(in oklab, var(--foreground) 10%, transparent);
    transition:
      border-color 0.2s ease,
      transform 0.16s var(--vf-ease);
  }

  .try:hover {
    border-color: var(--foreground);
  }

  .try:active {
    transform: scale(0.97);
  }

  .try:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }

  .result {
    width: 100%;
    margin: 0;
    padding: 0.5rem 0.75rem;
    font-size: 0.875rem;
    border: 1px solid;
    border-radius: 3px;
  }

  .is-ok {
    color: var(--success);
    background: var(--success-tint);
    border-color: var(--success-border);
  }

  .is-dead {
    color: var(--warning);
    background: var(--warning-tint);
    border-color: var(--warning-border);
  }

  .facts {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.75rem 1rem;
    margin: 0;
    padding-top: 1rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    border-top: 1px dashed var(--border);
  }

  .facts dt {
    color: var(--muted-foreground);
  }

  .facts dd {
    margin: 0;
    color: var(--foreground);
  }

  .html {
    white-space: nowrap;
  }

  /* Each character of the attribute goes up and away, then gives its space back. */
  .ghost span {
    display: inline-block;
    width: 1ch;
    white-space: pre;
    color: var(--brand);
    animation: evaporate 1s ease-in both;
    animation-delay: calc(0.8s + var(--i) * 32ms);
  }

  @keyframes evaporate {
    60% {
      width: 1ch;
      opacity: 0;
      filter: blur(3px);
      transform: translateY(-1.2em);
    }

    100% {
      width: 0;
      opacity: 0;
      transform: translateY(-1.2em);
    }
  }

  /* The caret of a proofreader: it marks the place of the missing attribute, under the line. */
  .slot {
    position: relative;
    display: inline-block;
    width: 0.45ch;
  }

  .caret {
    position: absolute;
    top: 0.2em;
    left: 50%;
    width: 0.8rem;
    height: 0.55rem;
    overflow: visible;
    fill: none;
    stroke: var(--ink-m);
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0;
    transform: translateX(-50%) translateY(4px) scale(0.7);
    transform-origin: 50% 0;
    transition:
      opacity 0.25s var(--vf-ease),
      transform 0.35s var(--vf-ease);
  }

  .slot[data-marked='true'] .caret {
    opacity: 1;
    transform: translateX(-50%);
  }

  /* The note in the margin, after a dashed leader. */
  /* It sits on the top of the line, so the sans-serif text does not make the line taller. */
  .note {
    display: inline-flex;
    gap: 0.5rem;
    align-items: center;
    margin-left: 0.6rem;
    vertical-align: top;
    font-family: var(--font-sans);
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--brand);
    opacity: 0;
    transition: opacity 0.3s var(--vf-ease) 0.15s;
  }

  .note::before {
    width: 1.5rem;
    height: 0;
    content: '';
    border-top: 1px dashed currentcolor;
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.4s var(--vf-ease) 0.1s;
  }

  .note[data-marked='true'] {
    opacity: 1;
  }

  .note[data-marked='true']::before {
    transform: none;
  }

  .caption {
    max-width: 46rem;
    margin-top: 1.5rem;
    font-size: 0.875rem;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  .caption :deep(code) {
    padding: 0.1em 0.35em;
    font-size: 0.86em;
    background: var(--muted);
    border: 1px solid var(--border);
    border-radius: 3px;
  }

  .caption :deep(a) {
    font-weight: 600;
    color: var(--brand);
    text-decoration: underline;
    text-underline-offset: 0.22em;
  }

  .pop-enter-active {
    transition:
      opacity 0.22s var(--vf-ease),
      transform 0.22s var(--vf-ease);
  }

  .pop-enter-from {
    opacity: 0;
    transform: translateY(-4px);
  }

  @media (prefers-reduced-motion: reduce) {
    .pop-enter-active,
    .try,
    .caret,
    .note,
    .note::before {
      transition: none;
    }
  }
</style>
