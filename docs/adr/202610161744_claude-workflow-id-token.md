# Claude Code を動かすワークフローに id-token: write を渡す

2026-10-16 に決めた（#17）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `reusable-claude.yml` と、それを呼び出す側の `claude.yml` の権限に `id-token: write` を入れる

## 理由

- `claude-code-action` が Claude の GitHub App のトークンを OIDC で取得するため。この権限が無いと「Could not fetch an OIDC token」というエラーで失敗し、どの repo でも `@claude` が動いていなかった
