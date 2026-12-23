import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { get } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { Browser, Page } from 'playwright-core';
import { describe, expect, it } from 'vite-plus/test';

import { countErrors, observeProbe, sameResult } from '#upkeep/observe-probe.ts';
import type { ProbeRun } from '#upkeep/weekly-plan.ts';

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

/** The status of a GET request. */
async function status(url: string): Promise<number> {
  const code = await new Promise<number>((resolve, reject) => {
    get(url, response => {
      response.resume();
      resolve(response.statusCode ?? 0);
    }).on('error', reject);
  });
  return code;
}

interface FakePage {
  statuses: number[];
  timeout: number;
  closed: boolean;
  on: (event: string, handler: (value: unknown) => void) => void;
  fire: (event: string, value: unknown) => void;
  setDefaultTimeout: (ms: number) => void;
  goto: (url: string) => Promise<void>;
  waitForTimeout: () => Promise<void>;
  close: () => Promise<void>;
}

/** A page that requests each URL it opens, so the tests reach the server of observeProbe. */
function fakePage(): FakePage {
  const handlers = new Map<string, (value: unknown) => void>();
  const page: FakePage = {
    statuses: [],
    timeout: 0,
    closed: false,
    on: (event, handler) => {
      handlers.set(event, handler);
    },
    fire: (event, value) => {
      handlers.get(event)?.(value);
    },
    setDefaultTimeout: ms => {
      page.timeout = ms;
    },
    goto: async url => {
      const targets = ['index.html', 'missing.js', '..%2fsecret'].map(name =>
        url.replace('index.html', name),
      );
      const codes = await Promise.all(
        targets.map(async target => {
          const code = await status(target);
          return code;
        }),
      );
      page.statuses.push(...codes);
    },
    waitForTimeout: async () => {
      await Promise.resolve();
    },
    close: async () => {
      await Promise.resolve();
      page.closed = true;
    },
  };
  return page;
}

function browserWith(page: FakePage): Browser {
  const newPage = async (): Promise<FakePage> => {
    await Promise.resolve();
    return page;
  };
  return { newPage } as unknown as Browser;
}

/** A built probe: a dist folder with index.html, and a probe.mjs with this source. */
function builtProbe(source: string): { dist: string; probe: string } {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-observe-'));
  mkdirSync(path.join(root, 'dist'));
  writeFileSync(path.join(root, 'dist/index.html'), '<div id="app"></div>');
  writeFileSync(path.join(root, 'probe.mjs'), source);
  return { dist: path.join(root, 'dist'), probe: path.join(root, 'probe.mjs') };
}

async function observe(source: string, page = fakePage()): Promise<ProbeRun> {
  const { dist, probe } = builtProbe(source);
  const run = await observeProbe(browserWith(page), dist, probe);
  return run;
}

describe('observeProbe', () => {
  it('serves the build, compares the two sides and closes the page', async () => {
    const page = fakePage();
    const works = await observe(
      'export const expected = "works"\nexport async function check() { return 1 }',
      page,
    );
    expect(works).toEqual({ expected: 'works', observed: 'works' });
    expect(page.statuses).toEqual([200, 404, 404]);
    expect(page.timeout).toBe(8000);
    expect(page.closed).toBe(true);
    const breaks = await observe(
      'export const expected = "breaks"\nexport async function check(page, side) { return side }',
    );
    expect(breaks).toEqual({ expected: 'breaks', observed: 'breaks' });
  });

  it('gives error for a probe that it cannot run', async () => {
    const failed = { expected: 'breaks', observed: 'error' };
    expect(await observe('export const expected = "maybe"')).toEqual(failed);
    expect(await observe('export const expected = "works"')).toEqual({
      expected: 'works',
      observed: 'error',
    });
    const throws = 'export const expected = "works"\nexport async function check() { throw 1 }';
    expect(await observe(throws)).toEqual(failed);
    const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-observe-'));
    expect(await observeProbe(browserWith(fakePage()), root, 'probe.mjs')).toEqual(failed);
  });
});

describe('observeProbe with a D2 probe', () => {
  const d2 = (extra: string): string =>
    [
      'export const expected = "works"',
      'export const groups = ["composables"]',
      'export const baseline = { state: 1 }',
      extra,
    ].join('\n');

  it('gives error when the VDOM result is not the baseline', async () => {
    const run = await observe(d2('export async function check() { return { state: 2 } }'));
    expect(run).toEqual({ expected: 'works', observed: 'error' });
  });

  it('gives error when the page logs an error, and only for a D2 probe', async () => {
    const check = [
      'export async function check(page) {',
      '  page.fire("pageerror", new Error("thrown"))',
      '  return { state: 1 }',
      '}',
    ].join('\n');
    expect(await observe(d2(check))).toEqual({ expected: 'works', observed: 'error' });
    expect(await observe(`export const expected = "works"\n${check}`)).toEqual({
      expected: 'works',
      observed: 'works',
    });
  });
});
