# PT-5 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 2 = `spells` nv 0–3, 183 registros, `description` + `higher_level` | `app/docs/fase-b/traducao-srd/proposta.md:56` | `app/server/catalog/srd-5.2.1.json` → `categories.spells` 339; `level` 0/1/2/3 = 27/57/57/42 |
| Fase 2 = magias nv 0–3 (confirmação no §10) | `proposta.md:230` | idem |
| Ordem das fases por uso | `proposta.md:50` | — |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `app/server/src/catalog-i18n.js:30` (`OVERLAY_ENTRY_KEYS`), `:148` (`overlay_invalid_key`) |
| `higher_level` é path de prosa escalar permitido | `proposta.md:104` | `app/server/src/catalog-i18n.js:40-42` (`OVERLAY_PROSE_FIELDS`) |
| Overlay = `id → {nomePt, descricaoPt, campos}`; id = `<type>/<index>` | `proposta.md:74,82-98` | `app/server/catalog/pt-BR/catalog.pt-BR.json` (`entries` 198) |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json`; gerado por `app/server/scripts/catalog-ptbr.mjs:69-81` (`--write`) |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` = `catalog/manifest.json.snapshot.sha256` |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json` (`termos` 60, `regras.fase2`); `nomes-canonicos-EN.json` (`nomes`, `nomePtAprovado: {}`) |
| Lint de invariantes (§6.3): dados/números EN ⊆ PT, nomes canônicos EN, termos proibidos | `proposta.md:165-168` | `app/server/scripts/i18n-lint.mjs:100-131` (`checkProsePair`), `:135-200` (`lintOverlayInvariants`), `:218-240` (`lintCatalogDir`) |
| Overlay lido em runtime; `getCatalogEntry` devolve `i18n` aditivo | `proposta.md:110` | `app/server/src/catalog.js:427` (`applyOverlayEntry(record, overlay.entries.get(...))`) |
| UI já renderiza `i18n` + `campos` (inclusive `higher_level`) sem mudança | `proposta.md:112-119` | `app/web/src/screens/Biblioteca.jsx:179-188` (blocos a partir de `entry.i18n`), `:165` (rótulo `higher_level`) |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:120-137` (198 = 15 condições + 183 magias), `:188-200` (`fireball` com `i18n` sem `nomePt`; `wish` sem `i18n`) |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62-68` (`checked` 198, 0 violações), `:188-191` (CLI `invariantes ok: 198/198`) |

## Convenções aplicadas
- `descricaoPt` = `description` EN (string) traduzida; `campos.higher_level` = `higher_level` EN traduzido; nenhum campo mecânico no overlay (o validador recusaria — `catalog-i18n.js:148`).
- Parágrafos com o mesmo separador do EN (`\n  `; `\n   ` em 3 magias), espaço inicial preservado em 10 descrições, `   ` inline preservado em 3 (ver dossiê de anomalias).
- Sinergia com PT-3: condições já traduzidas foram reutilizadas como vocabulário (nomes de condição, «teste de resistência», «vantagem/desvantagem»).

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt5-fase2.md` · `evidencia/pos-fase-b/pt5-fase2/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/src/**`, `app/web/**`.
