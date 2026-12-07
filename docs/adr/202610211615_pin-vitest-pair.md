# vitest と @vitest/coverage-v8 の版を固定し、renovate の版をワークフローに固定する

2026-10-21 に決めた（#43）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- この repo の `dependencies` で、`vitest` と `@vitest/coverage-v8` を同じ版に固定する。ほかのツールは版を範囲（`^`）で指定する
- Renovate の preset にある dev-config 向けのルール（`groupName: dev-config`）を、ワークフローの呼び出し先にも効かせる
- `renovate-config.yml` で使う renovate の版を `RENOVATE_VERSION` に固定し、`customManagers:githubActionsVersions` で Renovate に上げさせる

## 理由

- `@vitest/coverage-v8` の peerDependencies は vitest と完全に同じ版を求めるが、各 repo の lock では 2 つの版がずれていたため
