import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import type { CompatData } from '#data/types.ts';
import { analyze, getComponent } from '#index.ts';

// `useModel` breaks without its third argument. `useThing` breaks on each import.
const data: CompatData = {
  libraries: [
    {
      declared: null,
      features: [
        {
          evidence: [],
          failure: 'runtime-error',
          fixedIn: null,
          id: 'demo-use/model',
          match: { fewerArgumentsThan: 3, from: 'demo-use', kind: 'import', names: ['useModel'] },
          message: 'useModel throws',
          status: 'broken',
        },
        {
          evidence: [],
          failure: 'silent',
          fixedIn: null,
          id: 'demo-use/thing',
          match: { from: 'demo-use', kind: 'import', names: ['useThing'] },
          message: 'useThing does nothing',
          status: 'broken',
        },
      ],
      interop: { evidence: [], status: 'partial' },
      name: 'Demo use',
      package: 'demo-use',
      repository: 'https://example.com/demo-use',
      schemaVersion: 0,
      verified: { date: '2026-12-01', version: '1.0.0', vue: '3.6.0-rc.20' },
    },
  ],
  rules: [],
};

function findings(
  script: string,
): { rule: string; level: string; message: string; line: number }[] {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-calls-'));
  mkdirSync(path.join(root, 'src'));
  writeFileSync(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'calls', private: true, dependencies: { 'demo-use': '1.0.0' } }),
  );
  writeFileSync(
    path.join(root, 'src/Page.vue'),
    ['<script setup vapor>', script, '</script>', '<template><p>page</p></template>'].join('\n'),
  );
  const report = analyze(root, { data });
  return (getComponent(report, 'src/Page.vue')?.findings ?? []).map(item => ({
    level: item.level,
    line: item.location.line,
    message: item.message,
    rule: item.rule,
  }));
}

function levels(script: string): string[] {
  return findings(script).map(item => `${item.rule} ${item.level}`);
}

describe('an import feature with fewerArgumentsThan', () => {
  it('matches each call with fewer arguments, at the call', () => {
    const script = [
      "import { useModel } from 'demo-use'",
      'const props = defineProps({ modelValue: String })',
      'const emit = defineEmits()',
      'const a = useModel(props)',
      "const b = useModel(props, 'modelValue', emit)",
      "const c = useModel(props, 'modelValue')",
    ].join('\n');
    const found = findings(script);
    expect(found.map(item => `${item.rule} ${item.level} ${String(item.line)}`)).toEqual([
      'demo-use/model error 5',
      'demo-use/model error 7',
    ]);
  });

  it('matches a call through an alias', () => {
    const script = [
      "import { useModel as model } from 'demo-use'",
      'const run = model',
      'run({})',
    ].join('\n');
    expect(levels(script)).toEqual(['demo-use/model error']);
  });

  it('matches as unknown when it cannot count the arguments', () => {
    const spread = findings(
      ["import { useModel } from 'demo-use'", 'useModel(...[1, 2, 3])'].join('\n'),
    );
    expect(spread.map(item => item.level)).toEqual(['unknown']);
    expect(spread[0]?.message).toContain('A spread argument hides the number of arguments');
    const passed = findings(
      ["import { useModel } from 'demo-use'", 'const f = [useModel]'].join('\n'),
    );
    expect(passed.map(item => item.level)).toEqual(['unknown']);
    expect(passed[0]?.message).toContain('The file calls it nowhere that vaporfit can see');
  });

  it('keeps matching each import without the field', () => {
    expect(levels(["import { useThing } from 'demo-use'", 'useThing(1, 2, 3)'].join('\n'))).toEqual(
      ['demo-use/thing error'],
    );
  });
});
