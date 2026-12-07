# CI の actionlint と zizmor を dev-config コマンドで動かす

2026-10-22 に決めた（#58）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- `reusable-validate.yml` の actionlint と zizmor も、lefthook と同じ `dev-config actionlint`・`dev-config zizmor` で動かす。これにより、設定の探し方と引数を 1 か所にまとめる
- v5 以前の置き場所である `src/` から正本を探す処理はやめる

## 理由

- lefthook と `reusable-validate.yml` の片方だけを直すと、手元と CI で結果が変わるため
- package.json の dev-config とワークフローの呼び出し先は Renovate が 1 本の PR でまとめて上げるので、v5 以前の dev-config を使う repo がこの版のワークフローを呼ぶことはないため
