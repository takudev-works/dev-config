# architecture

ここには、dev-config の今の構成をまとめる。中身は `docs/adr/` の ADR を古い順にたどった結果で、ADR に書いていないことは書かない。経緯や理由を知りたいときは、各文書の「元にした ADR」から読む。architecture を作り直す手順は、Taku.dev 組織の plugin `adr` の skill `adr` にある。

各 repo に正本を入れて使う方法は、この repo のルートにある README で説明している。

各文書の中身は次のとおり。

| 文書 | 中身 |
| --- | --- |
| [canonical-configs.md](canonical-configs.md) | 配る正本、`src/` から `dist/` へのビルド、`dev-config` コマンド、各 repo での読み込み方 |
| [workflows.md](workflows.md) | 各 repo から呼ぶ再利用できるワークフローと、この repo で回すワークフロー |
| [release.md](release.md) | 版の出し方と、各 repo への届け方 |
| [naming.md](naming.md) | 屋号まわりの名前の付け方 |

## 元にした ADR

- [202612061200_adr.md](../adr/202612061200_adr.md)
