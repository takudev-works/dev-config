# CI の検査の入口を mise run validate にする

2026-12-14 に決めた。

## 決めたこと

- `reusable-validate.yml` の最後の検査を、`pnpm run validate` から `mise run validate` に変える。各 repo の `mise.toml` の `[tasks.validate]` が、CI で回す検査の入口になる
- root の `mise.toml` に `monorepo_root = true` がある repo では、mise-action の `install_args` に `--monorepo` を渡し、`mise install --monorepo` で各 app の `mise.toml` のツールも入れる
- `pnpm install --frozen-lockfile` の step は残す

## 理由

- Python と Go の検査を足すため。npm の script を通さずに、各言語の検査を `[tasks.validate]` から呼べるようにする
- 各 repo には既に `[tasks.validate]`（中身は `pnpm run validate`）を置く決まりがあり（202611012252_mise-tasks.md）、手元の `mise run validate` と CI が同じものを回すようになる
- 素の `mise install` は、monorepo の各 app の `mise.toml` に書いたツールを入れない。`--monorepo` は root に `monorepo_root = true` が無いと使えないので、あるときだけ付ける
- commitlint・actionlint・zizmor の step は、`node_modules` の `dev-config` コマンドを使う。`mise run validate` より前に動くので、依存はワークフローで入れる

## 選ばなかった案

| 案 | 選ばなかった理由 |
| --- | --- |
| `[tasks.validate]` が無い repo では `pnpm run validate` に戻す | 入口が 2 つ残り、手元と CI で回すものが食い違いうる。`[tasks.validate]` を置く決まりは既にあるので、無い repo に足す |
| `pnpm install` も `[tasks.validate]` に入れさせる | 各 repo の `[tasks.validate]` を直す必要があり、手元で検査のたびに依存を入れ直すことになる |
