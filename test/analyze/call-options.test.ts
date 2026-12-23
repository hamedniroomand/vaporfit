import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import type { CompatData, Feature } from '#data/types.ts';
import { analyze, getComponent } from '#index.ts';

function feature(id: string, match: Feature['match']): Feature {
  return {
    evidence: [],
    failure: 'silent',
    fixedIn: null,
    id,
    match,
    message: id,
    status: 'broken',
  };
}

// `useArray` breaks next to `useForm`. `useInput` breaks with the option `sync` or `modelName`.
const data: CompatData = {
  libraries: [
    {
      declared: null,
      features: [
        feature('demo-form/near-form', {
          from: 'demo-form',
          kind: 'import',
          names: ['useArray', 'useValues'],
          withImport: ['useForm'],
        }),
        feature('demo-form/sync', {
          from: 'demo-form',
          kind: 'import',
          names: ['useInput'],
          withOption: { argument: 3, keys: ['sync', 'modelName'] },
        }),
      ],
      interop: { evidence: [], status: 'partial' },
      name: 'Demo form',
      package: 'demo-form',
      repository: 'https://example.com/demo-form',
      schemaVersion: 0,
      verified: { date: '2026-12-01', version: '1.0.0', vue: '3.6.0-rc.20' },
    },
  ],
  rules: [],
};

/** The findings of a Vapor component with this script, as `rule level line`, and their messages. */
function findings(script: string[]): { found: string[]; messages: string[] } {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-options-'));
  mkdirSync(path.join(root, 'src'));
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'options', private: true, dependencies: { 'demo-form': '1.0.0' } }),
  );
  writeFileSync(
    path.join(root, 'src/Page.vue'),
    ['<script setup vapor>', ...script, '</script>', '<template><p>page</p></template>'].join('\n'),
  );
  const report = analyze(root, { data });
  const items = getComponent(report, 'src/Page.vue')?.findings ?? [];
  return {
    found: items.map(item => `${item.rule} ${item.level} ${String(item.location.line)}`),
    messages: items.map(item => item.message),
  };
}

describe('an import feature with withImport', () => {
  it('matches in a file that also imports one of the names, at the import', () => {
    const { found } = findings([
      "import { useForm } from 'demo-form'",
      "import { useArray } from 'demo-form'",
      'useForm()',
      "useArray('tags')",
    ]);
    expect(found).toEqual(['demo-form/near-form error 3']);
  });

  it('counts an import of the name from a subpath of the package', () => {
    const { found } = findings([
      "import { useForm } from 'demo-form/composables'",
      "import { useValues } from 'demo-form'",
    ]);
    expect(found).toEqual(['demo-form/near-form error 3']);
  });

  it('does not match without the name from the package', () => {
    expect(findings(["import { useArray } from 'demo-form'"]).found).toEqual([]);
    const other = ["import { useForm } from 'other-form'", "import { useArray } from 'demo-form'"];
    expect(findings(other).found).toEqual([]);
    const namespace = ["import * as form from 'demo-form'", "import { useArray } from 'demo-form'"];
    expect(findings(namespace).found).toEqual([]);
  });
});

describe('an import feature with withOption', () => {
  it('matches each call with one of the keys at the argument, at the call', () => {
    const { found } = findings([
      "import { useInput } from 'demo-form'",
      'const rules = {}',
      'const sync = true',
      "useInput('a')",
      "useInput('a', rules, {})",
      "useInput('a', rules, { sync: true })",
      "useInput('a', rules, { 'modelName': 'text' })",
      "useInput('a', rules, { sync: false })",
      "useInput('a', rules, { sync })",
      "useInput('a', rules, { 3: true })",
      "useInput('a', { sync: true })",
    ]);
    expect(found).toEqual([
      'demo-form/sync error 7',
      'demo-form/sync error 8',
      'demo-form/sync error 10',
    ]);
  });

  it('matches as unknown when it cannot read the options', () => {
    const { found, messages } = findings([
      "import { useInput } from 'demo-form'",
      'const options = {}',
      'const key = "sync"',
      "useInput('a', undefined, options)",
      "useInput('a', undefined, { ...options })",
      "useInput('a', undefined, { [key]: true })",
      "useInput('a', undefined, { sync: false, ...options })",
    ]);
    expect(found).toEqual([5, 6, 7, 8].map(line => `demo-form/sync unknown ${String(line)}`));
    expect(messages[0]).toContain('The options of the call are not an object literal');
  });

  it('matches as unknown when it cannot read the arguments', () => {
    const spread = findings([
      "import { useInput } from 'demo-form'",
      "const args = ['a', undefined, { sync: true }]",
      'useInput(...args)',
    ]);
    expect(spread.found).toEqual(['demo-form/sync unknown 4']);
    expect(spread.messages[0]).toContain('A spread argument hides the arguments');
    const passed = findings(["import { useInput } from 'demo-form'", 'const run = [useInput]']);
    expect(passed.found).toEqual(['demo-form/sync unknown 2']);
    expect(passed.messages[0]).toContain('The file calls it nowhere that vaporfit can see');
  });
});
