<script setup lang="ts">
  // The hero of the home page: an evening sky over a valley town. Each lit house is a library,
  // one for each row of the table; the light in its window has the weather color of its interop
  // label. The giant word "vaporfit" rises out of the clouds. Plume floats in front of it. Point
  // to a house, and Plume holds its lantern out to it and gives that forecast; click Plume, and it
  // checks a library.
  //
  // The default slot is the hero copy: the headline, the lead and the buttons. It comes first in
  // the DOM, so it is first in the Tab order. The town is one Tab stop; the arrow keys move along
  // the street.
  //
  // Speed: nothing moves with a filter. Animated parts are HTML boxes that move with `transform`
  // and `opacity`. The SVG filters sit in drawings that never change after the first paint.
  import { withBase } from 'vitepress';
  import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue';

  import Plume from './Plume.vue';
  import {
    ANEMOMETER,
    BACK_BANK,
    FAR_STREAKS,
    HOUSES,
    LAND,
    lightSpots,
    MID_BANK,
    puff,
    STATION,
    type Star,
    starField,
    VANE,
    VEIL,
  } from './scene';
  import {
    MOOD,
    type Mood,
    type Row,
    type Verdict,
    WEATHER,
    WEATHER_COLOR,
    WEATHER_NAME,
  } from './types';
  import WeatherIcon from './WeatherIcon.vue';

  const props = defineProps<{ rows: Row[]; toolVue: string }>();

  const ORDER: Verdict[] = ['blocked', 'partial', 'unknown', 'ready'];
  // The weather colors on the paper of the bubble.
  const INK: Record<Verdict, string> = {
    ready: '#137a4f',
    partial: '#8a5a00',
    blocked: '#c0263f',
    unknown: '#5d5779',
  };
  const PUFF_HIGH = puff('fh-pa', 17, 200, 70);
  const PUFF_LOW = puff('fh-pb', 29, 260, 84);
  // Wisps of vapor. They drift right of the copy, never over the text.
  const DRIFTS = [
    { top: 26, width: 140, duration: 64 },
    { top: 37, width: 240, duration: 88 },
    { top: 50, width: 170, duration: 110 },
    { top: 61, width: 280, duration: 78 },
  ];
  // A few stars twinkle; the rest are painted once.
  const TWINKLES = starField(14, 77).map((star, i) => ({
    left: `${(4 + star.x * 92).toFixed(2)}%`,
    top: (0.04 + star.y * 0.62).toFixed(3),
    size: `${(2 + (i % 3) * 0.8).toFixed(1)}px`,
    delay: `${(-star.p * 1.3).toFixed(2)}s`,
    duration: `${(3.2 + star.v * 1.6).toFixed(2)}s`,
  }));
  const INTRO_MS = 6500;
  const CHECK_MS = 700;
  const VERDICT_MS = 4200;
  const CALLED_MS = 2600;
  // The lantern in the "aim" pose of Plume, in the units of its 240 grid.
  const LANTERN = { x: 197, y: 175 };

  const uid = useId();
  const libraries = withBase('/libraries/');

  const counts = computed(() => {
    const result: Record<Verdict, number> = { ready: 0, partial: 0, blocked: 0, unknown: 0 };
    for (const row of props.rows) {
      result[row.interop] += 1;
    }
    return result;
  });

  const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

  function facts(row: Row): string {
    const probes = plural(row.probes, 'probe', 'probes');
    if (row.interop === 'unknown') {
      if (row.fog === 'shallow') {
        return `${plural(row.probes, 'probe passes', 'probes pass')}. Not tested deep enough yet to call it clear.`;
      }
      if (row.fog === 'reported')
        return `A break is reported, and no probe confirms it. ${probes}.`;
      if (row.fog === 'older-vue') return `Checked with Vue ${row.vue}, not with ${props.toolVue}.`;
      return 'No probe yet, so no forecast.';
    }
    if (row.interop === 'ready') {
      return `No break found. ${probes}.`;
    }
    return `${plural(row.breaks, 'feature breaks', 'features break')}. ${probes}.`;
  }

  const houses = computed(() => {
    const spots = lightSpots(props.rows.length);
    return props.rows.map((row, i) => {
      const spot = spots[i];
      const shape = HOUSES[spot.shape];
      const [wx, wy, ww, wh] = shape.win;
      return {
        row,
        shape,
        back: spot.row === 0,
        label: `${row.name}: ${row.interop}, ${WEATHER[row.interop]}`,
        style: {
          '--x': spot.x.toFixed(2),
          '--ry': spot.ry.toFixed(3),
          '--mx': spot.mx.toFixed(2),
          '--mry': spot.mry.toFixed(3),
          '--k': spot.row === 0 ? 0.78 : 1,
          '--hw': shape.w,
          '--hh': shape.h,
          '--wx': (((wx + ww / 2) / shape.w) * 100).toFixed(1),
          '--wy': (((wy + wh / 2) / shape.h) * 100).toFixed(1),
          '--c': WEATHER_COLOR[row.interop],
        },
        // A card near the edge opens toward the middle.
        align: spot.x < 12 ? 'start' : 'center',
        alignSmall: spot.mx < 22 ? 'start' : spot.mx > 78 ? 'end' : 'center',
      };
    });
  });

  // ---------- the town ----------
  const town = ref<HTMLUListElement | null>(null);
  const hovered = ref(-1);
  const focused = ref(-1);
  const pinned = ref(-1);
  const called = ref(-1);
  const rover = ref(0);
  const active = computed(() => {
    if (hovered.value >= 0) {
      return hovered.value;
    }
    return focused.value >= 0 ? focused.value : pinned.value;
  });
  const cardId = (i: number): string => `fh-${uid}-card-${i}`;

  function lamp(i: number): HTMLButtonElement | null {
    return town.value?.children[i]?.querySelector<HTMLButtonElement>('.lamp') ?? null;
  }

  function enterFocus(i: number): void {
    focused.value = i;
    rover.value = i;
  }

  function leaveFocus(event: FocusEvent, i: number): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !(event.currentTarget as HTMLElement).contains(next)) {
      if (focused.value === i) {
        focused.value = -1;
      }
      if (pinned.value === i) {
        pinned.value = -1;
      }
    }
  }

  function closeCard(): void {
    hovered.value = -1;
    focused.value = -1;
    pinned.value = -1;
  }

  // One Tab stop for the town: the arrow keys, Home and End move between the houses.
  function onTownKey(event: KeyboardEvent): void {
    const n = props.rows.length;
    let i = focused.value >= 0 ? focused.value : rover.value;
    if (event.key === 'Escape') {
      if ((event.target as Element).closest('.card')) {
        lamp(i)?.focus();
      }
      closeCard();
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      i = (i + 1) % n;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      i = (i - 1 + n) % n;
    } else if (event.key === 'Home') {
      i = 0;
    } else if (event.key === 'End') {
      i = n - 1;
    } else {
      return;
    }
    event.preventDefault();
    hovered.value = -1;
    pinned.value = -1;
    rover.value = i;
    lamp(i)?.focus();
  }

  // ---------- Plume ----------
  const plume = ref<InstanceType<typeof Plume> | null>(null);
  const spot = ref<HTMLElement | null>(null);
  const held = ref<Mood | null>(null);
  const intro = ref(true);
  let heldTimer: ReturnType<typeof setTimeout> | undefined;
  let introTimer: ReturnType<typeof setTimeout> | undefined;
  let checkTimer: ReturnType<typeof setTimeout> | undefined;
  let calledTimer: ReturnType<typeof setTimeout> | undefined;

  const mood = computed<Mood>(() => {
    if (held.value) {
      return held.value;
    }
    if (active.value >= 0) {
      return MOOD[props.rows[active.value].interop];
    }
    return intro.value ? 'perk' : 'idle';
  });

  function hold(next: Mood, ms: number): void {
    held.value = next;
    clearTimeout(heldTimer);
    heldTimer = setTimeout(() => {
      held.value = null;
    }, ms);
  }

  const bubble = reactive({
    hidden: false,
    head: 'Good evening. I am Plume.',
    verdict: null as Verdict | null,
    name: '',
    text: '',
    hint: 'Each lit house is a library. Point to one, or click me for a forecast.',
  });

  // While a house is active, the bubble has its forecast; then it goes back.
  const view = computed(() => {
    if (active.value < 0) {
      return bubble;
    }
    const row = props.rows[active.value];
    return {
      hidden: false,
      head: `${WEATHER_NAME[row.interop]} over `,
      verdict: row.interop,
      name: row.name,
      text: facts(row),
      hint: `Label: ${row.interop}`,
    };
  });

  const tonight = computed(() => {
    const c = counts.value;
    return `Tonight: ${plural(c.blocked, 'storm', 'storms')}, ${c.partial} partly cloudy, ${c.unknown} in fog, ${c.ready} clear.`;
  });

  function say(
    head: string,
    text: string,
    hint = '',
    verdict: Verdict | null = null,
    name = '',
  ): void {
    Object.assign(bubble, { hidden: false, head, text, hint, verdict, name });
  }

  let order: number[] = [];
  let step = 0;

  // Plume checks one library and gives its forecast. The house of that library lights up.
  function ask(): void {
    if (props.rows.length === 0) {
      return;
    }
    if (order.length === 0) {
      order = props.rows.map((_, i) => i).sort(() => Math.random() - 0.5);
    }
    const index = order[step++ % order.length];
    const row = props.rows[index];
    intro.value = false;
    hold('check', CHECK_MS);
    say('Checking…', row.package);
    clearTimeout(checkTimer);
    checkTimer = setTimeout(() => {
      hold(MOOD[row.interop], VERDICT_MS);
      say(
        `${WEATHER_NAME[row.interop]} over `,
        facts(row),
        `Label: ${row.interop}`,
        row.interop,
        row.name,
      );
      called.value = index;
      clearTimeout(calledTimer);
      calledTimer = setTimeout(() => {
        called.value = -1;
      }, CALLED_MS);
    }, CHECK_MS);
  }

  // The copy button in the slot makes Plume happy.
  function cheer(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (!target?.closest('button.command, [data-plume-cheer]')) {
      return;
    }
    hold('clear', 1800);
    say('Copied.', 'Run it in the folder of your project.');
    plume.value?.hop();
  }

  // ---------- the lantern beam ----------
  const scene = ref<HTMLElement | null>(null);
  const aim = ref<{ x: number; y: number } | null>(null);
  const beam = reactive({ on: false, x: 0, y: 0, len: 0, angle: 0 });

  async function aimAt(i: number): Promise<void> {
    if (i < 0) {
      aim.value = null;
      beam.on = false;
      return;
    }
    await nextTick();
    const win = town.value?.children[i]?.querySelector('.h-win');
    const front = spot.value?.querySelector('.pl-front');
    if (!win || !front || !scene.value || active.value !== i) {
      return;
    }
    const box = scene.value.getBoundingClientRect();
    const w = win.getBoundingClientRect();
    const f = front.getBoundingClientRect();
    const tx = w.left + w.width / 2;
    const ty = w.top + w.height / 2;
    const lx = f.left + (f.width * LANTERN.x) / 240;
    const ly = f.top + (f.height * LANTERN.y) / 240;
    aim.value = { x: tx, y: ty };
    Object.assign(beam, {
      on: true,
      x: lx - box.left,
      y: ly - box.top,
      len: Math.hypot(tx - lx, ty - ly),
      angle: (Math.atan2(ty - ly, tx - lx) * 180) / Math.PI,
    });
  }

  watch(active, i => {
    void aimAt(i);
  });

  // ---------- the copy: its real size places the word and Plume ----------
  const copy = ref<HTMLElement | null>(null);
  const copyW = ref(0);
  const copyH = ref(0);
  const grain = ref('');

  function measure(): void {
    const el = copy.value;
    if (!el) {
      return;
    }
    const base = el.getBoundingClientRect();
    let right = base.left;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent?.trim()) {
        continue;
      }
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        right = Math.max(right, rect.right);
      }
    }
    for (const control of el.querySelectorAll('a, button, input')) {
      right = Math.max(right, control.getBoundingClientRect().right);
    }
    copyW.value = Math.ceil(right - base.left);
    copyH.value = Math.ceil(base.height);
  }

  const sceneStyle = computed(() => ({
    ...(copyW.value ? { '--cw': `${copyW.value}px`, '--ch': `${copyH.value}px` } : {}),
    ...(grain.value ? { '--grain': grain.value } : {}),
  }));

  // A grain of paint, made once: a small tile of noise, with no blend mode.
  function makeGrain(): void {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const g = canvas.getContext('2d');
    if (!g) {
      return;
    }
    const image = g.createImageData(size, size);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = Math.random() * 20;
    }
    g.putImageData(image, 0, 0);
    grain.value = `url(${canvas.toDataURL()})`;
  }

  // ---------- the sky: stars painted once, and parallax ----------
  const hero = ref<HTMLElement | null>(null);
  const canvas = ref<HTMLCanvasElement | null>(null);
  const paused = ref(false);

  let reduce = false;
  let onScreen = true;
  let tabShown = true;
  let frame = 0;
  let layers: { el: HTMLElement; depth: number }[] = [];
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let observer: IntersectionObserver | undefined;
  let resizer: ResizeObserver | undefined;
  let copyResizer: ResizeObserver | undefined;

  function drawStars(): void {
    const el = canvas.value;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) {
      return;
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const width = el.clientWidth;
    const height = el.clientHeight;
    el.width = Math.round(width * dpr);
    el.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const stars: Star[] = starField(Math.round((width * height) / 5200));
    for (const star of stars) {
      const x = star.x * width;
      const y = star.y * height;
      const fade = 1 - star.y ** 1.4;
      ctx.globalAlpha = fade * (0.55 + 0.4 * Math.sin(star.p));
      ctx.fillStyle = star.warm ? '#ffe2b8' : '#f2ecff';
      ctx.beginPath();
      ctx.arc(x, y, star.s, 0, 6.283);
      ctx.fill();
      if (star.s > 1.6) {
        ctx.globalAlpha = fade * 0.3;
        ctx.fillRect(x - star.s * 3, y - 0.3, star.s * 6, 0.6);
        ctx.fillRect(x - 0.3, y - star.s * 3, 0.6, star.s * 6);
      }
    }
    ctx.globalAlpha = 1;
  }

  function running(): boolean {
    return onScreen && tabShown && !reduce;
  }

  // The layers ease toward the pointer, then the loop stops until the pointer moves again.
  function tick(): void {
    frame = 0;
    if (!running()) {
      return;
    }
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    for (const { el, depth } of layers) {
      el.style.transform = `translate3d(${(-cx * depth * 700).toFixed(2)}px, ${(-cy * depth * 300).toFixed(2)}px, 0)`;
    }
    if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) {
      frame = requestAnimationFrame(tick);
    }
  }

  function start(): void {
    paused.value = !(onScreen && tabShown);
    if (running() && frame === 0) {
      frame = requestAnimationFrame(tick);
    }
  }

  function onPointer(event: PointerEvent): void {
    const box = hero.value?.getBoundingClientRect();
    if (!box) {
      return;
    }
    // While a house shows its card, the scene holds still, so the card and the beam stay put.
    if (active.value >= 0) {
      return;
    }
    tx = ((event.clientX - box.left) / box.width) * 2 - 1;
    ty = ((event.clientY - box.top) / box.height) * 2 - 1;
    start();
  }

  function onVisibility(): void {
    tabShown = document.visibilityState !== 'hidden';
    start();
  }

  function onDown(event: PointerEvent): void {
    if (pinned.value >= 0 && !(event.target as Element).closest('.lights')) {
      pinned.value = -1;
    }
  }

  onMounted(() => {
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    layers = [...(hero.value?.querySelectorAll<HTMLElement>('[data-depth]') ?? [])].map(el => ({
      el,
      depth: Number(el.dataset.depth),
    }));
    introTimer = setTimeout(() => {
      intro.value = false;
    }, INTRO_MS);
    makeGrain();
    drawStars();
    resizer = new ResizeObserver(drawStars);
    if (canvas.value) {
      resizer.observe(canvas.value);
    }
    measure();
    copyResizer = new ResizeObserver(measure);
    if (copy.value) {
      copyResizer.observe(copy.value);
    }
    void document.fonts?.ready.then(measure);
    observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      start();
    });
    if (hero.value) {
      observer.observe(hero.value);
      hero.value.addEventListener('pointermove', onPointer, { passive: true });
    }
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('pointerdown', onDown);
    start();
  });

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    resizer?.disconnect();
    copyResizer?.disconnect();
    hero.value?.removeEventListener('pointermove', onPointer);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('pointerdown', onDown);
    clearTimeout(heldTimer);
    clearTimeout(introTimer);
    clearTimeout(checkTimer);
    clearTimeout(calledTimer);
  });
</script>

<template>
  <section
    ref="hero"
    class="fh"
    :class="{ 'is-paused': paused }"
  >
    <div
      ref="scene"
      class="scene"
      :class="{ 'has-card': active >= 0 }"
      :style="sceneStyle"
    >
      <div
        ref="copy"
        class="copy"
        @click="cheer"
      >
        <slot />
      </div>

      <div
        class="sky"
        aria-hidden="true"
      />
      <canvas
        ref="canvas"
        class="stars"
        aria-hidden="true"
      />
      <div
        class="twinkles"
        aria-hidden="true"
      >
        <i
          v-for="(star, i) in TWINKLES"
          :key="i"
          :style="{
            left: star.left,
            top: `calc(var(--hz) * ${star.top})`,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }"
        />
        <i class="shoot" />
      </div>
      <div
        class="layer"
        data-depth="0.004"
        aria-hidden="true"
      >
        <div class="sun-glow" />
      </div>
      <div
        class="layer"
        data-depth="0.008"
        aria-hidden="true"
      >
        <svg
          class="moon"
          viewBox="0 0 64 64"
          focusable="false"
        >
          <defs>
            <radialGradient id="fh-moon-glow">
              <stop
                offset=".35"
                stop-color="#fff4d6"
                stop-opacity=".35"
              />
              <stop
                offset="1"
                stop-color="#fff4d6"
                stop-opacity="0"
              />
            </radialGradient>
            <mask id="fh-crescent">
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
            fill="url(#fh-moon-glow)"
          />
          <circle
            cx="32"
            cy="32"
            r="13"
            fill="#fff3d9"
            mask="url(#fh-crescent)"
          />
        </svg>
      </div>
      <div
        class="layer"
        data-depth="0.012"
        aria-hidden="true"
      >
        <div
          class="far"
          v-html="FAR_STREAKS"
        />
        <div
          class="back"
          v-html="BACK_BANK"
        />
      </div>
      <div
        class="layer"
        data-depth="0.016"
        aria-hidden="true"
      >
        <div
          class="veil"
          v-html="VEIL"
        />
        <div
          class="puff puff-low"
          v-html="PUFF_LOW"
        />
      </div>
      <div
        class="layer"
        data-depth="0.02"
        aria-hidden="true"
      >
        <svg
          class="wordmark"
          focusable="false"
        >
          <defs>
            <linearGradient
              id="fh-word"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset=".2"
                stop-color="#ffeefc"
                stop-opacity=".5"
              />
              <stop
                offset=".42"
                stop-color="#ffe8f4"
                stop-opacity=".78"
              />
              <stop
                offset=".58"
                stop-color="#ffe0d8"
                stop-opacity=".94"
              />
              <stop
                offset=".7"
                stop-color="#ffeac8"
              />
              <stop
                offset="1"
                stop-color="#ffdcb4"
              />
            </linearGradient>
            <filter
              id="fh-glow"
              x="-10%"
              y="-40%"
              width="120%"
              height="180%"
            >
              <feGaussianBlur stdDeviation="26" />
            </filter>
          </defs>
          <text
            class="word-glow"
            text-anchor="middle"
            filter="url(#fh-glow)"
          >
            vaporfit
          </text>
          <text
            class="word"
            text-anchor="middle"
          >
            vaporfit
          </text>
        </svg>
      </div>
      <div
        class="layer"
        data-depth="0.03"
        aria-hidden="true"
      >
        <div
          class="puff puff-high"
          v-html="PUFF_HIGH"
        />
      </div>
      <div
        class="layer"
        data-depth="0.025"
        aria-hidden="true"
      >
        <div
          class="mid"
          v-html="MID_BANK"
        />
      </div>
      <div
        class="layer"
        data-depth="0.028"
        aria-hidden="true"
      >
        <div class="haze" />
        <div
          class="land"
          v-html="LAND"
        />
      </div>
      <div
        class="layer"
        data-depth="0.05"
        aria-hidden="true"
      >
        <div class="station">
          <div
            class="st-drawing"
            v-html="STATION"
          />
          <div
            class="st-cups"
            v-html="ANEMOMETER"
          />
          <div
            class="st-vane"
            v-html="VANE"
          />
          <i class="st-beacon" />
          <i class="st-smoke" />
          <i class="st-smoke" />
          <i class="st-smoke" />
        </div>
      </div>
      <div
        class="layer"
        data-depth="0.045"
        aria-hidden="true"
      >
        <div class="lane">
          <i
            v-for="(drift, i) in DRIFTS"
            :key="i"
            class="drift"
            :style="{
              top: `${drift.top}%`,
              width: `${drift.width}px`,
              animationDuration: `${drift.duration}s`,
              animationDelay: `${-i * 19}s`,
            }"
          />
        </div>
      </div>
      <div
        class="ground"
        aria-hidden="true"
      />

      <div
        class="layer layer-lights"
        data-depth="0.028"
      >
        <ul
          ref="town"
          class="lights"
          :aria-label="`The town: ${rows.length} libraries, one lit house each. The arrow keys move between the houses.`"
          @keydown="onTownKey"
        >
          <li
            v-for="(house, i) in houses"
            :key="house.row.slug"
            class="light"
            :class="{
              'is-active': active === i,
              'is-called': called === i,
              'is-back': house.back,
            }"
            :data-verdict="house.row.interop"
            :data-align="house.align"
            :data-align-small="house.alignSmall"
            :style="house.style"
            @pointerenter="hovered = i"
            @pointerleave="hovered = hovered === i ? -1 : hovered"
            @focusin="enterFocus(i)"
            @focusout="leaveFocus($event, i)"
          >
            <button
              type="button"
              class="lamp"
              :tabindex="i === rover ? 0 : -1"
              :aria-label="house.label"
              :aria-expanded="active === i"
              :aria-controls="active === i ? cardId(i) : undefined"
              @click="pinned = pinned === i ? -1 : i"
            >
              <span class="house">
                <svg
                  :viewBox="`0 0 ${house.shape.w} ${house.shape.h}`"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    class="h-body"
                    :d="house.shape.body"
                  />
                  <path
                    class="h-roof"
                    :d="house.shape.roof"
                  />
                  <path
                    class="h-rim"
                    :d="house.shape.rim"
                  />
                  <rect
                    v-for="(d, k) in house.shape.dark"
                    :key="k"
                    class="h-dark"
                    :x="d[0]"
                    :y="d[1]"
                    :width="d[2]"
                    :height="d[3]"
                    rx="1"
                  />
                  <rect
                    class="h-win"
                    :x="house.shape.win[0]"
                    :y="house.shape.win[1]"
                    :width="house.shape.win[2]"
                    :height="house.shape.win[3]"
                    rx="1"
                  />
                </svg>
                <span class="glow" />
              </span>
            </button>
            <div
              v-if="active === i"
              :id="cardId(i)"
              class="card"
            >
              <p class="card-name">{{ house.row.name }}</p>
              <p
                class="card-wx"
                :style="{ color: WEATHER_COLOR[house.row.interop] }"
              >
                <WeatherIcon :verdict="house.row.interop" />
                <span class="card-label">{{ house.row.interop }}</span>
                <span class="card-weather">{{ WEATHER[house.row.interop] }}</span>
              </p>
              <p class="card-facts">{{ facts(house.row) }}</p>
              <p class="card-meta">
                Version {{ house.row.version
                }}<template v-if="house.row.stale">, checked with Vue {{ house.row.vue }}</template
                >.
              </p>
              <a
                class="card-link"
                :href="withBase(`/libraries/${house.row.slug}`)"
                >Open the library page</a
              >
            </div>
          </li>
        </ul>
      </div>

      <div
        class="beam"
        :class="{ 'is-on': beam.on }"
        :style="{
          left: `${beam.x}px`,
          top: `${beam.y}px`,
          width: `${beam.len}px`,
          transform: `rotate(${beam.angle}deg)`,
        }"
        aria-hidden="true"
      />

      <div
        ref="spot"
        class="plume-spot"
        data-depth="0.07"
      >
        <div
          class="bubble"
          role="status"
          :aria-live="active >= 0 ? 'off' : 'polite'"
          :data-hidden="view.hidden"
        >
          <p class="b-head">
            <WeatherIcon
              v-if="view.verdict"
              :verdict="view.verdict"
              :style="{ color: INK[view.verdict] }"
            />
            <span
              >{{ view.head
              }}<span
                v-if="view.name"
                class="b-name"
                >{{ view.name }}.</span
              ></span
            >
          </p>
          <p
            class="b-text"
            :class="{ 'is-tonight': !view.text }"
          >
            {{ view.text || tonight }}
          </p>
          <p
            v-if="view.hint"
            class="b-hint"
          >
            {{ view.hint }}
          </p>
        </div>
        <button
          type="button"
          class="plume-btn"
          aria-label="Ask Plume for the forecast of one library"
          @click="ask"
        >
          <Plume
            ref="plume"
            :mood="mood"
            :aim="aim"
            follow
            alive
            @doze="bubble.hidden = true"
            @wake="bubble.hidden = false"
          />
        </button>
      </div>

      <p class="strip-note">
        Each lit house is a library, with its label for Vue {{ toolVue }}.
        <a :href="libraries">See the table</a>
      </p>
      <ul
        class="strip"
        :aria-label="`Interop labels of ${rows.length} libraries for Vue ${toolVue}`"
      >
        <li
          v-for="verdict in ORDER"
          :key="verdict"
        >
          <a
            class="count"
            :href="libraries"
            :style="{ color: WEATHER_COLOR[verdict] }"
          >
            <WeatherIcon :verdict="verdict" />
            <b>{{ counts[verdict] }}</b>
            <span>{{ verdict }}<small>{{ WEATHER[verdict] }}</small></span>
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
  .fh {
    position: relative;
    height: max(700px, min(100svh, 1000px));
    /* `clip`, not `hidden`: focus must never scroll the scene inside the hero. */
    overflow: clip;
    isolation: isolate;
    container-type: size;
    background: #0c0b26;
    color: #f6f1ff;
  }

  /* The measures of the scene. `--hz` is the horizon and `--wb` the baseline of the giant word,
     from the top of the hero. `--cw` and `--ch` are the measured size of the copy. */
  .scene {
    --nav: 64px;
    --gutter: clamp(20px, 6cqw, 96px);
    --land: clamp(140px, 45cqh - 185px, 280px);
    --hz: calc(100cqh - var(--land));
    --copy-top: calc(var(--nav) + clamp(24px, 5cqh, 56px));
    --copy-end: calc(var(--copy-top) + var(--ch, 350px));
    --copy-right: calc(var(--gutter) + var(--cw, 560px));
    /* The x-height of the word and the lift of its baseline fit under the copy. */
    --fs: clamp(96px, min(24cqw, (var(--hz) - var(--copy-end) - 10px) / 0.66), 420px);
    --wb: calc(var(--hz) - var(--fs) * 0.2);
    /* Plume: right of the copy, in front of the word, its tail over the top of the letters. */
    --pw: clamp(220px, var(--fs) * 1.15, 400px);
    --pl: calc(var(--copy-right) + 20px - var(--pw) * 0.15);
    --pt: calc(var(--wb) - var(--fs) * 0.35 - var(--pw) * 0.925);
    --sw: min(46cqw, 700px, (var(--land) + 60px) * 2.48);
    --sr: 6cqw;
    --mast: calc(100cqw + var(--sr) - var(--sw) * 0.411);
    /* The "or" of the word sits under Plume, if the word still fits left of the mast. */
    --wmx: clamp(
      var(--fs) * 1.62 + 2cqw,
      var(--pl) + var(--pw) * 0.5 - var(--fs) * 0.27,
      min(100cqw - var(--fs) * 1.62 - 2cqw, var(--mast) - var(--fs) * 1.62 - 24px)
    );
    --hs: clamp(22px, var(--land) * 0.15, 36px);

    position: absolute;
    inset: 0;
  }

  .sky {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      #0c0b26 0,
      #13103a calc(var(--hz) * 0.24),
      #1f1953 calc(var(--hz) * 0.45),
      #33276c calc(var(--hz) * 0.61),
      #533a86 calc(var(--hz) * 0.75),
      #84498f calc(var(--hz) * 0.843),
      #bb5b8d calc(var(--hz) * 0.91),
      #e77a82 calc(var(--hz) * 0.963),
      #ffa877 var(--hz),
      #ffd39a calc(var(--hz) + 2cqh),
      #ffe2ae calc(var(--hz) + 4cqh)
    );
  }

  /* A light grain over the whole scene, like a painted sky: a tile made once, no blend mode. */
  .scene::after {
    position: absolute;
    inset: 0;
    z-index: 20;
    pointer-events: none;
    content: '';
    background-image: var(--grain, none);
    /* The grain fades out at the foot of the hero, so the scene meets the page without a seam. */
    mask-image: linear-gradient(180deg, #000 calc(100% - 140px), transparent calc(100% - 20px));
  }

  .stars {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: var(--hz);
  }

  .twinkles i {
    position: absolute;
    background: #fff6e8;
    border-radius: 50%;
    box-shadow: 0 0 6px 1px rgb(255 240 220 / 0.6);
    opacity: 0.7;
  }

  .twinkles .shoot {
    top: calc(var(--nav) + 6cqh);
    left: 20cqw;
    width: 130px;
    height: 1.4px;
    background: linear-gradient(90deg, rgb(255 240 220 / 0), rgb(255 240 220 / 0.9));
    border-radius: 1px;
    box-shadow: none;
    opacity: 0;
    transform-origin: 100% 50%;
  }

  .layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    will-change: transform;
  }

  .sun-glow {
    position: absolute;
    top: var(--hz);
    left: 50%;
    width: 140cqw;
    height: 70cqh;
    background: radial-gradient(
      closest-side,
      rgb(255 214 150 / 0.4),
      rgb(255 160 120 / 0.14) 45%,
      transparent 75%
    );
    transform: translate(-50%, -50%);
  }

  .moon {
    position: absolute;
    top: calc(var(--nav) + 4cqh);
    right: 7cqw;
    width: 64px;
    height: 64px;
  }

  /* Wide drawings reach 48px past each edge, more than the largest move of their layer. */
  .far,
  .back,
  .mid {
    position: absolute;
    right: -48px;
    left: -48px;
  }

  .far :deep(svg),
  .back :deep(svg),
  .mid :deep(svg),
  .land :deep(svg),
  .veil :deep(svg),
  .st-drawing :deep(svg),
  .st-cups :deep(svg),
  .st-vane :deep(svg),
  .puff :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .far {
    bottom: calc(100cqh - var(--hz) + 40px);
    height: clamp(200px, 24cqw, 360px);
  }

  .back {
    bottom: calc(100cqh - var(--hz) - 6px);
    height: clamp(64px, var(--fs) * 0.42, 150px);
  }

  /* The near bank lies low: it covers the foot of the letters, not the tail of the "p". */
  .mid {
    bottom: calc(100cqh - var(--hz) - 36px - var(--fs) * 0.1);
    height: clamp(96px, var(--fs) * 0.52, 190px);
  }

  .veil {
    position: absolute;
    top: calc(var(--hz) - 19cqh);
    right: -10%;
    left: -10%;
    height: 14cqh;
    animation: veil 40s ease-in-out infinite alternate;
  }

  .haze {
    position: absolute;
    top: calc(var(--hz) - 9cqh);
    right: -48px;
    left: -48px;
    height: 16cqh;
    background: linear-gradient(
      180deg,
      transparent,
      rgb(255 196 150 / 0.28) 50%,
      rgb(255 170 150 / 0.1) 70%,
      transparent
    );
  }

  .land {
    position: absolute;
    top: var(--hz);
    right: -48px;
    bottom: -32px;
    left: -48px;
  }

  .puff {
    position: absolute;
    left: 0;
  }

  .puff :deep(svg) {
    height: auto;
  }

  /* A small cloud high in the sky. It forms out of clear air right of the headline. */
  .puff-high {
    top: calc(var(--nav) + 1.5cqh);
    width: clamp(90px, 10cqw, 160px);
    animation: condense 82s linear -4s infinite;
  }

  /* A bigger cloud passes behind the giant word. */
  .puff-low {
    top: calc(var(--wb) - var(--fs) * 0.55);
    width: clamp(110px, 15cqw, 230px);
    animation: puff 190s linear -118s infinite;
  }

  /* The lane of the wisps starts right of the copy. */
  .lane {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: calc(var(--copy-right) + 24px);
  }

  .drift {
    position: absolute;
    left: 0;
    height: 26px;
    background: radial-gradient(closest-side, rgb(255 228 236 / 0.26), rgb(255 228 236 / 0));
    opacity: 0;
    animation: drift linear infinite;
  }

  /* The giant word: its baseline is above the horizon, so the tail of the "p" shows. */
  .wordmark {
    position: absolute;
    top: var(--wb);
    left: 0;
    width: 100%;
    height: 1px;
    overflow: visible;
    animation: rise 1.6s var(--vf-ease) backwards;
  }

  .wordmark text {
    font-family: var(--vf-font-display);
    font-size: var(--fs);
    font-weight: 800;
    font-variation-settings:
      'SOFT' 100,
      'WONK' 0,
      'opsz' 144;
    letter-spacing: -0.04em;
    transform: translateX(var(--wmx));
    user-select: none;
  }

  .word {
    fill: url(#fh-word);
  }

  .word-glow {
    fill: #ffb49c;
    opacity: 0.42;
  }

  /* ---------- the station on the roof ---------- */
  .station {
    position: absolute;
    top: calc(var(--hz) + 4px - var(--sw) * 0.2393);
    right: calc(var(--sr) * -1);
    width: var(--sw);
    aspect-ratio: 560 / 360;
  }

  .st-drawing {
    position: absolute;
    inset: 0;
  }

  .st-cups {
    position: absolute;
    top: 9.44%;
    left: 51.07%;
    width: 15.71%;
    height: 8.89%;
    will-change: transform;
  }

  .st-vane {
    position: absolute;
    top: 23.33%;
    left: 66.07%;
    width: 13.57%;
    height: 6.67%;
    transform-origin: 55.3% 50%;
  }

  .st-beacon {
    position: absolute;
    top: 9.44%;
    left: 58.93%;
    width: 9px;
    height: 9px;
    margin: -4.5px 0 0 -4.5px;
    background: radial-gradient(closest-side, #ff5a6e 45%, rgb(255 90 110 / 0));
    border-radius: 50%;
    opacity: 0.3;
  }

  .st-smoke {
    position: absolute;
    top: 30.6%;
    left: 88.2%;
    width: 9%;
    aspect-ratio: 1;
    background: radial-gradient(closest-side, rgb(234 220 246 / 0.7), rgb(234 220 246 / 0));
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.6);
  }

  /* The bottom of the scene melts into the page. */
  .ground {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: clamp(56px, 9cqh, 96px);
    pointer-events: none;
    background: linear-gradient(180deg, rgb(12 11 38 / 0), #0c0b26);
  }

  /* ---------- the town: a lit house for each library ---------- */
  .layer-lights {
    z-index: 4;
  }

  .lights {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* The point of a house is the middle of its base. */
  .light {
    position: absolute;
    top: calc(var(--hz) + var(--land) * var(--ry));
    left: calc(var(--x) * 1%);
    width: 0;
    height: 0;
  }

  .light.is-active {
    z-index: 2;
  }

  .lamp {
    position: absolute;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    min-width: 26px;
    min-height: 26px;
    padding: 0;
    cursor: pointer;
    pointer-events: auto;
    background: none;
    border: 0;
    border-radius: 6px;
    transform: translateX(-50%);
    -webkit-tap-highlight-color: transparent;
  }

  .lamp:focus-visible {
    outline: 2px solid #ffd28c;
    outline-offset: 3px;
  }

  .house {
    position: relative;
    display: block;
    width: calc(var(--hs) * var(--k) * var(--hw) / 32);
    height: calc(var(--hs) * var(--k) * var(--hh) / 32);
    transition: transform 0.3s var(--vf-spring);
  }

  .house svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .h-body {
    fill: #251840;
  }

  .h-roof {
    fill: #1b1234;
  }

  .h-rim {
    fill: none;
    stroke: #ffc58a;
    stroke-width: 1.2px;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.55;
    vector-effect: non-scaling-stroke;
  }

  .h-dark {
    fill: #3a2450;
  }

  .h-win {
    fill: color-mix(in srgb, var(--c) 68%, #fff3d6);
    transition: fill 0.25s ease;
  }

  /* Houses in the back row are smaller and in the haze. */
  .is-back .h-body {
    fill: #3a2757;
  }

  .is-back .h-roof {
    fill: #30204c;
  }

  .is-back .h-rim {
    opacity: 0.35;
  }

  /* A window in the fog is dim. */
  .light[data-verdict='unknown'] .h-win {
    fill: color-mix(in srgb, var(--c) 70%, #6f6696);
  }

  .glow {
    position: absolute;
    top: calc(var(--wy) * 1%);
    left: calc(var(--wx) * 1%);
    width: calc(var(--hs) * 1.25);
    aspect-ratio: 1;
    pointer-events: none;
    background: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--c) 55%, transparent),
      color-mix(in srgb, var(--c) 18%, transparent) 55%,
      transparent
    );
    opacity: 0.8;
    transform: translate(-50%, -50%);
    transition:
      transform 0.3s var(--vf-ease),
      opacity 0.3s ease;
  }

  .light[data-verdict='unknown'] .glow {
    opacity: 0.45;
  }

  .light:hover .house,
  .light.is-active .house {
    transform: translateY(-3px);
  }

  .light:hover .glow,
  .light.is-active .glow {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.6);
  }

  .light.is-active .h-win {
    fill: color-mix(in srgb, var(--c) 42%, #fffaf0);
  }

  .light.is-called .glow {
    animation: called 0.9s var(--vf-ease) 3;
  }

  .card {
    position: absolute;
    bottom: calc(var(--hs) * var(--k) * var(--hh) / 32 + 12px);
    left: 0;
    z-index: 3;
    width: max-content;
    max-width: 250px;
    padding: 11px 13px 12px;
    font-size: 13.5px;
    line-height: 1.4;
    color: #f6f1ff;
    pointer-events: auto;
    background: rgb(20 15 48 / 0.97);
    border: 1px solid rgb(255 255 255 / 0.14);
    border-radius: 14px;
    box-shadow: 0 18px 40px -16px rgb(8 4 24 / 0.8);
    transform: translateX(-50%);
    animation: card 0.22s var(--vf-ease);
  }

  /* A bridge over the gap, so the card stays open on the way to its link. */
  .card::after {
    position: absolute;
    right: 0;
    bottom: -14px;
    left: 0;
    height: 14px;
    content: '';
  }

  .light[data-align='start'] .card {
    left: -20px;
    transform: none;
  }

  .card p {
    margin: 0;
  }

  .card-name {
    font-family: var(--vf-font-display);
    font-size: 16px;
    font-weight: 650;
    font-variation-settings: 'SOFT' 100;
  }

  .card-wx {
    display: flex;
    gap: 6px;
    align-items: center;
    margin: 4px 0 6px !important;
    font-size: 15px;
  }

  .card-label {
    font-family: var(--vp-font-family-mono);
    font-size: 13px;
  }

  .card-weather {
    font-size: 13px;
    color: #c9c0ea;
  }

  .card-meta {
    color: #c9c0ea;
  }

  /* On a wide screen the bubble of Plume gives the facts; on a phone the card does. */
  .card-facts {
    display: none;
  }

  .card-link {
    display: inline-block;
    margin-top: 8px;
    font-weight: 600;
    color: #ffd28c;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }

  .card-link:hover {
    color: #ffe4b5;
  }

  .card-link:focus-visible {
    outline: 2px solid #ffd28c;
    outline-offset: 2px;
    border-radius: 2px;
  }

  /* ---------- the beam of the lantern ---------- */
  .beam {
    position: absolute;
    z-index: 5;
    height: 64px;
    margin-top: -32px;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      rgb(255 214 140 / 0.5),
      rgb(255 214 140 / 0.16) 75%,
      rgb(255 214 140 / 0.04)
    );
    opacity: 0;
    clip-path: polygon(0 47%, 100% 0, 100% 100%, 0 53%);
    transform-origin: 0 50%;
    transition: opacity 0.2s ease;
  }

  .beam.is-on {
    opacity: 1;
    transition: opacity 0.35s 0.25s ease;
  }

  /* ---------- Plume and the bubble ---------- */
  .plume-spot {
    position: absolute;
    top: max(var(--nav), var(--pt));
    left: var(--pl);
    z-index: 6;
    width: var(--pw);
  }

  .plume-btn {
    --plume-size: 100%;

    display: block;
    width: 100%;
    padding: 0;
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: 40%;
    animation: arrive 1.2s 0.45s var(--vf-ease) backwards;
    -webkit-tap-highlight-color: transparent;
  }

  .plume-btn:focus-visible {
    outline: 2px solid #ffd28c;
    outline-offset: -10px;
  }

  .bubble {
    position: absolute;
    bottom: 64%;
    left: 84%;
    z-index: 1;
    width: max-content;
    max-width: min(280px, 100cqw - var(--pl) - var(--pw) * 0.84 - 16px);
    padding: 12px 15px 13px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    color: #271c4d;
    background: rgb(255 250 244 / 0.97);
    border-radius: 18px 18px 18px 6px;
    box-shadow:
      0 18px 40px -18px rgb(20 8 40 / 0.7),
      inset 0 2px 0 rgb(255 255 255 / 0.6);
    transform-origin: 0 100%;
    transition:
      opacity 0.25s var(--vf-ease),
      transform 0.35s var(--vf-ease);
    animation: bubble 0.4s 1.25s var(--vf-ease) backwards;
  }

  .bubble[data-hidden='true'] {
    opacity: 0;
    transform: scale(0.94) translateY(6px);
  }

  .bubble::after {
    position: absolute;
    bottom: 7px;
    left: -7px;
    width: 14px;
    height: 14px;
    content: '';
    background: inherit;
    border-radius: 0 0 14px;
    clip-path: polygon(100% 0, 100% 100%, 0 100%);
    transform: rotate(12deg);
  }

  .bubble p {
    margin: 0;
  }

  .b-head {
    display: flex;
    gap: 7px;
    align-items: center;
    margin-bottom: 3px !important;
    font-family: var(--vf-font-display);
    font-size: 15.5px;
    font-weight: 650;
    font-variation-settings: 'SOFT' 100;
    line-height: 1.25;
  }

  .b-head .wx {
    font-size: 20px;
  }

  .b-name {
    white-space: nowrap;
  }

  .b-text {
    color: #4a3f6e;
  }

  .b-hint {
    margin-top: 6px !important;
    font-size: 12.5px;
    color: #5f5484;
  }

  /* ---------- the copy and the strip ---------- */
  .copy {
    position: absolute;
    top: var(--copy-top);
    left: var(--gutter);
    z-index: 8;
    width: min(600px, 100cqw - 2 * var(--gutter));
  }

  .strip-note {
    position: absolute;
    bottom: calc(clamp(18px, 4cqh, 48px) + 76px);
    left: var(--gutter);
    z-index: 8;
    margin: 0;
    font-size: 13.5px;
    color: #ece6ff;
    text-shadow:
      0 1px 2px #120c2c,
      0 0 12px #120c2c;
  }

  .strip-note a {
    color: #ffd28c;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }

  .strip {
    position: absolute;
    bottom: clamp(18px, 4cqh, 48px);
    left: var(--gutter);
    z-index: 8;
    display: flex;
    margin: 0;
    padding: 6px;
    list-style: none;
    background: rgb(13 9 34 / 0.82);
    border: 1px solid rgb(255 255 255 / 0.1);
    border-radius: 18px;
  }

  .strip li + li {
    box-shadow: -1px 0 0 rgb(255 255 255 / 0.08);
  }

  .count {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 16px 10px 12px;
    text-decoration: none;
    border-radius: 12px;
    transition: background-color 0.2s ease;
  }

  .count:hover {
    background: rgb(255 255 255 / 0.06);
  }

  .count:focus-visible {
    outline: 2px solid #ffd28c;
    outline-offset: -2px;
  }

  .count .wx {
    font-size: 28px;
  }

  .count b {
    font-family: var(--vf-font-display);
    font-size: 26px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    font-variation-settings: 'SOFT' 100;
    line-height: 1;
    color: #f6f1ff;
  }

  .count span {
    display: block;
    font-family: var(--vp-font-family-mono);
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.2;
  }

  .count small {
    display: block;
    margin-top: 2px;
    font-family: var(--vp-font-family-base);
    font-size: 12px;
    color: #a79fd0;
  }

  @container (max-height: 859px) {
    .strip-note {
      display: none;
    }
  }

  /* A narrower desktop: the station steps right, and the bubble sits over the head of Plume. */
  @container (max-width: 1100px) {
    .scene {
      --gutter: clamp(20px, 5cqw, 56px);
      --sr: 13cqw;
    }

    .bubble {
      bottom: 94%;
      left: 34%;
      max-width: min(280px, 100cqw - var(--pl) - var(--pw) * 0.34 - 16px);
    }

    .bubble::after {
      left: 18px;
      bottom: -6px;
      transform: rotate(45deg);
      clip-path: polygon(100% 0, 100% 100%, 0 100%);
      border-radius: 0 0 4px;
    }
  }

  /* A narrow screen stacks the scene: copy, Plume and its bubble, the word, the town, the strip. */
  @container (max-width: 900px) {
    .scene {
      --gutter: clamp(18px, 5cqw, 40px);
      --land: clamp(210px, 26cqh, 290px);
      --copy-top: calc(var(--nav) + clamp(12px, 3cqh, 40px));
      --fs: min(27cqw, 240px);
      --wmx: 50cqw;
      --pw: clamp(160px, 46cqw, 250px);
      --pl: calc(100cqw - var(--gutter) - var(--pw) * 0.9);
      --pt: calc(var(--wb) - var(--fs) * 0.3 - var(--pw) * 0.925);
      --hs: clamp(22px, 7.4cqw, 34px);
    }

    .station,
    .puff-high {
      display: none;
    }

    .lane {
      top: calc(var(--copy-end) + 8px);
      left: 0;
    }

    /* Flat banks, so the clouds cover only the foot of the smaller word. */
    .mid,
    .back {
      transform: scaleY(0.6);
      transform-origin: 50% 100%;
    }

    .word-glow {
      fill: #4a1e54;
      opacity: 0.4;
    }

    .sky {
      background: linear-gradient(
        180deg,
        #0c0b26 0,
        #13103a calc(var(--hz) * 0.24),
        #1f1953 calc(var(--hz) * 0.45),
        #33276c calc(var(--hz) * 0.62),
        #533a86 calc(var(--hz) - 130px),
        #84498f calc(var(--hz) - 70px),
        #bb5b8d calc(var(--hz) - 34px),
        #e77a82 calc(var(--hz) - 14px),
        #ffa877 var(--hz),
        #ffd39a calc(var(--hz) + 2cqh),
        #ffe2ae calc(var(--hz) + 4cqh)
      );
    }

    .haze {
      opacity: 0.5;
    }

    .moon {
      top: calc(var(--nav) + 6px);
      right: 6cqw;
      width: 46px;
      height: 46px;
    }

    .bubble {
      top: 0;
      right: 88%;
      bottom: auto;
      left: auto;
      max-width: min(260px, var(--pl) + var(--pw) * 0.12 - var(--gutter));
      font-size: 13px;
      border-radius: 16px 6px 16px 16px;
      transform-origin: 100% 0;
    }

    .bubble::after {
      top: 9px;
      right: -7px;
      bottom: auto;
      left: auto;
      border-radius: 0 14px 0 0;
      clip-path: polygon(0 0, 100% 0, 0 100%);
      transform: rotate(-12deg);
    }

    .b-head {
      font-size: 14px;
    }

    .light {
      top: calc(var(--hz) + var(--land) * var(--mry));
      left: calc(var(--mx) * 1%);
    }

    .light[data-align] .card {
      left: 0;
      transform: translateX(-50%);
    }

    .light[data-align-small='start'] .card {
      left: -20px;
      transform: none;
    }

    .light[data-align-small='end'] .card {
      right: -20px;
      left: auto;
      transform: none;
    }
  }

  @container (max-width: 640px) {
    /* On a phone the strip already gives tonight's counts, and the bubble must stay short. */
    .b-text.is-tonight {
      display: none;
    }

    /* The card and the bubble do not both fit: the card takes the facts. */
    .has-card .bubble {
      opacity: 0;
      transform: scale(0.94) translateY(6px);
    }

    .card-facts {
      display: block;
      margin-bottom: 2px !important;
    }

    /* The strip links to the table; on a phone the note would cover the town. */
    .strip-note {
      display: none;
    }

    .strip {
      right: var(--gutter);
      bottom: 16px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      padding: 4px;
      border-radius: 16px;
    }

    .strip li + li {
      box-shadow: none;
    }

    .strip li:nth-child(n + 3) {
      border-top: 1px solid rgb(255 255 255 / 0.08);
    }

    .strip li:nth-child(2n) {
      border-left: 1px solid rgb(255 255 255 / 0.08);
    }

    .count {
      gap: 8px;
      padding: 9px 10px;
    }

    .count .wx {
      font-size: 24px;
    }

    .count b {
      font-size: 23px;
    }
  }

  @media (max-width: 900px) {
    .fh {
      height: max(880px, min(100svh, 1100px));
    }
  }

  /* The loops: only `transform` and `opacity` move. */
  @media (prefers-reduced-motion: no-preference) {
    .twinkles i {
      animation: twinkle 4s ease-in-out infinite;
    }

    .twinkles .shoot {
      animation: shoot 17s linear 6s infinite;
    }

    .st-cups :deep(.spin) {
      animation: spin 2.4s linear infinite;
    }

    .st-vane {
      animation: vane 7s ease-in-out infinite;
    }

    .st-beacon {
      animation: beacon 2.8s ease-in-out infinite;
    }

    .st-smoke {
      animation: smoke 6s linear infinite;
    }

    .st-smoke:nth-of-type(3) {
      animation-delay: 2s;
    }

    .st-smoke:nth-of-type(4) {
      animation-delay: 4s;
    }
  }

  /* Off screen or in a hidden tab, every loop stops. */
  .fh.is-paused :deep(*) {
    animation-play-state: paused !important;
  }

  @media (prefers-reduced-motion: reduce) {
    .veil,
    .puff,
    .drift,
    .wordmark,
    .plume-btn,
    .bubble,
    .light .glow,
    .twinkles .shoot {
      animation: none !important;
    }

    .twinkles .shoot {
      display: none;
    }

    .puff-high {
      transform: translateX(46cqw);
    }

    .puff-low {
      transform: translateX(70cqw);
    }

    .drift {
      opacity: 1;
    }

    .drift:nth-child(odd) {
      transform: translateX(20cqw);
    }

    .drift:nth-child(even) {
      transform: translateX(5cqw);
    }

    .beam,
    .beam.is-on {
      transition: none;
    }
  }

  @keyframes veil {
    from {
      transform: translateX(-3%);
    }

    to {
      transform: translateX(3%);
    }
  }

  @keyframes puff {
    from {
      transform: translateX(-30cqw);
    }

    to {
      transform: translateX(130cqw);
    }
  }

  @keyframes condense {
    0% {
      opacity: 0;
      transform: translateX(42cqw) scale(0.85);
    }

    8% {
      opacity: 1;
      transform: translateX(49cqw) scale(1);
    }

    100% {
      opacity: 1;
      transform: translateX(130cqw);
    }
  }

  /* A wisp fades in at the start of its lane, so it never crosses the copy. */
  @keyframes drift {
    0% {
      opacity: 0;
      transform: translateX(0);
    }

    12% {
      opacity: 1;
    }

    100% {
      opacity: 1;
      transform: translateX(100cqw);
    }
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(44px);
    }
  }

  @keyframes arrive {
    from {
      opacity: 0;
      transform: translateY(56px) scale(0.9);
    }
  }

  @keyframes bubble {
    from {
      opacity: 0;
      transform: scale(0.94) translateY(6px);
    }
  }

  @keyframes card {
    from {
      opacity: 0;
      translate: 0 4px;
    }
  }

  @keyframes called {
    0%,
    100% {
      transform: translate(-50%, -50%) scale(1);
    }

    40% {
      transform: translate(-50%, -50%) scale(2.6);
    }
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes beacon {
    0%,
    70%,
    100% {
      opacity: 0.3;
    }

    80% {
      opacity: 1;
    }
  }

  @keyframes vane {
    0%,
    100% {
      transform: scaleX(1);
    }

    50% {
      transform: scaleX(0.86);
    }
  }

  @keyframes smoke {
    0% {
      opacity: 0;
      transform: translate(-50%, -50%) scale(0.6);
    }

    15% {
      opacity: 0.7;
    }

    100% {
      opacity: 0;
      transform: translate(-120%, -260%) scale(2.2);
    }
  }

  @keyframes twinkle {
    0%,
    100% {
      opacity: 0.85;
      transform: scale(1);
    }

    50% {
      opacity: 0.2;
      transform: scale(0.6);
    }
  }

  @keyframes shoot {
    0%,
    93% {
      opacity: 0;
      transform: rotate(19deg) translateX(0);
    }

    94% {
      opacity: 1;
    }

    98%,
    100% {
      opacity: 0;
      transform: rotate(19deg) translateX(280px);
    }
  }
</style>
