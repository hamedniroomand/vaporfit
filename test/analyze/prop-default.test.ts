import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import type { CompatData } from '#data/types.ts';
import { analyze, getComponent } from '#index.ts';

// `Item` renders as a template when it has no `as`, and that breaks. An element in `as` works.
const data: CompatData = {
  libraries: [
    {
      declared: null,
      features: [
        {
          evidence: [],
          failure: 'runtime-error',
          fixedIn: null,
          id: 'demo-ui/item',
          match: {
            components: ['Item'],
            default: 'template',
            from: 'demo-ui',
            kind: 'prop',
            name: 'as',
            values: ['template'],
          },
          message: 'Item renders nothing',
          status: 'broken',
        },
      ],
      interop: { evidence: [], status: 'partial' },
      name: 'Demo UI',
      package: 'demo-ui',
      repository: 'https://example.com/demo-ui',
      schemaVersion: 0,
      verified: { date: '2026-12-01', version: '1.0.0', vue: '3.6.0-rc.20' },
    },
  ],
  rules: [],
};

function project(template: string): string {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-default-'));
  mkdirSync(path.join(root, 'src'));
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'default', private: true, dependencies: { 'demo-ui': '1.0.0' } }),
  );
  writeFileSync(
    path.join(root, 'src/Page.vue'),
    [
      '<script setup vapor>',
      "import { Item, Other } from 'demo-ui'",
      "const tag = 'a'",
      "const attrs = { as: 'a' }",
      '</script>',
      `<template>${template}</template>`,
    ].join('\n'),
  );
  return root;
}

function findings(template: string): { rule: string; level: string; message: string }[] {
  const report = analyze(project(template), { data });
  return (getComponent(report, 'src/Page.vue')?.findings ?? []).map(item => ({
    level: item.level,
    message: item.message,
    rule: item.rule,
  }));
}

function levels(template: string): string[] {
  return findings(template).map(item => `${item.rule} ${item.level}`);
}

describe('a prop feature with a default', () => {
  it('matches a component that leaves the prop out', () => {
    expect(levels('<div><Item /></div>')).toEqual(['demo-ui/item error']);
    expect(levels('<div><Item as="template" /></div>')).toEqual(['demo-ui/item error']);
  });

  it('does not match another value or another component', () => {
    expect(levels('<div><Item as="a" /></div>')).toEqual([]);
    expect(levels('<div><Other /></div>')).toEqual([]);
  });

  it('matches as unknown when a bound value or a spread can give the prop', () => {
    expect(levels('<div><Item :as="tag" /></div>')).toEqual(['demo-ui/item unknown']);
    // A spread of an object gives each prop of the data as a hidden prop, once.
    expect(levels('<div><Item v-bind="attrs" /></div>')).toEqual(['demo-ui/item unknown']);
    const forwarded = findings('<div><Item v-bind="$attrs" /></div>');
    expect(forwarded.map(item => item.level)).toEqual(['unknown']);
    expect(forwarded[0]?.message).toContain(
      'The template leaves the prop out, but a spread or a fallthrough attribute can give it.',
    );
  });

  it('matches a root component as unknown, because an attribute can fall through to it', () => {
    expect(levels('<Item />')).toEqual(['demo-ui/item unknown']);
  });
});
