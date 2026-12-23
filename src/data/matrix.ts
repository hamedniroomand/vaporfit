import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { probeEvidence, READY_DEPTHS } from './status.ts';
import type { Library } from './types.ts';

/**
 * The items of the D2 matrix, by group. `data/README.md`, "The D2 matrix", says what each item
 * tests. A D2 probe tests each item of its groups, names the feature of an item that breaks, or
 * says why the item does not apply.
 */
export const MATRIX = {
  components: [
    'props',
    'events',
    'v-model',
    'attrs',
    'slots',
    'scoped-slots',
    'slot-vnodes',
    'provide-inject',
    'teleport',
    'transition',
    'template-ref',
    'user-component',
    'directives',
    'unmount',
  ],
  composables: [
    'state',
    'lifecycle',
    'instance',
    'element-ref',
    'inject',
    'global-properties',
    'cleanup',
  ],
} as const;

/** The items that each library of the group has, so that notApplicable cannot hold them. */
export const REQUIRED: Readonly<Record<keyof typeof MATRIX, readonly string[]>> = {
  components: ['props', 'attrs', 'unmount'],
  composables: ['state', 'cleanup'],
};

export type MatrixGroup = keyof typeof MATRIX;

/** What a D2 probe says that it covers. */
export interface ProbeMatrix {
  groups: MatrixGroup[];
  /** The items in the baseline, in the order of the matrix. */
  tested: string[];
  /** The items that do not apply, with the reason. */
  notApplicable: Record<string, string>;
  /** The items that break in a Vapor component, with the id of the feature that shows it. */
  broken: Record<string, string>;
}

const load = createRequire(import.meta.url);

function isGroup(value: unknown): value is MatrixGroup {
  return typeof value === 'string' && Object.hasOwn(MATRIX, value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function itemsOf(groups: readonly MatrixGroup[]): string[] {
  return groups.flatMap(group => [...MATRIX[group]]);
}

/** The problems with the exports, or an empty list. */
function exportProblems(exported: Record<string, unknown>): string[] {
  const { groups, baseline, notApplicable, broken } = exported;
  const problems: string[] = [];
  if (!Array.isArray(groups) || groups.length === 0 || !groups.every(group => isGroup(group))) {
    problems.push(`exports no groups: a list of ${Object.keys(MATRIX).join(' or ')}`);
  } else if (new Set(groups).size !== groups.length) {
    problems.push('names a group twice');
  }
  if (!isPlainObject(baseline) || Object.keys(baseline).length === 0) {
    problems.push('exports no baseline: the VDOM result as an object, one key per item');
  }
  if (notApplicable !== undefined && !isPlainObject(notApplicable)) {
    problems.push('exports notApplicable that is not an object');
  }
  if (broken !== undefined && !isPlainObject(broken)) {
    problems.push('exports broken that is not an object');
  }
  return problems;
}

/** The exports of a probe that say where each item is. */
interface Places {
  tested: readonly string[];
  notApplicable: Record<string, unknown>;
  broken: Record<string, unknown>;
}

function text(value: unknown): boolean {
  return typeof value === 'string' && value.trim() !== '';
}

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  return isPlainObject(value) && Object.keys(value).length === 0;
}

function hasUndefined(value: unknown): boolean {
  if (value === undefined) return true;
  if (Array.isArray(value)) return value.some(item => hasUndefined(item));
  return isPlainObject(value) && Object.values(value).some(item => hasUndefined(item));
}

/**
 * A baseline value that is empty shows nothing, and JSON drops a key whose value is undefined,
 * so the result would match without the key.
 */
function baselineProblems(baseline: Record<string, unknown>): string[] {
  const problems: string[] = [];
  for (const [item, value] of Object.entries(baseline)) {
    if (isEmpty(value)) problems.push(`has an empty baseline for ${item}`);
    else if (hasUndefined(value)) problems.push(`has undefined in the baseline for ${item}`);
  }
  return problems;
}

function itemProblem(item: string, places: Places): string | null {
  const found = [
    places.tested.includes(item) ? 'baseline' : null,
    item in places.notApplicable ? 'notApplicable' : null,
    item in places.broken ? 'broken' : null,
  ].filter(place => place !== null);
  if (found.length > 1) return `has ${item} in ${found.join(' and ')}`;
  if (found.length === 0) {
    return `does not test ${item}, gives no reason in notApplicable and no feature in broken`;
  }
  if (found[0] === 'notApplicable' && !text(places.notApplicable[item])) {
    return `gives no reason for ${item} in notApplicable`;
  }
  if (found[0] === 'broken' && !text(places.broken[item])) {
    return `names no feature for ${item} in broken`;
  }
  return null;
}

function coverageProblems(groups: readonly MatrixGroup[], places: Places): string[] {
  const items = itemsOf(groups);
  const problems: string[] = [];
  for (const item of items) {
    const problem = itemProblem(item, places);
    if (problem !== null) problems.push(problem);
  }
  const keys = [
    ...places.tested,
    ...Object.keys(places.notApplicable),
    ...Object.keys(places.broken),
  ];
  for (const key of new Set(keys)) {
    if (!items.includes(key)) problems.push(`has ${key}, which is not an item of its groups`);
  }
  for (const group of groups) {
    if (!MATRIX[group].some(item => places.tested.includes(item))) {
      problems.push(`tests no item of the group ${group}`);
    }
    for (const item of REQUIRED[group]) {
      if (item in places.notApplicable) {
        problems.push(`has ${item} in notApplicable, but each library of ${group} has it`);
      }
    }
  }
  return problems;
}

/**
 * Reads the matrix of a D2 probe from the exports of its `probe.mjs`: `groups`, `baseline`,
 * `notApplicable` and `broken`. Returns the matrix, or the problems that keep the probe from being D2.
 */
export function readMatrix(probeFile: string): ProbeMatrix | { problems: string[] } {
  if (!existsSync(probeFile)) return { problems: ['has no probe.mjs'] };
  const exported: unknown = load(probeFile);
  if (!isPlainObject(exported)) return { problems: ['exports nothing'] };
  const problems = exportProblems(exported);
  if (problems.length > 0) return { problems };
  const groups = exported.groups as MatrixGroup[];
  const baseline = exported.baseline as Record<string, unknown>;
  const places: Places = {
    tested: Object.keys(baseline),
    notApplicable: (exported.notApplicable ?? {}) as Record<string, unknown>,
    broken: (exported.broken ?? {}) as Record<string, unknown>,
  };
  const coverage = [...baselineProblems(baseline), ...coverageProblems(groups, places)];
  if (coverage.length > 0) return { problems: coverage };
  return {
    groups,
    tested: itemsOf(groups).filter(item => places.tested.includes(item)),
    notApplicable: places.notApplicable as Record<string, string>,
    broken: places.broken as Record<string, string>,
  };
}

/**
 * The D2 matrix of each interop or pure probe of depth D2 or D3, by folder, for example
 * `repros/pinia-matrix`. The data check refuses a D2 probe without a matrix, so a probe with
 * problems is left out here.
 */
export function probeMatrices(
  libraries: readonly Library[],
  repros: string,
): Map<string, ProbeMatrix> {
  const matrices = new Map<string, ProbeMatrix>();
  for (const { interop, pure } of libraries) {
    for (const entry of probeEvidence([...interop.evidence, ...(pure?.evidence ?? [])])) {
      if (!READY_DEPTHS.includes(entry.depth) || entry.probe === null) continue;
      const folder = path.join(repros, entry.probe.replace(/^repros\//u, ''));
      const matrix = readMatrix(path.join(folder, 'probe.mjs'));
      if (!('problems' in matrix)) matrices.set(entry.probe, matrix);
    }
  }
  return matrices;
}
