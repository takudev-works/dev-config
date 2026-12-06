# 正本を TS で書き、ビルドした dist を各 repo に読ませる

2026-10-22 に決めた（#48）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `dev-config` コマンドと ESLint・Vitest の正本を TS（`*.mts`）で書き、`tsc` を使って JS（`*.mjs`）と型の定義（`*.d.mts`）を `dist/` に出力する。各 repo はその `dist/` を読む
- `dist/` はコミットし、`validate:build` でビルドし直した結果と一致するかを検査する
- ESLint の正本のファイル名を `eslint.config.mjs` から `eslint.mjs` に変える
- 版を v6.0.0 にする

## 理由

- `dist/` をコミットするのは、package manager が git の依存に対して `prepare` を動かすとは限らないため。当時の bun は `prepare` の実行を止めていた
- ESLint の正本のファイル名を `eslint.mjs` に変えるのは、typescript-eslint が `eslint.config.*` という名前のファイルの場所から `tsconfigRootDir` を推測するため。正本がその名前だと、repo のルートではなく正本の置き場所を推測してしまう

## 捨てた案

- Effect TS で書くこと。100 行ほどの CLI と設定であり、型付きのエラーや資源の管理は要らない。また、この repo の `dependencies` はすべての repo に入るため、Effect TS の重さも各 repo にかかる
