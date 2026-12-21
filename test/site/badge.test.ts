import { describe, expect, it } from 'vite-plus/test';

import type { Label } from '#data/status.ts';
import manifest from '#pkg' with { type: 'json' };
import {
  BADGE_ALT,
  BADGE_SUBJECT,
  badgeMarkdown,
  badgeSvg,
  badgeUrl,
  SITE,
  textWidth,
} from '#site/badge.ts';

const LABELS: Label[] = ['ready', 'partial', 'blocked', 'unknown'];

function attribute(svg: string, name: string): string[] {
  return [...svg.matchAll(new RegExp(` ${name}="([^"]*)"`, 'gu'))].map(match => match[1] ?? '');
}

describe('badgeSvg', () => {
  it('names the subject and the label for screen readers', () => {
    for (const label of LABELS) {
      const svg = badgeSvg(label);
      expect(svg).toContain(`aria-label="${BADGE_SUBJECT}: ${label}"`);
      expect(svg).toContain(`<title>${BADGE_SUBJECT}: ${label}</title>`);
      expect(svg).toContain(`>${label}</text>`);
    }
  });

  it('gives each label its own colour', () => {
    const colours = LABELS.map(label => attribute(badgeSvg(label), 'fill')[1]);
    expect(new Set(colours).size).toBe(LABELS.length);
  });

  it('makes the badge as wide as its two parts', () => {
    for (const label of LABELS) {
      const svg = badgeSvg(label);
      // The badge, the clip rectangle, the subject part and the label part.
      const [width, clip, left, right] = attribute(svg, 'width').map(Number);
      expect(clip).toBe(width);
      expect(width).toBe((left ?? 0) + (right ?? 0));
      expect(right).toBeGreaterThan(textWidth(label));
      expect(attribute(svg, 'textLength').map(Number)).toEqual([
        textWidth(BADGE_SUBJECT),
        textWidth(label),
      ]);
    }
  });
});

describe('textWidth', () => {
  it('adds the width of each character', () => {
    expect(textWidth('')).toBe(0);
    expect(textWidth('ready')).toBe(31.5);
    expect(textWidth('vapor interop')).toBe(74.3);
    expect(textWidth('Z')).toBe(7);
  });
});

describe('badgeMarkdown', () => {
  it('links the badge of a library to its page on the docs site', () => {
    expect(SITE).toBe(manifest.homepage.replace(/\/$/u, ''));
    expect(badgeUrl('vueuse-core')).toBe(`${SITE}/badges/vueuse-core.svg`);
    expect(badgeMarkdown('vueuse-core')).toBe(
      `[![${BADGE_ALT}](${SITE}/badges/vueuse-core.svg)](${SITE}/libraries/vueuse-core)`,
    );
  });

  it('names no label in the alternative text, which a README keeps when the label changes', () => {
    for (const label of LABELS) {
      expect(BADGE_ALT).not.toContain(label);
    }
  });
});
