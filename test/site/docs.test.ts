import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { beforeAll, describe, expect, it } from 'vite-plus/test';

import { loadData } from '#data/load.ts';
import { interopLabel, librarySlug } from '#data/status.ts';
import { TOOL_VUE } from '#data/tool-vue.ts';
import type { Library } from '#data/types.ts';
import { probeCount, writeDocsData } from '#site/docs.ts';
import type { LibraryTable } from '#site/library-table.ts';

const root = path.join(import.meta.dirname, '../..');
const data = path.join(root, 'data');
const { libraries } = loadData(data);
let docs = '';

function page(library: Library): string {
  return readFileSync(path.join(docs, 'libraries', `${librarySlug(library.package)}.md`), 'utf8');
}

beforeAll(() => {
  docs = mkdtempSync(path.join(tmpdir(), 'vaporfit-docs-'));
  for (const file of ['2.libraries.md', '3.rules.md', '4.upstream']) {
    cpSync(path.join(root, 'docs', file), path.join(docs, file), { recursive: true });
  }
  mkdirSync(path.join(docs, 'libraries'));
  writeFileSync(path.join(docs, 'libraries/removed-library.md'), '# old\n');
  mkdirSync(path.join(docs, 'public/badges'), { recursive: true });
  writeFileSync(path.join(docs, 'public/badges/removed-library.svg'), '<svg/>\n');
  writeDocsData({ data, docs, repros: path.join(root, 'repros') }, '2026-12-20');
});

function evidenceTexts(library: Library): string[] {
  const groups = [library.interop.evidence, ...library.features.map(item => item.evidence)];
  return [
    ...groups.flat().flatMap(entry => {
      if (entry.level === 'tested') return entry.probe === null ? [] : [`[\`${entry.probe}\`]`];
      return entry.level === 'declared' ? [] : [`](${entry.url})`];
    }),
    ...library.features.map(item => `### \`${item.id}\``),
  ];
}

describe('writeDocsData pages', () => {
  it('writes one page per library file and removes the pages of removed files', () => {
    expect(existsSync(path.join(docs, 'libraries/removed-library.md'))).toBe(false);
    const packages = libraries.map(library => {
      const dataFile = /^dataFile: (.+)$/mu.exec(page(library))?.[1] ?? '""';
      const file = path.join(data, 'libraries', JSON.parse(dataFile) as string);
      return (JSON.parse(readFileSync(file, 'utf8')) as Library).package;
    });
    expect(packages).toEqual(libraries.map(library => library.package));
  });

  it('puts each probe, link and feature of the data on the page of the library', () => {
    const missing = libraries.flatMap(library =>
      evidenceTexts(library)
        .filter(text => !page(library).includes(text))
        .map(text => `${library.package}: ${text}`),
    );
    expect(missing).toEqual([]);
  });

  it('links only to probe folders and upstream pages that exist', () => {
    const links = libraries.flatMap(library => [
      ...[...page(library).matchAll(/\/tree\/main\/(repros\/[\w.-]+)\)/gu)].map(match =>
        path.join(root, match[1] ?? ''),
      ),
      ...[...page(library).matchAll(/\(\/upstream\/([\w.-]+)\)/gu)].map(match =>
        path.join(root, 'docs/4.upstream', `${match[1] ?? ''}.md`),
      ),
    ]);
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter(link => !existsSync(link))).toEqual([]);
  });
});

describe('writeDocsData table', () => {
  it('writes the table rows with the label of each library', () => {
    const json = readFileSync(path.join(docs, '.vitepress/data/libraries.json'), 'utf8');
    const table = JSON.parse(json) as LibraryTable;
    expect(table.toolVue).toBe(TOOL_VUE);
    const labels = Object.fromEntries(
      table.rows.map(row => [row.package, [row.interop, row.pure]]),
    );
    expect(labels).toEqual(
      Object.fromEntries(
        libraries.map(library => [library.package, [interopLabel(library, TOOL_VUE), 'unknown']]),
      ),
    );
  });

  it('writes the Markdown table that the index page includes for the LLM files', () => {
    const markdown = readFileSync(path.join(docs, '.vitepress/data/libraries-table.md'), 'utf8');
    const index = readFileSync(path.join(root, 'docs/2.libraries.md'), 'utf8');
    expect(index).toContain(
      '<llm-only>\n\n<!--@include: ./.vitepress/data/libraries-table.md-->\n\n</llm-only>',
    );
    expect(markdown).toContain(`The labels are for Vue ${TOOL_VUE}. The build date is 2026-12-20.`);
    const links = libraries.map(library => `](/libraries/${librarySlug(library.package)})`);
    expect(links.filter(link => !markdown.includes(link))).toEqual([]);
  });
});

describe('writeDocsData badges', () => {
  it('writes one badge per library, with the interop label of the library', () => {
    const folder = path.join(docs, 'public/badges');
    expect(readdirSync(folder).toSorted()).toEqual(
      libraries.map(library => `${librarySlug(library.package)}.svg`).toSorted(),
    );
    const labels = libraries.map(library => {
      const svg = readFileSync(path.join(folder, `${librarySlug(library.package)}.svg`), 'utf8');
      return /aria-label="vapor interop: (\w+)"/u.exec(svg)?.[1];
    });
    expect(labels).toEqual(libraries.map(library => interopLabel(library, TOOL_VUE)));
  });

  it('puts the badge and its Markdown on the page of the library', () => {
    const missing = libraries.filter(library => {
      const slug = librarySlug(library.package);
      const text = page(library);
      return !(
        text.includes(`](/badges/${slug}.svg)`) &&
        text.includes(`(https://vaporfit.kitdev.space/libraries/${slug})`)
      );
    });
    expect(missing).toEqual([]);
  });
});

describe('writeDocsData counts', () => {
  it('counts the folders of repros that have a probe.mjs', () => {
    const repros = mkdtempSync(path.join(tmpdir(), 'vaporfit-repros-'));
    for (const name of ['a-probe', 'b-probe', 'no-probe']) mkdirSync(path.join(repros, name));
    writeFileSync(path.join(repros, 'a-probe/probe.mjs'), '');
    writeFileSync(path.join(repros, 'b-probe/probe.mjs'), '');
    writeFileSync(path.join(repros, 'no-probe/package.json'), '{}');
    writeFileSync(path.join(repros, 'check.mjs'), '');
    expect(probeCount(repros)).toBe(2);
  });

  it('writes the numbers of libraries and probes that the why page includes', () => {
    const read = (name: string): string =>
      readFileSync(path.join(docs, '.vitepress/data', name), 'utf8');
    expect(read('library-count.md')).toBe(String(libraries.length));
    expect(read('probe-count.md')).toBe(String(probeCount(path.join(root, 'repros'))));
    const why = readFileSync(path.join(root, 'docs/1.guide/0.why.md'), 'utf8');
    expect(why).toContain('has <!--@include: ../.vitepress/data/library-count.md--> Vue libraries');
    expect(why).toContain('has <!--@include: ../.vitepress/data/probe-count.md--> probes');
    expect(why).not.toMatch(/\b\d+ (?:Vue )?(?:libraries|probes)\b/u);
  });
});
