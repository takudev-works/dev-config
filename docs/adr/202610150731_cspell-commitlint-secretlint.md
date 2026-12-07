# cspell・commitlint・secretlint の正本を加え、repo の名前を lint-config にする

2026-10-15 に決めた（#4）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- cspell・commitlint・secretlint の共通設定を refino（別の repo）から切り出す。これらは正本（`base.cspell.json`・`base.commitlintrc.json`・`base.secretlintrc.json`・`base.secretlintignore`）としてこの repo に置く
- markdownlint だけの repo ではなくなったため、repo と package の名前を `lint-config` に変更する。これに伴い、各 repo から参照するパスが変わるので、版を v3.0.0 にする
- この repo 自身も、同じ設定を使って lefthook と CI で検査する
- lefthook の設定に `glob_matcher: doublestar` を書く

## 理由

- takudev-works のどの repo にも、refino と同じ検査を lefthook で導入するため。その際、設定を repo ごとに複製せず、1 か所で変更できるようにする
- lefthook の既定では、`**/*.md` がルート直下の Markdown ファイルに一致しないため
