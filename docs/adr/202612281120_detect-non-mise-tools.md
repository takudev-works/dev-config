# mise を通さずに入れたツールを、CI で見つけて止める

2026-12-28 に決めた。

## 決めたこと

- 開発に使う CLI は、手元でも CI でも mise で入れる。版は repo の `mise.toml` に書く。1 つのワークフローだけで使うものは、ワークフローの env に版を書き、`mise install` か `mise exec` で使ってよい
- `dev-config mise-tools [ファイル...]` を足す。ファイルを渡さなければ、git で管理しているファイルから次を探し、あれば 1 で終わる
  - 入れ方
    - JavaScript と Python: `pnpm dlx`、`npx`、`npm install -g`、`yarn dlx`、`bunx`、`corepack`、`uvx`、`pip install`
    - そのほか: `gem install`、`cargo install`、`go install`、`brew install`、`apt install`、`curl ... | bash`、`setup-*` の action
    - 見るのは、`.github/` のワークフローと action、シェルのファイル、`package.json`、`lefthook.yml`、`mise.toml`
  - 使い方: ワークフローと action の `run` で動かす主な CLI（`node`、`python3`、`gh`、`jq` など）が、`mise.toml` に無いか、job に `jdx/mise-action` の step が無いもの
- 例外は、その行か前の行に `# mise-tools: ignore <理由>` と書く。理由が無いと効かない
- `reusable-validate.yml` で `dev-config mise-tools` を動かす。各 repo の設定は要らない
- 各 repo の `mise.toml` のひな形に `gh` を足す。見直しとリファクタのワークフローで Claude Code が使うため
- この repo の `release-pr.yml` と `release-tag.yml` は、`gh` と `jq` を mise で入れる
- `renovate-config.yml` の `pnpm dlx` は例外として残す
- Renovate の preset に `customManagers:githubActionsVersions` を足し、ワークフローの env に書いた版を、どの repo でも Renovate に上げさせる

## 理由

- runner に初めから入っているツールは、runner の image が変わると版が変わり、手元と結果が食い違う。`pnpm dlx` や `npx` は lock ファイルを使わず、動かすたびに間接の依存の版が変わる
- 決まりを文書に書くだけでは、足されたときに気づけない
- `renovate-config.yml` を例外にするのは、Renovate の間接の依存 `@yarnpkg/libzip` に provenance の無い版があり、mise が入れるのを断るため。この確認を外すより、mise の pnpm で版を固定して動かすほうを選ぶ
- 使い方の検査で決まった CLI だけを見るのは、`git` や `curl` のような OS の基本のコマンドと区別できないため。一覧に無い CLI は見つけられない
- スクリプトの中で使う CLI が `mise.toml` にあるかは見ない。新しい Mac を準備するスクリプトのように、mise を入れる前に動くものがあるため

## 確かめたこと

- 2026-12-28 に、mise 2026.12.10 で `mise exec npm:renovate@45.44.5` を試し、`@yarnpkg/libzip@3.2.2` を理由に断られた
