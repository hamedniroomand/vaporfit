import { describe, expect, it } from 'vite-plus/test';

import { library, toolVue, update } from '#test/upkeep/weekly-rows.ts';
import { weeklyChangeset } from '#upkeep/weekly-changeset.ts';

describe('the weekly changeset', () => {
  it('has no changeset when no row moved', () => {
    expect(weeklyChangeset([], '3.6.0-rc.20')).toBeNull();
  });

  it('names the one row that moved, as a patch of vaporfit', () => {
    const text = weeklyChangeset([{ package: 'pinia', version: '4.1.1' }], '3.6.0-rc.20');

    expect(text).toBe(
      "---\n'vaporfit': patch\n---\n\n1 library row moves to a newer version: pinia 4.1.1. The weekly data check ran each probe of this row with the new version and Vue 3.6.0-rc.20, and each probe gave its expected result. No status changes.\n",
    );
  });

  it('names each row that moved, in the order of the rows', () => {
    const moved = [
      { package: 'element-plus', version: '2.14.10' },
      { package: '@vueuse/core', version: '15.1.0' },
      { package: 'vuetify', version: '4.4.1' },
    ];

    const text = weeklyChangeset(moved, '3.6.0-rc.20') ?? '';

    expect(text).toContain(
      '3 library rows move to newer versions: element-plus 2.14.10, @vueuse/core 15.1.0 and vuetify 4.4.1.',
    );
    expect(text).toContain('each probe of these rows with the new version and Vue 3.6.0-rc.20');
  });
});

describe('the changeset of the weekly plan', () => {
  it('names a row that moves, with the Vue version of the tool', () => {
    const data = library({ featureStatus: 'broken', probe: 'repros/example-lib' });

    const plan = update(data, {
      probes: { 'repros/example-lib': { expected: 'breaks', observed: 'breaks' } },
    });

    expect(plan.changedFiles).toEqual(['libraries/example-lib.json']);
    expect(plan.changeset).toContain('1 library row moves to a newer version: example-lib 2.0.0.');
    expect(plan.changeset).toContain(`Vue ${toolVue}`);
  });

  it('has no changeset when the row stays', () => {
    expect(update(library({})).changeset).toBeNull();
  });
});
