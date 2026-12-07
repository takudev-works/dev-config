# reusable-validate で pnpm の repo も検査する

2026-10-25 に決めた（#67）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 各 repo の package manager を bun から pnpm（runtime は Node）に移す。移している間、`reusable-validate.yml` は repo に `pnpm-lock.yaml` があるかで検査を切り替える。あれば pnpm と Node で、無ければ bun で検査する
- cspell と secretlint の正本で、検査の除外対象に `pnpm-lock.yaml` を足す
- pnpm を使う repo では、`pnpm-workspace.yaml` に `nodeLinker: hoisted` を書く

## 理由

- すべての repo を一度に移せないので、移している間は bun と pnpm の両方を検査できるようにするため
- pnpm の既定では `node_modules/.bin` に直接の依存（`dev-config`）のコマンドしか置かれず、`nodeLinker: hoisted` が無いと eslint・prettier・cspell などが repo から動かないため
