import { featureState } from '#data/status.ts';
import type { FeatureState } from '#data/status.ts';
import type { CallOption, Feature, Match } from '#data/types.ts';

import { code, inline, probeLine } from './library-text.ts';
import type { PageInput } from './library-text.ts';
import { linkText } from './markdown.ts';

const FAILURE_TEXT: Record<Feature['failure'], string> = {
  compile: 'an error at compile time',
  'runtime-error': 'an error at run time',
  silent: 'no error and no warning',
  none: 'no failure',
};

function evidenceLines(feature: Feature, input: PageInput, expects: string): string[] {
  const lines: string[] = [];
  for (const entry of feature.evidence) {
    if (entry.level === 'tested' && entry.probe !== null && entry.probe.length > 0) {
      lines.push(`  - Probe ${probeLine(entry, input, expects)}`);
    } else if (entry.level === 'issue') {
      lines.push(
        `  - Issue [${inline(linkText(entry.url))}](${entry.url}) (${inline(entry.state)} in the data)`,
      );
    } else if (entry.level === 'source') {
      lines.push(`  - Source [${inline(linkText(entry.url))}](${entry.url})`);
    }
  }
  return lines;
}

function matchText(match: Match): string {
  if (match.kind === 'directive')
    return `the directive ${code(`v-${match.name}`)} from ${code(match.from)}`;
  if (match.kind === 'globalProperty') {
    return `the global properties ${match.names.map(name => code(name)).join(', ')}`;
  }
  if (match.kind === 'import') {
    const names = `${match.names.map(name => code(name)).join(', ')} from ${code(match.from)}`;
    const calls = `${argumentsText(match.fewerArgumentsThan)}${optionText(match.withOption)}`;
    return `${names}${calls}${importText(match.withImport)}`;
  }
  const on =
    match.components === undefined
      ? ''
      : ` on ${match.components.map(name => code(name)).join(', ')}`;
  const prop = `the prop ${code(match.name)}${valuesText(match.values)}${on} from ${code(match.from)}`;
  return `${prop}${defaultText(match.name, match.default)}`;
}

/** The calls that an import match looks at. */
function argumentsText(limit: number | undefined): string {
  if (limit === undefined) return '';
  if (limit === 1) return ', in a call with no argument';
  return `, in a call with fewer than ${String(limit)} arguments`;
}

/** The calls that an option match looks at. */
function optionText(option: CallOption | undefined): string {
  if (option === undefined) return '';
  const keys = option.keys.map(key => code(key)).join(' or ');
  return `, in a call with ${keys} in argument ${String(option.argument)}`;
}

/** The files that an import match looks at. */
function importText(names: readonly string[] | undefined): string {
  if (names === undefined) return '';
  return `, in a file that also imports ${names.map(name => code(name)).join(' or ')}`;
}

/** A use that leaves the prop out and gets its default. */
function defaultText(name: string, value: string | undefined): string {
  if (value === undefined) return '';
  return `, or no ${code(name)}, which gives ${code(value)}`;
}

/** The values of a prop match. A bound value is always looked at, with the level unknown. */
function valuesText(values: readonly string[] | undefined): string {
  if (values === undefined) return '';
  if (values.length === 0) return ' with a bound value';
  return ` with the value ${values.map(value => code(value)).join(' or ')} or a bound value`;
}

const EXPECTS: Record<FeatureState, string> = {
  breaks: ' The Vapor result differs from the VDOM result.',
  fixed: ' The Vapor result is the same as the VDOM result.',
  works: ' The Vapor result is the same as the VDOM result.',
  reported: '',
};

function featureBlock(feature: Feature, input: PageInput): string[] {
  const state = featureState(feature, input.library.verified.vue);
  const fixes = [
    feature.fixedIn === null
      ? []
      : [`- Fixed in ${inline(input.library.name)} ${inline(feature.fixedIn)}`],
    feature.fixedInVue === undefined ? [] : [`- Fixed in Vue ${inline(feature.fixedInVue)}`],
  ].flat();
  const evidence = evidenceLines(feature, input, EXPECTS[state]);
  return [
    `### ${code(feature.id)}`,
    '',
    `${inline(feature.message)}.`,
    '',
    `- Failure: ${feature.failure}, ${FAILURE_TEXT[feature.failure]}`,
    `- vaporfit looks for ${matchText(feature.match)}`,
    ...fixes,
    ...(evidence.length === 0 ? ['- Evidence: none'] : ['- Evidence:', ...evidence]),
    '',
  ];
}

const SECTIONS: { state: FeatureState; title: string; intro: string }[] = [
  {
    state: 'breaks',
    title: 'Known broken features',
    intro: 'A probe shows each of these features breaking in a Vapor component.',
  },
  {
    state: 'reported',
    title: 'Reported, not confirmed',
    intro:
      'A report says that each of these features breaks. No probe in the repository confirms it.',
  },
  {
    state: 'fixed',
    title: 'Fixed by a newer Vue',
    intro:
      'Each of these features breaks with a Vue version before its fix. The probes pass with the verified Vue version.',
  },
  {
    state: 'works',
    title: 'Features that work',
    intro: 'A probe shows each of these features working in a Vapor component.',
  },
];

export function featureSections(input: PageInput): string[] {
  const vue = input.library.verified.vue;
  const lines: string[] = [];
  for (const section of SECTIONS) {
    const features = input.library.features.filter(
      feature => featureState(feature, vue) === section.state,
    );
    if (features.length === 0 && section.state !== 'breaks') continue;
    lines.push(`## ${section.title}`, '');
    if (features.length === 0) {
      lines.push(
        `No probe shows a feature of ${inline(input.library.name)} breaking. Parts that no probe tests are not tested.`,
        '',
      );
      continue;
    }
    lines.push(section.intro, '', ...features.flatMap(feature => featureBlock(feature, input)));
  }
  return lines;
}
