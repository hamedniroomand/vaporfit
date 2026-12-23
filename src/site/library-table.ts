import { isStale } from '#data/freshness.ts';
import { featureState, librarySlug, probeEvidence } from '#data/status.ts';
import type { Label } from '#data/status.ts';
import type { Library } from '#data/types.ts';

import { fogOf, interopText, pureText } from './label.ts';
import type { Fog } from './label.ts';
import { inline } from './library-text.ts';

/** One row of the library table on the home page and on `/libraries/`. */
export interface TableRow {
  slug: string;
  name: string;
  package: string;
  interop: Label;
  pure: Label;
  version: string;
  vue: string;
  date: string;
  stale: boolean;
  /** The features that a probe shows breaking. */
  breaks: number;
  /** The probe folders that the row names. */
  probes: number;
  /** Why the interop label is `unknown`, or null for another label. */
  fog: Fog | null;
}

export interface LibraryTable {
  toolVue: string;
  builtOn: string;
  rows: TableRow[];
}

function probeCount(library: Library): number {
  const groups = [library.interop.evidence, ...library.features.map(feature => feature.evidence)];
  return new Set(groups.flatMap(group => probeEvidence(group).map(entry => entry.probe))).size;
}

export function tableRow(library: Library, today: string, toolVue: string): TableRow {
  const vue = library.verified.vue;
  return {
    slug: librarySlug(library.package),
    name: library.name,
    package: library.package,
    interop: interopText(library, toolVue).label,
    pure: pureText(library).label,
    version: library.verified.version,
    vue,
    date: library.verified.date,
    stale: isStale(library.verified.date, today),
    breaks: library.features.filter(feature => featureState(feature, vue) === 'breaks').length,
    probes: probeCount(library),
    fog: fogOf(library, toolVue),
  };
}

/** A scope sign does not count in the order: `@vueuse/core` sorts under v. */
function sortName(row: TableRow): string {
  return row.name.replace(/^@/u, '');
}

/** The rows in the order of the names. */
export function libraryTable(
  libraries: readonly Library[],
  today: string,
  toolVue: string,
): LibraryTable {
  const rows = libraries
    .map(library => tableRow(library, today, toolVue))
    .toSorted((left, right) =>
      sortName(left).localeCompare(sortName(right), 'en', { sensitivity: 'base' }),
    );
  return { toolVue, builtOn: today, rows };
}

function cell(row: TableRow): string {
  const library =
    row.name === row.package
      ? `[${inline(row.name)}](/libraries/${row.slug})`
      : `[${inline(row.name)}](/libraries/${row.slug}) (\`${row.package}\`)`;
  const date = row.stale ? `${row.date} stale` : row.date;
  const cells = [
    library,
    `\`${row.interop}\``,
    `\`${row.pure}\``,
    String(row.breaks),
    String(row.probes),
    inline(row.version),
    inline(row.vue),
    date,
  ];
  return `| ${cells.join(' | ')} |`;
}

/** The same table as Markdown, for the files that the site writes for LLMs. */
export function tableMarkdown(table: LibraryTable): string {
  return [
    `The labels are for Vue ${table.toolVue}. The build date is ${table.builtOn}.`,
    '',
    '| Library | Interop | Pure | Broken features | Probes | Verified version | Vue | Date |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...table.rows.map(cell),
  ].join('\n');
}
