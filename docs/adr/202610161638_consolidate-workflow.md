# 2 つ以上の repo に重なる設定を正本に寄せる PR を、毎週出す

2026-10-16 に決めた（#16）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- ワークフロー `.github/workflows/dev-config-consolidate.yml` を足す。毎週月曜 10:00（日本時間）に takudev-works の各 repo を clone し、2 つ以上の repo に同じ設定があれば、正本（`src/`）に寄せる PR を Claude Code に出させる
- 各 repo の clone には、組織の GitHub App（権限は Contents の Read-only）を使う。その Client ID と秘密鍵は、組織の secret `ORG_DEV_CONFIG_APP_CLIENT_ID` と `ORG_DEV_CONFIG_APP_PRIVATE_KEY` にそれぞれ入れる

## 理由

- 2 つ以上の repo に同じ設定があっても、気づく仕組みが無かったため
