import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { replaceReadmeVersions, writeInstalledProbe } from '#upkeep/probe-install.ts';

const repoRoot = path.join(import.meta.dirname, '../..');
const folders: string[] = [];

/** A repository copy with one probe, repros/pinia-store. */
function repoWithProbe(): string {
  const root = mkdtempSync(path.join(tmpdir(), 'vaporfit-install-'));
  folders.push(root);
  cpSync(path.join(repoRoot, 'repros/pinia-store'), path.join(root, 'repros/pinia-store'), {
    recursive: true,
    filter: from => !['node_modules', 'dist'].includes(path.basename(from)),
  });
  return root;
}

/** The versions that repros/pinia-store pins in its package.json. */
function pinsOf(root: string): { pinia: string; vue: string } {
  const manifest = readFileSync(path.join(root, 'repros/pinia-store/package.json'), 'utf8');
  return (JSON.parse(manifest) as { dependencies: { pinia: string; vue: string } }).dependencies;
}

afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

describe('the Versions list of a probe README', () => {
  it('changes the line of each pinned package and keeps the other lines', () => {
    const text = '## Versions\n\n- `vue` 3.6.0-rc.20\n- `pinia` 4.1.0\n- `vite` 8.3.7\n';

    const next = replaceReadmeVersions(text, { pinia: '4.2.0', vue: '3.6.0-rc.21' });

    expect(next).toBe('## Versions\n\n- `vue` 3.6.0-rc.21\n- `pinia` 4.2.0\n- `vite` 8.3.7\n');
  });

  it('changes a scoped package and does not change a package with a longer name', () => {
    const text = '- `@vueuse/core` 15.0.0\n- `@vueuse/core-extra` 1.0.0\n';

    const next = replaceReadmeVersions(text, { '@vueuse/core': '15.1.0' });

    expect(next).toBe('- `@vueuse/core` 15.1.0\n- `@vueuse/core-extra` 1.0.0\n');
  });
});

describe('writing a tested probe back', () => {
  it('writes the install files and the README versions, and lists the changed files', () => {
    const root = repoWithProbe();
    const probe = 'repros/pinia-store';
    const pins = pinsOf(root);
    const manifest = readFileSync(path.join(root, probe, 'package.json'), 'utf8');
    const tested = manifest.replace(`"pinia": "${pins.pinia}"`, '"pinia": "99.0.0"');
    expect(tested).not.toBe(manifest);
    const workspace = readFileSync(path.join(root, probe, 'pnpm-workspace.yaml'), 'utf8');

    const changed = writeInstalledProbe(root, probe, {
      pins: { pinia: '99.0.0', vue: pins.vue },
      files: {
        'package.json': tested,
        'pnpm-lock.yaml': 'lockfile\n',
        'pnpm-workspace.yaml': workspace,
      },
    });

    expect(changed).toEqual([
      `${probe}/package.json`,
      `${probe}/pnpm-lock.yaml`,
      `${probe}/README.md`,
    ]);
    expect(readFileSync(path.join(root, probe, 'package.json'), 'utf8')).toBe(tested);
    expect(readFileSync(path.join(root, probe, 'pnpm-lock.yaml'), 'utf8')).toBe('lockfile\n');
    const readme = readFileSync(path.join(root, probe, 'README.md'), 'utf8');
    expect(readme).toContain('- `pinia` 99.0.0\n');
    expect(readme).toContain(`- \`vue\` ${pins.vue}\n`);
  });

  it('changes nothing when the tested files are the files of the repository', () => {
    const root = repoWithProbe();
    const probe = 'repros/pinia-store';
    const files: Record<string, string> = {};
    for (const name of ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml']) {
      files[name] = readFileSync(path.join(root, probe, name), 'utf8');
    }
    writeFileSync(path.join(root, probe, 'extra.txt'), 'x');

    const changed = writeInstalledProbe(root, probe, {
      pins: pinsOf(root),
      files,
    });

    expect(changed).toEqual([]);
  });
});
