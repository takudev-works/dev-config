# cspell で手元だけの設定ファイルを検査しない

2026-11-28 に決めた（#149）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- cspell の正本の `ignorePaths` に `**/*.local` と `**/*.local.*` を足し、`.claude/settings.local.json` や `.env.local` など手元だけの設定ファイルを検査から外す

## 理由

- cspell は repo の `.gitignore` しか読まず、全体の gitignore（`core.excludesFile`）で除外したファイルも検査するため。これにより、手元の validate だけが落ちていた
