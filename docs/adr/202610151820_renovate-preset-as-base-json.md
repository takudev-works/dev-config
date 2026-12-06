# Renovate の preset をほかの正本と同じく base.renovate.json にする

2026-10-15 に決めた（#10）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 202610151816_renovate-preset.md でこの repo に移した Renovate の preset を、ルート直下の `base.renovate.json` に置く。各 repo は `github>takudev-works/dev-config:base.renovate` を指定して読む

## 理由

- ほかの正本（`base.*`）と置き場所・名前をそろえるため。Renovate が名前に `.` を含む preset も読めることは、Renovate のソースコードで確かめた
