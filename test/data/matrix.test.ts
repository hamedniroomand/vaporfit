import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { MATRIX, readMatrix, REQUIRED } from '#data/matrix.ts';

const COMPOSABLES = {
  state: ['0', '1'],
  inject: 'hello',
  cleanup: { after: '1' },
};

const REASONS = {
  lifecycle: 'It registers no lifecycle hooks.',
  instance: 'It reads no component instance.',
  'element-ref': 'It takes no element refs.',
  'global-properties': 'It installs no global properties.',
};

/** Writes a probe.mjs with these exports and returns its path. */
function probeFile(source: string): string {
  const folder = mkdtempSync(path.join(tmpdir(), 'vaporfit-matrix-'));
  mkdirSync(folder, { recursive: true });
  const file = path.join(folder, 'probe.mjs');
  writeFileSync(file, source);
  return file;
}

function exportsOf(values: Record<string, unknown>): string {
  const lines = Object.entries(values).map(
    ([name, value]) => `export const ${name} = ${JSON.stringify(value)}`,
  );
  return ['export async function check() { return {} }', ...lines].join('\n');
}

describe('readMatrix', () => {
  it('reads the tested items in matrix order and the reasons', () => {
    const file = probeFile(
      exportsOf({
        expected: 'works',
        groups: ['composables'],
        baseline: { cleanup: 1, state: 1, inject: 1 },
        notApplicable: REASONS,
      }),
    );
    expect(readMatrix(file)).toEqual({
      groups: ['composables'],
      tested: ['state', 'inject', 'cleanup'],
      notApplicable: REASONS,
      broken: {},
    });
  });

  it('needs each item of each group, in the baseline or with a reason', () => {
    const file = probeFile(
      exportsOf({ groups: ['composables'], baseline: COMPOSABLES, notApplicable: {} }),
    );
    expect(readMatrix(file)).toEqual({
      problems: [
        'does not test lifecycle, gives no reason in notApplicable and no feature in broken',
        'does not test instance, gives no reason in notApplicable and no feature in broken',
        'does not test element-ref, gives no reason in notApplicable and no feature in broken',
        'does not test global-properties, gives no reason in notApplicable and no feature in broken',
      ],
    });
  });

  it('refuses an empty reason, an item in both places and an item of another group', () => {
    const file = probeFile(
      exportsOf({
        groups: ['composables'],
        baseline: { ...COMPOSABLES, props: 1 },
        notApplicable: { ...REASONS, lifecycle: ' ', inject: 'Not used.' },
      }),
    );
    expect(readMatrix(file)).toEqual({
      problems: [
        'gives no reason for lifecycle in notApplicable',
        'has inject in baseline and notApplicable',
        'has props, which is not an item of its groups',
      ],
    });
  });
});

describe('readMatrix problems', () => {
  it('needs at least one tested item in each group', () => {
    const items = MATRIX.components.filter(item => !REQUIRED.components.includes(item));
    const reasons = Object.fromEntries(items.map(item => [item, 'No components.']));
    const broken = Object.fromEntries(REQUIRED.components.map(item => [item, 'pkg/all']));
    const file = probeFile(
      exportsOf({
        groups: ['components', 'composables'],
        baseline: COMPOSABLES,
        notApplicable: { ...REASONS, ...reasons },
        broken,
      }),
    );
    expect(readMatrix(file)).toEqual({ problems: ['tests no item of the group components'] });
  });

  it('keeps the items that each library of a group has out of notApplicable', () => {
    const file = probeFile(
      exportsOf({
        groups: ['composables'],
        baseline: { state: 1, inject: 1 },
        notApplicable: { ...REASONS, cleanup: 'It starts nothing.' },
      }),
    );
    expect(readMatrix(file)).toEqual({
      problems: ['has cleanup in notApplicable, but each library of composables has it'],
    });
  });
});

describe('readMatrix baseline', () => {
  it('refuses a baseline value that shows nothing', () => {
    const source = [
      'export const groups = ["composables"]',
      `export const notApplicable = ${JSON.stringify(REASONS)}`,
      'export const baseline = { state: "", inject: { a: undefined, b: 1 }, cleanup: [] }',
    ].join('\n');
    expect(readMatrix(probeFile(source))).toEqual({
      problems: [
        'has an empty baseline for state',
        'has undefined in the baseline for inject',
        'has an empty baseline for cleanup',
      ],
    });
  });

  it('takes an item that breaks, with the id of its feature', () => {
    const ok = probeFile(
      exportsOf({
        groups: ['composables'],
        baseline: COMPOSABLES,
        notApplicable: { ...REASONS, lifecycle: undefined },
        broken: { lifecycle: 'pkg/mounted' },
      }),
    );
    expect(readMatrix(ok)).toMatchObject({ broken: { lifecycle: 'pkg/mounted' } });
    const empty = probeFile(
      exportsOf({
        groups: ['composables'],
        baseline: COMPOSABLES,
        notApplicable: { ...REASONS, lifecycle: undefined },
        broken: { lifecycle: '' },
      }),
    );
    expect(readMatrix(empty)).toEqual({ problems: ['names no feature for lifecycle in broken'] });
  });
});

describe('readMatrix exports', () => {
  it('needs groups and a baseline', () => {
    expect(readMatrix(probeFile(exportsOf({ expected: 'works' })))).toEqual({
      problems: [
        'exports no groups: a list of components or composables',
        'exports no baseline: the VDOM result as an object, one key per item',
      ],
    });
    expect(readMatrix(probeFile(exportsOf({ groups: ['pages'], baseline: [] })))).toEqual({
      problems: [
        'exports no groups: a list of components or composables',
        'exports no baseline: the VDOM result as an object, one key per item',
      ],
    });
    expect(readMatrix(path.join(tmpdir(), 'no-such-probe', 'probe.mjs'))).toEqual({
      problems: ['has no probe.mjs'],
    });
  });

  it('accepts the matrix probes in the repository', () => {
    const repros = path.join(import.meta.dirname, '../../repros');
    const names = [
      'pinia-matrix',
      'headlessui-vue-matrix',
      'vueuse-matrix',
      'tanstack-vue-query-matrix',
      'vee-validate-matrix',
    ];
    for (const name of names) {
      expect(readMatrix(path.join(repros, name, 'probe.mjs'))).not.toHaveProperty('problems');
    }
  });
});
