# PT-7 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 1 da proposta = 67 registros: conditions 15 + skills 18 + weapon-masteries 8 + feats 17 + species 9 | `app/docs/fase-b/traducao-srd/proposta.md:55`, `:223` | `app/server/catalog/srd-5.2.1.json` → `categories.skills` 18, `weapon-masteries` 8, `feats` 17, `species` 9, `conditions` 15 |
| Pendência dos 52 restantes registrada no PT-5 | `evidencia/pos-fase-b/pt5-fase2.md:11`, `:79` | idem (ids listados em `03-dossiers/ids-fase1b.md`) |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `app/server/src/catalog-i18n.js` (`OVERLAY_ENTRY_KEYS`, `overlay_invalid_key`) |
| Paths de prosa permitidos: `description`, `higher_level`, `summary`, `notes` + arrays | `proposta.md:104` | `app/server/src/catalog-i18n.js:40-56` (`OVERLAY_PROSE_FIELDS`, `OVERLAY_PROSE_ARRAYS`, `PROSE_ARRAY_PATH`) — `repeatable`, `type`, `prerequisites`, `size`, `speed`, `traits` **não** são paths de prosa |
| `species` não tem `description` no snapshot | — | `srd-5.2.1.json` → `categories.species[*]` só tem `index`, `url`, `name`, `type`, `size`/`size_options`, `speed`, `traits[]`, `subspecies[]` (referências) |
| Perícias: `nomePt` = rótulos do ruleset | — | `app/server/src/rulesets/dnd5e-2024/srd.js:12-31` (`SKILLS`, 18 rótulos) |
| Espécies: nomes PT da ficha | — | `app/web/src/ficha/dados.js:108-118` (`ESPECIES`), `:255-256` (mapa EN→PT: Halfling→Pequenino, Dragonborn→Draconato, Goliath→Golias, Tiefling→Tiefling…) |
| Maestrias: rótulos EN no ruleset; tipo/`label` de UI | — | `srd.js:117-158` (`MASTERIES`, 8 com `label` EN); `app/server/src/rulesets/dnd5e-2024/catalog-data.js:86` (`Maestrias de arma`); `catalog.js:330-331` (`weapon-masteries` → `Maestria`) |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json` (`termos` 80, `regras.fase1b` `:15`, `ocorrencias.aplicaSe` `:452`); `nomes-canonicos-EN.json` (`nomePtAprovado: {}`) |
| Lint de invariantes (§6.3) | `proposta.md:165-168` | `app/server/scripts/i18n-lint.mjs:100-131` (`checkProsePair`), `:135-200`, `:218-240` |
| Overlay lido em runtime (`i18n` aditivo) | `proposta.md:110` | `app/server/src/catalog.js:427` (`applyOverlayEntry`) |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:119-154`: `REAL_ENTRIES` 250 (`:132`), grupos 15/183/18/8/17/9 (`:135-140`), prefixos permitidos (`:143-144`) |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62-68` (`checked` 250), `:188-191` (CLI `invariantes ok: 250/250`) |
| Overlay = `id → {nomePt, descricaoPt, campos}`; id = `<type>/<index>` | `proposta.md:74,82-98` | `app/server/catalog/pt-BR/catalog.pt-BR.json` (`entries` 250; `skills/acrobatics` `:969`, `skills/stealth` `:1033`, `weapon-masteries/cleave` `:1041`, `weapon-masteries/topple` `:1065`, `feats/alert` `:1073`, `feats/boon-of-fate` `:1121`, `species/dragonborn` `:1141`, `species/halfling` `:1156`, `species/tiefling` `:1165`) |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json` (`sha256 0371f2fe…`, `bytes 151702`, `entries 250`); gerado por `app/server/scripts/catalog-ptbr.mjs:69-81` |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` = `catalog/manifest.json.snapshot.sha256` |

## Convenções aplicadas
- `descricaoPt` = `description` EN (string) traduzida; `species/*` só `nomePt` (sem `description` no EN); nenhum campo mecânico no overlay (o validador recusaria — `catalog-i18n.js`).
- Estrutura do EN preservada: mesma contagem de `\n` e de `**` nos 17 `feats`; 0 `\n`/`**` nos 26 `skills`+`weapon-masteries` (igual ao EN).
- Vocabulário das fases 1a/2 reutilizado (nomes de condição, «teste de resistência», «vantagem/desvantagem», «Deslocamento», «luz penumbra»/«Escuridão», «pés sem conversão»).
- Números/dados/negritos idênticos ao EN (lint 250/250).

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt7-fase1b.md` · `evidencia/pos-fase-b/pt7-fase1b/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/src/**`, `app/server/scripts/**`, `app/web/**`, `app/e2e/**`.
