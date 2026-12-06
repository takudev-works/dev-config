# ESLint の正本を defineConfig で書き、tsconfig の strict 系の設定は既定と同じでも残す

2026-10-21 に決めた（#44）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- ESLint の正本を `defineConfig()` と `globalIgnores()` で書く
- tsconfig の正本から、既定と同じ `allowImportingTsExtensions: false` は消す。一方、`strict` などは既定と同じでも残す

## 理由

- ESLint の正本を `defineConfig()` と `globalIgnores()` で書くのは、`tseslint.config()` が非推奨になったため
- tsconfig の正本に `strict` などを残すのは、TypeScript の版によって既定が変わっても、設定の効き方が変わらないようにするため
