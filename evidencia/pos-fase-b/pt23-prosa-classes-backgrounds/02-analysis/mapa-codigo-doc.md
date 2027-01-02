# 02 · Mapa doc ↔ código

| Fonte (código/artefato) | O que fixa | Doc que reflete |
|---|---|---|
| `app/server/src/catalog-i18n.js:58-121` | `OVERLAY_PROSE_DEEP_PATHS` (9 templates), `resolveProsePath`, `isOverlayProsePath` | `glossario.json:23` (`regras.fase8b`), evidência §1 |
| `app/server/src/catalog-i18n.js:172-195` | `validateCampos` exige path da lista **e** string no snapshot | ids citados: `classes/bard` `:6728`, `backgrounds/soldier` `:7129` |
| `app/server/scripts/i18n-lint.mjs:94-102` | `resolveProse` usa o mesmo `resolveProsePath` | `i18n-lint` 1326/1326 |
| `app/server/catalog/pt-BR/catalog.pt-BR.json:6720-7137` | 16 entradas `nomePt`+`campos` | evidência §2 |
| `app/server/catalog/pt-BR/glossario.json:1224-1295` | 12 termos novos (`feature` … `Pact Magic spell slots`) | evidência §3.7 |
| `app/server/catalog/pt-BR/glossario.json:23` | `regras.fase8b` (decisões da fase 8b) | evidência §3-§4 |
| `app/server/catalog/pt-BR/glossario.json:1317-1319` | `ocorrencias.aplicaSe`/`recontadoEm`/`card` | evidência §2 |
| `app/server/src/rulesets/dnd5e-2024/srd.js:12-31` | rótulos PT das 18 perícias | `proficiency_choices[].desc` (15 caminhos) |
| `app/web/src/ficha/dados.js:34-104`, `:121-126` | nomes PT das classes/antecedentes (PT-21) | `nomePt` dos 16 (intacto) |
| `app/docs/fase-b/traducao-srd/revisao-fase8.md:29,38-40` | REV42-02 (aberto) | fechado por este card |
| `evidencia/pos-fase-b/fix-i18n-paths.md:18-33,57-61` | 122 caminhos / 16.813 chars / 16 registros / «falta traduzir» | medição repetida: idêntica |

**Convenções aplicadas:** `regras` do glossário (`numeros`, `nomesCanonicos`, `consistencia`), `regras.fase3` (Foco de Conjuração, Símbolo Sagrado), `fase6` (`PO`), `fase8` (caixa, magias pelo `nomePt`).

**Links/commands validados (execução real):** `node scripts/catalog-ptbr.mjs --check`, `node scripts/i18n-lint.mjs`, `cd app/server && npm test` — saídas em `03-dossiers/validacao.md`.

**Arquivos alterados:** `catalog.pt-BR.json` (170/16), `glossario.json` (77/4), `manifest.pt-BR.json` (2/2), `test/catalog-i18n.test.js` (32/14), `test/i18n-lint.test.js` (1/1), `README.md` (1/1), `app/docs/fase-b/traducao-srd/proposta.md` (1/1), `evidencia/pos-fase-b/pt23-prosa-classes-backgrounds.md` (+ esta pirâmide).
