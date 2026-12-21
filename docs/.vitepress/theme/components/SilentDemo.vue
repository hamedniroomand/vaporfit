<script setup lang="ts">
  // Two buttons that show the result of the probe `repros/reka-ui-as-child` with Vue 3.6.0-rc.14.
  // The VDOM pane has a clear sky. The Vapor pane is in fog: its attribute evaporates and a click
  // does nothing. Plume sits between the panes and reacts to each click.
  import { computed, onBeforeUnmount, ref, watch } from 'vue';

  import { useReveal } from '../reveal';
  import Plume from './forecast/Plume.vue';
  import type { Mood } from './forecast/types';
  import WeatherIcon from './forecast/WeatherIcon.vue';

  // The attribute that the Vapor button does not get.
  const ATTRIBUTE = ' aria-haspopup="dialog"';
  const EVAPORATE_MS = 2600;
  const MOOD_MS = 2200;

  const root = ref<HTMLElement | null>(null);
  const reveal = useReveal(root);
  const open = ref(false);
  const clicks = ref(0);
  // When the demo comes into view, the attribute shows for a short time and evaporates. Then a
  // note shows that it is gone. Without the animation, the note shows from the start.
  const ghost = ref(false);
  const gone = ref(true);
  const reaction = ref<Mood | null>(null);
  let evaporate: ReturnType<typeof setTimeout> | undefined;
  let moodTimer: ReturnType<typeof setTimeout> | undefined;

  const mood = computed<Mood>(() => reaction.value ?? (ghost.value ? 'check' : 'idle'));

  function react(next: Mood): void {
    reaction.value = next;
    clearTimeout(moodTimer);
    moodTimer = setTimeout(() => {
      reaction.value = null;
    }, MOOD_MS);
  }

  function toggleDialog(): void {
    open.value = !open.value;
    if (open.value) {
      react('clear');
    }
  }

  function clickVapor(): void {
    clicks.value += 1;
    react('storm');
  }

  watch(reveal, state => {
    if (state === 'out') {
      gone.value = false;
    }
    if (state === 'in') {
      ghost.value = true;
      clearTimeout(evaporate);
      evaporate = setTimeout(() => {
        ghost.value = false;
        gone.value = true;
      }, EVAPORATE_MS);
    }
  });

  onBeforeUnmount(() => {
    clearTimeout(evaporate);
    clearTimeout(moodTimer);
  });
</script>

<template>
  <figure
    ref="root"
    class="demo"
  >
    <div class="panes">
      <div
        class="demo-plume"
        aria-hidden="true"
      >
        <Plume
          :mood="mood"
          :size="96"
          alive
        />
      </div>

      <section
        class="pane is-clear"
        aria-label="VDOM component"
      >
        <header class="pane-head">
          <code class="source">&lt;script setup&gt;</code>
          <span class="tag">
            <WeatherIcon verdict="ready" />
            Opens the dialog
          </span>
        </header>
        <div class="stage">
          <span
            class="sky"
            aria-hidden="true"
          />
          <button
            type="button"
            class="try"
            aria-haspopup="dialog"
            :aria-expanded="open"
            @click="toggleDialog"
          >
            Open dialog
          </button>
          <div class="slot">
            <Transition name="pop">
              <p
                v-if="open"
                class="result"
              >
                The dialog is open. The button has its attribute and its listener.
              </p>
            </Transition>
          </div>
        </div>
        <dl class="facts">
          <dt>HTML</dt>
          <dd>&lt;button <span class="attr">aria-haspopup="dialog"</span>&gt;</dd>
          <dt>Console</dt>
          <dd>(empty)</dd>
        </dl>
      </section>

      <section
        class="pane is-fog"
        aria-label="Vapor component"
      >
        <header class="pane-head">
          <code class="source">&lt;script setup <em>vapor</em>&gt;</code>
          <span class="tag">
            <WeatherIcon verdict="blocked" />
            Does nothing
          </span>
        </header>
        <div class="stage">
          <span
            class="fog"
            aria-hidden="true"
          />
          <button
            type="button"
            class="try"
            @click="clickVapor"
          >
            Open dialog
          </button>
          <div
            class="slot"
            aria-live="polite"
          >
            <Transition name="pop">
              <p
                v-if="clicks > 0"
                class="result is-dead"
              >
                Clicks: {{ clicks }}. Nothing opens.
              </p>
            </Transition>
          </div>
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
            >&gt;<span
              class="gone"
              :data-gone="gone"
              ><WeatherIcon verdict="unknown" />attribute gone</span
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

  .panes {
    position: relative;
    display: grid;
    gap: 1.1rem;
    margin-top: 5rem;
  }

  @media (min-width: 48rem) {
    .panes {
      grid-template-columns: 1fr 1fr;
    }
  }

  /* Plume sits on the edge between the two panes. */
  .demo-plume {
    position: absolute;
    top: -4.6rem;
    left: 50%;
    z-index: 4;
    width: 6rem;
    transform: translateX(-50%);
    pointer-events: none;
  }

  .pane {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid rgb(196 184 255 / 0.2);
    border-radius: 24px;
  }

  .is-clear {
    --wx: var(--wx-clear);

    background: radial-gradient(120% 90% at 50% 0%, #1f4a5e 0%, #173148 45%, #131033 100%);
  }

  .is-fog {
    --wx: var(--wx-storm);

    background: radial-gradient(120% 90% at 50% 0%, #3a3463 0%, #262150 45%, #131033 100%);
  }

  .pane-head {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
    padding: 1.1rem 1.35rem;
  }

  .source {
    padding: 0;
    font-family: var(--font-mono);
    font-size: 0.875rem;
    color: #f6f1ff;
    background: none;
  }

  .source em {
    font-style: normal;
    color: var(--vf-glow);
  }

  .tag {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    font-size: 0.8125rem;
    color: var(--wx);
    white-space: nowrap;
  }

  .tag svg {
    width: 1.1rem;
    height: 1.1rem;
  }

  .stage {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    align-items: center;
    justify-content: center;
    min-height: 13rem;
    padding: 1.5rem;
  }

  /* The clear sky: a few stars and a new moon. */
  .sky {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(1.2px 1.2px at 10% 18%, #fff, transparent),
      radial-gradient(1px 1px at 24% 40%, rgb(255 255 255 / 0.7), transparent),
      radial-gradient(1px 1px at 38% 13%, rgb(255 255 255 / 0.8), transparent),
      radial-gradient(1.2px 1.2px at 70% 22%, #fff, transparent),
      radial-gradient(1px 1px at 80% 70%, rgb(255 255 255 / 0.6), transparent),
      radial-gradient(1px 1px at 15% 78%, rgb(255 255 255 / 0.5), transparent);
  }

  /* The moon is the shadow of a circle, so only a thin crescent shows. */
  .sky::after {
    position: absolute;
    top: 1.1rem;
    right: 1.6rem;
    width: 1.5rem;
    height: 1.5rem;
    content: '';
    border-radius: 50%;
    box-shadow: inset -0.42rem 0.28rem 0 0 #effff6;
    filter: drop-shadow(0 0 6px rgb(233 255 244 / 0.45));
    transform: rotate(-12deg);
  }

  /* The fog: soft bands that drift. */
  .fog {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(60% 9% at 28% 30%, rgb(207 200 236 / 0.24), transparent),
      radial-gradient(65% 10% at 72% 70%, rgb(207 200 236 / 0.2), transparent),
      radial-gradient(75% 8% at 50% 88%, rgb(207 200 236 / 0.16), transparent);
    animation: drift 14s ease-in-out infinite alternate;
  }

  @keyframes drift {
    to {
      transform: translateX(4%);
    }
  }

  .try {
    position: relative;
    z-index: 1;
    height: 2.875rem;
    padding: 0 1.4rem;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 600;
    color: #271c4d;
    cursor: pointer;
    background: rgb(255 255 255 / 0.92);
    border: 1px solid rgb(255 255 255 / 0.22);
    border-radius: 14px;
    box-shadow: 0 10px 24px -12px rgb(0 0 0 / 0.7);
    transition:
      transform 0.14s var(--vf-ease),
      background-color 0.15s ease;
  }

  .try:hover {
    background: #fff;
  }

  .try:active {
    transform: scale(0.97);
  }

  .try:focus-visible {
    outline: 2px solid var(--vf-lantern);
    outline-offset: 3px;
  }

  /* The result has its place from the start, so the button does not move when it shows. */
  .slot {
    display: grid;
    width: 100%;
    min-height: 4rem;
    place-items: start center;
  }

  .result {
    position: relative;
    z-index: 1;
    max-width: 22rem;
    margin: 0;
    padding: 0.55rem 0.9rem;
    font-size: 0.875rem;
    line-height: 1.45;
    color: #effff6;
    text-align: center;
    background: color-mix(in oklab, var(--wx-clear) 16%, rgb(10 8 30 / 0.6));
    border: 1px solid color-mix(in oklab, var(--wx-clear) 40%, transparent);
    border-radius: 12px;
  }

  .result.is-dead {
    color: #ddd5f5;
    background: rgb(10 8 30 / 0.45);
    border-color: rgb(207 200 236 / 0.25);
  }

  .facts {
    display: grid;
    grid-template-columns: 5rem 1fr;
    gap: 0.5rem 0.75rem;
    margin: 0;
    padding: 1rem 1.35rem 1.2rem;
    font-size: 0.875rem;
    background: rgb(8 6 26 / 0.35);
    border-top: 1px solid rgb(196 184 255 / 0.14);
  }

  .facts dt {
    color: #a79fd0;
  }

  .facts dd {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    color: #f6f1ff;
  }

  .attr {
    color: var(--wx-clear);
    white-space: nowrap;
  }

  .html {
    white-space: nowrap;
  }

  /* Each character of the attribute rises and evaporates, then gives its space back. */
  .ghost span {
    display: inline-block;
    width: 1ch;
    white-space: pre;
    color: #ddd5f5;
    animation: evaporate 1.2s var(--vf-ease) both;
    animation-delay: calc(0.9s + var(--i) * 32ms);
  }

  @keyframes evaporate {
    60% {
      width: 1ch;
      opacity: 0;
      filter: blur(3px);
      transform: translateY(-1.3em);
    }

    100% {
      width: 0;
      opacity: 0;
      transform: translateY(-1.3em);
    }
  }

  /* The note that the attribute is gone. It sits on the top of the line, so the sans-serif text
     does not make the line taller. */
  .gone {
    display: inline-flex;
    gap: 0.35rem;
    align-items: center;
    margin-left: 0.6rem;
    padding: 0 0.55rem 0 0.35rem;
    font-family: var(--font-sans);
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 1.5;
    color: var(--wx-storm);
    vertical-align: top;
    border: 1px dashed color-mix(in oklab, var(--wx-storm) 60%, transparent);
    border-radius: 999px;
    opacity: 0;
    transform: translateY(3px);
    transition:
      opacity 0.3s var(--vf-ease),
      transform 0.3s var(--vf-ease);
  }

  .gone svg {
    width: 0.9rem;
    height: 0.9rem;
  }

  .gone[data-gone='true'] {
    opacity: 1;
    transform: none;
  }

  .caption {
    max-width: 52rem;
    margin-top: 1.5rem;
    font-size: 0.9375rem;
    line-height: 1.65;
    color: var(--muted-foreground);
  }

  .caption :deep(code) {
    padding: 0.1em 0.4em;
    font-family: var(--font-mono);
    font-size: 0.85em;
    color: var(--foreground);
    background: var(--muted);
    border-radius: 6px;
  }

  .caption :deep(a) {
    color: var(--vf-glow);
    text-decoration: underline;
    text-decoration-color: rgb(255 210 140 / 0.4);
    text-underline-offset: 3px;
  }

  .caption :deep(a:hover) {
    text-decoration-color: var(--vf-glow);
  }

  .pop-enter-active,
  .pop-leave-active {
    transition:
      opacity 0.25s var(--vf-ease),
      transform 0.25s var(--vf-ease);
  }

  .pop-enter-from,
  .pop-leave-to {
    opacity: 0;
    transform: translateY(4px) scale(0.98);
  }

  @media (prefers-reduced-motion: reduce) {
    .fog,
    .ghost span {
      animation: none;
    }

    .ghost {
      display: none;
    }

    .try,
    .gone,
    .pop-enter-active,
    .pop-leave-active {
      transition: none;
    }
  }
</style>
