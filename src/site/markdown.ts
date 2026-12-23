import { VaporfitError } from '#errors.ts';

import type { RuleRow } from './table.ts';

const BREAK = '<br>';
const START = '<!-- prettier-ignore-start -->';
const END = '<!-- prettier-ignore-end -->';

function text(value: string): string {
  return value.replaceAll(/[|<>]/gu, String.raw`\$&`);
}

/**
 * A short link text. A GitHub link gives the repository and the last part of the path. A commit
 * gives the first 7 characters of its hash, as the report does.
 */
export function linkText(url: string): string {
  const match = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/.*?([^/]+)$/u.exec(url);
  if (match === null) {
    return url.replace(/^https?:\/\//u, '');
  }
  const [, repository, last = ''] = match;
  return `${repository} ${/^[\da-f]{40}$/u.test(last) ? last.slice(0, 7) : last}`;
}

function link(url: string): string {
  return `[${text(linkText(url))}](${url})`;
}

export function ruleMarkdown(rows: RuleRow[]): string {
  return [
    '| Id | Title | Failure | Tiers | Sources |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(
      row =>
        `| \`${row.id}\` | ${text(row.title)} | ${row.failure} | ${row.tiers.join(', ')} | ${row.sources.map(link).join(BREAK)} |`,
    ),
  ].join('\n');
}

/**
 * Puts content between the two marker comments of a page. The markers also stop the formatter,
 * so a new build does not change the layout of the table.
 */
export function fillBlock(source: string, content: string): string {
  const start = source.indexOf(START);
  const end = source.indexOf(END);
  if (start === -1 || end < start) {
    throw new VaporfitError('The page has no block for the table');
  }
  return `${source.slice(0, start + START.length)}\n\n${content}\n\n${source.slice(end)}`;
}
