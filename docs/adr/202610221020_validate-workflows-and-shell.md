# 各 repo のワークフローとシェルスクリプトを、reusable-validate と lefthook で検査する

2026-10-22 に決めた（#49）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 各 repo の `.github/workflows` は actionlint と zizmor で検査する。git で管理している `*.sh`・`*.bash` は shellcheck を使って検査する。いずれも `reusable-validate.yml` の `validate` job で実行し、別の job には分けない
- ツールの版は、repo の `mise.toml` に指定があればそれを使い、なければワークフローの env に固定した版を使う。env の版は Renovate が上げる
- 設定ファイルは、repo に `.github/actionlint.yaml`・`.github/zizmor.yml` があればそれを使い、なければ正本（`dist/actionlint.yaml`・`dist/zizmor.yml`）を使う。zizmor の `self-repository` を止める設定は正本に移す
- `dev-config` コマンドに actionlint と zizmor を足し、各 repo の lefthook でも検査して問題があれば止める
- この repo の版は v6.1.0 にする

## 理由

- すべての repo のワークフローで、検査による指摘があったため
- lefthook でも止めれば、CI を待たずに直せ、回し直す必要がなくなるため

## 捨てた案

- エディタの拡張で検査すること。actionlint には信頼できる拡張がなく、zizmor の公式拡張は repo の外にある設定ファイルを見つけられない
