import type { Finding, SourceLocation } from '#report/types.ts';
import type { StaticImport } from '#syntax/ast.ts';
import { filled } from '#syntax/filled.ts';

import type { FileContext } from './context.ts';
import { locate } from './context.ts';
import { importHits, propHits } from './features.ts';
import type { FeatureHit } from './features.ts';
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
      for (const place of callPlaces(file, item, hit)) {
        findings.push(...hitFindings(file.project, [place.hit], place.location));
      }
    }
  }
  return findings;
}

/**
 * Where an import feature matches. Without `fewerArgumentsThan`, the import matches. With it, each
 * call with fewer arguments matches. A call with a spread argument, or an import that the file
 * never calls, matches as unsure.
 */
function callPlaces(
  file: FileContext,
  item: StaticImport,
  hit: FeatureHit,
): { hit: FeatureHit; location: SourceLocation }[] {
  const { match } = hit.feature;
  const atImport = locate(file, item.start);
  if (match.kind !== 'import' || match.fewerArgumentsThan === undefined) {
    return [{ hit, location: atImport }];
  }
  const limit = match.fewerArgumentsThan;
  const calls = file.facts.importCalls.filter(
    call => call.imported === item.imported && call.source === item.source,
  );
  if (calls.length === 0) return [{ hit: { ...hit, unsure: 'no-call' }, location: atImport }];
  return calls
    .filter(call => call.args === null || call.args < limit)
    .map(call => ({
      hit: call.args === null ? { ...hit, unsure: 'spread-argument' as const } : hit,
      location: locate(file, call.start),
    }));
}
