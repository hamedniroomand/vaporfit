import type { Depth, Evidence, Feature, Library, Status } from '#data/types.ts';
import type { PageInput } from '#site/library-page.ts';

export const VUE = '3.6.0-rc.20';

export function probe(name: string, depth: Depth = 'D1'): Evidence {
  return {
    level: 'tested',
    depth,
    environment: 'vite build, Chrome',
    probe: `repros/${name}`,
    what: `the ${name} case`,
  };
}

export function feature(
  id: string,
  status: Status,
  evidence: Evidence[],
  patch: Partial<Feature> = {},
): Feature {
  return {
    id,
    match: { kind: 'directive', name: 'x', export: null, from: 'pkg' },
    status,
    failure: 'silent',
    message: 'message',
    evidence,
    fixedIn: null,
    ...patch,
  };
}

export function library(patch: Partial<Library> = {}): Library {
  return {
    schemaVersion: 0,
    package: 'pkg',
    name: 'Pkg',
    repository: 'https://example.com/pkg',
    verified: { version: '1.2.3', vue: VUE, date: '2026-12-10' },
    declared: null,
    interop: { status: 'unknown', evidence: [] },
    features: [],
    ...patch,
  };
}

export function pageInput(value: Library, patch: Partial<PageInput> = {}): PageInput {
  return {
    library: value,
    file: 'pkg.json',
    today: '2026-12-20',
    toolVue: VUE,
    upstream: new Set(),
    matrices: new Map(),
    ...patch,
  };
}
