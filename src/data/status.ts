import { compareVersions } from '#semver.ts';

import type { Depth, Evidence, Feature, Library, Status } from './types.ts';

/**
 * The label of a library in the interop tier at one Vue version. The docs pages and the badges
 * show it. `data/README.md` defines each label.
 */
export type Label = 'ready' | 'partial' | 'blocked' | 'unknown';

/**
 * What a feature means at one Vue version.
 * - `fixed`: `fixedInVue` is this version or an older one.
 * - `breaks`: the status is `broken` or `partial`, and a probe shows it.
 * - `works`: the status is `works`.
 * - `reported`: anything else. A report or an untested case. It is not a confirmed break.
 */
export type FeatureState = 'fixed' | 'breaks' | 'works' | 'reported';

/** The `interop.status` value that goes with each label. */
export const STATUS_OF_LABEL: Record<Label, Status> = {
  ready: 'works',
  partial: 'partial',
  blocked: 'broken',
  unknown: 'unknown',
};

/**
 * The rule of each label, in the words of `data/README.md`: a feature **breaks**, is
 * **reported**, and a **working probe** are defined there. The four rules cover each case once,
 * as `evidenceLabel` does. `data/README.md`, the libraries page and the badges page use these
 * sentences, and a test checks that they do.
 */
export const LABEL_RULES: Record<Label, string> = {
  ready: 'No feature breaks or is reported, and an interop probe has depth D2 or D3.',
  partial:
    'At least one feature breaks, and at least one working probe shows another part of the library working.',
  blocked:
    'At least one feature breaks, and no working probe shows another part of the library working.',
  unknown: 'No feature breaks, and a feature is reported or no interop probe has depth D2 or D3.',
};

/** The rule that `interopLabel` adds to the four rules of `LABEL_RULES`. */
export const VUE_RULE =
  'A row whose `verified.vue` is not the Vue version that vaporfit checks is `unknown`, whatever its evidence.';

/** A row can be `ready` only with interop tests of these depths. */
export const READY_DEPTHS: readonly Depth[] = ['D2', 'D3'];

type Tested = Extract<Evidence, { level: 'tested' }>;

/** Tested evidence that names a probe folder. */
export function probeEvidence(evidence: readonly Evidence[]): Tested[] {
  return evidence.filter(
    (entry): entry is Tested =>
      entry.level === 'tested' && entry.probe !== null && entry.probe.length > 0,
  );
}

export function isFixedAt(feature: Feature, vue: string): boolean {
  if (feature.fixedInVue === undefined) return false;
  const order = compareVersions(vue, feature.fixedInVue);
  return order !== null && order >= 0;
}

export function featureState(feature: Feature, vue: string): FeatureState {
  if (isFixedAt(feature, vue)) return 'fixed';
  if (feature.status === 'works') return 'works';
  const confirmed = probeEvidence(feature.evidence).length > 0;
  if ((feature.status === 'broken' || feature.status === 'partial') && confirmed) return 'breaks';
  return 'reported';
}

/**
 * The probes that show a part of the library working at one Vue version: the interop probes,
 * and the probes of a feature that works or that the Vue version fixes.
 */
export function workingProbes(library: Library, vue: string): Tested[] {
  const working = library.features.filter(feature => {
    const state = featureState(feature, vue);
    return state === 'works' || state === 'fixed';
  });
  return [
    ...probeEvidence(library.interop.evidence),
    ...working.flatMap(feature => probeEvidence(feature.evidence)),
  ];
}

/**
 * The label from the evidence alone, as if the evidence was checked with `vue`.
 * 1. A feature breaks and no probe shows a working part: `blocked`.
 * 2. A feature breaks and a probe shows a working part: `partial`.
 * 3. No feature breaks or is only reported, and an interop probe has depth D2 or D3: `ready`.
 * 4. Anything else: `unknown`.
 */
export function evidenceLabel(library: Library, vue: string): Label {
  const states = new Set(library.features.map(feature => featureState(feature, vue)));
  if (states.has('breaks')) {
    return workingProbes(library, vue).length > 0 ? 'partial' : 'blocked';
  }
  if (states.has('reported')) return 'unknown';
  const deep = probeEvidence(library.interop.evidence).some(entry =>
    READY_DEPTHS.includes(entry.depth),
  );
  return deep ? 'ready' : 'unknown';
}

/**
 * The label at the Vue version of the tool. A row that was not checked with that version is
 * `unknown`: its evidence is for another Vue version.
 */
export function interopLabel(library: Library, toolVue: string): Label {
  if (library.verified.vue !== toolVue) return 'unknown';
  return evidenceLabel(library, toolVue);
}

/** The address part of a library page and badge: `@vueuse/core` gives `vueuse-core`. */
export function librarySlug(packageName: string): string {
  return packageName.replace(/^@/u, '').replaceAll('/', '-');
}
