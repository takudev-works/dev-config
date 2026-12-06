# markdownlint の設定の正本を 1 つの repo に置く

2026-10-13 に決めた（最初のコミット）。2026-12-06 に、当時のコミットから書き起こした。

## 決めたこと

- takudev-works の各 repo で使う markdownlint の設定を、正本としてこの repo（当時の名前は markdownlint-config）に置く
- 各 repo では、この repo を git の依存として取り込み、正本の設定を読み込む

## 理由

- 同じ設定を repo ごとに複製せず、1 か所で変更できるようにするため
