import { describe, expect, it } from 'vite-plus/test';

import { libraryTable, tableMarkdown, tableRow } from '#site/library-table.ts';

import { feature, library, probe, VUE } from './library-fixture.ts';

describe('tableRow', () => {
  it('counts the broken features and the probe folders once each', () => {
    const row = tableRow(
      library({
        package: '@scope/pkg',
        interop: { status: 'partial', evidence: [probe('pkg-basic'), probe('pkg-a')] },
        features: [
          feature('pkg/a', 'broken', [probe('pkg-a')]),
          feature('pkg/b', 'broken', []),
          feature('pkg/c', 'works', [probe('pkg-c')]),
        ],
      }),
      '2026-12-20',
      VUE,
    );
    expect(row).toEqual({
      slug: 'scope-pkg',
      name: 'Pkg',
      package: '@scope/pkg',
      interop: 'partial',
      pure: 'unknown',
      version: '1.2.3',
      vue: VUE,
      date: '2026-12-10',
      stale: false,
      breaks: 1,
      probes: 3,
      fog: null,
    });
  });
});

describe('libraryTable', () => {
  it('sorts by name and ignores a scope sign', () => {
    const table = libraryTable(
      [
        library({ name: 'zod', package: 'zod' }),
        library({ name: '@vueuse/core', package: '@vueuse/core' }),
        library({ name: 'Ant Design Vue', package: 'ant-design-vue' }),
        library({ name: 'pinia', package: 'pinia' }),
      ],
      '2027-02-01',
      VUE,
    );
    expect(table.rows.map(row => row.name)).toEqual([
      'Ant Design Vue',
      'pinia',
      '@vueuse/core',
      'zod',
    ]);
    expect(table.rows.every(row => row.stale)).toBe(true);
    expect(table.toolVue).toBe(VUE);
    expect(table.builtOn).toBe('2027-02-01');
  });
});

describe('tableMarkdown', () => {
  it('links each row to its page and marks stale dates', () => {
    const markdown = tableMarkdown(
      libraryTable(
        [
          library({ name: 'Reka UI', package: 'reka-ui' }),
          library({ name: 'pinia', package: 'pinia' }),
        ],
        '2027-02-01',
        VUE,
      ),
    );
    expect(markdown.split('\n')).toEqual([
      `The labels are for Vue ${VUE}. The build date is 2027-02-01.`,
      '',
      '| Library | Interop | Pure | Broken features | Probes | Verified version | Vue | Date |',
      '| --- | --- | --- | --- | --- | --- | --- | --- |',
      `| [pinia](/libraries/pinia) | \`unknown\` | \`unknown\` | 0 | 0 | 1.2.3 | ${VUE} | 2026-12-10 stale |`,
      `| [Reka UI](/libraries/reka-ui) (\`reka-ui\`) | \`unknown\` | \`unknown\` | 0 | 0 | 1.2.3 | ${VUE} | 2026-12-10 stale |`,
    ]);
  });
});
