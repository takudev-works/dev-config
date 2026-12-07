# markdownlint の正本を markdownlint-cli2 の形式にし、どの repo でも検査しないものを持たせる

2026-10-14 に決めた（#2）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 正本を `markdownlint.json`（ルールのみの形式）から `base.markdownlint-cli2.jsonc`（markdownlint-cli2 の形式）に変更する
- どの repo でも検査から外す対象（`node_modules`・`.venv`・`vendor`・`dist`・`build`・`coverage`・キャッシュ類など）を、正本の `ignores` に指定する
- エディタの拡張機能（vscode-markdownlint）向けには、`.vscode/settings.json` の `markdownlint.configFile` に同じ正本を指定する

## 理由

- markdownlint-cli2 の形式なら設定内に `ignores` を書けるため。refino（別の repo）では、これにより検査対象が 3,442 ファイルから 112 ファイルに減った
- `ignores` に `**/.expo/**` のように書けば、どの階層にある `.expo` も検査から外せるため
