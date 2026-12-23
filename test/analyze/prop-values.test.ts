import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import type { CompatData, Feature } from '#data/types.ts';
import { analyze, getComponent } from '#index.ts';

function feature(id: string, values: string[]): Feature {
  return {
    evidence: [],
    failure: 'silent',
    fixedIn: null,
    id,
    match: { from: 'demo-ui', kind: 'prop', name: 'as', values },
    message: `${id} message`,
    status: 'broken',
  };
}

const data: CompatData = {
  libraries: [
    {
      declared: null,
      features: [feature('demo-ui/as-template', ['template']), feature('demo-ui/as-bound', [])],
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

/** A project with one component file and a local wrapper that passes `as` on to the library. */
function project(template: string): string {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-values-'));
  mkdirSync(path.join(root, 'src'));
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'values', private: true, dependencies: { 'demo-ui': '1.0.0' } }),
  );
  writeFileSync(
    path.join(root, 'src/Wrapper.vue'),
    [
      '<script setup vapor>',
      "import { Button } from 'demo-ui'",
      'defineProps({ as: String })',
      '</script>',
      '<template><Button :as="as" /></template>',
    ].join('\n'),
  );
  writeFileSync(
    path.join(root, 'src/Page.vue'),
    [
      '<script setup vapor>',
      "import { Button } from 'demo-ui'",
      "import Wrapper from './Wrapper.vue'",
      "const tag = 'div'",
      '</script>',
      `<template>${template}</template>`,
    ].join('\n'),
  );
  return root;
}

function findings(template: string): string[] {
  const report = analyze(project(template), { data });
  return (getComponent(report, 'src/Page.vue')?.findings ?? []).map(
    item => `${item.rule} ${item.level}`,
  );
}

describe('a prop feature with values', () => {
  it('matches a static value of the list and no other static value', () => {
    expect(findings('<Button as="template" />')).toEqual(['demo-ui/as-template error']);
    expect(findings('<Button as="div" />')).toEqual([]);
    expect(findings('<Button />')).toEqual([]);
  });

  it('matches a bound value as unknown, because the tool cannot read it', () => {
    expect(findings('<Button :as="tag" />').toSorted()).toEqual([
      'demo-ui/as-bound unknown',
      'demo-ui/as-template unknown',
    ]);
    const report = analyze(project('<Button :as="tag" />'), { data });
    const finding = getComponent(report, 'src/Page.vue')?.findings[0];
    expect(finding?.message).toContain(
      'The value of the prop is bound, so vaporfit cannot read it.',
    );
  });

  it('reads the value that a wrapper passes on', () => {
    // The bound `:as` inside the wrapper is unknown on its own. Pure mode lifts it to the page.
    const errors = (template: string): string[] =>
      findings(template).filter(item => item.endsWith(' error'));
    const interop = (template: string): string | undefined =>
      getComponent(analyze(project(template), { data }), 'src/Page.vue')?.interop;
    expect(errors('<Wrapper as="template" />')).toEqual(['demo-ui/as-template error']);
    expect(interop('<Wrapper as="template" />')).toBe('blocked');
    expect(errors('<Wrapper as="div" />')).toEqual([]);
    expect(interop('<Wrapper as="div" />')).toBe('ready');
  });
});
