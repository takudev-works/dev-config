# npm script を validate と validate:* にし、Org Requirements から再利用できるワークフローで回す

2026-10-15 に決めた（#8）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 各 repo で検査に使う npm script の名前を `validate` と `validate:*` に統一する。修正用のコマンド（`fix:*` など）はこの対象に含めない
- 再利用できるワークフロー `reusable-validate.yml` では、`bun run validate` を実行する
- 呼び出し側のワークフローは `org-requirements.yml` にする。ワークフローの name を `Org Requirements` とし、job の名前は `dev-config` にする。必須の check には `dev-config / validate` を設定する
- この変更に伴い、版を v4.0.0 にする

## 理由

- これまで、job の名前は `validate` であるのに `check:*` を実行していたため
- 画面では `validate / validate / validate` と表示され、同じ名前が重なっていたため
