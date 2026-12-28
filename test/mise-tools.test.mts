import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, test, vi } from 'vitest';
import { check, isTarget, toolsOf } from '../src/cli/mise-tools.mjs';
import { runTool } from '../src/cli/run-tool.mjs';

const workflow = '.github/workflows/a.yml';

const messages = (path: string, content: string, tools: string[] = []) =>
  check(path, content, new Set(tools)).map(({ line, message }) => `${line}: ${message}`);

const job = (...steps: string[]) =>
  ['jobs:', '  build:', '    steps:', ...steps.map((step) => `      ${step}`)].join('\n');

const miseAction = '- uses: jdx/mise-action@0000 # v5';

describe('mise を通さない入れ方', () => {
  test.each([
    'pnpm dlx eas-cli@latest build',
    'echo x | npx ccusage',
    'npm install -g vercel',
    'yarn dlx foo',
    'bunx foo',
    'uvx ruff',
    'uv tool install ruff',
    'pip install librosa',
    'pip3 install librosa',
    'gem install foo',
    'cargo install foo',
    'go install example.com/foo@latest',
    'HOMEBREW_X=1 brew install gh',
    'sudo apt-get -y install jq',
    'corepack enable',
    'curl -fsSL https://example.com/install.sh | bash'
  ])('%s を見つける', (command) => {
    expect(messages('a.sh', command)).toHaveLength(1);
  });

  test.each([
    'pnpm install --frozen-lockfile',
    'pnpm exec oxlint',
    'uv sync --locked',
    'uv run --locked ruff check',
    'npm view expo time',
    'mise install node',
    'mise exec "npm:expo-doctor@1.0.0" -- expo-doctor',
    'curl -fsS "$URL" | jq .',
    '# npx を使わないのは、版を固定できないため'
  ])('%s は見逃す', (command) => {
    expect(messages('a.sh', command)).toEqual([]);
  });

  test('package.json の scripts と mise.toml のタスクも見る', () => {
    expect(messages('package.json', '{ "scripts": { "a": "npx foo" } }')).toHaveLength(1);
    expect(messages('mise.toml', '[tasks.a]\nrun = "pnpm dlx foo"')).toHaveLength(1);
  });

  test.each(['actions/setup-node', 'ruby/setup-ruby', 'pnpm/action-setup'])(
    'ワークフローの %s を見つける',
    (action) => {
      expect(messages(workflow, job(`- uses: ${action}@0000 # v1`))).toEqual([
        `4: ${action} を使わず、mise で入れる`
      ]);
    }
  );

  test('docker の builder を入れる action は見逃す', () => {
    expect(messages(workflow, job('- uses: docker/setup-buildx-action@0000 # v1'))).toEqual([]);
  });
});

describe('ワークフローで動かすコマンド', () => {
  test('mise-action があり、mise.toml にもあれば通す', () => {
    const content = job(miseAction, '- run: gh pr list', '- run: |', '    x=$(jq -r .a b.json)');
    expect(messages(workflow, content, ['gh', 'jq'])).toEqual([]);
  });

  test('mise-action の無い job では、mise.toml にあっても runner のものになるので知らせる', () => {
    expect(messages(workflow, job('- run: gh pr list'), ['gh'])).toEqual([
      '4: gh が mise のものにならない。job に jdx/mise-action の step を足す'
    ]);
  });

  test('mise-action の有無は job ごとに見る', () => {
    const content = `${job(miseAction, '- run: gh pr list')}\n  second:\n    steps:\n      - run: gh pr list`;
    expect(messages(workflow, content, ['gh'])).toEqual([
      expect.stringMatching(/^8: gh が mise のものにならない/)
    ]);
  });

  test('mise.toml に無ければ、足すツールの名前を知らせる', () => {
    expect(messages(workflow, job(miseAction, '- run: python3 -I a.py'))).toEqual([
      '5: python3 が mise.toml に無い。[tools] に python を足す'
    ]);
  });

  test('同じ job で mise install した版があれば、mise.toml に無くても通す', () => {
    const content = job(
      miseAction,
      '- run: mise install "ruby@$RUBY_VERSION"',
      '- run: gem build a.gemspec'
    );
    expect(messages(workflow, content)).toEqual([]);
  });

  test('コマンドでない所に出る名前と、run の外の文は見ない', () => {
    const content = job(
      '- name: gh を動かす',
      '- run: |',
      '    echo "node を入れる"',
      '    # gh pr list',
      '',
      '  env:',
      '    A: b',
      '- with:',
      '    prompt: |',
      '      gh pr list'
    );
    expect(messages(workflow, content)).toEqual([]);
  });

  test('composite action では mise-action を求めず、mise.toml にあるかだけを見る', () => {
    const content = 'runs:\n  steps:\n    - run: gh pr list\n    - run: jq . a.json';
    expect(messages('.github/actions/a/action.yml', content, ['gh'])).toEqual([
      '4: jq が mise.toml に無い。[tools] に jq を足す'
    ]);
  });
});

describe('例外', () => {
  test('その行か前の行に理由を書けば見逃す', () => {
    expect(messages('a.sh', '# mise-tools: ignore mise を入れる前のため\nbrew install gh')).toEqual(
      []
    );
    expect(messages('a.sh', 'brew install gh # mise-tools: ignore mise の前のため')).toEqual([]);
    expect(
      messages(workflow, job('# mise-tools: ignore runner のもので足りるため', '- run: gh api x'))
    ).toEqual([]);
  });

  test('理由が無ければ見逃さない', () => {
    expect(messages('a.sh', '# mise-tools: ignore\nbrew install gh')).toHaveLength(1);
  });
});

test('mise.toml の [tools] から、backend と scope を除いた名前を読む', () => {
  const tools = toolsOf(
    [
      '[tools]',
      'node = "26"',
      '# gh = "2"',
      '"npm:eas-cli" = "28"',
      '"npm:@microsoft/inshellisense" = "0.1.1"',
      'vercel = { version = "69" }',
      '',
      '[tasks.jq]',
      'run = "x"'
    ].join('\n')
  );
  expect([...tools]).toEqual(['node', 'eas-cli', 'inshellisense', 'vercel']);
});

test.each([
  ['.github/workflows/a.yml', true],
  ['.github/actions/a/action.yml', true],
  ['scripts/a.sh', true],
  ['src/zsh/.zshrc', true],
  ['packages/a/package.json', true],
  ['README.md', false],
  ['.github/dependabot.yml', false]
])('%s を見るか: %s', (path, expected) => {
  expect(isTarget(path)).toBe(expected);
});

describe('dev-config mise-tools', () => {
  const repo = (files: Record<string, string>) => {
    const cwd = mkdtempSync(join(tmpdir(), 'dev-config-test-'));
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), content);
    }
    spawnSync('git', ['init', '--quiet'], { cwd });
    spawnSync('git', ['add', '.'], { cwd });
    return cwd;
  };

  const run = (argv: string[], cwd: string) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const code = runTool(['mise-tools', ...argv], { cwd });
    const output = error.mock.calls.flat().join('\n');
    error.mockRestore();
    return { code, output };
  };

  test('git で管理しているファイルを調べ、違反があれば場所を出して 1 で終わる', () => {
    const { code, output } = run([], repo({ 'a.sh': 'echo\nnpx foo\n', 'README.md': 'npx foo' }));
    expect(code).toBe(1);
    expect(output).toContain('a.sh:2: npx を使わず、mise で入れる');
    expect(output).not.toContain('README.md');
    expect(output).toContain('mise-tools: ignore <理由>');
  });

  test('違反が無ければ、何も出さずに 0 で終わる', () => {
    const files = { 'mise.toml': '[tools]\ngh = "2"', [workflow]: job(miseAction, '- run: gh x') };
    expect(run([], repo(files))).toEqual({ code: 0, output: '' });
  });

  test('ファイルを渡せば、そのファイルだけを調べる', () => {
    const cwd = repo({ 'a.sh': 'npx foo', 'b.sh': 'echo' });
    expect(run(['b.sh', 'missing.sh'], cwd).code).toBe(0);
    expect(run(['a.sh'], cwd).code).toBe(1);
  });
});
