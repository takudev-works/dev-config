# 決定の記録に漏れていた、今の構成の記録

2026-12-06 に記録した。以下の構成は 2026-10 から 2026-11 までに入れたものだが、当時の PR に本文が無いか、本文に書かれていなかった。202612061200_adr.md に沿って architecture を作ったときに記録の漏れが分かったため、2026-12-06 時点の状態をまとめて記録する。

## 決めたこと

- repo の名前は `dev-config`、package の名前は `@takudev-works/dev-config`。202610150731_cspell-commitlint-secretlint.md で決めた `lint-config` から変えた
- 各 repo に配る正本は、次のツールの設定と `dev-config` コマンド
  - markdownlint・cspell・commitlint・secretlint・textlint（prh を含む）
  - TypeScript・ESLint・Vitest・Prettier・npm-package-json-lint
  - actionlint・zizmor・Renovate
- 正本の元は、`src/` の tool ごとのディレクトリ（`src/textlint/` など）に置く
- 正本を当てるツールの本体と npm-run-all2 は、この repo の `dependencies` に範囲指定（`^`）で入れる。actionlint・zizmor・shellcheck は npm のパッケージではないので、各 repo の `mise.toml` に入れる
- 各 repo の package.json には、ツール本体を書かない
- ESLint の正本には、`@eslint/js` と typescript-eslint の recommended に加え、Prettier と重なるルールを無効にする `eslint-config-prettier` を入れる
- Prettier の正本は、Markdown を整形しない。`overrides` で `*.md` に `requirePragma` を付ける
- markdownlint の正本は、ルールを `default: true` ですべて有効にする。そのうえで、次のとおり設定する
  - MD003 は `atx` にする
  - MD024 は同じ階層だけを検査する
  - MD013・MD028・MD031・MD033・MD034・MD036・MD040・MD041・MD056・MD060 は無効にする
- secretlint の正本は preset-recommend を使い、手元の開発用 DB の接続文字列だけを許す
- npm-package-json-lint の正本は、次の項目を検査する
  - プロパティの型
  - `name` と `version` の書式
  - `private: true`
  - プロパティと依存の重複
  - 依存のアルファベット順
- Renovate の preset は、次のとおり
  - 平日の 9 時より前（日本時間）に動く。lock ファイルの更新は月曜の 9 時より前に実行する
  - PR にはラベル `dependencies` を付け、担当は `t-i-0414` にする。コミットメッセージの頭を `chore:` にし、脆弱性の PR にはラベル `security` を付ける
  - 公開から 7 日たった版だけを上げ、範囲指定の下限も上げる
  - npm・Python・GitHub Actions・mise・Terraform のそれぞれで、major 以外を 1 本の PR にまとめる
  - `@takudev-works/dev-config` は公開から 7 日待たずに上げる。package.json の版、再利用できるワークフローの呼び出し先の SHA、preset のタグを 1 本の PR にまとめる
- `reusable-claude.yml` は、issue や PR へのコメントに含まれる `@claude` で Claude Code を動かす。書き手が repo の OWNER・MEMBER・COLLABORATOR のときだけ動く
- `dev-config-consolidate.yml` の job は `list-repos`・`consolidate`・`remove-duplicates` の 3 つ
- GitHub App `takudev-dev-config` の秘密を読める repo は、dev-config と claude-config だけ
- 各 repo の `mise.toml` のひな形には、Node・pnpm・lefthook・actionlint・zizmor・shellcheck のツールと、`[tasks.setup]`・`[tasks.validate]` のタスクを書く。この repo の `mise.toml` には `[tasks.build]`（`pnpm run build`）もある
- 1Password CLI（`op`）は、各 repo の `mise.toml` に入れず、Homebrew の cask `1password-cli` で入れる
- 組織の ruleset `dev-config` は、すべての repo の既定のブランチと `main`・`staging`・`develop` にかかる

## 理由

- 決定の記録が漏れたままだと、ADR から作った architecture が repo の今の状態と合わないため。それぞれの理由のうち、記録があるものは README の各節に書いてある
