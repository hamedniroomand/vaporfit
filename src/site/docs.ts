import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { buildDate } from '#data/freshness.ts';
import { loadData } from '#data/load.ts';
import { librarySlug } from '#data/status.ts';
import { TOOL_VUE } from '#data/tool-vue.ts';

import { libraryPageMarkdown } from './library-page.ts';
import { libraryTable, tableMarkdown } from './library-table.ts';
import { fillBlock, ruleMarkdown } from './markdown.ts';
import { ruleRows } from './table.ts';

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');

export interface DocsPaths {
  data: string;
  docs: string;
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

/**
 * Writes the page of each library into `docs/libraries`, and the library table into
 * `docs/.vitepress/data`: `libraries.json` for the table component, and `libraries-table.md`,
 * which `docs/2.libraries.md` includes for the LLM files. Git ignores these files, so the site
 * cannot show a page or a row that the data files did not give. Then it fills the rule table.
 */
export function writeDocsData(paths: DocsPaths, today: string = buildDate()): void {
  const { libraries } = loadData(paths.data);
  const files = readdirSync(path.join(paths.data, 'libraries'))
    .filter(name => name.endsWith('.json'))
    .toSorted();
  const upstream = upstreamReports(paths.docs);
  const pages = path.join(paths.docs, 'libraries');
  rmSync(pages, { recursive: true, force: true });
  mkdirSync(pages, { recursive: true });
  for (const [index, library] of libraries.entries()) {
    const file = files[index] ?? '';
    const page = libraryPageMarkdown({ library, file, today, toolVue: TOOL_VUE, upstream });
    writeFileSync(path.join(pages, `${librarySlug(library.package)}.md`), page);
  }
  const table = libraryTable(libraries, today, TOOL_VUE);
  const generated = path.join(paths.docs, '.vitepress/data');
  mkdirSync(generated, { recursive: true });
  writeFileSync(path.join(generated, 'libraries.json'), `${JSON.stringify(table, null, 2)}\n`);
  writeFileSync(path.join(generated, 'libraries-table.md'), `${tableMarkdown(table)}\n`);
  fillPage(path.join(paths.docs, '3.rules.md'), ruleMarkdown(ruleRows(paths.data)));
}

/** Entry point for scripts/docs-data.ts. */
export function runDocsData(): void {
  writeDocsData({ data: path.join(REPO_ROOT, 'data'), docs: path.join(REPO_ROOT, 'docs') });
}
