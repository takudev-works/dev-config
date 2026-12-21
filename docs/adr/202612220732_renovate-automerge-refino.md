# refino の Renovate の PR も自動で merge する

2026-12-22 に決めた。202612220703_renovate-automerge.md で決めた「refino は `automerge: false` にし、人が merge する」をやめる。

## 決めたこと

- Renovate の preset から、`matchRepositories` で refino を除いていた `packageRules` を消す
- refino でも、ほかの repo と同じく、minor・patch・pin・digest の更新と lock ファイルの更新を、すべての check が通ったあとに Renovate が merge する
- major と脆弱性の PR は、refino でも人が merge する

## 理由

- refino の PR も、毎日手で merge する手間を無くすため
- Renovate の PR が入るのは `develop` で、動く EAS Update と EAS Build は development 向けだけになる。`staging` と `main` へは、人が release の PR を merge したときに届く

## Consequences

- 依存の更新で fingerprint が変わると、人が操作しなくても development の EAS Build が動く
