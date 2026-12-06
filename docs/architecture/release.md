# 版の出し方

この repo（dev-config）の版を上げ、タグと GitHub Release を作って各 repo へ届ける流れは次のとおり。

```mermaid
flowchart LR
  pr["release-pr.yml<br/>平日 9:00"] -->|chore/release の PR| main
  human["人が merge"] --> main
  main -->|package.json の version が変わった| tag["release-tag.yml<br/>タグと GitHub Release"]
  tag --> renovate["各 repo の Renovate<br/>package.json・呼び出し先の SHA・preset のタグ"]
```

- 版は package.json の `version` で上げる。タグは手で打たない
- `release-pr.yml` は平日 9:00（日本時間）に動き、前のタグから差分があれば `chore/release` ブランチで版を上げる PR を出す。すでに PR が開いていれば、その日の main ブランチで作り直す
  - 前のタグからのコミットに `feat` があれば minor、それ以外は patch を上げる
  - 破壊的変更があれば PR を出さず、すでに開いている PR も閉じる。major の版は人が上げる
  - PR は GitHub App `takudev-dev-config` で出し、merge は人が行う
- `release-tag.yml` は、main への push で package.json の `version` が変わったときに動く。`v<version>` のタグがまだなければ、そのコミットにタグを打ち、前のタグからの PR を並べた GitHub Release を作る
- 各 repo は、次の 3 つを Renovate の 1 本の PR でそろえて上げる。dev-config は公開から 7 日待たない
  - package.json の dev-config の版
  - 再利用できるワークフローの呼び出し先の SHA
  - `renovate.json` の preset のタグ
- v3.1.0 と v4.0.0 のタグは、package.json の `version` が `3.0.0` のまま打った。これらは打ち直さない

## 元にした ADR

- [202610151835_version-in-package-json.md](../adr/202610151835_version-in-package-json.md)
- [202610201101_auto-tag-on-version-bump.md](../adr/202610201101_auto-tag-on-version-bump.md)
- [202610211615_pin-vitest-pair.md](../adr/202610211615_pin-vitest-pair.md)
- [202610211822_lint-own-workflows.md](../adr/202610211822_lint-own-workflows.md)
- [202610291323_renovate-preset-from-tagged-dist.md](../adr/202610291323_renovate-preset-from-tagged-dist.md)
- [202611031547_release-pr.md](../adr/202611031547_release-pr.md)
