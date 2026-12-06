# 各 repo の重なりを消す PR も、dev-config の定期実行で出す

2026-10-18 に決めた（#19）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `dev-config-consolidate.yml` は 3 つの job（`consolidate`・`list-repos`・`remove-duplicates`）で構成し、毎週月曜 9:30（日本時間）に動かす
- `remove-duplicates` は、dev-config を導入している各 repo に、その repo が使っている版の正本と重なる設定を削除するための PR を出す
  - 除外ファイルは、内容が正本と完全に一致するときだけファイルごと削除する
- 組織の GitHub App `takudev-dev-config` には、Contents と Pull requests の Read and write 権限を持たせる
- 202610150825_per-repo-review-workflow.md で決めた `reusable-dev-config-review.yml` は削除する

## 理由

- 各 repo にワークフローを置くと、新しい repo で導入し忘れるため
- GitHub App のトークンを使えば、dev-config からほかの repo に PR を出せるため
- 除外ファイルはツールに 1 つしか渡せないので、正本と同じ行だけを削除すると、正本の除外が効かなくなるため
