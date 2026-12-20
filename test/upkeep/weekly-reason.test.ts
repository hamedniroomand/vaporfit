import { describe, expect, it } from 'vite-plus/test';

import type { Library } from '#data/types.ts';
import { failureReason, planWeeklyUpdate } from '#upkeep/weekly-plan.ts';

const row: Library = {
  schemaVersion: 0,
  package: 'example-lib',
  name: 'Example',
  repository: 'https://github.com/example/example-lib',
  verified: { version: '1.0.0', vue: '3.6.0-rc.14', date: '2026-11-01' },
  declared: null,
  interop: {
    status: 'broken',
    evidence: [
      {
        level: 'tested',
        depth: 'D1',
        environment: 'vite build, Chrome',
        probe: 'repros/example-lib',
        what: 'a mount',
      },
    ],
  },
  features: [],
};

describe('the reason of a probe that does not finish', () => {
  const folder = '/tmp/vaporfit-probe-21j9Zv';
  const esc = String.fromCodePoint(27);
  // The output of the weekly job on 2026-12-15, when each probe config imported vite-plus.
  const output = [
    `vp run build failed in ${folder} (exit 1)`,
    `${esc}[31mfailed to load config from ${folder}/vite.config.js${esc}[39m`,
    `${esc}[31merror during build:`,
    `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'vite-plus' imported from ${folder}/node_modules/.vite-temp/vite.config.js.mjs`,
  ].join('\n');

  it('keeps the first line that names an error, without the folder or color codes', () => {
    expect(failureReason(output, folder)).toBe(
      "Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'vite-plus' imported from ./node_modules/.vite-temp/vite.config.js.mjs",
    );
  });

  it('keeps the first line when no line names an error', () => {
    expect(failureReason(`\n  vp install failed in ${folder}\nmore`, folder)).toBe(
      'vp install failed in .',
    );
    expect(failureReason('', folder)).toBe('no output');
  });

  it('shortens a long line to 200 characters', () => {
    const reason = failureReason('x'.repeat(300), folder);
    expect(reason).toHaveLength(200);
    expect(reason.endsWith('...')).toBe(true);
  });

  it('puts the reason in the description and in the list for a person', () => {
    const reason = failureReason(output, folder);
    const plan = planWeeklyUpdate({
      libraries: [{ file: 'libraries/example-lib.json', data: row }],
      npmLatest: { 'example-lib': '2.0.0' },
      vueTags: { latest: '3.5.25', rc: '3.6.0-rc.20' },
      toolVue: '3.6.0-rc.20',
      probes: { 'repros/example-lib': { expected: 'breaks', observed: 'error', reason } },
      issueStates: {},
      date: '2026-12-20',
    });

    const line = `repros/example-lib: the probe did not finish (${reason})`;
    expect(plan.description).toContain(line);
    expect(plan.personItems).toContain(line);
    expect(plan.changedFiles).toEqual([]);
  });
});
