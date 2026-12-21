# major 以外の Renovate の PR を、check が通ったら自動で merge する

2026-12-22 に決めた。202610181821_org-ruleset.md で決めた組織の ruleset `dev-config` のうち、承認を求めるルールを別の ruleset に分け、Renovate が迂回できるようにする。

## 決めたこと

- Renovate の preset で、minor・patch・pin・digest の更新と lock ファイルの更新を `automerge: true` にする。major は人が merge する
- `platformAutomerge` は `false` にする。GitHub の auto-merge を使わず、すべての check が通ったあとに Renovate が merge する
- 脆弱性の PR（`vulnerabilityAlerts`）は `automerge: false` にし、人が merge する
- refino は、preset の `matchRepositories` で `automerge: false` にし、人が merge する。ほかの repo で様子を見てから外す
- 組織の ruleset を次の 2 つに分ける。設定の正本は takudev-infra の `terraform/github/organization_ruleset.tf`
  - `dev-config`: check `dev-config / validate` の合格を求め、force push とブランチの削除を禁止する。迂回できるのは組織の Owner だけ
  - `dev-config-review`: 承認 1 件、CODEOWNERS のレビュー、会話の解決を求め、push で古い承認を取り消し、merge 方法は merge と squash だけにする。迂回できるのは組織の Owner と Renovate
- `reusable-validate.yml` では、PR のタイトルや本文の編集（`edited`）で動いた実行には、1 回ごとに別の concurrency の group を割り当てる。ほかの実行を取り消さず、取り消されもしない。push で動いた実行は、これまでどおり同じ PR の前の実行を取り消す

## 理由

- 依存の更新の PR を毎日手で merge する手間を無くすため
- `platformAutomerge` を使わないのは、GitHub の auto-merge では必須の check しか待たず、`terraform plan` のような必須でない check の失敗を見落とすため
- 脆弱性の PR を除くのは、公開から 7 日待たずに出るので、乗っ取られた版を、中身を確かめずに入れるおそれがあるため
- refino を除くのは、merge すると EAS Update や EAS Build が動くため
- 実行を取り消さないようにするのは、Renovate が、check に `cancelled` が 1 つでもあると、すべて通ったとみなさないため。PR を開いた直後に GitHub App が本文を編集するので、これまではほぼすべての Renovate の PR に、取り消された `dev-config / validate` が残っていた

## 確かめたこと

- 2026-12-22 に、4 つの repo の Renovate の PR 7 本を GitHub の API で調べ、7 本すべてに `cancelled` の `dev-config / validate` が残っていた
- 同じ日に Renovate の main のコードを読み、check の conclusion がすべて `success`・`skipped`・`neutral` のときだけ通ったとみなすことを確かめた: <https://github.com/renovatebot/renovate/blob/main/lib/modules/platform/github/index.ts>
