/** The version of the data format. Version 0 is unstable and can change in each release. */
export const SCHEMA_VERSION = 0;

export type Tier = 'interop' | 'pure';
export type Failure = 'compile' | 'runtime-error' | 'silent' | 'none';
export type Status = 'works' | 'partial' | 'broken' | 'unknown';
export type Depth = 'D0' | 'D1' | 'D2' | 'D3';
export type DeclaredScope = 'full' | 'partial' | 'interop-only';

export interface Verified {
  vue: string;
  date: string;
  version?: string;
}

export interface Rule {
  schemaVersion: 0;
  id: string;
  title: string;
  tiers: Tier[];
  failure: Failure;
  detection: 'static' | 'data' | 'none';
  fix: string | null;
  verified: Verified;
  sources: string[];
}

export type Evidence =
  | { level: 'declared' }
  | {
      level: 'tested';
      depth: Depth;
      environment: string;
      probe: string | null;
      /** What the test did. Pages show it next to the probe. */
      what: string;
    }
  | { level: 'issue'; url: string; state: string }
  | { level: 'source'; url: string };

export type Match =
  | { kind: 'directive'; name: string; export: string | null; from: string }
  | { kind: 'globalProperty'; names: string[] }
  | {
      kind: 'prop';
      name: string;
      from: string;
      components?: string[];
      /**
       * The static values that the feature matches, for example `['template']`. A bound prop
       * matches with the level `unknown`, because the tool cannot read its value. Without
       * `values`, each use of the prop matches.
       */
      values?: string[];
      /**
       * The value that a component of `components` gets when it leaves the prop out. When it is in
       * `values`, a use of the component without the prop matches too.
       */
      default?: string;
    }
  | {
      kind: 'import';
      names: string[];
      from: string;
      /**
       * Only a call with fewer arguments matches, for example `3` for `useVModel(props, key)`
       * without `emit`. Without it, each import matches.
       */
      fewerArgumentsThan?: number;
      /**
       * The match counts only in a file that also imports one of these names from `from`, for
       * example `useForm` for a composable that breaks next to it.
       */
      withImport?: string[];
      /**
       * Only a call with one of `keys` in an object literal at argument `argument` matches, for
       * example `{ argument: 3, keys: ['syncVModel'] }`. A key with the value `false` does not count.
       */
      withOption?: CallOption;
    };

/** An option of a call: the number of the argument, from 1, and the keys that turn it on. */
export interface CallOption {
  argument: number;
  keys: string[];
}

export type ImportMatch = Extract<Match, { kind: 'import' }>;

export interface Feature {
  id: string;
  match: Match;
  status: Status;
  failure: Failure;
  message: string;
  evidence: Evidence[];
  fixedIn: string | null;
  /**
   * Optional. The first Vue version that fixes the feature. A project with this Vue version
   * or a later one gets no finding. A project with an unknown Vue version keeps the finding.
   */
  fixedInVue?: string;
}

export interface Library {
  schemaVersion: 0;
  package: string;
  /** The name of the library in its own README, for example `Reka UI`. Pages and badges use it. */
  name: string;
  repository: string;
  verified: Verified & { version: string };
  declared: {
    scope: DeclaredScope;
    since: string | null;
    url: string;
    quote: string;
  } | null;
  interop: { status: Status; evidence: Evidence[] };
  /** Optional. Same fields as `interop`. Absent on the checked library files. */
  pure?: { status: Status; evidence: Evidence[] };
  features: Feature[];
  notes?: string;
}

export interface CompatData {
  rules: Rule[];
  libraries: Library[];
}
