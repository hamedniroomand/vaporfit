<script setup lang="ts">
  // Plume: the vapor, made visible. A small cloud that works the night shift in the weather
  // station and forecasts which components hold up in Vapor mode. The amber lantern is a probe.
  //
  // Two stacked SVGs: the back one has the soft halo, the tail and the curl; the front one has
  // the body, every face part, the arms and the lantern. `data-mood` on the root picks the parts
  // that show and the pose of the arms. `alive` adds the float, the sway of the tail, a random
  // blink, and a doze after a quiet spell. `follow` turns the face to the pointer. `aim` (a point
  // in the viewport) turns the face to that point and holds the lantern out. The parent can set
  // the width with the CSS variable `--plume-size`; else `size` sets it.
  //
  // No SVG filters: soft shapes are radial gradients, so a repaint is cheap. The float and the
  // hop move HTML wrappers, so they never repaint the drawing.
  import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';

  import type { Mood } from './types';

  const props = withDefaults(
    defineProps<{
      mood?: Mood;
      size?: number;
      follow?: boolean;
      alive?: boolean;
      aim?: { x: number; y: number } | null;
    }>(),
    { mood: 'idle', size: 120, follow: false, alive: false, aim: null },
  );

  const emit = defineEmits<{ doze: []; wake: [] }>();

  const DOZE_MS = 9000;
  const RECENT_MS = 2500;
  const INK = '#271c4d';

  const uid = useId();
  const id = (name: string): string => `pl-${uid}-${name}`;
  const url = (name: string): string => `url(#${id(name)})`;

  // The body: five puffs on an oval. It is also the clip path of the shading.
  const BODY = [
    { cx: 121, cy: 93, r: 40 },
    { cx: 80, cy: 110, r: 27 },
    { cx: 162, cy: 106, r: 30 },
    { cx: 63, cy: 139, r: 22 },
    { cx: 177, cy: 139, r: 22 },
  ];

  // The two eyes. The drowsy lid droops at the outer corner, so the idle face looks content.
  const EYES = [
    { side: 'L', x: 99, y: 131, lid: 3.6, lidIn: 1, hx: 2.4 },
    { side: 'R', x: 141, y: 131, lid: 1, lidIn: 3.6, hx: 1.6 },
  ].map(e => ({
    ...e,
    lidPath: `M${e.x - 7.6} ${e.y + e.lid}Q${e.x} ${e.y + 0.6} ${e.x + 7.6} ${e.y + e.lidIn}`,
    happy: `M${e.x - 7.6} ${e.y + 2.6}Q${e.x} ${e.y - 7.4} ${e.x + 7.6} ${e.y + 2.6}`,
    closed: `M${e.x - 7.2} ${e.y - 0.6}Q${e.x} ${e.y + 5} ${e.x + 7.2} ${e.y - 0.6}`,
  }));
  const LID_CLIP = {
    L: `M80 134.6H91.4Q99 131.6 106.6 132H120V150H80Z`,
    R: `M120 132H133.4Q141 131.6 148.6 134.6H162V150H120Z`,
  };

  const root = ref<HTMLElement | null>(null);
  const svg = ref<SVGSVGElement | null>(null);
  const face = ref<SVGGElement | null>(null);
  const body = ref<SVGGElement | null>(null);

  const asleep = ref(false);
  const recent = ref(false);
  const blinking = ref(false);
  const hopping = ref(false);
  const reduced = ref(false);
  const onScreen = ref(true);
  const tabShown = ref(true);

  const shown = computed<Mood>(() => {
    if (asleep.value) {
      return 'sleep';
    }
    if (props.alive && props.mood === 'idle' && recent.value) {
      return 'perk';
    }
    return props.mood;
  });
  const running = computed(() => onScreen.value && tabShown.value);
  const living = computed(() => props.alive && !reduced.value);

  let doze: ReturnType<typeof setTimeout> | undefined;
  let recentTimer: ReturnType<typeof setTimeout> | undefined;
  let blinkTimer: ReturnType<typeof setTimeout> | undefined;
  let hopTimer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let lastMove = 0;
  let px = 0;
  let py = 0;
  let observer: IntersectionObserver | undefined;

  /** A small jump, as when Plume wakes up or is happy. */
  function hop(): void {
    if (reduced.value) {
      return;
    }
    hopping.value = false;
    requestAnimationFrame(() => {
      hopping.value = true;
      clearTimeout(hopTimer);
      hopTimer = setTimeout(() => {
        hopping.value = false;
      }, 560);
    });
  }

  defineExpose({ hop });

  // When the parent already wants Plume asleep, Plume does not doze, so it does not wake with a hop.
  function armDoze(): void {
    if (!living.value || doze !== undefined || props.mood === 'sleep') {
      return;
    }
    doze = setTimeout(
      () => {
        doze = undefined;
        const quiet = performance.now() - lastMove;
        if (props.mood === 'sleep') {
          return;
        }
        if (quiet < DOZE_MS) {
          armDoze();
          return;
        }
        asleep.value = true;
        resetFace(3);
        emit('doze');
      },
      Math.max(200, DOZE_MS - (performance.now() - lastMove)),
    );
  }

  function activity(): void {
    lastMove = performance.now();
    if (asleep.value) {
      asleep.value = false;
      emit('wake');
      hop();
    }
    if (!recent.value) {
      recent.value = true;
    }
    clearTimeout(recentTimer);
    recentTimer = setTimeout(() => {
      recent.value = false;
    }, RECENT_MS);
    armDoze();
  }

  function onPointer(event: PointerEvent): void {
    px = event.clientX;
    py = event.clientY;
    if (props.alive) {
      activity();
    }
    if (props.follow && !props.aim && !reduced.value && running.value && frame === 0) {
      frame = requestAnimationFrame(look);
    }
  }

  // The face turns to the pointer; the body leans a little.
  function look(): void {
    frame = 0;
    if (!svg.value || !face.value || !body.value || asleep.value) {
      return;
    }
    const box = svg.value.getBoundingClientRect();
    const tx = props.aim ? props.aim.x : px;
    const ty = props.aim ? props.aim.y : py;
    const dx = tx - (box.left + box.width * 0.5);
    const dy = ty - (box.top + box.height * 0.55);
    const dist = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, dist / 400);
    const fx = (dx / dist) * k;
    const fy = (dy / dist) * k;
    face.value.style.transform = `translate(${(fx * 7).toFixed(2)}px, ${(fy * 4.5).toFixed(2)}px)`;
    body.value.style.transform = `rotate(${(fx * 3).toFixed(2)}deg)`;
  }

  function resetFace(down = 0): void {
    if (face.value && body.value) {
      face.value.style.transform = `translate(0, ${down}px)`;
      body.value.style.transform = '';
    }
  }

  // A blink at a random interval, sometimes two.
  function blink(): void {
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(
      () => {
        if (living.value && running.value && !asleep.value) {
          blinking.value = true;
          setTimeout(() => {
            blinking.value = false;
          }, 110);
          if (Math.random() < 0.25) {
            setTimeout(() => {
              blinking.value = true;
              setTimeout(() => {
                blinking.value = false;
              }, 110);
            }, 260);
          }
        }
        blink();
      },
      2400 + Math.random() * 3800,
    );
  }

  function onVisibility(): void {
    tabShown.value = document.visibilityState !== 'hidden';
  }

  // A target to look at: the face turns to it; without one, it turns back.
  watch(
    () => props.aim,
    aim => {
      if (reduced.value) {
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      if (aim) {
        frame = requestAnimationFrame(look);
      } else if (!props.follow) {
        resetFace();
      }
    },
  );

  watch(
    () => props.mood,
    () => {
      // A new mood from the parent wakes Plume up, unless the parent wants it asleep.
      if (asleep.value && props.mood !== 'sleep' && props.mood !== 'idle') {
        asleep.value = false;
        emit('wake');
      }
    },
  );

  onMounted(() => {
    reduced.value = matchMedia('(prefers-reduced-motion: reduce)').matches;
    lastMove = performance.now();
    if (props.alive || props.follow) {
      addEventListener('pointermove', onPointer, { passive: true });
    }
    if (props.alive) {
      addEventListener('keydown', activity, { passive: true });
      addEventListener('touchstart', activity, { passive: true });
      armDoze();
      blink();
    }
    document.addEventListener('visibilitychange', onVisibility);
    observer = new IntersectionObserver(([entry]) => {
      onScreen.value = entry.isIntersecting;
    });
    if (root.value) {
      observer.observe(root.value);
    }
  });

  onBeforeUnmount(() => {
    removeEventListener('pointermove', onPointer);
    removeEventListener('keydown', activity);
    removeEventListener('touchstart', activity);
    document.removeEventListener('visibilitychange', onVisibility);
    observer?.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(doze);
    clearTimeout(recentTimer);
    clearTimeout(blinkTimer);
    clearTimeout(hopTimer);
  });
</script>

<template>
  <span
    ref="root"
    class="plume"
    :class="{
      'is-alive': living,
      'is-paused': !running,
      'is-blink': blinking,
      'is-hop': hopping,
      'is-aim': !!aim,
    }"
    :data-mood="shown"
    :style="{ '--plume-own': `${size}px` }"
    aria-hidden="true"
  >
    <span class="pl-float">
      <span class="pl-hop">
        <!-- the back: a soft halo of vapor, the tail instead of legs, the curl on the crown -->
        <svg
          class="pl-back"
          viewBox="0 0 240 240"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <radialGradient :id="id('halo-b')">
              <stop
                offset=".55"
                stop-color="#fff"
                stop-opacity=".38"
              />
              <stop
                offset=".8"
                stop-color="#fff"
                stop-opacity=".14"
              />
              <stop
                offset="1"
                stop-color="#fff"
                stop-opacity="0"
              />
            </radialGradient>
            <linearGradient
              :id="id('tail')"
              x1="0"
              y1="168"
              x2="0"
              y2="212"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#ffc3a6"
              />
              <stop
                offset=".5"
                stop-color="#ffe0d6"
              />
              <stop
                offset="1"
                stop-color="#f4eeff"
                stop-opacity=".7"
              />
            </linearGradient>
            <linearGradient
              :id="id('wisp')"
              x1="0"
              y1="22"
              x2="0"
              y2="60"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#fff"
                stop-opacity=".55"
              />
              <stop
                offset="1"
                stop-color="#fefcff"
              />
            </linearGradient>
          </defs>
          <ellipse
            cx="120"
            cy="130"
            rx="96"
            ry="82"
            :fill="url('halo-b')"
          />
          <path
            class="pl-tail"
            d="M90 166C90 190 104 203 121 206C133 208 139 214 137 223C145 212 141 199 129 193C118 188 118 178 140 168Z"
            :fill="url('tail')"
          />
          <path
            class="pl-curl"
            d="M117 60C111 50 113 40 121 35C126 32 127 27 124 23C133 27 134 37 128 44C124 49 122 54 125 60Z"
            :fill="url('wisp')"
          />
        </svg>

        <svg
          ref="svg"
          class="pl-front"
          viewBox="0 0 240 240"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient
              :id="id('vapor')"
              x1="0"
              y1="52"
              x2="0"
              y2="186"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#fefcff"
              />
              <stop
                offset=".46"
                stop-color="#f3edff"
              />
              <stop
                offset=".78"
                stop-color="#ffdcd6"
              />
              <stop
                offset="1"
                stop-color="#ffbe9f"
              />
            </linearGradient>
            <linearGradient
              :id="id('storm')"
              x1="0"
              y1="52"
              x2="0"
              y2="186"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#e9e7f6"
              />
              <stop
                offset=".6"
                stop-color="#b9b4d8"
              />
              <stop
                offset="1"
                stop-color="#8a82b6"
              />
            </linearGradient>
            <linearGradient
              :id="id('fog')"
              x1="0"
              y1="52"
              x2="0"
              y2="186"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#f2f0f8"
              />
              <stop
                offset="1"
                stop-color="#cfcadf"
              />
            </linearGradient>
            <linearGradient
              :id="id('tail')"
              x1="0"
              y1="168"
              x2="0"
              y2="212"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#ffc3a6"
              />
              <stop
                offset=".5"
                stop-color="#ffe0d6"
              />
              <stop
                offset="1"
                stop-color="#f4eeff"
                stop-opacity=".7"
              />
            </linearGradient>
            <linearGradient
              :id="id('wisp')"
              x1="0"
              y1="22"
              x2="0"
              y2="60"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#fff"
                stop-opacity=".55"
              />
              <stop
                offset="1"
                stop-color="#fefcff"
              />
            </linearGradient>
            <radialGradient
              :id="id('sun')"
              cx="120"
              cy="60"
              r="140"
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0"
                stop-color="#fffbe9"
              />
              <stop
                offset=".6"
                stop-color="#fff1d8"
              />
              <stop
                offset="1"
                stop-color="#ffd7a8"
              />
            </radialGradient>
            <radialGradient
              :id="id('lamp')"
              cx=".5"
              cy=".55"
              r=".6"
            >
              <stop
                offset="0"
                stop-color="#fffbe8"
              />
              <stop
                offset=".35"
                stop-color="#ffd877"
              />
              <stop
                offset="1"
                stop-color="#f5a623"
              />
            </radialGradient>
            <radialGradient :id="id('halo')">
              <stop
                offset="0"
                stop-color="#ffcf7a"
                stop-opacity=".75"
              />
              <stop
                offset=".45"
                stop-color="#ffb04a"
                stop-opacity=".25"
              />
              <stop
                offset="1"
                stop-color="#ffa030"
                stop-opacity="0"
              />
            </radialGradient>
            <radialGradient :id="id('warm')">
              <stop
                offset="0"
                stop-color="#ffb866"
                stop-opacity=".7"
              />
              <stop
                offset="1"
                stop-color="#ffb866"
                stop-opacity="0"
              />
            </radialGradient>
            <linearGradient
              :id="id('arm')"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0"
                stop-color="#fdfbff"
              />
              <stop
                offset="1"
                stop-color="#ffd2c2"
              />
            </linearGradient>
            <clipPath :id="id('body')">
              <ellipse
                cx="120"
                cy="136"
                rx="64"
                ry="47"
              />
              <circle
                v-for="(c, i) in BODY"
                :key="i"
                :cx="c.cx"
                :cy="c.cy"
                :r="c.r"
              />
            </clipPath>
            <clipPath :id="id('lidL')"><path :d="LID_CLIP.L" /></clipPath>
            <clipPath :id="id('lidR')"><path :d="LID_CLIP.R" /></clipPath>

            <radialGradient :id="id('glow')">
              <stop
                offset=".55"
                stop-color="#fff"
                stop-opacity=".38"
              />
              <stop
                offset=".8"
                stop-color="#fff"
                stop-opacity=".14"
              />
              <stop
                offset="1"
                stop-color="#fff"
                stop-opacity="0"
              />
            </radialGradient>
            <radialGradient :id="id('shade')">
              <stop
                offset="0"
                stop-color="#8f7fd6"
                stop-opacity=".34"
              />
              <stop
                offset=".55"
                stop-color="#8f7fd6"
                stop-opacity=".22"
              />
              <stop
                offset="1"
                stop-color="#8f7fd6"
                stop-opacity="0"
              />
            </radialGradient>
            <radialGradient :id="id('evening')">
              <stop
                offset="0"
                stop-color="#ffb07a"
                stop-opacity=".8"
              />
              <stop
                offset=".5"
                stop-color="#ffb07a"
                stop-opacity=".5"
              />
              <stop
                offset="1"
                stop-color="#ffb07a"
                stop-opacity="0"
              />
            </radialGradient>
            <radialGradient :id="id('white')">
              <stop
                offset="0"
                stop-color="#fff"
                stop-opacity="1"
              />
              <stop
                offset=".5"
                stop-color="#fff"
                stop-opacity=".7"
              />
              <stop
                offset="1"
                stop-color="#fff"
                stop-opacity="0"
              />
            </radialGradient>
            <radialGradient :id="id('blush')">
              <stop
                offset="0"
                stop-color="#ff8aa1"
                stop-opacity="1"
              />
              <stop
                offset=".55"
                stop-color="#ff8aa1"
                stop-opacity=".85"
              />
              <stop
                offset="1"
                stop-color="#ff8aa1"
                stop-opacity="0"
              />
            </radialGradient>
            <radialGradient :id="id('armsh')">
              <stop
                offset=".4"
                stop-color="#6d5cb8"
                stop-opacity=".5"
              />
              <stop
                offset="1"
                stop-color="#6d5cb8"
                stop-opacity="0"
              />
            </radialGradient>
          </defs>

          <g
            ref="body"
            class="pl-body"
          >
            <g :clip-path="url('body')">
              <rect
                x="0"
                y="40"
                width="240"
                height="160"
                :fill="url('vapor')"
              />
              <rect
                class="tint tint-storm"
                x="0"
                y="40"
                width="240"
                height="160"
                :fill="url('storm')"
              />
              <rect
                class="tint tint-fog"
                x="0"
                y="40"
                width="240"
                height="160"
                :fill="url('fog')"
              />
              <rect
                class="tint tint-sun"
                x="0"
                y="40"
                width="240"
                height="160"
                :fill="url('sun')"
              />
              <!-- form shadow, seams at the sides, warm light from the horizon, crown highlight -->
              <ellipse
                cx="86"
                cy="176"
                rx="92"
                ry="46"
                :fill="url('shade')"
              />
              <g
                fill="none"
                stroke="#a796e3"
                stroke-linecap="round"
              >
                <g
                  stroke-width="11"
                  opacity=".1"
                >
                  <path d="M60 112Q72 124 90 120" />
                  <path d="M150 112Q160 122 182 116" />
                  <path d="M46 140Q56 150 70 150" />
                  <path d="M172 150Q184 150 194 140" />
                </g>
                <g
                  stroke-width="5"
                  opacity=".16"
                >
                  <path d="M60 112Q72 124 90 120" />
                  <path d="M150 112Q160 122 182 116" />
                  <path d="M46 140Q56 150 70 150" />
                  <path d="M172 150Q184 150 194 140" />
                </g>
              </g>
              <ellipse
                cx="128"
                cy="206"
                rx="98"
                ry="44"
                :fill="url('evening')"
              />
              <ellipse
                cx="108"
                cy="70"
                rx="36"
                ry="24"
                :fill="url('white')"
                opacity=".95"
              />
              <ellipse
                cx="70"
                cy="98"
                rx="15"
                ry="10"
                :fill="url('white')"
                opacity=".75"
              />
              <circle
                cx="194"
                cy="176"
                r="64"
                :fill="url('warm')"
              />
            </g>

            <g
              ref="face"
              class="pl-face"
            >
              <g
                class="pl-cheeks"
                :fill="url('blush')"
              >
                <ellipse
                  cx="84"
                  cy="147"
                  rx="11.5"
                  ry="7"
                />
                <ellipse
                  cx="156"
                  cy="147"
                  rx="11.5"
                  ry="7"
                />
              </g>
              <g
                :stroke="INK"
                stroke-width="2.6"
                stroke-linecap="round"
                fill="none"
              >
                <g class="b-worry">
                  <path d="M90 116Q96 111 104 110" />
                  <path d="M150 116Q144 111 136 110" />
                </g>
                <g class="b-puzzle">
                  <path d="M92 117L105 117.5" />
                  <path d="M134 110Q141 102 150 107" />
                </g>
                <g class="b-focus">
                  <path d="M90 118.5Q98 120.5 106.5 119" />
                  <path d="M134 112Q141 106.5 149 110" />
                </g>
              </g>
              <g class="pl-eyes">
                <g
                  v-for="e in EYES"
                  :key="e.side"
                  :class="`eye${e.side}`"
                >
                  <g class="e-open">
                    <ellipse
                      :cx="e.x"
                      :cy="e.y"
                      rx="7.2"
                      ry="9.4"
                      :fill="INK"
                    />
                    <circle
                      :cx="e.x + 2.5"
                      :cy="e.y - 3.7"
                      r="2.9"
                      fill="#fff"
                    />
                    <circle
                      :cx="e.x - 2.6"
                      :cy="e.y + 3.6"
                      r="1.25"
                      fill="#fff"
                      opacity=".85"
                    />
                  </g>
                  <g class="e-lid">
                    <g :clip-path="url(`lid${e.side}`)">
                      <ellipse
                        :cx="e.x"
                        :cy="e.y"
                        rx="7.2"
                        ry="9.4"
                        :fill="INK"
                      />
                      <circle
                        :cx="e.x + e.hx"
                        :cy="e.y + 5"
                        r="1.6"
                        fill="#fff"
                      />
                    </g>
                    <path
                      :d="e.lidPath"
                      :stroke="INK"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      fill="none"
                    />
                  </g>
                  <g class="e-wide">
                    <ellipse
                      :cx="e.x"
                      :cy="e.y - 0.5"
                      rx="8.2"
                      ry="10.8"
                      :fill="INK"
                    />
                    <circle
                      :cx="e.x + 2.2"
                      :cy="e.y - 4.6"
                      r="2.3"
                      fill="#fff"
                    />
                    <circle
                      :cx="e.x - 2.8"
                      :cy="e.y + 4.2"
                      r="1"
                      fill="#fff"
                      opacity=".8"
                    />
                  </g>
                  <path
                    class="e-happy"
                    :d="e.happy"
                    :stroke="INK"
                    stroke-width="3.4"
                    stroke-linecap="round"
                    fill="none"
                  />
                  <path
                    class="e-closed"
                    :d="e.closed"
                    :stroke="INK"
                    stroke-width="3"
                    stroke-linecap="round"
                    fill="none"
                  />
                  <g class="e-small">
                    <ellipse
                      :cx="e.x"
                      :cy="e.y + 0.5"
                      rx="5.6"
                      ry="6.6"
                      :fill="INK"
                    />
                    <circle
                      :cx="e.x + 1.9"
                      :cy="e.y - 2.1"
                      r="1.9"
                      fill="#fff"
                    />
                  </g>
                </g>
              </g>
              <g
                :stroke="INK"
                stroke-width="2.6"
                stroke-linecap="round"
                fill="none"
              >
                <path
                  class="m-smile"
                  d="M113.5 148.5Q120 154.5 126.5 148.5"
                />
                <path
                  class="m-squiggle"
                  d="M110.5 151.5q3-3.4 6.3 0t6.3 0t6.3 0"
                  stroke-width="2.4"
                  stroke-linejoin="round"
                />
                <path
                  class="m-purse"
                  d="M118.5 151.5q2.6-2.2 5.2 0"
                />
                <path
                  class="m-flat"
                  d="M115 151.2Q120 149.8 125 151.2"
                />
              </g>
              <ellipse
                class="m-o"
                cx="120"
                cy="151.5"
                rx="3"
                ry="3.6"
                :fill="INK"
              />
              <g class="m-open">
                <ellipse
                  cx="120"
                  cy="154"
                  rx="5.6"
                  ry="7.2"
                  :fill="INK"
                />
                <ellipse
                  cx="120"
                  cy="158.4"
                  rx="3.6"
                  ry="2.2"
                  fill="#e8688a"
                />
              </g>
              <g class="m-grin">
                <path
                  d="M109.5 146.5Q120 163 130.5 146.5Q120 149.5 109.5 146.5Z"
                  :fill="INK"
                  :stroke="INK"
                  stroke-width="1.6"
                  stroke-linejoin="round"
                />
                <ellipse
                  cx="120"
                  cy="155"
                  rx="4.2"
                  ry="2.3"
                  fill="#ff7f97"
                />
              </g>
              <ellipse
                class="m-yawn"
                cx="120"
                cy="153"
                rx="5"
                ry="6.4"
                :fill="INK"
              />
            </g>
          </g>

          <!-- the arms sit in front of the body; the right one holds the lantern -->
          <g class="pl-armL">
            <ellipse
              cx="52"
              cy="160.5"
              rx="15"
              ry="10.5"
              transform="rotate(-32 52 160.5)"
              :fill="url('armsh')"
            />
            <ellipse
              cx="52"
              cy="158"
              rx="12"
              ry="8.4"
              transform="rotate(-32 52 158)"
              :fill="url('arm')"
            />
          </g>
          <g class="pl-armR">
            <ellipse
              cx="188"
              cy="160.5"
              rx="15"
              ry="10.5"
              transform="rotate(32 188 160.5)"
              :fill="url('armsh')"
            />
            <ellipse
              cx="188"
              cy="158"
              rx="12"
              ry="8.4"
              transform="rotate(32 188 158)"
              :fill="url('arm')"
            />
            <g class="pl-lantern">
              <circle
                class="lamp-halo"
                cx="194"
                cy="183"
                r="40"
                :fill="url('halo')"
              />
              <path
                d="M186.5 171Q194 157 201.5 171"
                stroke="#5b3a1f"
                stroke-width="1.8"
                fill="none"
                stroke-linecap="round"
              />
              <path
                d="M186 172.5h16l-2.4-3.6h-11.2z"
                fill="#8c5b2a"
              />
              <circle
                cx="194"
                cy="167.6"
                r="1.7"
                fill="#8c5b2a"
              />
              <rect
                x="187.2"
                y="172.4"
                width="13.6"
                height="19.6"
                rx="5.4"
                :fill="url('lamp')"
              />
              <path
                d="M190.6 173v18.6M197.4 173v18.6"
                stroke="#8c5b2a"
                stroke-width="1"
                opacity=".75"
              />
              <path
                class="flame"
                d="M194 177.5c2.3 2.8 2.6 5 2.6 6.2a2.6 2.6 0 0 1-5.2 0c0-1.2.3-3.4 2.6-6.2z"
                fill="#fffdf2"
              />
              <rect
                x="185.4"
                y="191.4"
                width="17.2"
                height="4"
                rx="1.6"
                fill="#8c5b2a"
              />
            </g>
          </g>
        </svg>
      </span>
    </span>
    <span
      v-if="shown === 'sleep'"
      class="zz"
      ><i>z</i><i>z</i><i>z</i></span
    >
  </span>
</template>

<style scoped>
  .plume {
    position: relative;
    display: inline-block;
    width: var(--plume-size, var(--plume-own));
    line-height: 0;
    container-type: inline-size;
    vertical-align: middle;
  }

  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .pl-float,
  .pl-hop {
    position: relative;
    display: block;
    transform-origin: 50% 58%;
  }

  .pl-back {
    position: absolute;
    inset: 0;
  }

  /* Each face part is hidden; the mood shows the parts it needs. */
  [class^='e-'],
  [class^='m-'],
  [class^='b-'],
  .tint {
    opacity: 0;
    transition: opacity 0.16s ease;
  }

  .pl-armL,
  .pl-armR,
  .pl-lantern,
  .pl-face,
  .pl-eyes,
  .pl-body,
  .pl-tail,
  .pl-curl {
    transform-box: view-box;
  }

  .pl-armL,
  .pl-armR,
  .pl-lantern {
    transition: transform 0.42s cubic-bezier(0.34, 1.4, 0.64, 1);
  }

  .pl-armL {
    transform-origin: 62px 152px;
  }

  .pl-armR {
    transform-origin: 178px 152px;
  }

  .pl-lantern {
    transform-origin: 196px 164px;
  }

  .pl-eyes {
    transform-origin: 120px 131px;
    transition: transform 0.09s ease;
  }

  .pl-body {
    transform-origin: 120px 182px;
  }

  .pl-body,
  .pl-face {
    transition: transform 0.5s var(--vf-ease, ease);
  }

  .pl-tail {
    transform-origin: 112px 172px;
  }

  .pl-curl {
    transform-origin: 120px 60px;
  }

  .pl-cheeks {
    opacity: 0.55;
    transition: opacity 0.2s ease;
  }

  .is-blink .pl-eyes {
    transform: scaleY(0.12);
  }

  /* aim: the lantern is held out toward a light in the town */
  .plume.is-aim .pl-armR {
    transform: rotate(-24deg);
  }

  .plume.is-aim .pl-lantern {
    transform: rotate(24deg);
  }

  /* idle: half awake, the lantern hangs low */
  [data-mood='idle'] .e-lid,
  [data-mood='idle'] .m-smile {
    opacity: 1;
  }

  /* perk: awake and looking at you */
  [data-mood='perk'] .e-open,
  [data-mood='perk'] .m-smile {
    opacity: 1;
  }

  /* check: the lantern is up, one eye narrows */
  [data-mood='check'] .eyeL .e-lid,
  [data-mood='check'] .eyeR .e-open,
  [data-mood='check'] .b-focus,
  [data-mood='check'] .m-purse {
    opacity: 1;
  }

  [data-mood='check'] .pl-armR {
    transform: translate(4px, -4px) rotate(-70deg);
  }

  [data-mood='check'] .pl-lantern {
    transform: rotate(70deg);
  }

  [data-mood='check'] .pl-cheeks {
    opacity: 0.35;
  }

  /* storm: a feature breaks */
  [data-mood='storm'] .e-wide,
  [data-mood='storm'] .b-worry,
  [data-mood='storm'] .m-open {
    opacity: 1;
  }

  [data-mood='storm'] .tint-storm {
    opacity: 0.72;
  }

  [data-mood='storm'] .pl-armL {
    transform: translate(2px, -6px) rotate(40deg);
  }

  [data-mood='storm'] .pl-armR {
    transform: translate(-2px, -6px) rotate(-40deg);
  }

  [data-mood='storm'] .pl-lantern {
    transform: rotate(58deg);
  }

  [data-mood='storm'] .pl-cheeks {
    opacity: 0.2;
  }

  /* clear: no break, and a deep probe */
  [data-mood='clear'] .e-happy,
  [data-mood='clear'] .m-grin {
    opacity: 1;
  }

  [data-mood='clear'] .tint-sun {
    opacity: 0.7;
  }

  [data-mood='clear'] .pl-armL {
    transform: translate(-4px, -10px) rotate(70deg);
  }

  [data-mood='clear'] .pl-armR {
    transform: translate(4px, -10px) rotate(-70deg);
  }

  [data-mood='clear'] .pl-lantern {
    transform: rotate(70deg);
  }

  [data-mood='clear'] .pl-cheeks {
    opacity: 0.85;
  }

  /* fog: no probe, no forecast */
  [data-mood='fog'] .eyeL .e-small,
  [data-mood='fog'] .eyeR .e-lid,
  [data-mood='fog'] .b-puzzle,
  [data-mood='fog'] .m-squiggle {
    opacity: 1;
  }

  [data-mood='fog'] .tint-fog {
    opacity: 0.6;
  }

  [data-mood='fog'] .pl-armL {
    transform: translate(12px, -10px) rotate(118deg);
  }

  [data-mood='fog'] .pl-cheeks {
    opacity: 0.3;
  }

  /* partly: one part breaks, another part works */
  [data-mood='partly'] .e-open,
  [data-mood='partly'] .b-worry,
  [data-mood='partly'] .m-flat {
    opacity: 1;
  }

  [data-mood='partly'] .pl-armL {
    transform: translate(6px, -4px) rotate(30deg);
  }

  [data-mood='partly'] .pl-cheeks {
    opacity: 0.4;
  }

  /* sleep and yawn: off duty */
  [data-mood='sleep'] .e-closed,
  [data-mood='sleep'] .m-o,
  [data-mood='yawn'] .e-closed,
  [data-mood='yawn'] .m-yawn {
    opacity: 1;
  }

  [data-mood='sleep'] .pl-cheeks {
    opacity: 0.7;
  }

  .zz {
    position: absolute;
    top: 2%;
    left: 64%;
    font: italic 600 12cqw / 1 var(--vf-font-display, Georgia, serif);
    font-variation-settings:
      'SOFT' 100,
      'WONK' 0;
    color: #fff3e6;
    text-shadow: 0 0 12px rgb(255 200 170 / 0.6);
    pointer-events: none;
  }

  .zz i {
    position: absolute;
    font-style: normal;
    opacity: 0.8;
  }

  .zz i:nth-child(2) {
    top: -0.9em;
    left: 0.7em;
    font-size: 0.78em;
    opacity: 0.6;
  }

  .zz i:nth-child(3) {
    top: -1.9em;
    left: 1.3em;
    font-size: 0.6em;
    opacity: 0.4;
  }

  @media (prefers-reduced-motion: no-preference) {
    .is-alive .pl-float {
      animation: float 5.6s ease-in-out infinite;
    }

    .is-alive .pl-tail {
      animation: tail 3.4s ease-in-out infinite;
    }

    .is-alive .pl-curl {
      animation: curl 4.2s ease-in-out infinite;
    }

    /* The back drawing is its own layer, so the sway of the tail repaints only the back. */
    .is-alive .pl-back {
      will-change: transform;
    }

    .is-hop .pl-hop {
      animation: hop 0.55s var(--vf-ease, ease);
    }

    .is-paused *,
    .is-paused {
      animation-play-state: paused !important;
    }

    .zz i {
      opacity: 0;
      animation: zz 3.2s var(--vf-ease, ease) infinite;
    }

    .zz i:nth-child(1) {
      top: 0;
      left: 0;
    }

    .zz i:nth-child(2) {
      top: 0;
      left: 0;
      opacity: 0;
      animation-delay: 1.1s;
    }

    .zz i:nth-child(3) {
      top: 0;
      left: 0;
      opacity: 0;
      animation-delay: 2.2s;
    }
  }

  @keyframes float {
    0%,
    100% {
      transform: translateY(0) rotate(-1deg);
    }

    50% {
      transform: translateY(-7px) rotate(1deg);
    }
  }

  @keyframes tail {
    0%,
    100% {
      transform: rotate(-4deg) skewX(0deg);
    }

    50% {
      transform: rotate(5deg) skewX(-6deg);
    }
  }

  @keyframes curl {
    0%,
    100% {
      transform: rotate(-6deg);
    }

    50% {
      transform: rotate(8deg);
    }
  }

  @keyframes hop {
    0% {
      transform: translateY(0) scale(1, 1);
    }

    30% {
      transform: translateY(-16px) scale(0.97, 1.04);
    }

    65% {
      transform: translateY(2px) scale(1.03, 0.97);
    }

    100% {
      transform: translateY(0) scale(1, 1);
    }
  }

  @keyframes zz {
    0% {
      opacity: 0;
      transform: translate(0, 0.3em) scale(0.7);
    }

    25% {
      opacity: 1;
    }

    100% {
      opacity: 0;
      transform: translate(1.1em, -2em) scale(1.15);
    }
  }
</style>
