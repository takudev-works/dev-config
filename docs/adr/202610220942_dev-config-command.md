# 正本の設定を渡してツールを動かす dev-config コマンドを足す

2026-10-22 に決めた（#47）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- package の bin に `dev-config` を足す。`dev-config <ツール> [引数...]` を実行すると、正本の設定ファイルのパスを引数に加えてツールを動かし、その終了コードを返す。対象は commitlint・markdownlint-cli2・npm-package-json-lint・secretlint・textlint とする
- repo に `.textlintignore` や `.secretlintignore` があれば、正本の除外設定の末尾にその内容を足したファイルをツールへ渡す
- 正本のパスを直接渡す従来の書き方も残すため、minor の版（5.9.0）にする

## 理由

- `dev-config` コマンドを足すのは、各 repo で正本のパス（`node_modules/dev-config/src/...`）を何度も書いていたため
- repo の除外設定を正本に足して渡すのは、各 repo に除外ファイルを丸写しすると、正本に追加した除外が反映されないため
