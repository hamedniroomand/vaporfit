import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { interopLabel, LABEL_RULES, STATUS_OF_LABEL, VUE_RULE } from '#data/status.ts';
import type { Label } from '#data/status.ts';
import type { Library } from '#data/types.ts';

import { feature, library, probe, VUE } from './library-fixture.ts';

const root = path.join(import.meta.dirname, '../..');
const LABELS = Object.keys(LABEL_RULES) as Label[];

function read(file: string): string {
  return readFileSync(path.join(root, file), 'utf8');
}

/** The cells of each Markdown table row, without the padding. */
function rows(markdown: string): string[][] {
  return markdown
    .split('\n')
    .filter(line => line.startsWith('|'))
    .map(line =>
      line
        .slice(1, -1)
        .split('|')
        .map(cell => cell.trim()),
    );
}

describe('the written label rules', () => {
  it('are the same sentences on the libraries page and the badges page', () => {
    for (const file of ['docs/2.libraries.md', 'docs/5.badges.md']) {
      const text = read(file);
      for (const label of LABELS) {
        expect(rows(text)).toContainEqual([`\`${label}\``, LABEL_RULES[label]]);
      }
      expect(text).toContain(VUE_RULE);
    }
  });

  it('are the same sentences in data/README.md, for the status of each label', () => {
    const text = read('data/README.md');
    for (const label of LABELS) {
      expect(rows(text)).toContainEqual([`\`${STATUS_OF_LABEL[label]}\``, LABEL_RULES[label]]);
    }
    expect(text).toContain(VUE_RULE);
  });
});

const breaks = feature('pkg/breaks', 'broken', [probe('pkg-breaks')]);
const reported = feature('pkg/reported', 'broken', []);
const works = feature('pkg/works', 'works', [probe('pkg-works')]);
const fixed = feature('pkg/fixed', 'broken', [probe('pkg-fixed')], { fixedInVue: VUE });
const shallow: Library['interop'] = { status: 'unknown', evidence: [probe('pkg-basic')] };
const deep: Library['interop'] = { status: 'unknown', evidence: [probe('pkg-basic', 'D2')] };

/** Each case, and the rule of `LABEL_RULES` that gives its label. */
const CASES: [string, Partial<Library>, Label][] = [
  ['no probe', {}, 'unknown'],
  ['D1 interop probes only', { interop: shallow }, 'unknown'],
  ['a D2 interop probe', { interop: deep }, 'ready'],
  ['a D2 interop probe and a working feature', { interop: deep, features: [works] }, 'ready'],
  ['a D2 interop probe and a fixed feature', { interop: deep, features: [fixed] }, 'ready'],
  ['a D2 interop probe and a reported feature', { interop: deep, features: [reported] }, 'unknown'],
  ['a break only', { features: [breaks] }, 'blocked'],
  ['a break and a reported feature', { features: [breaks, reported] }, 'blocked'],
  ['a break and a D1 interop probe', { interop: shallow, features: [breaks] }, 'partial'],
  ['a break and a working feature', { features: [breaks, works] }, 'partial'],
  ['a break and a fixed feature', { features: [breaks, fixed] }, 'partial'],
  ['a break and a D2 interop probe', { interop: deep, features: [breaks] }, 'partial'],
];

describe('interopLabel', () => {
  it.each(CASES)('follows the written rule for %s', (_, patch, label) => {
    expect(interopLabel(library(patch), VUE)).toBe(label);
  });

  it('follows the Vue rule for a row checked with another Vue version', () => {
    expect(interopLabel(library({ interop: deep }), '3.6.0')).toBe('unknown');
    expect(interopLabel(library({ features: [breaks] }), '3.6.0')).toBe('unknown');
  });
});
