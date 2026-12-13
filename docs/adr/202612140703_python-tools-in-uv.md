# Python のツールは uv で入れ、mise は検査を束ねるだけにする

2026-12-14 に決めた。[202612140241_python-canonical.md](202612140241_python-canonical.md) では、ruff を各 repo の `mise.toml` で入れると決めていた。

## 決めたこと

- ruff も、mypy・pytest・pytest-cov と同じく、各 project の uv の開発用の依存（`[dependency-groups]` の `dev`）に入れる。`mise.toml` では入れない
- `mise.toml` のタスクと lefthook では、ruff を `uv run --locked ruff` で動かす
- 言語ごとのツールは、その言語の道具（Node は pnpm、Python は uv）で入れて版を固定する。mise は、言語の道具で入れない道具（Node・Python・uv そのものなど）を入れることと、言語をまたいで検査を束ねる（`mise run validate`）ことだけを受け持つ
- Python の検査を `mise.toml` のタスクに書くことは変えない

## 理由

- 言語のエコシステムでできることは、そのエコシステムに任せたい。ruff は uv で入れられるので、mise で入れる理由が無い
- Python のツールの版が、すべて `uv.lock` で決まる。Renovate も、ほかの Python の依存と同じく `uv.lock` で上げる
- uv には、npm の scripts のように名前を付けたコマンドを動かす仕組みが無い。`[project.scripts]` は Python の関数を呼ぶコマンドを配るためのもので、検査の手順を書く場所ではない。そのため、検査を束ねるところは mise に残す

## Consequences

- Python の repo の `mise.toml` の `[tools]` から ruff が消え、タスクは `uv run --locked ruff ...` になる
- refino の解析サービスは、ruff を uv の開発用の依存に戻す

## 選ばなかった案

| 案 | 選ばなかった理由 |
| --- | --- |
| Python のタスクの道具（poethepoet など）を uv で入れ、検査の手順も `pyproject.toml` に書く | mypy の `--strict` と coverage の閾値は Node の `dev-config` コマンドで渡すので、中で Node のコマンドを呼ぶか、各 repo の `pyproject.toml` に書き写すことになる。mypy にも pytest にも別の設定ファイルを読む仕組みが無く、書き写すと正本が 1 か所でなくなる |
| ruff を mise で入れ続ける | Python のツールの版が `mise.toml` と `uv.lock` に分かれる |
