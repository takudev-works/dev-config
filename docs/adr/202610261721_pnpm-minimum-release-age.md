# 公開から 7 日たっていない版を pnpm が入れないようにする

2026-10-26 に決めた（#75）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 各 repo の `pnpm-workspace.yaml` に `minimumReleaseAge: 10080`（7 日、単位は分）を書く
- lock ファイルに公開から 7 日たっていない版が残っている状態で `pnpm install --frozen-lockfile` が失敗したら、lock ファイルを作り直す

## 理由

- Renovate の preset では公開から 7 日待つが、手元の `pnpm add`・`pnpm update` や間接の依存は pnpm の設定でしか止められないため。pnpm の既定は 1 日
- `pnpm-workspace.yaml` の設定は正本から配れず、各 repo に書く必要があるため
