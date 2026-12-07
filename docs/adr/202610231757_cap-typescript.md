# TypeScript を 6.1 未満に止め、Vitest の設定を vitest.config.mts にする

2026-10-23 に決めた（#64）。2026-12-06 に、PR の本文と当時の README から書き起こした。

## 決めたこと

- Renovate の preset で、TypeScript の更新を 6.1 未満に止める
- 各 repo に置く Vitest の設定ファイルは `vitest.config.mts` にする
- 型の定義は、各 repo が import する設定の正本（ESLint・markdownlint・Vitest）にだけ出力する。`src/cli/` のファイルには出力しない

## 理由

- typescript-eslint の peerDependencies が `<6.1.0` であり、この範囲を超える TypeScript では lint が落ちるため
- package.json に `"type": "module"` が無い repo で `vitest.config.ts` を使うと、Vite が「ESM を CommonJS として読んでいる」と警告するため
- `src/cli/` のファイルは `dev-config` コマンドとして動かすだけで、各 repo から import しないため
