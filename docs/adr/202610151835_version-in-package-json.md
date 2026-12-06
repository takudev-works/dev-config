# 版を package.json の version で上げ、タグと版のずれを検査する

2026-10-15 に決めた（#11）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 新しい版を出すときは、package.json の `version` を上げる
- ワークフロー `release-tag.yml` は、`v*` のタグを push したとき、タグの版と package.json の `version` が一致しなければ失敗する
- v3.1.0 と v4.0.0 のタグは、package.json の `version` が `3.0.0` のまま打った。これらは打ち直さない

## 理由

- これまでタグを打つときに、package.json の `version` を上げ忘れていたため
- 各 repo はタグが指すコミットの SHA を参照しており、タグを打ち直すと参照先が変わるため
