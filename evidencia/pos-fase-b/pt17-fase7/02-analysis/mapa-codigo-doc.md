# PT-17 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 5 = «Resto» e pode ser quebrada em 5a–5d; `magic-items` = 277 · 189.271 chars · ≈34,4 mil palavras (25% do texto) | `app/docs/fase-b/traducao-srd/proposta.md:59`, `:64`, `:24`, `:43` | `app/server/catalog/srd-5.2.1.json` → `categories.magic-items` **277**; `name[0]` A–L = **122** (+1 variante) = recorte 123 |
| Em `magic-items` a prosa é o ARRAY `desc` e é traduzida por `descricaoPt` (não por `campos`) | `proposta.md:82-98` (§4) | `app/server/src/catalog-i18n.js:34-36` (comentário: «`magic-items` tem `desc` como ARRAY de strings (traduzido por `descricaoPt`, não por `campos`)»); `srd-5.2.1.json` → `magic-items[*].desc` 277/277 array → 123 `descricaoPt` |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `catalog-i18n.js:30` (`OVERLAY_ENTRY_KEYS`), `:146`/`:148` (`overlay_invalid_entry`/`overlay_invalid_key`) — 123 entradas novas só com `nomePt`/`descricaoPt` |
| Caminhos de prosa em `campos`: escalares (`description`, `higher_level`, `summary`, `notes`) e arrays (`special_abilities`, `actions`…) — nenhum serve a `magic-items` | `proposta.md:104` | `catalog-i18n.js:40-45` (`OVERLAY_PROSE_FIELDS`), `:54` (`PROSE_ARRAY_PATH`) |
| `nomePt` só é aceito em nome canônico com aprovação; nome canônico EN exigido no PT | `proposta.md:154,167` | `app/server/scripts/i18n-lint.mjs:128` (`nome_canonico_ausente`), `:167` (`nome_canonico_sem_aprovacao`); `nomes-canonicos-EN.json:7-18` (`Bag of Holding` sem `nomePtAprovado` → `magic-items/bag-of-holding` sem `nomePt`, «Bag of Holding» 3× no EN = 3× no PT) |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json`: `regras.fase7` `:20`; 22 termos novos `:849-980` (`charge` `:849` … `spell attack bonus` `:975`); `ocorrencias.aplicaSe` `:1002`, `card` `:1004`; `termos` **173** |
| Lint de invariantes (§6.3) | `proposta.md:165-168` | `i18n-lint.mjs:100` (`checkProsePair`), `:135` (`lintOverlayInvariants`), `:218` (`lintCatalogDir`) — rodou em 1052/1052. **Lacuna:** `recordDescriptionEN` (`:80-85`) lê `record.description` e não `desc` → para `magic-items` o texto EN comparado é vazio (0 dado/número/canônico conferido pelo lint nesses 123; `termo_proibido`/`placeholder` seguem valendo) |
| Verificador próprio do card (cobre a lacuna) | — | `scratch do perfil: pt17/check_chunk.py` (7 chunks EN×PT: linhas, `|` por linha, `**`/`*`/`\*`, multiconjunto de dados e números nas duas direções, termos proibidos, canônico, HTML, placeholder, apóstrofo curvo, razão, stopword EN) → `OK` nos 7 e `0 violacao` nos 123 |
| Overlay lido em runtime (`i18n` aditivo, registro não mutado) | `proposta.md:110` | `app/server/src/catalog.js:472` (`applyOverlayEntry`), `:12` (import); probe: `magic-items/armor.i18n` `{nomePt: «Armadura», descricaoPt}` com `desc` EN intacto; `magic-items/bag-of-holding` sem `nomePt`; `magic-items/shield`, `magic-items/vorpal-sword`, `magic-items/ring-of-invisibility` (M–Z) sem `i18n`; `monsters/aboleth` intacto |
| Bloco `descricaoPt` renderizado pela UI | `proposta.md:118` | `app/web/src/screens/Biblioteca.jsx:201` (`blocos.push({ chave: 'descricaoPt', rotulo: 'Descrição (PT-BR)', texto: i18n.descricaoPt })`) — nenhuma mudança de UI necessária |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:119-120` (títulos), `:132` (`REAL_ENTRIES` 1052), `:145` (`magic-items/` 123), `:157` (prefixo); comportamento fase 7 `:269-285`; busca «armadura» `:323-353` |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62` (título), `:65` (`checked` 1052), `:191` (CLI `invariantes ok: 1052/1052`) |
| Overlay = `id → {nomePt, descricaoPt, campos}`; id = `magic-items/<index>`; entradas novas no fim, em ordem de `index` | `proposta.md:74,82-98` | `catalog.pt-BR.json`: `magic-items/adamantine-armor` `:5613` … `magic-items/luck-blade` `:6100` (depois de `spells/wish` `:5609`); `magic-items/bag-of-holding` `:5697` (sem `nomePt`); `cube-of-force` (tabela de 6 magias), `deck-of-illusions` (tabela de 32 criaturas + `\*`), `figurine-of-wondrous-power` (bloco de estatísticas), `horn-of-valhalla` + `-1..-4` |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json` (`sha256 2e27c97fe958…`, `bytes 782472`, `entries 1052`; arquivo `ab616fb6…`, 328 B, LF); gerado por `app/server/scripts/catalog-ptbr.mjs:78-79` (`buildOverlayManifest` / `writeFileSync`) |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` (1.966.533 B) = `catalog/manifest.json.snapshot.sha256` |
| Referência cruzada no corpo usa o `nomePt` do overlay (fases 1–6) | `proposta.md:156` | `ref-mapas.json` (76 criaturas, 48 magias, 43 equipamentos, 14 condições citados no recorte) + tabela `nomePt` dos 122 itens (`evidencia\pos-fase-b\pt17-fase7\03-dossiers\ids-fase7.md`); ex.: `bag-of-holding` «criado por uma Handy Haversack» → «criado por uma Mochila prática»; `cube-of-force` «Armadura Arcana / Shield / Cabana Minúscula / Santuário Privado / Esfera Resiliente / Parede de Força» |
| Convenção de bloco de estatísticas (`CA/PV/MOD/RES/ND/BP`) | — | `spells/find-steed` / `spells/giant-insect` (`campos.higher_level`, fases 2/6) + `monsters/*` (fase 4) replicados em `magic-items/figurine-of-wondrous-power` (Mosca gigante); `glossario.json` → `siglas.itens` (`MOD`, `RES`, `XP`, `ND`, `BP`) |
| Regra de não-traduzir canônicos | `proposta.md:154` | `nomes-canonicos-EN.json:7-18`; `magic-items/bag-of-holding` sem `nomePt`; «Bag of Holding» EN no PT; `Fireball`/`Magic Missile`/`Cure Wounds`/`Shield` (magia) EN |

## Convenções aplicadas
- `descricaoPt` = `desc` EN (array) traduzido linha a linha e unido por `\n` — mesma contagem de linhas (677 = 677); `nomePt` em 122/123; `campos` ausente.
- Linha de tipo (`desc[0]`) pela tabela de 41 formas; raridade no feminino; `Rare (Silver)` → «Rara (prata)».
- Forma do EN preservada nas duas direções: dados e números (multiconjunto igual em 123/123), `|` 877 = 877, `**` 74 = 74, `*` 180 = 180, `\*` 1 = 1, `–` 87 = 87, `−` 5 = 5, 22 tabelas + 1 bloco de estatísticas; anomalias de espaçamento literais (`goat,any`, `Portable Hole,or`, `50-footlong`); 0 HTML, 0 placeholder, 0 apóstrofo curvo.
- Vocabulário das fases 1a/2/1b/3/4/5c/6 reutilizado: condições PT-3, «teste de resistência de X CD N», «CD de resistência de magia», «ação de Magia/Utilizar/Estudo», «espaço de magia», «luz plena/luz penumbra», «Deslocamento», «pés sem conversão», tipos de dano em minúscula, tipos de criatura e tamanhos.
- Bloco de estatísticas da Estatueta na convenção de `spells/find-steed` (For/Des/Con/Int/Sab/Car, `| Atributo | Valor | MOD | RES |`, `ND 0 (XP 0; BP +2)`, `−4` preservado).
- Nomes de plano PT alinhados entre `candle-of-invocation` e `amulet-of-the-planes` (16 nomes; `Hades`, `Limbo`, `Ysgard`, `Feywild`, `Shadowfell` EN).

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt17-fase7.md` · `evidencia/pos-fase-b/pt17-fase7/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/catalog/pt-BR/nomes-canonicos-EN.json`, `app/server/src/**`, `app/server/scripts/**`, `app/web/**`, `app/e2e/**`.

## SOURCES (navegação)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md`
 -> fases (§3, linhas 52-64), quebra da fase 5 (linha 64), `magic-items` (linha 24), formato do overlay (§4), glossário (§5), lint (§6.3).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json`
 -> snapshot SRD 5.2.1 (277 `magic-items`; 123 no recorte A–L + 1) — somente leitura.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt17-fase7\03-dossiers\ids-fase7.md`
 -> os 123 ids, `name` EN, `nomePt`, raridade, linhas e chars EN/PT.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt17-fase7\03-dossiers\validacao.md`
 -> saídas reais dos scripts/probe, baseline e ajuste dos testes, verificador próprio.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt17-fase7\03-dossiers\amostras-e-anomalias.md`
 -> 3 amostras EN → PT, bloco de estatísticas, anomalias do EN preservadas, contagem de termos e números do recorte.
