import { describe, expect, it } from 'vite-plus/test';

import { fillBlock, ruleMarkdown } from '#site/markdown.ts';

describe('ruleMarkdown', () => {
  it('escapes the characters that end a cell or start an HTML tag', () => {
    const line = ruleMarkdown([
      {
        id: 'vapor/x',
        title: 'A <script> with a | character',
        failure: 'compile',
        tiers: ['interop', 'pure'],
        sources: ['https://nuxt.com/blog/v4-6'],
      },
    ])
      .split('\n')
      .at(-1);

    expect(line).toBe(
      '| `vapor/x` | A \\<script\\> with a \\| character | compile | interop, pure | [nuxt.com/blog/v4-6](https://nuxt.com/blog/v4-6) |',
    );
  });
});

describe('fillBlock', () => {
  const page = 'Intro\n\n<!-- prettier-ignore-start -->\nold\n<!-- prettier-ignore-end -->\n';

  it('replaces the content between the markers and keeps the other text', () => {
    const filled = fillBlock(page, 'new');

    expect(filled).toBe(
      'Intro\n\n<!-- prettier-ignore-start -->\n\nnew\n\n<!-- prettier-ignore-end -->\n',
    );
    expect(fillBlock(filled, 'new')).toBe(filled);
  });

  it('throws when the page has no markers', () => {
    expect(() => fillBlock('Intro\n', 'new')).toThrow('The page has no block for the table');
  });
});
