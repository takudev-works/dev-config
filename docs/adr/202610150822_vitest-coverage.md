# Vitest の coverage の正本を加える

2026-10-15 に決めた（#6）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- refino（別の repo）にある `vitest.shared.ts` をもとに、`base.vitest.config.mjs` を正本として置く
- 正本の coverage 設定では、provider に v8 を使い、`src` 配下の TS ファイルを対象にする。レポートには text と lcov を指定し、4 つの指標すべてで閾値を 95% にする
- 正本に対応する型定義ファイル（`.d.mts`）を添える
- `vitest` と `@vitest/coverage-v8` を、この repo の `dependencies` に追加する

## 理由

- TS のコードがある repo で、同じ閾値を基準にテストを書くようにするため
