import type { Library } from '#data/types.ts';
import { compareVersions, isNewerVersion, isVue36OrLater } from '#semver.ts';

import { testedProbePaths } from './probes.ts';
import { weeklyChangeset } from './weekly-changeset.ts';

export interface VueTags {
  latest: string;
  rc: string;
}

export interface ProbeRun {
  expected: 'breaks' | 'works';
  observed: 'breaks' | 'works' | 'error';
  /** When observed is error: one line that says why. See failureReason. */
  reason?: string;
}

export interface WeeklyLibrary {
  file: string;
  data: Library;
}

export interface WeeklyInput {
  libraries: WeeklyLibrary[];
  npmLatest: Record<string, string>;
  vueTags: VueTags;
  /** The Vue version that the tool pins. The probes run with it, and verified.vue gets it. */
  toolVue: string;
  probes: Record<string, ProbeRun>;
  issueStates: Record<string, string>;
  date: string;
}

export interface WeeklyPlan {
  libraries: WeeklyLibrary[];
  changedFiles: string[];
  description: string;
  personItems: string[];
  closeIssue: boolean;
  /** A Vue tag on npm that is newer than the tool pin. `vp run bump-vue` moves to it. */
  newerVue: string | null;
  /** The probes of the rows that moved. Their repository copy gets the versions they tested. */
  movedProbes: string[];
  /** The text of `.changeset/weekly-data-<date>.md`, or null when no row moved. */
  changeset: string | null;
}

interface RowUpdate {
  entry: WeeklyLibrary;
  changed: boolean;
  probeLines: string[];
  closedLines: string[];
  extraLines: string[];
  updatedLine: string | null;
}

/**
 * The newest Vue tag on npm when it is newer than the tool pin, else null. The weekly job does not
 * test with it: a new Vue version goes through `vp run bump-vue`, which runs each probe.
 */
export function newerVue(tags: VueTags, toolVue: string): string | null {
  let newest: string | null = null;
  for (const tag of [tags.rc, tags.latest]) {
    if (!isVue36OrLater(tag) || !isNewerVersion(tag, toolVue)) continue;
    if (newest === null || compareVersions(tag, newest) === 1) newest = tag;
  }
  return newest;
}

function hasWorksStatus(library: Library): boolean {
  return (
    library.interop.status === 'works' ||
    library.features.some(feature => feature.status === 'works')
  );
}

function closedIssueLines(library: Library, issueStates: Record<string, string>): string[] {
  const lines: string[] = [];
  const groups = [library.interop.evidence, ...library.features.map(feature => feature.evidence)];
  for (const group of groups) {
    for (const evidence of group) {
      if (evidence.level !== 'issue') continue;
      const state = issueStates[evidence.url];
      if (state?.toLowerCase() !== 'closed' || evidence.state.toLowerCase() === 'closed') continue;
      const line = `${evidence.url} (data says ${evidence.state})`;
      if (!lines.includes(line)) lines.push(line);
    }
  }
  return lines;
}

/** Terminal color codes, for example `ESC[31m`. */
const colorCode = new RegExp(`${String.fromCodePoint(27)}\\[[\\d;]*m`, 'gu');
const errorName = /\b(?:[A-Z][A-Za-z]*Error|ERR_[A-Z_]+)\b/u;
const reasonLength = 200;

/**
 * One line from the output of a probe that did not finish: the first line that names an error,
 * or else the first line. The temporary folder becomes `.`, so the line is the same in each run.
 */
export function failureReason(output: string, folder: string): string {
  const lines = output
    .split('\n')
    .map(line => line.replaceAll(colorCode, '').replaceAll(folder, '.').trim())
    .filter(line => line.length > 0);
  const line = lines.find(item => errorName.test(item)) ?? lines[0] ?? 'no output';
  return line.length > reasonLength ? `${line.slice(0, reasonLength - 3)}...` : line;
}

function probeLine(probe: string, run: ProbeRun | undefined): string | null {
  if (run === undefined) return `${probe}: the probe did not run`;
  if (run.observed === 'error') {
    const reason = run.reason === undefined ? '' : ` (${run.reason})`;
    return `${probe}: the probe did not finish${reason}`;
  }
  if (run.observed !== run.expected)
    return `${probe}: expected ${run.expected}, observed ${run.observed}`;
  return null;
}

function probeLinesFor(library: Library, probes: Record<string, ProbeRun>): string[] {
  const lines: string[] = [];
  for (const probe of testedProbePaths(library)) {
    const line = probeLine(probe, probes[probe]);
    if (line !== null) lines.push(line);
  }
  return lines;
}

function probesFinished(library: Library, probes: Record<string, ProbeRun>): boolean {
  const paths = testedProbePaths(library);
  if (paths.length === 0) return false;
  return paths.every(probe => {
    const run = probes[probe];
    return run !== undefined && run.observed !== 'error';
  });
}

function section(title: string, lines: readonly string[]): string[] {
  if (lines.length === 0) return [];
  return [title, ...lines.map(line => `- ${line}`)];
}

function describe(options: {
  probeLines: readonly string[];
  closedLines: readonly string[];
  vueTags: VueTags;
  toolVue: string;
  updated: readonly string[];
  extraLines: readonly string[];
}): string {
  const blocks = [
    section('Probe results that differ from expected', options.probeLines),
    section('Closed issues', options.closedLines),
    section('Vue tags', [
      `latest: ${options.vueTags.latest}`,
      `rc: ${options.vueTags.rc}`,
      `tested with: ${options.toolVue}`,
    ]),
    section('Updated rows', options.updated),
    section('Needs a person', options.extraLines),
  ].filter(block => block.length > 0);
  return blocks.map(block => block.join('\n')).join('\n\n');
}

interface RowLines {
  closedLines: string[];
  probeLines?: string[];
  extraLines?: string[];
}

interface RowDraft {
  entry: WeeklyLibrary;
  data: Library;
}

function kept(draft: RowDraft, lines: RowLines): RowUpdate {
  return {
    entry: { file: draft.entry.file, data: draft.data },
    changed: false,
    probeLines: lines.probeLines ?? [],
    closedLines: lines.closedLines,
    extraLines: lines.extraLines ?? [],
    updatedLine: null,
  };
}

/** The row moves to the new version. Its status does not change. */
function applyVerified(
  draft: RowDraft,
  verified: { version: string; date: string; vue: string },
  lines: RowLines,
): RowUpdate {
  const { data, entry } = draft;
  const latest = verified.version;
  const previous = data.verified.version;
  data.verified.version = latest;
  data.verified.date = verified.date;
  data.verified.vue = verified.vue;
  return {
    entry: { file: entry.file, data },
    changed: true,
    probeLines: lines.probeLines ?? [],
    closedLines: lines.closedLines,
    extraLines: [],
    updatedLine: `${data.package} ${previous} -> ${latest} (status not changed)`,
  };
}

function updateRow(entry: WeeklyLibrary, input: WeeklyInput): RowUpdate {
  const data = globalThis.structuredClone(entry.data);
  const draft: RowDraft = { data, entry };
  const closedLines = closedIssueLines(data, input.issueStates);
  const latest = input.npmLatest[data.package];
  if (typeof latest !== 'string' || !isNewerVersion(latest, data.verified.version)) {
    return kept(draft, { closedLines });
  }
  if (testedProbePaths(data).length === 0) {
    const note = `${data.package} ${data.verified.version} -> ${latest} has no probe`;
    return kept(draft, { closedLines, extraLines: [note] });
  }
  const probeLines = probeLinesFor(data, input.probes);
  if (!probesFinished(data, input.probes)) return kept(draft, { closedLines, probeLines });
  // A probe result that changed needs a person. The row does not get the new version.
  if (probeLines.length > 0) return kept(draft, { closedLines, probeLines });
  // A works status stays on the old version. The new version does not inherit it.
  if (hasWorksStatus(data)) {
    const note = `${data.package} ${data.verified.version} -> ${latest} does not inherit works`;
    return kept(draft, { closedLines, extraLines: [note], probeLines });
  }
  const verified = { date: input.date, version: latest, vue: input.toolVue };
  return applyVerified(draft, verified, { closedLines, probeLines });
}

function unique(lines: readonly string[]): string[] {
  const result: string[] = [];
  for (const line of lines) {
    if (!result.includes(line)) result.push(line);
  }
  return result;
}

/** Plans the weekly data change. It does not install packages and it does not open a pull request. */
export function planWeeklyUpdate(input: WeeklyInput): WeeklyPlan {
  const rows = input.libraries.map(entry => updateRow(entry, input));
  const moved = rows.filter(row => row.changed);
  const newer = newerVue(input.vueTags, input.toolVue);
  const vueLines =
    newer === null
      ? []
      : [`Vue ${newer} is on npm. The tool pins ${input.toolVue}. Run vp run bump-vue ${newer}.`];
  const probeLines = unique(rows.flatMap(row => row.probeLines));
  const closedLines = unique(rows.flatMap(row => row.closedLines));
  const extraLines = unique([...vueLines, ...rows.flatMap(row => row.extraLines)]);
  const updated = rows.flatMap(row => (row.updatedLine === null ? [] : [row.updatedLine]));
  const personItems = unique([...probeLines, ...closedLines, ...extraLines]);
  return {
    libraries: rows.map(row => row.entry),
    changedFiles: moved.map(row => row.entry.file),
    description: describe({
      probeLines,
      closedLines,
      vueTags: input.vueTags,
      toolVue: input.toolVue,
      updated,
      extraLines,
    }),
    personItems,
    closeIssue: personItems.length === 0,
    newerVue: newer,
    movedProbes: unique(moved.flatMap(row => testedProbePaths(row.entry.data))),
    changeset: weeklyChangeset(
      moved.map(row => ({
        package: row.entry.data.package,
        version: row.entry.data.verified.version,
      })),
      input.toolVue,
    ),
  };
}
