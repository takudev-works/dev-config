# Renovate の preset を、入れた版のタグの dist から読ませる

2026-10-29 に決めた（#84）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- Renovate の preset を `src/renovate/renovate.json` に移し、ほかの正本と同じくビルドして `dist/renovate.json` に出力する
- 各 repo の `renovate.json` では、`github>takudev-works/dev-config//dist/renovate#<タグ>` から preset を読む。`<タグ>` は package.json の dev-config と同じ値にし、Renovate の dev-config グループで一緒に上げる
- この repo の `renovate.json` だけは、タグを付けずに main ブランチの `dist/renovate.json` を読む
- この repo の版を v9.1.0 にする

## 理由

- ツールごとの例外を作らず、どの正本も各 repo に入れた版の `dist/` から読ませるため。これまでは、preset だけ main ブランチの変更がそのまますべての repo に効いていた
- パスではなくタグで指定するのは、Renovate が GitHub 上で repo を参照するだけで `pnpm install` をせず、`node_modules` の中は読めないため
- この repo の `renovate.json` にタグを付けないのは、ほかのツールでも手元の正本で検査しているため
