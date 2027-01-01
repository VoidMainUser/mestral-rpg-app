# PT-16 · Revisão da fase 6 da tradução PT-BR — `spells` nv 4–9 (PT-15, 156 magias)

- **Card:** PT-16 (`t_7e969428`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase6.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `d39b50fe2ea4f1d92ac192d568bb277b868072af` — HEAD no início da conferência, que já traz `d4ce920b61ce8d316d8d96c70e211974c9ae5a15` «feat(catalog): traducao pt-BR da fase 6 (magias nv 4-9)» (objeto **PT-15**, pai `a640082`). O único commit por cima do objeto é `d39b50f` «fix(catalog): .gitattributes cobre tambem o snapshot SRD (eol=lf)…», de outro card, que toca só `.gitattributes` (5/4) — `git diff --stat d4ce920..d39b50f` = `.gitattributes` apenas; nos caminhos do PT-15 (`app/server/catalog/pt-BR/**`, `app/server/test/**`, `evidencia/**`) a árvore é a do `d4ce920`. HEAD ao fim da conferência: `d39b50f` (worktree limpo; só um arquivo não rastreado de outro card, `evidencia/pos-fase-b/deploy-r3.md`, não tocado).
- **Objeto (1 commit):** `d4ce920` — `catalog.pt-BR.json` (+753/−0), `glossario.json` (88/3), `manifest.pt-BR.json` (3/3), `test/catalog-i18n.test.js` (31/9), `test/i18n-lint.test.js` (3/3) e `evidencia/pos-fase-b/pt15-fase6.md` (+99) + pirâmide (`00-index`, `01-summary/resumo-docs`, `02-analysis/mapa-codigo-doc`, `03-dossiers/{amostras-e-anomalias, ids-fase6, validacao}`). `app\server\catalog\srd-5.2.1.json`, `catalog\manifest.json`, `nomes-canonicos-EN.json`, `app\server\src\**`, `app\server\scripts\**`, `app\web\**` e `app\e2e\**` **não** aparecem no diff.
- **Método:** leitura de `proposta.md`, dos padrões anteriores (`revisao-fase2.md`, `revisao-fase2b.md`, `revisao-fase5c.md`), de `evidencia\pos-fase-b\pt15-fase6.md` e da pirâmide; leitura do diff e dos arquivos no HEAD; **hashes próprios** (`sha256sum` no disco e `git show d4ce920:<path>` no blob); **script próprio** (Python) de auditoria — 929 entradas; 156/156 ids por `level` ≥ 4 (diferença simétrica vazia); chaves; paths; **200/200 campos** EN×PT nas duas direções (dados, números, `**`/`*`, `\n`, separadores `\n  `/`\n   `/`\n\n`, `|`, `•`, `—`/`–`/`−`, `\r`, espaço inicial, ponto final, `;`, apóstrofo curvo, comprimento, razão); cabeçalhos EN residuais; termos proibidos; nomes canônicos; referências a monstros e a magias; glossário (151 termos reconferidos; 13 novos: `ocorrenciasSnapshot` + `notas`); **detecção de template divergente** (frases EN idênticas → PT divergente, por pareamento de frases e por similaridade); **probe `node`** sobre `catalog.js` real (`getCatalogEntry`/`searchCatalog`); execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test`, `cd app\web && npm test` e da spec e2e `18-pt2-traducao.spec.mjs` (12 passed · 2 failed); leitura editorial EN×PT de **104 campos distintos (52,0 %)** em 84/156 magias = 60 descrições (32 estratificadas — toda 5ª na ordem do snapshot — + 28 dirigidas/integrais) + **44/44 `higher_level`** + varredura PT-only de 19 descrições adicionais; **156/156 nomes** conferidos contra `ids-fase6.md`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push; sem `kanban_block`.

---

## 1 · Veredito: **AJUSTES**

**0 Bloqueadores · 1 Atrito · 6 Polimentos.**

O conteúdo e o mecanismo passam com folga: **156/156** magias nv 4–9 no overlay (**200/200** campos — 156 `descricaoPt` + 44 `campos.higher_level`; 139.242 chars EN → 148.555 PT; 25.104 → 26.543 palavras), **153 `nomePt`** + 3 sem nome (`clone`, `geas`, `tsunami`), ids exatamente iguais aos do snapshot (diferença simétrica vazia; `spells` **339/339**), overlay **só aditivo** (753/0; as 773 entradas anteriores deep-equal e na mesma ordem; as 156 novas no fim, ordenadas por (nível, `index`)), chaves só `{nomePt, descricaoPt, campos}` (campos só `higher_level`), snapshot **byte a byte intocado** (`20cab21f…`, 1.966.533 B), lint **929/929**, validador **929/929**, servidor **35 arquivos · 323/323**, web **32 arquivos · 387/387**. A leitura editorial (104 campos distintos, 84/156 magias; 44/44 `higher_level`) não achou erro de sentido, dado ou número: dados **200/200**, números **200/200** nas duas direções, `**`/`*` 0=0, `\n` 438=438, `|` 292=292 (12 campos), `•` 27=27 (5), espaço inicial 8=8, `—` 8→27 (com o hífen-aposto do EN virando `—`, como na fase 2), `\r` do `control-water` 5=5, 0 resíduo EN, 0 cabeçalho EN, 0 termo proibido, 0 nome canônico; `higher_level` 37/37 grupos de EN idêntico com PT idêntico e fórmulas iguais às da fase 2.

O que segura o APROVADO é **um atrito de integração fora do conteúdo**: a spec e2e `18-pt2-traducao` ainda fixa que **Wish é «item sem tradução»** — e `spells/wish` agora tem `i18n` (`catalog.pt-BR.json:5609-5611`). Rodei: **12 passed · 2 failed** (desktop e mobile) no mesmo assert já no `:96` (a linha da lista agora é «Wish (Desejo)»). É o mesmo formato de REV21-01 (fase 2/Fireball) — o job e2e do CI roda a suíte inteira no próximo push → vermelho. Os 6 polimentos são 3 de conteúdo (célula «Halfling» em `reincarnate`; templates PT divergentes para EN idêntico nos 3 Dominate e na frase do lago de `hallucinatory-terrain`/`mirage-arcane`; nomes de monstro em `create-undead`/`awaken` contra o catálogo) e 3 de evidência/manifesto (números e afirmações em `pt15-fase6.md`/`validacao.md`/`resumo-docs.md`; células erradas em `amostras-e-anomalias.md`; método misto nas contagens do §4). Nenhum muda número, dado ou regra do overlay.

---

## 2 · Achados `REV38-xx`

### REV38-01 · Atrito · dono: e2e (`tests/18-pt2-traducao.spec.mjs`) / PT-15
**O que falta:** o teste «item sem tradução (Wish, magia nv 9 fora da fase 2)» (`app\e2e\tests\18-pt2-traducao.spec.mjs:88-115`; comentário `:85-87` diz «`spells/wish` não tem `i18n` no catalog.pt-BR.json») ficou preso à fase 2. No HEAD, `spells/wish` tem `i18n` (`catalog.pt-BR.json:5609-5611`: `nomePt` «Desejo» + `descricaoPt`) → a busca mostra «Wish (Desejo)» (`.cat-nome-pt`, `Biblioteca.jsx:348`) e a ficha mostra `section.cat-pt`, `.cat-nome-pt-linha` e «Ver original em inglês», sem o heading «Texto do SRD (inglês)» (`Biblioteca.jsx:430-462`). **Rodei:** `E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` → **12 passed · 2 failed** (1,2 min); as 2 falhas são o teste do Wish (desktop e mobile) já no `:96` (`hasText: /^Wish$/` não casa com «Wish (Desejo)»); os asserts seguintes (`:98`, `:100-103`, `:106-109`) também cairiam.
**Por que atrito:** um teste e2e quebrado fora do pacote da fase 6 (o produto está correto; o teste é que ficou preso à fase 2) e o CI roda a suíte inteira no próximo push. Nenhum texto do overlay ou regra é afetado.
**Correção mínima:** trocar o exemplo «sem tradução» por um registro ainda fora das fases entregues (5a/5d — ex.: `magic-items/armor`, `getCatalogEntry('magic-items','armor')` sem `i18n`; ou `classes/fighter`), mantendo os mesmos asserts; opcionalmente um bloco do `spells/wish` (nv 9) com o cartão PT + «Desejo» + «Ver original em inglês» (como o do Fireball em `:117-148`). Nada a mudar em `app\server`/`app\web`.

### REV38-02 · Polimento · dono: conteúdo (fase 6)
**O que falta:** `spells/reincarnate` `descricaoPt` (`catalog.pt-BR.json:5193`), tabela de espécies linha 7: «| 7 | Halfling |» mantém o EN, enquanto a espécie tem `nomePt` «Pequenino» na fase 1b (`species/halfling`, `catalog.pt-BR.json:1156-1157`) e a própria evidência (`amostras-e-anomalias.md:137`) lista «Pequenino» entre as opções adotadas; as outras 8 linhas estão em PT (Draconato, Anão, Elfo, Gnomo, Golias, Humano, Orc, Tiefling).
**Por que polimento:** 1 célula de tabela; dado e números intactos (`1d10` preservado); o texto continua legível.
**Correção mínima:** «| 7 | Halfling |» → «| 7 | Pequenino |» (1 string).

### REV38-03 · Polimento · dono: conteúdo (fase 6)
**O que falta:** frases EN idênticas com PT divergente (a evidência afirma em `pt15-fase6.md:58` «0 grupo de EN idêntico com PT divergente nos templates de frase»):
- **Dominate trio** (`dominate-beast :4936`, `dominate-person :5110`, `dominate-monster :5509`) — 5 frases idênticas no EN com variantes PT:
  - «The target has Advantage on the save if you or your allies are fighting it.» → monster «vantagem no teste» × beast/person «vantagem no teste de resistência»;
  - «If it completes an order and doesn't receive further direction from you…» → «Se completar uma ordem…» (beast) / «Se cumprir uma ordem…» (person) / «Se ele concluir uma ordem…» (monster);
  - «You can command the target to take a Reaction but must take your own Reaction to do so.» → «…que use uma reação… usar a sua própria reação» (beast) / «…que realize uma reação… realizar a sua própria reação» (person) / «…que realize uma reação… gastar sua própria reação» (monster);
  - «On your turn, you can use this link to issue commands…» → monster «(não é necessária uma ação)… "Mover-se para lá"… "Trazer aquele objeto"» × beast/person «(sem exigir ação)… "Mover-se até ali"… "Pegar aquele objeto"»;
  - «The target does its best to obey on its turn.» → beast «faz o melhor que pode» × monster/person «faz o possível».
- **hallucinatory-terrain `:4977` × mirage-arcane `:5438`** — «A pond can be made to seem like a grassy meadow, a precipice like a gentle slope, or a rock-strewn gully like a wide and smooth road.» → «Um lago pode parecer um prado coberto de grama, … um barranco cheio de pedras …» × «Uma lagoa pode parecer um prado verdejante, … uma ravina cheia de pedras …».
**Por que polimento:** léxico/estilo; sentido, números e dados idênticos (conferido 200/200).
**Correção mínima:** escolher 1 forma por frase idêntica (`dominate-beast` como base, ≈10 strings; 1 na frase do lago) e registrar em `regras.fase6` — ou declarar aceita a variação. Decisão do dono.

### REV38-04 · Polimento · dono: conteúdo (fase 6)
**O que falta:** nomes de monstro no corpo do texto divergem do catálogo:
- `spells/create-undead` `campos.higher_level` (`catalog.pt-BR.json:5267`) traduz «Ghasts» → «Carniçais Abjetos» e «Wights» → «Espectros»; o catálogo mantém `monsters/ghast` (`:2349`) e `monsters/wight` (`:3750`) **sem `nomePt`** (ficam EN, regra da fase 5c (3)) e «Espectro» é o `nomePt` de `monsters/specter` (`:3330-3331`) — colisão com outra criatura;
- `spells/awaken` (`:5058`) usa «Arbusto Desperto»/«Árvore Desperta» × `monsters/awakened-shrub`/`awakened-tree` com `nomePt` «Arbusto desperto»/«Árvore desperta» (caixa do segundo termo difere).
**Por que polimento:** léxico; nenhum dado/regra muda (são nomes de criaturas nas opções).
**Correção mínima:** em `create-undead:5267` usar «Ghasts»/«Wights» (EN, como o catálogo) ou adicionar o `nomePt` de Ghast/Wight ao overlay antes (fora do PT-15); em `awaken:5058` alinhar a caixa ao `nomePt` do catálogo («Arbusto desperto»/«Árvore desperta») ou o contrário. Decisão do dono.

### REV38-05 · Polimento · dono: evidência (PT-15)
**O que falta:** 4 imprecisões de número/rastreabilidade:
- `pt15-fase6.md:12` e `pt15-fase6\01-summary\resumo-docs.md:3`: «148.548 chars PT» — a soma real de `descricaoPt` + `campos.higher_level` é **148.555** (140.264 + 8.291; o EN 131.791 + 7.451 = 139.242 confere);
- `pt15-fase6.md:45` e `03-dossiers\validacao.md:30`: a razão «mín. 0,967 (`prismatic-spray`) · máx. 1,227 (`blight`)» está na frase dos «200/200 campos», mas só vale para as 156 `descricaoPt`; nos 200 campos o mín. é 0,934 (`arcane-hand` `higher_level`) e o máx. 1,342 (`charm-monster`/`freedom-of-movement`/`hold-monster` `higher_level`). A média 1,077 confere (média por campo nos 200);
- `pt15-fase6.md:60` diz «`regras.fase6` com as decisões (1)–(10)» — a regra tem **(1)–(11)** (`glossario.json:19`);
- `pt15-fase6.md:88` diz que `Feywild`/`Shadowfell` ficam em EN «registrado em `regras.fase6` (4)/(10)» — **não** há menção a Feywild/Shadowfell em `regras.fase6` (nem no glossário): (4) é «magias citadas no corpo» e (10) é «pronomes e gênero».
**Por que polimento:** rastreabilidade; nenhum texto do overlay ou regra é afetado.
**Correção mínima:** corrigir os 4 pontos (148.555; «razão das 156 descrições» ou 0,934–1,342 nos 200; (1)–(11); registrar Feywild/Shadowfell na regra (10) ou tirar a frase).

### REV38-06 · Polimento · dono: evidência/dossiê (PT-15)
**O que falta:** 4 células erradas em `evidencia\pos-fase-b\pt15-fase6\03-dossiers\amostras-e-anomalias.md` §2:
- `:87` «travessão `—` | `teleport` (EN 8) → PT 27» — `teleport` mantém **8=8**; os 27 são o total PT dos 200 campos = 8 do `teleport` + **19 novos** em 10 campos por hífen-aposto do EN (a citação da linha é de `teleportation-circle`, não de `teleport`);
- `:88` «hífen-aposto virou `—` | teleportation-circle, raise-dead, astral-projection, mind-blank» — os campos são **10**: + `contingency`, `fabricate`, `locate-creature`, `mass-suggestion`, `prismatic-wall`, `resilient-sphere` (9 campos com 0→2 e `teleportation-circle` 0→1);
- `:89` «`1/2`, `5+`, `10+` | giant-insect (`10+` em `HP 30 + 10 …`? não: `20+`/`10+` do bloco), blade-barrier» — `1/2` só ocorre em `forcecage` (2=2), `10+` só em `commune-with-nature` (1=1), `5+`/`20+` **não ocorrem** no recorte; `giant-insect` e `blade-barrier` não têm nenhum dos três. A célula traz ainda a dúvida de rascunho («…? não: …»);
- `:34` (amostra 1.2) cita o EN como «ND / CR None (XP 0; …)» — o snapshot diz «CR None (XP 0; …)»; o «ND /» é anotação, não texto do EN.
(`pt15-fase6.md:49` repete «`—` do EN (8 em `teleport` → 27 no PT, 0 a menos)».)
**Por que polimento:** documentação; o overlay está correto (verificado: `—` 8 EN → 27 PT; 10 campos de hífen-aposto; `1/2` 2=2 em `forcecage`; `10+` 1=1 em `commune-with-nature`).
**Correção mínima:** reescrever as 4 células como acima e apagar a dúvida de rascunho.

### REV38-07 · Polimento · dono: evidência (PT-15)
**O que falta:** as contagens de termos do §4 (`pt15-fase6.md:46`) misturam critérios: «advantage 18 → vantagem 18» conta também `disadvantage` (substring; com limite de palavra é **9 → 9**); «Sphere 25 → 32» conta o EN sensível a caixa (25 maiúsculas + 7 minúsculas = 32); «saving throw 108» inclui `saving throws` (com `\b` = 105); «Cube 14 → 17», «Hit Point maximum 6 → 7» e «Bright Light 5 → 6» comparam singular/caixa EN com plural/caixa PT. Com método único (limite de palavra, caixa insensível) os pares são: saving throw 105→137 (o PT absorve também «save» isolado), advantage **9→9**, disadvantage 9→9, spell slot 51→52 (51 + 1 plural), Hit Points 51→58, Temporary Hit Points 9→9, Hit Point maximum 6→7, Bright Light 6→6, Dim Light 4→4, Emanation 11→11, Cylinder 13→13, Sphere 32→32, Cube 14→17 (3 «Cubos»), Difficult Terrain 10→11, GM 25→25, Bonus Action 10→10, Concentration 7→7, Long Rest 8→8, spell save DC 12→12, spellcasting ability 9→9, Challenge Rating 9→9, Darkvision 4→4, Truesight 3→3, Blindsight 2→2.
**Por que polimento:** a conclusão (nenhum termo faltando) se mantém; é só método/afirmação da evidência.
**Correção mínima:** fixar o método (limite de palavra, caixa insensível) e reemitir as contagens do §4 — ou anotar que algumas são por substring/caixa.

---

## 3 · Checklist

### 3.1 Integridade do snapshot e do overlay
| Item | Estado | Evidência |
|---|---|---|
| `srd-5.2.1.json` intocado | ☑ | sha256 próprio `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 B; `git show --name-only d4ce920` não o inclui; `catalog-ptbr --check` → «snapshot 20cab21f9836… intacto» |
| Overlay só aditivo, arquivo separado | ☑ | `git show --numstat d4ce920` → `catalog.pt-BR.json` **753 insertions, 0 deletions**; as 773 entradas anteriores **deep-equal** ao pai `a640082` e na mesma ordem (0 alteradas); 156 novas no fim, ordenadas por (nível, `index`) (`spells/arcane-eye :4860` … `spells/wish :5609`); 4.861 → 5.614 linhas; blob LF 668.164 B, sha `c949f6a5…` (= `manifest.pt-BR.json:5`); 929 = 15 condições + **339** magias + 18 perícias + 8 maestrias + 17 talentos + 9 espécies + 182 equipamentos + 341 monstros |
| Só chaves permitidas | ☑ | script próprio: 0 entrada de `spells/*` (recorte) com chave fora de `{nomePt, descricaoPt, campos}`; `campos` só `higher_level` (0 outro path); 153 com `nomePt`, 3 sem (`clone`, `geas`, `tsunami`); 44 com `campos`; validador aceita 929/929 |
| **156/156 ids** (sem faltar/sobrar) | ☑ | `spells` 339 → `level` ≥ 4 = **156** (nv 4=34, 5=38, 6=31, 7=20, 8=17, 9=16); overlay `spells/` = 339 (183 nv 0–3 + 156); diferença simétrica **vazia**; 0 id fora de `spells/`; `ids-fase6.md` (156 linhas: id, `name`, `nomePt`, `higher_level`) ⇔ snapshot+overlay: **0 divergência** (0 nome/`nomePt`/coluna errados; contagens por nível 34/38/31/20/17/16 conferem) |
| Campos de prosa completos | ☑ | 156/156 `descricaoPt` + 44/44 `campos.higher_level` = **200/200**; EN `description` 156, `higher_level` 44 → 0 faltando, 0 sobrando; 0 path fora de `descricaoPt`/`higher_level` |
| Glossário coerente | ☑ | `termos` 138 → **151** (+13; os 138 anteriores idênticos — diff 88/3 em `regras.fase6` `:19`, bloco novo `:769-846`, `ocorrencias.aplicaSe` `:869`, `recontadoEm` `:870`, `card` `:871`, sigla `PO` `:932`); **13/13 `ocorrenciasSnapshot`** batem na reconta própria pelo método `prosa` (3, 15, 5, 2, 1, 40, 18, 24, 83, 12, 7, 13, 3); **13/13 `notas`** batem na contagem do EN nos 200 campos (2, 3, 5, 2, 1, 16, 4, 8, 21, 6, 7, 5, 2); `regras.fase6` (1)–(11) conferida (153+3 nomes, fórmulas, blocos de estatísticas, estrutura); `termosProibidosNoPt` igual; `siglas` PO/GP confere (5 ocorrências) |
| Termos do glossário aplicados | ☑ | por campo/2 direções (limite de palavra, caixa insensível): saving throw 105→137 («teste de resistência» tb para «save» isolado) · advantage 9→9 · disadvantage 9→9 · spell slot 51→52 · Hit Points 51→58 · Temporary Hit Points 9→9 · Hit Point maximum 6→7 · Bright Light 6→6 (luz plena) · Dim Light 4→4 (luz penumbra) · Emanation 11→11 · Cylinder 13→13 · Sphere 32→32 · Cube 14→17 · Difficult Terrain 10→11 · GM 25→25 (Mestre) · Bonus Action 10→10 · Concentration 7→7 · Long Rest 8→8 · spell save DC 12→12 · spellcasting ability 9→9 · Challenge Rating 9→9 · Darkvision 4→4 · Truesight 3→3 · Blindsight 2→2. Ver REV38-07 (método do §4 da evidência) |
| Nomes canônicos EN preservados | ☑ | lint 0 violação; `nomes-canonicos-EN.json` não alterado (`da887e48…`); nenhum dos 10 nomes ocorre no recorte EN (0 → 0 no PT); `spells/fireball` segue sem `nomePt` |
| Números, dados e negritos iguais ao EN | ☑ | script próprio nos **200/200** campos, duas direções: multiconjunto de dados **200/200 igual**; números **200/200 iguais** (0 faltando, 0 sobrando); `**` **0=0**; `*` **0=0**; `\n` **438=438**; `\n  ` 281=281; `\n   ` 6=6 (`astral-projection`, `fabricate`, `maze`, `teleport`, `true-polymorph`, `weird`); `\n\n` 4=4 (`creation`, `divine-word`, `reincarnate`, `teleport`); `|` **292=292** (12 campos); `•` **27=27** (5); `—` 8→27; `\r` 5=5 (`control-water`); espaço inicial 8=8 (`charm-monster`, `clone`, `demiplane`, `geas`, `greater-invisibility`, `planar-binding`, `resurrection`, `simulacrum`); `’` 0=0; 0 HTML/placeholder; 0 PT==EN; 0 resíduo de stopword EN; `;` +1 em `instant-summons` (estilo); razão por campo 0,934–1,342 (ver REV38-05); maior PT: `wish` 3.748 (EN 3.464); `ft.` 14→0; `1,000`→`1.000` 4×; `25 percent`→«25 por cento» 3×; `GP`→`PO` 5× |
| Anomalias do EN preservadas | ☑ | `\r\r\n` do `control-water` 5=5 · hífen-aposto do EN (`spell-called`, `cut-which`, `skill-such`, `footby`) virou `—` em 10 campos (convenção da fase 2) · `1/2` 2=2 (`forcecage`) · `10+` 1=1 (`commune-with-nature`) · `7+`/`8+` 1=1 (`dominate-beast`/`dominate-person` `higher_level`) · `teleport` com tabela, `•`, `—` e `\n\n` idênticos · `telekinesis` truncado do EN preservado (EN termina «manipulating a simple tool,», PT «como manipular uma ferramenta simples,») · typo do EN `10-footby-20-foot` normalizado («10 pés por 20 pés») · `d'água` reto ×4 |
| Cabeçalhos | ☑ | `Failed Save:`/`Successful Save:` → «Falha:»/«Sucesso:» (prismatic-spray/wall; 5+5) · `Half as much damage.` → «Metade desse dano.» · `Additional Effects:` → «Efeitos Adicionais:» · `Special.` → «Especial.» · `Set the Trigger.` → «Definir o Gatilho.» · blocos de estatísticas: `Melee Attack Roll:` → «Jogada de Ataque Corpo a Corpo:», `Hit:` → «Acerto:», `Failure:`/`Success:` → «Falha:»/«Sucesso:» (Title Case, `find-steed`) · **0 cabeçalho EN remanescente** (grep `Attack Roll`, `Saving Throw`, `Hit:`, `Failed Save`, `Successful Save`, `Half as much`, `Failure:`, `Success:`, `Trigger:`, `Response:`) |
| Termos proibidos no PT | ☑ | 0 (`saving throw`, `spell slot`, `advantage`, `disadvantage`), por `\b`, lint + script próprio |
| `higher_level` coerente com a fase 2 | ☑ | 44/44 em `campos.higher_level` (nunca `descricaoPt`), sem cabeçalho próprio; 37 grupos de EN idêntico → 1 só PT (0 grupo com 2 PT); fórmulas iguais às da fase 2 («Você pode escolher uma criatura adicional como alvo para cada nível de espaço de magia acima de N»; «O dano aumenta em XdY para cada nível de espaço de magia acima de N»; «A cura aumenta em…»); 3 blocos de estatísticas (giant-insect, summon-dragon, animate-objects) na convenção do `find-steed` (CA/PV/MOD/RES/ND/BP, «Sem Tendência»/«Neutro», títulos e nomes de traços/ações em PT) |
| `i18n-lint` cobre e passa | ☑ | `node scripts\i18n-lint.mjs` → `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto`, **exit 0** |
| Manifest/sha coerente (LF) | ☑ | `manifest.pt-BR.json` 327 B, sha `122bca56…`, `entries:929`, `bytes:668164`, `sha256:c949f6a5…` = sha próprio do blob LF; `--check` → `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0); sha do disco = sha do blob de `d4ce920` (arquivo em LF) |
| Testes verdes, sem afrouxar | ☑ (com REV38-01 no e2e) | `cd app\server && npm test` → **35/35 arquivos · 323/323**; `cd app\web && npm test` → **32/32 · 387/387**; diff dos testes: asserts de estado 773→**929** (`catalog-i18n.test.js:132`, `i18n-lint.test.js:65`, `:191`), grupo `spells/` 183→**339** (`:138`), comportamento da fase 6 (`:219-236`: wish com `nomePt` «Desejo»+`descricaoPt`; banishment com `campos.higher_level` e EN intacto; geas sem `nomePt`), ranking de busca atualizado (`:287-291`, `:329-340`), **nenhum assert removido/afrouxado**; e2e spec 18: 12 passed · 2 failed (REV38-01) |
| Amostra auditada | ☑ | **104 campos distintos (52,0 % de 200) em 84/156 magias**: 60 descrições = 32 estratificadas (toda 5ª na ordem do snapshot) + 28 dirigidas/integrais (`teleport`, `prismatic-wall`, `wish`, `prismatic-spray`, `creation`, `divine-word`, `reincarnate`, `scrying`, `confusion`, `control-weather`, `commune-with-nature`, `greater-restoration`, `guards-and-wards`, `private-sanctum`, `dominate-beast/monster/person`, `hallucinatory-terrain`, `mirage-arcane`, `create-undead`, `clone`, `demiplane`, `geas`, `charm-monster`, `greater-invisibility`, `planar-binding`, `resurrection`, `simulacrum`, `astral-projection`, `fabricate`, `maze`, `true-polymorph`, `weird`, `animate-objects`, `giant-insect`, `summon-dragon`) + **44/44 `higher_level`** (todos) + varredura PT-only de 19 descrições (`symbol`, `eyebite`, `imprisonment`, `control-water`, `antipathy-sympathy`, `gate`, `time-stop`, `meteor-swarm`, `shapechange`, `foresight`, `true-resurrection`, `mass-heal`, `power-word-kill/heal`, `plane-shift`, `etherealness`, `forcecage`, `mind-blank`, `harm`); 156/156 nomes via `ids-fase6.md`. Resultado: **0 erro de sentido**, 0 dado/número divergente, 0 typo, 0 resíduo EN; 3 achados de conteúdo (REV38-02…04) |
| UI (ficha de magia) | ☑ | `blocosPt` (`Biblioteca.jsx:197-214`) → `descricaoPt` «Descrição (PT-BR)» + `ROTULO_CAMPO_PT.higher_level` «Nível superior (higher_level)» (`:176`); `h1` EN + selo «PT-BR» com `nomePt` (`:413-415`); probe `node`: `wish` `{locale, nomePt:«Desejo», descricaoPt}`, `banishment` + `campos.higher_level`, `geas` sem `nomePt` + `campos`, `giant-insect` «Inseto Gigante», `clone` sem `nomePt`, `fireball` sem `nomePt` e com `higher_level`, `monsters/aboleth` intacto; buscas PT em 1º: desejo→`wish`, banimento→`banishment`, parede de fogo→`wall-of-fire`, bola de fogo→`delayed-blast-fireball` (2º `fireball`), restauração maior→`greater-restoration`, enxame de meteoros→`meteor-swarm`, tempestade de gelo→`ice-storm`, murchar→`blight`, portão→`gate`; web 32/32 · 387/387; e2e spec 18 12/14 — único vermelho é o texto do Wish «sem tradução» (REV38-01) |

### 3.2 Conteúdo da fase 6 — **156/156**
- **Cobertura:** 156 de 156 magias nv 4–9 (34+38+31+20+17+16); 200/200 campos (156 `descricaoPt` + 44 `higher_level`); 153 `nomePt`, 3 sem (`clone`, `geas`, `tsunami`); 0 chave proibida.
- **Fidelidade:** 104 campos lidos integralmente (52,0 %) + 44/44 `higher_level`; dados/números/`**`/quebras/pipe/bullet/espaço inicial idênticos em 200/200; PT 148.555 chars × EN 139.242 (+6,7 %); palavras 26.543 × 25.104; razão 0,93–1,34 por campo.
- **Terminologia:** condições do PT-3 em maiúscula («condição Impedido», «Cego», «Atordoado», «Inconsciente», «Enfeitiçado», «Amedrontado», «Paralisado», «Petrificado», «Envenenado», «Caído», «Surdo», «Exausto»), tamanhos minúscula/Maiúscula conforme posição (padrão das fases 2–5), tipos de dano em minúscula («dano de fogo/ácido/relâmpago/veneno/frio/força/psíquico/necrótico/trovejante/contundente/perfurante/radiante»), formas de área (Cone, Linha, Esfera, Cilindro, Cubo, Emanação), ações 2024 («ação de Magia», «ação bônus», «ação de Estudo», «ação de Ataque», «ação de Esquivar», «ação de Disparada», «ação de Desengajar»), magias nv 0–3 com `nomePt` da fase 2 (Dissipar Magia, Remover Maldição, Rajada de Vento, Tranca Arcana, Boca Mágica, Nuvem Fétida, Sugestão, Luzes Dançantes, Respirar na Água, Círculo Mágico, Proteção contra o Bem e o Mal, Escuridão, Luz do Dia, Silêncio, Línguas, Teia, Sono, Medo) e do recorte com `nomePt` próprio (Restauração Maior, Ressurreição Verdadeira, Ressurreição, Curar, Desejo, Deslocamento Planar, Portão, Campo Antimagia, Desintegrar, Carne para Pedra, Polimorfia, Adivinhação, Parede de Força, Passagem na Pedra, Criação), `Feywild`/`Shadowfell` em EN; «GM» → «Mestre»; `GP` → `PO`.
- **Nomes:** 0 `nomePt` duplicado no recorte (o único duplicado do overlay, «Prestidigitação» em `spells/prestidigitation` e `skills/sleight-of-hand`, é pré-existente); 0 `nomePt === name`; 153 nomes conferidos na tabela dos ids (0 divergência).

| Achado | Severidade | Arquivo:linha | Correção mínima | Dono |
|---|---|---|---|---|
| REV38-01 e2e `18` fixa `spells/wish` «sem tradução» → **2/2 failed** (`:96`) | Atrito | `app\e2e\tests\18-pt2-traducao.spec.mjs:85-115` (`:96`, `:88`); `catalog.pt-BR.json:5609-5611`; `Biblioteca.jsx:348`, `:430-462` | trocar o exemplo «sem tradução» por `magic-items/armor`/`classes/fighter` (5a/5d) mantendo os asserts (+ bloco opcional do Wish PT) | e2e / PT-15 |
| REV38-02 `reincarnate` linha 7 da tabela: «Halfling» × `species/halfling` «Pequenino» | Polimento | `catalog.pt-BR.json:5193` × `:1156-1157`; `amostras-e-anomalias.md:137` | «| 7 | Pequenino |» (1 string) | conteúdo (fase 6) |
| REV38-03 templates PT divergentes para EN idêntico: Dominate trio (5 frases) e frase do lago (`hallucinatory-terrain` × `mirage-arcane`) | Polimento | `:4936`, `:5110`, `:5509`; `:4977` × `:5438` | 1 forma por frase idêntica (≈10 strings) ou registrar a escolha | conteúdo (fase 6) |
| REV38-04 `create-undead` «Carniçais Abjetos»/«Espectros» (Ghast/Wight) × catálogo (`ghast`/`wight` sem `nomePt`; `specter` = «Espectro»); `awaken` «Arbusto Desperto»/«Árvore Desperta» × «Arbusto desperto»/«Árvore desperta» | Polimento | `:5267`; `:2349`, `:3750`, `:3330-3331`; `:5058` | usar EN (Ghasts/Wights) ou `nomePt` antes; alinhar caixa em `awaken` | conteúdo (fase 6) |
| REV38-05 evidência: 148.548 × 148.555 chars; razão 0,967–1,227 é só das descrições (200 campos: 0,934–1,342); (1)–(10) × (1)–(11); Feywild/Shadowfell «registrado em regras.fase6 (4)/(10)» (não está) | Polimento | `pt15-fase6.md:12, 45, 60, 88`; `resumo-docs.md:3`; `validacao.md:30`; `glossario.json:19` | corrigir os 4 pontos | evidência (PT-15) |
| REV38-06 dossiê: `—` «teleport 8 → 27» (é 8=8; 27 é o total); hífen-aposto lista 4 de 10 campos; `1/2, 5+, 10+` em lugares errados (`forcecage`; `commune-with-nature`; `5+`/`20+` não existem) + dúvida de rascunho; «ND / CR None» na citação EN | Polimento | `amostras-e-anomalias.md:34, 87, 88, 89`; `pt15-fase6.md:49` | reescrever as células; apagar «? não:» | evidência (PT-15) |
| REV38-07 contagens do §4 com método misto (advantage 18 inclui disadvantage; Sphere 25 é caixa-sensitivo; saving throw 108 inclui plural; Cube/Maximum/Bright Light misturam singular/caixa) | Polimento | `pt15-fase6.md:46` | fixar método (`\b`, caixa insensível) e reemitir | evidência (PT-15) |

---

## 4 · Testes e medições — rodados de verdade

| Suíte | Comando | Resultado |
|---|---|---|
| Lint i18n (CLI) | `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| Validador do overlay | `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** |
| Servidor (Vitest) | `cd app\server && npm test` | **35/35 arquivos · 323/323** (10,7 s) |
| Web (Vitest) | `cd app\web && npm test` | **32/32 arquivos · 387/387** (14,1 s) |
| E2E (spec 18) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **12 passed · 2 failed** (1,2 min) — as 2 falhas são o teste do Wish «sem tradução» (desktop + mobile, `:96`) → REV38-01 |
| Hashes próprios | `sha256sum` (disco) × `git show d4ce920:<path>` | snapshot `20cab21f…` (1.966.533 B) · overlay blob LF `c949f6a5…` (668.164 B, 5.614 linhas, 929) = `manifest.pt-BR.json:5` · glossário `4489651f…` (58.869 B, 1.042 linhas, 151 termos) · canônicos `da887e48…` (não alterado) · manifesto `122bca56…` (327 B) |
| Auditoria EN×PT | script próprio (Python) | 156/156 ids; 200/200 campos; dados/números 200/200 (2 direções); `**`/`*` 0=0; `\n` 438=438; `\n  ` 281; `\n   ` 6; `\n\n` 4; `|` 292 (12 campos); `•` 27 (5); `—` 8→27; `\r` 5=5; espaço inicial 8=8; 0 resíduo EN; 0 cabeçalho; 0 termo proibido; 0 nome canônico; `higher_level` 37 grupos de EN idêntico → 1 PT; 13/13 termos novos reconferidos; 14 mismatches pré-existentes de `ocorrenciasSnapshot` (12 da fase 1 + «Spellcasting Focus» 13×12 + «Sphere» 125×124) |
| Template divergente | script próprio (frases EN normalizadas + similaridade) | 2 grupos residuais: Dominate trio (5 frases) e frase do lago (hallucinatory-terrain × mirage-arcane) → REV38-03 |
| Probe `catalog.js` | `node` (temporário) | overlay `loaded` 929; `spells/wish` `{locale, nomePt:«Desejo», descricaoPt}`; `banishment` `{nomePt:«Banimento», descricaoPt, campos.higher_level}`; `geas` sem `nomePt` + `campos`; `giant-insect` «Inseto Gigante» + `campos`; `clone` sem `nomePt`, sem `campos`; `teleport` «Teletransporte»; `monsters/aboleth` 11 campos intacto; `spells/fireball` sem `nomePt` + `campos`; buscas PT ok (§3.1 UI) |
| Evidência × arquivos | script próprio | `ids-fase6.md` 156 linhas ⇔ snapshot+overlay: 0 divergência; contagens 200/200 (156+44), 139.242 / 148.555 chars, 26.543 palavras, 153+3 nomes, `|` 292/12, `•` 27/5, `\n   ` 6, `\n\n` 4, espaço inicial 8, `1/2` 2, `10+` 1, `GP`→`PO` 5, `1,000`→`1.000` 4; imprecisões → REV38-05…07 |

---

## 5 · O que não verifiquei e observações

- **Suíte e2e completa:** não rodei — só a spec `18-pt2-traducao.spec.mjs` (que é a única do diretório que asserta `.cat-nome-pt`/`section.cat-pt`/`Texto do SRD`; `grep` nas outras = 0). Resultado 12/14 → REV38-01.
- **Navegador/leitor de tela:** não abri manualmente; leitura de código (`Biblioteca.jsx`), probe de API, suíte web (jsdom) e a spec e2e (Chromium, desktop + mobile). Safari/iOS/Android, zoom 200 %: não testados.
- **`web\` do original:** não lido.
- **Amostra editorial:** 104 campos distintos (52,0 %) em 84/156 magias, todos com leitura EN×PT (todos os 44 `higher_level`); as outras 96 descrições/72 magias passaram só pelo script (dados/números/estrutura/resíduo/template). Varredura PT-only de 19 descrições extras sem confronto EN; não recontei as 34 harmonizações editoriais declaradas (não há histórico por campo) — a verificação foi pelo resultado (grupos de EN idêntico → PT).
- **Recontagem dos 24 termos da fase 1 do glossário:** não refeita (mantêm a contagem bruta da proposta §5.1 — conhecido desde o FIX-PT-D); a reconta própria nos **151** termos achou 14 divergências pré-existentes (12 da fase 1 + `Spellcasting Focus` 13×12 + `Sphere` 125×124), **nenhuma da fase 6** — 13/13 novos batem.
- **Observação 1 —** `textoSrd` (cartão «Ver original em inglês») de magias imprime só `record.description` (`Biblioteca.jsx:131-133`), **não** `higher_level` — pré-existente da fase 2, fora do PT-15; com a fase 6 são 44 `higher_level` EN que ficam só na API/registro.
- **Observação 2 —** `spells/wish`: `nomePt` «Desejo», `descricaoPt` e nenhum `campos` (Wish não tem `higher_level` no snapshot) — ok; o teste de busca (`:329-340`) foi atualizado para a nova ordem real («bola de fogo» → `delayed-blast-fireball` 1º, `fireball` 2º; «escudo» → `fire-shield` 2º; «fogo» ganha `wall-of-fire` no top-12).
- **Observação 3 —** divergência cross-fase registrada (monstros das fases 4/5c ainda citam magias nv 4+ em EN — `Hold Monster`, `Dispel Evil and Good`, `Wall of Fire`… — enquanto o recorte agora tem `nomePt`) e docs de estado com drift (`README.md:3/:261`, `proposta.md:3`) — já na evidência §7/§8; fora do PT-15.
- **Observação 4 —** `regras.fase6` não menciona `Feywild`/`Shadowfell` (REV38-05); a decisão está só em `pt15-fase6.md` §7.
- **Observação 5 —** HEAD/worktree: HEAD era `d39b50f` no início (objeto `d4ce920` + `.gitattributes` de outro card); o worktree ficou limpo (só `evidencia/pos-fase-b/deploy-r3.md` não rastreado, de outro card, não tocado); o commit desta revisão senta sobre `d39b50f` e contém só `revisao-fase6.md`.

---

## 6 · HEAD, números e commits

- **HEAD revisado:** `d39b50fe2ea4f1d92ac192d568bb277b868072af` — objeto **PT-15** = `d4ce920b61ce8d316d8d96c70e211974c9ae5a15` (pai `a640082`); por cima só `d39b50f` (`.gitattributes` eol=lf do snapshot, outro card; conteúdo do PT-15 idêntico a `d4ce920`). HEAD ao fim da conferência: `d39b50f`.
- **Números:** servidor **35/35 arquivos · 323/323**; web **32/32 · 387/387**; e2e spec 18 **12/14**; lint **929/929**; validador **929/929**; overlay blob LF `c949f6a5…` (929 entradas, 668.164 B, 5.614 linhas; +753/−0; antes em `a640082`: `ee3b3663…`, 497.187 B, 4.861 linhas, 773) · manifesto `122bca56…` (327 B) · glossário `4489651f…` (151 termos, 58.869 B, 1.042 linhas) · snapshot `20cab21f…` intacto (1.966.533 B) · recorte **156/156** (**200/200** campos: 156 + 44; 153 `nomePt`; 3 sem); amostra **104 campos distintos (52,0 %) em 84/156 magias**; **0 B · 1 A · 6 P**.
- **Commit desta revisão:** `docs(review): revisao da fase 6 da traducao PT-BR` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> §3 fase 5 e quebra 5a–5d (:59, :64); §4 overlay/validador (:68-122); §5 glossário/não-traduzir (:125-157); §6.3 lint (:165-168)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase2.md
 -> padrão da revisão da fase 2 (REV21-01 e2e Fireball; checklist; «higher_level» e UI)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase5c.md
 -> padrão da revisão anterior (REV37-xx; checklist; SOURCES)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6.md
 -> escopo (:9-13); arquivos/sha (:19-24); decisões (:28-40); anomalias (:45-50); método/harmonizações (:52-60); validação (:62-75); dúvidas (:81-89); drift (:91-95)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\ids-fase6.md
 -> tabela dos 156 ids (conferida: 156/156, 0 divergência)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\amostras-e-anomalias.md
 -> 3 amostras (:5-76); anomalias (:78-93) — REV38-06 em :34, :87, :88, :89; harmonizações (:104-137)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\validacao.md
 -> saídas reais e probe (:5-47); razão PT/EN (:30) — REV38-05/07
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> `spells/*` nv 4–9 :4860-5613 (156 entradas); REV38-02 :5193; REV38-03 :4936/:5110/:5509/:4977/:5438; REV38-04 :5267/:5058; :1156-1157 species/halfling; :2349/:3330-3331/:3750 monstros; :5609 wish
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :19 regras.fase6; :769-846 13 termos novos; :869-871 ocorrencias; :932 sigla PO
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-6 sha c949f6a5…, 668164 bytes, 929 entradas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :132 929; :138 339; :219-236 comportamento da fase 6; :287-291 / :329-340 ranking
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :65 checked 929; :191 CLI 929/929
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :131-133 textoSrd (só description); :176 ROTULO_CAMPO_PT.higher_level; :197-214 blocosPt; :348 «EN (PT)» na lista; :413-415 nomePt; :430-462 cartão PT + «Ver original em inglês»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :85-115 «item sem tradução (Wish)» — REV38-01 (:96); :117-148 Fireball PT
```
