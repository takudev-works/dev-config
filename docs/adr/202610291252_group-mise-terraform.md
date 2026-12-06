# mise の Terraform を Renovate の Terraform の PR に入れる

2026-10-29 に決めた（#83）。2026-12-06 に、PR の本文から書き起こした。

## 決めたこと

- Renovate の preset で、mise の `terraform` を「terraform (non-major)」グループに入れる。このルールは、mise の tools のルールより後ろに書く

## 理由

- Terraform の `required_version` を上げる PR と mise の Terraform を上げる PR が分かれ、`required_version` 側の PR では CI が古い Terraform で動いて落ちたため（takudev-infra#73）
