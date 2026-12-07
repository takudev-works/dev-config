# 正本のファイル名を `.` で始めない

2026-10-14 に決めた（#1）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 正本のファイル名は `.` で始めない。具体的には、`.markdownlint.json` のファイル名を `markdownlint.json` に変更する

## 理由

- refino（別の repo）で `github:takudev-works/markdownlint-config#v1.0.0` を git の依存として取り込んだところ、`node_modules` に `.` で始まるファイルが含まれなかったため
