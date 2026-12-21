<script setup lang="ts">
  // The closing scene: the evening is over and the town sleeps. Plume naps on a low cloud. It
  // opens its eyes when you come near, and cheers when you copy the command.
  import { onBeforeUnmount, onMounted, ref, useId } from 'vue';

  import Plume from './Plume.vue';
  import { BED, NIGHT_LAND, starField } from './scene';
  import type { Mood } from './types';

  const uid = useId();
  const id = (name: string): string => `nf-${uid}-${name}`;

  // Stars in % of the sky, so they keep their size at each width.
  const STARS = starField(64, 33).map((s, i) => ({
    x: `${(s.x * 100).toFixed(2)}%`,
    y: `${(s.y * 78).toFixed(2)}%`,
    r: (s.s * 0.85).toFixed(2),
    o: (0.9 - s.y * 0.55).toFixed(2),
    fill: s.warm ? '#ffe2b8' : '#ffffff',
    twinkle: i % 7 === 0,
    delay: `${(-s.p).toFixed(2)}s`,
  }));

  const plume = ref<InstanceType<typeof Plume> | null>(null);
  const root = ref<HTMLElement | null>(null);
  const mood = ref<Mood>('sleep');
  const near = ref(false);
  const inside = ref(false);
  const onScreen = ref(false);
  const tabShown = ref(true);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let observer: IntersectionObserver | undefined;

  function settle(): void {
    clearTimeout(timer);
    if (near.value || inside.value) {
      if (mood.value === 'sleep') {
        mood.value = 'yawn';
        timer = setTimeout(() => {
          mood.value = 'perk';
        }, 900);
      } else {
        mood.value = 'perk';
      }
      return;
    }
    timer = setTimeout(() => {
      mood.value = 'sleep';
    }, 1400);
  }

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !root.value?.contains(next)) {
      inside.value = false;
      settle();
    }
  }

  // A click on the copy button: Plume is happy for a moment.
  function onClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (!target?.closest('button.command, [data-plume-cheer]')) {
      return;
    }
    clearTimeout(timer);
    mood.value = 'clear';
    plume.value?.hop();
    timer = setTimeout(settle, 1600);
  }

  function onVisibility(): void {
    tabShown.value = document.visibilityState !== 'hidden';
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibility);
    observer = new IntersectionObserver(([entry]) => {
      onScreen.value = entry.isIntersecting;
    });
    if (root.value) {
      observer.observe(root.value);
    }
  });

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility);
    observer?.disconnect();
    clearTimeout(timer);
  });
</script>

<template>
  <section
    ref="root"
    class="night"
    :class="{ 'is-paused': !(onScreen && tabShown) }"
    @click="onClick"
    @focusin="
      inside = true;
      settle();
    "
    @focusout="onFocusOut"
  >
    <div
      class="sky"
      aria-hidden="true"
    >
      <svg
        class="stars"
        focusable="false"
      >
        <circle
          v-for="(s, i) in STARS"
          :key="i"
          :class="{ tw: s.twinkle }"
          :cx="s.x"
          :cy="s.y"
          :r="s.r"
          :fill="s.fill"
          :opacity="s.o"
          :style="s.twinkle ? { animationDelay: s.delay } : undefined"
        />
      </svg>
      <svg
        class="moon"
        viewBox="0 0 64 64"
        focusable="false"
      >
        <defs>
          <radialGradient :id="id('glow')">
            <stop
              offset=".35"
              stop-color="#fff4d6"
              stop-opacity=".3"
            />
            <stop
              offset="1"
              stop-color="#fff4d6"
              stop-opacity="0"
            />
          </radialGradient>
          <mask :id="id('crescent')">
            <rect
              width="64"
              height="64"
              fill="#fff"
            />
            <circle
              cx="38"
              cy="27"
              r="13"
              fill="#000"
            />
          </mask>
        </defs>
        <circle
          cx="32"
          cy="32"
          r="30"
          :fill="`url(#${id('glow')})`"
        />
        <circle
          cx="32"
          cy="32"
          r="13"
          fill="#fff3d9"
          :mask="`url(#${id('crescent')})`"
        />
      </svg>
      <div
        class="land"
        v-html="NIGHT_LAND"
      />
    </div>

    <div class="wrap">
      <div class="copy">
        <slot />
      </div>
      <div
        class="nap"
        aria-hidden="true"
        @pointerenter="
          near = true;
          settle();
        "
        @pointerleave="
          near = false;
          settle();
        "
      >
        <div
          class="bed"
          v-html="BED"
        />
        <Plume
          ref="plume"
          class="plume"
          :mood="mood"
          alive
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
  .night {
    position: relative;
    isolation: isolate;
    padding: clamp(6rem, 11vw, 9.5rem) 0 clamp(11rem, 17vw, 15rem);
    margin-top: clamp(5rem, 10vw, 8.5rem);
    overflow: clip;
    color: #f6f1ff;
    background:
      radial-gradient(
        60% clamp(6rem, 11vw, 10rem) at 50% calc(100% - clamp(150px, 17vw, 250px) * 0.6),
        rgb(255 178 135 / 0.42),
        rgb(226 120 138 / 0.14) 55%,
        transparent
      ),
      linear-gradient(180deg, #100d29 0%, #120e30 30%, #1b1340 58%, #2f1c55 80%, #4a2862 100%);
  }

  .sky {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
  }

  .stars {
    position: absolute;
    inset: 0 0 25%;
    width: 100%;
    height: 75%;
    overflow: visible;
  }

  .moon {
    position: absolute;
    top: clamp(2.5rem, 7vw, 5rem);
    right: clamp(1.5rem, 9vw, 9rem);
    width: 64px;
    height: 64px;
  }

  .land {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: clamp(150px, 17vw, 250px);
  }

  .land :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .wrap {
    display: grid;
    gap: 2.5rem 3rem;
    align-items: center;
    width: min(75rem, 100% - clamp(2.5rem, 10vw, 6rem));
    margin-inline: auto;
  }

  .copy {
    min-width: 0;
  }

  /* Plume naps on a low cloud. */
  .nap {
    position: relative;
    width: clamp(10rem, 22vw, 17rem);
    padding-bottom: 12%;
    text-align: center;
    --plume-size: 82%;
  }

  .plume {
    margin-bottom: -6%;
  }

  /* The cloud is in front, so Plume sits in it. */
  .bed {
    position: absolute;
    z-index: 1;
    bottom: 0;
    left: -6%;
    width: 112%;
  }

  .bed :deep(svg) {
    display: block;
    width: 100%;
    height: auto;
  }

  @media (prefers-reduced-motion: no-preference) {
    .stars .tw {
      animation: twinkle 4.8s ease-in-out infinite;
    }

    .bed {
      animation: bob 7s ease-in-out infinite;
    }

    .is-paused .stars .tw,
    .is-paused .bed {
      animation-play-state: paused;
    }
  }

  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.9;
    }

    50% {
      opacity: 0.25;
    }
  }

  @keyframes bob {
    0%,
    100% {
      transform: translateY(0);
    }

    50% {
      transform: translateY(-4px);
    }
  }

  @media (min-width: 48rem) {
    .wrap {
      grid-template-columns: minmax(0, 1fr) auto;
    }

    .nap {
      margin-right: clamp(0rem, 4vw, 4rem);
    }
  }

  @media (max-width: 47.99rem) {
    .nap {
      order: -1;
      width: 11rem;
      margin-bottom: -1rem;
    }

    .moon {
      top: 2rem;
      width: 52px;
      height: 52px;
    }
  }
</style>
