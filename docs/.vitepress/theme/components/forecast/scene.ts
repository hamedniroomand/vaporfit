// The drawings of the evening world, as SVG strings. Every shape comes from a fixed seed, so the
// server and the browser make the same markup. The strings go into `v-html`; the components style
// their animated parts with `:deep()`.

/** A small seeded random, so the clouds, hills and stars are the same on each load. */
export function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Puff = [x: number, y: number, r: number];

const f1 = (n: number): string => n.toFixed(1);

// A formation is a mound of puffs on a dome profile, lit from behind by the sun at the horizon.
function formation(
  r: () => number,
  cx: number,
  base: number,
  width: number,
  height: number,
): Puff[] {
  const puffs: Puff[] = [];
  const n = Math.max(4, Math.round(width / 34));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const dome = Math.pow(Math.sin(Math.PI * (0.06 + t * 0.88)), 0.9);
    const rad = 14 + dome * height * (0.32 + r() * 0.22);
    const x = cx - width / 2 + t * width + (r() - 0.5) * 16;
    const y = base - dome * height * (0.62 + r() * 0.16) + rad * 0.35;
    puffs.push([x, y, rad]);
  }
  for (let k = 0; k < Math.round(width / 160); k++) {
    const t = 0.25 + r() * 0.5;
    const dome = Math.sin(Math.PI * t);
    const rad = height * (0.18 + r() * 0.14);
    puffs.push([cx - width / 2 + t * width, base - dome * height * 0.95 + rad * 0.4, rad]);
  }
  return puffs;
}

function circles(puffs: Puff[], dy = 0, dr = 0, k = 1): string {
  return puffs
    .map(
      ([x, y, rr]) =>
        `<circle cx="${f1(x)}" cy="${f1(y + dy * rr)}" r="${f1(Math.max(1, rr * k + dr))}"/>`,
    )
    .join('');
}

interface Bank {
  id: string;
  seed: number;
  h: number;
  base: number;
  forms: [cx: number, w: number, h: number][];
  rimTop: string;
  rimBottom: string;
  top: string;
  bottom: string;
  light: string;
  lightOp: number;
  edge: number;
}

// A bank of cumulus along the horizon. It is the only place with a turbulence filter, and it
// never changes after the first paint; the page moves it only with `transform`.
function bank(b: Bank): string {
  const r = rng(b.seed);
  const flat = b.forms.flatMap(([cx, w, ht]) => formation(r, cx, b.base, w, ht));
  const tops = flat.filter(p => p[2] > 30);
  const y0 = b.base - b.h * 0.9;
  return `<svg viewBox="0 0 1440 ${b.h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><linearGradient id="${b.id}r" x1="0" y1="${y0}" x2="0" y2="${b.base}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${b.rimTop}"/><stop offset="1" stop-color="${b.rimBottom}"/></linearGradient><linearGradient id="${b.id}g" x1="0" y1="${y0}" x2="0" y2="${b.base}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${b.top}"/><stop offset="1" stop-color="${b.bottom}"/></linearGradient><filter id="${b.id}f" x="-5%" y="-40%" width="110%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="3" seed="${b.seed}"/><feDisplacementMap in="SourceGraphic" scale="${b.edge}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.1"/></filter><filter id="${b.id}b" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="${b.id}c" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></defs><g filter="url(#${b.id}f)"><g fill="url(#${b.id}r)" filter="url(#${b.id}b)">${circles(flat, -0.03, 2.6)}</g><g fill="url(#${b.id}g)">${circles(flat, 0.05, -0.6)}<rect x="-40" y="${b.base - 4}" width="1520" height="${b.h}"/></g><g fill="${b.light}" opacity="${b.lightOp}" filter="url(#${b.id}c)">${circles(tops, -0.22, 0, 0.62)}</g></g></svg>`;
}

/** The far bank, behind the wordmark. */
export const BACK_BANK = bank({
  id: 'fh-bk',
  seed: 5,
  h: 140,
  base: 136,
  edge: 7,
  forms: [
    [120, 320, 70],
    [420, 280, 50],
    [700, 360, 80],
    [1000, 300, 60],
    [1300, 380, 90],
  ],
  rimTop: '#ffb3c0',
  rimBottom: '#ffd9a0',
  top: '#b4648f',
  bottom: '#e88a86',
  light: '#f0a3b0',
  lightOp: 0.5,
});

/** The near bank, in front of the foot of the wordmark. */
export const MID_BANK = bank({
  id: 'fh-md',
  seed: 3,
  h: 170,
  base: 166,
  edge: 10,
  forms: [
    [-10, 380, 120],
    [320, 240, 62],
    [555, 170, 46],
    [700, 160, 36],
    [905, 300, 96],
    [1200, 220, 58],
    [1420, 300, 110],
    [1075, 170, 40],
  ],
  rimTop: '#f2a0b8',
  rimBottom: '#ffcf96',
  top: '#86518f',
  bottom: '#4a2d68',
  light: '#b47aa6',
  lightOp: 0.55,
});

/** A small cumulus that drifts. It has no turbulence, because it moves. */
export function puff(id: string, seed: number, w: number, h: number): string {
  const r = rng(seed);
  const puffs = formation(r, w / 2, h - 6, w * 0.86, h * 0.9);
  const tops = puffs.filter(p => p[2] > 14);
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b787b4"/><stop offset=".7" stop-color="#8a5592"/><stop offset="1" stop-color="#6d4282"/></linearGradient><linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd0dc"/><stop offset="1" stop-color="#ffd59a"/></linearGradient><linearGradient id="${id}fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${id}c" maskContentUnits="userSpaceOnUse"><rect x="-40" y="-40" width="${w + 80}" height="${h + 40}" fill="url(#${id}fade)"/></mask><filter id="${id}s" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2"/></filter><filter id="${id}t" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5"/></filter></defs><g mask="url(#${id}c)"><g fill="url(#${id}r)" filter="url(#${id}s)">${circles(puffs, 0.02, 2)}</g><g fill="url(#${id}b)">${circles(puffs, 0.07, -0.5)}</g><g fill="#e4b7cf" opacity=".55" filter="url(#${id}t)">${circles(tops, -0.25, 0, 0.6)}</g></g></svg>`;
}

/** Thin lit streaks of altostratus, high behind everything. */
export const FAR_STREAKS = (() => {
  const r = rng(11);
  let streaks = '';
  for (let i = 0; i < 18; i++) {
    const y = 170 + r() * 175;
    const x = r() * 1440;
    const len = 120 + r() * 380;
    const th = 2 + r() * 8 * (y / 340);
    const hot = y > 250;
    streaks += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${len.toFixed(0)}" ry="${f1(th)}" fill="${hot ? '#ffc6a0' : '#e79bbb'}" opacity="${hot ? 0.5 : 0.28}"/>`;
  }
  return `<svg viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><filter id="fh-far" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="6 2.4"/></filter></defs><g filter="url(#fh-far)">${streaks}</g></svg>`;
})();

/** Soft bands of light low in the sky. They sit behind the wordmark. */
export const VEIL = `<svg viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><filter id="fh-veil" x="-10%" y="-300%" width="120%" height="700%"><feGaussianBlur stdDeviation="9 3"/></filter></defs><g filter="url(#fh-veil)"><ellipse cx="300" cy="62" rx="330" ry="6" fill="#ffd9e4" opacity=".5"/><ellipse cx="760" cy="84" rx="260" ry="5" fill="#ffe4d0" opacity=".45"/><ellipse cx="1240" cy="48" rx="360" ry="7" fill="#f6cde6" opacity=".42"/><ellipse cx="980" cy="20" rx="160" ry="3.5" fill="#fff0f6" opacity=".35"/><ellipse cx="120" cy="100" rx="200" ry="4" fill="#ffe0cc" opacity=".4"/></g></svg>`;

/** Far hills in haze with a village on them, then nearer and darker hills with more houses. The
 * 25 lit houses of the libraries are buttons on top of this drawing. Nothing in it moves. */
export const LAND = (() => {
  const r = rng(7);
  const W = 1440;
  const H = 340;
  const FAR: [number, number, number][] = [
    [5, 90, 0],
    [3, 37, 2],
  ];
  const MID: [number, number, number][] = [
    [16, 170, 1],
    [6, 61, 0.4],
  ];
  const NEAR: [number, number, number][] = [
    [22, 260, 2.2],
    [8, 80, 1],
  ];
  const at = (x: number, y0: number, amps: [number, number, number][]): number =>
    y0 + amps.reduce((s, [a, f, p]) => s + a * Math.sin(x / f + p), 0);
  const hill = (y0: number, amps: [number, number, number][], step = 20): string => {
    let d = `M-20 ${H}L-20 ${y0}`;
    for (let x = -20; x <= W + 20; x += step) {
      d += `L${x} ${f1(at(x, y0, amps))}`;
    }
    return `${d}L${W + 20} ${H}Z`;
  };
  // One house: a body and a roof (gable, flat or steep), with a lit window or two.
  const house = (x: number, base: number, w: number, h: number, kind: number): string => {
    const top = base - h;
    if (kind === 0) {
      return `M${f1(x)} ${f1(base)}V${f1(top)}L${f1(x + w / 2)} ${f1(top - w * 0.42)}L${f1(x + w)} ${f1(top)}V${f1(base)}Z`;
    }
    if (kind === 1) {
      return `M${f1(x)} ${f1(base)}V${f1(top)}H${f1(x + w)}V${f1(base)}Z`;
    }
    return `M${f1(x)} ${f1(base)}V${f1(top)}L${f1(x + w / 2)} ${f1(top - w * 0.8)}L${f1(x + w)} ${f1(top)}V${f1(base)}Z`;
  };
  const village = (
    from: number,
    y0: number,
    amps: [number, number, number][],
    size: number,
    drop: [number, number],
    gap: number,
    lit: number,
  ): { roofs: string; windows: string; trees: string } => {
    let roofs = '';
    let windows = '';
    let trees = '';
    for (let x = from; x < W + 10;) {
      const w = size * (0.7 + r() * 0.6);
      const h = size * (0.55 + r() * 0.5);
      const base = at(x + w / 2, y0, amps) + drop[0] + r() * drop[1];
      const kind = r() < 0.6 ? 0 : r() < 0.6 ? 1 : 2;
      if (r() < 0.16) {
        trees += `<circle cx="${f1(x + w / 2)}" cy="${f1(base - size * 0.45)}" r="${f1(size * 0.5)}"/>`;
      } else {
        roofs += `<path d="${house(x, base, w, h, kind)}"/>`;
        if (r() < lit) {
          const ww = Math.max(1.4, size * 0.18);
          windows += `<rect x="${f1(x + w * (0.25 + r() * 0.35))}" y="${f1(base - h * 0.72)}" width="${f1(ww)}" height="${f1(ww * 1.15)}"/>`;
        }
      }
      x += w + r() * gap;
    }
    return { roofs, windows, trees };
  };
  const far = village(-12, 10, FAR, 10, [6, 30], 16, 0.5);
  const mid = village(-16, 96, MID, 20, [4, 14], 26, 0.55);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><defs><linearGradient id="fh-h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a80"/><stop offset=".22" stop-color="#5a3566"/><stop offset=".6" stop-color="#2c1c4a"/><stop offset="1" stop-color="#1d1438"/></linearGradient><linearGradient id="fh-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f1f4f"/><stop offset="1" stop-color="#160f2f"/></linearGradient><linearGradient id="fh-h3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191233"/><stop offset="1" stop-color="#0f0b24"/></linearGradient><filter id="fh-hz" x="-10%" y="-300%" width="120%" height="700%"><feGaussianBlur stdDeviation="10 5"/></filter></defs><ellipse cx="720" cy="8" rx="900" ry="14" fill="#ffcf9a" opacity=".55" filter="url(#fh-hz)"/><path d="${hill(10, FAR)}" fill="url(#fh-h1)"/><g fill="#4a2b5e" opacity=".55">${far.trees}</g><g fill="#43285a" opacity=".85">${far.roofs}</g><g fill="#ffcf8a" opacity=".8">${far.windows}</g><path d="${hill(96, MID, 16)}" fill="url(#fh-h2)"/><g fill="#1f1438">${mid.trees}</g><g fill="#1b1234">${mid.roofs}</g><g fill="#ffc47a" opacity=".85">${mid.windows}</g><path d="${hill(190, NEAR, 16)}" fill="url(#fh-h3)"/></svg>`;
})();

/** The weather station on the roof: a hut with a lit window, a screen, a mast and a chimney.
 * Nothing in it moves; the cups, the vane, the beacon and the smoke are separate. */
export const STATION = (() => {
  const D = '#0c0720';
  const D2 = '#140c2b';
  const louvers = Array.from({ length: 5 }, (_, i) => `<path d="M235 ${193 + i * 7}h50"/>`).join(
    '',
  );
  const bulbs = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 0.5) / 9;
    const x = 228 + t * 98;
    const y = 152 + t * -40 + Math.sin(t * Math.PI) * 22;
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#ffc870" opacity=".22"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.1" fill="${i % 3 ? '#ffd58a' : '#ffefc8'}"/>`;
  }).join('');
  const boards = Array.from(
    { length: 14 },
    (_, i) => `<path d="M${i * 42 + (i % 2) * 21} 276v84"/>`,
  ).join('');
  return `<svg viewBox="0 0 560 360" aria-hidden="true" focusable="false"><defs><linearGradient id="fh-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffc58a" stop-opacity=".95"/><stop offset="1" stop-color="#ff9a8a" stop-opacity=".35"/></linearGradient><linearGradient id="fh-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a8"/><stop offset="1" stop-color="#f5a623"/></linearGradient><radialGradient id="fh-wg"><stop offset="0" stop-color="#ffbe5c" stop-opacity=".42"/><stop offset="1" stop-color="#ffbe5c" stop-opacity="0"/></radialGradient><linearGradient id="fh-scr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfb0c4"/><stop offset=".5" stop-color="#8a6f9e"/><stop offset="1" stop-color="#3a2d5e"/></linearGradient><linearGradient id="fh-deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d48"/><stop offset="1" stop-color="${D2}"/></linearGradient></defs><g stroke="${D}" stroke-linecap="round" fill="none"><path d="M330 246V56" stroke-width="4.5"/><path d="M310 246L330 196L350 246M318 226H342" stroke-width="2.5"/><path d="M412 246V96" stroke-width="3.5"/></g><path d="M328.4 244V60" stroke="#ffc58a" stroke-width="1" opacity=".35"/><circle cx="330" cy="50" r="4.5" fill="${D}"/><path d="M330 46V36" stroke="${D}" stroke-width="2"/><circle cx="330" cy="34" r="2.8" fill="#7a2c45"/><g transform="translate(412 122)" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="${D}" text-anchor="middle"><path d="M-26 0H26M-9 6L9 -6" stroke="${D}" stroke-width="2.2"/><text x="-34" y="4">W</text><text x="34" y="4">E</text><text x="14" y="-9">N</text><text x="-14" y="18">S</text></g><path d="M226 154Q280 156 330 110" stroke="${D}" stroke-width="1.2" fill="none" opacity=".9"/>${bulbs}<path d="M240 246V224M280 246V224M246 246V227M274 246V227" stroke="${D}" stroke-width="3"/><path d="M226 188L260 175L294 188Z" fill="#b896b8"/><path d="M226 188L260 175" stroke="#ffd2b0" stroke-width="1.2" opacity=".8"/><rect x="231" y="188" width="58" height="36" rx="2" fill="url(#fh-scr)"/><g stroke="#5f4b86" stroke-width="1.5" opacity=".8">${louvers}</g><path d="M260 188V224" stroke="#4d3d72" stroke-width="1.2" opacity=".8"/><circle cx="132" cy="200" r="100" fill="url(#fh-wg)"/><path d="M70 168L150 142L226 168V248H70Z" fill="${D2}"/><path d="M60 171L150 140L236 171" stroke="${D}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M57 166L150 134.5L239 166" stroke="url(#fh-rim)" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M72 170V246" stroke="#ffc58a" stroke-width="1.2" opacity=".35"/><rect x="90" y="180" width="58" height="42" rx="3" fill="#2a1630"/><rect x="92" y="182" width="54" height="38" rx="2" fill="url(#fh-win)"/><path d="M119 182V220M92 201H146" stroke="#3a2445" stroke-width="3"/><rect x="127" y="210" width="9" height="8" rx="1.5" fill="#3a2445"/><path d="M137 212.5a2.5 2.5 0 0 1 0 4" stroke="#3a2445" stroke-width="1.4" fill="none"/><rect x="164" y="186" width="36" height="62" rx="2" fill="${D}"/><path d="M200 190V246" stroke="#ffcf86" stroke-width="1.6" opacity=".9"/><rect x="472" y="132" width="44" height="116" fill="${D2}"/><path d="M473 136V246" stroke="#ffc58a" stroke-width="1.2" opacity=".35"/><rect x="466" y="124" width="56" height="12" rx="2" fill="${D}"/><path d="M466 124.6H522" stroke="url(#fh-rim)" stroke-width="1.6"/><g stroke="#1e1438" stroke-width="2"><path d="M472 154h44M472 178h44M472 202h44M472 226h44M494 136v18M484 154v24M504 178v24M490 202v24"/></g><path d="M0 244H560V264H0Z" fill="url(#fh-deck)"/><path d="M0 244.5H560" stroke="#ffc58a" stroke-width="1" opacity=".25"/><path d="M-10 264H570V360H-10Z" fill="${D}"/><path d="M-10 264.5H570" stroke="url(#fh-rim)" stroke-width="1.6"/><g stroke="#150d2c" stroke-width="2">${boards}</g></svg>`;
})();

/** The cups of the anemometer on the mast. It is its own small SVG, so its spin repaints only
 * itself. It sits at 286..374 x 34..66 of the station drawing. */
export const ANEMOMETER = (() => {
  const D = '#0c0720';
  const blades = [0, 120, 240]
    .map(
      a =>
        `<g transform="rotate(${a})"><path d="M0 0H30" stroke="${D}" stroke-width="3.6"/><circle cx="33" cy="-5" r="8.5" fill="${D}"/><circle cx="31" cy="-8" r="3.2" fill="#ffc58a" opacity=".5"/></g>`,
    )
    .join('');
  return `<svg viewBox="286 34 88 32" aria-hidden="true" focusable="false"><g transform="translate(330 50) scale(1 .34)"><g class="spin">${blades}</g></g></svg>`;
})();

/** The wind vane on the second mast. The page swings the whole SVG; its pivot is at 55% x 50%.
 * It sits at 370..446 x 84..108 of the station drawing. */
export const VANE = `<svg viewBox="-42 -12 76 24" aria-hidden="true" focusable="false"><g fill="#0c0720"><path d="M-34 0H30" stroke="#0c0720" stroke-width="3"/><path d="M31 0l-13 -7.5v15z"/><path d="M-34 0l-7 -11h15l4 11l-4 11h-15z"/></g></svg>`;

/** The shapes of the 25 library houses, in their own units: the base is at the bottom. `win` is
 * the lit window, the light of the library. */
export interface HouseShape {
  w: number;
  h: number;
  body: string;
  roof: string;
  rim: string;
  win: [x: number, y: number, w: number, h: number];
  dark: [x: number, y: number, w: number, h: number][];
}

export const HOUSES: HouseShape[] = [
  {
    w: 32,
    h: 34,
    body: 'M5 34V17H27V34Z',
    roof: 'M2 18.5L16 5L30 18.5Z',
    rim: 'M2 18.5L16 5L30 18.5',
    win: [12.5, 21, 7, 7.5],
    dark: [],
  },
  {
    w: 24,
    h: 40,
    body: 'M3 40V16H21V40Z',
    roof: 'M1 17.5L12 3L23 17.5Z',
    rim: 'M1 17.5L12 3L23 17.5',
    win: [8.5, 20, 7, 7.5],
    dark: [[8.5, 31, 7, 6]],
  },
  {
    w: 36,
    h: 30,
    body: 'M2 30V12H34V30Z',
    roof: 'M1 12.5H35V8.5H1ZM25.5 8.5V2H30V8.5Z',
    rim: 'M1 8.5H35',
    win: [7, 16, 8, 7.5],
    dark: [[21, 16, 8, 7.5]],
  },
  {
    w: 20,
    h: 44,
    body: 'M4 44V17H16V44Z',
    roof: 'M2 18L10 1L18 18Z',
    rim: 'M2 18L10 1L18 18',
    win: [7, 22, 6, 8],
    dark: [[7, 34, 6, 6]],
  },
  {
    w: 38,
    h: 28,
    body: 'M4 28V14H34V28Z',
    roof: 'M1 15L10 4.5H28L37 15Z',
    rim: 'M1 15L10 4.5H28L37 15',
    win: [9, 17.5, 7, 6.5],
    dark: [[23, 17.5, 7, 6.5]],
  },
];

export interface Star {
  x: number;
  y: number;
  s: number;
  p: number;
  v: number;
  warm: boolean;
}

/** Stars in a unit square; the canvas scales them. More stars near the top. */
export function starField(count: number, seed = 21): Star[] {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const y = Math.pow(r(), 1.7);
    return {
      x: r(),
      y,
      s: r() < 0.08 ? 1.5 + r() * 0.8 : 0.5 + r() * 0.8,
      p: r() * 6.28,
      v: 0.6 + r() * 1.8,
      warm: r() < 0.2,
    };
  });
}

/** Where a library house sits. `x` is in % of the hero width; `ry` is the depth of its base
 * below the horizon, as a part of the height of the land. `mx` and `mry` are for a phone. */
export interface LightSpot {
  x: number;
  ry: number;
  mx: number;
  mry: number;
  row: 0 | 1;
  shape: number;
}

// Two rows of houses in the valley, left of the station; on a phone, two rows across. The order of
// the houses is their order from left to right, so the arrow keys move along the street.
export function lightSpots(count: number): LightSpot[] {
  const r = rng(13);
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const row = (i % 2) as 0 | 1;
    return {
      x: 3 + t * 55 + (r() - 0.5) * 0.6,
      ry: (row ? 0.27 : 0.11) + (r() - 0.5) * 0.03,
      mx: 5 + t * 90 + (r() - 0.5) * 0.6,
      mry: (row ? 0.28 : 0.11) + (r() - 0.5) * 0.03,
      row,
      shape: Math.floor(r() * HOUSES.length),
    };
  });
}

/** The town at night, for the closing scene: a glow behind far hills, a few lit windows, near
 * hills, and the weather station with its window still lit. */
export const NIGHT_LAND = (() => {
  const r = rng(43);
  const W = 1440;
  const H = 240;
  const ridge = (y0: number, amps: [number, number, number][]): string => {
    let d = `M-20 ${H}L-20 ${y0}`;
    for (let x = -20; x <= W + 20; x += 16) {
      const y = y0 + amps.reduce((s, [a, f, p]) => s + a * Math.sin(x / f + p), 0);
      d += `L${x} ${f1(y)}`;
    }
    return `${d}L${W + 20} ${H}Z`;
  };
  let windows = '';
  for (let i = 0; i < 70; i++) {
    const x = r() * W;
    const dense = Math.sin(x / 170 + 2) + Math.sin(x / 53) * 0.5;
    const y = 96 + r() * 46 + 10 * Math.sin(x / 210);
    const warm = r() > 0.25;
    const lit = r();
    if (dense < 0.2 && lit > 0.2) {
      continue;
    }
    windows += `<circle cx="${x.toFixed(0)}" cy="${f1(y)}" r="${lit > 0.8 ? 1.4 : 1}" fill="${warm ? '#ffc47a' : '#ffe9c8'}" opacity="${f1(0.5 + lit * 0.5)}"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><radialGradient id="nf-hut"><stop offset="0" stop-color="#ffbe5c" stop-opacity=".28"/><stop offset="1" stop-color="#ffbe5c" stop-opacity="0"/></radialGradient><linearGradient id="nf-h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b2a5e"/><stop offset=".45" stop-color="#2a1a48"/><stop offset="1" stop-color="#1a1236"/></linearGradient><linearGradient id="nf-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191232"/><stop offset="1" stop-color="#0d0a21"/></linearGradient><linearGradient id="nf-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a8"/><stop offset="1" stop-color="#f5a623"/></linearGradient></defs><path d="${ridge(
    92,
    [
      [9, 120, 0.4],
      [4, 41, 2],
    ],
  )}" fill="url(#nf-h1)"/><path d="${ridge(90, [
    [9, 120, 0.4],
    [4, 41, 2],
  ])}" fill="none" stroke="#ffb98a" stroke-opacity=".28"/><g>${windows}</g><g transform="translate(1130 128)"><circle cx="18" cy="32" r="44" fill="url(#nf-hut)"/><path d="M0 22L30 8L60 22V62H0Z" fill="#0c0820"/><path d="M-4 23L30 6.5L64 23" stroke="#0c0820" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-5 21L30 4L65 21" stroke="#ffc58a" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round" fill="none"/><rect x="10" y="26" width="17" height="13" rx="1.5" fill="url(#nf-win)"/><path d="M18.5 26V39M10 32.5H27" stroke="#3a2445" stroke-width="1.6"/><path d="M78 62V-12" stroke="#0c0820" stroke-width="2.4"/><circle cx="78" cy="-14" r="2.2" fill="#ff5a6e" opacity=".8"/></g><path d="${ridge(
    176,
    [
      [18, 230, 1.6],
      [6, 70, 0.3],
    ],
  )}" fill="url(#nf-h2)"/></svg>`;
})();

/** A small night cloud for Plume to nap on: round puffs on a soft base, lit by the moon. */
export const BED = (() => {
  const puffs: [number, number, number][] = [
    [52, 54, 25],
    [92, 40, 33],
    [140, 37, 35],
    [186, 43, 30],
    [222, 57, 21],
  ];
  const dots = (dx: number, dy: number, dr: number): string =>
    puffs.map(([x, y, rr]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${rr + dr}"/>`).join('');
  return `<svg viewBox="0 0 260 92" aria-hidden="true" focusable="false"><defs><linearGradient id="nf-bed" x1="0" y1="0" x2="0" y2="92" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d8c8f0"/><stop offset=".45" stop-color="#9a83c4"/><stop offset="1" stop-color="#4f3d80"/></linearGradient><linearGradient id="nf-bed-rim" x1="0" y1="0" x2="0" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff5e4" stop-opacity=".9"/><stop offset="1" stop-color="#fff5e4" stop-opacity="0"/></linearGradient></defs><ellipse cx="134" cy="86" rx="104" ry="6" fill="#0a0720" opacity=".35"/><g fill="url(#nf-bed)">${dots(0, 0, 0)}<rect x="30" y="50" width="206" height="34" rx="17"/></g><g fill="url(#nf-bed-rim)" opacity=".45">${dots(-3, -2, -6)}</g><path d="M44 80H222" stroke="#3d2d66" stroke-width="6" stroke-linecap="round" opacity=".35"/></svg>`;
})();
