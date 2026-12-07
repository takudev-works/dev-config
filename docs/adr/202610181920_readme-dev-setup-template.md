# 各 repo の README に置く「開発の準備」のひな形を、この repo の README に書く

2026-10-18 に決めた（#24、#25）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- 「開発の準備」の節は、`mise trust` → `mise install` → `mise run setup` → `bun run validate` の手順にする
- 各 repo の README に置くこの節のひな形を、この repo の README に記載する
- mise の導入方法は「前もって mise を入れておく」と書く

## 理由

- skill `dev-config-setup` はこの repo の README を正本にしているのに、ひな形が skill 側にしかなかったため
- 「mise は dotfiles で入れる」は手元だけの事情であり、ほかの人には通じないため
