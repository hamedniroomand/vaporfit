import {
  featureState,
  interopLabel,
  probeEvidence,
  READY_DEPTHS,
  workingProbes,
} from '#data/status.ts';
import type { Label } from '#data/status.ts';
import type { Library } from '#data/types.ts';

/** A label and the sentences that say why the evidence gives it. */
export interface LabelText {
  label: Label;
  reasons: string[];
}

function count(amount: number, one: string, many: string): string {
  return `${String(amount)} ${amount === 1 ? one : many}`;
}

/**
 * Why a row is `unknown`, in one word:
 * - `older-vue`: the data was checked with another Vue version than the tool's.
 * - `reported`: a feature has a report of a break and no probe confirms it.
 * - `untested`: no probe shows a part of the library working.
 * - `shallow`: the probes pass, but no interop probe has depth D2 or D3.
 */
export type Fog = 'older-vue' | 'reported' | 'untested' | 'shallow';

/** The reason for an `unknown` label, or null for another label. */
export function fogOf(library: Library, toolVue: string): Fog | null {
  if (interopLabel(library, toolVue) !== 'unknown') return null;
  const vue = library.verified.vue;
  if (vue !== toolVue) return 'older-vue';
  if (library.features.some(feature => featureState(feature, vue) === 'reported')) {
    return 'reported';
  }
  return workingProbes(library, vue).length === 0 ? 'untested' : 'shallow';
}

function unknownReasons(library: Library): string[] {
  const vue = library.verified.vue;
  const states = library.features.map(feature => featureState(feature, vue));
  const probes = probeEvidence(library.interop.evidence);
  const reasons: string[] = [];
  const reported = states.filter(state => state === 'reported').length;
  if (reported > 0) {
    reasons.push(
      `${count(reported, 'feature has a report', 'features have a report')} of a break, and no probe in the repository confirms it.`,
    );
  }
  if (workingProbes(library, vue).length === 0) {
    reasons.push(`No probe in the repository shows a part of ${library.name} working.`);
  } else if (!probes.some(entry => READY_DEPTHS.includes(entry.depth))) {
    reasons.push(
      'The probes pass, but no interop test has depth D2 or D3. A D1 test is one mount and one interaction. `ready` needs D2 or D3.',
    );
  }
  return reasons;
}

/** The interop label at the Vue version of the tool, with the reasons from the evidence. */
export function interopText(library: Library, toolVue: string): LabelText {
  const label = interopLabel(library, toolVue);
  const vue = library.verified.vue;
  if (vue !== toolVue) {
    return {
      label,
      reasons: [
        `The data was checked with Vue ${vue}. The label is for Vue ${toolVue}, the version that vaporfit checks.`,
      ],
    };
  }
  const breaks = library.features.filter(feature => featureState(feature, vue) === 'breaks');
  const broken = count(breaks.length, 'feature breaks', 'features break');
  const working = workingProbes(library, vue).length;
  if (label === 'blocked') {
    return {
      label,
      reasons: [
        `A probe shows that ${broken} in a Vapor component.`,
        `No probe shows a part of ${library.name} working. Parts that no probe tests are not tested.`,
      ],
    };
  }
  if (label === 'partial') {
    return {
      label,
      reasons: [
        `A probe shows that ${broken} in a Vapor component.`,
        `${count(working, 'probe shows', 'probes show')} other parts of ${library.name} working.`,
      ],
    };
  }
  if (label === 'ready') {
    return {
      label,
      reasons: [
        'Each probe passes, an interop test has depth D2 or D3, and no feature in the data breaks or has an open report.',
      ],
    };
  }
  return { label, reasons: unknownReasons(library) };
}

const LABEL_OF_STATUS: Record<string, Label> = {
  partial: 'partial',
  broken: 'blocked',
};

/**
 * The pure label. Only a probe in `pure.evidence` can set it, and `ready` needs a pure test of
 * depth D2 or D3. No library file has pure tests yet.
 */
export function pureText(library: Library): LabelText {
  const probes = probeEvidence(library.pure?.evidence ?? []);
  if (library.pure === undefined || probes.length === 0) {
    return {
      label: 'unknown',
      reasons: [`No probe in the repository tests ${library.name} in pure mode.`],
    };
  }
  const deep = probes.some(entry => READY_DEPTHS.includes(entry.depth));
  const label =
    library.pure.status === 'works' && deep
      ? 'ready'
      : (LABEL_OF_STATUS[library.pure.status] ?? 'unknown');
  return {
    label,
    reasons: [`${count(probes.length, 'probe tests', 'probes test')} pure mode.`],
  };
}
