import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { vuePin } from '#test/pins.ts';
import { assertConsistent, nameProblems, probeProblems } from '#upkeep/consistency.ts';
import { readLibraries } from '#upkeep/probes.ts';

const repoRoot = path.join(import.meta.dirname, '../..');
const dataDirectory = path.join(repoRoot, 'data');

type Json = Record<string, unknown>;

interface Manifest {
  dependencies: { pinia: string };
}

function copyWith(file: string, edit: (value: Json) => void): string {
  const copy = mkdtempSync(path.join(tmpdir(), 'vaporfit-consistency-'));
  cpSync(dataDirectory, copy, { recursive: true });
  const target = path.join(copy, file);
  const value = JSON.parse(readFileSync(target, 'utf8')) as Json;
  edit(value);
  writeFileSync(target, JSON.stringify(value));
  return copy;
}

function interopOf(value: Json): { status: string; evidence: Json[] } {
  return value.interop as { status: string; evidence: Json[] };
}

function featuresOf(value: Json): { evidence: Json[]; fixedInVue?: string }[] {
  return value.features as { evidence: Json[]; fixedInVue?: string }[];
}

describe('interop status', () => {
  it('passes for the repository data', () => {
    expect(() => {
      assertConsistent(dataDirectory, repoRoot);
    }).not.toThrow();
  });

  it('fails when interop.status is not the status that the evidence gives', () => {
    const copy = copyWith('libraries/naive-ui.json', value => {
      interopOf(value).status = 'works';
    });

    expect(() => {
      assertConsistent(copy, repoRoot);
    }).toThrow(/naive-ui\.json: interop\.status is works, the evidence gives unknown \(unknown\)/u);
  });
});

describe('probes named by the data', () => {
  it('fails when a probe expects the other result than its place in the row', () => {
    // pinia-store expects works. As the probe of a broken feature, it must expect breaks.
    const copy = copyWith('libraries/floating-vue.json', value => {
      const feature = featuresOf(value)[0];
      if (feature?.evidence[0] !== undefined) feature.evidence[0].probe = 'repros/pinia-store';
    });

    const problems = probeProblems(readLibraries(copy), repoRoot);
    expect(problems).toContain(
      'libraries/floating-vue.json: repros/pinia-store expects works, the row needs breaks',
    );
  });

  it('wants works from the probe of a feature that the Vue version fixes', () => {
    // Without fixedInVue the as-child feature breaks, but its probes expect works.
    const copy = copyWith('libraries/radix-vue.json', value => {
      const feature = featuresOf(value)[0];
      if (feature !== undefined) Reflect.deleteProperty(feature, 'fixedInVue');
      interopOf(value).status = 'broken';
    });

    expect(probeProblems(readLibraries(copy), repoRoot)).toContain(
      'libraries/radix-vue.json: repros/radix-vue-as-child expects works, the row needs breaks',
    );
  });
});

describe('versions that a probe pins', () => {
  it('fails when a probe pins another Vue version than verified.vue', () => {
    const pin = vuePin(path.join(repoRoot, 'repros/pinia-store'));
    const copy = copyWith('libraries/pinia.json', value => {
      (value.verified as Json).vue = '3.6.0-rc.19';
    });

    expect(probeProblems(readLibraries(copy), repoRoot)).toEqual([
      `libraries/pinia.json: repros/pinia-store pins vue ${pin}, verified.vue is 3.6.0-rc.19`,
      `libraries/pinia.json: repros/pinia-matrix pins vue ${pin}, verified.vue is 3.6.0-rc.19`,
      `libraries/pinia.json: repros/pinia-global-property pins vue ${pin}, verified.vue is 3.6.0-rc.19`,
    ]);
  });

  it('fails when a probe pins another package of the Vue repository than verified.vue', () => {
    const pin = vuePin(path.join(repoRoot, 'repros/vue-test-utils-mount'));
    const copy = copyWith('libraries/vue__test-utils.json', value => {
      (value.verified as Json).vue = '3.6.0-rc.19';
    });

    const problems = probeProblems(readLibraries(copy), repoRoot);
    expect(problems).toContain(
      `libraries/vue__test-utils.json: repros/vue-test-utils-mount pins @vue/server-renderer ${pin}, verified.vue is 3.6.0-rc.19`,
    );
    expect(problems).toHaveLength(6);
  });

  it('fails when a probe pins another library version than verified.version', () => {
    const manifest = path.join(repoRoot, 'repros/pinia-store/package.json');
    const pin = (JSON.parse(readFileSync(manifest, 'utf8')) as Manifest).dependencies.pinia;
    const copy = copyWith('libraries/pinia.json', value => {
      (value.verified as Json).version = '0.0.1';
    });

    expect(probeProblems(readLibraries(copy), repoRoot)).toEqual([
      `libraries/pinia.json: repros/pinia-store pins pinia ${pin}, verified.version is 0.0.1`,
      `libraries/pinia.json: repros/pinia-matrix pins pinia ${pin}, verified.version is 0.0.1`,
      `libraries/pinia.json: repros/pinia-global-property pins pinia ${pin}, verified.version is 0.0.1`,
    ]);
  });
});

describe('library names', () => {
  it('fails when two rows have the same name', () => {
    const copy = copyWith('libraries/pinia.json', value => {
      value.name = 'reka ui';
    });

    expect(nameProblems(readLibraries(copy))).toEqual([
      'libraries/reka-ui.json: the name is also in libraries/pinia.json',
    ]);
  });
});
