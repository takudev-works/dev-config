# GitHub App `takudev-dev-config` の鍵を読める repo を、dev-config だけにする

2026-12-23 に書いた。決めて設定を変えたのは 2026-12-22 で、takudev-infra の ADR [202612222316_dev-config-app-secret-only-dev-config.md](https://github.com/takudev-works/takudev-infra/blob/main/docs/adr/202612222316_dev-config-app-secret-only-dev-config.md) にある。この repo への記録が漏れていたので足す。`202612061201_record-current-structure.md` の「秘密を読める repo は、dev-config と claude-config だけ」を変える。

## 決めたこと

- 組織の secret `ORG_DEV_CONFIG_APP_CLIENT_ID` と `ORG_DEV_CONFIG_APP_PRIVATE_KEY` を読める repo は、dev-config だけにする

## 理由

- claude-config でこの鍵を使っていたワークフロー `settings-review` を消したため。各 repo に書き込める鍵を、使わない repo から読めるままにしない

## 確かめたこと

- 2026-12-23 に GitHub の API で、2 つの secret を読める repo がどちらも dev-config だけであることを確かめた
