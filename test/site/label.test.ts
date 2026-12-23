import { describe, expect, it } from 'vite-plus/test';

import { fogOf, interopText, pureText } from '#site/label.ts';

import { feature, library, probe, VUE } from './library-fixture.ts';

describe('interopText', () => {
  it('gives blocked when a feature breaks and no probe shows a working part', () => {
    const text = interopText(
      library({ features: [feature('pkg/a', 'broken', [probe('pkg-a')])] }),
      VUE,
    );
    expect(text.label).toBe('blocked');
    expect(text.reasons).toEqual([
      'A probe shows that 1 feature breaks in a Vapor component.',
      'No probe shows a part of Pkg working. Parts that no probe tests are not tested.',
    ]);
  });

  it('gives partial when a feature breaks and other probes pass', () => {
    const text = interopText(
      library({
        interop: { status: 'partial', evidence: [probe('pkg-basic'), probe('pkg-more')] },
        features: [
          feature('pkg/a', 'broken', [probe('pkg-a')]),
          feature('pkg/b', 'partial', [probe('pkg-b')]),
        ],
      }),
      VUE,
    );
    expect(text.label).toBe('partial');
    expect(text.reasons).toEqual([
      'A probe shows that 2 features break in a Vapor component.',
      '2 probes show other parts of Pkg working.',
    ]);
  });

  it('gives ready only with a D2 or D3 interop probe and nothing reported', () => {
    const text = interopText(
      library({ interop: { status: 'works', evidence: [probe('pkg-basic', 'D2')] } }),
      VUE,
    );
    expect(text.label).toBe('ready');
    expect(text.reasons).toHaveLength(1);
  });
});

describe('interopText without a label from probes', () => {
  it('says why a row is unknown', () => {
    const reported = interopText(
      library({ features: [feature('pkg/a', 'broken', []), feature('pkg/b', 'unknown', [])] }),
      VUE,
    );
    expect(reported.label).toBe('unknown');
    expect(reported.reasons).toEqual([
      '2 features have a report of a break, and no probe in the repository confirms it.',
      'No probe in the repository shows a part of Pkg working.',
    ]);
    const shallow = interopText(
      library({ interop: { status: 'works', evidence: [probe('pkg-basic')] } }),
      VUE,
    );
    expect(shallow.label).toBe('unknown');
    expect(shallow.reasons).toEqual([
      'The probes pass, but no interop test has depth D2 or D3. A D1 test is one mount and one interaction. `ready` needs D2 or D3.',
    ]);
  });

  it('counts one reported feature in the singular', () => {
    const text = interopText(
      library({
        interop: { status: 'works', evidence: [probe('pkg-basic', 'D3')] },
        features: [feature('pkg/a', 'broken', [])],
      }),
      VUE,
    );
    expect(text.label).toBe('unknown');
    expect(text.reasons).toEqual([
      '1 feature has a report of a break, and no probe in the repository confirms it.',
    ]);
  });

  it('gives unknown for data checked with another Vue version', () => {
    const text = interopText(
      library({ interop: { status: 'works', evidence: [probe('pkg-basic', 'D3')] } }),
      '3.6.0',
    );
    expect(text).toEqual({
      label: 'unknown',
      reasons: [
        `The data was checked with Vue ${VUE}. The label is for Vue 3.6.0, the version that vaporfit checks.`,
      ],
    });
  });
});

describe('fogOf', () => {
  it('gives one reason for each unknown row and null for another label', () => {
    const shallow = library({ interop: { status: 'works', evidence: [probe('pkg-basic')] } });
    const deep = library({ interop: { status: 'works', evidence: [probe('pkg-basic', 'D2')] } });
    const reported = library({
      interop: { status: 'works', evidence: [probe('pkg-basic')] },
      features: [feature('pkg/a', 'broken', [])],
    });
    expect(fogOf(shallow, VUE)).toBe('shallow');
    expect(fogOf(library(), VUE)).toBe('untested');
    expect(fogOf(reported, VUE)).toBe('reported');
    expect(fogOf(deep, '3.6.0')).toBe('older-vue');
    expect(fogOf(deep, VUE)).toBeNull();
  });
});

describe('pureText', () => {
  it('gives unknown without a pure probe', () => {
    expect(pureText(library())).toEqual({
      label: 'unknown',
      reasons: ['No probe in the repository tests Pkg in pure mode.'],
    });
    const declared = library({ pure: { status: 'works', evidence: [{ level: 'declared' }] } });
    expect(pureText(declared).label).toBe('unknown');
  });

  it('gives ready only for a pure probe of depth D2 or D3 that works', () => {
    const deep = library({ pure: { status: 'works', evidence: [probe('pkg-pure', 'D2')] } });
    expect(pureText(deep)).toEqual({ label: 'ready', reasons: ['1 probe tests pure mode.'] });
    const shallow = library({ pure: { status: 'works', evidence: [probe('pkg-pure')] } });
    expect(pureText(shallow).label).toBe('unknown');
  });

  it('maps partial and broken to partial and blocked', () => {
    const evidence = [probe('pkg-pure'), probe('pkg-pure-2')];
    expect(pureText(library({ pure: { status: 'partial', evidence } }))).toEqual({
      label: 'partial',
      reasons: ['2 probes test pure mode.'],
    });
    expect(pureText(library({ pure: { status: 'broken', evidence } })).label).toBe('blocked');
    expect(pureText(library({ pure: { status: 'unknown', evidence } })).label).toBe('unknown');
  });
});
