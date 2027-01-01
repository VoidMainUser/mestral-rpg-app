# PT-11 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 4 da proposta = `monsters` CR 0–5 (251 de 341): `special_abilities`, `actions`, `reactions`, `legendary_actions` | `app/docs/fase-b/traducao-srd/proposta.md:58` (recorte de CR em `:41`) | `app/server/catalog/srd-5.2.1.json` → `categories.monsters` 341; `challenge_rating` ≤ 5 = **251** (CR 0=28, 1/8=19, 1/4=32, 1/2=27, 1=27, 2=44, 3=27, 4=20, 5=27) |
| Fase 5 = resto (643: magic-items 277 · spells nv 4–9 156 · monsters CR > 5 90 · 129 various) | `proposta.md:59`, `:64` | — (90 monstros CR > 5 ficam fora; `monsters/aboleth` CR 10 sem `i18n`, probe) |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `app/server/src/catalog-i18n.js:30` (`OVERLAY_ENTRY_KEYS`), `:145-180` (`validateEntry`) — 251 entradas novas só com `nomePt`/`campos` |
| Paths de prosa permitidos nos arrays de monstro: `.desc`/`.description` em `special_abilities`, `actions`, `reactions`, `bonus_actions`, `legendary_actions`, `features` | `proposta.md:104` | `app/server/src/catalog-i18n.js:46-56` (`OVERLAY_PROSE_ARRAYS`, `PROSE_ARRAY_PATH`); `:54-56` — `name` dos blocos não tem path |
| `monsters` não tem `description`/`summary`/`higher_level`; prosa em `*.desc` | — | `srd-5.2.1.json` → `categories.monsters[*]`: 341/341 sem `description`; 773 itens com `desc` no recorte (194+508+12+57+2) |
| `bonus_actions[].desc` existe no snapshot 5.2.1 e foi traduzido (não está citado na tabela da proposta) | `proposta.md:58` | `catalog-i18n.js:50` (`bonus_actions` em `OVERLAY_PROSE_ARRAYS`); overlay `monsters/dryad` `bonus_actions[0].desc` |
| `nomePt` só é aceito em nome canônico com aprovação; nome canônico EN exigido no PT | `proposta.md:154,167` | `app/server/scripts/i18n-lint.mjs:166-168` (`nome_canonico_sem_aprovacao`), `:123-130` (`nome_canonico_ausente`); `nomes-canonicos-EN.json:7-18` (`Owlbear` na lista → sem `nomePt`); `Shield` preservado em `monsters/gladiator` `actions[0].desc` |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json`: `regras.fase4` `:17`; 25 termos novos `:516-664` (`Bloodied` `:516` … `In sunlight` `:660`); `ocorrencias.aplicaSe` `:687`, `card` `:689`; `termos` 121 |
| Lint de invariantes (§6.3) | `proposta.md:165-168` | `app/server/scripts/i18n-lint.mjs:100-131` (`checkProsePair`), `:135-200` (`lintOverlayInvariants`), `:218-240` (`lintCatalogDir`) — rodou em 683/683 |
| Overlay lido em runtime (`i18n` aditivo, registro não mutado) | `proposta.md:110` | `app/server/src/catalog.js:443` (`applyOverlayEntry`); probe: `monsters/goblin-warrior.i18n.nomePt === 'Goblin guerreiro'`, `actions[0].desc` do snapshot intacto; `monsters/aboleth` sem `i18n` |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:119-174`: `REAL_ENTRIES` 683 (`:132`), `monsters/` 251 (`:143`), prefixos (`:154`); comportamento fase 4 (`:226-238`); busca «armadura» (`:268-287`) |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62-68` (`checked` 683), `:188-191` (CLI `invariantes ok: 683/683`) |
| Overlay = `id → {nomePt, campos}`; id = `monsters/<index>` | `proposta.md:74,82-98` | `catalog.pt-BR.json`: `monsters/air-elemental` `:1796`, `monsters/animated-armor` `:1812`, `monsters/basilisk` `:1929`, `monsters/goblin-warrior` `:2621`, `monsters/owlbear` `:3048`, `monsters/skeleton` `:3323`, `monsters/werebear-hybrid` `:3615`, `monsters/xorn` `:3800`, `monsters/zombie` `:3811` (fim do arquivo) |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json` (`sha256 77335d4ec33a…`, `bytes 363761`, `entries 683`); gerado por `app/server/scripts/catalog-ptbr.mjs:69-81` |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` (1.966.533 B) = `catalog/manifest.json.snapshot.sha256` |
| Rótulo de UI da categoria | — | `app/server/src/rulesets/dnd5e-2024/catalog-data.js:36-38` (`type: 'monsters'` → `label: 'Monstros'`); `app/web/src/screens/Biblioteca.jsx:188` (`Object.entries(i18n.campos || {})`) já monta os blocos a partir de `entry.i18n.campos` |
| Magia da fase 2 usada no corpo do texto do monstro | `proposta.md:156` | `spells-pt-map.json` (176 nomes, gerado do overlay: `spells/*` com `nomePt`) — ex.: `monsters/black-pudding` «Consertar» (Mending); magia nv 4+ fica EN (`Charm Monster`, `Dream`) |

## Convenções aplicadas
- `campos["<array>[i].desc"]` = `desc` EN traduzido; `nomePt` só quando a mesa brasileira fala o nome em PT (245/251); 0 `descricaoPt`.
- Forma do EN preservada nos 773 campos (duas direções): dados, números, sinais `−1`/`−5` (U+2212), `–` (U+2013), `10+`, `;` `+` `/` `:`; 0 `**` e 0 `\n` (o EN também não tem).
- Vocabulário das fases 1a/2/1b/3 reutilizado: condições PT-3, «teste de resistência de X», «CD N», «CA/PV», «vantagem/desvantagem», «jogada de ataque», «Deslocamento», «luz plena/luz penumbra», «pés sem conversão», tipos de dano, formas de área, ações (2024) com «ação de …».
- Cabeçalhos padronizados da tabela de `regras.fase4` (Jogada de ataque…, Acerto, Falha, Sucesso, Primeira falha, Gatilho, Resposta).
- Nomes de habilidade/ação em EN (não há path para `name`), nomes de criatura em minúscula no corpo, nome de magia da fase 2 em PT.

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt11-fase4.md` · `evidencia/pos-fase-b/pt11-fase4/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/catalog/pt-BR/nomes-canonicos-EN.json`, `app/server/src/**`, `app/server/scripts/**`, `app/web/**`, `app/e2e/**`.

## SOURCES (navegação)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md`
 -> fases (§3, linhas 52-64), recorte de CR (linha 41), formato do overlay (§4), glossário (§5), lint (§6.3).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json`
 -> snapshot SRD 5.2.1 (341 monstros; 251 com CR ≤ 5) — somente leitura.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt11-fase4\03-dossiers\ids-fase4.md`
 -> os 251 ids, CR, tipo, `nomePt` e nº de campos.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt11-fase4\03-dossiers\validacao.md`
 -> saídas reais dos scripts/probe, baseline e ajuste dos testes, verificação editorial 773/773.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt11-fase4\03-dossiers\amostras-e-anomalias.md`
 -> 5 amostras EN → PT e as anomalias do EN preservadas.
