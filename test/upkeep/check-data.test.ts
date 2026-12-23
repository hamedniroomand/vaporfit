import { cpSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { checkData, dataProblems } from '#upkeep/check-data.ts';

const repoRoot = path.join(import.meta.dirname, '../..');

type Json = Record<string, unknown>;

/** A repository copy with its own data/ and a link to the probes of the repository. */
function rootWith(file: string, edit: (value: Json) => void): string {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-check-data-'));
  cpSync(path.join(repoRoot, 'data'), path.join(root, 'data'), { recursive: true });
  symlinkSync(path.join(repoRoot, 'repros'), path.join(root, 'repros'));
  const target = path.join(root, 'data', file);
  const value = JSON.parse(readFileSync(target, 'utf8')) as Json;
  edit(value);
  writeFileSync(target, JSON.stringify(value));
  return root;
}

describe('the data check', () => {
  // The main CI runs this test, so a data file that fails the check fails CI.
  it('passes for the repository data', () => {
    expect(dataProblems(repoRoot)).toEqual([]);
  });

  it('lists each problem of a row in one run', () => {
    const root = rootWith('libraries/pinia.json', value => {
      value.notse = 'typo';
      (value.interop as Json).status = 'unknown';
      value.features = [];
      (value.interop as Json).evidence = [];
    });

    expect(dataProblems(root)).toEqual([
      'libraries/pinia.json: unknown field "notse" in the row',
      'libraries/pinia.json: the row has no evidence. Add a probe, a maintainer statement or an issue link',
    ]);
    expect(() => {
      checkData(root);
    }).toThrow(/pinia\.json: the row has no evidence/u);
  });

  it('stops at a field that the loader rejects', () => {
    const root = rootWith('libraries/pinia.json', value => {
      Reflect.deleteProperty(value, 'verified');
    });

    expect(() => dataProblems(root)).toThrow(/pinia\.json: the field "verified"/u);
  });
});
