import type { ImportMatch } from '#data/types.ts';
import type { Finding, SourceLocation } from '#report/types.ts';
import type { StaticImport } from '#syntax/ast.ts';
import type { ImportCall } from '#syntax/calls.ts';
import { filled } from '#syntax/filled.ts';

import type { FileContext } from './context.ts';
import { locate } from './context.ts';
import { importHits, propHits, sourceMatches } from './features.ts';
import type { FeatureHit, Unsure } from './features.ts';
import { hitFindings } from './findings.ts';

export function propFindings(file: FileContext): Finding[] {
  const findings: Finding[] = [];
  for (const component of file.template.components) {
    const { resolved } = component;
    if (resolved.kind !== 'import' || !filled(resolved.source)) continue;
    for (const prop of component.props) {
      const use = {
        component: component.imported,
        prop: prop.name,
        source: resolved.source,
        value: prop.expression === null ? (prop.value ?? '') : null,
      };
      findings.push(...hitFindings(file.project, propHits(file.project, use), prop.location));
    }
  }
  return findings;
}

export function importFindings(file: FileContext): Finding[] {
  const { data } = file.project;
  const findings: Finding[] = [];
  for (const item of file.facts.imports) {
    if (item.kind === 'namespace') continue;
    for (const hit of importHits(data, item.source, item.imported)) {
      if (!importedWith(file, hit)) continue;
      for (const place of callPlaces(file, item, hit)) {
        findings.push(...hitFindings(file.project, [place.hit], place.location));
      }
    }
  }
  return findings;
}

/** With `withImport`, the file must also import one of the names from the package. */
function importedWith(file: FileContext, hit: FeatureHit): boolean {
  const { match } = hit.feature;
  if (match.kind !== 'import' || match.withImport === undefined) return true;
  const names = match.withImport;
  return file.facts.imports.some(
    item =>
      item.kind !== 'namespace' &&
      sourceMatches(item.source, match.from) &&
      names.includes(item.imported),
  );
}

/**
 * Where an import feature matches. Without `fewerArgumentsThan` and `withOption`, the import
 * matches. With one of them, each call that it accepts matches. A call with a spread argument, and
 * an import that the file never calls, match as unsure.
 */
function callPlaces(
  file: FileContext,
  item: StaticImport,
  hit: FeatureHit,
): { hit: FeatureHit; location: SourceLocation }[] {
  const { match } = hit.feature;
  const atImport = locate(file, item.start);
  if (
    match.kind !== 'import' ||
    (match.fewerArgumentsThan === undefined && match.withOption === undefined)
  ) {
    return [{ hit, location: atImport }];
  }
  const calls = file.facts.importCalls.filter(
    call => call.imported === item.imported && call.source === item.source,
  );
  if (calls.length === 0) return [{ hit: { ...hit, unsure: 'no-call' }, location: atImport }];
  return calls.flatMap(call => {
    const verdict = callVerdict(match, call);
    if (verdict === 'no') return [];
    const placed = verdict === 'yes' ? hit : { ...hit, unsure: verdict };
    return [{ hit: placed, location: locate(file, call.start) }];
  });
}

/** Whether one call matches, or why the tool cannot tell. */
function callVerdict(match: ImportMatch, call: ImportCall): 'yes' | 'no' | Unsure {
  if (call.args === null) return 'spread-argument';
  if (match.fewerArgumentsThan !== undefined) {
    return call.args < match.fewerArgumentsThan ? 'yes' : 'no';
  }
  const option = match.withOption;
  if (option === undefined || call.args < option.argument) return 'no';
  const object = call.objects[option.argument - 1] ?? null;
  if (object === null) return 'options';
  if (object.keys.some(key => option.keys.includes(key))) return 'yes';
  return object.open ? 'options' : 'no';
}
