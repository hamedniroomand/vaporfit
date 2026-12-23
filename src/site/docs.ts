import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { buildDate } from '#data/freshness.ts';
import { loadData } from '#data/load.ts';
import { probeMatrices } from '#data/matrix.ts';
import { TOOL_VUE } from '#data/tool-vue.ts';

import { writeLibraryFiles } from './library-files.ts';
import { fillBlock, ruleMarkdown } from './markdown.ts';
import { ruleRows } from './table.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');

export interface DocsPaths {
  data: string;
  docs: string;
  /** The `repros` folder with the probes. */
  repros: string;
}

function fillPage(file: string, content: string): void {
  writeFileSync(file, fillBlock(readFileSync(file, 'utf8'), content));
}

/** The probe folders with a report page in `docs/4.upstream`. */
function upstreamReports(docs: string): Set<string> {
  const folder = path.join(docs, '4.upstream');
  if (!existsSync(folder)) return new Set();
  return new Set(
    readdirSync(folder)
      .filter(name => name.endsWith('.md') && name !== 'index.md')
      .map(name => name.slice(0, -'.md'.length)),
  );
}

/** The probes: each folder of `repros` with a `probe.mjs`, as `repros/check.mjs` finds them. */
export function probeCount(repros: string): number {
  return readdirSync(repros, { withFileTypes: true }).filter(
    entry => entry.isDirectory() && existsSync(path.join(repros, entry.name, 'probe.mjs')),
  ).length;
}

/**
 * Writes the numbers of libraries and probes that `docs/1.guide/0.why.md` includes in a sentence,
 * so each file has no line break.
 */
function writeCounts(docs: string, counts: { libraries: number; probes: number }): void {
  const generated = path.join(docs, '.vitepress/data');
  writeFileSync(path.join(generated, 'library-count.md'), String(counts.libraries));
  writeFileSync(path.join(generated, 'probe-count.md'), String(counts.probes));
}

/**
 * Writes the library pages, the badges and the library table (see `writeLibraryFiles`), the
 * numbers of libraries and probes, and fills the rule table of `docs/3.rules.md`.
 */
export function writeDocsData(paths: DocsPaths, today: string = buildDate()): void {
  const { libraries } = loadData(paths.data);
  // loadData reads the files in this order.
  const files = readdirSync(path.join(paths.data, 'libraries'))
    .filter(name => name.endsWith('.json'))
    .toSorted();
  writeLibraryFiles(
    libraries.map((library, index) => ({ library, file: files[index] ?? '' })),
    {
      docs: paths.docs,
      today,
      toolVue: TOOL_VUE,
      upstream: upstreamReports(paths.docs),
      matrices: probeMatrices(libraries, paths.repros),
    },
  );
  writeCounts(paths.docs, { libraries: libraries.length, probes: probeCount(paths.repros) });
  fillPage(path.join(paths.docs, '3.rules.md'), ruleMarkdown(ruleRows(paths.data)));
}

/** Entry point for scripts/docs-data.ts. */
export function runDocsData(): void {
  writeDocsData({
    data: path.join(REPO_ROOT, 'data'),
    docs: path.join(REPO_ROOT, 'docs'),
    repros: path.join(REPO_ROOT, 'repros'),
  });
}
