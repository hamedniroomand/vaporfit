import { describe, expect, it } from 'vite-plus/test';

import type { Match } from '#data/types.ts';
import { libraryPageMarkdown, pageDescription, pageTitle } from '#site/library-page.ts';

import { feature, library, pageInput, probe, VUE } from './library-fixture.ts';

function frontmatter(page: string): Record<string, string> {
  const block = page.split('---\n')[1] ?? '';
  return Object.fromEntries(
    block
      .split('\n')
      .filter(line => /^\w+: /u.test(line))
      .map(line => {
        const [key = '', ...rest] = line.split(': ');
        return [key, rest.join(': ')];
      }),
  );
}

describe('pageTitle and pageDescription', () => {
  it('ask the question that people search for', () => {
    expect(pageTitle(library({ name: 'Reka UI' }))).toBe('Is Reka UI ready for Vue Vapor mode?');
    expect(pageDescription(library(), VUE)).toBe(
      `Pkg 1.2.3 in Vue Vapor mode: interop unknown, pure unknown. Checked with Vue ${VUE} on 2026-12-10, with the tests and the evidence.`,
    );
  });
});

describe('libraryPageMarkdown', () => {
  it('writes the frontmatter as JSON strings', () => {
    const page = libraryPageMarkdown(pageInput(library({ name: 'A "quoted" name' })));
    const values = frontmatter(page);
    expect(JSON.parse(values.title ?? '')).toBe('Is A "quoted" name ready for Vue Vapor mode?');
    expect(JSON.parse(values.dataFile ?? '')).toBe('pkg.json');
    expect(values.pageClass).toBe('vf-library');
    expect(page).toContain('navigation:\n  title: "A \\"quoted\\" name"');
  });

  it('wraps the body in v-pre and escapes the characters that Markdown or Vue read', () => {
    const page = libraryPageMarkdown(
      pageInput(
        library({
          features: [
            feature('pkg/a', 'broken', [probe('pkg-a')], {
              message: 'Uses {{ x }} in a <td>|cell',
            }),
          ],
        }),
      ),
    );
    expect(page).toContain('\n::: v-pre\n');
    expect(page.trimEnd().endsWith(':::')).toBe(true);
    expect(page).toContain(String.raw`Uses \{\{ x \}\} in a \<td\>\|cell.`);
  });

  it('shows the labels, the verified versions and the stale mark', () => {
    const page = libraryPageMarkdown(pageInput(library(), { today: '2027-02-01' }));
    expect(page).toContain('### Interop mode: `unknown`');
    expect(page).toContain('### Pure mode: `unknown`');
    expect(page).toContain('- **Pkg:** 1.2.3 (`pkg@1.2.3`)');
    expect(page).toContain(`- **Vue:** ${VUE}`);
    expect(page).toContain('- **Date:** 2026-12-10 (stale: more than 30 days before this build)');
    expect(page).toContain('- **Test place:** no test');
    expect(libraryPageMarkdown(pageInput(library()))).toContain('- **Date:** 2026-12-10\n');
  });
});

describe('libraryPageMarkdown without a broken feature', () => {
  it('says that no probe shows a break when no feature breaks', () => {
    const page = libraryPageMarkdown(pageInput(library()));
    expect(page).toContain(
      '## Known broken features\n\nNo probe shows a feature of Pkg breaking. Parts that no probe tests are not tested.',
    );
    expect(page).toContain('No probe tests Pkg outside the features above.');
    expect(page).not.toContain('## Reported, not confirmed');
  });
});

describe('libraryPageMarkdown with a D2 probe', () => {
  it('lists the tested items and the reason for each item that does not apply', () => {
    const page = libraryPageMarkdown(
      pageInput(library({ interop: { status: 'works', evidence: [probe('pkg-matrix', 'D2')] } }), {
        matrices: new Map([
          [
            'repros/pkg-matrix',
            {
              groups: ['composables'],
              tested: ['state', 'inject', 'cleanup'],
              notApplicable: { lifecycle: 'It registers no hooks.' },
              broken: { 'element-ref': 'pkg/ref' },
            },
          ],
        ]),
      }),
    );
    expect(page).toContain(
      [
        '- [`repros/pkg-matrix`](https://github.com/hamedniroomand/vaporfit/tree/main/repros/pkg-matrix) (D2, vite build, Chrome): the pkg-matrix case.',
        '  - Tested: `state`, `inject`, `cleanup`.',
        '  - Does not apply: `lifecycle`. It registers no hooks.',
        '  - Breaks in a Vapor component: `element-ref`. See the feature `pkg/ref`.',
      ].join('\n'),
    );
  });
});

describe('libraryPageMarkdown features', () => {
  it('puts each feature under its state with its evidence', () => {
    const page = libraryPageMarkdown(
      pageInput(
        library({
          interop: { status: 'partial', evidence: [probe('pkg-basic', 'D2')] },
          features: [
            feature('pkg/broken', 'broken', [probe('pkg-broken')], { fixedIn: '2.0.0' }),
            feature('pkg/reported', 'broken', [
              { level: 'issue', url: 'https://github.com/o/r/issues/7', state: 'open' },
            ]),
            feature('pkg/fixed', 'broken', [probe('pkg-fixed')], { fixedInVue: VUE }),
            feature('pkg/works', 'works', [
              probe('pkg-works'),
              { level: 'source', url: 'https://github.com/o/r/blob/main/src/a.ts' },
            ]),
          ],
        }),
        { upstream: new Set(['pkg-broken']) },
      ),
    );
    const order = [
      '## Known broken features',
      '### `pkg/broken`',
      '## Reported, not confirmed',
      '### `pkg/reported`',
      '## Fixed by a newer Vue',
      '### `pkg/fixed`',
      '## Features that work',
      '### `pkg/works`',
      '## Interop tests',
    ].map(heading => page.indexOf(heading));
    expect(order).toEqual(order.toSorted((left, right) => left - right));
    expect(order).not.toContain(-1);
    expect(page).toContain(
      '  - Probe [`repros/pkg-broken`](https://github.com/hamedniroomand/vaporfit/tree/main/repros/pkg-broken) (D1, vite build, Chrome): the pkg-broken case. The Vapor result differs from the VDOM result. [Upstream report](/upstream/pkg-broken)',
    );
    expect(page).toContain('- Fixed in Pkg 2.0.0');
    expect(page).toContain(`- Fixed in Vue ${VUE}`);
    expect(page).toContain('  - Issue [o/r 7](https://github.com/o/r/issues/7) (open in the data)');
    expect(page).toContain('  - Source [o/r a.ts](https://github.com/o/r/blob/main/src/a.ts)');
    expect(page).toContain('the pkg-works case. The Vapor result is the same as the VDOM result.');
    expect(page).toContain('- [`repros/pkg-basic`]');
  });
});

/** The page of a library with one feature for each match. */
function pageOfMatches(matches: Match[]): string {
  return libraryPageMarkdown(
    pageInput(
      library({
        features: matches.map((match, index) =>
          feature(`pkg/${String(index)}`, 'unknown', [], { match }),
        ),
      }),
    ),
  );
}

describe('libraryPageMarkdown import matches', () => {
  it('describes the import matches', () => {
    const page = pageOfMatches([
      { kind: 'import', names: ['useX'], from: 'pkg/x' },
      { kind: 'import', names: ['useY'], from: 'pkg', fewerArgumentsThan: 3 },
      { kind: 'import', names: ['useZ'], from: 'pkg', fewerArgumentsThan: 1 },
      {
        kind: 'import',
        names: ['useField'],
        from: 'pkg',
        withOption: { argument: 3, keys: ['sync', 'modelName'] },
      },
      { kind: 'import', names: ['useArray', 'useValues'], from: 'pkg', withImport: ['useForm'] },
    ]);
    expect(page).toContain('vaporfit looks for `useX` from `pkg/x`');
    expect(page).toContain(
      'vaporfit looks for `useY` from `pkg`, in a call with fewer than 3 arguments',
    );
    expect(page).toContain('vaporfit looks for `useZ` from `pkg`, in a call with no argument');
    expect(page).toContain(
      'vaporfit looks for `useField` from `pkg`, in a call with `sync` or `modelName` in argument 3',
    );
    expect(page).toContain(
      'vaporfit looks for `useArray`, `useValues` from `pkg`, in a file that also imports `useForm`',
    );
  });
});

describe('libraryPageMarkdown matches', () => {
  it('describes the other kinds of match', () => {
    const matches = [
      { kind: 'globalProperty', names: ['$t', '$te'] },
      { kind: 'prop', name: 'asChild', from: 'pkg', components: ['Trigger'] },
      { kind: 'prop', name: 'as', from: 'pkg' },
      { kind: 'prop', name: 'is', from: 'pkg', values: ['template'] },
      { kind: 'prop', name: 'tag', from: 'pkg', values: [] },
      {
        kind: 'prop',
        name: 'as',
        from: 'pkg',
        components: ['Item'],
        values: ['template'],
        default: 'template',
      },
    ] satisfies Match[];
    const page = pageOfMatches(matches);
    expect(page).toContain('vaporfit looks for the global properties `$t`, `$te`');
    expect(page).toContain('vaporfit looks for the prop `asChild` on `Trigger` from `pkg`');
    expect(page).toContain('vaporfit looks for the prop `as` from `pkg`');
    expect(page).toContain(
      'vaporfit looks for the prop `is` with the value `template` or a bound value from `pkg`',
    );
    expect(page).toContain('vaporfit looks for the prop `tag` with a bound value from `pkg`');
    expect(page).toContain(
      'vaporfit looks for the prop `as` with the value `template` or a bound value on `Item` from `pkg`, or no `as`, which gives `template`',
    );
    expect(page).toContain('- Evidence: none');
  });
});

describe('libraryPageMarkdown closing sections', () => {
  it('quotes the maintainer statement and says that it does not change the labels', () => {
    const declared = {
      scope: 'interop-only',
      since: '2.0.0',
      url: 'https://github.com/o/r/discussions/3',
      quote: 'Works in\ninterop.',
    } as const;
    const page = libraryPageMarkdown(pageInput(library({ declared })));
    expect(page).toContain('> Works in interop.');
    expect(page).toContain(
      '[o/r 3](https://github.com/o/r/discussions/3). Scope: interop-only, the statement covers only the interop mode. First version: 2.0.0.',
    );
    expect(page).toContain('A statement does not change the labels. Only a probe does.');
    expect(libraryPageMarkdown(pageInput(library()))).toContain(
      'The data has no statement from the maintainers of Pkg.',
    );
  });

  it('shows notes only when there are some', () => {
    expect(libraryPageMarkdown(pageInput(library({ notes: 'A note.' })))).toContain(
      '## Notes\n\nA note.',
    );
    const empty = { ...library(), notes: null } as unknown as ReturnType<typeof library>;
    expect(libraryPageMarkdown(pageInput(empty))).not.toContain('## Notes');
  });

  it('shows the badge and the Markdown for a README', () => {
    const page = libraryPageMarkdown(
      pageInput(
        library({
          package: '@scope/pkg',
          features: [feature('pkg/a', 'broken', [probe('pkg-a')])],
        }),
      ),
    );
    expect(page).toContain('## Badge\n\n![vapor interop: blocked](/badges/scope-pkg.svg)');
    expect(page).toContain(
      '```md\n[![Vue Vapor interop label from vaporfit](https://vaporfit.kitdev.space/badges/scope-pkg.svg)](https://vaporfit.kitdev.space/libraries/scope-pkg)\n```',
    );
    expect(page).toContain('[How the badges work](/badges/)');
  });

  it('links to the data file', () => {
    expect(libraryPageMarkdown(pageInput(library()))).toContain(
      'This page comes from [`data/libraries/pkg.json`](https://github.com/hamedniroomand/vaporfit/blob/main/data/libraries/pkg.json).',
    );
  });
});
