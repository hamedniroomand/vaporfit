import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { evidenceProblems } from '#upkeep/evidence.ts';
import { readLibraries } from '#upkeep/probes.ts';

const dataDirectory = path.join(import.meta.dirname, '../../data');

type Json = Record<string, unknown>;

function problemsWith(file: string, edit: (value: Json) => void): string[] {
  const copy = mkdtempSync(path.join(tmpdir(), 'vaporfit-evidence-'));
  cpSync(dataDirectory, copy, { recursive: true });
  const target = path.join(copy, file);
  const value = JSON.parse(readFileSync(target, 'utf8')) as Json;
  edit(value);
  writeFileSync(target, JSON.stringify(value));
  return evidenceProblems(readLibraries(copy));
}

function interopOf(value: Json): { status: string; evidence: Json[] } {
  return value.interop as { status: string; evidence: Json[] };
}

function featuresOf(value: Json): { id: string; status: string; evidence: Json[] }[] {
  return value.features as { id: string; status: string; evidence: Json[] }[];
}

describe('evidence of a row', () => {
  it('passes for the repository data', () => {
    expect(evidenceProblems(readLibraries(dataDirectory))).toEqual([]);
  });

  it('fails when a row has no evidence and no maintainer statement', () => {
    const problems = problemsWith('libraries/pinia.json', value => {
      interopOf(value).status = 'unknown';
      value.features = [];
      interopOf(value).evidence = [];
    });

    expect(problems).toEqual([
      'libraries/pinia.json: the row has no evidence. Add a probe, a maintainer statement or an issue link',
    ]);
  });

  it('counts an entry with the level declared as no evidence', () => {
    const problems = problemsWith('libraries/pinia.json', value => {
      interopOf(value).status = 'unknown';
      value.features = [];
      interopOf(value).evidence = [{ level: 'declared' }];
    });

    expect(problems).toHaveLength(1);
  });

  it('accepts a row whose only evidence is a maintainer statement', () => {
    // nuxt has a statement in declared and no evidence list entry.
    const problems = problemsWith('libraries/nuxt.json', value => {
      interopOf(value).evidence = [];
    });

    expect(problems).toEqual([]);
  });

  it('accepts a row whose only evidence is an issue link', () => {
    const problems = problemsWith('libraries/pinia.json', value => {
      interopOf(value).evidence = [
        { level: 'issue', url: 'https://github.com/vuejs/pinia/issues/1', state: 'open' },
      ];
    });

    expect(problems).toEqual([]);
  });
});

describe('evidence of a feature and of works', () => {
  it('fails when a feature has no evidence', () => {
    const problems = problemsWith('libraries/element-plus.json', value => {
      const feature = featuresOf(value)[0];
      if (feature !== undefined) feature.evidence = [];
    });

    expect(problems).toEqual([
      'libraries/element-plus.json: element-plus/v-loading has no evidence',
    ]);
  });

  it('fails when interop.status is works and has no evidence', () => {
    const problems = problemsWith('libraries/vue-i18n.json', value => {
      interopOf(value).status = 'works';
      interopOf(value).evidence = [];
    });

    expect(problems).toEqual([
      'libraries/vue-i18n.json: interop.status is works and has no evidence',
    ]);
  });

  it('fails when pure.status is works and has no evidence', () => {
    const problems = problemsWith('libraries/pinia.json', value => {
      value.pure = { status: 'works', evidence: [] };
    });

    expect(problems).toEqual(['libraries/pinia.json: pure.status is works and has no evidence']);
  });
});
