import type { Library } from '#data/types.ts';
import type { WeeklyPlan } from '#upkeep/weekly-plan.ts';
import { planWeeklyUpdate } from '#upkeep/weekly-plan.ts';

export const date = '2026-11-10';
export const vueTags = { latest: '3.5.25', rc: '3.6.0-rc.15' };
/** The Vue version that the tool pins in these tests. npm has no newer tag. */
export const toolVue = '3.6.0-rc.15';

function tested(probe: string | null): Library['interop']['evidence'] {
  return [
    { level: 'tested', depth: 'D1', environment: 'vite build, Chrome', probe, what: 'a mount' },
  ];
}

/** A library row for the weekly plan tests. */
export function library(options: {
  name?: string;
  version?: string;
  interopStatus?: Library['interop']['status'];
  probe?: string | null;
  featureStatus?: Library['features'][number]['status'];
  issueUrl?: string;
}): Library {
  const name = options.name ?? 'example-lib';
  const testedEvidence = options.probe === undefined ? [] : tested(options.probe);
  const issues =
    options.issueUrl === undefined
      ? []
      : [{ level: 'issue' as const, url: options.issueUrl, state: 'open' }];
  return {
    schemaVersion: 0,
    package: name,
    name,
    repository: `https://github.com/example/${name}`,
    verified: {
      version: options.version ?? '1.0.0',
      vue: '3.6.0-rc.14',
      date: '2026-11-01',
    },
    declared: null,
    interop: {
      status: options.interopStatus ?? 'unknown',
      evidence: options.featureStatus === undefined ? [...testedEvidence, ...issues] : issues,
    },
    features:
      options.featureStatus === undefined
        ? []
        : [
            {
              id: `${name}/case`,
              match: { kind: 'directive', name: 'x', export: null, from: name },
              status: options.featureStatus,
              failure: 'silent',
              message: 'case',
              evidence: testedEvidence,
              fixedIn: null,
            },
          ],
  };
}

export function copy(data: Library): Library {
  return JSON.parse(JSON.stringify(data)) as Library;
}

/** The weekly plan for one row. npm has version 2.0.0 of the row package. */
export function update(
  data: Library,
  extra: Partial<Parameters<typeof planWeeklyUpdate>[0]> = {},
): WeeklyPlan {
  return planWeeklyUpdate({
    libraries: [{ file: `libraries/${data.package}.json`, data }],
    npmLatest: { [data.package]: '2.0.0' },
    vueTags,
    toolVue,
    probes: {},
    issueStates: {},
    date,
    ...extra,
  });
}
