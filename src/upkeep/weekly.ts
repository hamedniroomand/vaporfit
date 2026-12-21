import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';

import { currentVue } from './bump-vue.ts';
import { eachSeries, npmDistTags } from './command.ts';
import type { LibraryFile } from './probes.ts';
import { readLibraries } from './probes.ts';
import { planWeeklyUpdate } from './weekly-plan.ts';
import type { VueTags, WeeklyPlan } from './weekly-plan.ts';
import { observeSelected, selectedProbes, writeMovedProbes } from './weekly-probes.ts';

function writeLine(text: string): void {
  process.stdout.write(`${text}\n`);
}

function fail(error: unknown): void {
  const message = error instanceof Error ? error.message : 'the weekly script failed';
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

async function readNpmLatest(rows: readonly LibraryFile[]): Promise<Record<string, string>> {
  const npmLatest: Record<string, string> = {};
  await eachSeries(rows, async row => {
    const tags = await npmDistTags(row.library.package);
    const latest = tags.latest;
    if (latest === undefined) throw new Error(`npm ${row.library.package} has no latest tag`);
    npmLatest[row.library.package] = latest;
  });
  return npmLatest;
}

async function readVueTags(): Promise<VueTags> {
  const tags = await npmDistTags('vue');
  if (tags.latest === undefined) throw new Error('npm vue has no latest tag');
  return { latest: tags.latest, rc: tags.rc ?? '(none)' };
}

function issueUrls(rows: readonly LibraryFile[]): string[] {
  const urls: string[] = [];
  for (const row of rows) {
    const groups = [
      row.library.interop.evidence,
      ...row.library.features.map(feature => feature.evidence),
    ];
    for (const group of groups) {
      for (const evidence of group) {
        if (evidence.level === 'issue' && !urls.includes(evidence.url)) urls.push(evidence.url);
      }
    }
  }
  return urls;
}

async function issueState(url: string): Promise<string | null> {
  const match = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/issues\/(\d+)\/?$/u.exec(url);
  const owner = match?.[1];
  const repo = match?.[2];
  const number = match?.[3];
  if (owner === undefined || repo === undefined || number === undefined) return null;
  const state = await new Promise<string | null>(resolve => {
    const child = spawn(
      'gh',
      ['api', `repos/${owner}/${repo}/issues/${number}`, '--jq', '.state'],
      {
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let text = '';
    child.stdout.on('data', chunk => {
      text += String(chunk);
    });
    child.on('error', () => {
      resolve(null);
    });
    child.on('close', code => {
      resolve(code === 0 && text.trim().length > 0 ? text.trim() : null);
    });
  });
  return state;
}

async function readIssueStates(rows: readonly LibraryFile[]): Promise<Record<string, string>> {
  const issueStates: Record<string, string> = {};
  await eachSeries(issueUrls(rows), async url => {
    const state = await issueState(url);
    if (state !== null) issueStates[url] = state;
  });
  return issueStates;
}

function writeChanged(dataDirectory: string, plan: WeeklyPlan): void {
  for (const file of plan.changedFiles) {
    const entry = plan.libraries.find(item => item.file === file);
    if (entry === undefined) continue;
    writeFileSync(path.join(dataDirectory, file), `${JSON.stringify(entry.data, null, 2)}\n`);
  }
}

function setOutput(name: string, value: string): void {
  const file = process.env.GITHUB_OUTPUT;
  if (file === undefined || file.length === 0) return;
  appendFileSync(file, `${name}=${value}\n`);
}

function issueBody(items: readonly string[]): string {
  if (items.length === 0) return 'The list is empty.\n';
  return `${items.map(item => `- ${item}`).join('\n')}\n`;
}

/** Writes the changeset of the moved rows, so the weekly commit has one. */
function writeChangeset(repoRoot: string, plan: WeeklyPlan, date: string): void {
  if (plan.changeset === null) return;
  writeFileSync(path.join(repoRoot, '.changeset', `weekly-data-${date}.md`), plan.changeset);
}

function writeBodies(plan: WeeklyPlan, date: string): void {
  const outDir = process.env.WEEKLY_OUT ?? mkdtempSync(path.join(tmpdir(), 'vaporfit-weekly-'));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'pr-body.md'), `${plan.description}\n`);
  writeFileSync(path.join(outDir, 'issue-body.md'), issueBody(plan.personItems));
  setOutput('changed', plan.changedFiles.length > 0 ? 'true' : 'false');
  setOutput('close_issue', plan.closeIssue ? 'true' : 'false');
  setOutput('out', outDir);
  setOutput('date', date);
  writeLine(plan.description);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function runWeekly(): Promise<void> {
  try {
    const repoRoot = path.resolve(import.meta.dirname, '../..');
    const rows = readLibraries(path.join(repoRoot, 'data'));
    const npmLatest = await readNpmLatest(rows);
    const vueTags = await readVueTags();
    const toolVue = currentVue(repoRoot);
    const date = today();
    const selected = selectedProbes(rows, npmLatest);
    const { probes, installed } = await observeSelected(repoRoot, selected, toolVue);
    const issueStates = await readIssueStates(rows);
    const plan = planWeeklyUpdate({
      libraries: rows.map(row => ({ file: row.file, data: row.library })),
      npmLatest,
      vueTags,
      toolVue,
      probes,
      issueStates,
      date,
    });
    writeChanged(path.join(repoRoot, 'data'), plan);
    writeMovedProbes(repoRoot, plan, installed);
    writeChangeset(repoRoot, plan, date);
    writeBodies(plan, date);
  } catch (error) {
    fail(error);
  }
}
