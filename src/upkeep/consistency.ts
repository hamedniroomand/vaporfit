import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import {
  evidenceLabel,
  featureState,
  librarySlug,
  probeEvidence,
  STATUS_OF_LABEL,
} from '#data/status.ts';
import type { Library } from '#data/types.ts';
import { VaporfitError } from '#errors.ts';

import { VUE_PACKAGES } from './bump-vue.ts';
import { readLibraries } from './probes.ts';
import type { LibraryFile } from './probes.ts';

type Expected = 'works' | 'breaks';

/** `interop.status` must be the status of the label that the evidence gives. */
export function statusProblems(rows: readonly LibraryFile[]): string[] {
  const problems: string[] = [];
  for (const row of rows) {
    const label = evidenceLabel(row.library, row.library.verified.vue);
    const status = STATUS_OF_LABEL[label];
    if (row.library.interop.status !== status) {
      problems.push(
        `${row.file}: interop.status is ${row.library.interop.status}, the evidence gives ${status} (${label})`,
      );
    }
  }
  return problems;
}

/** Each probe and the result it must expect where the row names it. Null: either result. */
export function probeRoles(library: Library): { probe: string; expected: Expected | null }[] {
  const roles = probeEvidence(library.interop.evidence).map(entry => ({
    probe: entry.probe ?? '',
    expected: 'works' as Expected | null,
  }));
  for (const feature of library.features) {
    const state = featureState(feature, library.verified.vue);
    let expected: Expected | null = null;
    if (state === 'breaks') expected = 'breaks';
    else if (state === 'fixed' || state === 'works') expected = 'works';
    for (const entry of probeEvidence(feature.evidence)) {
      roles.push({ probe: entry.probe ?? '', expected });
    }
  }
  return roles;
}

function readExpected(file: string): Expected | null {
  const match = /^export const expected = '(works|breaks)'/mu.exec(readFileSync(file, 'utf8'));
  const value = match?.[1];
  return value === 'works' || value === 'breaks' ? value : null;
}

/** The exact versions that a probe installs, by package name. */
function readPins(file: string): Record<string, string> {
  const manifest = JSON.parse(readFileSync(file, 'utf8')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  return { ...manifest.devDependencies, ...manifest.dependencies };
}

/**
 * The probe must install the library version and the Vue version that the row names. Each package
 * of the Vue repository that the probe pins has that Vue version too.
 */
function pinProblems(library: Library, probe: string, pins: Record<string, string>): string[] {
  const problems: string[] = [];
  const pinned = pins[library.package];
  if (pinned !== library.verified.version) {
    problems.push(
      `${probe} pins ${library.package} ${pinned ?? 'none'}, verified.version is ${library.verified.version}`,
    );
  }
  // `vue` is required. A package of the Vue repository that the probe pins has the same version.
  for (const name of VUE_PACKAGES) {
    const pin = pins[name];
    if (pin === library.verified.vue || (pin === undefined && name !== 'vue')) continue;
    problems.push(
      `${probe} pins ${name} ${pin ?? 'none'}, verified.vue is ${library.verified.vue}`,
    );
  }
  return problems;
}

/**
 * A probe must expect the result that the row gives it, and it must pin the library version and
 * the Vue version of the row. A missing probe folder is the job of assertProbeFolders.
 */
export function probeProblems(rows: readonly LibraryFile[], repoRoot: string): string[] {
  const problems: string[] = [];
  for (const row of rows) {
    for (const role of probeRoles(row.library)) {
      const folder = path.join(repoRoot, role.probe);
      const probeFile = path.join(folder, 'probe.mjs');
      const manifest = path.join(folder, 'package.json');
      if (!existsSync(probeFile) || !existsSync(manifest)) continue;
      const expected = readExpected(probeFile);
      if (role.expected !== null && expected !== role.expected) {
        problems.push(
          `${row.file}: ${role.probe} expects ${expected ?? 'nothing'}, the row needs ${role.expected}`,
        );
      }
      for (const problem of pinProblems(row.library, role.probe, readPins(manifest))) {
        problems.push(`${row.file}: ${problem}`);
      }
    }
  }
  return [...new Set(problems)];
}

/** Two rows cannot have the same name or the same page address. */
export function nameProblems(rows: readonly LibraryFile[]): string[] {
  const problems: string[] = [];
  const names = new Map<string, string>();
  const slugs = new Map<string, string>();
  for (const row of rows) {
    const name = row.library.name.toLowerCase();
    const slug = librarySlug(row.library.package);
    const sameName = names.get(name);
    const sameSlug = slugs.get(slug);
    if (sameName !== undefined) problems.push(`${row.file}: the name is also in ${sameName}`);
    if (sameSlug !== undefined)
      problems.push(`${row.file}: the slug ${slug} is also in ${sameSlug}`);
    names.set(name, row.file);
    slugs.set(slug, row.file);
  }
  return problems;
}

/** The status, the probes and the names of the rows. */
export function consistencyProblems(rows: readonly LibraryFile[], repoRoot: string): string[] {
  return [...statusProblems(rows), ...probeProblems(rows, repoRoot), ...nameProblems(rows)];
}

export function assertConsistent(dataDirectory: string, repoRoot: string): void {
  const problems = consistencyProblems(readLibraries(dataDirectory), repoRoot);
  if (problems.length > 0) throw new VaporfitError(problems.join('\n'));
}
