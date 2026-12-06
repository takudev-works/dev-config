# Renovate の major の更新を、承認を待たずに依存ごとの PR で出す

2026-10-25 に決めた（#66）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- Renovate の preset で、major の更新に設定していた `dependencyDashboardApproval: true` を外す。承認を待たず、依存ごとに 1 本ずつ PR を出すようにする
- 同じ monorepo の package（`vitest` と `@vitest/coverage-v8` など）は、`config:recommended` の `group:monorepos` で 1 本の PR にまとまる。同時に開く PR は `prConcurrentLimit` で 5 本までになる
- この repo の版を v8.1.0 にする

## 理由

- PR の本文には、開く PR のまとまり方と設定の効き方だけが書かれており、変更の理由は残っていない
