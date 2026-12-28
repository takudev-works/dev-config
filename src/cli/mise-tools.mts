import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Violation = { path: string; line: number; message: string };

const word = (pattern: string) => new RegExp(`(?<![\\w./-])(?:${pattern})(?![\\w-])`);

const installers: [name: string, pattern: RegExp][] = [
  ['pnpm dlx', word('pnpm dlx|pnpx')],
  ['npx', word('npx|npm exec|npm x')],
  ['npm install -g', /(?<![\w./-])npm (?:i|install|add) (?:.* )?(?:-g|--global)(?![\w-])/],
  ['yarn dlx', word('yarn dlx')],
  ['bunx', word('bunx|bun x')],
  ['uvx', word('uvx|uv tool (?:run|install)')],
  ['pip install', word('pip3? install|pipx')],
  ['gem install', word('gem install')],
  ['cargo install', word('cargo install')],
  ['go install', word('go install')],
  ['brew install', word('brew install')],
  ['apt install', word('apt(?:-get)? (?:-\\S+ )*install')],
  ['corepack', word('corepack')],
  [
    '取ったスクリプトの実行（curl ... | bash）',
    /\b(?:curl|wget)\b[^|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/
  ]
];

// docker の setup-* を外すのは、入れるのが mise で入れられる CLI ではなく、docker の builder のため
const setupAction = /^\s*(?:-\s+)?uses:\s*((?!docker\/)[\w.-]+\/(?:setup-[\w-]+|action-setup))[@/]/;

// すべてのコマンドを見ないのは、git や curl のような OS の基本のコマンドと区別できないため
const providers: Record<string, string> = {
  actionlint: 'actionlint',
  aws: 'awscli',
  bun: 'bun',
  bundle: 'ruby',
  cargo: 'rust',
  claude: 'claude',
  deno: 'deno',
  eas: 'eas-cli',
  gcloud: 'gcloud',
  gem: 'ruby',
  gh: 'gh',
  go: 'go',
  'golangci-lint': 'golangci-lint',
  jq: 'jq',
  lefthook: 'lefthook',
  node: 'node',
  npm: 'node',
  pnpm: 'pnpm',
  python: 'python',
  python3: 'python',
  rg: 'ripgrep',
  ruby: 'ruby',
  shellcheck: 'shellcheck',
  terraform: 'terraform',
  uv: 'uv',
  vercel: 'vercel',
  yq: 'yq',
  zizmor: 'zizmor'
};

const commandPosition = new RegExp(
  String.raw`(?:^|[|;&(!]|\b(?:if|then|else|elif|do|while|exec|time)\s)\s*(?:\w+=(?:"[^"]*"|'[^']*'|\S*)\s+)*(${Object.keys(
    providers
  ).join('|')})(?=\s|$)`,
  'g'
);

const indentOf = (line: string) => line.length - line.trimStart().length;

const isComment = (line: string) => line.trimStart().startsWith('#');

const ignored = (lines: string[], index: number) =>
  [lines[index - 1], lines[index]].some(
    (line) => line !== undefined && /#.*mise-tools: ignore\s+\S/.test(line)
  );

export const toolsOf = (miseToml: string) => {
  const tools = new Set<string>();
  let inTools = false;
  for (const line of miseToml.split('\n')) {
    if (line.startsWith('[')) inTools = line.trim() === '[tools]';
    const name = inTools ? /^"?([^"=\s#]+)"?\s*=/.exec(line)?.[1] : undefined;
    if (name !== undefined) tools.add(name.replace(/^.*[:/]/, ''));
  }
  return tools;
};

// YAML として読まないのは、依存を増やさず、違反の行番号をそのまま出すため
const runLines = (lines: string[]) => {
  const found: { index: number; text: string }[] = [];
  let block: number | undefined;
  lines.forEach((line, index) => {
    if (block !== undefined && line.trim() !== '' && indentOf(line) <= block) block = undefined;
    if (block !== undefined) {
      if (!isComment(line)) found.push({ index, text: line });
      return;
    }
    const match = /^(\s*(?:-\s+)?)run:\s*(.*)$/.exec(line);
    if (match === null) return;
    const [, prefix = '', command = ''] = match;
    if (/^[|>]/.test(command)) block = prefix.length;
    else found.push({ index, text: command });
  });
  return found;
};

type Job = { start: number; end: number; needsAction: boolean };

const jobsOf = (path: string, lines: string[]): Job[] => {
  const whole = { start: 0, end: lines.length, needsAction: false };
  const jobsLine = lines.findIndex((line) => /^jobs:\s*$/.test(line));
  if (!path.startsWith('.github/workflows/') || jobsLine === -1) return [whole];
  const starts = lines.flatMap((line, index) =>
    index > jobsLine && /^ {2}[\w-]+:\s*$/.test(line) ? [index] : []
  );
  return starts.map((start, i) => ({
    start,
    end: starts[i + 1] ?? lines.length,
    needsAction: true
  }));
};

const checkCommands = (path: string, lines: string[], tools: Set<string>): Violation[] =>
  jobsOf(path, lines).flatMap(({ start, end, needsAction }) => {
    const job = lines.slice(start, end);
    const text = job.filter((line) => !isComment(line)).join('\n');
    const hasAction = text.includes('uses: jdx/mise-action@');
    return runLines(job).flatMap(({ index, text: command }) => {
      const at = start + index;
      if (ignored(lines, at)) return [];
      const names = new Set([...command.matchAll(commandPosition)].map((match) => match[1] ?? ''));
      return [...names].flatMap((name) => {
        const tool = providers[name] ?? name;
        const installedHere = new RegExp(`\\bmise (?:install|exec|x)\\b.*\\b${tool}@`).test(text);
        if (needsAction && !hasAction) {
          return [
            {
              path,
              line: at + 1,
              message: `${name} が mise のものにならない。job に jdx/mise-action の step を足す`
            }
          ];
        }
        return tools.has(tool) || installedHere
          ? []
          : [
              {
                path,
                line: at + 1,
                message: `${name} が mise.toml に無い。[tools] に ${tool} を足す`
              }
            ];
      });
    });
  });

const checkInstallers = (path: string, lines: string[]): Violation[] =>
  lines.flatMap((line, index) => {
    if (isComment(line) || ignored(lines, index)) return [];
    const action = path.startsWith('.github/') ? setupAction.exec(line)?.[1] : undefined;
    const names = installers.filter(([, pattern]) => pattern.test(line)).map(([name]) => name);
    return [...(action === undefined ? [] : [action]), ...names].map((name) => ({
      path,
      line: index + 1,
      message: `${name} を使わず、mise で入れる`
    }));
  });

const isGitHub = (path: string) =>
  /^\.github\/(?:workflows|actions)\/.*\.ya?ml$/.test(path) || /(?:^|\/)action\.ya?ml$/.test(path);

export const isTarget = (path: string) =>
  isGitHub(path) ||
  /\.(?:sh|bash|zsh)$/.test(path) ||
  /(?:^|\/)(?:\.zshrc|\.zprofile|\.bashrc|package\.json|lefthook\.yml|mise\.toml)$/.test(path);

export const check = (path: string, content: string, tools: Set<string>): Violation[] => {
  const lines = content.split('\n');
  return [
    ...checkInstallers(path, lines),
    ...(isGitHub(path) ? checkCommands(path, lines, tools) : [])
  ].sort((a, b) => a.line - b.line);
};

const trackedFiles = (cwd: string) =>
  spawnSync('git', ['ls-files', '-z'], { cwd, encoding: 'utf8' }).stdout.split('\0');

export const runMiseTools = (args: string[], cwd: string): number => {
  const miseToml = join(cwd, 'mise.toml');
  const tools = toolsOf(existsSync(miseToml) ? readFileSync(miseToml, 'utf8') : '');
  const violations = (args.length > 0 ? args : trackedFiles(cwd))
    .filter((path) => isTarget(path) && existsSync(join(cwd, path)))
    .flatMap((path) => check(path, readFileSync(join(cwd, path), 'utf8'), tools));
  for (const { path, line, message } of violations) console.error(`${path}:${line}: ${message}`);
  if (violations.length === 0) return 0;
  console.error(
    '\n目的があって残すときは、その行か前の行に「# mise-tools: ignore <理由>」と書く。理由が無いと効かない'
  );
  return 1;
};
