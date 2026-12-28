# oxlint の正本の除外は、各 repo の設定で ignorePatterns に展開する

2026-12-27 に決めた。`202612120133_oxlint.md` で決めた、各 repo の `oxlint.config.mts` の書き方を変える。

## 決めたこと

- 各 repo の `oxlint.config.mts` では、正本を `extends` に渡したうえで、`ignorePatterns` にも正本の一覧を展開する
  - repo だけの除外があるとき: `ignorePatterns: [...(base.ignorePatterns ?? []), 'python/**']`
  - repo だけの除外が無いとき: `ignorePatterns: base.ignorePatterns ?? []`
- 別の plugin が要る package の `oxlint.config.mts` も同じ書き方にする
- 各 repo の書き方で正本の除外が効くことを、oxlint を動かすテストで確かめる

## 理由

- oxlint の `extends` は、渡した設定の `ignorePatterns` を引き継がない。`extends: [base]` だけでは、正本の除外が効いていなかった
- oxlint は `.gitignore` に合うファイルを検査しないので、除外が効いていないことに気づきにくい。git に入れたビルドの結果などは、そのまま検査される

## 確かめたこと

- 2026-12-27 に oxlint 1.98.0 で、正本が除外する `build/` のファイルを検査した。`extends: [base]` だけの設定では違反が出て、一覧を展開した設定では出なかった
- 同じ日に oxlint の公式文書を読んだ。`ignorePatterns` が `extends` で引き継がれるかは書かれていない: <https://oxc.rs/docs/guide/usage/linter/config-file-reference.html>
- 正本の oxlint の設定を使うほかの 3 つの repo には、書き方を変えることで新しく検査から外れる、git で管理している JS と TS のファイルは無い。この repo では `dist/` のビルド結果が外れる
