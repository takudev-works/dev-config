# commitlint の subject-case を検査しない

2026-10-15 に決めた（#5）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- commitlint の正本で `subject-case` の規則を無効にする。一方で、Conventional Commits 形式の検査は残す

## 理由

- subject を日本語で書く場合、この規則は `README を直す` のように固有名詞で始まる subject を検査で落とすだけになるため
