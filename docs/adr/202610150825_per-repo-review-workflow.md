# 正本と重なる設定を消す PR を、各 repo から呼ぶワークフローで出す

2026-10-15 に決めた（#7）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 再利用できるワークフロー `reusable-dev-config-review.yml` を置く。各 repo から週に 1 回呼び出すと、Claude Code が正本と同じ内容の設定をその repo から削除するための PR を出す
- 比較対象は、その repo が導入している版の正本にする
- PR は Claude の GitHub App で出す

## 理由

- `GITHUB_TOKEN` を使って作成した PR では CI が動かないため、Claude の GitHub App で出す

## 捨てた案

- 各 repo の設定から正本にまとめる候補を探し、この repo（dev-config）に PR を出すこと。すべての repo を読み取る権限と dev-config に書き込む権限を持つトークンが必要なため、後に回した
