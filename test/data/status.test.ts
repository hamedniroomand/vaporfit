import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { loadData } from '#data/load.ts';
import {
  evidenceLabel,
  featureState,
  interopLabel,
  librarySlug,
  STATUS_OF_LABEL,
} from '#data/status.ts';
import type { Depth, Evidence, Feature, Library, Status } from '#data/types.ts';

const vue = '3.6.0-rc.20';

function probe(name: string, depth: Depth = 'D1'): Evidence {
  return {
    level: 'tested',
    depth,
    environment: 'vite build, Chrome',
    probe: `repros/${name}`,
    what: name,
  };
}

const issue: Evidence = { level: 'issue', url: 'https://example.com/issues/1', state: 'open' };

function feature(status: Status, evidence: Evidence[], fixedInVue?: string): Feature {
  const value: Feature = {
    id: `pkg/${status}`,
    match: { kind: 'directive', name: 'x', export: null, from: 'pkg' },
    status,
    failure: 'silent',
    message: 'message',
    evidence,
    fixedIn: null,
  };
  if (fixedInVue !== undefined) value.fixedInVue = fixedInVue;
  return value;
}

function library(interop: Evidence[], features: Feature[] = []): Library {
  return {
    schemaVersion: 0,
    package: 'pkg',
    name: 'Pkg',
    repository: 'https://example.com/pkg',
    verified: { version: '1.0.0', vue, date: '2026-12-20' },
    declared: null,
    interop: { status: 'unknown', evidence: interop },
    features,
  };
}

describe('feature state', () => {
  it('is fixed from the fixedInVue version on, and keeps the status before it', () => {
    const fixed = feature('broken', [probe('fixed')], '3.6.0-rc.15');
    expect(featureState(fixed, '3.6.0-rc.15')).toBe('fixed');
    expect(featureState(fixed, '3.6.0')).toBe('fixed');
    expect(featureState(fixed, '3.6.0-rc.14')).toBe('breaks');
  });

  it('breaks only with a probe. A broken status from an issue alone is reported', () => {
    expect(featureState(feature('broken', [probe('a')]), vue)).toBe('breaks');
    expect(featureState(feature('partial', [probe('a')]), vue)).toBe('breaks');
    expect(featureState(feature('broken', [issue]), vue)).toBe('reported');
    expect(featureState(feature('unknown', [issue]), vue)).toBe('reported');
    expect(featureState(feature('works', [probe('a')]), vue)).toBe('works');
  });
});

describe('evidence label', () => {
  it('is blocked when a part breaks and no probe shows a working part', () => {
    expect(evidenceLabel(library([], [feature('broken', [probe('a')])]), vue)).toBe('blocked');
  });

  it('is partial when a part breaks and a probe shows a working part', () => {
    const row = library([probe('works')], [feature('broken', [probe('breaks')])]);
    expect(evidenceLabel(row, vue)).toBe('partial');
    const fixed = feature('broken', [probe('fixed')], '3.6.0-rc.15');
    const withFixed = library([], [feature('broken', [probe('breaks')]), fixed]);
    expect(evidenceLabel(withFixed, vue)).toBe('partial');
  });

  it('is unknown with D1 interop probes only, even when they pass', () => {
    expect(evidenceLabel(library([probe('a'), probe('b')]), vue)).toBe('unknown');
  });

  it('is ready with a D2 or D3 interop probe and nothing that breaks or is reported', () => {
    expect(evidenceLabel(library([probe('a', 'D2')]), vue)).toBe('ready');
    expect(evidenceLabel(library([probe('a', 'D3')]), vue)).toBe('ready');
    const fixed = feature('broken', [probe('fixed')], '3.6.0-rc.15');
    expect(evidenceLabel(library([probe('a', 'D2')], [fixed]), vue)).toBe('ready');
  });

  it('is not ready while a report is open, and a report alone does not block', () => {
    const reported = feature('unknown', [issue]);
    expect(evidenceLabel(library([probe('a', 'D2')], [reported]), vue)).toBe('unknown');
    expect(evidenceLabel(library([], [feature('broken', [issue])]), vue)).toBe('unknown');
  });

  it('is unknown with no evidence, and a maintainer statement does not change it', () => {
    const row = library([]);
    row.declared = { scope: 'full', since: '1.0.0', url: 'https://example.com', quote: 'Works.' };
    expect(evidenceLabel(row, vue)).toBe('unknown');
  });
});

describe('interop label at the Vue version of the tool', () => {
  it('is unknown when the row was checked with another Vue version', () => {
    const row = library([probe('a', 'D2')]);
    expect(interopLabel(row, vue)).toBe('ready');
    expect(interopLabel(row, '3.6.0-rc.21')).toBe('unknown');
  });
});

describe('library slug', () => {
  it('drops the scope sign and turns a slash into a dash', () => {
    expect(librarySlug('reka-ui')).toBe('reka-ui');
    expect(librarySlug('@vueuse/core')).toBe('vueuse-core');
    expect(librarySlug('@nuxt/ui')).toBe('nuxt-ui');
  });
});

describe('the repository data', () => {
  const { libraries } = loadData(path.join(import.meta.dirname, '../../data'));

  it('gives each row the interop status of its evidence label', () => {
    const wrong = libraries.filter(
      row => row.interop.status !== STATUS_OF_LABEL[evidenceLabel(row, row.verified.vue)],
    );
    expect(wrong.map(row => row.package)).toEqual([]);
  });

  it('has no ready row without an interop probe of depth D2 or D3', () => {
    const ready = libraries.filter(row => evidenceLabel(row, row.verified.vue) === 'ready');
    for (const row of ready) {
      const depths = row.interop.evidence.flatMap(entry =>
        entry.level === 'tested' ? [entry.depth] : [],
      );
      expect(depths.some(depth => depth === 'D2' || depth === 'D3')).toBe(true);
    }
  });
});
