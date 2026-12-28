# 正本の作り方と配り方

この repo（`@takudev-works/dev-config`）では、共通に使うツールの設定を正本として作り、各 repo へ配る。

```mermaid
flowchart LR
  src["src/&lt;ツール&gt;/<br/>正本の元（TS・JSON・YAML・除外ファイル）"] -->|"mise run build（tsc とコピー）"| dist["dist/<br/>平らに並べた正本"]
  dist -->|git の依存として入れる| repo["各 repo の node_modules/@takudev-works/dev-config/dist/"]
  repo --> config["repo の設定ファイルから読む<br/>oxlint・cspell・TypeScript・Prettier・markdownlint・Vitest"]
  repo --> cmd["dev-config コマンドが渡す<br/>textlint・secretlint・commitlint・npm-package-json-lint・actionlint・zizmor"]
  github["GitHub のタグにある dist/renovate.json"] --> renovate["各 repo の renovate.json"]
```

## src と dist

- 正本の元になるファイルは、`src/` にあるツールごとのディレクトリ（`src/textlint/` など）に置く
- ビルドでは、`src/` にある TS（`*.mts`）を `tsc` で JS（`*.mjs`）と型の定義（`*.d.mts`）に変換し、ほかのファイルと一緒に `dist/` の直下へ平らに並べる。同じ名前のファイルがあれば、ビルドを止める
- 型の定義は、各 repo が import する正本（oxlint・markdownlint・Vitest）にだけ出力する
- `dist/` はコミットし、npm script の `validate:build` でビルドし直した結果と一致するかを検査する
- 正本のファイル名は `.` で始めない

## 正本の中身

| ツール | 中身 |
| --- | --- |
| markdownlint | `dist/markdownlint-cli2.mjs`。`default: true` ですべてのルールを有効にする。MD003 は `atx` とし、MD024 は同じ階層だけを検査する。MD013・MD028・MD031・MD033・MD034・MD036・MD040・MD041・MD056・MD060 は無効にする。どの repo でも検査しない対象を `ignores` に持つ |
| cspell | 日本語の文字を検査から外す。どの repo でも検査しない対象と `**/*.local`・`**/*.local.*` を `ignorePaths` に持つ |
| commitlint | Conventional Commits に従う。`subject-case` は検査しない |
| secretlint | preset-recommend を使う。手元の開発用 DB の接続文字列だけを許す。除外ファイルは `secretlintignore` で、どの repo でも検査しない対象と `**/.claude/settings.local.json` を持つ |
| TypeScript | strict 系の設定。既定と同じ項目も省かずに書く |
| oxlint | `defineConfig()` で書く。plugin の `eslint`・`typescript`・`unicorn`・`oxc` を使い、`correctness` の分類のルールを `error` にする。型情報を使うルール（`typeAware`）も有効にする。どの repo でも検査しないディレクトリを `ignorePatterns` に持つ |
| Vitest | coverage はすべての TS（`**/*.{ts,tsx,mts,cts}`）を対象にし、テスト・型の定義・設定ファイル・テスト用のディレクトリ・どの repo でも検査しないディレクトリを外す。4 つの指標すべてで 95% を閾値にする |
| Prettier | Markdown には `requirePragma` を付け、整形しない |
| ruff | `ruff.toml`。`line-length` は 100、lint は `E`・`F`・`I`・`UP`・`B`・`SIM`・`RUF` を選び、`RUF001`・`RUF002`・`RUF003` を無効にする。パスの設定は書かない |
| mypy | `dev-config mypy` が `--strict` を渡す |
| pytest | `dev-config pytest` が `--cov-branch --cov-fail-under=95` を渡す |
| golangci-lint | `golangci.yml`（v2）。lint は既定の `standard` に bodyclose・contextcheck・errorlint・exhaustive・gosec・modernize・nilerr・noctx・nolintlint・usestdlibvars を足す。書式は gofmt と goimports。`run.relative-path-mode` は `gomod` |
| go test | `dev-config go-test` が coverage を測り、95% を下回れば失敗にする |
| textlint | preset-ja-technical-writing と prh を使う。`sentence-length` は 150 文字までにし、`no-exclamation-question-mark` は無効にする。prh の辞書は空。除外ファイルは `textlintignore` |
| npm-package-json-lint | package.json のプロパティの型・`name` と `version` の書式・`name` の scope（`@takudev-works/`）・`private: true`・プロパティと依存の重複・依存の並び順を検査する |
| actionlint・zizmor | `actionlint.yaml` と `zizmor.yml`（`self-repository` を無効にし、`dangerous-triggers` から `claude.yml` を外す） |
| Renovate | `renovate.json`（詳細は [release.md](release.md)・[workflows.md](workflows.md)） |

- 正本の中身は `test/` のテストで検査し、次の 2 点を確かめる
  - どの repo でも検査しないディレクトリの一覧が、すべてのツールの除外設定でそろっていること
  - commitlint が日本語の subject を通すこと
  - ruff の正本にパスの設定が無いこと
  - golangci-lint の正本が、パスを `go.mod` のあるディレクトリから解くこと

## ツール本体の依存

- ツール本体は、この repo の `dependencies` に範囲指定（`^`）で入れる。各 repo の package.json には書かない
- ただし、`vitest` と `@vitest/coverage-v8` だけは同じ版に固定する

## dev-config コマンド

- `dev-config <ツール> [引数...]` は、正本の設定ファイルのパスを引数に加えてツールを動かし、その終了コードを返す。対象は actionlint・commitlint・go-test・golangci-lint・markdownlint・mypy・npm-package-json-lint・pytest・secretlint・textlint・zizmor
- mypy と pytest は `uv run --locked` を通して、project の uv の環境で動かす。`dev-config pytest` は、引数に `--cov` が無ければ動かさずに 2 で終わる
- `dev-config golangci-lint` は `golangci-lint run` を動かす。repo に `.golangci.yml` などがあれば、正本を渡さない
- `dev-config go-test` は、`-covermode=atomic` と一時ファイルへの `-coverprofile` を足して go test を動かし、通れば coverage のファイルを数える。`-coverpkg` が無ければ `-coverpkg=./...` を、`./` から始まるパッケージが無ければ `./...` を足す。`--cov-fail-under=<値>` は go test に渡さず、閾値を置き換える。測る文が無ければ 1 で終わる
- 次の 2 点を満たすツールは、`dev-config` コマンドで包まず、repo の設定ファイルから正本を読ませる
  - repo の設定ファイルから正本を読み込めること
  - ツールとエディタの拡張が、その設定ファイルを自動で見つけられること
- repo に `.textlintignore` や `.secretlintignore` があれば、正本の除外設定の末尾にその内容を足したファイルをツールへ渡す
- actionlint と zizmor は、repo に `.github/actionlint.yaml`・`.github/zizmor.yml` があれば、正本ではなくそちらを使う
- `dev-config` コマンドを使わず、正本の設定ファイルのパスをツールへ直接渡す書き方も動く

## 各 repo の側

- この repo を `@takudev-works/dev-config` として package.json の devDependencies に入れる
- package.json の `name` は `@takudev-works/` で始める
- package manager は pnpm、runtime は Node を使う。`pnpm-workspace.yaml` には `nodeLinker: hoisted` と `minimumReleaseAge: 10080` を書く
- 検査用の npm script は `validate` と `validate:*` にする。日常的に使うコマンドは `mise.toml` のタスク（`setup`・`validate`）にまとめる
- Vitest の設定ファイルは `vitest.config.mts` にする
- oxlint は、ルートの `oxlint.config.mts` で正本を `extends` に渡し、`ignorePatterns` には正本の一覧を展開して repo 固有の除外を足す。別の plugin が要る package は、その package の `oxlint.config.mts` で正本を `extends` し、`ignorePatterns` に正本の一覧を展開して、`plugins` と `rules` を足す
- markdownlint は、ルートの `.markdownlint-cli2.mjs` で正本を import し、repo 固有の除外を足す
- Python の project では、`pyproject.toml` の `[tool.ruff]` の `extend` で ruff の正本を読む。ruff・mypy・pytest・pytest-cov は project の uv の開発用の依存に入れ、`mise.toml` では入れない。ruff は `uv run --locked ruff` で動かす。Python の検査は、package.json の scripts ではなく `mise.toml` のタスク（`validate:python-*`）に書く。`[tasks.validate]` は、`depends = ["validate:*"]` で npm の script を呼ぶ `validate:npm` と一緒にまとめる。`[env]` の `_.path` に `node_modules/.bin` を足す
- Go の project では、Go と golangci-lint を `mise.toml` で入れ、`mise.toml` のタスクで `dev-config golangci-lint`・`dev-config go-test` を動かす。入口の `main` のパッケージは、`-coverpkg` で測るパッケージを渡して外す
- `.github/CODEOWNERS` に `* @t-i-0414` を書く
- README に「開発の準備」の節を置き、`mise trust` → `mise install` → `mise run setup` → `mise run validate` の手順を書く。ひな形は、この repo の README にある

## この repo 自身

- この repo 自身も正本で検査する。oxlint・markdownlint と `dev-config` コマンドで動かすツールは `dist/` を読み、Prettier・TypeScript・cspell・Vitest は `src/` を読む
- `scripts/` の TS は Node でそのまま動かすため、import に拡張子 `.mts` を付ける
- 日常的に使うコマンドは、`mise.toml` のタスク（`setup`・`validate`・`build`）にまとめる

## 元にした ADR

- [202610131935_markdownlint-config.md](../adr/202610131935_markdownlint-config.md)
- [202610141014_config-files-without-leading-dot.md](../adr/202610141014_config-files-without-leading-dot.md)
- [202610141821_markdownlint-cli2-format.md](../adr/202610141821_markdownlint-cli2-format.md)
- [202610150731_cspell-commitlint-secretlint.md](../adr/202610150731_cspell-commitlint-secretlint.md)
- [202610150815_commitlint-no-subject-case.md](../adr/202610150815_commitlint-no-subject-case.md)
- [202610150822_vitest-coverage.md](../adr/202610150822_vitest-coverage.md)
- [202610151746_validate-scripts-and-org-requirements.md](../adr/202610151746_validate-scripts-and-org-requirements.md)
- [202610161636_canonical-files-under-src.md](../adr/202610161636_canonical-files-under-src.md)
- [202610161637_textlint.md](../adr/202610161637_textlint.md)
- [202610161743_textlintignore.md](../adr/202610161743_textlintignore.md)
- [202610181755_codeowners.md](../adr/202610181755_codeowners.md)
- [202610181920_readme-dev-setup-template.md](../adr/202610181920_readme-dev-setup-template.md)
- [202610211615_pin-vitest-pair.md](../adr/202610211615_pin-vitest-pair.md)
- [202610211628_keep-explicit-strict-options.md](../adr/202610211628_keep-explicit-strict-options.md)
- [202610211648_test-canonical-contents.md](../adr/202610211648_test-canonical-contents.md)
- [202610220942_dev-config-command.md](../adr/202610220942_dev-config-command.md)
- [202610220958_typescript-source-and-dist.md](../adr/202610220958_typescript-source-and-dist.md)
- [202610221020_validate-workflows-and-shell.md](../adr/202610221020_validate-workflows-and-shell.md)
- [202610221513_markdownlint-js-config.md](../adr/202610221513_markdownlint-js-config.md)
- [202610221726_split-src-by-tool.md](../adr/202610221726_split-src-by-tool.md)
- [202610221759_coverage-all-ts.md](../adr/202610221759_coverage-all-ts.md)
- [202610221907_drop-markdownlint-jsonc.md](../adr/202610221907_drop-markdownlint-jsonc.md)
- [202610221939_package-scope.md](../adr/202610221939_package-scope.md)
- [202610231615_zizmor-claude-triggers.md](../adr/202610231615_zizmor-claude-triggers.md)
- [202610231757_cap-typescript.md](../adr/202610231757_cap-typescript.md)
- [202610251834_validate-pnpm-repos.md](../adr/202610251834_validate-pnpm-repos.md)
- [202610251917_dev-config-on-pnpm-node.md](../adr/202610251917_dev-config-on-pnpm-node.md)
- [202610261029_drop-bun.md](../adr/202610261029_drop-bun.md)
- [202610261721_pnpm-minimum-release-age.md](../adr/202610261721_pnpm-minimum-release-age.md)
- [202611012252_mise-tasks.md](../adr/202611012252_mise-tasks.md)
- [202611281439_cspell-ignore-local-files.md](../adr/202611281439_cspell-ignore-local-files.md)
- [202612061201_record-current-structure.md](../adr/202612061201_record-current-structure.md)
- [202612120133_oxlint.md](../adr/202612120133_oxlint.md)
- [202612140241_python-canonical.md](../adr/202612140241_python-canonical.md)
- [202612140703_python-tools-in-uv.md](../adr/202612140703_python-tools-in-uv.md)
- [202612142146_go-canonical.md](../adr/202612142146_go-canonical.md)
- [202612270855_oxlint-spread-ignore-patterns.md](../adr/202612270855_oxlint-spread-ignore-patterns.md)
- [202612281000_secretlint-ignore-claude-local-settings.md](../adr/202612281000_secretlint-ignore-claude-local-settings.md)
