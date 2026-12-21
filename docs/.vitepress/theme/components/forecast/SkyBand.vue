<script setup lang="ts">
  // A strip of sky between two sections, so the evening goes on down the page. Three kinds: a fog
  // bank, a dark horizon of hills with a few lit windows, or a thin band of stars. It is a
  // decoration: full width, transparent at the top and the bottom, so it melts into the page.
  //
  // The drawings are made once, here, from fixed seeds. The only motion is a slow drift of a
  // layer with `transform`. It runs only while the band is on screen, and never with reduced
  // motion.
  import { onBeforeUnmount, onMounted, ref } from 'vue';

  import { rng } from './scene';

  defineProps<{ kind: 'fog' | 'hills' | 'stars' }>();

  const f1 = (n: number): string => n.toFixed(1);
  const image = (svg: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  // A tile that repeats across: each shape is drawn again one tile left and right, so the seam
  // never shows while the layer drifts.
  const W = 1200;
  const H = 160;

  function fogTile(
    seed: number,
    count: number,
    alpha: number,
    [rx0, rx1]: [number, number],
    [ry0, ry1]: [number, number],
  ): string {
    const r = rng(seed);
    let shapes = '';
    for (let i = 0; i < count; i++) {
      const cx = r() * W;
      const cy = 60 + r() * 40;
      const rx = rx0 + r() * (rx1 - rx0);
      const ry = Math.min(ry0 + r() * (ry1 - ry0), cy - 4, H - cy - 4);
      const o = f1(alpha * (0.55 + r() * 0.45));
      const fill = r() < 0.25 ? 'url(#w)' : 'url(#c)';
      for (const dx of [-W, 0, W]) {
        shapes += `<ellipse cx="${f1(cx + dx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}" opacity="${o}"/>`;
      }
    }
    return image(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><radialGradient id="c"><stop offset="0" stop-color="#d9d0f6"/><stop offset=".5" stop-color="#d9d0f6" stop-opacity=".45"/><stop offset="1" stop-color="#d9d0f6" stop-opacity="0"/></radialGradient><radialGradient id="w"><stop offset="0" stop-color="#f3c9dc"/><stop offset=".5" stop-color="#f3c9dc" stop-opacity=".4"/><stop offset="1" stop-color="#f3c9dc" stop-opacity="0"/></radialGradient></defs>${shapes}</svg>`,
    );
  }

  function starTile(seed: number, count: number): string {
    const r = rng(seed);
    let dots = '';
    for (let i = 0; i < count; i++) {
      const x = r() * W;
      // More stars near the middle of the band.
      const y = H / 2 + (r() + r() + r() - 1.5) * H * 0.42;
      const big = r() < 0.08;
      const s = big ? 1.3 + r() * 0.5 : 0.45 + r() * 0.65;
      const fill = r() < 0.2 ? '#ffe2b8' : '#f2ecff';
      const o = f1(0.35 + r() * 0.6);
      for (const dx of x < 12 ? [0, W] : x > W - 12 ? [0, -W] : [0]) {
        dots += `<circle cx="${f1(x + dx)}" cy="${f1(y)}" r="${f1(s)}" fill="${fill}" opacity="${o}"/>`;
        if (big) {
          dots += `<path d="M${f1(x + dx - s * 3.5)} ${f1(y)}H${f1(x + dx + s * 3.5)}M${f1(x + dx)} ${f1(y - s * 3.5)}V${f1(y + s * 3.5)}" stroke="${fill}" stroke-width=".6" opacity=".45"/>`;
        }
      }
    }
    return image(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${dots}</svg>`,
    );
  }

  // The hills: three ridges, the far one lit at its crest, and a few hamlets with lit windows.
  const HILLS = (() => {
    const r = rng(61);
    const HW = 1600;
    const HH = 160;
    const ridge = (y0: number, waves: [number, number, number][]): string => {
      let d = `M-20 ${HH}L-20 ${y0}`;
      for (let x = -20; x <= HW + 20; x += 20) {
        const y = y0 + waves.reduce((sum, [a, f, p]) => sum + a * Math.sin(x / f + p), 0);
        d += `L${x} ${f1(y)}`;
      }
      return `${d}L${HW + 20} ${HH}Z`;
    };
    const crest = (x: number, y0: number, waves: [number, number, number][]): number =>
      y0 + waves.reduce((sum, [a, f, p]) => sum + a * Math.sin(x / f + p), 0);
    const far: [number, number, number][] = [
      [14, 170, 0.6],
      [6, 61, 2.1],
    ];
    const mid: [number, number, number][] = [
      [15, 240, 2.4],
      [5, 83, 0.9],
    ];
    const near: [number, number, number][] = [
      [10, 300, 4.2],
      [3, 97, 1.7],
    ];
    let town = '';
    for (const [cx, count, y0, waves, k] of [
      [180, 3, 86, mid, 1],
      [430, 4, 86, mid, 1],
      [760, 3, 112, near, 1.2],
      [1060, 5, 86, mid, 1],
      [1380, 3, 112, near, 1.2],
    ] as [number, number, number, [number, number, number][], number][]) {
      for (let i = 0; i < count; i++) {
        const x = cx + (i - count / 2) * 15 * k + r() * 6;
        const w = (9 + r() * 6) * k;
        const h = (7 + r() * 5) * k;
        const base = crest(x + w / 2, y0, waves) + 5 * k;
        const roof = r() < 0.6;
        town += `<path d="M${f1(x)} ${f1(base)}V${f1(base - h)}${roof ? `L${f1(x + w / 2)} ${f1(base - h - w * 0.45)}L${f1(x + w)} ${f1(base - h)}` : `H${f1(x + w)}`}V${f1(base)}Z" fill="${k > 1 ? '#0d0b25' : '#14102f'}"/>`;
        if (r() < 0.75) {
          const wx = x + w * (0.3 + r() * 0.2);
          const wy = base - h * 0.62;
          const warm = r() < 0.8;
          town += `<circle cx="${f1(wx + 1.3 * k)}" cy="${f1(wy + 1.6 * k)}" r="${f1(7 * k)}" fill="url(#sb-hill-glow)"/><rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(2.6 * k)}" height="${f1(3.2 * k)}" fill="${warm ? '#ffc47a' : '#ffe9c8'}"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 ${HW} ${HH}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><radialGradient id="sb-hill-glow"><stop offset="0" stop-color="#ffbe6a" stop-opacity=".35"/><stop offset="1" stop-color="#ffbe6a" stop-opacity="0"/></radialGradient></defs><path d="${ridge(58, far)}" fill="#1f1844"/><path d="${ridge(57, far)}" fill="none" stroke="#ff9f8a" stroke-opacity=".26" stroke-width="1.2"/><path d="${ridge(86, mid)}" fill="#15112f"/><path d="${ridge(85, mid)}" fill="none" stroke="#c98ad0" stroke-opacity=".12" stroke-width="1"/>${town}<path d="${ridge(112, near)}" fill="#0d0b25"/></svg>`;
  })();

  // The back of the bank is long and low; the front is in round puffs.
  const FOG_BACK = fogTile(7, 9, 0.15, [200, 380], [30, 46]);
  const FOG_FRONT = fogTile(19, 11, 0.17, [70, 150], [26, 50]);
  const MIST = fogTile(31, 5, 0.1, [160, 320], [24, 40]);
  const STARS = starTile(47, 90);
  const STARS_FAR = starTile(53, 90);

  const root = ref<HTMLElement | null>(null);
  const shown = ref(false);
  let observer: IntersectionObserver | undefined;

  function onVisibility(): void {
    if (document.visibilityState === 'hidden') {
      shown.value = false;
    } else if (root.value) {
      observer?.unobserve(root.value);
      observer?.observe(root.value);
    }
  }

  onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
      shown.value = entry.isIntersecting && document.visibilityState !== 'hidden';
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
  <div
    ref="root"
    class="sb"
    :class="{ 'is-shown': shown }"
    :data-kind="kind"
    aria-hidden="true"
  >
    <template v-if="kind === 'fog'">
      <div
        class="track slow"
        :style="{ backgroundImage: FOG_BACK }"
      />
      <div
        class="track fast"
        :style="{ backgroundImage: FOG_FRONT }"
      />
    </template>

    <template v-else-if="kind === 'hills'">
      <div class="glow" />
      <div
        class="hills"
        v-html="HILLS"
      />
      <div
        class="track mist"
        :style="{ backgroundImage: MIST }"
      />
    </template>

    <template v-else>
      <div
        class="track far"
        :style="{ backgroundImage: STARS_FAR }"
      />
      <div
        class="track slow"
        :style="{ backgroundImage: STARS }"
      />
    </template>
  </div>
</template>

<style scoped>
  /* Full width, also inside a narrower column. The page clips the overflow on the x axis. */
  .sb {
    /* A tile of the drawings has the shape 7.5 : 1, so it is never stretched. */
    --h: clamp(6.5rem, 11vw, 10rem);
    --tile: calc(var(--h) * 7.5);

    position: relative;
    width: 100vw;
    height: var(--h);
    margin-inline: calc(50% - 50vw);
    overflow: hidden;
    pointer-events: none;
  }

  /* A layer six tiles wide, wider than any screen plus one tile. It drifts one tile to the left,
     then starts again. The keyframes use no variable, so the drift runs on the compositor. */
  .track {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: calc(var(--tile) * 6);
    background-repeat: repeat-x;
    background-size: var(--tile) 100%;
  }

  /* fog: two layers of soft banks, faded at the top and the bottom */
  .sb[data-kind='fog'] {
    mask-image: linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent);
  }

  /* hills: a warm glow behind the crest, the ridges, and a mist low in the valley */
  .sb[data-kind='hills'] {
    mask-image: linear-gradient(180deg, #000 55%, transparent);
  }

  .glow {
    position: absolute;
    inset: 10% -10% 0;
    background:
      radial-gradient(42% 60% at 30% 70%, rgb(255 140 140 / 0.12), transparent 70%),
      radial-gradient(38% 55% at 72% 72%, rgb(180 110 200 / 0.12), transparent 70%);
  }

  .hills {
    position: absolute;
    inset: 0;
  }

  .hills :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .mist {
    top: 52%;
    bottom: -8%;
    opacity: 0.8;
  }

  /* stars: a thin band, more stars near its middle */
  .sb[data-kind='stars'] {
    --h: clamp(6rem, 9vw, 8rem);

    mask-image: linear-gradient(180deg, transparent, #000 25%, #000 75%, transparent);
  }

  .sb[data-kind='stars'] .far {
    background-repeat: repeat;
    background-size: calc(var(--tile) / 2) 50%;
    opacity: 0.55;
  }

  @media (prefers-reduced-motion: no-preference) {
    .track {
      animation: drift 220s linear infinite paused;
    }

    .is-shown .track {
      animation-play-state: running;
    }

    .track.fast {
      animation-duration: 130s;
    }

    .track.mist {
      animation-duration: 160s;
    }

    .track.far {
      animation-duration: 420s;
    }
  }

  @keyframes drift {
    to {
      transform: translateX(calc(-100% / 6));
    }
  }
</style>
