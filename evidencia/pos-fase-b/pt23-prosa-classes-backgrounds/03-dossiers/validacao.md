# 03 · Validação (saídas reais, 2027-01-02)

| Comando | Saída (linha final) | rc |
|---|---|---:|
| `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` | 0 |
| `node scripts/i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` | 0 |
| `node scripts/catalog-ptbr.mjs --write` | `overlay_manifest_bytes_mismatch` (esperado) → `manifest escrito: pt-BR\manifest.pt-BR.json (1326 entradas, sha256 8c168ef01f4b…)` | 0 |
| `cd app/server && npm test` | `Test Files 35 passed (35)` · `Tests 347 passed (347)` | 0 |
| `git show HEAD~1:…/catalog.pt-BR.json` × atual | 1326 = 1326 entradas, mesma ordem; **16 alteradas**; 122 caminhos; 18.713 chars PT | 0 |

**Shas (LF):** overlay `8c168ef01f4bee18…` (998.488 B, 7.408 linhas) · glossário `98073262429755e4…` (113.296 B, 1.490 linhas) · manifesto `eb10ac935eb30ce7…` (328 B) · snapshot `20cab21f9836c747…` (intocado).

**Antes de atualizar os testes (só overlay novo):** `34 passed | 1 failed (35)` · `344 passed | 3 failed (347)` — 3 asserções de estado (`catalog-i18n.test.js:1263`, `:1406`, `fighter.i18n`/`acolyte.i18n`).
