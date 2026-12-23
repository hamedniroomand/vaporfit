// The shared types of the Forecast components.

/** An interop or pure label of a library, as in data/libraries.json. */
export type Verdict = 'ready' | 'partial' | 'blocked' | 'unknown';

/** The moods of Plume. Each verdict has one: clear, partly, storm and fog. */
export type Mood =
  | 'idle'
  | 'perk'
  | 'check'
  | 'storm'
  | 'partly'
  | 'clear'
  | 'fog'
  | 'sleep'
  | 'yawn';

/** One row of data/libraries.json. */
export interface Row {
  slug: string;
  name: string;
  package: string;
  interop: Verdict;
  pure: Verdict;
  version: string;
  vue: string;
  date: string;
  stale: boolean;
  breaks: number;
  probes: number;
  /** Why the interop label is unknown: src/site/label.ts. Null for another label. */
  fog: 'older-vue' | 'reported' | 'untested' | 'shallow' | null;
}

/** The weather of each verdict. The verdict word stays as in the data. */
export const WEATHER: Record<Verdict, string> = {
  ready: 'clear',
  partial: 'partly cloudy',
  blocked: 'storm',
  unknown: 'fog',
};

/** The mood of Plume for each verdict. */
export const MOOD: Record<Verdict, Mood> = {
  ready: 'clear',
  partial: 'partly',
  blocked: 'storm',
  unknown: 'fog',
};

/** The weather of each verdict as a name, for headings and the bubble of Plume. */
export const WEATHER_NAME: Record<Verdict, string> = {
  ready: 'Clear',
  partial: 'Partly cloudy',
  blocked: 'Storm',
  unknown: 'Fog',
};

/** The colors of the four kinds of weather on the evening world. */
export const WEATHER_COLOR: Record<Verdict, string> = {
  ready: '#7fe3b4',
  partial: '#ffd27a',
  blocked: '#ff7d8e',
  unknown: '#c3bcdf',
};
