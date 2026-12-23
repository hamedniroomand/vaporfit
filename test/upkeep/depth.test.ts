import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { depthProblems } from '#upkeep/depth.ts';
import { readLibraries } from '#upkeep/probes.ts';

const repoRoot = path.join(import.meta.dirname, '../..');
const dataDirectory = path.join(repoRoot, 'data');

type Json = Record<string, unknown>;

/** A copy of the data where the interop probe of pinia.json has this depth and folder. */
function piniaWith(depth: string, probe: string): string {
  const copy = mkdtempSync(path.join(tmpdir(), 'vaporfit-depth-'));
  cpSync(dataDirectory, copy, { recursive: true });
  const file = path.join(copy, 'libraries/pinia.json');
  const value = JSON.parse(readFileSync(file, 'utf8')) as Json;
  const interop = value.interop as { evidence: Json[] };
  for (const entry of interop.evidence) {
    entry.depth = depth;
    entry.probe = probe;
  }
  writeFileSync(file, JSON.stringify(value));
  return copy;
}

describe('depthProblems', () => {
  it('passes for the repository data', () => {
    expect(depthProblems(readLibraries(dataDirectory), repoRoot)).toEqual([]);
  });

  it('accepts a D2 probe that covers the matrix', () => {
    const copy = piniaWith('D2', 'repros/pinia-matrix');
    expect(depthProblems(readLibraries(copy), repoRoot)).toEqual([]);
  });

  it('refuses a D2 or D3 probe without a matrix', () => {
    for (const depth of ['D2', 'D3']) {
      const copy = piniaWith(depth, 'repros/pinia-store');
      expect(depthProblems(readLibraries(copy), repoRoot)).toEqual([
        `libraries/pinia.json: repros/pinia-store has depth ${depth} but exports no groups: a list of components or composables`,
        `libraries/pinia.json: repros/pinia-store has depth ${depth} but exports no baseline: the VDOM result as an object, one key per item`,
      ]);
    }
  });

  it('does not read a D1 probe', () => {
    const copy = piniaWith('D1', 'repros/pinia-store');
    expect(depthProblems(readLibraries(copy), repoRoot)).toEqual([]);
  });
});

/** A root with one probe, repros/pkg-matrix, whose lifecycle item breaks with this feature id. */
function rootWithBrokenItem(feature: string): string {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-broken-'));
  mkdirSync(path.join(root, 'repros/pkg-matrix'), { recursive: true });
  const exports = {
    expected: 'works',
    groups: ['composables'],
    baseline: { state: 1, inject: 1, cleanup: 1 },
    notApplicable: {
      instance: 'It reads no component instance.',
      'element-ref': 'It takes no element refs.',
      'global-properties': 'It installs no global properties.',
    },
    broken: { lifecycle: feature },
  };
  writeFileSync(
    path.join(root, 'repros/pkg-matrix/probe.mjs'),
    Object.entries(exports)
      .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)}`)
      .join('\n'),
  );
  return root;
}

/** pinia.json with the D2 probe above and, when `probe` is given, a broken feature. */
function piniaWithFeature(probe: string | null): string {
  const copy = piniaWith('D2', 'repros/pkg-matrix');
  const file = path.join(copy, 'libraries/pinia.json');
  const value = JSON.parse(readFileSync(file, 'utf8')) as Json;
  value.features = [
    {
      id: 'pinia/mounted',
      match: { kind: 'directive', name: 'x', export: 'vX', from: 'pinia' },
      status: 'broken',
      failure: 'silent',
      message: 'm',
      fixedIn: null,
      evidence:
        probe === null
          ? [{ level: 'issue', url: 'https://example.com/1', state: 'open' }]
          : [{ level: 'tested', depth: 'D1', environment: 'e', probe, what: 'w' }],
    },
  ];
  writeFileSync(file, JSON.stringify(value));
  return copy;
}

/** The problems of pinia.json only: the root of these tests has no other probe. */
function piniaProblems(copy: string, root: string): string[] {
  return depthProblems(readLibraries(copy), root).filter(problem =>
    problem.startsWith('libraries/pinia.json'),
  );
}

describe('depthProblems with a broken item', () => {
  it('accepts an item whose feature breaks', () => {
    const copy = piniaWithFeature('repros/pinia-store');
    expect(piniaProblems(copy, rootWithBrokenItem('pinia/mounted'))).toEqual([]);
  });

  it('refuses a feature that the row does not have or that no probe shows breaking', () => {
    const prefix = 'libraries/pinia.json: repros/pkg-matrix has depth D2 but names the feature';
    expect(piniaProblems(piniaWithFeature(null), rootWithBrokenItem('pinia/other'))).toEqual([
      `${prefix} pinia/other for lifecycle, and the row has no such feature`,
    ]);
    expect(piniaProblems(piniaWithFeature(null), rootWithBrokenItem('pinia/mounted'))).toEqual([
      `${prefix} pinia/mounted for lifecycle, and no probe shows it breaking`,
    ]);
  });
});
