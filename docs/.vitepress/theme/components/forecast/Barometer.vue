<script setup lang="ts">
  // The barometer reads the four kinds of weather. Storm, partly cloudy and clear have a sector on
  // the dial. Fog sits in the dead zone at the bottom: there the needle has no reading. Point to a
  // weather in the legend, and the needle swings to it.
  import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';

  import type { Verdict } from './types';
  import { WEATHER_COLOR, WEATHER_NAME } from './types';
  import WeatherIcon from './WeatherIcon.vue';

  const props = defineProps<{ counts: Record<Verdict, number> }>();

  /** The needle at rest: slack, in the dead zone. */
  const REST = 202;
  const ANGLE: Record<Verdict, number> = { blocked: -90, partial: 0, ready: 90, unknown: 180 };
  const RULE: Record<Verdict, string> = {
    blocked: 'A feature breaks, and no working probe shows another part of the library working.',
    partial: 'A feature breaks, and a working probe shows another part of the library working.',
    ready: 'No feature breaks or is reported, and an interop probe has depth D2 or D3.',
    unknown:
      'No feature breaks, but a feature is reported or no interop probe has depth D2 or D3. The needle has no reading.',
  };
  const ORDER: Verdict[] = ['blocked', 'partial', 'ready', 'unknown'];

  const uid = useId();
  const id = (name: string): string => `ba-${uid}-${name}`;
  const url = (name: string): string => `url(#${id(name)})`;

  const C = 200;
  const f1 = (n: number): string => n.toFixed(1);
  const at = (r: number, a: number): [number, number] => [
    C + r * Math.sin((a * Math.PI) / 180),
    C - r * Math.cos((a * Math.PI) / 180),
  ];
  const arc = (r: number, a0: number, a1: number): string => {
    const [x0, y0] = at(r, a0);
    const [x1, y1] = at(r, a1);
    return `M${f1(x0)} ${f1(y0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(x1)} ${f1(y1)}`;
  };

  // Ticks every 4.5 degrees, a long one every 22.5 degrees.
  let minor = '';
  let major = '';
  for (let a = -135; a <= 135.1; a += 4.5) {
    const long = Math.abs(a % 22.5) < 0.01;
    const [x0, y0] = at(long ? 133 : 139, a);
    const [x1, y1] = at(147, a);
    const tick = `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`;
    if (long) {
      major += tick;
    } else {
      minor += tick;
    }
  }

  // The three sectors with a reading. The name runs along the inside of the arc.
  const SECTORS = (
    [
      ['blocked', -135, -45],
      ['partial', -45, 45],
      ['ready', 45, 135],
    ] as const
  ).map(([verdict, a0, a1]) => {
    const [x, y] = at(124, ANGLE[verdict]);
    return {
      verdict,
      d: arc(124, a0 + 1.5, a1 - 1.5),
      path: arc(90, a0 + 2, a1 - 2),
      x,
      y,
      color: WEATHER_COLOR[verdict],
      name: WEATHER_NAME[verdict],
    };
  });
  const FOG_ARC = arc(124, 140, 220);
  const FOG = WEATHER_COLOR.unknown;

  const items = computed(() =>
    ORDER.map(verdict => {
      const count = props.counts[verdict] ?? 0;
      return {
        verdict,
        name: WEATHER_NAME[verdict],
        color: WEATHER_COLOR[verdict],
        rule: RULE[verdict],
        count: `${count} ${count === 1 ? 'library' : 'libraries'}`,
      };
    }),
  );

  const root = ref<HTMLElement | null>(null);
  const hovered = ref<Verdict | null>(null);
  const sweep = ref<number | null>(null);
  const onScreen = ref(false);
  const tabShown = ref(true);

  const on = computed(() => hovered.value);
  const angle = computed(() => (on.value ? ANGLE[on.value] : (sweep.value ?? REST)));

  let observer: IntersectionObserver | undefined;
  let swept = false;
  let timers: ReturnType<typeof setTimeout>[] = [];

  function stopSweep(): void {
    timers.forEach(clearTimeout);
    timers = [];
    sweep.value = null;
  }

  function enter(verdict: Verdict): void {
    stopSweep();
    hovered.value = verdict;
  }

  // Once, when the dial comes into view: the needle looks for a reading and settles in the fog.
  function look(): void {
    swept = true;
    sweep.value = -90;
    timers = [
      setTimeout(() => {
        sweep.value = 60;
      }, 700),
      setTimeout(() => {
        sweep.value = null;
      }, 1500),
    ];
  }

  function onVisibility(): void {
    tabShown.value = document.visibilityState !== 'hidden';
  }

  onMounted(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.addEventListener('visibilitychange', onVisibility);
    observer = new IntersectionObserver(
      ([entry]) => {
        onScreen.value = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.5 && !swept && !reduced && on.value === null) {
          look();
        }
      },
      { threshold: [0, 0.5] },
    );
    if (root.value) {
      observer.observe(root.value);
    }
  });

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility);
    observer?.disconnect();
    stopSweep();
  });
</script>

<template>
  <div
    ref="root"
    class="baro"
    :class="{ 'is-paused': !(onScreen && tabShown) }"
  >
    <div class="inner">
      <div class="dial">
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient
              :id="id('brass')"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop
                offset="0"
                stop-color="#ffe3a6"
              />
              <stop
                offset=".35"
                stop-color="#d7a253"
              />
              <stop
                offset=".7"
                stop-color="#8f6127"
              />
              <stop
                offset="1"
                stop-color="#c8913f"
              />
            </linearGradient>
            <radialGradient
              :id="id('face')"
              cx=".5"
              cy=".42"
              r=".6"
            >
              <stop
                offset="0"
                stop-color="#241f55"
              />
              <stop
                offset="1"
                stop-color="#141136"
              />
            </radialGradient>
            <linearGradient
              :id="id('glass')"
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop
                offset="0"
                stop-color="#fff"
                stop-opacity=".14"
              />
              <stop
                offset=".45"
                stop-color="#fff"
                stop-opacity="0"
              />
            </linearGradient>
            <linearGradient
              :id="id('needle')"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop
                offset="0"
                stop-color="#ffd890"
              />
              <stop
                offset=".5"
                stop-color="#f5a623"
              />
              <stop
                offset="1"
                stop-color="#b8771d"
              />
            </linearGradient>
            <filter
              :id="id('shadow')"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feDropShadow
                dx="0"
                dy="12"
                stdDeviation="16"
                flood-color="#05031a"
                flood-opacity=".6"
              />
            </filter>
            <filter
              :id="id('nshadow')"
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feDropShadow
                dx="2"
                dy="4"
                stdDeviation="2.5"
                flood-color="#000"
                flood-opacity=".45"
              />
            </filter>
            <path
              v-for="s in SECTORS"
              :id="id(`t-${s.verdict}`)"
              :key="s.verdict"
              :d="s.path"
            />
          </defs>

          <circle
            cx="200"
            cy="200"
            r="190"
            :fill="url('brass')"
            :filter="url('shadow')"
          />
          <circle
            cx="200"
            cy="200"
            r="182"
            fill="none"
            stroke="#fff3cf"
            stroke-opacity=".5"
          />
          <circle
            cx="200"
            cy="200"
            r="168"
            fill="#5e3f19"
          />
          <circle
            cx="200"
            cy="200"
            r="164"
            :fill="url('face')"
          />
          <g
            stroke="#e9e1ff"
            stroke-opacity=".5"
            stroke-linecap="round"
          >
            <path
              :d="minor"
              stroke-width="1.1"
            />
            <path
              :d="major"
              stroke-width="2"
            />
          </g>

          <g
            v-for="s in SECTORS"
            :key="s.verdict"
            class="sector"
            :class="{ 'is-dim': on && on !== s.verdict, 'is-on': on === s.verdict }"
            :style="{ color: s.color }"
          >
            <path
              :d="s.d"
              stroke="currentColor"
              stroke-width="10"
              stroke-linecap="round"
              fill="none"
              opacity=".9"
            />
            <circle
              class="disc"
              :cx="f1(s.x)"
              :cy="f1(s.y)"
              r="19"
              stroke="currentColor"
              stroke-width="2"
            />
            <WeatherIcon
              :verdict="s.verdict"
              :x="f1(s.x - 13)"
              :y="f1(s.y - 13)"
              width="26"
              height="26"
            />
            <text class="word">
              <textPath
                :href="`#${id(`t-${s.verdict}`)}`"
                startOffset="50%"
                text-anchor="middle"
              >
                {{ s.name }}
              </textPath>
            </text>
          </g>

          <g
            class="sector"
            :class="{ 'is-dim': on && on !== 'unknown', 'is-on': on === 'unknown' }"
            :style="{ color: FOG }"
          >
            <path
              :d="FOG_ARC"
              stroke="currentColor"
              stroke-width="3"
              stroke-dasharray="1 8"
              stroke-linecap="round"
              fill="none"
            />
            <circle
              class="disc"
              cx="200"
              cy="324"
              r="19"
              stroke="currentColor"
              stroke-width="2"
              stroke-dasharray="3 3"
            />
            <WeatherIcon
              verdict="unknown"
              x="187"
              y="311"
              width="26"
              height="26"
            />
            <text
              class="word"
              x="200"
              y="295"
              text-anchor="middle"
            >
              Fog
            </text>
          </g>

          <text
            class="brand"
            x="200"
            y="146"
            text-anchor="middle"
          >
            vaporfit
          </text>
          <text
            class="mode"
            x="200"
            y="163"
            text-anchor="middle"
          >
            VAPOR MODE
          </text>

          <g
            class="needle"
            :style="{ transform: `rotate(${angle}deg)` }"
          >
            <g
              class="wobble"
              :filter="url('nshadow')"
            >
              <path
                d="M200 118L204.5 200L200 213L195.5 200Z"
                :fill="url('needle')"
                stroke="#5e3f19"
              />
              <circle
                cx="200"
                cy="211"
                r="4.6"
                :fill="url('needle')"
                stroke="#5e3f19"
              />
            </g>
          </g>
          <circle
            cx="200"
            cy="200"
            r="11"
            :fill="url('brass')"
          />
          <circle
            cx="200"
            cy="200"
            r="3.5"
            fill="#5e3f19"
          />
          <path
            d="M78 120A140 140 0 0 1 250 64"
            :stroke="url('glass')"
            stroke-width="40"
            stroke-linecap="round"
            fill="none"
            opacity=".7"
          />
        </svg>
      </div>

      <ul class="legend">
        <li
          v-for="item in items"
          :key="item.verdict"
          class="item"
          :class="{ 'is-on': on === item.verdict }"
          :style="{ '--c': item.color }"
          @pointerenter="enter(item.verdict)"
          @pointerleave="hovered = null"
        >
          <span class="chip">
            <WeatherIcon :verdict="item.verdict" />
            {{ item.verdict }}
          </span>
          <h3 class="name">{{ item.name }} <small>{{ item.count }}</small></h3>
          <p class="rule">{{ item.rule }}</p>
        </li>
      </ul>
    </div>
    <p class="note">
      <span class="ready">"ready"</span> means that vaporfit found no known problem. It does not
      test behavior.
    </p>
  </div>
</template>

<style scoped>
  .baro {
    container-type: inline-size;
    color: #f6f1ff;
  }

  .inner {
    display: grid;
    gap: 2rem;
    align-items: center;
  }

  .dial {
    width: min(100%, 22rem);
    margin-inline: auto;
  }

  .dial svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .sector {
    transition: opacity 0.3s ease;
  }

  .sector.is-dim {
    opacity: 0.32;
  }

  .disc {
    fill: #1c1848;
    transition: fill 0.3s ease;
  }

  .is-on .disc {
    fill: color-mix(in srgb, currentColor 22%, #1c1848);
  }

  .word {
    font-family: var(--vf-font-display);
    font-variation-settings:
      'SOFT' 100,
      'WONK' 0;
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: 0.01em;
    fill: #f6f1ff;
  }

  .brand {
    font-family: var(--vf-font-display);
    font-variation-settings:
      'SOFT' 100,
      'WONK' 0;
    font-size: 20px;
    font-weight: 650;
    letter-spacing: -0.01em;
    fill: #f5a623;
  }

  .mode {
    font-family: var(--vp-font-family-mono);
    font-size: 9.5px;
    letter-spacing: 0.16em;
    fill: #a79fd0;
  }

  .needle {
    transform-box: view-box;
    transform-origin: 200px 200px;
    transition: transform 1.1s var(--vf-spring);
  }

  .wobble {
    transform-box: view-box;
    transform-origin: 200px 200px;
  }

  @media (prefers-reduced-motion: no-preference) {
    .wobble {
      animation: wobble 3.6s ease-in-out infinite;
    }

    .is-paused .wobble {
      animation-play-state: paused;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .needle {
      transition-timing-function: ease;
      transition-duration: 0.25s;
    }
  }

  @keyframes wobble {
    0%,
    100% {
      transform: rotate(-1.6deg);
    }

    50% {
      transform: rotate(1.6deg);
    }
  }

  /* The legend: the label as in the table, the weather, the count and the rule. */
  .legend {
    display: grid;
    padding: 0;
    margin: 0;
    list-style: none;
    border-top: 1px solid rgb(255 255 255 / 0.1);
  }

  .item {
    position: relative;
    padding: 1.25rem 0.25rem 1.35rem;
    cursor: default;
    border-bottom: 1px solid rgb(255 255 255 / 0.1);
    border-radius: 2px;
    transition: background-color 0.25s ease;
  }

  .item::before {
    position: absolute;
    top: -1px;
    left: 0;
    width: 0;
    height: 2px;
    content: '';
    background: var(--c);
    transition: width 0.4s var(--vf-ease);
  }

  .item.is-on {
    background: linear-gradient(180deg, color-mix(in srgb, var(--c) 7%, transparent), transparent);
  }

  .item.is-on::before {
    width: 3rem;
  }

  .chip {
    display: inline-flex;
    gap: 0.4rem;
    align-items: center;
    height: 1.625rem;
    padding: 0 0.65rem 0 0.45rem;
    font-family: var(--vp-font-family-mono);
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1;
    color: var(--c);
    white-space: nowrap;
    background: color-mix(in srgb, var(--c) 11%, transparent);
    border: 1px solid color-mix(in srgb, var(--c) 34%, transparent);
    border-radius: 999px;
  }

  .chip .wx {
    font-size: 1rem;
  }

  .name {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.65rem;
    align-items: baseline;
    margin: 0.8rem 0 0.35rem;
    font-family: var(--vf-font-display);
    font-variation-settings:
      'SOFT' 100,
      'WONK' 0;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.01em;
    color: #fff7f0;
  }

  .name small {
    font-family: var(--vp-font-family-base);
    font-size: 0.875rem;
    font-weight: 500;
    letter-spacing: 0;
    color: #b3abd8;
  }

  .rule {
    max-width: 40ch;
    margin: 0;
    font-size: 0.9375rem;
    line-height: 1.55;
    color: #cfc7ec;
  }

  .note {
    margin: 1.5rem 0 0;
    font-size: 0.875rem;
    line-height: 1.55;
    color: #b3abd8;
  }

  .note .ready {
    font-family: var(--vp-font-family-mono);
    font-size: 0.92em;
    color: #7fe3b4;
  }

  @container (min-width: 34rem) {
    .legend {
      grid-template-columns: 1fr 1fr;
    }

    .item {
      padding: 1.4rem 1.5rem 1.5rem 0.25rem;
    }

    .item:nth-child(2n) {
      padding-left: 1.6rem;
      border-left: 1px solid rgb(255 255 255 / 0.1);
    }
  }

  @container (min-width: 56rem) {
    .inner {
      grid-template-columns: minmax(18rem, 25rem) 1fr;
      gap: clamp(2rem, 6cqw, 5rem);
    }

    .dial {
      width: 100%;
    }
  }
</style>
