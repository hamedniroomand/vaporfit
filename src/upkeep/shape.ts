import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';

type Json = Record<string, unknown>;

/*
 * The loader checks that each field is present and has the right type. This check runs after the
 * loader. It finds what the loader lets through: a field name with a typo, a date or a version in
 * the wrong form, a link that is not https, and a file name that does not match the package.
 */

const LIBRARY_FIELDS = [
  'schemaVersion',
  'package',
  'name',
  'repository',
  'verified',
  'declared',
  'interop',
  'pure',
  'features',
  'notes',
];
const RULE_FIELDS = [
  'schemaVersion',
  'id',
  'title',
  'tiers',
  'failure',
  'detection',
  'fix',
  'verified',
  'sources',
];
const DECLARED_FIELDS = ['scope', 'since', 'url', 'quote'];
const TIER_FIELDS = ['status', 'evidence'];
const FEATURE_FIELDS = [
  'id',
  'match',
  'status',
  'failure',
  'message',
  'evidence',
  'fixedIn',
  'fixedInVue',
];
const MATCH_FIELDS: Record<string, string[]> = {
  directive: ['kind', 'name', 'export', 'from'],
  globalProperty: ['kind', 'names'],
  prop: ['kind', 'name', 'from', 'components', 'values', 'default'],
  import: ['kind', 'names', 'from', 'fewerArgumentsThan', 'withImport', 'withOption'],
};
const EVIDENCE_FIELDS: Record<string, string[]> = {
  tested: ['level', 'depth', 'environment', 'probe', 'what'],
  issue: ['level', 'url', 'state'],
  source: ['level', 'url'],
  declared: ['level'],
};
const ISSUE_STATES = new Set(['open', 'closed']);

const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u;

function isVersion(value: unknown): boolean {
  return typeof value === 'string' && VERSION.test(value);
}

/** A date as `YYYY-MM-DD` that exists in the calendar. */
export function isDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

export function isHttpsUrl(value: unknown): boolean {
  return typeof value === 'string' && URL.canParse(value) && new URL(value).protocol === 'https:';
}

/** The file name of a package: no `@`, and `__` for the `/` of a scope. */
export function libraryFileName(packageName: string): string {
  return `${packageName.replace(/^@/u, '').replace('/', '__')}.json`;
}

function unknownFields(value: Json, allowed: readonly string[], where: string): string[] {
  return Object.keys(value)
    .filter(key => !allowed.includes(key))
    .map(key => `unknown field "${key}" in ${where}`);
}

function formatProblem(ok: boolean, field: string, form: string): string[] {
  return ok ? [] : [`"${field}" is not ${form}`];
}

function verifiedProblems(verified: Json, withVersion: boolean): string[] {
  const fields = withVersion ? ['version', 'vue', 'date'] : ['vue', 'date'];
  return [
    ...unknownFields(verified, fields, 'verified'),
    ...(withVersion
      ? formatProblem(isVersion(verified.version), 'verified.version', 'an exact version')
      : []),
    ...formatProblem(isVersion(verified.vue), 'verified.vue', 'an exact version'),
    ...formatProblem(isDate(verified.date), 'verified.date', 'a date as YYYY-MM-DD'),
  ];
}

function evidenceProblems(entries: Json[], where: string): string[] {
  const problems: string[] = [];
  for (const [index, entry] of entries.entries()) {
    const at = `${where}[${index}]`;
    const level = String(entry.level);
    problems.push(...unknownFields(entry, EVIDENCE_FIELDS[level] ?? ['level'], at));
    if (level === 'issue' || level === 'source') {
      problems.push(...formatProblem(isHttpsUrl(entry.url), `${at}.url`, 'an https URL'));
    }
    if (level === 'issue') {
      problems.push(
        ...formatProblem(ISSUE_STATES.has(String(entry.state)), `${at}.state`, 'open or closed'),
      );
    }
  }
  return problems;
}

function tierProblems(tier: unknown, where: string): string[] {
  if (tier === undefined) return [];
  const value = tier as Json;
  return [
    ...unknownFields(value, TIER_FIELDS, where),
    ...evidenceProblems(value.evidence as Json[], `${where}.evidence`),
  ];
}

function featureProblems(features: Json[]): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const [index, feature] of features.entries()) {
    const at = `features[${index}]`;
    const match = feature.match as Json;
    problems.push(
      ...unknownFields(feature, FEATURE_FIELDS, at),
      ...unknownFields(match, MATCH_FIELDS[String(match.kind)] ?? ['kind'], `${at}.match`),
      ...optionProblems(match.withOption, `${at}.match.withOption`),
      ...evidenceProblems(feature.evidence as Json[], `${at}.evidence`),
    );
    const id = String(feature.id);
    if (ids.has(id)) problems.push(`the feature id ${id} is used twice`);
    ids.add(id);
  }
  return problems;
}

function optionProblems(option: unknown, where: string): string[] {
  if (typeof option !== 'object' || option === null) return [];
  return unknownFields(option as Json, ['argument', 'keys'], where);
}

function declaredProblems(declared: unknown): string[] {
  if (declared === null) return [];
  const value = declared as Json;
  return [
    ...unknownFields(value, DECLARED_FIELDS, 'declared'),
    ...formatProblem(isHttpsUrl(value.url), 'declared.url', 'an https URL'),
    ...formatProblem(
      value.since === null || isVersion(value.since),
      'declared.since',
      'null or an exact version',
    ),
  ];
}

export function libraryProblems(name: string, library: Json): string[] {
  const expected = libraryFileName(String(library.package));
  return [
    ...(name === expected ? [] : [`the file name for ${String(library.package)} is ${expected}`]),
    ...unknownFields(library, LIBRARY_FIELDS, 'the row'),
    ...formatProblem(isHttpsUrl(library.repository), 'repository', 'an https URL'),
    ...verifiedProblems(library.verified as Json, true),
    ...declaredProblems(library.declared),
    ...tierProblems(library.interop, 'interop'),
    ...tierProblems(library.pure, 'pure'),
    ...featureProblems(library.features as Json[]),
  ];
}

export function ruleProblems(rule: Json): string[] {
  const sources = rule.sources as unknown[];
  return [
    ...unknownFields(rule, RULE_FIELDS, 'the rule'),
    ...verifiedProblems(rule.verified as Json, false),
    ...sources.flatMap((source, index) =>
      formatProblem(isHttpsUrl(source), `sources[${index}]`, 'an https URL'),
    ),
  ];
}

function folderProblems(
  dataDirectory: string,
  folder: string,
  check: (name: string, value: Json) => string[],
): string[] {
  const directory = path.join(dataDirectory, folder);
  return readdirSync(directory)
    .filter(name => name.endsWith('.json'))
    .toSorted()
    .flatMap(name => {
      const value = JSON.parse(readFileSync(path.join(directory, name), 'utf8')) as Json;
      return check(name, value).map(problem => `${folder}/${name}: ${problem}`);
    });
}

/**
 * The field names and the forms of the values in each data file. Run it after `loadData`: it
 * expects each field to have the type that the loader checks.
 */
export function shapeProblems(dataDirectory: string): string[] {
  return [
    ...folderProblems(dataDirectory, 'libraries', libraryProblems),
    ...folderProblems(dataDirectory, 'rules', (_name, rule) => ruleProblems(rule)),
  ];
}
