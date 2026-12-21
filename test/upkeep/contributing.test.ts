import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { expect, it } from 'vite-plus/test';

import { loadData } from '#data/load.ts';
import { evidenceLabel, STATUS_OF_LABEL } from '#data/status.ts';
import { evidenceProblems } from '#upkeep/evidence.ts';
import { readLibraries } from '#upkeep/probes.ts';
import { libraryFileName, shapeProblems } from '#upkeep/shape.ts';

const repoRoot = path.join(import.meta.dirname, '../..');

/** The JSON block of "The row" in CONTRIBUTING.md. */
function exampleRow(): Record<string, unknown> {
  const text = readFileSync(path.join(repoRoot, 'CONTRIBUTING.md'), 'utf8');
  const section = text.slice(text.indexOf('### The row'));
  const block = /```json\n([\s\S]*?)\n```/u.exec(section)?.[1] ?? '';
  return JSON.parse(block) as Record<string, unknown>;
}

it('the example row of CONTRIBUTING.md passes the data check', () => {
  const row = exampleRow();
  const data = mkdtempSync(path.join(tmpdir(), 'vaporfit-contributing-'));
  mkdirSync(path.join(data, 'libraries'));
  mkdirSync(path.join(data, 'rules'));
  writeFileSync(
    path.join(data, 'libraries', libraryFileName(String(row.package))),
    JSON.stringify(row),
  );

  const [library] = loadData(data).libraries;
  expect(shapeProblems(data)).toEqual([]);
  expect(evidenceProblems(readLibraries(data))).toEqual([]);
  expect(library?.interop.status).toBe(
    library && STATUS_OF_LABEL[evidenceLabel(library, library.verified.vue)],
  );
});
