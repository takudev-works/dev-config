# secretlint で Claude Code の手元だけの設定ファイルを検査しない

2026-12-28 に決めた。

## 決めたこと

- secretlint の正本の除外（`secretlintignore`）に `**/.claude/settings.local.json` を足す
- cspell の正本のような `**/*.local` と `**/*.local.*` の形では外さない

## 理由

- `.claude/settings.local.json` は、Claude Code がコマンドの承認の履歴を書く手元だけのファイルで、接続文字列を含みうる。各自の全体の gitignore（`core.excludesFile`）で除外していても、secretlint はそれを読まないので、手元の検査だけが落ちる。どの repo でも起きる
- `.env.local` のような秘密の値を入れるファイルまで外すと、誤ってコミットしたときに気づけない。外すのは、このファイルだけにする
- 引き換えに、このファイルを誤ってコミットしても secretlint は知らせない。全体の gitignore で除外しているので、受け入れる
