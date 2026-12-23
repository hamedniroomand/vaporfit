import { cpSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { isDate, isHttpsUrl, libraryFileName, shapeProblems } from '#upkeep/shape.ts';

const dataDirectory = path.join(import.meta.dirname, '../../data');

type Json = Record<string, unknown>;

function copyData(): string {
  const copy = mkdtempSync(path.join(tmpdir(), 'vaporfit-shape-'));
  cpSync(dataDirectory, copy, { recursive: true });
  return copy;
}

function copyWith(file: string, edit: (value: Json) => void): string {
  const copy = copyData();
  const target = path.join(copy, file);
  const value = JSON.parse(readFileSync(target, 'utf8')) as Json;
  edit(value);
  writeFileSync(target, JSON.stringify(value));
  return copy;
}

function featuresOf(value: Json): Json[] {
  return value.features as Json[];
}

function firstEvidence(value: Json): Json {
  const interop = value.interop as { evidence: Json[] };
  const entry = interop.evidence[0];
  if (entry === undefined) throw new Error('no evidence');
  return entry;
}

describe('field names', () => {
  it('passes for the repository data', () => {
    expect(shapeProblems(dataDirectory)).toEqual([]);
  });

  it('fails on a field name that the schema does not have', () => {
    const copy = copyWith('libraries/element-plus.json', value => {
      value.note = 'a typo of notes';
      const feature = featuresOf(value)[0];
      if (feature !== undefined) feature.fixedInVeu = '3.6.0-rc.20';
      firstEvidence(value).link = 'https://example.com';
    });

    expect(shapeProblems(copy)).toEqual([
      'libraries/element-plus.json: unknown field "note" in the row',
      'libraries/element-plus.json: unknown field "link" in interop.evidence[0]',
      'libraries/element-plus.json: unknown field "fixedInVeu" in features[0]',
    ]);
  });

  it('fails on a field of another match kind or evidence level', () => {
    const copy = copyWith('libraries/vue-router.json', value => {
      const feature = featuresOf(value)[0];
      if (feature !== undefined) (feature.match as Json).from = 'vue-router';
      firstEvidence(value).url = 'https://example.com';
    });

    expect(shapeProblems(copy)).toEqual([
      'libraries/vue-router.json: unknown field "url" in interop.evidence[0]',
      'libraries/vue-router.json: unknown field "from" in features[0].match',
    ]);
  });

  it('fails on a field name in the option of an import match', () => {
    const copy = copyWith('libraries/vue__test-utils.json', value => {
      const feature = featuresOf(value)[0];
      if (feature === undefined) return;
      (feature.match as Json).withOption = { argument: 2, keys: ['attachTo'], key: 'attachTo' };
      (feature.match as Json).withImport = ['mount'];
    });

    expect(shapeProblems(copy)).toEqual([
      'libraries/vue__test-utils.json: unknown field "key" in features[0].match.withOption',
    ]);
  });
});

describe('feature ids and file names', () => {
  it('fails on a feature id that a row uses twice', () => {
    const copy = copyWith('libraries/vue-i18n.json', value => {
      const [first, second] = featuresOf(value);
      if (first !== undefined && second !== undefined) second.id = first.id;
    });

    expect(shapeProblems(copy)).toEqual([
      'libraries/vue-i18n.json: the feature id vue-i18n/v-t is used twice',
    ]);
  });

  it('fails on a file name that does not match the package', () => {
    const copy = copyData();
    renameSync(
      path.join(copy, 'libraries/vue__test-utils.json'),
      path.join(copy, 'libraries/test-utils.json'),
    );

    expect(shapeProblems(copy)).toEqual([
      'libraries/test-utils.json: the file name for @vue/test-utils is vue__test-utils.json',
    ]);
  });
});

describe('value forms', () => {
  it('fails on a version, a date or a link in the wrong form', () => {
    const copy = copyWith('libraries/vueuse__components.json', value => {
      const verified = value.verified as Json;
      verified.version = '^15.0.0';
      verified.date = '2026-13-01';
      value.repository = 'http://github.com/vueuse/vueuse';
      const feature = featuresOf(value)[0];
      const evidence = (feature?.evidence ?? []) as Json[];
      const issue = evidence.find(entry => entry.level === 'issue');
      if (issue !== undefined) issue.state = 'merged';
    });

    expect(shapeProblems(copy)).toEqual([
      'libraries/vueuse__components.json: "repository" is not an https URL',
      'libraries/vueuse__components.json: "verified.version" is not an exact version',
      'libraries/vueuse__components.json: "verified.date" is not a date as YYYY-MM-DD',
      'libraries/vueuse__components.json: "features[0].evidence[1].state" is not open or closed',
    ]);
  });

  it('checks the maintainer statement and the rule files', () => {
    const copy = copyWith('libraries/nuxt.json', value => {
      const declared = value.declared as Json;
      declared.since = 'v4.6';
      declared.url = 'nuxt.com/blog';
    });
    const rules = path.join(copy, 'rules');
    const name = 'object-directive.json';
    const rule = JSON.parse(readFileSync(path.join(rules, name), 'utf8')) as Json;
    rule.sources = ['https://github.com/vuejs/core', 'ftp://example.com'];
    writeFileSync(path.join(rules, name), JSON.stringify(rule));

    expect(shapeProblems(copy)).toEqual([
      'libraries/nuxt.json: "declared.url" is not an https URL',
      'libraries/nuxt.json: "declared.since" is not null or an exact version',
      `rules/${name}: "sources[1]" is not an https URL`,
    ]);
  });
});

describe('value helpers', () => {
  it('reads dates, links and file names', () => {
    expect([isDate('2026-02-28'), isDate('2026-02-30'), isDate('2026-2-28')]).toEqual([
      true,
      false,
      false,
    ]);
    expect([isHttpsUrl('https://a.dev/x'), isHttpsUrl('http://a.dev'), isHttpsUrl('a')]).toEqual([
      true,
      false,
      false,
    ]);
    expect([libraryFileName('@vue/test-utils'), libraryFileName('pinia')]).toEqual([
      'vue__test-utils.json',
      'pinia.json',
    ]);
  });
});
