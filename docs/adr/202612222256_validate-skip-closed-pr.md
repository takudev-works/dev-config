# 閉じた PR では dev-config / validate を動かさない

2026-12-22 に決めた。

## 決めたこと

- `reusable-validate.yml` の job `validate` に `if: github.event.pull_request.state != 'closed'` を付ける。閉じた PR（merge した PR を含む）のタイトルや本文を編集しても、検査を skip する
- 開いている PR では、これまでどおり、タイトルや本文を編集したとき（`edited`）にも検査する。push で動く検査も変えない
- 条件は呼ばれる側に置く。各 repo の `org-requirements.yml` は変えない

## 理由

- Renovate は、merge した直後に PR を編集する。閉じた PR の実行では merge 先のブランチが checkout され、PR のコミットが手元に無いので、commitlint が `Invalid revision range` で失敗する。merge 済みの PR に、中身と関係の無い失敗が残っていた
- merge したあとの検査は、merge 先のブランチへの push で動くので、閉じた PR で検査し直す必要は無い
- 呼ぶ側に条件を書かないのは、すべての repo の `org-requirements.yml` を直すことになるため

## 確かめたこと

- 2026-12-22 に、dotfiles・refino・claude-config・dev-config の merge 済みの Renovate の PR 5 本で、merge の直後に動いた `dev-config / validate` が失敗していた。どれも merge の前の検査と、merge 先のブランチの検査は成功していた
- dev-config と refino の失敗した実行のログで、`main` と `develop` が checkout されていることを確かめた
