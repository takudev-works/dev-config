# Claude Code のワークフローには、組織の secret を名前で渡す

2026-10-21 に決めた（#46）。2026-12-06 に、PR の本文と当時の README から書き起こした。

## 決めたこと

- `reusable-claude.yml` の `workflow_call.secrets` に `ORG_CLAUDE_CODE_OAUTH_TOKEN` を宣言し、呼び出す側のワークフローはこの secret だけを名前で渡す
- `secrets: inherit` を使っている repo も、そのまま動く

## 理由

- zizmor の指摘のとおり、`secrets: inherit` では呼び出される側のワークフローにほかの secret まで渡るため
