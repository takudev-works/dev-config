# この repo 自身を pnpm と Node に移す

2026-10-25 に決めた（#68）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- この repo 自身を pnpm と Node に移す。package.json の `packageManager` に pnpm の版を指定し、`pnpm-workspace.yaml` に `nodeLinker: hoisted` を、`.prettierignore` に `pnpm-lock.yaml` を足す
- `scripts/` の TS は、Node が型を取り除いてそのまま動かす。そのため、`scripts/` の import には拡張子 `.mts` を付け、tsconfig に `allowImportingTsExtensions` と `erasableSyntaxOnly` を足す
- この repo の版を v8.2.0 にする

## 理由

- 各 repo より先に移し、pnpm での動きをこの repo の CI で確かめるため
- 拡張子の無い import や `.mjs` を指定した書き方では、Node が `.mts` ファイルを探さないため
