# Renovate の preset を renovate-config からこの repo に移す

2026-10-15 に決めた（#9）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- renovate-config の repo にあった Renovate の preset を、この repo の `renovate/default.json` に移す。各 repo は、この repo の main ブランチから preset を読む
- Renovate の設定の検査（`renovate-config-validator`）は `validate` に入れず、設定を変更した PR だけでワークフロー `renovate-config.yml` を動かす。このワークフローは必須の check にしない

## 理由

- この repo が各 repo で守る決まりの土台になったので、preset もここに置き、管理する repo を 1 つ減らすため
- `renovate-config.yml` は変更されたファイルによって動くかどうかが決まり、必須の check にできないため
