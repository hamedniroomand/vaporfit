import { isStale } from '#data/freshness.ts';
import type { ProbeMatrix } from '#data/matrix.ts';
import { librarySlug, probeEvidence } from '#data/status.ts';
import type { Library } from '#data/types.ts';

import { badgeMarkdown } from './badge.ts';
import { interopText, pureText } from './label.ts';
import type { LabelText } from './label.ts';
import { featureSections } from './library-features.ts';
import { code, inline, probeLine, REPOSITORY } from './library-text.ts';
import type { PageInput } from './library-text.ts';
import { linkText } from './markdown.ts';

export type { PageInput } from './library-text.ts';

const SCOPE_TEXT = {
  full: 'the statement covers the library',
  partial: 'the statement covers only some parts',
  'interop-only': 'the statement covers only the interop mode',
} as const;

/** The page title. People search with this question. */
export function pageTitle(library: Library): string {
  return `Is ${library.name} ready for Vue Vapor mode?`;
}

export function pageDescription(library: Library, toolVue: string): string {
  const interop = interopText(library, toolVue).label;
  const pure = pureText(library).label;
  const { version, vue, date } = library.verified;
  return `${library.name} ${version} in Vue Vapor mode: interop ${interop}, pure ${pure}. Checked with Vue ${vue} on ${date}, with the tests and the evidence.`;
}

function frontmatter(input: PageInput): string[] {
  const { library, file, toolVue } = input;
  return [
    '---',
    `title: ${JSON.stringify(pageTitle(library))}`,
    `description: ${JSON.stringify(pageDescription(library, toolVue))}`,
    'navigation:',
    `  title: ${JSON.stringify(library.name)}`,
    `dataFile: ${JSON.stringify(file)}`,
    'pageClass: vf-library',
    '---',
  ];
}

function labelBlock(mode: string, text: LabelText): string[] {
  return [`### ${mode}: ${code(text.label)}`, '', ...text.reasons.map(reason => `- ${reason}`), ''];
}

function statusSection(input: PageInput): string[] {
  const { library, toolVue } = input;
  return [
    '## Status',
    '',
    ...labelBlock('Interop mode', interopText(library, toolVue)),
    ...labelBlock('Pure mode', pureText(library)),
    `Interop mode is an app made with \`createApp()\` that installs \`vaporInteropPlugin\`. Pure mode is an app made with \`createVaporApp()\`, with no VDOM runtime. The labels are for Vue ${inline(toolVue)}. [How the labels work](/libraries/#how-the-labels-work)`,
    '',
  ];
}

function environments(library: Library): string[] {
  const groups = [library.interop.evidence, ...library.features.map(feature => feature.evidence)];
  const places = groups.flatMap(group =>
    group.flatMap(entry => (entry.level === 'tested' ? [entry.environment] : [])),
  );
  return [...new Set(places)];
}

function verifiedSection(input: PageInput): string[] {
  const { library, today } = input;
  const { version, vue, date } = library.verified;
  const stale = isStale(date, today) ? ' (stale: more than 30 days before this build)' : '';
  const places = environments(library);
  return [
    '## Verified versions',
    '',
    `- **${inline(library.name)}:** ${inline(version)} (${code(`${library.package}@${version}`)})`,
    `- **Vue:** ${inline(vue)}`,
    `- **Date:** ${date}${stale}`,
    `- **Test place:** ${places.length === 0 ? 'no test' : places.map(place => inline(place)).join(', ')}`,
    '',
  ];
}

/** The items that a D2 probe tests, the items that do not apply, and the items that break. */
function matrixLines(matrix: ProbeMatrix | undefined): string[] {
  if (matrix === undefined) return [];
  const lines = [`  - Tested: ${matrix.tested.map(item => code(item)).join(', ')}.`];
  for (const [item, reason] of Object.entries(matrix.notApplicable)) {
    lines.push(`  - Does not apply: ${code(item)}. ${inline(reason)}`);
  }
  for (const [item, feature] of Object.entries(matrix.broken)) {
    lines.push(`  - Breaks in a Vapor component: ${code(item)}. See the feature ${code(feature)}.`);
  }
  return lines;
}

function probeLines(probes: ReturnType<typeof probeEvidence>, input: PageInput): string[] {
  const lines: string[] = [];
  for (const entry of probes) {
    lines.push(
      `- ${probeLine(entry, input, '')}`,
      ...matrixLines(input.matrices.get(entry.probe ?? '')),
    );
  }
  return lines;
}

function testsSection(input: PageInput): string[] {
  const probes = probeEvidence(input.library.interop.evidence);
  const lines = ['## Interop tests', ''];
  if (probes.length === 0) {
    return [
      ...lines,
      `No probe tests ${inline(input.library.name)} outside the features above.`,
      '',
    ];
  }
  return [
    ...lines,
    'Each probe builds the same case as a VDOM component and as a Vapor component, and compares the two results in Chrome. These probes pass: the Vapor result is the same as the VDOM result.',
    '',
    ...probeLines(probes, input),
    '',
  ];
}

function statementSection(library: Library): string[] {
  const lines = ['## Maintainer statement', ''];
  if (library.declared === null) {
    return [
      ...lines,
      `The data has no statement from the maintainers of ${inline(library.name)}.`,
      '',
    ];
  }
  const { quote, url, scope, since } = library.declared;
  const first = since === null ? '' : ` First version: ${inline(since)}.`;
  return [
    ...lines,
    `> ${inline(quote)}`,
    '',
    `[${inline(linkText(url))}](${url}). Scope: ${scope}, ${SCOPE_TEXT[scope]}.${first}`,
    '',
    'A statement does not change the labels. Only a probe does.',
    '',
  ];
}

function badgeSection(input: PageInput): string[] {
  const { library, toolVue } = input;
  const slug = librarySlug(library.package);
  const label = interopText(library, toolVue).label;
  return [
    '## Badge',
    '',
    `![vapor interop: ${label}](/badges/${slug}.svg)`,
    '',
    `The badge shows the interop label of this page. It changes when the label changes. To show it in the README of ${inline(library.name)}, add this Markdown. [How the badges work](/badges/)`,
    '',
    '```md',
    badgeMarkdown(slug),
    '```',
    '',
  ];
}

function closingSections(input: PageInput): string[] {
  const notes = input.library.notes;
  const dataUrl = `${REPOSITORY}/blob/main/data/libraries/${input.file}`;
  return [
    // A file can have `"notes": null`.
    ...(typeof notes === 'string' && notes.length > 0 ? ['## Notes', '', inline(notes), ''] : []),
    '## Check your project',
    '',
    'Run `npx vaporfit` in a Vue project. The report names each component that uses a feature from this page.',
    '',
    '## Correct this page',
    '',
    `This page comes from [${code(`data/libraries/${input.file}`)}](${dataUrl}). To correct it, change that file and put the evidence in the same pull request. "Add or correct a library" in [CONTRIBUTING.md](${REPOSITORY}/blob/main/CONTRIBUTING.md#add-or-correct-a-library) has the steps.`,
    '',
  ];
}

/** The Markdown page of one library. Each line comes from the library file and the probes. */
export function libraryPageMarkdown(input: PageInput): string {
  return [
    ...frontmatter(input),
    '',
    '::: v-pre',
    '',
    `# ${inline(pageTitle(input.library))}`,
    '',
    ...statusSection(input),
    ...verifiedSection(input),
    ...featureSections(input),
    ...testsSection(input),
    ...statementSection(input.library),
    ...badgeSection(input),
    ...closingSections(input),
    ':::',
    '',
  ].join('\n');
}
