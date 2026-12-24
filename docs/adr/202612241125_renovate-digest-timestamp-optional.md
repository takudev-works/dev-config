# digest と lock ファイルの更新では、公開日時が無くても待たせない

2026-12-24 に決めた。202612220703_renovate-automerge.md で自動の merge の対象にした更新のうち、digest と lock ファイルの更新が merge されなかったので、待ち日数の扱いを変える。

## 決めたこと

- Renovate の preset の `packageRules` で、更新の種類が `digest`・`pinDigest`・`lockFileMaintenance` のものは `minimumReleaseAgeBehaviour` を `timestamp-optional` にする
- ほかの更新は、既定の `timestamp-required` のままにする。`minimumReleaseAge` は、どの更新でも `7 days` のままにする
- Renovate の issue 45236 が直ったら、この設定を消す

## 理由

- Renovate は、digest と lock ファイルの更新では、ブランチの check を付ける段階に公開日時を渡さない。既定の `timestamp-required` は公開日時が無い更新を「7 日たっていない」とみなすので、check `renovate/stability-days` がずっと pending になる。自動の merge はすべての check が通るのを待つため、いつまでも merge されない
- digest の更新では、`timestamp-optional` にしても 7 日の待ちが残る。Renovate は PR を作る前の段階で、`v5` のようなタグに合う最も新しい版の公開日時を見て、7 日たつまで更新を止める
- lock ファイルの更新では、もともと Renovate は待ち日数を確かめられない。pnpm の lock ファイルは、`pnpm-workspace.yaml` の `minimumReleaseAge: 10080` により、pnpm が 7 日待つ
- `minimumReleaseAge` を `null` にする案は選ばなかった。digest の 7 日の待ちまで無くなるため

## 確かめたこと

- 2026-12-24 に、`jdx/mise-action` の digest を上げる PR 4 本で、`renovate/stability-days` が pending だった。PR は takudev-infra 200、claude-config 168、refino 628、dev-config 208。上げる先の v5.6.2 の公開は 2026-12-16 で、check が付いた 2026-12-23（UTC）には 7 日を過ぎていた
- takudev-infra の lock ファイルの PR 154 は、2026-12-06 に作られ、2026-12-21（UTC）に人が merge したときも pending のままだった
- 同じ症状が Renovate の issue にあり、2026-12-24 の時点で直っていない。この設定は、そこに書かれている回避策と同じ: <https://github.com/renovatebot/renovate/issues/45236>
- PR を作った Renovate 45.47.1 のコードを読み、`timestamp-optional` なら公開日時が無くても pending にならないこと、digest は PR を作る前に版の公開日時で待つことを確かめた
  - <https://github.com/renovatebot/renovate/blob/45.47.1/lib/workers/repository/update/branch/status-checks.ts>
  - <https://github.com/renovatebot/renovate/blob/45.47.1/lib/workers/repository/process/lookup/digest.ts>
