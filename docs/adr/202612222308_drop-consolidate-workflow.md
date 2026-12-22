# 正本と各 repo の重なりを片付ける作業を、GitHub Actions から手元の定期タスクに移す

2026-12-22 に決めた。`202610161638_consolidate-workflow.md` と `202610181606_remove-duplicates-in-consolidate.md` で決めた、ワークフロー `dev-config-consolidate` をやめる。

## 決めたこと

- ワークフロー `dev-config-consolidate`（`.github/workflows/dev-config-consolidate.yml`）を消す
- 代わりに、手元の Mac の Claude の定期タスク「毎週の整合性チェック」が、毎週月曜に次の 2 つを探して報告する
  - 2 つ以上の repo に同じ内容で書かれていて、正本に寄せられる設定
  - 各 repo に書かれていて、その repo が使っている dev-config の版の正本と重なる設定
- 定期タスクは PR を出さない。人が報告に返事をしたあとに、dev-config か各 repo に PR を出す
- GitHub App `takudev-dev-config` は、版を上げる PR を出す `release-pr.yml` で使い続ける

## 理由

- 毎週の整合性チェックが、同じ repo をまとめて読んでいる。1 か所に集めると、報告を見るのも 1 回で済む
- 先に報告を見て決めれば、要らない提案の PR を閉じる手間がなくなる
- 引き換えに、Mac で Claude のアプリを開いていない間は動かない。急いで片付ける必要がないので、受け入れる
