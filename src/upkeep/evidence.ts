import type { Evidence } from '#data/types.ts';

import type { LibraryFile } from './probes.ts';

/**
 * Evidence that a reader can follow: a probe, an issue link or a source link. An entry with the
 * level `declared` has no link; the maintainer statement is the field `declared` of the row.
 */
function followable(entries: readonly Evidence[]): boolean {
  return entries.some(entry => entry.level !== 'declared');
}

/**
 * Each row needs evidence: a probe, an issue link, a source link, or a maintainer statement in
 * `declared`. Each feature needs its own evidence. `works` needs evidence in its own list.
 */
export function evidenceProblems(rows: readonly LibraryFile[]): string[] {
  const problems: string[] = [];
  for (const { file, library } of rows) {
    const lists = [
      library.interop.evidence,
      library.pure?.evidence ?? [],
      ...library.features.map(feature => feature.evidence),
    ];
    if (library.declared === null && !lists.some(list => followable(list))) {
      problems.push(
        `${file}: the row has no evidence. Add a probe, a maintainer statement or an issue link`,
      );
    }
    for (const [tier, value] of [
      ['interop', library.interop],
      ['pure', library.pure],
    ] as const) {
      if (value?.status === 'works' && !followable(value.evidence)) {
        problems.push(`${file}: ${tier}.status is works and has no evidence`);
      }
    }
    for (const feature of library.features) {
      if (!followable(feature.evidence)) problems.push(`${file}: ${feature.id} has no evidence`);
    }
  }
  return problems;
}
