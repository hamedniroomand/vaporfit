import { describe, expect, it } from 'vite-plus/test';

import { copy, date, library, update } from '#test/upkeep/weekly-rows.ts';

describe('a row with no probe', () => {
  it('leaves a row with no probe unchanged', () => {
    const data = library({});
    const before = copy(data);

    const plan = update(data);

    expect(data).toEqual(before);
    expect(plan.changedFiles).toEqual([]);
    expect(plan.libraries[0]?.data).toEqual(before);
    expect(plan.personItems.join('\n')).toContain('example-lib');
    expect(plan.personItems.join('\n')).toContain('2.0.0');
    expect(plan.closeIssue).toBe(false);
  });
});

describe('a newer installed version', () => {
  it('does not set status to works when a newer version is installed', () => {
    const data = library({
      interopStatus: 'unknown',
      featureStatus: 'broken',
      probe: 'repros/example-lib',
    });

    const plan = update(data, {
      probes: {
        'repros/example-lib': { expected: 'works', observed: 'works' },
      },
    });
    const next = plan.libraries[0]?.data;

    expect(next?.interop.status).toBe('unknown');
    expect(next?.features[0]?.status).toBe('broken');
    expect(next?.verified.version).toBe('2.0.0');
    expect(next?.verified.date).toBe(date);
    expect(plan.changedFiles).toEqual(['libraries/example-lib.json']);
  });
});

describe('a probe result that differs from expected', () => {
  it('lists a probe result that differs from expected and keeps the row', () => {
    const data = library({
      interopStatus: 'broken',
      probe: 'repros/example-lib',
    });

    const plan = update(data, {
      probes: {
        'repros/example-lib': { expected: 'breaks', observed: 'works' },
      },
    });
    const next = plan.libraries[0]?.data;

    expect(plan.description.startsWith('Probe results that differ from expected')).toBe(true);
    expect(plan.description).toContain('repros/example-lib: expected breaks, observed works');
    expect(plan.personItems.join('\n')).toContain(
      'repros/example-lib: expected breaks, observed works',
    );
    expect(next?.interop.status).toBe('broken');
    expect(next?.verified.version).toBe('1.0.0');
    expect(plan.changedFiles).toEqual([]);
    expect(plan.description.indexOf('Probe results that differ from expected')).toBeLessThan(
      plan.description.indexOf('Vue tags'),
    );
  });
});

describe('a closed issue', () => {
  it('lists a closed issue before the Vue tags and keeps the data state', () => {
    const url = 'https://github.com/example/repo/issues/7';
    const data = library({ issueUrl: url });

    const plan = update(data, {
      npmLatest: { 'example-lib': '1.0.0' },
      issueStates: { [url]: 'closed' },
    });
    const issue = plan.libraries[0]?.data.interop.evidence.find(item => item.level === 'issue');

    expect(plan.description.startsWith('Closed issues')).toBe(true);
    expect(plan.description.indexOf('Closed issues')).toBeLessThan(
      plan.description.indexOf('Vue tags'),
    );
    expect(plan.description).toContain(url);
    expect(plan.personItems.join('\n')).toContain(url);
    expect(issue).toMatchObject({ level: 'issue', state: 'open', url });
    expect(plan.changedFiles).toEqual([]);
  });
});

describe('a probe the job did not finish', () => {
  it('does not change a row whose probe the job did not run', () => {
    const data = library({ probe: 'repros/example-lib', interopStatus: 'broken' });
    const before = copy(data);

    const plan = update(data, { probes: {} });

    expect(plan.libraries[0]?.data).toEqual(before);
    expect(plan.changedFiles).toEqual([]);
    expect(plan.libraries[0]?.data.interop.status).toBe('broken');
  });
});

describe('a probe that does not finish', () => {
  it('does not record a newer version when the probe does not finish', () => {
    const data = library({ probe: 'repros/example-lib', interopStatus: 'broken' });

    const plan = update(data, {
      probes: {
        'repros/example-lib': { expected: 'breaks', observed: 'error' },
      },
    });

    expect(plan.libraries[0]?.data.verified.version).toBe('1.0.0');
    expect(plan.libraries[0]?.data.interop.status).toBe('broken');
    expect(plan.changedFiles).toEqual([]);
    expect(plan.description).toContain('repros/example-lib: the probe did not finish');
    expect(plan.personItems.join('\n')).toContain('repros/example-lib: the probe did not finish');
  });
});

describe('a works status', () => {
  it('does not let a works status move onto the new version without a person', () => {
    const data = library({ interopStatus: 'works', probe: 'repros/example-lib' });

    const plan = update(data, {
      probes: {
        'repros/example-lib': { expected: 'works', observed: 'works' },
      },
    });

    expect(plan.libraries[0]?.data.interop.status).toBe('works');
    expect(plan.libraries[0]?.data.verified.version).toBe('1.0.0');
    expect(plan.changedFiles).toEqual([]);
    expect(plan.personItems.join('\n')).toContain('example-lib');
    expect(plan.personItems.join('\n')).toContain('does not inherit works');
    expect(plan.closeIssue).toBe(false);
  });
});
