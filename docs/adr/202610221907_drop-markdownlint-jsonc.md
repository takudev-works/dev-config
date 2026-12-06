# markdownlint の正本を JSONC で配るのをやめる

2026-10-22 に決めた（#59）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `dist/markdownlint-cli2.jsonc` の出力をやめる
- この repo の版は v7.0.0 にする

## 理由

- 4 つの repo すべてが `.markdownlint-cli2.mjs` で正本を読む形に移行したため。また、plugin `dev-config` の hook は JSONC を読まず、dotfiles のリンクも JS に切り替える（dotfiles#23 を先に merge する）
