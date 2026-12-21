import path from 'node:path';

import { describe, expect, it } from 'vite-plus/test';

import { loadData } from '#data/load.ts';
import { ruleRows } from '#site/table.ts';

const dataDirectory = path.join(import.meta.dirname, '../../data');

describe('ruleRows', () => {
  it('loads every rule file', () => {
    const rows = ruleRows(dataDirectory);
    const { rules } = loadData(dataDirectory);

    expect(rows).toHaveLength(12);
    expect(rows.map(row => row.id)).toEqual(rules.map(rule => rule.id));
    expect(Object.keys(rows[0] ?? {}).sort()).toEqual([
      'failure',
      'id',
      'sources',
      'tiers',
      'title',
    ]);

    for (const row of rows) {
      const rule = rules.find(item => item.id === row.id);
      expect(row.title).toBe(rule?.title);
      expect(row.failure).toBe(rule?.failure);
      expect(row.tiers).toEqual(rule?.tiers);
      expect(row.sources).toEqual(rule?.sources);
    }
  });
});
