import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { assertProbeFolders, missingProbeFolders } from '#upkeep/probes.ts';

const dataDirectory = path.join(import.meta.dirname, '../../data');
const repoRoot = path.join(import.meta.dirname, '../..');

function evidenceByLevel(value: Record<string, unknown>, level: string): Record<string, unknown> {
  const groups: Record<string, unknown>[][] = [];
  const interop = value.interop as { evidence?: Record<string, unknown>[] };
  if (Array.isArray(interop.evidence)) groups.push(interop.evidence);
  const features = value.features as { evidence: Record<string, unknown>[] }[] | undefined;
  if (Array.isArray(features)) {
    for (const feature of features) groups.push(feature.evidence);
  }
  for (const group of groups) {
    const item = group.find(entry => entry.level === level);
    if (item) return item;
  }
  throw new Error(`no ${level} evidence`);
}

function copyWith(file: string, edit: (value: Record<string, unknown>) => void): string {
  const copy = mkdtempSync(path.join(tmpdir(), 'vaporfit-probes-'));
  cpSync(dataDirectory, copy, { recursive: true });
  const target = path.join(copy, file);
  const value = JSON.parse(readFileSync(target, 'utf8')) as Record<string, unknown>;
  edit(value);
  writeFileSync(target, JSON.stringify(value));
  return copy;
}

describe('probe folders named by data', () => {
  it('fails when a data file names a probe folder that does not exist', () => {
    const copy = copyWith('libraries/pinia.json', value => {
      evidenceByLevel(value, 'tested').probe = 'repros/does-not-exist';
    });

    expect(() => {
      assertProbeFolders(copy, repoRoot);
    }).toThrow(/pinia\.json: missing probe folder repros\/does-not-exist/u);
  });

  it('fails when tested evidence names no probe', () => {
    const missing = copyWith('libraries/pinia.json', value => {
      evidenceByLevel(value, 'tested').probe = null;
    });
    const empty = copyWith('libraries/pinia.json', value => {
      evidenceByLevel(value, 'tested').probe = '';
    });

    expect(() => {
      assertProbeFolders(missing, repoRoot);
    }).toThrow(/pinia\.json: tested evidence names no probe/u);
    expect(() => {
      assertProbeFolders(empty, repoRoot);
    }).toThrow(/pinia\.json: tested evidence names no probe/u);
  });

  it('finds a folder for every probe path in the repository data', () => {
    expect(missingProbeFolders(dataDirectory, repoRoot)).toEqual([]);
  });
});

/** The package name of a bare import, for example `@vueuse/core` for `@vueuse/core/index`. */
function packageOf(specifier: string): string {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : (parts[0] ?? specifier);
}

/** vite.config.js and the files in src/ of a probe. probe.mjs runs in the repository, so it is not listed. */
function probeSourceFiles(folder: string): string[] {
  const files = [path.join(folder, 'vite.config.js')];
  const source = path.join(folder, 'src');
  if (existsSync(source)) {
    for (const entry of readdirSync(source, { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && /\.(?:js|ts|vue)$/u.test(entry.name)) {
        files.push(path.join(entry.parentPath, entry.name));
      }
    }
  }
  return files.filter(file => existsSync(file));
}

function bareImports(text: string): string[] {
  const pattern = /\bfrom\s*['"]([^'"]+)['"]|\bimport\s*\(?\s*['"]([^'"]+)['"]/gu;
  const names: string[] = [];
  for (const match of text.matchAll(pattern)) {
    const specifier = match[1] ?? match[2] ?? '';
    if (specifier === '' || specifier.startsWith('.') || specifier.startsWith('/')) continue;
    if (specifier.startsWith('node:')) continue;
    names.push(packageOf(specifier));
  }
  return names;
}

describe('a probe folder outside the repository', () => {
  // The weekly job copies each probe to a temporary folder, and an upstream report asks a
  // maintainer to run the folder alone. A package that only the repository root installs breaks both.
  it('imports only the packages in the package.json of the probe', () => {
    const repros = path.join(repoRoot, 'repros');
    const problems: string[] = [];
    const folders = readdirSync(repros, { withFileTypes: true }).filter(
      entry => entry.isDirectory() && existsSync(path.join(repros, entry.name, 'package.json')),
    );
    expect(folders.length).toBeGreaterThan(0);
    for (const folder of folders) {
      const root = path.join(repros, folder.name);
      const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      const declared = new Set([
        ...Object.keys(manifest.dependencies ?? {}),
        ...Object.keys(manifest.devDependencies ?? {}),
      ]);
      for (const file of probeSourceFiles(root)) {
        for (const name of bareImports(readFileSync(file, 'utf8'))) {
          if (!declared.has(name))
            problems.push(`${path.relative(repoRoot, file)} imports ${name}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
