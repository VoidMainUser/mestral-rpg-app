# PT-10 · Revisão da fase 3 da tradução PT-BR — `equipment` (PT-9, 182 registros)

- **Card:** PT-10 (`t_c971c092`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase3.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `11e6cb3fa0f4b39fe33287ff27fecd2f77916413` — «fix(web): dialogo em folha respeita --vvh (teclado) + ajustes do R-AJ2»; contém o objeto **PT-9** `0feb6fb5ddc7318e97f74f673cde732b6b21fdfb` («feat(catalog): traducao pt-BR da fase 3 (equipamentos)», pai `0e9cd2b`). No fim da conferência o main avançou para `61dfee4` («docs(ui): evidencia do FIX-SES2») por 5 commits de outros cards (`fa9a8ae`, `9d67fb1`, `fb74289`, `ba482ba`, `61dfee4`); só `fa9a8ae` toca `app\server` (`push.js`, `routes\push.route.js`, `config.js`, `016-push.sql`, `push.test.js` +233) — `git diff --stat 11e6cb3..61dfee4 -- app\server\catalog app\server\test` = **só `app\server\test\push.test.js`**, a árvore de catálogo/overlay/lint revisada é idêntica (§6).
- **Objeto (1 commit):** `0feb6fb` — `catalog.pt-BR.json` (+628/−0), `glossario.json` (+198/−4), `manifest.pt-BR.json` (3/3), `nomes-canonicos-EN.json` (3/1), `test/catalog-i18n.test.js` (6/5), `test/i18n-lint.test.js` (3/3) e `evidencia/pos-fase-b/pt9-fase3.md` + pirâmide (`00-index`, `01-summary/resumo-docs`, `02-analysis/mapa-codigo-doc`, `03-dossiers/{amostras-e-anomalias, ids-fase3, validacao}`, +351 linhas). `app\server\catalog\srd-5.2.1.json`, `manifest.json`, `app\server\src\**`, `app\server\scripts\**`, `app\web\**` e `app\e2e\**` **não** aparecem no diff.
- **Método:** leitura de `proposta.md`, `revisao-fase1/1b/1c`, `revisao-fase2/2b`, `evidencia\pos-fase-b\pt9-fase3.md` e da pirâmide; leitura do diff e dos arquivos no HEAD; **hashes próprios** (`sha256sum`); **script próprio** de auditoria (Python: 432 entradas e grupos; 182/182 ids contra o snapshot; chaves; 82 prosas EN×PT nas duas direções — dados, números, `**`, `\n`, itálico `*`, espaço inicial por linha, ponto final, `; + / : —`, parênteses, aspas, apóstrofo, espaços duplos, comprimento; nomes canônicos; colisão/duplicidade de `nomePt`; reconta dos 96 termos do glossário pelo método `prosa`; contagens de `propriedadesDeArma`/`maestriasDeArma` contra o snapshot; leitura da tabela `ids-fase3.md`); **probe `node`** sobre `catalog.js` real (`getCatalogEntry` deep-equal × snapshot, não-mutação, `equipment` 182 com `i18n`/82 com `descricaoPt`, `spells/shield` sem `nomePt`, `spells/wish` sem `i18n`, 25 buscas PT); execução real de `node scripts/i18n-lint.mjs`, `node scripts/catalog-ptbr.mjs --check`, `cd app\server && npm test` (worktree compartilhado no main atual **35/319** e **worktree limpo destacado no `11e6cb3`** **35/311**) e `cd app\web && npm test` (worktree limpo, **25/255**); leitura editorial **integral** das **82/82** prosas e dos **182/182** nomes. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push.

---

## 1 · Veredito: **APROVADO**

**0 Bloqueadores · 0 Atritos · 4 Polimentos.**

O recorte fecha: **182/182** registros de `equipment` no overlay (182 `nomePt`, **82/82** `descricaoPt`, 0 `campos`), ids exatamente iguais aos do snapshot (diff simétrico vazio), overlay **só aditivo** (628/0; as 250 entradas anteriores byte a byte idênticas), chaves só `{nomePt, descricaoPt}` (nenhuma mecânica), snapshot **byte a byte intocado** (`20cab21f…`), lint **432/432**, validador **432/432**, servidor **35 arquivos · 311/311** no HEAD revisado (311→319 no main atual por 8 testes de push de outro card em `fa9a8ae`), web **25/255**, e **nenhum assert afrouxado** (3 asserts de estado 250→432 + 1 contagem nova de grupo). A leitura editorial integral (82/82 prosas, 182/182 nomes) não achou erro de sentido, dado, número, negrito ou resíduo EN; anomalias do EN preservadas (ladder `(5 SP)`, bottle-glass `11/2`, lamp/oil sem ponto final, `**Combustível.**  ` com dois espaços, rope com espaço inicial na 2ª linha, textos repetidos dos 3 Símbolos Sagrados e dos 2 Pergaminhos, lance `notes` array em EN).

A UI não precisou mudar (overlay lido dinamicamente — `catalog.js:418-428` `getCatalogEntry` → `applyOverlayEntry`; `Biblioteca.jsx:183-199` `blocosPt`, `:401` linha «Nome em português», `:415-431` bloco «Tradução de apoio» + «Ver original em inglês»): a ficha de `equipment` com prosa renderiza o cartão PT; as 100 sem prosa mostram só a linha do `nomePt` + «Texto do SRD (inglês)» (comportamento anterior ao PT-9, §5). Sem spec e2e/web dependendo de `equipment`. Os 4 polimentos são 3 ajustes de vocabulário em 1 string cada (`grappling-hook`, `tinderbox`, `lantern-hooded`) e 1 empate de ranking na busca global por «escudo» (REV31-01, infra de busca da fase 0/1).

---

## 2 · Achados `REV31-xx`

### REV31-01 · Polimento · dono: infra de busca (`app\server\src\catalog.js`) / decisão do dono
**O que falta:** a busca global por «escudo» não devolve o item `equipment/shield` em 1º: `searchCatalog({ q: 'escudo' })` → total 41, ordem `spells/shield` («Shield», sem nomePt) 1º, `magic-items/shield` 2º, `equipment/shield` («Shield (Escudo)») 3º, `spells/shield-of-faith` («Escudo da Fé») 4º. Causa: `scoreEntry` (`app\server\src\catalog.js:269-282`) dá **3** ao acerto exato de `namePtNorm` («escudo»), e o fallback de aliases `scoreEntryWithAliases` (`catalog.js:284-296`) dá **3** também ao acerto exato do nome EN via `PT_ALIASES` (`catalog-aliases.js:134` `escudo: ['shield']`); o empate é resolvido por `TYPE_ORDER` (`catalog.js:19` — `spells` antes de `magic-items` antes de `equipment`). O comentário do bloco (`catalog.js:265-268`) diz «texto via alias 7», mas o alias de **nome** pontua na mesma faixa 3–5 do nome PT do overlay.
**Prova (probe `node` no `catalog.js` real, HEAD `11e6cb3`):** `escudo` → `spells/shield | magic-items/shield | equipment/shield(Escudo) | spells/shield-of-faith(Escudo da Fé) | magic-items/shield-1 | magic-items/shield-2`; com `type=equipment`: total 4, `equipment/shield` **1º** (`equipment/shield, amulet, emblem, reliquary`). As outras 22 consultas PT testadas devolvem o item de `equipment` em 1º (`machado de batalha` → `battleaxe`; `espada longa` → `longsword`; `arco longo` → `longbow`; `besta pesada` → `heavy-crossbow`; `corrente` → `chain`; `lâmpada` → `lamp`; `tocha` → `torch`; `corda` → `rope`; `mochila` → `backpack`; `cota de malha` → `chain-mail`; `adaga` → `dagger`; `funda` → `sling`; `azagaia` → `javelin`; `bordão` → `quarterstaff`; `lanterna` → `lantern-bullseye`; `cajado` → `staff`; `veneno` → `poison-basic`; `perfume` → `perfume`; `vidro` → `bottle-glass`; `tenda` → `tent`; `espelho` → `mirror`; `mapa` → `map`; `livro` → `book`). Nas **26** consultas PT do probe, o mesmo empate aparece em 2 termos: «escudo» (nome PT exato 3 × alias 3, perde por `TYPE_ORDER`) e «armadura» (alias `armadura→['armor']` 3 vence «Armadura …» 4: `magic-items/armor` 1º e as 13 armaduras de `equipment` só a partir do 9º — `hide-armor` 9º, `plate-armor` 12º; antes do PT-9 essas entradas não existiam). «pá» devolve 597 por substring sem acento (comportamento anterior do índice, `shovel` 34º). O probe da evidência (`pt9-fase3.md:72`/`validacao.md:21`) foi com filtro de tipo — por isso mostrou «(4, 1º)».
**Por que polimento:** não bloqueia (a ficha abre pelo id, a busca acha o item, e o filtro `Equipamentos` o põe em 1º); mas é o termo em que o item novo de nome PT exato perde para o homônimo em EN sem tradução — e o mesmo mecanismo faz «armadura» só mostrar as 13 armaduras a partir do 9º. Para a mesa, «escudo» é o item.
**Correção mínima:** em `scoreEntryWithAliases` (`catalog.js:284-296`) dar 6/7/8 ao acerto de nome via alias (mantendo 7 para texto) — o nome PT exato (3) passa a vencer; ou não rodar o fallback de alias quando `scoreEntry` já achou nome PT exato; teste em `test/catalog-i18n.test.js` (ou `catalog.test.js`) com `searchCatalog({ q: 'escudo' }).results[0].index === 'shield'` e `type === 'equipment'`. Nada no overlay muda.

### REV31-02 · Polimento · dono: conteúdo (fase 3)
**O que falta:** `equipment/grappling-hook` (`catalog.pt-BR.json:1399`) traduz «throw the Grappling Hook at **a railing**, a ledge, or another catch» como «arremessar o Gancho de escalada em **uma grade**, uma saliência ou outro apoio». «grade» lê como grelha/grade de ferro; o «railing» de varanda/parapeito é «corrimão»/«guarda-corpo».
**Por que polimento:** só léxico (o `/api/` e o número `50`/`13` estão intactos); não induz regra errada, mas é a única escolha de termo da fase que muda o objeto descrito.
**Correção mínima:** trocar «uma grade» por «um corrimão» (ou «um guarda-corpo») na linha `:1399`; 1 string, sem número/dado/negrito — lint e validador não mudam.

### REV31-03 · Polimento · dono: conteúdo (fase 3)
**O que falta:** `equipment/tinderbox` (`catalog.pt-BR.json:1752`): EN «A **Tinderbox** is a small container holding **flint**, fire steel, and tinder…» → PT «Uma **Caixa de pederneira** é um recipiente pequeno contendo **pederneira**, ferro de fogo e acendalha…». O EN usa três palavras distintas (Tinderbox / flint / tinder); o PT usa «pederneira» para o objeto e para o flint na mesma frase.
**Por que polimento:** só se repete um termo em 1 frase; o conteúdo está correto.
**Correção mínima:** manter o nome «Caixa de pederneira» e trocar o «flint» por «sílex» (ou «pedra de fogo») na linha `:1752` — ou, se o dono preferir, renomear o item para «Caixa de isca» (aí `regras.fase3` e o `nomePt` mudam junto); 1–2 strings, números/dados intactos.

### REV31-04 · Polimento · dono: conteúdo (fase 3)
**O que falta:** `equipment/lantern-hooded` (`catalog.pt-BR.json:1481`): EN «you can lower the **hood**» → PT «você pode baixar o **abafador**». «abafador» é mais usual para som/ruído; a peça da lanterna (nome do item «Lanterna coberta») é a tampa/cobertura.
**Por que polimento:** só vocabulário; números `30/30/5` e estrutura intactos.
**Correção mínima:** «baixar a tampa» (ou «a cobertura») na linha `:1481`; 1 string, sem número/dado/negrito.

---

## 3 · Checklist

### 3.1 Integridade do snapshot e do overlay
| Item | Estado | Evidência |
|---|---|---|
| `srd-5.2.1.json` intocado | ☑ | sha256 próprio `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 B; último commit que o toca: `a9190d7`; `git diff 0e9cd2b 0feb6fb -- app/server/catalog/srd-5.2.1.json app/server/catalog/manifest.json` = vazio; `catalog-ptbr --check` → «snapshot 20cab21f9836… intacto» |
| Overlay só aditivo, arquivo separado | ☑ | `git show --numstat 0feb6fb` → `catalog.pt-BR.json` **628 insertions, 0 deletions**; 185.730 B, 1.797 linhas; sha256 próprio `7fefcf09d6c324a2e94fb1a4f6cb6610aa87886513f3810a0539f0bec231d29f` = `manifest.pt-BR.json:5`; **250/250 entradas anteriores idênticas** (deep-equal JSON por id, ordem das 250 primeiras chaves igual, cabeçalho igual); 432 entradas = 15+183+18+8+17+9+**182** |
| Só chaves permitidas | ☑ | script próprio: 0 entrada de `equipment/*` com chave fora de `{nomePt, descricaoPt, campos}`; 182 têm só `nomePt` e 82 delas `descricaoPt`; **0 `campos`**; `readOverlayStrict` aceita 432/432 |
| 182/182 ids (sem faltar/sobrar) | ☑ | script próprio: `categories.equipment` = 182; overlay `equipment/` = 182; diferença simétrica **vazia**; os demais grupos intactos (15, 183, 18, 8, 17, 9); 0 id fora dos 7 prefixos; `ids-fase3.md` (182 linhas) conferido linha a linha contra snapshot+overlay: **0 divergência** (id, name, nomePt, descricaoPt, chars EN/PT) |
| `nomePt` / `descricaoPt` completos | ☑ | 182/182 com `nomePt` não vazio; snapshot tem `description` string em **82** (100 sem prosa: 51 armas/armaduras + 49 ferramentas/focos/munição); **82/82** com `descricaoPt`; 0 `descricaoPt` sobrando |
| Glossário coerente | ☑ | `termos` 80 → **96** (+16; os 80 antigos idênticos); **16/16** novos batem pelo método `prosa` (`ocorrencias.metodo: prosa`, `:525-537`, `recontadoEm 2027-01-01`): Utilize action 38 · Holy Symbol 26 · Spellcasting Focus 13 · Material components 53 · Spell Scroll 9 · Potion of Healing 5 · Holy Water 5 · Rations 7 · Indifferent 3 · attack bonus 10 · Cleric 35 · Paladin 24 · Fiend 34 · Undead 44 · Humanoid 79 · Simple Melee weapon 1; `propriedadesDeArma` (9; contagens 9/6/9/8/6/5/7/13/7) e `maestriasDeArma` (8; 2/2/4/4/6/7/5/8; `nomePt`/`id` = PT-7) **conferem com o snapshot**; `siglas` + `SP` (`:592`); `termosProibidosNoPt` igual; `regras.fase3` (`:16`) registra as decisões; `regras.fase1b` texto idêntico (só realinhamento do diff); 0 lacuna nos 31 pares EN≥1×→PT nas 82 prosas (2 alertas do meu regex são plural «Símbolos Sagrados» ×3 e concordância «Impedida» em `net`) |
| Nomes canônicos EN preservados | ☑ | lint 0 violação; `Shield` mantido em «um Escudo (Shield)» nos 3 Símbolos Sagrados (`amulet`, `emblem`, `reliquary`); `nomes-canonicos-EN.json:19-20` `nomePtAprovado { "Shield": "Escudo" }`, os 10 `nomes` intactos; probe: `spells/shield` com `i18n` **sem** `nomePt`, `spells/wish` sem `i18n` |
| Números, dados e negritos iguais ao EN | ☑ | script próprio nas **82/82** prosas: dados (`\d+d\d+`) **82/82** iguais; números (`\d+`) **82/82 iguais nas duas direções** (0 número extra em PT); `**` 82/82 (6 marcadores em `oil`); `\n` 82/82; itálico `*` 82/82 (2× no par dos pergaminhos); espaço inicial por linha 82/82 (`rope` 2ª linha); espaço duplo 82/82 (`oil`); ponto final 82/82 (sem ponto em `lamp` e `oil`); `; + / : —` 82/82; parênteses: 6 prosas com 1 par a mais, todas previstas (`(Shield)` ×3; `(CD 10)` `ball-bearings`; `(CD 15)` `caltrops`; `(CD 13)` `hunting-trap`); aspas: 4 prosas com `"…"` retas onde o EN tem “…” curvas (`alchemists-fire`, `bedroll`, `blanket`, `waterskin` — mesmo padrão de aspas retas das fases 1–2, 14 ocorrências); apóstrofo: 2 (`entertainers-pack`/`explorers-pack`, EN «Entertainer’s Pack», PT reescrito «Pacote de artista») |
| Anomalias do EN preservadas | ☑ | `ladder`: «Lâmpada (5 SP)» (sigla `SP` em `siglas`); `bottle-glass`: «11/2 pintas»; `ball-bearings`: «10 pés quadrados» (grafia sem hífen não carrega regra); `oil`: «**Combustível.**  Óleo» (2 espaços) e último parágrafo **sem ponto**; `lamp`: frase sem ponto; `amulet`/`emblem`/`reliquary`: mesmo texto e mesma `descricaoPt`; `spell-scroll-cantrip`/`spell-scroll-level-1`: idem; `rope` e `manacles`: 2 parágrafos (`rope` com espaço inicial no 2º); `lance`: `notes: ["Two-handed unless mounted"]` **array** → fica só EN (`catalog-i18n.js:124` só aceita `notes` string) |
| `i18n-lint` cobre e passa | ☑ | `node scripts/i18n-lint.mjs` → `invariantes ok: 432/432 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto`, **exit 0** (no worktree compartilhado e no limpo). Cobertura lida (`scripts/i18n-lint.mjs:100-200, :218-240, :256-286`): leitura estrita, dados, números EN⊆PT, canônicos EN, `nomePt` só com `nomePtAprovado`, proibidos por `\b`, vazio/placeholder. **Não** coberto pelo lint (conferido por script próprio): positivos do glossário, `**`, quebras, espaço inicial, ponto final, itálico, parênteses |
| Manifest/sha coerente | ☑ | `manifest.pt-BR.json` 327 B, sha256 `fca800ee9768a4162ae54ea68bf6c5e57965a850daf0f8a9145dafccd614bfd4`, `entries:432`, `bytes:185730`, `sha256:7fefcf09…`, `sourceSnapshotSha256:20cab21f…`; `node scripts/catalog-ptbr.mjs --check` → `overlay valido: 432 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0) |
| Testes verdes, sem afrouxar | ☑ | worktree **limpo destacado em `11e6cb3`** (com `app\server\catalog` copiado — o checkout Windows com CRLF quebra o sha): `cd app\server && npm test` → **35/35 arquivos · 311/311** (10,99 s) — igual ao número do PT-9; worktree compartilhado no main atual `61dfee4` → **35/35 · 319/319** (delta = 8 testes novos em `test\push.test.js` de `fa9a8ae`, push). Diff dos testes do PT-9: só 3 asserts de estado 250→432 (`catalog-i18n.test.js:132`, `i18n-lint.test.js:65`, `:191`), +1 assert novo (`:141` `equipment/` = 182), prefixo `equipment/` no `every()` (`:144`) e títulos (`:119-120`, `:62`); nenhum assert removido/afrouxado |
| Amostra auditada | ☑ | **82/82 prosas (100%)** + **182/182 nomes (100%)** lidos integralmente EN×PT (método: leitura própria sentença a sentença + script de invariantes nas 82 prosas + probe de runtime + reconta do glossário). Resultado: **0 erro de sentido**, 0 dado/número/negrito divergente, 0 typo, 0 resíduo EN fora de `Shield` e dos nomes próprios mantidos; 4 observações → REV31-01…04 (1 de ranking de busca + 3 de vocabulário) |
| UI/categoria funciona | ☑ (com REV31-01) | overlay lido dinamicamente (`catalog.js:418-428`); `Biblioteca.jsx:183-199` (`blocosPt`: `descricaoPt` → cartão «Descrição (PT-BR)»), `:401` (linha «Nome em português: X»), `:415-431` (cartão «Tradução de apoio» + `details` «Ver original em inglês»); probe: 182 com `i18n` (82 com `descricaoPt`), `spells/shield` sem `nomePt`, `spells/wish` sem `i18n`, registro do snapshot **não** mutado, mecânica **deep-equal** ao snapshot (amostra `battleaxe, oil, shield, lance, net, dragonchess`); busca PT: em **23 das 26** consultas o item de `equipment` sai em 1º; exceções «escudo» (3º), «armadura» (as 13 armaduras a partir do 9º) e «pá» (34º, substring sem acento — pré-existente) — REV31-01; `grep` em `app\e2e\tests` e `app\web\{src,test}`: **0** referência a `equipment/`, `battleaxe` ou nome de equipamento — nenhum spec/teste depende do recorte; a UI não tem tabela de `properties`/`mastery`/`str_minimum` (fica no JSON EN de «Texto do SRD», ver §5) |

### 3.2 Conteúdo da fase 3 — **182/182**
- **Cobertura:** 182 de 182 registros de `equipment`: 38 armas + 13 armaduras/escudo + 82 itens com prosa (18 de aventureiro, kits, pacotes, ferramentas, itens mágicos simples) + 49 ferramentas/focos/munição; **182 `nomePt`**, **82 `descricaoPt`**, **0 `campos`**.
- **Fidelidade:** 82/82 lidas integralmente; dados/números/`**`/quebras/espaço inicial/ponto final idênticos em 100% das 82 prosas; PT 18.416 chars × EN 16.426 (+12,1 %); razão mín. 0,90 (`mirror`), máx. 1,41 (`ladder`). Anomalias e adições de parênteses listadas em 3.1.
- **Terminologia:** `ação de Utilizar` 38×; `teste de resistência` e `vantagem`/`desvantagem` conforme glossário; `CD` 24×, `CA` 1× e `PV` 1× (em `net`), `SP` 1× (`ladder`) — **só siglas registradas**; condições do PT-3 (Agarrado, Incapacitado, Impedido, Caído, Envenenado, Inconsciente) e perícias (Atletismo, Acrobacia, Prestidigitação, Medicina, Sobrevivência, Persuasão, Arcanismo, História, Natureza, Religião); os 16 itens citados nos pacotes usam o `nomePt` do próprio item (Mochila, Saco de dormir, Sino, Lanterna olho de boi, Fantasias, Espelho, Óleo, Rações, Caixa de pederneira, Odre, Esferas de metal, Velas, Pé de cabra, Lanterna coberta, Corda, Cobertor, Água benta, Lâmpada, Robe, Baú, Roupas finas, Tinta, Canetas de tinta, Estojos de mapa ou pergaminho, Papel, Pergaminho, Perfume, Estrepes, Livro).
- **Nomes:** 0 `nomePt` duplicado dentro da fase; 0 colisão com `nomePt` do overlay anterior; 5 nomes iguais ao EN do próprio registro (Glaive, Dragonchess, Three-Dragon Ante, Perfume, Robe — registrado em `regras.fase3` (3)); nenhum outro colide com `name` de registro do snapshot. (A duplicidade «Prestidigitação» `skills/sleight-of-hand` × `spells/prestidigitation` é anterior, REV15-…/revisao-fase1c.md:66.)

| Achado | Severidade | Arquivo:linha | Correção mínima | Dono |
|---|---|---|---|---|
| REV31-01 busca «escudo»: `spells/shield` e `magic-items/shield` antes de `equipment/shield` (empate 3×3 nome PT × alias EN) | Polimento | `app\server\src\catalog.js:269-296` (`scoreEntry`/`scoreEntryWithAliases`), `catalog-aliases.js:134` | alias de nome pontuar 6–8 (ou não rodar quando já há nome PT exato) + teste `searchCatalog('escudo')` | infra de busca / dono |
| REV31-02 `grappling-hook`: «railing» → «uma grade» | Polimento | `catalog.pt-BR.json:1399` | «um corrimão» / «um guarda-corpo» | conteúdo (fase 3) |
| REV31-03 `tinderbox`: «pederneira» para o objeto e para o flint na mesma frase | Polimento | `catalog.pt-BR.json:1752` | flint → «sílex» (ou nome «Caixa de isca») | conteúdo (fase 3) |
| REV31-04 `lantern-hooded`: «lower the hood» → «baixar o abafador» | Polimento | `catalog.pt-BR.json:1481` | «baixar a tampa» / «a cobertura» | conteúdo (fase 3) |

---

## 4 · Testes e medições — rodados de verdade

| Suíte | Comando | Resultado |
|---|---|---|
| Lint i18n (CLI) | `cd app\server && node scripts/i18n-lint.mjs` | `invariantes ok: 432/432 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** (compartilhado `61dfee4` e limpo `11e6cb3`) |
| Validador do overlay | `cd app\server && node scripts/catalog-ptbr.mjs --check` | `overlay valido: 432 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** |
| Servidor (Vitest) — HEAD revisado | worktree limpo destacado em `11e6cb3` (`git worktree add --detach`, junction de `app\node_modules`, `catalog\` copiado) → `npm test` | **35/35 arquivos · 311/311** (10,99 s) — bate com o PT-9 |
| Servidor (Vitest) — main atual | worktree compartilhado em `61dfee4` → `npm test` | **35/35 arquivos · 319/319** (10,06 s) — +8 testes de `push.test.js` (`fa9a8ae`, outro card) |
| Web (Vitest/jsdom) | worktree limpo `11e6cb3` → `cd app\web && npm test` | **25/25 arquivos · 255/255** (8,34 s) |
| Hashes próprios | `sha256sum` | snapshot `20cab21f…` (1.966.533 B) · overlay `7fefcf09…` (185.730 B, 432) · manifest `fca800ee…` (327 B) · glossário `b9835050…` (25.829 B, 96 termos) · canônicos `da887e48…` (766 B) |
| Auditoria EN×PT | script próprio (Python) | 182/182 ids; 82/82 prosas: dados/números/`**`/`\n`/`*`/espaço inicial/ponto final/`; + / : —`/espaço duplo **82/82**; parênteses 6 previstos; aspas 4 / apóstrofo 2 explicados; 0 proibido; 0 canônico ausente; 16/16 termos fase 3; 96/96 termos recontados (os 24 da fase 1 mantêm a contagem da proposta — conhecido); contagens de propriedades/maestrias conferem |
| Probe `catalog.js` | `node --input-type=module -e` | overlay 432; `equipment` 182 com `i18n` / 82 com `descricaoPt`; mecânica deep-equal ao snapshot; snapshot não mutado; `spells/shield` sem `nomePt`; `spells/wish` sem `i18n`; 26 buscas PT (REV31-01) |
| Evidência × arquivos | script próprio | `ids-fase3.md` 182 linhas ⇔ snapshot+overlay: 0 divergência; `amostras-e-anomalias.md`/`validacao.md` conferidas contra o diff |

---

## 5 · O que não verifiquei e observações

- **Suíte e2e:** não rodei — `grep` em `app\e2e\tests`/`helpers` não acha `equipment/`, `battleaxe` nem nome de equipamento (nenhum spec depende do recorte; o PT-9 não tocou e2e). **Web:** rodei (`25/255`, worktree limpo) — o PT-9 não toca `app\web`.
- **Tela de equipamento num navegador:** não abri/screenshot; a leitura do caminho de render é de código (`Biblioteca.jsx`) + probe de API. Leitor de tela real, Safari/iOS/Android, zoom 200 % e contraste por razão: não testados.
- **`web\` do original:** não lido.
- **Recontagem dos 24 termos da fase 1 do glossário:** não feita (mantêm a contagem bruta da proposta §5.1 — conhecido desde o FIX-PT-D; §4 do PT-6b).
- **Observação 1 — `lance.notes` e prosa fora de path:** `equipment/lance` tem `notes: ["Two-handed unless mounted"]` (array) e o validador só aceita `notes` string (`catalog-i18n.js:124`) → fica só EN (`regras.fase3` (8), evidência §8). As 36 ferramentas têm `utilize[].name` (57 nomes, ex. «Start a fire», «Identify a substance»), `ability`/`craft` — campos fora da lista de prosas → EN (registrado). É lacuna do validador/escopo da proposta (a fase 3 era «prosa dos 82 itens com descrição»), não do PT-9.
- **Observação 2 — `nomePtAprovado` é por `name`:** a aprovação `Shield → Escudo` (`nomes-canonicos-EN.json:19-20`) vale para qualquer registro com `name: "Shield"` (`equipment/shield`, `spells/shield`, `magic-items/shield`). Hoje só o item tem `nomePt` (probe: `spells/shield` sem `nomePt`); a guarda do `nomePt` da magia passou a ser convenção. Decisão registrada em `regras.fase3` (1) e na evidência §8 — decisão do dono, não é achado.
- **Observação 3 — itens sem prosa na ficha (pré-existente):** os 100 registros sem `description` mostram «Nome em português: X» + «Texto do SRD (inglês)»; `textoSrd(record)` (`Biblioteca.jsx:76-118`) devolve `JSON.stringify(record)` quando não há `description`/`desc`/`entries` — é o comportamento anterior ao PT-9 (não é regressão). A UI não tem tabela de `properties`/`mastery`/`armor_class`/`str_minimum` (pré-requisito de armadura): esses campos ficam no JSON EN.
- **Observação 4 — drift de docs (fora do DESTINO):** `README.md:3`, `README.md:261` e `proposta.md:3` ainda dizem **198 entradas** (faltam o PT-7 = 52 e o PT-9 = 182). Já registrado em `pt9-fase3.md` §9 e no `REV25-04` — não corrigido por esta revisão.
- **Observação 5 — HEAD/worktree:** o main andou durante a conferência (`11e6cb3` → `61dfee4`; 5 commits de outros cards; só `fa9a8ae` toca `app\server`, em push — `git diff --stat 11e6cb3..61dfee4 -- app\server\catalog app\server\test` = só `push.test.js`). No início o worktree compartilhado tinha alterações não commitadas de outros cards (push/`016-push.sql`, `src\push.js`, `test\push.test.js`, `ux\**`) — **não tocadas nem commitadas** aqui; depois elas foram commitadas em `fa9a8ae` (push) e seguintes. O commit desta revisão contém só o `revisao-fase3.md`.
- **Observação 6 — «Prestidigitação» duplicado** (`skills/sleight-of-hand` × `spells/prestidigitation`) e colisão de `nomePt` com nome EN de outro registro: só os 5 auto-homônimos (Glaive, Dragonchess, Three-Dragon Ante, Perfume, Robe) — documentado em `regras.fase3` (3).

---

## 6 · HEAD, números e commits

- **HEAD revisado:** `11e6cb3fa0f4b39fe33287ff27fecd2f77916413` — objeto PT-9 `0feb6fb5ddc7318e97f74f673cde732b6b21fdfb` (pai `0e9cd2b`); árvore de catálogo/testes i18n idêntica em `0feb6fb..11e6cb3` e no main atual `61dfee4` (`git diff --stat 11e6cb3..61dfee4 -- app\server\catalog app\server\test` = só `test\push.test.js`).
- **Números:** server **35/35 arquivos · 311/311** (worktree limpo `11e6cb3`; **319/319** no compartilhado `61dfee4` por 8 testes de push de `fa9a8ae`); web **25/25 · 255/255** (limpo `11e6cb3`); lint i18n **432/432**; validador **432/432**; overlay `7fefcf09…` (432 entradas, 185.730 B, 1.797 linhas); manifest `fca800ee…` (327 B); glossário `b9835050…` (96 termos, 25.829 B); snapshot `20cab21f…` intacto; recorte **182/182** (38 armas + 13 armaduras/escudo + 49 ferramentas/focos/munição + 82 com prosa); **82/82** prosas auditadas (100 %) e 182/182 nomes; **0 B · 0 A · 4 P**.
- **Commit desta revisão:** `docs(review): revisao da fase 3 da traducao PT-BR` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> §3 fase 3 (:57); §2 números (:42); §4 overlay (:68-122); §5 glossário/não-traduzir (:125-157); §6.3 lint (:165-168)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase2.md
 -> padrão da revisão anterior (REV21-01…03; tabela :72-76; SOURCES :116-156)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase2b.md
 -> re-review (12/12 e2e; 36/36 termos; 8 siglas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt9-fase3.md
 -> evidência do PT-9 (:9 recorte; :18-24 arquivos; :28-37 decisões; :39-43 glossário; :45-60 anomalias; :62-74 validação; :80-86 dúvidas; :88-93 pendências)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt9-fase3\03-dossiers\ids-fase3.md
 -> tabela dos 182 ids (conferida: 182/182, 0 divergência)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt9-fase3\03-dossiers\amostras-e-anomalias.md
 -> 3 amostras EN→PT (:5-33); anomalias (:35-51)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt9-fase3\03-dossiers\validacao.md
 -> saídas reais dos comandos (:5-22); ajuste dos testes (:24-27)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :1168-1795 equipment (182 entradas); :1397-1401 grappling-hook (REV31-02); :1479-1483 lantern-hooded (REV31-04); :1750-1754 tinderbox (REV31-03); :1548 net; :1552 oil; :1472 lance; :1675 shield
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :16 regras.fase3; :430-511 16 termos novos; :525-537 ocorrencias; :592 sigla SP; :600-699 propriedadesDeArma/maestriasDeArma; 703 linhas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-9 sha 7fefcf09…, 185730 bytes, 432 entradas, sourceSnapshotSha256 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\nomes-canonicos-EN.json
 -> :7-18 10 nomes; :19-21 nomePtAprovado { Shield: Escudo }
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :19 TYPE_ORDER; :265-268 regra de pontuação; :269-282 scoreEntry; :284-296 scoreEntryWithAliases (REV31-01); :341-416 searchCatalog; :418-428 getCatalogEntry
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-aliases.js
 -> :134 escudo: ['shield'] (REV31-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-i18n.js
 -> :124 notes só string (lance)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> :100-200 lintOverlayInvariants; :218-240 lintCatalogDir; :256-286 CLI
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\catalog-ptbr.mjs
 -> validador schema/hash/ids (--check)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :120-145 432 e grupos (+ equipment 182); :186-200 fireball/wish
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :62-65 checked 432; :191 CLI 432/432
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :76-118 textoSrd; :183-199 blocosPt; :401 linha nome PT; :415-431 cartão «Tradução de apoio» + «Ver original em inglês»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\rulesets\dnd5e-2024\catalog-data.js
 -> :31-34 tipo equipment «Equipamentos»
```
