import { loadData } from '#data/load.ts';
import type { Failure, Tier } from '#data/types.ts';

export interface RuleRow {
  id: string;
  title: string;
  failure: Failure;
  tiers: Tier[];
  sources: string[];
}

export function ruleRows(dataDirectory: string): RuleRow[] {
  return loadData(dataDirectory).rules.map(rule => ({
    id: rule.id,
    title: rule.title,
    failure: rule.failure,
    tiers: [...rule.tiers],
    sources: [...rule.sources],
  }));
}
