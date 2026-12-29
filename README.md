# dev-config

takudev-works の各 repo で共通に使う開発の設定と CI のワークフローの正本。各 repo はこの repo を git の依存として入れ、`dev-config` コマンドか設定ファイルのパスで各ツールに正本を渡す。

各 repo が読むのは、入れた版の `dist/` のファイル。

| ファイル | ツール | 中身 |
| --- | --- | --- |
| `dist/markdownlint-cli2.mjs` | markdownlint-cli2 | ルールと、どの repo でも検査しないもの（`node_modules`、`.venv`、`dist`、キャッシュ類など）。repo の `.markdownlint-cli2.mjs` から読む |
| `dist/cspell.json` | cspell | 言語、日本語の文字を無視する正規表現、どの repo でも検査しないもの、どの repo でも出る単語 |
| `dist/commitlintrc.json` | commitlint | Conventional Commits |
| `dist/secretlintrc.json` | secretlint | preset-recommend。ローカルの開発用 DB の接続文字列だけ許す |
| `dist/secretlintignore` | secretlint | どの repo でも検査しないもの |
| `dist/tsconfig.json` | TypeScript | strict 系の型検査の設定。`noEmit` |
| `dist/oxlint.mjs` | oxlint | `correctness` の分類のルール（型情報を使うルールを含む）、どの repo でも検査しないもの。repo の `oxlint.config.mts` から読む |
| `dist/vitest.config.mjs` | Vitest | coverage の設定。置き場所を絞らずにすべての TS（`.ts`・`.tsx`・`.mts`・`.cts`）を対象にし、テスト・型の定義・設定ファイル・どの repo でも検査しないディレクトリを外す。4 つの指標すべてで 95% を閾値にする |
| `dist/prettierrc.json` | Prettier | 書式。Markdown は整形しない |
| `dist/textlintrc.json` | textlint | 日本語の文章の検査。preset-ja-technical-writing と prh |
| `dist/textlintignore` | textlint | どの repo でも検査しないもの |
| `dist/prh.yml` | textlint（prh） | 用語の表記ゆれを直す辞書 |
| `dist/npmpackagejsonlintrc.json` | npm-package-json-lint | package.json の型と書式、`name` の scope（`@takudev-works/`）、`private: true`、依存の重複と並び順 |
| `dist/actionlint.yaml` | actionlint | Blacksmith の runner のラベル |
| `dist/zizmor.yml` | zizmor | どの repo でも無効にするルールと、検査から外すワークフロー |
| `dist/cli.mjs` | `dev-config` コマンド | 上の設定ファイルのパスを足して各ツールを動かす |
| `dist/renovate.json` | Renovate | 各 repo の `renovate.json` から読む preset |

正本の元は `src/` の tool ごとのディレクトリ（`src/textlint/` など）に置き、`pnpm run build` で `dist/` の直下に平らに並べる（「この repo の開発の準備」を参照）。各 repo には `dist/` だけを読ませ、`src/` は読ませない。正本の元をいくつかのファイルに分けたり、同じツールの設定を用途ごとにいくつも出したりしても、ビルドを通せば、各 repo が読むものを変えずに済むため。ルートには、この repo 自身を検査するための設定を置く。

ファイル名を `.` で始めないのは、git の依存として取り込むときに `.` で始まるファイルが落とされるため（v1.0.0 で起きた）。

v5 以前は、各 repo が `src/` のファイルを読んでいた。v6 で `dist/` に移したので、上げるときは各 repo の `dev-config/src/` と `node_modules/dev-config/src/` を、`dev-config/dist/` と `node_modules/dev-config/dist/` に直す。ESLint の正本は `eslint.config.mjs` から `eslint.mjs` に名前を変えた（v10 で oxlint に移したので、今は無い）。

v7 で `dist/markdownlint-cli2.jsonc` をやめた。v6.1 までの書き方（`--config` や `.vscode/settings.json` で正本の JSONC を渡す）の repo のために残していたが、どの repo も `.markdownlint-cli2.mjs` で読む形に移ったため。まだ JSONC を渡している repo は、「markdownlint」の書き方に直してから上げる。

v8 で、package の名前を `dev-config` から `@takudev-works/dev-config` に変えた。takudev-works の repo の package の名前を、すべて `@takudev-works/` で始めることにしたため（「npm-package-json-lint」を参照）。Renovate は依存の名前を付け替えないので、上げるときは手で次を直す。

- package.json の `devDependencies` の `"dev-config"` を `"@takudev-works/dev-config"` にする
- 正本を読むパスの `dev-config/dist/` と `node_modules/dev-config/dist/` を、`@takudev-works/dev-config/dist/` と `node_modules/@takudev-works/dev-config/dist/` にする
- その repo の package.json（モノレポなら中の package も）の `name` を `@takudev-works/` で始める
- `reusable-validate.yml` の呼び出し先を v8 のタグの SHA にする

v9.1 で、Renovate の preset もほかの正本と同じく、入れた版の `dist/` から読む形にした（「Renovate」を参照）。`src/renovate.json` は v9.1 から無い。`github>takudev-works/dev-config//src/renovate` を読んでいる repo は、`renovate.json` の `extends` を `github>takudev-works/dev-config//dist/renovate#<タグ>` に直す。`<タグ>` は package.json の dev-config と同じタグにする。

v10 で ESLint をやめて oxlint に移したため、この版から `dist/eslint.mjs` は無い。v10 に上げるときは、各 repo（モノレポなら中の package も）で次の点を直す。書き方は「oxlint」を参照。

- `eslint.config.*` を消し、`oxlint.config.mts` を置く。repo だけの除外設定は `ignores` から `ignorePatterns` に移す
- package.json の scripts と `lefthook.yml` にある `eslint` を `oxlint` に変える
- `eslint-config-expo` のように repo で入れている ESLint の設定と plugin を外し、oxlint の plugin とルールに置き換える
- 型情報を使うルール（`no-floating-promises` など）が増えたため、新しく出た違反を直す
- コードの中の `eslint-disable` コメントは oxlint も読むため、oxlint でルールの名前が違うものだけを直す

v9 で、bun の repo への対応をやめた。v8.2 から、各 repo の package manager を bun から pnpm（runtime は Node）に移し、すべての repo が移ったため。`reusable-validate.yml` は pnpm と Node だけで検査する。まだ bun の repo は、「pnpm と Node」の書き方に移してから上げる。正本の cspell の単語から `bunfig` と `bunx` を外したので、文書にこれらの単語が残っている repo は、repo の `cspell.json` に足す。

## 使い方

この repo を devDependencies に入れる。

`<タグ>` には最新のタグを書く。最新のタグと、そのコミットの SHA（ワークフローの呼び出し先に使う）は次で分かる。

```sh
gh api repos/takudev-works/dev-config/tags --jq '.[0] | "\(.name) \(.commit.sha)"'
```

```json
{
  "devDependencies": {
    "@takudev-works/dev-config": "github:takudev-works/dev-config#<タグ>"
  },
  "prettier": "@takudev-works/dev-config/dist/prettierrc.json"
}
```

ツール本体は、この repo の `dependencies` に入れてある（どれが入っているかは package.json を見る）。pnpm が `node_modules` の直下に置き、コマンドも `node_modules/.bin` に入るので、各 repo には書かない（そのための置き方は「pnpm と Node」を参照）。ツールの版の範囲はこの repo の `dependencies` で決め、上げるのもこの repo で行う。正確な版は各 repo の `pnpm-lock.yaml` で決まり、Renovate の lock ファイルの更新でそろえて新しくなる。範囲（`^`）で書き、版を固定しないのは、ツールの不具合やセキュリティの直しを、この repo の版を出さなくても各 repo の lock の更新で入れられるようにするため。ただし `vitest` と `@vitest/coverage-v8` は固定する。`@vitest/coverage-v8` の peerDependencies は vitest の完全に同じ版を求め、範囲で書くと、lock の更新で 2 つの版がずれうるため。

### pnpm と Node

各 repo の package manager は pnpm、runtime は Node にする。Node と pnpm の版は repo の `mise.toml` に書き（「lefthook」を参照）、package.json の `packageManager` にも `pnpm@<版>` を書く。

ルートの `pnpm-workspace.yaml` に `nodeLinker: hoisted` を書く。pnpm の既定の置き方では、`node_modules/.bin` に入るのが直接の依存（`dev-config`）のコマンドだけになり、oxlint・prettier・cspell などが repo から動かないため。

同じファイルに `minimumReleaseAge: 10080` も書く。公開から 7 日（10080 分）たっていない版を、pnpm が入れないようにするため。乗っ取られた版は、公開から数日で見つかって取り下げられることが多い。Renovate の preset も 7 日待つ（「Renovate」を参照）。ただし、手元の `pnpm add`・`pnpm update` と間接の依存は、pnpm の設定でしか止まらない。pnpm の既定は 1 日。`dev-config` は GitHub から入れるので、この設定で止まらない。

lock ファイルに 7 日たっていない版が残っていると、`pnpm install --frozen-lockfile` が `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` で失敗する。そのときは `pnpm clean --lockfile` の後に `pnpm install` で lock を作り直す。直接の依存の範囲を満たす版がどれも 7 日たっていなければ、作り直しても `ERR_PNPM_NO_MATURE_MATCHING_VERSION` で失敗するので、7 日たつのを待つ。

```yaml
nodeLinker: hoisted
minimumReleaseAge: 10080
```

どちらも正本からは配らず、各 repo に書く。`pnpm-workspace.yaml` は、この repo を依存として入れる前に読まれるため。pnpm には設定を配る [config dependencies](https://pnpm.io/config-dependencies) もあるが、npm の registry にあって `dependencies` を持たない package でしか使えない。この repo は GitHub から直接入れ、ツール本体を `dependencies` に持つので、当てはまらない。

ほかに次のことが要る。

| 場所 | 書くこと | 理由 |
| --- | --- | --- |
| `pnpm-workspace.yaml` の `allowBuilds` | install script を動かす依存（`true`）と止める依存（`false`） | pnpm は、install script を許すかを決めていない依存があると、install を失敗にする。`pnpm approve-builds <許す依存> '!<止める依存>'` で書ける |
| `.prettierignore` | `pnpm-lock.yaml` | Prettier は YAML として読み、pnpm の書いた書式を違反とするため。Prettier の除外は repo の `.gitignore` と `.prettierignore` にしか書けないので、正本からは配れない |
| `tsconfig.json` の `types` | `["node"]` | |
| `node` で直接動かす TS の相対 import | `.ts`・`.mts` を付け、`tsconfig.json` に `allowImportingTsExtensions` と `erasableSyntaxOnly` を足す | Node は型を取り除いて TS を動かすが、拡張子の無い import や `.mjs` から `.mts` を探さないため |
| package.json の `type` | `"module"` | 無いと、Node が `.ts` を ESM として読むたびに警告を stderr に出すため |
| Vercel の project の環境変数 | `ENABLE_EXPERIMENTAL_COREPACK=1` | Vercel が自分で pnpm の版を切り替える仕組みは、pnpm 12 で失敗するため。corepack に `packageManager` の版を入れさせる。corepack は Node 25 から Node に入っていないので、Vercel の Node を 25 以上に上げるときは、別の手段が要る |
| テストで子プロセスとして動かす Node | `spawnSync('node', …)` ではなく `spawnSync(process.execPath, …)` | テストを動かしている Node と同じものを使うため |

### dev-config コマンド

設定ファイルのパスを渡す必要があるツールは、`dev-config <ツール> [引数...]` で動かす。正本の設定のパスを足してツールを動かし、ツールの終了コードを返す。引数はそのままツールに渡る。

コマンドで包むかどうかは、repo に置いた設定ファイルの中で正本を読み込めて、しかもツールとエディタの拡張がその設定ファイルを repo から自分で見つけられるかで決める。両方できるツール（oxlint・cspell・TypeScript・Prettier・markdownlint）は、repo の設定ファイルで正本を読み、包まずに動かす。どちらかができないツールを包む。除外ファイルを 1 つしか渡せない textlint・secretlint、repo の外の設定を読めない actionlint・zizmor、設定ファイルを重ねられない mypy・pytest・golangci-lint、coverage の閾値を持たない go test などがあたる。ruff は `pyproject.toml` の `extend` で正本を読めるので包まない。

| `dev-config` の後に書く名前 | 動かすツール | 足す引数 |
| --- | --- | --- |
| `actionlint` | actionlint | `-config-file dist/actionlint.yaml`（repo に `.github/actionlint.yaml` があればそちら） |
| `commitlint` | commitlint | `--config dist/commitlintrc.json` |
| `go-test` | go test | `-covermode=atomic -coverprofile=<一時ファイル> -coverpkg=./...`。coverage が 95% を下回れば 1 で終わる（「Go」を参照） |
| `golangci-lint` | golangci-lint の `run` | `--config dist/golangci.yml`（repo に `.golangci.yml` などがあれば渡さない。「Go」を参照） |
| `mise-tools` | なし（`dev-config` が自分で調べる） | mise を通さずに入れたツールを見つける（「mise」を参照） |
| `mypy` | mypy（`uv run --locked` を通す） | `--strict`（「Python」を参照） |
| `pytest` | pytest（`uv run --locked` を通す） | `--cov-branch --cov-fail-under=95`。`--cov=<パス>` が無ければ動かさない（「Python」を参照） |
| `markdownlint` | markdownlint-cli2 | `--config dist/markdownlint-cli2.mjs`（repo の `.markdownlint-cli2.mjs` も重ねて効く）。repo に `.markdownlint-cli2.mjs` があれば要らないが、plugin dev-config の hook が使うので残している |
| `npm-package-json-lint` | npm-package-json-lint | `--configFile dist/npmpackagejsonlintrc.json` |
| `secretlint` | secretlint | `--secretlintrc dist/secretlintrc.json --secretlintignore <除外>` |
| `textlint` | textlint | `--config dist/textlintrc.json --ignore-path <除外>` |
| `zizmor` | zizmor | `--offline --min-severity low --config dist/zizmor.yml`（repo に `.github/zizmor.yml` があればそちら） |

textlint と secretlint の除外は、repo に `.textlintignore`・`.secretlintignore` があれば、正本の除外の後ろにその行を足したファイルを渡す。無ければ正本の除外をそのまま渡す。両ツールとも除外ファイルを 1 つしか渡せないので、repo には正本に足したい行だけを書く。

`.textlintignore`・`.secretlintignore` は、コマンドを動かすディレクトリ（ふつうは repo のルート）に置く。`dev-config` コマンドはそのディレクトリのものだけを読むので、モノレポのパッケージに置いても、ルートで動かすときには効かない。

パスを直接渡す書き方（`--config node_modules/@takudev-works/dev-config/dist/...`）も、これまでどおり動く。

package.json の scripts には、次のように書く。

```json
{
  "scripts": {
    "validate": "run-p validate:*",
    "validate:format": "prettier --check .",
    "validate:markdown": "markdownlint-cli2 \"**/*.md\"",
    "validate:package-json": "dev-config npm-package-json-lint \"**/package.json\"",
    "validate:secrets": "dev-config secretlint \"**/*\"",
    "validate:spell": "cspell --no-progress \"**\"",
    "validate:text": "dev-config textlint \"**/*.md\""
  }
}
```

### lefthook

lefthook には、`dev-config` コマンドで正本を渡すコマンドを書く。

```yaml
glob_matcher: doublestar

commit-msg:
  commands:
    commitlint:
      run: pnpm exec dev-config commitlint --edit {1}

pre-commit:
  parallel: true
  commands:
    markdownlint:
      glob: '**/*.md'
      run: pnpm exec markdownlint-cli2 {staged_files}
    textlint:
      glob: '**/*.md'
      run: pnpm exec dev-config textlint {staged_files}
    oxlint:
      glob: '**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'
      run: pnpm exec oxlint {staged_files}
    prettier:
      run: pnpm exec prettier --check --ignore-unknown {staged_files}
    cspell:
      run: pnpm exec cspell --no-progress --no-summary --no-must-find-files {staged_files}
    secretlint:
      run: pnpm exec dev-config secretlint {staged_files}
    package-json:
      glob: '**/package.json'
      run: pnpm run validate:package-json
    shellcheck:
      glob: '**/*.{sh,bash}'
      run: shellcheck {staged_files}
    actionlint:
      glob: '.github/workflows/*.{yml,yaml}'
      run: pnpm exec dev-config actionlint {staged_files}
    zizmor:
      glob: '.github/workflows/*.{yml,yaml}'
      run: pnpm exec dev-config zizmor {staged_files}
```

shellcheck・actionlint・zizmor は npm のパッケージではないので、この repo の `dependencies` には入れられない。各 repo の `mise.toml` に、Node・pnpm・lefthook と一緒に入れる。シェルスクリプトがまだ無い repo にも入れておく。CI も、`mise.toml` にある版で検査する（「GitHub Actions の部品」を参照）。`[tasks.setup]` と `[tasks.validate]` は、「README」の「開発の準備」で使う。手元で日常的に使うコマンドも、`mise run <タスク>` で動かせるように `mise.toml` のタスクにまとめる（`[tasks.validate]` など）。CI も `mise run validate` を回すので、`[tasks.validate]` はすべての repo に置く。npm の script に無い検査（ほかの言語の検査など）は、`[tasks.validate]` に足す。

```toml
[tools]
node = "<版>"
pnpm = "<版>"
lefthook = "<版>"
actionlint = "<版>"
zizmor = "<版>"
shellcheck = "<版>"
gh = "<版>"

[tasks.setup]
description = "依存と git hook を入れる"
run = ["pnpm install --frozen-lockfile", "lefthook install"]

[tasks.validate]
description = "CI と同じ検査をする"
run = "pnpm run validate"
```

ワークフローを CI で検査するだけでなく lefthook でも止めるのは、CI まで待たずに直せて、CI を回し直さずに済むため。エディタの拡張は、actionlint には信頼できるものが無く、zizmor の公式の拡張は repo の外（`node_modules/@takudev-works/dev-config/dist`）の設定を見つけられないので使わない。

`glob_matcher: doublestar` は、`**/*.md` をルート直下の md にも一致させるため。lefthook の既定では `**` が 1 階層以上の意味になり、ルート直下のファイルが検査されない。

lefthook の設定そのものを共有しない（`extends` や `remotes` を使わない）のは、それらが repo の `lefthook.yml` より後に読まれて上書きするため。repo ごとの除外を `lefthook.yml` に書けなくなる。

### mise

開発に使う CLI は、手元でも CI でも mise で入れたものを使う。runner に初めから入っているツールは image が変わると版が変わり、`pnpm dlx` や `npx` は動かすたびに間接の依存の版が変わるため。

- 版は repo の `mise.toml` に書く。1 つのワークフローだけで使うものは、ワークフローの env に版を書き、`mise install` か `mise exec` で使ってよい。版の前の行に `# renovate: datasource=<種類> depName=<名前>` と書けば、Renovate が上げる
- ワークフローの job には `jdx/mise-action` の step を置く。使うツールだけを入れるなら、`install_args` に名前を書く
- npm のパッケージのうち、repo の依存に入れたものは `pnpm exec` で動かす
- `git`・`curl`・`bash` のような OS の基本のコマンドは対象にしない

`reusable-validate.yml` が `dev-config mise-tools` を動かし、次のものがあれば失敗にする。各 repo の設定は要らない。手元では `pnpm exec dev-config mise-tools` で確かめられる。

| 見るもの | 失敗にするもの |
| --- | --- |
| ワークフローと action、シェルのファイル、`package.json`、`lefthook.yml`、`mise.toml` | `pnpm dlx`、`npx`、`uvx`、`pip install`、`gem install`、`brew install`、`curl ... \| bash`、`setup-*` の action など、mise を通さない入れ方 |
| ワークフローと action の `run` | `node`、`python3`、`gh`、`jq` など主な CLI が、`mise.toml` に無いか、job に `jdx/mise-action` が無いもの |

目的があって残すときは、その行か前の行に `# mise-tools: ignore <理由>` と書く。理由が無いと効かない。スクリプトの中で使う CLI が `mise.toml` にあるかと、一覧に無い CLI は見つけられない。

### markdownlint

repo のルートに `.markdownlint-cli2.mjs` を置き、正本を読む。その repo だけで除外したいものは、`ignores` の後ろに足す。

```js
import base from '@takudev-works/dev-config/dist/markdownlint-cli2.mjs';

export default { ...base, ignores: [...base.ignores, 'python/reference/**'] };
```

足すものがなければ、`export { default } from '@takudev-works/dev-config/dist/markdownlint-cli2.mjs';` だけでよい。

markdownlint-cli2 も Cursor・VS Code の拡張（vscode-markdownlint）も、このファイルを repo のルートから自分で見つける。そのため、scripts と lefthook では `--config` を渡さずに動かす（`markdownlint-cli2 "**/*.md"`、`pnpm exec markdownlint-cli2 {staged_files}`）。`.vscode/settings.json` の `markdownlint.configFile` も要らない。

- JSONC の設定（`.markdownlint-cli2.jsonc`）にしないのは、JSONC では正本の `ignores` を読み込んで足せず、repo に除外の一覧を丸写しすることになるため
- 拡張は、ワークスペースを信頼しているときだけ JS の設定を読む。`.markdownlint-cli2.mjs` を直したら、Cursor・VS Code を再起動する（拡張が JS を読み込んだまま持つため）
- lefthook のように検査するファイルを直接渡しても、`ignores` の除外は効く
- `"**/*.md"` は `.github` のような `.` で始まるディレクトリの md も拾うので、それらを別に渡す必要はない
- dev-config を入れていないフォルダの md にも正本を当てたいときは、エディタのユーザー設定の `markdownlint.configFile` に `dist/markdownlint-cli2.mjs` を渡す。dotfiles が `~/.config/markdownlint/` にリンクしている。信頼していないワークスペースでは、拡張がこの JS を読まないので効かない

ルールは `default: true` ですべて有効にし、日本語の文書で誤検知が多いもの、書き方の好みでしかないものを無効にしている。

| ルール | 設定 | 理由 |
| --- | --- | --- |
| MD003 | `atx` | 見出しを `#` の形式にそろえる |
| MD013 | 無効 | 日本語と表が混ざると、行の長さの制限に必ず引っかかる |
| MD024 | 同じ階層だけ検査 | 別の節の下で同じ見出しを使うことはよくある |
| MD034 | 無効 | URL をそのまま書くことを許す |
| MD060 | 無効 | 日本語と数値が混ざる表では、詰めた書き方のほうが読みやすい |
| MD028、MD031、MD033、MD036、MD040、MD041、MD056 | 無効 | 書き方の好みの範囲で、検査する利点が小さい |

### textlint

日本語の文章を検査する。cspell は日本語を検査から外しているので、日本語はこちらで見る。

textlint は `.gitignore` を見ないので、`.venv` や `.ruby-lsp` のように手元にだけある依存の md も検査してしまう。そのため、どの repo でも検査しないものを `dist/textlintignore` で渡す。repo だけの除外は `.textlintignore` に書く（「dev-config コマンド」を参照）。

preset-ja-technical-writing のうち、次のルールを変えている。ほかは既定のまま使う。

| ルール | 設定 | 理由 |
| --- | --- | --- |
| sentence-length | 150 文字まで（既定は 100） | 表の行や、パスとコマンドを含む文が長くなりやすい |
| no-exclamation-question-mark | 無効 | Claude への指示や問いかけで `?` を使う |

prh の辞書（`dist/prh.yml`。元は `src/textlint/prh.yml`）は、今は空。表記を 1 つに決めた用語ができたら足していく。

### cspell

cspell だけは repo に `cspell.json` を置き、正本を `import` する。エディタの拡張が repo の設定ファイルを探すためと、repo ごとの単語を持たせるため。

```json
{
  "version": "0.2",
  "import": ["./node_modules/@takudev-works/dev-config/dist/cspell.json"],
  "ignorePaths": ["python/reference/**"],
  "words": ["<その repo だけの単語>"]
}
```

正本の `ignorePaths` は `globRoot` を `${cwd}` にしているので、取り込んだ repo のルートから見たパスとして効く。

検査の対象はすべてのファイル（`cspell "**"`）にする。cspell は TypeScript・Python・Ruby・シェルなど、ファイルの種類ごとの辞書を拡張子に応じて自動で使うので、コードを検査しても誤検知は少ない。バイナリ、`.gitignore` で除外したファイル、正本の `ignorePaths` に当たるファイルは読み飛ばす。

手元だけの設定ファイル（`.claude/settings.local.json`、`.env.local` など、名前が `.local` か `.local.<拡張子>` で終わるもの）は、正本の `ignorePaths` で外している。cspell が読むのは repo の `.gitignore` だけで、全体の gitignore（`core.excludesFile`）で除外していても検査してしまうため。

lefthook では `--no-must-find-files` を付ける。コミットしたファイルがすべて読み飛ばされる（画像だけをコミットしたときなど）と、付けないと「対象が無い」として失敗する。

日本語は、ひらがな・カタカナ・漢字を `ignoreRegExpList` で検査から外している。cspell には日本語の辞書がない。

### secretlint

repo だけの除外は `.secretlintignore` に書く。`dev-config secretlint` が正本の除外の後ろに足して渡す（「dev-config コマンド」を参照）。

手元だけの設定ファイルのうち、`.claude/settings.local.json` だけは正本の除外で外している。Claude Code がコマンドの承認の履歴を書くファイルで、接続文字列を含みうる。secretlint は全体の gitignore（`core.excludesFile`）を読まない。`.env.local` などを外さないのは、誤ったコミットを検査で見つけるため。

### TypeScript

repo の `tsconfig.json` から正本を `extends` し、`include` や `lib`、`types` など repo ごとのものだけを書く。TS か、型を検査したい JS があれば、`"validate:type": "tsc"` を足す。

```json
{
  "extends": "@takudev-works/dev-config/dist/tsconfig.json",
  "compilerOptions": { "types": ["node"] },
  "include": ["scripts/**/*.ts"]
}
```

### oxlint

repo の `oxlint.config.mts` で正本を `extends` に渡し、repo だけの除外や設定を足す。`"validate:lint": "oxlint"` で動かす。

```ts
import { defineConfig } from 'oxlint';
import base from '@takudev-works/dev-config/dist/oxlint.mjs';

export default defineConfig({
  extends: [base],
  ignorePatterns: [...(base.ignorePatterns ?? []), 'python/**']
});
```

`ignorePatterns` に正本の一覧を展開するのは、oxlint の `extends` が正本の `ignorePatterns` を引き継がないため。repo だけの除外がなければ、`ignorePatterns: base.ignorePatterns ?? []` と書く。`.oxlintrc.json` にしないのは、JSON の設定では `extends` がファイルのパスしか受け付けず、package から正本を読めないため。

正本では `correctness` 分類のルールを `error` にし、型情報を使うルール（`typeAware`）も有効にする。型情報は、検査するファイルにいちばん近い `tsconfig.json` から `oxlint-tsgolint` が読む。Prettier と重なる書式のルールは `correctness` に無いため、ESLint での `eslint-config-prettier` に当たるものは要らない。

React や Expo のようにほかの plugin が要る package では、その package の `oxlint.config.mts` で正本を `extends` に渡し、`ignorePatterns` に正本の一覧を展開したうえで、`plugins` と `rules` を足す。oxlint は検査するファイルにいちばん近い設定ファイルだけを使い、上の階層の設定とは混ぜない。そのため、モノレポの中の package の設定でも正本を `extends` に渡す必要がある。`plugins` は、`extends` に渡した設定と足した設定の和になる。一方、`options.typeAware` は repo のルートの設定にだけ効くため、package の設定では変えない。

```ts
import { defineConfig } from 'oxlint';
import base from '@takudev-works/dev-config/dist/oxlint.mjs';

export default defineConfig({
  extends: [base],
  ignorePatterns: base.ignorePatterns ?? [],
  plugins: ['react', 'react-perf', 'jsx-a11y', 'import']
});
```

コードの中でルールを止めるときは、`// oxlint-disable-next-line <ルール>` を使い、理由をコメントに書く。

### Vitest

TS のある repo にはテストを書き、coverage の閾値（4 つの指標すべてで 95%）を守る。repo の `vitest.config.mts` で正本を読み、repo だけの除外や設定を足す。`vitest.config.ts` にしないのは、package.json に `"type": "module"` の無い repo では、Vite が「ESM を CommonJS として読んでいる」と警告するため。

```ts
import { defineConfig } from 'vitest/config';
import { coverage } from '@takudev-works/dev-config/dist/vitest.config.mjs';

export default defineConfig({
  test: {
    coverage: { ...coverage, exclude: [...coverage.exclude, 'src/routeTree.gen.ts'] }
  }
});
```

足すものがなければ、`export { default } from '@takudev-works/dev-config/dist/vitest.config.mjs';` だけでよい。TS から読むときの型の定義（`dist/vitest.config.d.mts`）は、ビルドで作られる。

正本は、`src/` のような置き場所に絞らず、すべての TS を数える。置き場所は repo ごとに違い、絞ると、絞った外にテストの無いコードを足しても数字に出ないため。数えないのは、テスト（`*.test.*`・`*.spec.*`）、型の定義、設定ファイル（`*.config.*`）、テスト用のディレクトリ（`test/`・`tests/`・`__tests__/`）、どの repo でも検査しないディレクトリ（ほかのツールの除外と同じ一覧）。

- 処理は import できる関数に置いてテストし、CLI の入口（`bin/` や `scripts/` のような、外の世界とのやり取りと `process.exit` だけのファイル）は薄くして、repo の `exclude` で外す。外すときは、なぜ外すかを設定ファイルのコメントに書く
- 子プロセスとして動かしてテストしても、coverage には数えられない。数えたい処理は、テストから関数として呼ぶ
- 入口と処理を 1 つのファイルに書くときは、入口の部分（`if (import.meta.main) { … }` など）だけを `/* v8 ignore start */`・`/* v8 ignore stop */` で外し、理由をコメントに書く

### Python

Python のある repo では、ruff で lint と書式を、mypy で型を検査し、pytest でテストを回して coverage の閾値（95%）を守る。

- ruff・mypy・pytest・pytest-cov は、project の uv の開発用の依存（`[dependency-groups]` の `dev`）に入れ、`uv.lock` で版を固定する。言語ごとのツールはその言語の道具で入れ、`mise.toml` では入れない。`dev-config mypy`・`dev-config pytest` は、`uv run --locked` を通して動かす
- repo の `pyproject.toml` の `[tool.ruff]` に、`extend` で正本へのパスを書いて読む。ruff もエディタの拡張も `pyproject.toml` から設定を見つけるので、包まずに `uv run --locked ruff` で動かす
- mypy は設定ファイルを重ねられないので、`dev-config mypy` が正本の厳しさ（`--strict`）を引数で渡す。mypy は引数を設定ファイルの全体の設定より優先し、module ごとの設定（`[[tool.mypy.overrides]]`）は引数より優先する。repo の `pyproject.toml` には、`python_version`・除外・module ごとの例外だけを書く
- `dev-config pytest` は、`--cov-branch --cov-fail-under=95` を足す。測る置き場所は repo ごとに違うので、`--cov=<パス>` で渡す。渡さないと動かさずに終わる。後ろに `--cov-fail-under=<値>` を書けば、repo の閾値に置き換わる。置き換えるときは、なぜ置き換えるかを書く

```toml
# pyproject.toml
[tool.ruff]
extend = "node_modules/@takudev-works/dev-config/dist/ruff.toml"

[tool.ruff.lint.isort]
known-first-party = ["<package>"]

[tool.mypy]
python_version = "<版>"
```

`extend` のパスは、`pyproject.toml` のあるディレクトリから見た相対パスで書く（`python/pyproject.toml` なら `../node_modules/...`）。正本の `ruff.toml` には、除外のようなパスの設定を書かない。`extend` で読んだ設定のパスは、正本の置き場所から解かれ、repo のファイルに効かないため。除外は repo の `pyproject.toml` の `extend-exclude` に書く。

Python の検査は、package.json の scripts ではなく `mise.toml` のタスクに書く。package.json の scripts には Node のツールだけを置く。uv には名前を付けたコマンドを動かす仕組みが無いので、言語をまたいで検査を束ねるのは mise に任せる。`[tasks.validate]` は `depends` で `validate:*` のタスクをまとめ、mise が並べて動かす。npm の script の `validate` は、`validate:npm` のタスクから呼ぶ。`dev-config` コマンドを呼べるよう、`[env]` の `_.path` に `node_modules/.bin` を足す。`pyproject.toml` が repo の直下に無ければ、タスクの `dir` にそのディレクトリを書く。

```toml
[tools]
python = "<版>"
uv = "<版>"

[env]
_.path = ["{{config_root}}/node_modules/.bin"]

[tasks.validate]
description = "CI と同じ検査をする"
depends = ["validate:*"]

[tasks."validate:npm"]
run = "pnpm run validate"

[tasks."validate:python-format"]
run = "uv run --locked ruff format --check"

[tasks."validate:python-lint"]
run = "uv run --locked ruff check"

[tasks."validate:python-test"]
run = "dev-config pytest --cov=src"

[tasks."validate:python-type"]
run = "dev-config mypy src"
```

### Go

Go のある repo では、golangci-lint で lint と書式を検査し、go test でテストを回して coverage の閾値（95%）を守る。

- Go と golangci-lint は、各 repo の `mise.toml` に版を書いて入れる。golangci-lint は、言語の道具（`go.mod` の `tool`）で入れない。golangci-lint の公式の文書が、`go install` や `tool` で入れることを勧めず、配られているバイナリで入れるよう書いているため。`tool` で入れると、golangci-lint の依存が project の依存を書き換え、試されていない組み合わせでビルドされる
- golangci-lint には別の設定を読み込む仕組みが無いので、`dev-config golangci-lint` が `run --config` で正本を渡す。repo に `.golangci.yml`（`.yaml`・`.toml`・`.json` も）があれば正本を渡さず、repo の設定で置き換える。置き換えるときは、正本を写してから直す
- 正本は、golangci-lint の既定（`standard`）に、bodyclose・contextcheck・errorlint・exhaustive・gosec・modernize・nilerr・noctx・nolintlint・usestdlibvars を足す。`//nolint` には、対象のルールと理由を書く。書式は gofmt と goimports で検査し、`golangci-lint run` が lint と一緒に回す。直すときは `dev-config golangci-lint --fix` を使う
- 公開の名前にコメントを求めるルール（revive の該当するルール・godot・godoclint）は入れない。コードコメントには「なぜそうしないか」だけを書くため
- 正本はパスを `go.mod` のあるディレクトリから解く（`run.relative-path-mode: gomod`）。既定の `cfg` では、正本の置き場所から解かれ、repo のファイルに効かないため
- go test には coverage の閾値の設定が無いので、`dev-config go-test` が coverage を測り、95% を下回れば 1 で終わる。既定では `-coverpkg=./...` ですべてのパッケージを測る。`main` のような入口は処理を薄く保ち、`-coverpkg` で測るパッケージを渡して外す（`-coverpkg=./internal/...` など）。パッケージを書かなければ `./...` を回す。パッケージは `./` から書く
- `--cov-fail-under=<値>` を書けば、repo の閾値に置き換わる（go test には渡さない）。置き換えるときは、なぜ置き換えるかを書く

```toml
[tools]
go = "<版>"
golangci-lint = "<版>"

[env]
_.path = ["{{config_root}}/node_modules/.bin"]

[tasks.validate]
description = "CI と同じ検査をする"
depends = ["validate:*"]

[tasks."validate:npm"]
run = "pnpm run validate"

[tasks."validate:go-lint"]
run = "dev-config golangci-lint ./..."

[tasks."validate:go-test"]
run = "dev-config go-test -coverpkg=./internal/..."
```

### Prettier

package.json の `"prettier"` に `@takudev-works/dev-config/dist/prettierrc.json` を書いて正本を読ませる。CLI もエディタの拡張も、ここから設定を見つける。repo に `.prettierrc` は置かない。

Markdown は整形しない。Prettier は表の列を必ず揃えるが、日本語と数値が混ざる表は詰めた書き方のほうが読みやすい（markdownlint の MD060 を無効にしているのと同じ理由）。正本の `overrides` で `*.md` に `requirePragma` を付け、`@format` の印がある md だけを整形の対象にしている。md の検査は markdownlint に任せる。

除外は repo の `.gitignore` と `.prettierignore` に従う。lock ファイルなど Prettier が形式を知らないファイルは、`--ignore-unknown` で読み飛ばす。

### Renovate

repo の `renovate.json` で preset を読み、repo だけの事情（base のブランチ、ランタイムの制約、特定のパッケージの上限など）だけを書く。

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>takudev-works/dev-config//dist/renovate#<タグ>"]
}
```

`github>takudev-works/dev-config//dist/renovate#<タグ>` は、この repo のそのタグの `dist/renovate.json` を指す（Renovate は preset の名前に `.json` を付けたファイルを読む）。Renovate は GitHub の上で repo を読み、`pnpm install` をしないので、`node_modules` の中のものは読めない。そのため、パスではなくタグで、ほかの正本と同じ版を読ませる。`<タグ>` は package.json の dev-config と同じタグにする。

この repo の `renovate.json` だけは、タグを付けずに main の `dist/renovate.json` を読む。この repo 自身は、ほかのツールでも手元の `dist/` の正本で検査するため（「この repo の開発の準備」を参照）。

| 設定 | 中身 |
| --- | --- |
| 実行の時間 | 平日の 9 時より前（日本時間）。lock ファイルの更新は月曜の 9 時より前 |
| PR | ラベル `dependencies`、担当は `t-i-0414`（レビュアーは各 repo の CODEOWNERS で付く）、コミットメッセージの頭に `chore:`、同時に開く PR は 5 本まで |
| 上げ方 | 公開から 7 日たった版だけを上げる。範囲指定（`^` など）の下限も上げる |
| まとめ方 | npm・Python・Go・GitHub Actions・mise・Terraform のそれぞれで、major 以外を 1 本の PR にまとめる。mise の Terraform は Terraform の PR に入れる。`required_version` と別の PR になると、`required_version` を上げた PR の CI が古い Terraform で動いて落ちるため |
| major | 承認を待たずに、依存ごとに 1 本ずつ PR を出す。同じ monorepo の package（`vitest` と `@vitest/coverage-v8` など）は、`config:recommended` の決まりで 1 本にまとまる |
| `@takudev-works/dev-config` | 自分たちで出すので、7 日待たない。package.json の版、再利用できるワークフローの呼び出し先の SHA、`renovate.json` の preset のタグを 1 本の PR で上げる |
| Go の module | 上げたあとに `go mod tidy` を回す。major で import のパスが変わるときは、コードの import も書き換える |
| 自動の merge | major 以外の更新と lock ファイルの更新は、必須でないものも含めてすべての check が通ったら、Renovate が次に動いたときに merge する。major と脆弱性の PR は人が merge する |
| digest と lock ファイルの更新の待ち日数 | `minimumReleaseAgeBehaviour` を `timestamp-optional` にする。この 2 つには公開日時が渡らず、既定のままだと check `renovate/stability-days` がずっと pending になり、自動で merge されないため（[Renovate の issue 45236](https://github.com/renovatebot/renovate/issues/45236)）。digest は、PR を作る前に、対応する版の公開日時で 7 日待つ |
| 脆弱性の PR | ラベルを `security` にする。公開から 7 日待たずに出るので、自動では merge しない |

1Password CLI（`op`）は、各 repo の `mise.toml` に入れず、Homebrew の cask `1password-cli` で入れる。mise の `op` は Renovate が版を調べる先を持たず、上げられないため。

設定の検査（`renovate-config-validator`）は依存が大きいので、`pnpm run validate` には入れない。renovate の版はワークフローの `RENOVATE_VERSION` に固定し、preset の `customManagers:githubActionsVersions` で Renovate に上げさせる。`src/renovate/` か `renovate.json` が変わった PR でだけ、`.github/workflows/renovate-config.yml` で、ビルドした `dist/renovate.json` と `renovate.json` を検査する。動くかどうかがファイルの変更で決まるので、必須の check にはしない。各 repo では回さない。設定に誤りがあれば、Renovate がその repo の Dependency Dashboard か issue で知らせ、更新を止める。

### npm-package-json-lint

どの repo にも当てはまるものだけを検査する: 各プロパティの型、`name` と `version` の書式、`name` が `@takudev-works/` で始まること、`private: true`（間違えて npm に公開しないため）、プロパティと依存の重複、依存のアルファベット順。

`name` を `@takudev-works/` で始めるのは、takudev-works の package を、ほかの package と名前で取り違えないようにするため。モノレポの中の package も同じにする（`@takudev-works/<repo>-<名前>`）。依存の書き方（`^` と固定のどちらにするか、git の依存にするか）は repo ごとに事情が違うので検査しない。

`"**/package.json"` で渡すと、`node_modules` の中は自動で除外される。ファイルのパスを直接渡すとディレクトリとして扱われて失敗するので、lefthook でも package.json が変わったときに `validate:package-json`（repo のすべての package.json）を動かす。

### commitlint

Conventional Commits の形（`feat: …` など）を検査する。手元では lefthook の `commit-msg` でコミットメッセージを、CI では `reusable-validate.yml` で PR のタイトルと PR のコミットメッセージを検査する。`subject-case`（subject の大文字・小文字の書き方）は検査しない。subject は日本語で書くので、この規則は `README を直す` や `TypeScript を上げる` のように固有名詞で始まる subject を落とすだけになるため。

### CODEOWNERS

repo の `.github/CODEOWNERS` に `* @t-i-0414` を書く。Renovate や Claude が出す PR にも、自動でレビュアーが付く。CODEOWNERS はほかのファイルを読み込めず、組織全体に置く仕組みも無いので、この repo からは配れない。各 repo に置く。

### README

repo の README に「開発の準備」の節を置き、手元で最初に実行することを書く。`mise run setup` と `mise run validate` は、`mise.toml` の `[tasks.setup]` と `[tasks.validate]`（「lefthook」を参照）を動かす。repo だけの準備（認証、DB、`.env` など）があれば、この後ろに足す。

````markdown
## 開発の準備

手元では次の順に実行する。

```sh
mise trust         # mise.toml を信頼する（信頼済みなら何もしない）
mise install       # mise.toml の版の Node、pnpm、lefthook、actionlint、zizmor、shellcheck、gh を入れる
mise run setup     # 依存と git hook を入れる
mise run validate  # CI と同じ検査
```

前もって `mise` を入れておく（入れ方は https://mise.jdx.dev/getting-started.html ）。ほかのタスクは `mise tasks` で一覧できる。
````

## GitHub Actions の部品

再利用できるワークフロー（`workflow_call`）を置いている。各 repo は、いつ動かすかと呼び出し先だけを書く。runner や action の版、条件はここで一元管理する。

| ワークフロー | 中身 |
| --- | --- |
| `.github/workflows/reusable-validate.yml` | mise で repo の `mise.toml` の版の Node と pnpm などを入れ、`pnpm install --frozen-lockfile` と `mise run validate` を回す。root の `mise.toml` に `monorepo_root = true` があれば、`mise install --monorepo` で各 app の `mise.toml` のツールも入れる。その前に、repo の `.github/workflows` を actionlint と zizmor で、シェルスクリプトを shellcheck で検査し、mise を通さないツールを `dev-config mise-tools` で探す。PR では、PR のタイトルと PR のコミットメッセージも commitlint で検査する |
| `.github/workflows/reusable-claude.yml` | issue や PR のコメントの `@claude` で Claude Code を動かす。書き手が repo の OWNER・MEMBER・COLLABORATOR のときだけ動く |
| `.github/workflows/reusable-dev-env-review.yml` | Claude Code に repo の開発環境と文書を見直させ、直したほうがよいものを PR で出させる。見るものは「開発環境と文書の見直し」にある |
| `.github/workflows/reusable-refactor.yml` | Claude Code に、振る舞いを変えずにコードを読みやすく直せるところを探させ、PR で出させる。見るものは「リファクタ」にある |

```yaml
# .github/workflows/org-requirements.yml
name: Org Requirements

on:
  pull_request:
    types: [opened, edited, reopened, synchronize]
  push:
    branches: [main]

jobs:
  dev-config:
    uses: takudev-works/dev-config/.github/workflows/reusable-validate.yml@<タグのコミットの SHA> # <タグ>
    permissions:
      contents: read
```

```yaml
# .github/workflows/claude.yml
name: Claude

on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
  pull_request_review:
    types: [submitted]
  issues:
    types: [opened]

jobs:
  claude:
    uses: takudev-works/dev-config/.github/workflows/reusable-claude.yml@<タグのコミットの SHA> # <タグ>
    secrets:
      ORG_CLAUDE_CODE_OAUTH_TOKEN: ${{ secrets.ORG_CLAUDE_CODE_OAUTH_TOKEN }}
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
      actions: read
```

```yaml
# .github/workflows/dev-env-review.yml
name: Dev env review

on:
  schedule:
    # 日本時間（毎月 1 日 9:00）で書かないのは、schedule の cron が UTC で動くため
    - cron: '0 0 1 * *'
  workflow_dispatch:

jobs:
  dev-env-review:
    uses: takudev-works/dev-config/.github/workflows/reusable-dev-env-review.yml@<タグのコミットの SHA> # <タグ>
    secrets:
      ORG_CLAUDE_CODE_OAUTH_TOKEN: ${{ secrets.ORG_CLAUDE_CODE_OAUTH_TOKEN }}
    permissions:
      contents: write
      pull-requests: write
      id-token: write
```

```yaml
# .github/workflows/refactor.yml
name: Refactor

on:
  schedule:
    # 日本時間（毎月 15 日 9:00）で書かないのは、schedule の cron が UTC で動くため
    - cron: '0 0 15 * *'
  workflow_dispatch:

jobs:
  refactor:
    uses: takudev-works/dev-config/.github/workflows/reusable-refactor.yml@<タグのコミットの SHA> # <タグ>
    secrets:
      ORG_CLAUDE_CODE_OAUTH_TOKEN: ${{ secrets.ORG_CLAUDE_CODE_OAUTH_TOKEN }}
    permissions:
      contents: write
      pull-requests: write
      id-token: write
```

- 呼び出し先は、タグのコミットの SHA に `# <タグ>` を添えて固定する（「使い方」のコマンドで分かる）。この形なら Renovate が SHA とタグを一緒に更新できる
- 組織の secret `ORG_CLAUDE_CODE_OAUTH_TOKEN` だけを名前で渡す。`secrets: inherit` にしないのは、呼ばれる側にほかの secret まで渡るため（`secrets: inherit` のままの repo も動く）
- 呼び出す側の job に書いた権限が上限になるので、`permissions` は呼び出す側に書く
- Claude Code を動かすワークフローには `id-token: write` が要る。`claude-code-action` が、Claude の GitHub App のトークンを OIDC で取るため。無いと「Could not fetch an OIDC token」で失敗する
- `claude.yml` には `actions: read` も要る。Claude が PR の CI の結果とログを読むため。無いと、CI が落ちた理由を聞いてもログを読めず、差分から推測するしかない。呼ばれる側が求める権限を呼ぶ側が持っていないと、ワークフローが起動時に失敗するので、呼ぶ側を先に足してから、呼ばれる側の版を上げる
- PR のタイトルと、PR の base から head までのコミットメッセージも検査する。squash で merge すると PR のタイトルが、merge commit で merge すると PR のコミットメッセージが、そのまま既定のブランチに入るため。lefthook を通らないコミット（`--no-verify`、GitHub の画面での編集）も CI で止まる。merge commit（`Merge ...`）は commitlint が無視する。タイトルを直したときにも検査し直すように、`pull_request` の `types` に `edited` を入れる。閉じた PR を編集したときは検査しない
- `.github/workflows` を actionlint と zizmor で検査する
  - actionlint は、ワークフローの構文、`${{ }}` の式、`needs`・`steps` の参照、action の入力の名前などの誤りを見る。`run:` のシェルは shellcheck で検査する
  - zizmor は、権限の広さ、checkout の資格情報の残し方、外から入る値の `run:` への埋め込みなど、セキュリティ上の問題を見る
- git で管理しているシェルスクリプト（`*.sh`・`*.bash`）を shellcheck で検査する。意図してそう書いているところは、理由をコメントに書き、その行の前に `# shellcheck disable=<番号>` を付ける
- 設定は `dist/actionlint.yaml`（Blacksmith の runner のラベル）と `dist/zizmor.yml` を使う。repo に `.github/actionlint.yaml`・`.github/zizmor.yml` があれば、そちらを使う。lefthook と同じ `dev-config actionlint`・`dev-config zizmor` で動かすので、設定の選び方と引数は手元と CI で同じになる
- repo の `.github/zizmor.yml` は、正本に重ねるのではなく置き換える。置くときは、正本の `rules`（`self-repository` の無効化と、`dangerous-triggers` で `claude.yml` を外すもの）も写す
- ワークフローは `node_modules/@takudev-works/dev-config/dist/` の `cli.mjs` を動かすので、呼び出し先と package.json の dev-config は、どちらも v8 以上にそろえる。呼び出し先の SHA と package.json の版は、Renovate がそろえて上げる
- actionlint・zizmor・shellcheck は、repo の `mise.toml` にある版を使う（手元の lefthook と同じ版にするため）。無ければ `reusable-validate.yml` の env の版を使う。どちらの版も Renovate が上げる。actionlint にも、runner の shellcheck ではなくこの版を使わせる
- zizmor の指摘を、目的上そのままにするときは、理由をコメントに書き、指摘の行に `# zizmor: ignore[<指摘の名前>]` を付ける。`run: |` の中のシェルに書いても効かないので、`run: |` の行に付ける
- 呼び出したワークフローの check の名前は `<呼び出す側の job> / <呼ばれる側の job>`（`dev-config / validate`）になる。組織の ruleset `dev-config` が、既定のブランチへの merge にこの check の合格を求める。画面には、ワークフロー名を頭に付けた `Org Requirements / dev-config / validate` と出る
- 組織の ruleset は `dev-config` と `dev-config-review` の 2 つで、全 repo の既定のブランチと `main`・`staging`・`develop` にかかる。`dev-config` は、この check のほかに force push と削除の禁止を求める。`dev-config-review` は、承認 1 件、CODEOWNERS のレビュー、push で古い承認を取り消す、会話の解決、merge 方法は merge と squash を求める。組織の Owner は PR を merge するときにどちらも迂回できるので、自分の PR は迂回して merge する。Renovate は `dev-config-review` だけを迂回できる。repo だけの検査は、repo の ruleset で必須の check にせず、その repo の `validate:*` に足す。repo の ruleset を作ると、守るブランチと迂回できる人を組織の ruleset と 2 か所で持つことになるため

## 開発環境と文書の見直し

`dev-env-review.yml` を置いた repo では、その `schedule` で `reusable-dev-env-review.yml` が動く（ひな形では毎月 1 日 9:00、日本時間）。Claude Code は repo の開発環境と文書を読み、直したほうがよいものを見つけたら PR を 1 本出す。PR にはラベル `dev-env-review` が付く。前回の PR が開いたままなら、その PR の branch へ足し、新しくは作らない。閉じたまま merge しなかった PR の提案は、断ったものとして出し直さない。

Claude Code は、この節を `node_modules/@takudev-works/dev-config/README.md` から読む。そのため、見るものを変えたときは版を出し、各 repo の dev-config が上がってから効く。

見るものは次のとおり。

- README の「開発の準備」やタスクの説明と、`mise.toml`・package.json・スクリプトの中身が合っているか
- この README のひな形（`mise.toml` の `setup`・`validate` のタスク、`lefthook.yml`、呼び出すワークフロー）からずれていないか。repo の事情でずらしているものは直さない
- 手で打つ決まったコマンドのうち、mise のタスクにまとまっていないもの（README に書いた手順など）
- 新しいマシンで最初から順に実行すると止まりそうな手順
- ファイルに平文で置かれた秘密の値。1Password の参照（`op://`）と `op run` に移す
- README・コードコメントが、名前の変わったものや無くなったもの（パス、コマンド、ツール）を指していないか

次のものは、ほかの仕組みが見ているので見ない。

- 依存とツールの版（Renovate）
- 正本と重なる設定（「正本と各 repo の重なりを片付ける」）
- Claude の設定（CLAUDE.md、`.claude/`。手元の定期タスク「毎週の整合性チェック」）
- 手元のマシンの状態（GitHub Actions からは見えない）
- コードの書き方（「リファクタ」）

## リファクタ

`refactor.yml` を置いた repo では、その `schedule` で `reusable-refactor.yml` が動く（ひな形では毎月 15 日 9:00、日本時間）。Claude Code はコードとテストを読み、振る舞いを変えずに読みやすく直せるところを見つけたら PR を 1 本出す。PR にはラベル `refactor` が付く。開いている PR と閉じた PR の扱いは「開発環境と文書の見直し」と同じ。ひな形では、見直しと PR が重ならないように日をずらしている。

見るものは次のとおり。

- 同じ処理が何か所にも書かれているところ
- 使われていないコード、export、依存
- 長すぎる関数やファイル、深い入れ子の条件分岐
- 周りのコードと違う名前の付け方や書き方
- 型を弱めているところ（`any`、不要な型の主張など）

守ることは次のとおり。

- 振る舞いを変えない。`pnpm run validate`（テストを含む）が通ることを確かめ、テストで守られていないところは直さない
- 1 回の PR は、効果の大きいものから数件に絞る。直したものごとに理由を書く
- コードコメントは組織の決まりに従い、書くのは「なぜそうしないか」だけにする

次のものは見ない。

- 振る舞いを変える改善や機能の追加
- 文書と開発環境（「開発環境と文書の見直し」）、依存の版（Renovate）
- フレームワークが決めている書き方

## 正本と各 repo の重なりを片付ける

手元の Mac の Claude の定期タスク「毎週の整合性チェック」が、毎週月曜に takudev-works の repo を読んで次の 2 つを探し、報告する。PR は、人が報告に返事をしたあとに出す。

- 2 つ以上の repo に同じ内容で書かれていて、正本に寄せられる設定
- dev-config を入れている各 repo に書かれていて、その repo が使っている版の正本と重なる設定

dev-config の main ではなく各 repo が使っている版と比べるのは、正本にまだ入っていないものを消すと、その repo の検査が落ちるため。そのため、正本に寄せた設定を各 repo から消すのは、寄せる PR を merge してタグを打ち、各 repo がその版を入れた後になる。

## 名前の付け方

屋号は `Taku.dev`。屋号まわりの名前は、Taku.dev として名乗る名前か、制作に使うツールの中の名前かで使い分ける。

| 区分 | 使う名前 | 対象の例 |
| --- | --- | --- |
| Taku.dev として名乗る名前 | `Taku.dev` | 名刺、請求書、サイト、アプリストアのデベロッパー名、claude.ai の組織名 |
| 制作に使うツールの中の名前 | `takudev-works` | GitHub の org、Cloudflare のアカウント名、Vercel のチーム、Canva のチーム、Figma のチームなど |
| 記号を使えない識別子 | `takudev` | メールドメイン（takudev.net）、Google Workspace のドメイン |

- 名乗る名前は屋号の表記どおり `Taku.dev` と書く。`takudev` や `Takudev` と書かない
- 制作に使うツールのチーム名は、お客さんを招待したりファイルを共有したりして相手に見えても、`takudev-works` にする
- 制作に限らず事業全体で使うツールの組織名（claude.ai など）は、名乗る名前として `Taku.dev` にする
- ドメインや ID のように `.` を使えない、または使うと別の意味になるところは `takudev` にする
- ドメインは takudev.net のまま使う。takudev-works.net には移さない
- GitHub の org は、名前を変えると URL や連携の設定に影響が出るので、`takudev-works` のまま長く使う

## 変更の流れ

変更は PR で出す。版を上げるときは、PR で package.json の `version` を上げる。merge すると `.github/workflows/release-tag.yml` が、そのコミットに同じ版のタグ（`v` に版を付けたもの）を打ち、前のタグからの PR を並べた GitHub Release を作る。各 repo の Renovate の PR に、この変更点が載る。その版のタグがもうあれば何もしない。タグは手で打たない。各 repo は Renovate などでタグを更新する。

Renovate の PR のように版を上げずに merge した変更も各 repo に届くように、`.github/workflows/release-pr.yml` が平日 9:00（日本時間）に、版を上げる PR を `chore/release` のブランチで出す。Renovate も平日に動くので、それに合わせている。前のタグから差分が無い日は出さない。上げる版は、前のタグからのコミットの型で決める。`feat` があれば minor、それ以外は patch を上げる。破壊的変更（`!` や `BREAKING CHANGE`）があるときは PR を出さず、開いている PR も閉じる。major の版は人が上げる。PR がもう開いていれば、その日の main で作り直す。merge は人が行い、merge すると上の `release-tag.yml` がタグと GitHub Release を作る。PR を出すのは組織の GitHub App `takudev-dev-config`（権限と secret は `docs/architecture/workflows.md` を参照）。`GITHUB_TOKEN` で作った PR では、書き込みの権限を持つ人が承認するまで CI が動かず、必須の check が付かないため（[GitHub の文書](https://docs.github.com/en/actions/concepts/security/github_token)）。

v3.1.0 と v4.0.0 のタグは、package.json の版が `3.0.0` のまま打った。各 repo がタグのコミットの SHA を参照しているので、打ち直していない。

## この repo の開発の準備

この repo の構成は `docs/architecture/` に、構成について決めたことと理由は `docs/adr/` にある。

この repo 自身も正本で検査する。oxlint・markdownlint と `dev-config` コマンドで動かすツールは `dist/` の正本を、Prettier・TypeScript・cspell・Vitest は `src/` の正本を読む。正本そのものの中身は `test/` で検査する（どの repo でも検査しないディレクトリが 6 つのツールの除外でそろっていること、commitlint が日本語の subject を通すこと、各 repo の書き方で `dist/` の型が通ることなど）。テストの coverage も、ルートの `vitest.config.mts` で正本を読んで測り、各 repo と同じ閾値（4 つの指標すべてで 95%）を守る。`src/cli/cli.mts` は、テストが子プロセスで dist の `cli.mjs` を動かして確かめていて、子プロセスは測れないので数えない。ビルドの手順（`scripts/`）もテストし、数える。各 repo が呼ぶワークフローの正本なので、`.github/workflows` も actionlint と zizmor で検査する（`validate:workflows`）。

### ビルド

`src/` の TS（`*.mts`）を `tsc` で JS（`*.mjs`）と型の定義（`*.d.mts`）にし、`src/` の tool ごとのディレクトリにあるほかのファイル（JSON・YAML・除外ファイル）と一緒に、`dist/` の直下に平らに並べる。名前の重なるファイルがあれば、ビルドを止める。`src/` を変えたら `mise run build` を実行し、`dist/` も一緒にコミットする。

- `dist/` をコミットするのは、各 repo が git の依存として入れるときに、package manager が依存の `prepare` を動かすとは限らないため（pnpm は、`allowBuilds` で許していない依存の install script を動かさない）。入れるときにビルドできない
- `scripts/` の TS は、Node が型を取り除いてそのまま動かす。そのため、`scripts/` の中の import には `.mts` を付ける（Node は `.mjs` から `.mts` を探さない）
- `validate:build` が一時ディレクトリにビルドし直し、`dist/` と違えば落ちる。lefthook も、`src/`・`dist/`・`scripts/`・`tsconfig.build.json` を変えたコミットで同じ検査をする
- 型の定義は、各 repo が import するもの（oxlint・markdownlint・Vitest の正本）にだけ置く。`src/cli/` のものは `dev-config` コマンドとして動かすだけなので置かない
- `dist/` は Prettier の対象から外している（`tsc` の出力の書式は Prettier と違う）。oxlint・cspell などは、正本の除外に `dist` があるので対象にならない

手元では次の順に実行する。

```sh
mise trust         # mise.toml を信頼する（信頼済みなら何もしない）
mise install       # mise.toml の版の Node、pnpm、lefthook、actionlint、zizmor、shellcheck、gh、jq を入れる
mise run setup     # 依存と git hook を入れる
mise run validate  # CI と同じ検査
```

前もって `mise` を入れておく（入れ方は https://mise.jdx.dev/getting-started.html ）。ほかのタスクは `mise tasks` で一覧できる。
