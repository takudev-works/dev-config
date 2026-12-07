# zizmor の dangerous-triggers から claude.yml を外す

2026-10-23 に決めた（#63）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 正本の `zizmor.yml` で、`dangerous-triggers` の検査対象から `claude.yml` だけを外す
- この repo の版は v8.0.1 にする

## 理由

- zizmor 1.31 から、`issue_comment` などのトリガーが high として指摘されるようになったため
- `reusable-claude.yml` は、書き手が repo の OWNER・MEMBER・COLLABORATOR のときだけ動くよう `if:` で絞っているので、指摘される問題は起きないため。どの repo も同じ形なので、repo ごとではなく正本に設定を書く
