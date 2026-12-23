import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { loadData } from '#data/load.ts';

const dataDirectory = path.join(import.meta.dirname, '../../data');

/** A copy of the data directory, with one file changed. */
function copyWith(file: string, edit: (value: Record<string, unknown>) => void): string {
  const copy = mkdtempSync(path.join(tmpdir(), 'vaporfit-data-'));
  cpSync(dataDirectory, copy, { recursive: true });
  const target = path.join(copy, file);
  const value = JSON.parse(readFileSync(target, 'utf8')) as Record<string, unknown>;
  edit(value);
  writeFileSync(target, JSON.stringify(value));
  return copy;
}

describe('loadData match values', () => {
  it('reads values of a prop match and rejects values on another kind', () => {
    const prop = copyWith('libraries/reka-ui.json', value => {
      const features = value.features as { match: Record<string, unknown> }[];
      for (const feature of features) {
        if (feature.match.kind === 'prop') feature.match.values = ['template'];
      }
    });
    expect(() => loadData(prop)).not.toThrow();
    const wrong = copyWith('libraries/reka-ui.json', value => {
      const features = value.features as { match: Record<string, unknown> }[];
      for (const feature of features) feature.match.values = [1];
    });
    expect(() => loadData(wrong)).toThrow('"features[].match.values"');
    const directive = copyWith('libraries/element-plus.json', value => {
      const features = value.features as { match: Record<string, unknown> }[];
      for (const feature of features) feature.match.values = ['x'];
    });
    expect(() => loadData(directive)).toThrow('"features[].match.values"');
  });
});

describe('loadData match fewerArgumentsThan', () => {
  it('reads fewerArgumentsThan only as a positive integer of an import match', () => {
    const withLimit = (file: string, value: unknown): string =>
      copyWith(file, json => {
        const features = json.features as { match: Record<string, unknown> }[];
        for (const feature of features) feature.match.fewerArgumentsThan = value;
      });
    expect(() => loadData(withLimit('libraries/vue__test-utils.json', 2))).not.toThrow();
    expect(() => loadData(withLimit('libraries/vue__test-utils.json', 0))).toThrow(
      '"features[].match.fewerArgumentsThan"',
    );
    expect(() => loadData(withLimit('libraries/vue__test-utils.json', 1.5))).toThrow(
      '"features[].match.fewerArgumentsThan"',
    );
    expect(() => loadData(withLimit('libraries/reka-ui.json', 2))).toThrow(
      '"features[].match.fewerArgumentsThan"',
    );
  });
});

describe('loadData match default', () => {
  it('reads a default only with components and values', () => {
    const withDefault = (values: unknown, value: unknown): string =>
      copyWith('libraries/reka-ui.json', json => {
        const features = json.features as { match: Record<string, unknown> }[];
        for (const feature of features) {
          if (feature.match.kind !== 'prop' || feature.match.components === undefined) continue;
          if (values !== undefined) feature.match.values = values;
          feature.match.default = value;
        }
      });
    expect(() => loadData(withDefault(['true'], 'true'))).not.toThrow();
    expect(() => loadData(withDefault(undefined, 'true'))).toThrow('"features[].match.default"');
    expect(() => loadData(withDefault(['true'], 1))).toThrow('"features[].match.default"');
    const unnamed = copyWith('libraries/reka-ui.json', json => {
      const features = json.features as { match: Record<string, unknown> }[];
      for (const feature of features) {
        if (feature.match.kind !== 'prop') continue;
        delete feature.match.components;
        feature.match.values = ['true'];
        feature.match.default = 'true';
      }
    });
    expect(() => loadData(unnamed)).toThrow('"features[].match.default"');
  });
});

describe('loadData match withImport', () => {
  it('reads withImport only as a list of names of an import match', () => {
    const withImport = (file: string, value: unknown): string =>
      copyWith(file, json => {
        const features = json.features as { match: Record<string, unknown> }[];
        for (const feature of features) feature.match.withImport = value;
      });
    const file = 'libraries/vue__test-utils.json';
    expect(() => loadData(withImport(file, ['mount']))).not.toThrow();
    expect(() => loadData(withImport(file, []))).toThrow('"features[].match.withImport"');
    expect(() => loadData(withImport(file, 'mount'))).toThrow('"features[].match.withImport"');
    expect(() => loadData(withImport('libraries/reka-ui.json', ['mount']))).toThrow(
      '"features[].match.withImport"',
    );
  });
});

describe('loadData match withOption', () => {
  it('reads withOption only as an argument number and keys of an import match', () => {
    const withOption = (file: string, value: unknown, limit?: number): string =>
      copyWith(file, json => {
        const features = json.features as { match: Record<string, unknown> }[];
        for (const feature of features) {
          feature.match.withOption = value;
          if (limit !== undefined) feature.match.fewerArgumentsThan = limit;
        }
      });
    const file = 'libraries/vue__test-utils.json';
    const option = { argument: 2, keys: ['attachTo'] };
    expect(() => loadData(withOption(file, option))).not.toThrow();
    for (const wrong of [
      { argument: 0, keys: ['attachTo'] },
      { argument: 2, keys: [] },
      { argument: 2 },
      ['attachTo'],
    ]) {
      expect(() => loadData(withOption(file, wrong))).toThrow('"features[].match.withOption"');
    }
    expect(() => loadData(withOption(file, option, 3))).toThrow('"features[].match.withOption"');
    expect(() => loadData(withOption('libraries/reka-ui.json', option))).toThrow(
      '"features[].match.withOption"',
    );
  });
});
