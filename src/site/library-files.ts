import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { ProbeMatrix } from '#data/matrix.ts';
import { interopLabel, librarySlug } from '#data/status.ts';
import type { Library } from '#data/types.ts';

import { badgeSvg } from './badge.ts';
import { libraryPageMarkdown } from './library-page.ts';
import { libraryTable, tableMarkdown } from './library-table.ts';

/** A library and the name of its file in `data/libraries`. */
export interface LibraryFile {
  library: Library;
  file: string;
}

export interface LibraryOutput {
  docs: string;
  today: string;
  toolVue: string;
  /** The probe folders with a report page in `docs/4.upstream`. */
  upstream: ReadonlySet<string>;
  /** The D2 matrix of each probe that has one, by folder. */
  matrices: ReadonlyMap<string, ProbeMatrix>;
}

function emptyFolder(folder: string): void {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
}

/**
 * Writes the files that come from the library files. Git ignores each of them, so the site
 * cannot show a page, a row or a badge that the data files did not give.
 * - `docs/libraries/<slug>.md`: the page of each library.
 * - `docs/public/badges/<slug>.svg`: the badge of each library, with its interop label.
 * - `docs/.vitepress/data/libraries.json`: the rows of the table component.
 * - `docs/.vitepress/data/libraries-table.md`: the same table as Markdown, which
 *   `docs/2.libraries.md` includes for the LLM files.
 */
export function writeLibraryFiles(entries: readonly LibraryFile[], output: LibraryOutput): void {
  const { docs, today, toolVue, upstream, matrices } = output;
  const pages = path.join(docs, 'libraries');
  const badges = path.join(docs, 'public/badges');
  emptyFolder(pages);
  emptyFolder(badges);
  for (const { library, file } of entries) {
    const slug = librarySlug(library.package);
    const page = libraryPageMarkdown({ library, file, today, toolVue, upstream, matrices });
    writeFileSync(path.join(pages, `${slug}.md`), page);
    writeFileSync(path.join(badges, `${slug}.svg`), badgeSvg(interopLabel(library, toolVue)));
  }
  const table = libraryTable(
    entries.map(entry => entry.library),
    today,
    toolVue,
  );
  const generated = path.join(docs, '.vitepress/data');
  mkdirSync(generated, { recursive: true });
  writeFileSync(path.join(generated, 'libraries.json'), `${JSON.stringify(table, null, 2)}\n`);
  writeFileSync(path.join(generated, 'libraries-table.md'), `${tableMarkdown(table)}\n`);
}
