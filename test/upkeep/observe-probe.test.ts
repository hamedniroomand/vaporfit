import type { Page } from 'playwright-core';
import { describe, expect, it } from 'vite-plus/test';

import { countErrors, sameResult } from '#upkeep/observe-probe.ts';

describe('sameResult', () => {
  it('ignores the order of object keys at each level', () => {
    expect(sameResult({ a: 1, b: { c: [1, 2], d: 'x' } }, { b: { d: 'x', c: [1, 2] }, a: 1 })).toBe(
      true,
    );
  });

  it('keeps the order of list items and sees each changed value', () => {
    expect(sameResult({ a: [1, 2] }, { a: [2, 1] })).toBe(false);
    expect(sameResult({ a: '1' }, { a: 1 })).toBe(false);
    expect(sameResult({ a: null }, {})).toBe(false);
  });
});

describe('countErrors', () => {
  it('counts uncaught errors and console errors, but not a missing resource', () => {
    const handlers = new Map<string, (value: unknown) => void>();
    const page = {
      on: (event: string, handler: (value: unknown) => void): void => {
        handlers.set(event, handler);
      },
    };
    const errors = countErrors(page as unknown as Page);
    const message = (type: string, text: string): unknown => ({
      type: (): string => type,
      text: (): string => text,
    });

    handlers.get('pageerror')?.(new Error('thrown'));
    handlers.get('console')?.(message('error', 'Error: Passing props on "template"!'));
    handlers.get('console')?.(message('error', 'Failed to load resource: 404'));
    handlers.get('console')?.(message('warning', 'a warning'));

    expect(errors()).toBe(2);
  });
});
