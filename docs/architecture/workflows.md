# ワークフロー

この repo（dev-config）では、各 repo が呼ぶ再利用できるワークフローと、この repo で回すワークフローを管理する。あわせて、組織の ruleset・CODEOWNERS・Renovate の preset の構成もまとめる。

## 各 repo が呼ぶ再利用できるワークフロー

| ワークフロー | 呼ぶ側のひな形 | 中身 |
| --- | --- | --- |
| `reusable-validate.yml` | `org-requirements.yml`（`Org Requirements`、job `dev-config`） | `.github/workflows` を actionlint と zizmor で、シェルスクリプトを shellcheck で検査し、`pnpm install --frozen-lockfile` と `mise run validate` を回す。PR では、タイトルと base から head までのコミットメッセージを commitlint で検査する |
| `reusable-claude.yml` | `claude.yml` | issue や PR のコメントに含まれる `@claude` で Claude Code を動かす。書き手が repo の OWNER・MEMBER・COLLABORATOR のときだけ動く |
| `reusable-dev-env-review.yml` | `dev-env-review.yml`（毎月 1 日 9:00、日本時間） | Claude Code に開発環境と文書を見直させ、ラベル `dev-env-review` の PR を出させる |
| `reusable-refactor.yml` | `refactor.yml`（毎月 15 日 9:00、日本時間） | Claude Code にリファクタの候補を探させ、ラベル `refactor` の PR を出させる |

- 各 repo からの呼び出し先は、タグのコミットの SHA に `# <タグ>` を添えて固定する
- `reusable-validate.yml`
  - check の名前は `dev-config / validate` になる。PR のタイトルを編集したときも検査し直すため、呼ぶ側の `pull_request` の `types` に `edited` を入れる
  - actionlint・zizmor・shellcheck の版は、repo の `mise.toml` にあるものを優先し、なければワークフローの env の版を使う
  - actionlint・zizmor の設定の選び方と引数は、手元の lefthook と同じ `dev-config` コマンドで決める
  - `dev-config mise-tools` で、mise を通さずに入れたツールと、`mise.toml` に無い CLI の使用を見つけて失敗にする
  - 検査の入口は、repo の `mise.toml` の `[tasks.validate]` にする
  - PR に push すると、前のコミットの実行を取り消す。PR のタイトルや本文の編集で動いた実行は、ほかの実行を取り消さず、取り消されもしない
  - 閉じた PR（merge した PR を含む）の編集では、job を skip する
  - root の `mise.toml` に `monorepo_root = true` があれば、`mise install --monorepo` で各 app の `mise.toml` のツールも入れる
- Claude Code を動かすワークフローは、呼ぶ側の権限に `id-token: write` を書き、`claude.yml` には `actions: read` も書く。組織の secret `ORG_CLAUDE_CODE_OAUTH_TOKEN` だけを名前で渡す
- 見直しとリファクタのワークフロー（`reusable-dev-env-review.yml`・`reusable-refactor.yml`）
  - それぞれ開く PR は 1 本まで。前回の PR が開いていればそのブランチに変更を足し、merge せずに閉じた PR の提案は出し直さない
  - Claude Code に使わせるツールは `git`・`gh pr`・`gh label`・`pnpm run validate`
  - 見るものはこの repo の README の節にあり、Claude Code が `node_modules/@takudev-works/dev-config/README.md` から読む
  - Claude Code の報告は Summary に出す（`display_report: true`）

## 組織の ruleset と CODEOWNERS

- 組織の ruleset は 2 つあり、どちらもすべての repo の既定のブランチと `main`・`staging`・`develop` にかかる。設定の正本は takudev-infra の `terraform/github/organization_ruleset.tf`
  - `dev-config`: check `dev-config / validate` の合格を求め、force push とブランチの削除を禁止する。迂回できるのは組織の Owner だけ
  - `dev-config-review`: 承認 1 件、CODEOWNERS のレビュー、会話の解決を求め、push で古い承認を取り消し、merge 方法は merge と squash だけにする。迂回できるのは組織の Owner と Renovate
- repo 固有の検査は、repo の ruleset で必須の check にせず、その repo の npm script（`validate:*`）に足す
- 各 repo の `.github/CODEOWNERS` には `* @t-i-0414` を書く

## この repo で回すワークフロー

| ワークフロー | いつ | 中身 |
| --- | --- | --- |
| `org-requirements.yml` | PR と main への push | この repo を `reusable-validate.yml` で検査する |
| `release-pr.yml` | 平日 9:00（日本時間） | 版を上げる PR を出す（[release.md](release.md)） |
| `release-tag.yml` | main への push | タグと GitHub Release を作る（[release.md](release.md)） |
| `renovate-config.yml` | `src/renovate/` か `renovate.json` が変わった PR | `dist/renovate.json` と `renovate.json` を `renovate-config-validator` で検査する。renovate の版は `RENOVATE_VERSION` に固定し、mise の pnpm の `pnpm dlx` で動かす。必須の check にはしない |

- 各 repo で重なる設定を探す作業は、GitHub Actions ではなく、手元の Mac の Claude の定期タスク「毎週の整合性チェック」が毎週月曜に行う。定期タスクは報告だけをし、PR は人が返事をしたあとに出す
- `release-pr.yml` の PR の作成には、組織の GitHub App `takudev-dev-config`（権限は Contents と Pull requests の Read and write）を使う。Client ID と秘密鍵は、組織の secret `ORG_DEV_CONFIG_APP_CLIENT_ID` と `ORG_DEV_CONFIG_APP_PRIVATE_KEY` にある。これらの secret を読める repo は、dev-config だけ
- この repo のワークフローで使う `gh` と `jq` も、mise で入れる
- この repo のワークフローも actionlint と zizmor で検査する。checkout には `persist-credentials: false` を付ける

## Renovate の preset

- 各 repo の `renovate.json` では、`github>takudev-works/dev-config//dist/renovate#<タグ>` から preset を読む。この repo だけはタグを付けず、main ブランチの preset を読む
- Renovate が動く時間帯は決めない。lock ファイルの更新だけは月曜（日本時間）に行う
- PR にはラベル `dependencies` を付け、担当は `t-i-0414` にする。コミットメッセージの先頭は `chore:` とし、脆弱性の PR にはラベル `security` を付ける。同時に開く PR は 5 本まで
- 公開から 7 日たった版だけを更新対象とし、範囲指定の下限も上げる
- npm・Python・Go・GitHub Actions・mise・Terraform のそれぞれで、major 以外の更新を 1 本の PR にまとめる。mise の Terraform は Terraform の PR に入れる
- Go の module を上げたあとに `go mod tidy` を回し、major で import のパスが変わるときはコードの import も書き換える
- major の更新は、承認を待たずに依存ごとの PR で出す
- major 以外の更新と lock ファイルの更新は、すべての check が通ったら Renovate が merge する（`automerge`）。GitHub の auto-merge は使わない（`platformAutomerge: false`）
- digest と lock ファイルの更新では、`minimumReleaseAgeBehaviour` を `timestamp-optional` にし、公開日時が無いことを理由に check `renovate/stability-days` を pending にしない
- major と脆弱性の PR は人が merge する
- ワークフローの env に書いた版は、前の行の `# renovate: datasource=... depName=...` を読んで上げる（`customManagers:githubActionsVersions`）

## 元にした ADR

- [202610150825_per-repo-review-workflow.md](../adr/202610150825_per-repo-review-workflow.md)
- [202610151746_validate-scripts-and-org-requirements.md](../adr/202610151746_validate-scripts-and-org-requirements.md)
- [202610151816_renovate-preset.md](../adr/202610151816_renovate-preset.md)
- [202610151820_renovate-preset-as-base-json.md](../adr/202610151820_renovate-preset-as-base-json.md)
- [202610161636_canonical-files-under-src.md](../adr/202610161636_canonical-files-under-src.md)
- [202610161638_consolidate-workflow.md](../adr/202610161638_consolidate-workflow.md)
- [202610161744_claude-workflow-id-token.md](../adr/202610161744_claude-workflow-id-token.md)
- [202610181606_remove-duplicates-in-consolidate.md](../adr/202610181606_remove-duplicates-in-consolidate.md)
- [202610181755_codeowners.md](../adr/202610181755_codeowners.md)
- [202610181821_org-ruleset.md](../adr/202610181821_org-ruleset.md)
- [202610190937_claude-reads-ci-logs.md](../adr/202610190937_claude-reads-ci-logs.md)
- [202610211005_commitlint-pr-in-ci.md](../adr/202610211005_commitlint-pr-in-ci.md)
- [202610211615_pin-vitest-pair.md](../adr/202610211615_pin-vitest-pair.md)
- [202610211822_lint-own-workflows.md](../adr/202610211822_lint-own-workflows.md)
- [202610211823_pass-claude-secret-by-name.md](../adr/202610211823_pass-claude-secret-by-name.md)
- [202610221020_validate-workflows-and-shell.md](../adr/202610221020_validate-workflows-and-shell.md)
- [202610221819_ci-uses-dev-config-command.md](../adr/202610221819_ci-uses-dev-config-command.md)
- [202610231757_cap-typescript.md](../adr/202610231757_cap-typescript.md)
- [202610251739_renovate-major-without-approval.md](../adr/202610251739_renovate-major-without-approval.md)
- [202610261029_drop-bun.md](../adr/202610261029_drop-bun.md)
- [202610291252_group-mise-terraform.md](../adr/202610291252_group-mise-terraform.md)
- [202610291323_renovate-preset-from-tagged-dist.md](../adr/202610291323_renovate-preset-from-tagged-dist.md)
- [202611012252_mise-tasks.md](../adr/202611012252_mise-tasks.md)
- [202611012345_dev-env-review-and-refactor.md](../adr/202611012345_dev-env-review-and-refactor.md)
- [202611020014_claude-report-in-summary.md](../adr/202611020014_claude-report-in-summary.md)
- [202612061201_record-current-structure.md](../adr/202612061201_record-current-structure.md)
- [202612120133_oxlint.md](../adr/202612120133_oxlint.md)
- [202612140226_ci-runs-mise-validate.md](../adr/202612140226_ci-runs-mise-validate.md)
- [202612142146_go-canonical.md](../adr/202612142146_go-canonical.md)
- [202612220703_renovate-automerge.md](../adr/202612220703_renovate-automerge.md)
- [202612220732_renovate-automerge-refino.md](../adr/202612220732_renovate-automerge-refino.md)
- [202612222256_validate-skip-closed-pr.md](../adr/202612222256_validate-skip-closed-pr.md)
- [202612222308_drop-consolidate-workflow.md](../adr/202612222308_drop-consolidate-workflow.md)
- [202612230020_app-secret-only-dev-config.md](../adr/202612230020_app-secret-only-dev-config.md)
- [202612241125_renovate-digest-timestamp-optional.md](../adr/202612241125_renovate-digest-timestamp-optional.md)
- [202612281120_detect-non-mise-tools.md](../adr/202612281120_detect-non-mise-tools.md)
- [202612312010_renovate-no-time-window.md](../adr/202612312010_renovate-no-time-window.md)
