# GitHub App `takudev-dev-config` の鍵を読める repo を、dev-config だけにする

2026-12-23 に書いた。決めて設定を変えたのは 2026-12-22 で、この repo への記録が漏れていたので足す。`202612061201_record-current-structure.md` に書いた、秘密を読める repo の範囲を変える。

## 決めたこと

- GitHub App `takudev-dev-config` の Client ID と秘密鍵を入れた組織の secret 2 つを読める repo は、dev-config だけにする

## 理由

- ほかの repo でこの鍵を使っていたワークフローを消したため。各 repo に書き込める鍵を、使わない repo から読めるままにしない

## 確かめたこと

- 2026-12-23 に GitHub の API で、2 つの secret を読める repo がどちらも dev-config だけであることを確かめた
