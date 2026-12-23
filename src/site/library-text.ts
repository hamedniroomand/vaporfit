import type { ProbeMatrix } from '#data/matrix.ts';
import type { Evidence, Library } from '#data/types.ts';

export const REPOSITORY = 'https://github.com/hamedniroomand/vaporfit';

export interface PageInput {
  library: Library;
  /** The file name in `data/libraries`, for example `reka-ui.json`. */
  file: string;
  today: string;
  toolVue: string;
  /** The probe folders that have a report in `docs/4.upstream`, for example `reka-ui-as-child`. */
  upstream: ReadonlySet<string>;
  /** The D2 matrix of each probe that has one, by folder, for example `repros/pinia-matrix`. */
  matrices: ReadonlyMap<string, ProbeMatrix>;
}

/** Escapes the characters that Markdown or a Vue template would read. */
export function inline(value: string): string {
  return value.replaceAll(/\s+/gu, ' ').replaceAll(/[\\`*_[\]<>|~{}]/gu, String.raw`\$&`);
}

export function code(value: string): string {
  return `\`${value.replaceAll('`', '')}\``;
}

/** A probe, the case it tests, the result it expects, and its upstream report when there is one. */
export function probeLine(
  entry: Extract<Evidence, { level: 'tested' }>,
  input: PageInput,
  expects: string,
): string {
  const probe = entry.probe ?? '';
  const name = probe.replace(/^repros\//u, '');
  const report = input.upstream.has(name) ? ` [Upstream report](/upstream/${name})` : '';
  const place = `${entry.depth}, ${inline(entry.environment)}`;
  return `[${code(probe)}](${REPOSITORY}/tree/main/${probe}) (${place}): ${inline(entry.what)}.${expects}${report}`;
}
