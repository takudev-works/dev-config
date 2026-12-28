import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { runMiseTools } from './mise-tools.mjs';

const moduleDir = dirname(fileURLToPath(import.meta.url));

// どの tool のディレクトリにあるかを表に持たないのは、src に正本を足すたびに表を直す手間と直し忘れを避けるため
export const canonical = (name: string) => {
  const beside = join(moduleDir, name);
  if (existsSync(beside)) return beside;
  const sourceNames = [name, name.replace(/\.mjs$/, '.mts')];
  for (const dir of readdirSync(join(moduleDir, '..'))) {
    const found = sourceNames
      .map((sourceName) => join(moduleDir, '..', dir, sourceName))
      .find((path) => existsSync(path));
    if (found !== undefined) return found;
  }
  return beside;
};

type Prepared = { args: string[]; finish?: () => number };

type Tool = {
  bin: string;
  options: (cwd: string) => string[];
  usageError?: (args: string[]) => string | undefined;
  prepare?: (args: string[]) => Prepared;
};

const golangciConfigs = ['.golangci.yml', '.golangci.yaml', '.golangci.toml', '.golangci.json'];

const goCoverageThreshold = 95;
const failUnderFlag = '--cov-fail-under=';

export const goCoverage = (profile: string) => {
  const blocks = new Map<string, { statements: number; covered: boolean }>();
  for (const line of profile.split('\n').slice(1)) {
    const match = /^(\S+) (\d+) (\d+)$/.exec(line.trim());
    if (match === null) continue;
    const [, block = '', statements = '0', count = '0'] = match;
    const seen = blocks.get(block);
    // 同じ区間を足し合わせないのは、-coverpkg で測ると、テストのバイナリごとに同じ区間が出てくるため
    blocks.set(block, {
      statements: Number(statements),
      covered: (seen?.covered ?? false) || Number(count) > 0
    });
  }
  const all = [...blocks.values()];
  const total = all.reduce((sum, block) => sum + block.statements, 0);
  const covered = all.reduce((sum, block) => sum + (block.covered ? block.statements : 0), 0);
  return { total, percent: total === 0 ? 0 : (covered / total) * 100 };
};

const prepareGoTest = (args: string[]): Prepared => {
  const thresholdArg = args.filter((arg) => arg.startsWith(failUnderFlag)).at(-1);
  const threshold =
    thresholdArg === undefined
      ? goCoverageThreshold
      : Number(thresholdArg.slice(failUnderFlag.length));
  const rest = args.filter((arg) => !arg.startsWith(failUnderFlag));
  const profile = join(mkdtempSync(join(tmpdir(), 'dev-config-')), 'coverage.out');
  const coverpkg = rest.some((arg) => arg.startsWith('-coverpkg')) ? [] : ['-coverpkg=./...'];
  const packages = rest.some((arg, i) => arg.startsWith('.') && rest[i - 1] !== '-coverpkg')
    ? []
    : ['./...'];
  return {
    args: ['-covermode=atomic', `-coverprofile=${profile}`, ...coverpkg, ...rest, ...packages],
    finish: () => {
      const { total, percent } = goCoverage(readFileSync(profile, 'utf8'));
      // 測る文が無いときに通さないのは、測る置き場所を外しすぎても、coverage を測らずに通ってしまうため
      if (total === 0) {
        console.error('coverage を測る文が無い。-coverpkg で渡したパッケージを確かめる');
        return 1;
      }
      const message = `coverage: ${percent.toFixed(1)}%（閾値 ${threshold}%）`;
      if (percent < threshold) {
        console.error(message);
        return 1;
      }
      console.log(message);
      return 0;
    }
  };
};

// uv の外で動かさないのは、mypy と pytest は project の依存を import して検査し、project の環境でしか動かないため
const inUv = (...command: string[]) => ['run', '--locked', ...command];

type Spawn = (
  command: string,
  args: string[],
  options: { cwd: string; stdio: 'inherit' }
) => { status: number | null; error?: Error };

const ignoreFile = (name: string, repoOverride: string, cwd: string) => {
  const repoPath = join(cwd, repoOverride);
  if (!existsSync(repoPath)) return canonical(name);
  const merged = join(mkdtempSync(join(tmpdir(), 'dev-config-')), name);
  writeFileSync(
    merged,
    `${readFileSync(canonical(name), 'utf8')}\n${readFileSync(repoPath, 'utf8')}`
  );
  return merged;
};

const repoOrCanonical = (name: string, repoOverride: string, cwd: string) => {
  const repoPath = join(cwd, repoOverride);
  return existsSync(repoPath) ? repoPath : canonical(name);
};

export const tools: Record<string, Tool> = {
  actionlint: {
    bin: 'actionlint',
    options: (cwd) => [
      '-config-file',
      repoOrCanonical('actionlint.yaml', '.github/actionlint.yaml', cwd)
    ]
  },
  'go-test': {
    bin: 'go',
    options: () => ['test'],
    prepare: prepareGoTest
  },
  // repo に設定ファイルがあれば --config を渡さないのは、golangci-lint に別の設定を読み込む仕組みが無く、repo の設定で置き換えるため
  'golangci-lint': {
    bin: 'golangci-lint',
    options: (cwd) =>
      golangciConfigs.some((name) => existsSync(join(cwd, name)))
        ? ['run']
        : ['run', '--config', canonical('golangci.yml')]
  },
  commitlint: {
    bin: 'commitlint',
    options: () => ['--config', canonical('commitlintrc.json')]
  },
  markdownlint: {
    bin: 'markdownlint-cli2',
    options: () => ['--config', canonical('markdownlint-cli2.mjs')]
  },
  mypy: {
    bin: 'uv',
    options: () => inUv('mypy', '--strict')
  },
  pytest: {
    bin: 'uv',
    options: () => inUv('pytest', '--cov-branch', '--cov-fail-under=95'),
    // --cov を足さないのは、pytest-cov は置き場所を渡さないと tests や設定ファイルまで測り、数字がずれるため
    usageError: (args) =>
      args.some((arg) => arg === '--cov' || arg.startsWith('--cov='))
        ? undefined
        : 'dev-config pytest には、測る置き場所を --cov=<パス> で渡す'
  },
  'npm-package-json-lint': {
    bin: 'npmPkgJsonLint',
    options: () => ['--configFile', canonical('npmpackagejsonlintrc.json')]
  },
  secretlint: {
    bin: 'secretlint',
    options: (cwd) => [
      '--secretlintrc',
      canonical('secretlintrc.json'),
      '--secretlintignore',
      ignoreFile('secretlintignore', '.secretlintignore', cwd)
    ]
  },
  textlint: {
    bin: 'textlint',
    options: (cwd) => [
      '--config',
      canonical('textlintrc.json'),
      '--ignore-path',
      ignoreFile('textlintignore', '.textlintignore', cwd)
    ]
  },
  zizmor: {
    bin: 'zizmor',
    options: (cwd) => [
      '--offline',
      '--min-severity',
      'low',
      '--config',
      repoOrCanonical('zizmor.yml', '.github/zizmor.yml', cwd)
    ]
  }
};

export const resolveBin = (bin: string, from = moduleDir) =>
  [join(from, '..', 'node_modules', '.bin', bin), join(from, '..', '..', '..', '.bin', bin)].find(
    (path) => existsSync(path)
  ) ?? bin;

export const runTool = (
  [name, ...args]: string[],
  { cwd = process.cwd(), spawn = spawnSync as Spawn }: { cwd?: string; spawn?: Spawn } = {}
): number => {
  if (name === 'mise-tools') return runMiseTools(args, cwd);
  const tool = name === undefined ? undefined : tools[name];
  if (tool === undefined) {
    const names = [...Object.keys(tools), 'mise-tools'].join('|');
    console.error(`使い方: dev-config <${names}> [引数...]`);
    return 2;
  }
  const usageError = tool.usageError?.(args);
  if (usageError !== undefined) {
    console.error(usageError);
    return 2;
  }
  const prepared = tool.prepare?.(args) ?? { args };
  const result = spawn(resolveBin(tool.bin), [...tool.options(cwd), ...prepared.args], {
    cwd,
    stdio: 'inherit'
  });
  if (result.error) {
    console.error(result.error.message);
    if ('code' in result.error && result.error.code === 'ENOENT') {
      console.error(
        `${tool.bin} が見つからない。repo の mise.toml に入れ、mise install を実行する`
      );
    }
    return 1;
  }
  const status = result.status ?? 1;
  return status === 0 && prepared.finish !== undefined ? prepared.finish() : status;
};
