# この repo のワークフローを actionlint と zizmor で検査する

2026-10-21 に決めた（#46）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `validate:workflows` で、`.github/workflows` 配下のワークフローを actionlint と zizmor（`--offline --min-severity low`）で検査する
- checkout に `persist-credentials: false` を付け、ワークフローに `permissions: contents: read` と `concurrency` を足す
- zizmor の `self-repository` ルールを無効にする
- Claude が push する箇所など、目的上そのままにする指摘は、理由をコメントに書いて無視する
- `release-tag.yml` では `gh release create --generate-notes` を使ってタグを打ち、前のタグからの PR を並べた GitHub Release を作る

## 理由

- checkout に `persist-credentials: false` を付けるのは、依存パッケージのスクリプトから token を読まれないようにするため
- zizmor の `self-repository` ルールを無効にするのは、actionlint 1.7.12 が `$/` に対応していないため
- `release-tag.yml` で GitHub Release を作るのは、各 repo の Renovate の PR に変更点が載るようにするため
