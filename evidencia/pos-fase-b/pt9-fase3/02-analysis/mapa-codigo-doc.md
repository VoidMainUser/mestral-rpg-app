# PT-9 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 3 da proposta = `equipment` 182: `nomePt` das 51 armas/armaduras + glossário de propriedades/masteries; prosa dos 82 itens com descrição | `app/docs/fase-b/traducao-srd/proposta.md:57` (e §2 `:42`) | `app/server/catalog/srd-5.2.1.json` → `categories.equipment` 182; 38 com `weapons`, 13 com `armor` (= 51); `description` em 82 |
| Ordem das fases: 4 = monstros CR ≤ 5 (251), 5 = resto (643) | `proposta.md:58-59`, `:64` | — (fases futuras; nada tocado) |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `app/server/src/catalog-i18n.js` (`OVERLAY_ENTRY_KEYS` `:30`, `validateEntry`) — 182 entradas novas só com `nomePt` (+ `descricaoPt` nas 82) |
| Paths de prosa permitidos: `description`, `higher_level`, `summary`, `notes` (string) + arrays | `proposta.md:104` | `app/server/src/catalog-i18n.js:40-56` (`OVERLAY_PROSE_FIELDS`, `OVERLAY_PROSE_ARRAYS`); `:124` recusa `notes` que não seja string → `equipment/lance` (`notes` array) fica só EN |
| `equipment` não tem `higher_level`/`summary`; `description` é string | — | `srd-5.2.1.json` → `categories.equipment[*]` (chaves: `index`, `name`, `equipment_categories`, `cost`, `weight`, `url`, `description`?, `damage`/`properties`/`mastery`/`armor_class`/`contents`/`ability`/`craft`/`utilize`/`quantity`/`storage`/`range`/`throw_range`/`two_handed_damage`/`don_time`/`doff_time`/`stealth_disadvantage`/`str_minimum`/`notes`/`image`) |
| `nomePt` «Machado de batalha» para `Battleaxe` | `proposta.md:154` | `app/server/catalog/pt-BR/catalog.pt-BR.json:1209` (`equipment/battleaxe`) |
| `nomePt` só é aceito em nome canônico com aprovação; nome canônico EN exigido no PT | `proposta.md:154,167` | `app/server/scripts/i18n-lint.mjs:166-168` (`nome_canonico_sem_aprovacao`), `:123-130` (`nome_canonico_ausente`); `app/server/catalog/pt-BR/nomes-canonicos-EN.json:19-20` (`nomePtAprovado.Shield`) |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json`: `regras.fase3` `:16`; 16 termos novos `:432-517`; `ocorrencias.aplicaSe` `:536`; sigla `SP` `:592`; `propriedadesDeArma` `:600`; `maestriasDeArma` `:650`; `termos` 96 |
| Lint de invariantes (§6.3) | `proposta.md:165-168` | `app/server/scripts/i18n-lint.mjs:100-131` (`checkProsePair`), `:135-200` (`lintOverlayInvariants`), `:218-240` (`lintCatalogDir`) |
| Overlay lido em runtime (`i18n` aditivo, registro não mutado) | `proposta.md:110` | `app/server/src/catalog.js` (`getCatalogEntry` → `applyOverlayEntry`); probe: `equipment/battleaxe.i18n.nomePt === 'Machado de batalha'`, `rawRecord.i18n === undefined` |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:119-173`: `REAL_ENTRIES` 432 (`:132`), `equipment/` 182 (`:141`), prefixos permitidos (`:144`) |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62-68` (`checked` 432), `:188-191` (CLI `invariantes ok: 432/432`) |
| Overlay = `id → {nomePt, descricaoPt, campos}`; id = `<type>/<index>` | `proposta.md:74,82-98` | `app/server/catalog/pt-BR/catalog.pt-BR.json`: `equipment/acid` `:1168`, `equipment/battleaxe` `:1209`, `equipment/ladder` `:1464`, `equipment/oil` `:1552`, `equipment/shield` `:1675`, `equipment/spell-scroll-level-1` `:1712`, `equipment/yew-wand` `:1793` (fim do arquivo) |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json` (`sha256 7fefcf09…`, `bytes 185730`, `entries 432`); gerado por `app/server/scripts/catalog-ptbr.mjs:69-81` |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` (1.966.533 B) = `catalog/manifest.json.snapshot.sha256` |
| Rótulo de UI da categoria | — | `app/server/src/rulesets/dnd5e-2024/catalog-data.js:31-35` (`equipment` → «Equipamentos»); `:85-86` (`weapon-masteries` → «Maestrias de arma») |
| Maestrias: `nomePt` já existente (fase 1b) | `glossario.json` `regras.fase1b` `:15` | `catalog.pt-BR.json` `weapon-masteries/cleave` «Fender» … `weapon-masteries/vex` «Atormentar»; `srd.js:117-158` (`MASTERIES`) segue EN |

## Convenções aplicadas
- `descricaoPt` = `description` EN (string) traduzida; armas/armaduras e os 49 itens sem prosa só com `nomePt`; **0 `campos`** nas 182 entradas.
- Estrutura do EN preservada nas 82 prosas (duas direções): dados, números, `**`, `\n`, itálico `*`, espaço inicial por linha, ponto final, `;` `+` `/` `:`.
- Vocabulário das fases 1a/2/1b reutilizado (condições PT-3, «teste de resistência», «vantagem/desvantagem», «Deslocamento», «luz plena/luz penumbra», «pés sem conversão», tipos de dano, perícias).
- Nomes de itens citados nos pacotes usam o `nomePt` do próprio item (`backpack` → Mochila…).

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/catalog/pt-BR/nomes-canonicos-EN.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt9-fase3.md` · `evidencia/pos-fase-b/pt9-fase3/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/src/**`, `app/server/scripts/**`, `app/web/**`, `app/e2e/**`.
