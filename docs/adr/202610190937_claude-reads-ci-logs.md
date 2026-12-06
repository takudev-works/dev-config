# Claude Code が PR の CI の結果とログを読めるようにする

2026-10-19 に決めた（#32）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `reusable-claude.yml` で job の権限に `actions: read` を追加し、`claude-code-action` の `additional_permissions` にも `actions: read` を渡す
- `reusable-claude.yml` を呼ぶ側の `claude.yml` にも `actions: read` の権限を追加する。先に呼ぶ側を修正してから、呼ばれる側の版を上げる

## 理由

- Claude が CI のログを読めず、CI が失敗した理由を差分から推測するしかなかったため
- 呼ばれる側が求める権限を呼ぶ側が持っていないと、ワークフローは起動時に失敗するため
