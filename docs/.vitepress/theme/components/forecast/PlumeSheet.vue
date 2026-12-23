<script setup lang="ts">
  // "Meet Plume": the character sheet under the hero. A short bio, three traits and five poses.
  // Each pose is a small sky with the real Plume in it. Point to a pose and that Plume reacts and
  // its weather starts to move. The poses are pictures, not controls, so they take no focus.
  //
  // Speed: no SVG filters. Soft shapes are radial gradients. The parts that move are HTML boxes
  // (or small SVGs of their own) that move with `transform` and `opacity`, and only while their
  // pose is active. The float stops off screen and in a hidden tab.
  import { onBeforeUnmount, onMounted, ref, useId } from 'vue';

  import Plume from './Plume.vue';
  import { type Mood, type Verdict, WEATHER_COLOR } from './types';
  import WeatherIcon from './WeatherIcon.vue';

  interface Pose {
    mood: Mood;
    // The mood while the pose is active.
    on: Mood;
    name: string;
    line: string;
    label: Verdict | null;
  }

  const POSES: Pose[] = [
    {
      mood: 'idle',
      on: 'perk',
      name: 'Idle',
      line: 'Half awake. The lantern hangs low.',
      label: null,
    },
    {
      mood: 'check',
      on: 'check',
      name: 'Checking',
      line: 'Lantern up. Plume reads a probe.',
      label: null,
    },
    {
      mood: 'storm',
      on: 'storm',
      name: 'Found a break',
      line: 'A feature breaks with no error and no warning.',
      label: 'blocked',
    },
    {
      mood: 'clear',
      on: 'clear',
      name: 'All clear',
      line: 'No feature breaks. Plume can relax.',
      label: 'ready',
    },
    {
      mood: 'fog',
      on: 'fog',
      name: 'Unknown',
      line: 'Not enough tests yet, so no forecast.',
      label: 'unknown',
    },
  ];

  const TRAITS = [
    { name: 'Careful', text: 'Never guesses. No probe, no forecast.' },
    { name: 'Warm', text: 'Gives bad news gently and points to the place.' },
    { name: 'A little sleepy', text: 'Dozes when nothing happens. Wakes up for a storm.' },
  ];

  // The skies, in a 200 x 240 grid. Ids carry the id of this instance.
  const uid = useId();
  const id = (name: string): string => `ps-${uid}-${name}`;
  const url = (name: string): string => `url(#${id(name)})`;

  const sky = (name: string, stops: [number, string][]): string =>
    `<linearGradient id="${id(name)}" x1="0" y1="0" x2="0" y2="1">${stops
      .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
      .join('')}</linearGradient>`;
  const soft = (name: string, color: string, alpha: number): string =>
    `<radialGradient id="${id(name)}"><stop offset="0" stop-color="${color}" stop-opacity="${alpha}"/><stop offset=".55" stop-color="${color}" stop-opacity="${alpha * 0.45}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  const stars = (list: [number, number, number][], alpha: number): string =>
    `<g fill="#fff" opacity="${alpha}">${list
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
      .join('')}</g>`;
  const ellipses = (
    list: [number, number, number, number][],
    fill: string,
    dy = 0,
    k = 1,
  ): string =>
    list
      .map(
        ([x, y, rx, ry]) =>
          `<ellipse cx="${x}" cy="${y + dy}" rx="${rx * k}" ry="${ry * k}" fill="${fill}"/>`,
      )
      .join('');
  const svg = (inner: string): string =>
    `<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;

  const STORM_CLOUDS: [number, number, number, number][] = [
    [18, 30, 64, 34],
    [100, 22, 70, 36],
    [182, 36, 56, 32],
    [64, 44, 40, 20],
    [140, 46, 44, 20],
  ];
  const SUN_RAYS = [200, 215, 230, 245, 260, 275, 290]
    .map(a => {
      const t = (a * Math.PI) / 180;
      const p = (r: number): string =>
        `${(168 + r * Math.cos(t)).toFixed(1)} ${(206 + r * Math.sin(t)).toFixed(1)}`;
      return `<path d="M${p(40)}L${p(58)}"/>`;
    })
    .join('');

  const SKIES: Record<string, string> = {
    idle: svg(
      `<defs>${sky('idle', [
        [0, '#231c5a'],
        [0.55, '#6a3f8a'],
        [0.82, '#d4688a'],
        [1, '#ffb07a'],
      ])}${soft('idle-glow', '#ffc0a8', 0.6)}</defs><rect width="200" height="240" fill="${url('idle')}"/>${stars(
        [
          [22, 22, 1],
          [160, 30, 1.2],
          [118, 14, 0.8],
          [44, 64, 0.9],
          [182, 74, 0.8],
          [90, 40, 0.7],
        ],
        0.75,
      )}<ellipse cx="100" cy="240" rx="170" ry="40" fill="${url('idle-glow')}"/>`,
    ),
    check: svg(
      `<defs>${sky('check', [
        [0, '#0f0c2e'],
        [1, '#2b2263'],
      ])}</defs><rect width="200" height="240" fill="${url('check')}"/>${stars(
        [
          [30, 30, 1],
          [170, 22, 0.9],
          [120, 48, 0.7],
          [60, 90, 0.8],
          [16, 140, 0.7],
        ],
        0.6,
      )}`,
    ),
    storm: svg(
      `<defs>${sky('storm', [
        [0, '#1b1838'],
        [0.6, '#363059'],
        [1, '#4b3d68'],
      ])}${soft('storm-glow', '#ff8ea0', 0.6)}</defs><rect width="200" height="240" fill="${url('storm')}"/>${ellipses(
        STORM_CLOUDS,
        url('storm-glow'),
        6,
        1.25,
      )}${ellipses(STORM_CLOUDS, '#25204a')}${ellipses(
        [
          [30, 14, 40, 16],
          [112, 8, 46, 18],
          [176, 22, 30, 12],
        ],
        '#3a3466',
      )}`,
    ),
    clear: svg(
      `<defs>${sky('clear', [
        [0, '#12304f'],
        [0.55, '#25707a'],
        [0.86, '#7ccaa0'],
        [1, '#ffe0a3'],
      ])}<radialGradient id="${id('sun')}"><stop offset=".35" stop-color="#fff3c8"/><stop offset=".5" stop-color="#ffe7a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient></defs><rect width="200" height="240" fill="${url('clear')}"/><circle cx="168" cy="206" r="70" fill="${url('sun')}"/><g stroke="#fff4cf" stroke-width="2" stroke-linecap="round" opacity=".5">${SUN_RAYS}</g>`,
    ),
    fog: svg(
      `<defs>${sky('fog', [
        [0, '#2e2954'],
        [0.6, '#5d5787'],
        [1, '#8e87b3'],
      ])}${soft('fog-band', '#ece8ff', 0.4)}</defs><rect width="200" height="240" fill="${url('fog')}"/><ellipse cx="60" cy="70" rx="100" ry="12" fill="${url('fog-band')}"/><ellipse cx="160" cy="110" rx="90" ry="11" fill="${url('fog-band')}"/><text class="ask" x="156" y="76">?</text>`,
    ),
  };

  // Rain in a tile that repeats once down, so the fall loops without a jump.
  const RAIN = `<svg viewBox="0 0 200 480" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g stroke="#c4bcf2" stroke-width="1.2" stroke-linecap="round">${Array.from(
    { length: 22 },
    (_, i) => {
      const x = ((i * 37) % 220) - 10;
      const y = 40 + ((i * 53) % 200);
      return `<path d="M${x} ${y}l-4 12M${x} ${y + 240}l-4 12"/>`;
    },
  ).join('')}</g></svg>`;

  const active = ref(-1);
  const paused = ref(false);
  const root = ref<HTMLElement | null>(null);
  const plumes = ref<(InstanceType<typeof Plume> | null)[]>([]);

  function enter(i: number): void {
    if (active.value === i) {
      return;
    }
    active.value = i;
    if (POSES[i].mood !== 'storm') {
      plumes.value[i]?.hop();
    }
  }

  function leave(i: number): void {
    if (active.value === i) {
      active.value = -1;
    }
  }

  let observer: IntersectionObserver | undefined;
  let onScreen = true;

  function onVisibility(): void {
    paused.value = !onScreen || document.visibilityState === 'hidden';
  }

  onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      onVisibility();
    });
    if (root.value) {
      observer.observe(root.value);
    }
    document.addEventListener('visibilitychange', onVisibility);
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  });
</script>

<template>
  <section
    ref="root"
    class="ps"
    :class="{ 'is-paused': paused }"
    aria-labelledby="vf-plume"
  >
    <div class="wrap">
      <div class="head">
        <div class="intro">
          <h2
            id="vf-plume"
            class="title vf-display"
          >
            Meet Plume
          </h2>
          <p>
            Plume is the vapor, made visible. It works the night shift in the weather station on the
            roof and forecasts which components will hold up in Vapor mode.
          </p>
          <p>
            The amber lantern is a probe. Plume forecasts only what a probe has measured. Until the
            probes measure enough of a library, the forecast is fog.
          </p>
        </div>
        <dl class="traits">
          <div
            v-for="trait in TRAITS"
            :key="trait.name"
          >
            <dt class="vf-display">{{ trait.name }}</dt>
            <dd>{{ trait.text }}</dd>
          </div>
        </dl>
      </div>

      <ul
        class="poses"
        aria-label="Five poses of Plume"
      >
        <li
          v-for="(pose, i) in POSES"
          :key="pose.mood"
          class="pose"
          :class="{ 'is-on': active === i }"
          :data-pose="pose.mood"
          @pointerenter="enter(i)"
          @pointerleave="leave(i)"
        >
          <div
            class="sky"
            aria-hidden="true"
          >
            <div
              class="bg"
              v-html="SKIES[pose.mood]"
            />

            <template v-if="pose.mood === 'idle'">
              <i class="tw" />
              <i class="tw" />
              <i class="tw" />
            </template>

            <template v-else-if="pose.mood === 'check'">
              <svg
                class="beam"
                viewBox="0 0 200 240"
                preserveAspectRatio="xMidYMid slice"
                focusable="false"
              >
                <defs>
                  <linearGradient
                    :id="id('beam')"
                    x1="1"
                    y1="0"
                    x2="0"
                    y2=".8"
                  >
                    <stop
                      offset="0"
                      stop-color="#ffd37a"
                      stop-opacity=".62"
                    />
                    <stop
                      offset=".7"
                      stop-color="#ffd37a"
                      stop-opacity=".12"
                    />
                    <stop
                      offset="1"
                      stop-color="#ffd37a"
                      stop-opacity="0"
                    />
                  </linearGradient>
                </defs>
                <path
                  d="M150 132L-6 184L42 250Z"
                  :fill="url('beam')"
                  opacity=".45"
                />
                <path
                  d="M150 132L4 188L34 240Z"
                  :fill="url('beam')"
                />
              </svg>
              <span class="tag">&lt;Button&gt;</span>
            </template>

            <template v-else-if="pose.mood === 'storm'">
              <i class="flash" />
              <svg
                class="bolt"
                viewBox="26 54 40 78"
                focusable="false"
              >
                <path
                  d="M44 58L30 96H43L34 128L62 84H48L57 58Z"
                  fill="none"
                  stroke="#fff1c9"
                  stroke-width="6"
                  stroke-linejoin="round"
                  opacity=".25"
                />
                <path
                  d="M44 58L30 96H43L34 128L62 84H48L57 58Z"
                  fill="#fff1c9"
                />
              </svg>
              <div
                class="rain"
                v-html="RAIN"
              />
            </template>

            <template v-else-if="pose.mood === 'clear'">
              <i class="spark" />
              <i class="spark" />
              <i class="spark" />
            </template>

            <span class="who">
              <span class="float">
                <Plume
                  :ref="el => (plumes[i] = el as InstanceType<typeof Plume> | null)"
                  :mood="active === i ? pose.on : pose.mood"
                />
              </span>
            </span>

            <template v-if="pose.mood === 'fog'">
              <i class="band" />
              <i class="band" />
              <i class="band" />
            </template>
          </div>
          <h3 class="name vf-display">
            <WeatherIcon
              v-if="pose.label"
              :verdict="pose.label"
              :style="{ color: WEATHER_COLOR[pose.label] }"
            />
            {{ pose.name }}
          </h3>
          <p class="line">{{ pose.line }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
  .ps {
    position: relative;
    padding-top: clamp(4.5rem, 9vw, 7.5rem);
    color: #f6f1ff;
    container-type: inline-size;
  }

  .wrap {
    width: min(75rem, 100% - clamp(2.5rem, 10vw, 6rem));
    margin-inline: auto;
  }

  .head {
    display: grid;
    gap: 2rem;
    align-items: end;
  }

  .title {
    margin: 0 0 1rem;
    font-size: clamp(2.125rem, 4.2vw, 3.375rem);
    font-weight: 600;
    line-height: 1.05;
    letter-spacing: -0.02em;
    color: #fff7f0;
  }

  .intro p {
    max-width: 54ch;
    margin: 0 0 0.75rem;
    font-size: 1.0625rem;
    line-height: 1.6;
    color: #d3cbef;
  }

  .traits {
    margin: 0;
    border-top: 1px solid rgb(255 255 255 / 0.12);
  }

  .traits div {
    display: grid;
    grid-template-columns: 8.5em 1fr;
    gap: 1rem;
    padding: 0.85rem 0;
    border-bottom: 1px solid rgb(255 255 255 / 0.12);
  }

  .traits dt {
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.35;
    color: #fff7f0;
  }

  .traits dd {
    margin: 0;
    line-height: 1.5;
    color: #c9c0ea;
  }

  /* The poses: a row that scrolls on a small screen, five columns on a wide one. */
  .poses {
    display: flex;
    gap: 0.875rem;
    margin: 2.75rem calc(clamp(2.5rem, 10vw, 6rem) / -2) 0;
    padding: 0.5rem calc(clamp(2.5rem, 10vw, 6rem) / 2) 1rem;
    overflow-x: auto;
    list-style: none;
    scroll-padding-inline: calc(clamp(2.5rem, 10vw, 6rem) / 2);
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .poses::-webkit-scrollbar {
    display: none;
  }

  .pose {
    flex: 0 0 clamp(12.5rem, 62%, 15rem);
    padding: 0;
    border-radius: 22px;
    scroll-snap-align: start;
  }

  .sky {
    position: relative;
    aspect-ratio: 5 / 6;
    overflow: hidden;
    border-radius: 22px;
    box-shadow:
      inset 0 0 0 1px rgb(255 255 255 / 0.08),
      0 30px 60px -36px rgb(0 0 0 / 0.8);
    transition:
      transform 0.35s var(--vf-spring),
      box-shadow 0.3s ease;
  }

  .pose.is-on .sky {
    box-shadow:
      inset 0 0 0 1px rgb(255 214 150 / 0.35),
      0 34px 64px -30px rgb(0 0 0 / 0.85);
    transform: translateY(-4px);
  }

  .bg,
  .bg :deep(svg),
  .beam,
  .flash,
  .rain {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  .bg :deep(.ask) {
    font-family: var(--vf-font-display);
    font-size: 38px;
    font-style: italic;
    font-weight: 600;
    fill: #fff;
    opacity: 0.5;
  }

  /* Plume stands in the middle of its sky. */
  .who {
    --plume-size: 100%;

    position: absolute;
    top: 14%;
    right: 12%;
    left: 12%;
  }

  .float {
    display: block;
  }

  /* idle: three stars wake up with Plume */
  .tw {
    position: absolute;
    width: 3px;
    height: 3px;
    background: #fff8ec;
    border-radius: 50%;
    box-shadow: 0 0 6px 1px rgb(255 240 220 / 0.7);
    opacity: 0.4;
  }

  .tw:nth-of-type(1) {
    top: 12%;
    left: 30%;
  }

  .tw:nth-of-type(2) {
    top: 22%;
    left: 74%;
  }

  .tw:nth-of-type(3) {
    top: 36%;
    left: 14%;
  }

  /* check: the beam of the lantern on a component */
  .beam {
    opacity: 0.75;
    transition: opacity 0.3s ease;
  }

  .pose.is-on .beam {
    opacity: 1;
  }

  .tag {
    position: absolute;
    top: 80.5%;
    left: 10%;
    padding: 0.2rem 0.55rem;
    font-family: var(--vp-font-family-mono);
    font-size: 0.72rem;
    color: #ffe2a8;
    background: #1b1540;
    border: 1px solid rgb(255 211 122 / 0.7);
    border-radius: 7px;
    transform: rotate(-8deg);
    transition: box-shadow 0.3s ease;
  }

  .pose.is-on .tag {
    box-shadow: 0 0 18px rgb(255 211 122 / 0.45);
  }

  /* storm: a bolt, a flash and rain */
  .flash {
    background: #e9e2ff;
    opacity: 0;
  }

  .bolt {
    position: absolute;
    top: 22.5%;
    left: 13%;
    width: 20%;
    height: 32.5%;
    opacity: 0.55;
  }

  .rain {
    top: -100%;
    height: 200%;
    opacity: 0.4;
  }

  .rain :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  /* clear: sparkles */
  .spark {
    position: absolute;
    aspect-ratio: 1;
    background: #fff;
    opacity: 0.7;
    clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
    transform: translate(-50%, -50%) scale(0.75);
  }

  .spark:nth-of-type(1) {
    top: 19%;
    left: 17%;
    width: 6%;
  }

  .spark:nth-of-type(2) {
    top: 25%;
    left: 86%;
    width: 4.5%;
  }

  .spark:nth-of-type(3) {
    top: 62.5%;
    left: 13%;
    width: 4%;
  }

  /* fog: bands of fog in front of Plume */
  .band {
    position: absolute;
    left: 50%;
    background: radial-gradient(
      closest-side,
      rgb(242 239 255 / 0.62),
      rgb(242 239 255 / 0.28) 55%,
      rgb(242 239 255 / 0)
    );
  }

  .band:nth-of-type(1) {
    top: 73%;
    width: 130%;
    height: 12%;
    margin-left: -80%;
  }

  .band:nth-of-type(2) {
    top: 84%;
    width: 120%;
    height: 13%;
    margin-left: -35%;
  }

  .band:nth-of-type(3) {
    top: 90%;
    width: 170%;
    height: 20%;
    margin-left: -85%;
  }

  .name {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    margin: 1rem 0 0.15rem;
    font-size: 1.1875rem;
    font-weight: 600;
    line-height: 1.2;
    color: #fff7f0;
  }

  .name .wx {
    font-size: 1.25rem;
  }

  .line {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.5;
    color: #c9c0ea;
  }

  @container (min-width: 56rem) {
    .head {
      grid-template-columns: 1.15fr 1fr;
      gap: clamp(2rem, 6cqw, 6rem);
    }

    .traits {
      margin-bottom: 0.75rem;
    }
  }

  @container (min-width: 64rem) {
    .poses {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 1rem;
      margin-inline: 0;
      padding-inline: 0;
      overflow: visible;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .float {
      animation: float 6s ease-in-out infinite;
    }

    .pose:nth-child(2) .float {
      animation-delay: -1.2s;
    }

    .pose:nth-child(3) .float {
      animation-delay: -2.4s;
    }

    .pose:nth-child(4) .float {
      animation-delay: -3.6s;
    }

    .pose:nth-child(5) .float {
      animation-delay: -4.8s;
    }

    .pose.is-on .tw {
      animation: twinkle 1.6s ease-in-out infinite;
    }

    .pose.is-on .tw:nth-of-type(2) {
      animation-delay: 0.5s;
    }

    .pose.is-on .tw:nth-of-type(3) {
      animation-delay: 1s;
    }

    .pose.is-on .beam {
      animation: beam 1.8s ease-in-out infinite;
    }

    .pose.is-on .flash {
      animation: flash 2.6s steps(1) infinite;
    }

    .pose.is-on .bolt {
      animation: bolt 2.6s steps(1) infinite;
    }

    .pose.is-on .rain {
      opacity: 0.6;
      animation: rain 0.8s linear infinite;
    }

    .pose.is-on[data-pose='storm'] .who {
      animation: shiver 0.5s ease-in-out;
    }

    .pose.is-on .spark {
      animation: sparkle 1.8s ease-in-out infinite;
    }

    .pose.is-on .spark:nth-of-type(2) {
      animation-delay: 0.6s;
    }

    .pose.is-on .spark:nth-of-type(3) {
      animation-delay: 1.2s;
    }

    .pose.is-on .band:nth-of-type(1) {
      animation: band 5s ease-in-out infinite alternate;
    }

    .pose.is-on .band:nth-of-type(2) {
      animation: band 6.5s ease-in-out infinite alternate-reverse;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sky {
      transition: none;
    }

    .pose.is-on .sky {
      transform: none;
    }
  }

  .ps.is-paused :deep(*) {
    animation-play-state: paused !important;
  }

  @keyframes float {
    0%,
    100% {
      transform: translateY(0) rotate(-1deg);
    }

    50% {
      transform: translateY(-6px) rotate(1deg);
    }
  }

  @keyframes shiver {
    0%,
    100% {
      transform: translateX(0);
    }

    20%,
    60% {
      transform: translateX(-3px);
    }

    40%,
    80% {
      transform: translateX(3px);
    }
  }

  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.3;
      transform: scale(0.7);
    }

    50% {
      opacity: 1;
      transform: scale(1.3);
    }
  }

  @keyframes beam {
    0%,
    100% {
      opacity: 1;
    }

    50% {
      opacity: 0.7;
    }
  }

  @keyframes flash {
    0%,
    100% {
      opacity: 0;
    }

    8%,
    16% {
      opacity: 0.16;
    }

    12% {
      opacity: 0;
    }
  }

  @keyframes bolt {
    0%,
    100% {
      opacity: 0.55;
    }

    8%,
    16% {
      opacity: 1;
    }

    12% {
      opacity: 0.55;
    }
  }

  @keyframes rain {
    from {
      transform: translate(0, 0);
    }

    to {
      transform: translate(-8px, 50%);
    }
  }

  @keyframes sparkle {
    0%,
    100% {
      opacity: 0.3;
      transform: translate(-50%, -50%) scale(0.4);
    }

    50% {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.1);
    }
  }

  @keyframes band {
    from {
      transform: translateX(-7%);
    }

    to {
      transform: translateX(7%);
    }
  }
</style>
