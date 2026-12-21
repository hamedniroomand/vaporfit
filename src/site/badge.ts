import type { Label } from '#data/status.ts';
import manifest from '#pkg' with { type: 'json' };

/** The docs site, without the slash at the end. */
export const SITE: string = manifest.homepage.replace(/\/$/u, '');

/** The text on the left of each badge. A badge shows the interop label only. */
export const BADGE_SUBJECT = 'vapor interop';

/**
 * The alternative text of the README snippet. A README keeps the snippet when the label
 * changes, so the text names no label.
 */
export const BADGE_ALT = 'Vue Vapor interop label from vaporfit';

/**
 * Character widths in pixels at 11px, measured with DejaVu Sans. Each text sets `textLength`, so
 * the text keeps these widths with Verdana or another font.
 */
const WIDTHS: Record<string, number> = {
  ' ': 3.5,
  a: 6.74,
  b: 6.98,
  c: 6.05,
  d: 6.98,
  e: 6.77,
  i: 3.06,
  k: 6.37,
  l: 3.06,
  n: 6.97,
  o: 6.73,
  p: 6.98,
  r: 4.52,
  t: 4.31,
  u: 6.97,
  v: 6.51,
  w: 9,
  y: 6.51,
};
const WIDE = 7;
const PADDING = 6;

/** The colour behind each label. White text has a contrast of 4.5:1 or more on each one. */
const COLOURS: Record<Label, string> = {
  ready: '#1a7f37',
  partial: '#9a6700',
  blocked: '#cf222e',
  unknown: '#57606a',
};
const SUBJECT_COLOUR = '#3d444d';

export function textWidth(text: string): number {
  let width = 0;
  for (const character of text) width += WIDTHS[character] ?? WIDE;
  return Math.round(width * 10) / 10;
}

function textElement(text: string, left: number, width: number): string {
  const center = left + width / 2;
  return `<text x="${String(center)}" y="14" textLength="${String(textWidth(text))}">${text}</text>`;
}

/** The SVG badge of a label: `vapor interop | partial`. */
export function badgeSvg(label: Label): string {
  const left = Math.ceil(textWidth(BADGE_SUBJECT)) + 2 * PADDING;
  const right = Math.ceil(textWidth(label)) + 2 * PADDING;
  const width = String(left + right);
  const title = `${BADGE_SUBJECT}: ${label}`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${title}">`,
    `  <title>${title}</title>`,
    `  <clipPath id="round"><rect width="${width}" height="20" rx="3"/></clipPath>`,
    '  <g clip-path="url(#round)">',
    `    <rect width="${String(left)}" height="20" fill="${SUBJECT_COLOUR}"/>`,
    `    <rect x="${String(left)}" width="${String(right)}" height="20" fill="${COLOURS[label]}"/>`,
    '  </g>',
    '  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">',
    `    ${textElement(BADGE_SUBJECT, 0, left)}`,
    `    ${textElement(label, left, right)}`,
    '  </g>',
    '</svg>',
    '',
  ].join('\n');
}

/** The address of the badge of a library, from its page slug. */
export function badgeUrl(slug: string): string {
  return `${SITE}/badges/${slug}.svg`;
}

/** The Markdown that a README needs: the badge, as a link to the library page. */
export function badgeMarkdown(slug: string): string {
  return `[![${BADGE_ALT}](${badgeUrl(slug)})](${SITE}/libraries/${slug})`;
}
