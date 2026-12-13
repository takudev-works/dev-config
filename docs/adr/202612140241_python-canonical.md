# Python の lint・書式・型検査・テストの正本を足す

2026-12-14 に決めた。

## 決めたこと

- ruff の正本を `src/ruff/ruff.toml`（ビルド後は `dist/ruff.toml`）に置く。中身は `line-length = 100` と、lint の `select`（`E`・`F`・`I`・`UP`・`B`・`SIM`・`RUF`）と、全角の文字を指摘する `RUF001`・`RUF002`・`RUF003` の無効化
- 各 repo は `pyproject.toml` の `[tool.ruff]` の `extend` で正本を読む。ruff は `dev-config` コマンドで包まない。ruff は各 repo の `mise.toml` で版を決めて入れる
- `dev-config mypy` を足す。`uv run --locked mypy --strict` に引数を足して動かす
- `dev-config pytest` を足す。`uv run --locked pytest --cov-branch --cov-fail-under=95` に引数を足して動かす。引数に `--cov` が無ければ、動かさずに 2 で終わる
- mypy・pytest・pytest-cov は、各 project の uv の開発用の依存に入れる
- Python の検査は、package.json の scripts ではなく `mise.toml` のタスク（`validate:python-*`）に書く。`[tasks.validate]` は `depends = ["validate:*"]` で、npm の script の `validate` を呼ぶ `validate:npm` と一緒にまとめる。タスクから `dev-config` を呼べるよう、`[env]` の `_.path` に `node_modules/.bin` を足す
- 正本の `ruff.toml` にパスの設定を書かないことを、テストで確かめる

## 理由

- 組織の Python の検査を、TS と同じく dev-config の正本から読むため
- ruff は `extend` で別の設定ファイルを読んでから repo の設定を重ね、ruff もエディタの拡張も `pyproject.toml` から設定を見つける。repo の設定ファイルで正本を読む、ほかのツールと同じ形にできる
- `extend` で読んだ設定のパスは、読まれた設定ファイルの置き場所から解かれる。正本に除外を書くと、`node_modules` の中を指してしまい、repo のファイルに効かない
- mypy は設定ファイルを重ねられない。mypy は引数を設定ファイルの全体の設定より優先し、module ごとの設定を引数より優先するので、正本の厳しさを引数で渡しても、repo は module ごとの例外を書ける
- pytest-cov の閾値は設定ファイルで渡せるが、重ねられない。引数の後ろに repo が `--cov-fail-under` を書けば置き換えられる
- `--cov-branch` を足すのは、Vitest の正本と同じく分岐も数えるため
- 測る置き場所は repo ごとに違う。渡されないまま動くと、coverage を測らずに通ってしまうので止める
- mypy と pytest は project の依存を import して検査するので、project の環境で動かす。Python の package なので、project の Python の版と `uv.lock` で版がそろう
- package.json は Node の project の設定であり、Node と関わらない uv や ruff のコマンドを置くと、言語ごとの境目がぼやける。CI の入口は `mise run validate` なので（202612140226_ci-runs-mise-validate.md）、言語によらない `mise.toml` のタスクで足りる
- `depends` を `validate:*` にしておけば、`[tasks.validate]` を直さずにタスクを足せる。足したタスクも mise が並べて動かす
- 選んだルールは、refino の解析サービスで使ってきたものに合わせた

## 選ばなかった案

| 案 | 選ばなかった理由 |
| --- | --- |
| ruff も `dev-config ruff` で包み、`--config` を足す | `extend` で読めるのに包むと、エディタの拡張が正本を見つけられない |
| mypy・pytest も mise で入れる | project の依存を import できる環境で動かす必要があり、project の uv の環境に入れるほうが版がそろう |
| Python の検査も package.json の scripts（`validate:python-*`）に書く | Node と関わらないコマンドが package.json に混ざる。人が違和感を示した |
| `dev-config pytest` が `--cov` を足す | 置き場所を渡さない `--cov` は、tests や設定ファイルまで測り、数字がずれる |
