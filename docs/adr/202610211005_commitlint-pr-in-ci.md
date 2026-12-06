# CI で PR のタイトルとコミットメッセージを commitlint で検査する

2026-10-21 に決めた（#42）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `reusable-validate.yml` の `validate` job に step を足し、PR のタイトルと、base から head までのコミットメッセージを commitlint で検査する。コミット履歴を取得できるよう、PR のときは `fetch-depth: 0` で checkout する
- `reusable-validate.yml` を呼び出す側で、`pull_request` の `types` に `edited` を入れ、PR のタイトルを直したときにも検査し直す
- 特定の repo だけで行う検査は、repo の ruleset で必須の check にせず、その repo の `validate:*` に足す

## 理由

- squash で merge したときの PR のタイトルも、merge commit で merge したときの PR のコミットメッセージもそのまま既定のブランチに入るが、CI で検査していなかったため
- `--no-verify` や GitHub の画面での編集など、lefthook を通らないコミットもあるため

## 捨てた案

- commitlint の検査を別の job にすること。check が増えると組織の ruleset に足す必要があり、ワークフローの版を上げる前の repo で PR が止まる。また、checkout と install も二重になる
