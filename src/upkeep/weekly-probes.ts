import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';

import { isNewerVersion } from '#semver.ts';

import { eachSeries } from './command.ts';
import { launchChrome, observeProbe } from './observe-probe.ts';
import { copyProbe, installProbe, writeInstalledProbe } from './probe-install.ts';
import type { InstalledProbe } from './probe-install.ts';
import { testedProbePaths } from './probes.ts';
import type { LibraryFile } from './probes.ts';
import { failureReason } from './weekly-plan.ts';
import type { ProbeRun, WeeklyPlan } from './weekly-plan.ts';

function writeLine(text: string): void {
  process.stdout.write(`${text}\n`);
}

export interface SelectedProbe {
  probe: string;
  packageName: string;
  version: string;
}

/** The probes of each row whose library has a newer version on npm. */
export function selectedProbes(
  rows: readonly LibraryFile[],
  npmLatest: Record<string, string>,
): SelectedProbe[] {
  const selected: SelectedProbe[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const latest = npmLatest[row.library.package];
    if (latest === undefined || !isNewerVersion(latest, row.library.verified.version)) continue;
    for (const probe of testedProbePaths(row.library)) {
      if (seen.has(probe)) continue;
      seen.add(probe);
      selected.push({ probe, packageName: row.library.package, version: latest });
    }
  }
  return selected;
}

function versionsFor(item: SelectedProbe, toolVue: string): Record<string, string> {
  return { [item.packageName]: item.version, vue: toolVue };
}

export interface Observed {
  probes: Record<string, ProbeRun>;
  /** The probes that installed and built, with their install files. */
  installed: Record<string, InstalledProbe>;
}

/** Installs each selected probe copy with the tool Vue version, builds it and runs it in Chrome. */
export async function observeSelected(
  repoRoot: string,
  selected: readonly SelectedProbe[],
  toolVue: string,
): Promise<Observed> {
  const probes: Record<string, ProbeRun> = {};
  const installed: Record<string, InstalledProbe> = {};
  if (selected.length === 0) return { probes, installed };
  const browser = await launchChrome();
  try {
    await eachSeries(selected, async item => {
      const source = path.join(repoRoot, item.probe);
      const dest = mkdtempSync(path.join(tmpdir(), 'vaporfit-probe-'));
      try {
        copyProbe(source, dest);
        installed[item.probe] = await installProbe(dest, versionsFor(item, toolVue));
        probes[item.probe] = await observeProbe(
          browser,
          path.join(dest, 'dist'),
          path.join(source, 'probe.mjs'),
        );
        writeLine(`${item.probe}: ${probes[item.probe]?.observed ?? 'error'}`);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'the probe failed';
        const reason = failureReason(message, dest);
        probes[item.probe] = { expected: 'breaks', observed: 'error', reason };
        writeLine(`${item.probe}: the probe did not finish\n${message}`);
      } finally {
        rmSync(dest, { recursive: true, force: true });
      }
    });
  } finally {
    await browser.close();
  }
  return { probes, installed };
}

/** The probes of the moved rows get the versions that the weekly job tested. */
export function writeMovedProbes(
  repoRoot: string,
  plan: Pick<WeeklyPlan, 'movedProbes'>,
  installed: Record<string, InstalledProbe>,
): void {
  for (const probe of plan.movedProbes) {
    const probeInstall = installed[probe];
    if (probeInstall === undefined) throw new Error(`${probe} moved, but it has no install files`);
    for (const file of writeInstalledProbe(repoRoot, probe, probeInstall))
      writeLine(`wrote ${file}`);
  }
}
