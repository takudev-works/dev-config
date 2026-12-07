# markdownlint の正本を JS の設定で配り、repo の設定ファイルから読ませる

2026-10-22 に決めた（#54）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- markdownlint の正本を `dist/markdownlint-cli2.mjs` に出力する。各 repo はルートの `.markdownlint-cli2.mjs` で正本を import し、repo 固有の除外は `ignores` の後ろに足す
- markdownlint-cli2 とエディタの拡張は `.markdownlint-cli2.mjs` を自動で見つけるため、`--config` も `.vscode/settings.json` の `markdownlint.configFile` も不要になる
- 移行途中の repo のために、`dist/markdownlint-cli2.jsonc` も併せて出力する
- ツールを `dev-config` コマンドで包むかどうかは、「repo の設定ファイルから正本を読み込めるか」「ツールとエディタの拡張がその設定ファイルを自動で見つけられるか」の 2 点で決める。両方を満たすツールは包まない

## 理由

- JSONC の設定では正本の `ignores` を読み込んで追記できず、各 repo に除外の一覧を丸写しすることになるため
