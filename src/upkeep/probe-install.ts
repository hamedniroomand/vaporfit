import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { escapeRegExp } from './bump-vue.ts';
import { run } from './command.ts';

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

/** The files that say what a probe installs. */
const INSTALL_FILES = ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml'] as const;

/** A probe after the weekly install: the versions it pins and its install files. */
export interface InstalledProbe {
  pins: Record<string, string>;
  files: Record<string, string>;
}

/** Copies a probe without its install output. The copy resolves its packages again. */
export function copyProbe(source: string, dest: string): void {
  cpSync(source, dest, {
    recursive: true,
    filter: from => {
      const base = path.basename(from);
      return base !== 'node_modules' && base !== 'dist' && base !== 'pnpm-lock.yaml';
    },
  });
}

function pinVersions(packagePath: string, versions: Record<string, string>): string[] {
  const pkg = JSON.parse(readFileSync(packagePath, 'utf8')) as PackageJson;
  const missing: string[] = [];
  for (const [name, version] of Object.entries(versions)) {
    if (pkg.dependencies !== undefined && Object.hasOwn(pkg.dependencies, name)) {
      pkg.dependencies[name] = version;
    } else if (pkg.devDependencies !== undefined && Object.hasOwn(pkg.devDependencies, name)) {
      pkg.devDependencies[name] = version;
    } else missing.push(name);
  }
  writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);
  return missing;
}

/** Pins the versions in a probe copy, installs it and builds it. */
export async function installProbe(
  dest: string,
  versions: Record<string, string>,
): Promise<InstalledProbe> {
  const missing = pinVersions(path.join(dest, 'package.json'), versions);
  if (missing.length > 0) throw new Error(`the probe does not depend on ${missing.join(', ')}`);
  await run('vp', ['install'], dest);
  await run('vp', ['run', 'build'], dest);
  const files: Record<string, string> = {};
  for (const name of INSTALL_FILES) {
    const file = path.join(dest, name);
    if (existsSync(file)) files[name] = readFileSync(file, 'utf8');
  }
  return { pins: { ...versions }, files };
}

/** Changes the version of each pinned package in the "Versions" list of a probe README. */
export function replaceReadmeVersions(text: string, pins: Record<string, string>): string {
  let result = text;
  for (const [name, version] of Object.entries(pins)) {
    result = result.replaceAll(
      new RegExp(`^(- \`${escapeRegExp(name)}\` )\\S+$`, 'gmu'),
      (_match, head: string) => `${head}${version}`,
    );
  }
  return result;
}

/**
 * Writes the install files of a tested probe copy into the probe folder of the repository, and
 * the pinned versions into its README. The folder then installs what the weekly job tested.
 * Returns the changed files, relative to the repository root.
 */
export function writeInstalledProbe(
  repoRoot: string,
  probe: string,
  installed: InstalledProbe,
): string[] {
  const changed: string[] = [];
  const write = (relative: string, text: string): void => {
    const file = path.join(repoRoot, relative);
    if (existsSync(file) && readFileSync(file, 'utf8') === text) return;
    writeFileSync(file, text);
    changed.push(relative);
  };
  for (const [name, text] of Object.entries(installed.files)) write(path.join(probe, name), text);
  const readme = path.join(repoRoot, probe, 'README.md');
  if (existsSync(readme)) {
    const text = replaceReadmeVersions(readFileSync(readme, 'utf8'), installed.pins);
    write(path.join(probe, 'README.md'), text);
  }
  return changed;
}
