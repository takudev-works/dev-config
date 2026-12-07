# textlint の除外を正本から配る

2026-10-16 に決めた（#17）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 除外ファイル `src/textlintignore` を正本として配る。内容は、cspell の `ignorePaths` のうちディレクトリを指定したものにする
- textlint の `--ignore-path` には除外ファイルを 1 つしか渡せない。そのため、独自の除外を足したい repo は、正本の内容に行を追記したファイルを置く（secretlint と同じ方式）

## 理由

- textlint は `.gitignore` を参照せず、手元にだけある依存の Markdown ファイルまで検査していたため（refino で 484 件、dotfiles で 282 件）
