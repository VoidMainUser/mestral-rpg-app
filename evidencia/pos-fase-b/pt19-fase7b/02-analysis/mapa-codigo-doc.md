# PT-19 · Mapa doc ↔ código (evidência dupla)

| Afirmação | Documento | Código / dado (`arquivo:linha`) |
|---|---|---|
| Fase 5 = «Resto» e pode ser quebrada em 5a–5d; `magic-items` = 277 · 189.271 chars · ≈34,4 mil palavras (25% do texto) | `app/docs/fase-b/traducao-srd/proposta.md:59`, `:64`, `:24`, `:43` | `app/server/catalog/srd-5.2.1.json` → `categories.magic-items` **277**; overlay antes do card com **123** `magic-items/*` → restantes = **154** (`277 − 123`), sem filtro alfabético |
| Em `magic-items` a prosa é o ARRAY `desc` e é traduzida por `descricaoPt` (não por `campos`) | `proposta.md:82-98` (§4) | `app/server/src/catalog-i18n.js:34-36`; `srd-5.2.1.json` → `magic-items[*].desc` 277/277 array → 154 `descricaoPt` novos (754 linhas) |
| Chaves permitidas na entrada: só `nomePt`, `descricaoPt`, `campos` | `proposta.md:103` | `catalog-i18n.js:30` (`OVERLAY_ENTRY_KEYS`), `:146`/`:148` (`overlay_invalid_entry`/`overlay_invalid_key`) — 154 entradas novas só com `nomePt`/`descricaoPt` |
| Caminhos de prosa em `campos`: escalares e arrays — nenhum serve a `magic-items` | `proposta.md:104` | `catalog-i18n.js:40-45` (`OVERLAY_PROSE_FIELDS`), `:54` (`PROSE_ARRAY_PATH`) |
| `nomePt` só é aceito em nome canônico com aprovação; nome canônico EN exigido no PT | `proposta.md:154,167` | `app/server/scripts/i18n-lint.mjs:128` (`nome_canonico_ausente`), `:167` (`nome_canonico_sem_aprovacao`); `nomes-canonicos-EN.json:19-21` (`"Shield": "Escudo"` em `nomePtAprovado` → `magic-items/shield` recebe «Escudo»; `Bag of Holding` sem aprovação → continua sem `nomePt`) |
| Glossário fixo + regra de não-traduzir | `proposta.md:125-157` | `app/server/catalog/pt-BR/glossario.json`: `regras.fase7b` `:21`; 17 termos novos `:982-1082` (`Expertise` `:982` … `card` `:1078`); `ocorrencias.aplicaSe` `:1105`, `card` `:1107`; `termos` **190** |
| Lint de invariantes (§6.3) | `proposta.md:165-168` | `i18n-lint.mjs:100` (`checkProsePair`), `:135` (`lintOverlayInvariants`), `:218` (`lintCatalogDir`) — rodou em 1206/1206. **Lacuna (PT-17):** `recordDescriptionEN` (`:80-85`) lê `record.description` e não `desc` → para `magic-items` o texto EN comparado é vazio (0 dado/número/canônico conferido pelo lint; `termo_proibido`/`placeholder` seguem valendo) |
| Verificador próprio do card (cobre a lacuna) | — | `scratch do perfil: pt19/check_chunk.py` + 10 chunks EN×PT: linhas, `|` por linha, `**`/`*`/`\*`, multiconjunto de dados e números nas duas direções, termos proibidos, canônico, HTML, placeholder, apóstrofo curvo, razão, stopword EN → `OK` nos 10 chunks e `0 violacao` nos 154 |
| Overlay lido em runtime (`i18n` aditivo, registro não mutado) | `proposta.md:110` | `app/server/src/catalog.js:472` (`applyOverlayEntry`), `:12` (import); probe: `magic-items/vorpal-sword.i18n` `{nomePt: «Espada vorpal», descricaoPt}` com `desc` EN intacto; `magic-items/shield.i18n.nomePt` «Escudo»; `magic-items/mysterious-deck` 8.847 chars |
| Bloco `descricaoPt` renderizado pela UI | `proposta.md:118` | `app/web/src/screens/Biblioteca.jsx:201` (`blocos.push({ chave: 'descricaoPt', rotulo: 'Descrição (PT-BR)', texto: i18n.descricaoPt })`) — nenhuma mudança de UI necessária |
| Teste de dados reais do overlay (contagem/estado) | — | `app/server/test/catalog-i18n.test.js:119-120` (títulos), `:132` (`REAL_ENTRIES` **1206**), `:146` (`magic-items/` **277**), `:136-138` (comentário das fases); comportamento fase 7b `:285-289` (`vorpal-sword` com `i18n`); busca «escudo» `:301-330`; busca «armadura» `:332-368`; `FIX-SEARCH` `:436-441` |
| Teste do lint sobre o catálogo real | — | `app/server/test/i18n-lint.test.js:62` (título), `:65` (`checked` **1206**), `:191` (CLI `invariantes ok: 1206/1206`) |
| Overlay = `id → {nomePt, descricaoPt, campos}`; id = `magic-items/<index>`; entradas novas no fim, em ordem de `index` | `proposta.md:74,82-98` | `catalog.pt-BR.json`: bloco novo `magic-items/mace-of-disruption` `:6104` … `magic-items/wings-of-flying` `:6716` (depois de `magic-items/luck-blade` `:6100`, último do PT-17); `magic-items/mysterious-deck` `:6152` (tabela + bloco do Avatar da morte); `magic-items/shield` `:6452` (nomePt «Escudo») |
| Manifesto do overlay (sha/bytes/entries) | `proposta.md:70` | `app/server/catalog/pt-BR/manifest.pt-BR.json` (`sha256 833502ab1f9d…`, `bytes 912462`, `entries 1206`, `sourceSnapshotSha256 20cab21f…`; arquivo `c089000d…`, 328 B, LF); gerado por `app/server/scripts/catalog-ptbr.mjs:78-79` (`buildOverlayManifest` / `writeFileSync`) |
| Snapshot intocado (hash do loader) | `proposta.md:72,188` | `app/server/catalog/srd-5.2.1.json` sha256 `20cab21f…` (1.966.533 B) = `catalog/manifest.json.snapshot.sha256` |
| Referência cruzada no corpo usa o `nomePt` do overlay (fases 1–7) | `proposta.md:156` | `ref-mapas-mz.json` (17 criaturas, 94 magias, 32 equipamentos, 14 condições citados no recorte) + tabela `nomePt` dos 154 itens (`03-dossiers/ids-fase7b.md`); ex.: `rod-of-absorption` «converter a energia armazenada nele em espaços de magia»; `sovereign-glue` «Óleo de escorregadela»/«Solvente universal»; `staff-of-the-python` «Serpente constritora gigante»; `sphere-of-annihilation` «*Portable Hole*» → «*Buraco portátil*»; `mysterious-deck` cartas «Cavaleiro»/«Ladino»; `potion-of-giant-strength` «(colinas)/(gelo ou pedra)/…» |
| Convenção de bloco de estatísticas (`CA/PV/MOD/RES/ND/BP`) — agora em markdown literal (`####`/`#####`/`**CA**`) | — | `magic-items/mysterious-deck` (Avatar da morte: `#### Avatar da morte`, `*Médio Morto-vivo, Neutro e Mau*`, `**CA** 20`, `**Iniciativa** +3 (13)`, `**PV** …`, `| Atributo | Valor | MOD | RES |`, `**Imunidades** …`, `**Sentidos** …`, `**Idiomas** …`, `**ND** Nenhum (XP 0; BP igual ao do invocador)`, `##### Traços`, `##### Ações`); convivendo com o bloco em linhas simples de `magic-items/figurine-of-wondrous-power` (PT-17) |
| Regra de não-traduzir canônicos | `proposta.md:154` | `nomes-canonicos-EN.json:7-18`; `Fireball` 8 = 8, `Magic Missile` 3 = 3, `Cure Wounds` (inclusive na tabela do `necklace-of-prayer-beads` e do `staff-of-healing`), `Bag of Holding` 2 = 2; `Shield` (a magia) EN × escudo físico → «Escudo»; `Shield` como nome do item `magic-items/shield` tem `nomePt` «Escudo» aprovado |

## Convenções aplicadas
- `descricaoPt` = `desc` EN (array) traduzido linha a linha e unido por `\n` — mesma contagem de linhas (754 = 754); `nomePt` em 154/154; `campos` ausente.
- Linha de tipo (`desc[0]`) pela tabela de 41 formas do PT-17 (20 formas neste recorte); raridade no feminino, inclusive linhas soltas (`Uncommon (+1)` → «Incomum (+1)»).
- Forma do EN preservada nas duas direções: dados e números (multiconjunto igual em 154/154), `|` 762 = 762, `**` 192 = 192, `*` 444 = 444, `\*` 0 = 0, `–` 83 = 83, `−` 1 = 1, `—` 9 = 9, 22 tabelas (215 linhas) + 1 bloco de estatísticas literal (24 linhas); anomalias de espaçamento literais (`120-foothigh`, `energy-not … itself-is`, `magia.Refletir`, `a+3`); 0 HTML, 0 placeholder, 0 apóstrofo curvo.
- Vocabulário das fases 1a/2/1b/3/4/5c/6/7 reutilizado: condições PT-3, «teste de resistência de X CD N», «CD de resistência de magia», «ação de Magia/Utilizar/Estudo», «espaço de magia», «luz plena/luz penumbra», «Deslocamento», «pés sem conversão», tipos de dano em minúscula, tipos de criatura e tamanhos.
- Bloco de estatísticas do Avatar da morte na convenção das fases 4/6 (For/Des/Con/Int/Sab/Car, `| Atributo | Valor | MOD | RES |`, `ND Nenhum (XP 0; BP igual ao do invocador)`), com os marcadores markdown do EN preservados.
- Nomes de item do recorte no corpo usam a tabela `nomePt` (ex.: «Esfera da aniquilação», «Poço de muitos mundos», «Buraco portátil», «Óleo de escorregadela», «Solvente universal», «Cola soberana»).

## Arquivos alterados neste card
`app/server/catalog/pt-BR/catalog.pt-BR.json` · `app/server/catalog/pt-BR/manifest.pt-BR.json` · `app/server/catalog/pt-BR/glossario.json` · `app/server/test/catalog-i18n.test.js` · `app/server/test/i18n-lint.test.js` · `evidencia/pos-fase-b/pt19-fase7b.md` · `evidencia/pos-fase-b/pt19-fase7b/**`.
Não alterados: `app/server/catalog/srd-5.2.1.json`, `app/server/catalog/manifest.json`, `app/server/catalog/pt-BR/nomes-canonicos-EN.json`, `app/server/src/**`, `app/server/scripts/**`, `app/web/**`, `app/e2e/**`.

## SOURCES (navegação)

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md`
 -> fases (§3, linhas 52-64), quebra da fase 5 (linha 64), `magic-items` (linha 24), formato do overlay (§4), glossário (§5), lint (§6.3).

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json`
 -> snapshot SRD 5.2.1 (277 `magic-items`; 154 fora do overlay após o PT-17) — somente leitura.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt19-fase7b\03-dossiers\ids-fase7b.md`
 -> os 154 ids, `name` EN, `nomePt`, raridade, linhas e chars EN/PT.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt19-fase7b\03-dossiers\validacao.md`
 -> saídas reais dos scripts/probe, baseline e ajuste dos testes, verificador próprio.

`C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt19-fase7b\03-dossiers\amostras-e-anomalias.md`
 -> 3 amostras EN → PT, anomalias do EN preservadas, contagem de termos e números do recorte.
