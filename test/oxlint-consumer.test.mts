import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { resolveBin } from '../src/cli/run-tool.mjs';
import { oxlintConfig } from './consumer-usage.mjs';

test('各 repo の書き方で、正本の除外と repo だけの除外の両方が oxlint に効く', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'dev-config-test-'));
  writeFileSync(
    join(cwd, 'oxlint.config.mts'),
    `export default ${JSON.stringify({ ...oxlintConfig, options: { typeAware: false } })};\n`
  );
  for (const dir of ['build', 'python', 'src']) {
    mkdirSync(join(cwd, dir));
    writeFileSync(join(cwd, dir, 'a.js'), 'debugger;\n');
  }

  const { stdout } = spawnSync(resolveBin('oxlint'), ['--format', 'unix'], {
    cwd,
    encoding: 'utf8'
  });

  expect(stdout).toContain('src/a.js');
  expect(stdout).not.toContain('build/a.js');
  expect(stdout).not.toContain('python/a.js');
});
