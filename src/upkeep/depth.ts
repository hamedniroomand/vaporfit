import path from 'node:path';

import { readMatrix } from '#data/matrix.ts';
import { featureState, probeEvidence, READY_DEPTHS } from '#data/status.ts';
import type { Library } from '#data/types.ts';

import type { LibraryFile } from './probes.ts';

/** Each item in `broken` names a feature of the row that breaks at the Vue version of the row. */
function brokenProblems(library: Library, broken: Record<string, string>): string[] {
  const problems: string[] = [];
  for (const [item, id] of Object.entries(broken)) {
    const feature = library.features.find(candidate => candidate.id === id);
    if (feature === undefined) {
      problems.push(`names the feature ${id} for ${item}, and the row has no such feature`);
    } else if (featureState(feature, library.verified.vue) !== 'breaks') {
      problems.push(`names the feature ${id} for ${item}, and no probe shows it breaking`);
    }
  }
  return problems;
}

/**
 * An interop or pure probe of depth D2 or D3 must cover the D2 matrix of `data/README.md`: its
 * `probe.mjs` names its groups, has the VDOM result of each item it tests in `baseline`, names
 * the feature of each item that breaks in `broken`, and gives a reason for each other item in
 * `notApplicable`. A probe that does not cannot hold up a `ready` label.
 */
export function depthProblems(rows: readonly LibraryFile[], repoRoot: string): string[] {
  const problems: string[] = [];
  for (const row of rows) {
    const { interop, pure } = row.library;
    for (const entry of probeEvidence([...interop.evidence, ...(pure?.evidence ?? [])])) {
      if (!READY_DEPTHS.includes(entry.depth) || entry.probe === null) continue;
      const matrix = readMatrix(path.join(repoRoot, entry.probe, 'probe.mjs'));
      const found =
        'problems' in matrix ? matrix.problems : brokenProblems(row.library, matrix.broken);
      for (const problem of found) {
        problems.push(`${row.file}: ${entry.probe} has depth ${entry.depth} but ${problem}`);
      }
    }
  }
  return [...new Set(problems)];
}
