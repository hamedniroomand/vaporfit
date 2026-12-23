import { describe, expect, it } from 'vite-plus/test';

import { fillBlock, linkText, ruleMarkdown } from '#site/markdown.ts';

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

describe('linkText', () => {
  it('gives the repository and the last part of a GitHub path', () => {
    expect(linkText('https://github.com/vuejs/core/releases/tag/v3.6.0-rc.1')).toBe(
      'vuejs/core v3.6.0-rc.1',
    );
    expect(linkText('https://nuxt.com/blog/v4-6')).toBe('nuxt.com/blog/v4-6');
  });

  it('shortens the hash of a commit to 7 characters', () => {
    expect(
      linkText('https://github.com/vuejs/core/commit/051b5ad9dd18d42a31d246525a6d69ccbf60a45d'),
    ).toBe('vuejs/core 051b5ad');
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
