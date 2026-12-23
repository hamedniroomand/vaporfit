import type { VueCompiler } from '#compiler/vue-compiler.ts';
import type { CompatData, Failure, Feature, Library } from '#data/types.ts';
import { packageNameOf } from '#project/manifest.ts';
import type { Project } from '#project/project.ts';
import type { Level, PackageCause } from '#report/types.ts';
import { compareVersions } from '#semver.ts';

import {
  boundNote,
  noCallNote,
  optionsNote,
  spreadArgumentNote,
  spreadNote,
  versionNote,
  vueFixNote,
} from './messages.ts';

export interface FeatureHit {
  feature: Feature;
  library: Library;
  /**
   * Why the use can match, but the tool cannot be sure: a bound prop, a prop that a spread or a
   * fallthrough attribute can give, a call with a spread argument, an import with no call, or
   * options that the tool cannot read.
   */
  unsure?: Unsure;
}

export type Unsure = 'bound' | 'open' | 'spread-argument' | 'no-call' | 'options';

export interface FeatureDecision {
  rule: string;
  level: Level;
  failure: Failure;
  message: string;
  evidence: Feature['evidence'];
  package: PackageCause;
  chain: string[];
}

type NameCase = Pick<VueCompiler, 'camelize' | 'capitalize'>;

export interface PropUse {
  source: string;
  component: string;
  prop: string;
  /**
   * The static value of the prop, `''` for a prop with no value, or `null` when the tool cannot
   * read it: a bound prop or a prop in a spread. Absent means that the value does not count.
   */
  value?: string | null;
}

/** How a use matches the values of a prop feature: not, surely, or with a value it cannot read. */
function valueMatch(feature: Feature, use: PropUse): 'no' | 'yes' | 'unsure' {
  if (feature.match.kind !== 'prop' || feature.match.values === undefined) return 'yes';
  if (use.value === undefined || use.value === null) return 'unsure';
  return feature.match.values.includes(use.value) ? 'yes' : 'no';
}

export function libraryForSource(data: CompatData, source: string): Library | undefined {
  const packageName = packageNameOf(source);
  return data.libraries.find(library => library.package === packageName);
}

/** The script name of a directive: `v-my-directive` gives `vMyDirective`. */
export function directiveBinding(name: string, names: NameCase): string {
  return `v${names.capitalize(names.camelize(name))}`;
}

export function sameProp(left: string, right: string, names: NameCase): boolean {
  return names.camelize(left) === names.camelize(right);
}

export function sameComponent(left: string, right: string, names: NameCase): boolean {
  const pascal = (value: string): string => names.capitalize(names.camelize(value));
  return left === right || pascal(left) === right || pascal(left) === pascal(right);
}

export function importedDirectiveHits(
  data: CompatData,
  source: string,
  imported: string,
): FeatureHit[] {
  const library = libraryForSource(data, source);
  if (!library) return [];
  return library.features
    .filter(feature => {
      if (feature.match.kind !== 'directive') return false;
      if (!sourceMatches(source, feature.match.from)) return false;
      return feature.match.export === imported;
    })
    .map(feature => ({ feature, library }));
}

export function globalDirectiveHits(
  data: CompatData,
  installed: ReadonlySet<string>,
  directiveName: string,
): FeatureHit[] {
  const hits: FeatureHit[] = [];
  for (const library of data.libraries) {
    if (!installed.has(library.package)) continue;
    for (const feature of library.features) {
      if (feature.match.kind === 'directive' && feature.match.name === directiveName) {
        hits.push({ feature, library });
      }
    }
  }
  return hits;
}

/** Features of the data that match one prop. A feature for named components wins. */
export function propHits(project: Project, use: PropUse): FeatureHit[] {
  const { compiler } = project;
  const { component, prop, source } = use;
  const library = libraryForSource(project.data, source);
  if (!library) return [];
  const matches = library.features.filter(feature => {
    if (feature.match.kind !== 'prop') return false;
    if (!sourceMatches(source, feature.match.from) && feature.match.from !== library.package)
      return false;
    if (!sameProp(prop, feature.match.name, compiler)) return false;
    if (feature.match.components === undefined) return true;
    return feature.match.components.some(name => sameComponent(component, name, compiler));
  });
  const specific = matches.filter(
    feature => feature.match.kind === 'prop' && feature.match.components !== undefined,
  );
  const chosen = specific.length > 0 ? specific : matches;
  const hits: FeatureHit[] = [];
  for (const feature of chosen) {
    const match = valueMatch(feature, use);
    if (match === 'yes') hits.push({ feature, library });
    if (match === 'unsure') hits.push({ feature, library, unsure: 'bound' });
  }
  return hits;
}

/** A use of a library component, with the names of the props that the template gives it. */
export interface ComponentUse {
  source: string;
  component: string;
  props: string[];
  /** True when a spread, or attributes that fall through to a root component, can give any prop. */
  open: boolean;
}

/** True when the feature names a default that matches, for this component, and it has no prop. */
function missingMatch(project: Project, feature: Feature, use: ComponentUse): boolean {
  const { compiler } = project;
  const { match } = feature;
  if (match.kind !== 'prop' || match.default === undefined) return false;
  if (match.values?.includes(match.default) !== true) return false;
  if (!(match.components ?? []).some(name => sameComponent(use.component, name, compiler)))
    return false;
  return !use.props.some(prop => sameProp(prop, match.name, compiler));
}

/**
 * The prop features that a component matches because it leaves the prop out. When the use is open,
 * a spread or a fallthrough attribute can give the prop, so the hit is unsure.
 */
export function missingPropHits(project: Project, use: ComponentUse): FeatureHit[] {
  const library = libraryForSource(project.data, use.source);
  if (!library) return [];
  return library.features
    .filter(feature => {
      if (feature.match.kind !== 'prop') return false;
      if (!sourceMatches(use.source, feature.match.from) && feature.match.from !== library.package)
        return false;
      return missingMatch(project, feature, use);
    })
    .map(feature =>
      use.open ? { feature, library, unsure: 'open' as const } : { feature, library },
    );
}

export function propNames(data: CompatData): string[] {
  const names = new Set<string>();
  for (const library of data.libraries) {
    for (const feature of library.features) {
      if (feature.match.kind === 'prop') names.add(feature.match.name);
    }
  }
  return [...names];
}

export function importHits(data: CompatData, source: string, imported: string): FeatureHit[] {
  const library = libraryForSource(data, source);
  if (!library) return [];
  return library.features
    .filter(feature => {
      if (feature.match.kind !== 'import') return false;
      if (!sourceMatches(source, feature.match.from)) return false;
      return feature.match.names.includes(imported);
    })
    .map(feature => ({ feature, library }));
}

export function globalPropertyHits(
  data: CompatData,
  installed: ReadonlySet<string>,
  name: string,
): FeatureHit[] {
  const hits: FeatureHit[] = [];
  for (const library of data.libraries) {
    if (!installed.has(library.package)) continue;
    for (const feature of library.features) {
      if (feature.match.kind === 'globalProperty' && feature.match.names.includes(name)) {
        hits.push({ feature, library });
      }
    }
  }
  return hits;
}

/** The installed versions that decide a feature finding. Null means that the tool cannot read it. */
export interface InstalledVersions {
  library: string | null;
  vue: string | null;
}

/** Data messages have no final period. A note after the message needs one. */
function withNotes(message: string, notes: string): string {
  if (notes === '') return message;
  return /[.!?]$/u.test(message) ? `${message}${notes}` : `${message}.${notes}`;
}

const UNSURE_NOTES: Record<Unsure, () => string> = {
  bound: boundNote,
  'no-call': noCallNote,
  open: spreadNote,
  options: optionsNote,
  'spread-argument': spreadArgumentNote,
};

/** Why the tool cannot be sure, for an unsure hit. */
function unsureNote(hit: FeatureHit): string {
  return hit.unsure === undefined ? '' : UNSURE_NOTES[hit.unsure]();
}

/** True when the Vue of the project is readable and has the fix of the feature. */
function hasVueFix(feature: Feature, vue: string | null): boolean {
  if (feature.fixedInVue === undefined || vue === null) return false;
  const order = compareVersions(vue, feature.fixedInVue);
  return order !== null && order >= 0;
}

/**
 * A `works` fact gives no finding only when the installed version is readable and not newer.
 * A feature with `fixedInVue` gives no finding when the Vue of the project has the fix.
 */
export function decideFeature(
  hit: FeatureHit,
  installed: InstalledVersions,
  file: string,
): FeatureDecision | null {
  const { feature, library } = hit;
  const version = installed.library;
  if (hasVueFix(feature, installed.vue)) return null;
  const compared = version === null ? null : compareVersions(version, library.verified.version);
  const newer = compared === 1;
  if (feature.status === 'works' && compared !== null && !newer) return null;
  const level: Level =
    feature.status === 'broken' && hit.unsure === undefined ? 'error' : 'unknown';
  const fix = feature.fixedInVue === undefined ? '' : vueFixNote(feature.fixedInVue);
  const upgrade = newer && version !== null ? versionNote(library.verified.version, version) : '';
  const note = `${unsureNote(hit)}${upgrade}`;
  return {
    chain: [file, library.package],
    evidence: feature.evidence,
    failure: feature.failure,
    level,
    message: withNotes(feature.message, `${fix}${note}`),
    package: { name: library.package, verified: library.verified.version, version },
    rule: feature.id,
  };
}

export function sourceMatches(importSource: string, featureFrom: string): boolean {
  return importSource === featureFrom || importSource.startsWith(`${featureFrom}/`);
}
