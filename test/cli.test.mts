import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { URL, fileURLToPath } from 'node:url';
import { describe, expect, test, vi } from 'vitest';
import { canonical, goCoverage, resolveBin, runTool } from '../src/cli/run-tool.mjs';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const cli = fileURLToPath(new URL('../dist/cli.mjs', import.meta.url));

const emptyDir = () => mkdtempSync(join(tmpdir(), 'dev-config-test-'));

const spawned = (argv: string[], cwd = emptyDir()) => {
  let bin = '';
  let args: string[] = [];
  const spawn = (b: string, a: string[]) => {
    [bin, args] = [b, a];
    return { status: 0 };
  };
  const code = runTool(argv, { cwd, spawn });
  return { code, bin, args };
};

const valueOf = (args: string[], flag: string) => args[args.indexOf(flag) + 1] ?? '';

describe('正本の設定を渡してツールを動かす', () => {
  test.each([
    ['actionlint', 'actionlint', '-config-file', 'github-actions/actionlint.yaml'],
    ['commitlint', 'commitlint', '--config', 'commitlint/commitlintrc.json'],
    ['markdownlint', 'markdownlint-cli2', '--config', 'markdownlint/markdownlint-cli2.mts'],
    [
      'npm-package-json-lint',
      'npmPkgJsonLint',
      '--configFile',
      'npm-package-json-lint/npmpackagejsonlintrc.json'
    ],
    ['secretlint', 'secretlint', '--secretlintrc', 'secretlint/secretlintrc.json'],
    ['textlint', 'textlint', '--config', 'textlint/textlintrc.json'],
    ['zizmor', 'zizmor', '--config', 'github-actions/zizmor.yml']
  ])('%s', (name, bin, flag, file) => {
    const { code, bin: actualBin, args } = spawned([name, 'a.md']);
    expect(code).toBe(0);
    expect(actualBin).toBe(resolveBin(bin));
    expect(valueOf(args, flag)).toBe(join(src, file));
    expect(args.at(-1)).toBe('a.md');
  });
});

describe.each([
  ['textlint', '--ignore-path', 'textlint/textlintignore', '.textlintignore'],
  ['secretlint', '--secretlintignore', 'secretlint/secretlintignore', '.secretlintignore']
])('%s の除外', (name, flag, file, repoIgnore) => {
  test('repo に除外ファイルが無ければ、正本の除外ファイルを渡す', () => {
    const { args } = spawned([name]);
    expect(valueOf(args, flag)).toBe(join(src, file));
  });

  test('repo に除外ファイルがあれば、正本の除外に repo の行を足して渡す', () => {
    const cwd = emptyDir();
    writeFileSync(join(cwd, repoIgnore), 'docs/generated/**\n');
    const { args } = spawned([name], cwd);
    const merged = readFileSync(valueOf(args, flag), 'utf8');
    expect(merged).toContain(readFileSync(join(src, file), 'utf8'));
    expect(merged).toContain('docs/generated/**');
  });
});

describe.each([
  ['actionlint', '-config-file', '.github/actionlint.yaml'],
  ['zizmor', '--config', '.github/zizmor.yml']
])('%s の設定', (name, flag, repoConfig) => {
  test('repo に設定ファイルがあれば、正本ではなく repo の設定を渡す', () => {
    const cwd = emptyDir();
    mkdirSync(join(cwd, '.github'));
    writeFileSync(join(cwd, repoConfig), '');
    const { args } = spawned([name], cwd);
    expect(valueOf(args, flag)).toBe(join(cwd, repoConfig));
  });
});

test('zizmor は、ネットワークを使わず、low より重い指摘だけを出す', () => {
  const { args } = spawned(['zizmor', '.github/workflows']);
  expect(args).toEqual(expect.arrayContaining(['--offline', '--min-severity', 'low']));
});

describe('Python のツール', () => {
  test('mypy は、uv の project の環境で、正本の厳しさ（--strict）を足して動かす', () => {
    const { code, bin, args } = spawned(['mypy', 'src']);
    expect(code).toBe(0);
    expect(bin).toBe('uv');
    expect(args).toEqual(['run', '--locked', 'mypy', '--strict', 'src']);
  });

  test.each([['--cov=src'], ['--cov', 'src']])(
    'pytest は、uv の project の環境で、coverage の 95%% の閾値を足して動かす（%s）',
    (...cov) => {
      const { code, bin, args } = spawned(['pytest', ...cov]);
      expect(code).toBe(0);
      expect(bin).toBe('uv');
      expect(args).toEqual([
        'run',
        '--locked',
        'pytest',
        '--cov-branch',
        '--cov-fail-under=95',
        ...cov
      ]);
    }
  );

  test('pytest に測る置き場所が無ければ、動かさずに 2 で終わる', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { code, bin } = spawned(['pytest', 'tests']);
    expect(code).toBe(2);
    expect(bin).toBe('');
    expect(error).toHaveBeenCalledWith(expect.stringContaining('--cov=<パス>'));
    error.mockRestore();
  });

  test('ruff の正本には、パスの設定を書かない（repo ではなく正本の置き場所から解かれるため）', () => {
    const ruff = readFileSync(join(src, 'ruff/ruff.toml'), 'utf8');
    expect(ruff).not.toMatch(/^\s*(?:extend-)?(?:exclude|include|src|cache-dir)\s*=/m);
  });
});

describe('Go のツール', () => {
  test('golangci-lint は、repo に設定ファイルが無ければ、正本を --config で渡して run する', () => {
    const { code, bin, args } = spawned(['golangci-lint', './...']);
    expect(code).toBe(0);
    expect(bin).toBe('golangci-lint');
    expect(args[0]).toBe('run');
    expect(valueOf(args, '--config')).toMatch(/golangci\.yml$/);
    expect(args.at(-1)).toBe('./...');
  });

  test.each(['.golangci.yml', '.golangci.yaml', '.golangci.toml', '.golangci.json'])(
    'golangci-lint は、repo に %s があれば、正本を渡さない',
    (name) => {
      const cwd = emptyDir();
      writeFileSync(join(cwd, name), '');
      const { args } = spawned(['golangci-lint'], cwd);
      expect(args).toEqual(['run']);
    }
  );

  test('golangci-lint の正本は、パスを go.mod のあるディレクトリから解く（正本の置き場所から解かないため）', () => {
    const golangci = readFileSync(join(src, 'golangci-lint/golangci.yml'), 'utf8');
    expect(golangci).toMatch(/^\s+relative-path-mode: gomod$/m);
  });

  const goTest = (argv: string[], profile: string | undefined, status = 0) => {
    let args: string[] = [];
    const spawn = (_bin: string, a: string[]) => {
      args = a;
      const path = a
        .find((arg) => arg.startsWith('-coverprofile='))
        ?.slice('-coverprofile='.length);
      if (path !== undefined && profile !== undefined) writeFileSync(path, profile);
      return { status };
    };
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const code = runTool(['go-test', ...argv], { cwd: emptyDir(), spawn });
    const messages = [...log.mock.calls, ...error.mock.calls].flat().join('\n');
    log.mockRestore();
    error.mockRestore();
    return { code, args, messages };
  };

  const profileOf = (covered: number, uncovered: number) =>
    ['mode: atomic', `a.go:1.1,2.1 ${covered} 1`, `a.go:3.1,4.1 ${uncovered} 0`].join('\n');

  test('go-test は、すべてのパッケージを測り、coverage が 95% 以上なら通す', () => {
    const { code, args, messages } = goTest([], profileOf(95, 5));
    expect(code).toBe(0);
    expect(args.slice(0, 2)).toEqual(['test', '-covermode=atomic']);
    expect(args).toContain('-coverpkg=./...');
    expect(args.at(-1)).toBe('./...');
    expect(messages).toContain('95.0%');
  });

  test('go-test は、coverage が 95% を下回れば 1 で終わる', () => {
    const { code, messages } = goTest([], profileOf(94, 6));
    expect(code).toBe(1);
    expect(messages).toContain('94.0%');
  });

  test('go-test は、repo が渡した -coverpkg とパッケージをそのまま使う', () => {
    const { args } = goTest(['-coverpkg', './internal/...', '-v'], profileOf(1, 0));
    expect(args).not.toContain('-coverpkg=./...');
    expect(args.slice(-4)).toEqual(['-coverpkg', './internal/...', '-v', './...']);
    const { args: withPackages } = goTest(['./internal/...'], profileOf(1, 0));
    expect(withPackages.at(-1)).toBe('./internal/...');
    expect(withPackages.filter((arg) => arg === './...')).toEqual([]);
  });

  test('go-test は、--cov-fail-under で repo の閾値に置き換え、go test には渡さない', () => {
    const { code, args } = goTest(['--cov-fail-under=90'], profileOf(94, 6));
    expect(code).toBe(0);
    expect(args.some((arg) => arg.startsWith('--cov-fail-under'))).toBe(false);
  });

  test('go-test は、テストが落ちたら coverage を見ずに、その終了コードで終わる', () => {
    const { code } = goTest([], undefined, 1);
    expect(code).toBe(1);
  });

  test('go-test は、測る文が無ければ 1 で終わる', () => {
    const { code, messages } = goTest([], 'mode: atomic\n');
    expect(code).toBe(1);
    expect(messages).toContain('-coverpkg');
  });

  test('go-test は、テストのバイナリごとに出る同じ区間を 1 つとして数える', () => {
    const profile = [
      'mode: atomic',
      'a.go:1.1,2.1 3 0',
      'a.go:1.1,2.1 3 2',
      'a.go:3.1,4.1 1 0'
    ].join('\n');
    expect(goCoverage(profile)).toEqual({ total: 4, percent: 75 });
  });
});

describe('canonical', () => {
  test('src では、tool ごとのディレクトリから正本を探す', () => {
    expect(canonical('prettierrc.json')).toBe(join(src, 'prettier/prettierrc.json'));
  });

  test('src では、.mjs の正本を元の .mts から探す', () => {
    expect(canonical('markdownlint-cli2.mjs')).toBe(
      join(src, 'markdownlint/markdownlint-cli2.mts')
    );
  });

  test('隣にあれば、隣のパスを返す（dist の並び）', () => {
    expect(canonical('run-tool.mts')).toBe(join(src, 'cli/run-tool.mts'));
  });

  test('どこにも無い名前は、自分の隣のパスを返す', () => {
    expect(canonical('missing.json')).toBe(join(src, 'cli/missing.json'));
  });
});

describe('resolveBin', () => {
  const withBin = (binDir: string) => {
    const root = emptyDir();
    mkdirSync(join(root, binDir), { recursive: true });
    writeFileSync(join(root, binDir, 'tool'), '');
    return root;
  };

  test('この repo では、repo の node_modules/.bin から探す', () => {
    const root = withBin('node_modules/.bin');
    expect(resolveBin('tool', join(root, 'dist'))).toBe(join(root, 'node_modules/.bin/tool'));
  });

  test('各 repo では、node_modules/@takudev-works/dev-config/dist から見た node_modules/.bin から探す', () => {
    const root = withBin('node_modules/.bin');
    const dist = join(root, 'node_modules/@takudev-works/dev-config/dist');
    expect(resolveBin('tool', dist)).toBe(join(root, 'node_modules/.bin/tool'));
  });

  test('どちらにも無ければ、名前だけを返す（PATH から探させる）', () => {
    expect(resolveBin('tool', join(emptyDir(), 'dist'))).toBe('tool');
  });
});

test('知らないツールの名前では、使い方を出して 2 で終わる', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(spawned(['oxlint']).code).toBe(2);
  expect(spawned([]).code).toBe(2);
  expect(error).toHaveBeenCalledWith(expect.stringContaining('使い方: dev-config'));
  error.mockRestore();
});

test('ツールが終了コードを返さずに止まったら（signal で止められたときなど）1 で終わる', () => {
  const spawn = vi.fn(() => ({ status: null }));
  expect(runTool(['commitlint'], { cwd: emptyDir(), spawn })).toBe(1);
});

test('ツールを起動できなければ 1 で終わる', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const spawn = vi.fn(() => ({ error: new Error('spawn EACCES'), status: null }));
  expect(runTool(['commitlint'], { cwd: emptyDir(), spawn })).toBe(1);
  expect(error).not.toHaveBeenCalledWith(expect.stringContaining('mise install'));
  error.mockRestore();
});

test('ツールが見つからなければ、mise で入れるよう知らせる', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const notFound = Object.assign(new Error('spawn actionlint ENOENT'), { code: 'ENOENT' });
  const spawn = vi.fn(() => ({ error: notFound, status: null }));
  expect(runTool(['actionlint'], { cwd: emptyDir(), spawn })).toBe(1);
  expect(error).toHaveBeenCalledWith(expect.stringContaining('mise install'));
  error.mockRestore();
});

// 既定の 5 秒にしないのは、commitlint を子プロセスで起動し、CI で検査を並べて回すと 5 秒を超えることがあるため
describe('ビルドした dev-config コマンド', { timeout: 30_000 }, () => {
  const commitlint = (message: string) =>
    spawnSync(process.execPath, [cli, 'commitlint'], { input: message, encoding: 'utf8' }).status;

  test('ツールの終了コードを返す', () => {
    expect(commitlint('feat: 検査を足す')).toBe(0);
    expect(commitlint('検査を足す')).not.toBe(0);
  });
});
