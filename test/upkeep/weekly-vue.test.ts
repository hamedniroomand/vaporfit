import { describe, expect, it } from 'vite-plus/test';

import { library, update } from '#test/upkeep/weekly-rows.ts';
import { newerVue } from '#upkeep/weekly-plan.ts';

const probes = {
  'repros/example-lib': { expected: 'breaks' as const, observed: 'breaks' as const },
};

describe('the Vue version of the weekly check', () => {
  it('tests with the tool pin and writes the tool pin into verified.vue', () => {
    const plan = update(library({ probe: 'repros/example-lib' }), {
      vueTags: { latest: '3.5.25', rc: '3.6.0-rc.20' },
      toolVue: '3.6.0-rc.20',
      probes,
    });

    expect(plan.libraries[0]?.data.verified.vue).toBe('3.6.0-rc.20');
    expect(plan.libraries[0]?.data.verified.version).toBe('2.0.0');
    expect(plan.description).toContain('latest: 3.5.25');
    expect(plan.description).toContain('rc: 3.6.0-rc.20');
    expect(plan.description).toContain('tested with: 3.6.0-rc.20');
    expect(plan.newerVue).toBeNull();
    expect(plan.personItems).toEqual([]);
  });

  it('asks a person to run bump-vue when npm has a newer Vue, and still tests with the pin', () => {
    const plan = update(library({ probe: 'repros/example-lib' }), {
      vueTags: { latest: '3.6.0', rc: '3.6.0-rc.21' },
      toolVue: '3.6.0-rc.20',
      probes,
    });

    expect(plan.newerVue).toBe('3.6.0');
    expect(plan.personItems).toEqual([
      'Vue 3.6.0 is on npm. The tool pins 3.6.0-rc.20. Run vp run bump-vue 3.6.0.',
    ]);
    expect(plan.closeIssue).toBe(false);
    expect(plan.libraries[0]?.data.verified.vue).toBe('3.6.0-rc.20');
  });
});

describe('newer Vue tags', () => {
  it('ignores Vue 3.5 tags and tags that are not newer than the pin', () => {
    expect(newerVue({ latest: '3.5.26', rc: '3.5.27-rc.1' }, '3.6.0-rc.20')).toBeNull();
    expect(newerVue({ latest: '3.5.26', rc: '3.6.0-rc.20' }, '3.6.0-rc.20')).toBeNull();
    expect(newerVue({ latest: '3.5.26', rc: '3.6.0-rc.19' }, '3.6.0-rc.20')).toBeNull();
  });

  it('gives the newest tag of the two', () => {
    expect(newerVue({ latest: '3.5.26', rc: '3.6.0-rc.21' }, '3.6.0-rc.20')).toBe('3.6.0-rc.21');
    expect(newerVue({ latest: '3.6.0', rc: '3.6.0-rc.21' }, '3.6.0-rc.20')).toBe('3.6.0');
    expect(newerVue({ latest: '3.7.0', rc: '3.6.1-rc.1' }, '3.6.0')).toBe('3.7.0');
  });
});

describe('the probes of the moved rows', () => {
  it('lists the probes of a row that moves, and no probe of a row that stays', () => {
    const moved = update(library({ probe: 'repros/example-lib' }), { probes });
    const kept = update(library({ probe: 'repros/example-lib' }), {
      probes: { 'repros/example-lib': { expected: 'breaks', observed: 'works' } },
    });

    expect(moved.movedProbes).toEqual(['repros/example-lib']);
    expect(kept.movedProbes).toEqual([]);
  });
});
