import path from 'node:path';
import process from 'node:process';

import { loadData } from '#data/load.ts';
import { VaporfitError } from '#errors.ts';

import { consistencyProblems } from './consistency.ts';
import { depthProblems } from './depth.ts';
import { evidenceProblems } from './evidence.ts';
import { probeFolderProblems, readLibraries } from './probes.ts';
import { shapeProblems } from './shape.ts';

/**
 * Each problem in the data. The loader runs first and throws at the first field that is missing
 * or has the wrong type, because the other checks need the types. The other checks list each
 * problem, so one run shows all of them.
 */
export function dataProblems(repoRoot: string): string[] {
  const dataDirectory = path.join(repoRoot, 'data');
  loadData(dataDirectory);
  const rows = readLibraries(dataDirectory);
  return [
    ...shapeProblems(dataDirectory),
    ...evidenceProblems(rows),
    ...probeFolderProblems(dataDirectory, repoRoot),
    ...consistencyProblems(rows, repoRoot),
    ...depthProblems(rows, repoRoot),
  ];
}

export function checkData(repoRoot: string): void {
  const problems = dataProblems(repoRoot);
  if (problems.length > 0) throw new VaporfitError(problems.join('\n'));
}

function fail(error: unknown): void {
  const message = error instanceof Error ? error.message : 'the data check failed';
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

export function runCheckData(): void {
  try {
    checkData(path.resolve(import.meta.dirname, '../..'));
    process.stdout.write('data checks passed\n');
  } catch (error) {
    fail(error);
  }
}
