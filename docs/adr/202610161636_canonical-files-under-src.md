# 配る正本を src/ に移す

2026-10-16 に決めた（#16）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 各 repo へ配る正本を `src/` に移し、ファイル名から `base.` を外す（`src/cspell.json` など）。package.json の `files` は `["src"]` にする
- Renovate の preset を `src/renovate.json` に移し、各 repo は `//src/renovate` を指定して読む。ルートの `base.renovate.json` は、v4 を使う repo のために中継として残す
- README の例には具体的な版を書かず、`#<タグ>` や `@<タグのコミットの SHA> # <タグ>` と表記する。あわせて、最新のタグと SHA を取得するコマンドを README に載せる
- この repo の版を v5.0.0 にする

## 理由

- 各 repo へ配る正本と、この repo 自身を検査する設定がルートに混在していたため
- 版を上げるたびに、README の例が古くなっていたため
