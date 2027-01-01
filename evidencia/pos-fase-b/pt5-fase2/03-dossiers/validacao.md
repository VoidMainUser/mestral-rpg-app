# PT-5 · Validação (saídas reais)

Diretório de execução: `app\server` · Node v22.22.3 · Windows.

```
$ node scripts/catalog-ptbr.mjs --write
{"level":"warn","overlay":"pt-BR","status":"invalid","code":"overlay_manifest_bytes_mismatch","detail":null,"msg":"overlay pt-BR invalido; catalogo segue so em EN"}
manifest escrito: pt-BR\manifest.pt-BR.json (198 entradas, sha256 fac5ae125f1d…)
```
(o `warn` é o estado ANTES de reescrever o manifesto — o hash do overlay mudou; o próprio comando regrava `manifest.pt-BR.json` e valida)

```
$ node scripts/catalog-ptbr.mjs --check
overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto
  - conditions/blinded … (15) … spells/acid-splash … spells/wind-wall (183)
```

```
$ node scripts/i18n-lint.mjs
invariantes ok: 198/198 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto
```

```
$ npm test
 Test Files  32 passed (32)
      Tests  229 passed (229)
   Start at  23:26:38
   Duration  9.02s
```

Antes do ajuste dos 4 asserts de estado (baseline real): `Test Files 2 failed | 30 passed (32) · Tests 4 failed | 225 passed (229)`:
- `test/catalog-i18n.test.js:131` `expected 198 to be 15`
- `test/catalog-i18n.test.js:183` `expected true to be false` (`fireball` agora tem `i18n`)
- `test/i18n-lint.test.js:65` `expected 198 to be 15`
- `test/i18n-lint.test.js:191` `expected 'invariantes ok: 198/198 …' to contain 'invariantes ok: 15/15'`

```
$ sha256sum app/server/catalog/srd-5.2.1.json
20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b  app/server/catalog/srd-5.2.1.json
$ sha256sum app/server/catalog/pt-BR/catalog.pt-BR.json
fac5ae125f1d3c519b7a8a38e8b7bb976cee3f077e5eccf10924e207fc152083  app/server/catalog/pt-BR/catalog.pt-BR.json
```
`manifest.pt-BR.json`: `sha256 fac5ae12…`, `bytes 137762`, `entries 198`, `sourceSnapshotSha256 20cab21f…`.

## Ajustes nos testes (só estado; comportamento intacto)
| Local | Antes | Depois |
|---|---|---|
| `test/catalog-i18n.test.js:120-121` (título) | «15 condições traduzidas» | «15 condições + 183 magias nv 0–3 traduzidas» |
| `test/catalog-i18n.test.js:131` | `REAL_ENTRIES` = 15 | 198 + por prefixo: 15 `conditions/`, 183 `spells/`, nada além disso |
| `test/catalog-i18n.test.js:188-200` | `fireball` sem `i18n` | `fireball.i18n = {locale:'pt-BR', descricaoPt, campos.higher_level}`, **sem `nomePt`**; `description`/`level`/`school.index` iguais ao snapshot; `wish` (nv 9) segue sem `i18n` |
| `test/i18n-lint.test.js:62-65` | `checked` = 15 | 198 |
| `test/i18n-lint.test.js:191` | `'invariantes ok: 15/15'` | `'invariantes ok: 198/198'` |

Mantidos sem mudança: asserts de busca EN primeiro (`fireball` → `Fireball`, `nomePt: null`), alias PT (`bola de fogo` → `fireball`), `prone`/`Caído`, validador estrito, degradação para EN sem 503, lint de violações sintéticas.
