# 見直しとリファクタの Claude Code の報告を Summary に出す

2026-11-02 に決めた（#90）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `reusable-dev-env-review.yml` と `reusable-refactor.yml` で、`claude-code-action` の `display_report` を `true` にし、Claude Code の報告を Summary に出す
- この repo の版を v9.2.1 にする

## 理由

- PR は出ず `permission_denials_count` が 5 だったときに、提案が無かったのか、ツールを止められたのかを見分けられなかったため
- ワークフローの入力に外の人の文章が入らないので、報告を Summary に出しても漏れるものが無いため

## 捨てた案

- `show_full_output` を使うこと。secret が混ざった出力を出すおそれがある
