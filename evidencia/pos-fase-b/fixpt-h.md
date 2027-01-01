# FIX-PT-H · Ajustes do PT-16 — fase 6 (`spells` nv 4–9): REV38-01…07

**Card:** FIX-PT-H (`t_23457d8f`) · **Data:** 2027-01-01 · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase6.md` (PT-16, commit `8445a1a` — **AJUSTES: 0 B · 1 A · 6 P**, `REV38-01…07`).
**Escopo:** os `REV38-xx` do PT-16 aplicados no DESTINO autorizado: prosa do overlay `app\server\catalog\pt-BR\catalog.pt-BR.json` (REV38-02…04), `glossario.json` (`regras.fase6` (12)), `manifest.pt-BR.json` regenerado (`--write`), evidência `evidencia\pos-fase-b\pt15-fase6.md` + pirâmide `pt15-fase6\**` (REV38-05…07) e esta evidência.
**Regras cumpridas:** snapshot `srd-5.2.1.json` e `web\` do original **somente leitura**; **não toquei em código** (`app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` intocados — o achado REV38-01 é de teste e2e (`app\e2e\tests\18-pt2-traducao.spec.mjs`) e **não** foi tocado: fica para card de código/e2e); sem `kanban_create`; commit local, sem push.

## 1 · Placar REV38 → estado → onde verificar

| Achado | Sev. | Estado aqui | Onde (`arquivo:linha` pós-fix) | Como verificar |
|---|---|---|---|---|
| REV38-01 e2e `18` fixa `spells/wish` «sem tradução» → 2/2 failed | A | **FORA DE ESCOPO (código/teste)** — não tocado; card separado (dono: e2e) | `app\e2e\tests\18-pt2-traducao.spec.mjs:85-115` (`:96`, `:88`); produto correto: `catalog.pt-BR.json:5609-5611` | §5 |
| REV38-02 `reincarnate` linha 7 da tabela: «Halfling» × `species/halfling` «Pequenino» | P | **CORRIGIDO** (1 string) | `catalog.pt-BR.json:5193` | §2.1 |
| REV38-03 templates PT divergentes para EN idêntico: Dominate trio (5 frases) + frase do lago (`hallucinatory-terrain` × `mirage-arcane`) | P | **CORRIGIDO** (9 strings no trio + 1 no lago = 10 strings em 3 campos; registro em `regras.fase6` (12)(a)) | `:4936` (base) / `:5110` / `:5509`; `:4977` (base) / `:5438` | §2.2 |
| REV38-04 `create-undead` «Carniçais Abjetos»/«Espectros» × catálogo; `awaken` «Arbusto Desperto»/«Árvore Desperta» × `nomePt` | P | **CORRIGIDO** (2 strings em `create-undead` `higher_level` + 1 em `awaken`; `regras.fase6` (12)(b)(c)) | `:5267`; `:5058` | §2.3 |
| REV38-05 evidência: 148.548 × 148.555 chars; razão 0,967–1,227 é só das descrições; (1)–(10) × (1)–(11); Feywild/Shadowfell «(4)/(10)» | P | **CORRIGIDO** (4 pontos; Feywild/Shadowfell registrado em `regras.fase6` (12)(e)) | `pt15-fase6.md:12`, `:45`, `:60`, `:88`; `resumo-docs.md:3`; `validacao.md:32`; `glossario.json:19` | §2.4 |
| REV38-06 dossiê: `—` «teleport 8 → 27»; hífen-aposto lista 4 de 10 campos; `1/2, 5+, 10+` em lugares errados + dúvida de rascunho; «ND / CR None» | P | **CORRIGIDO** (4 células reescritas; dúvida apagada; `pt15-fase6.md:37/:49` + `:38` sem `5+`) | `amostras-e-anomalias.md:34`, `:87`, `:88`, `:89`; `pt15-fase6.md:37`, `:38`, `:49` | §2.5 |
| REV38-07 contagens do §4 com método misto | P | **CORRIGIDO** — método único (`\b`, caixa insensível; PT aceita plural) e contagens reemitidas pós-fix | `pt15-fase6.md:46` | §2.6 |

**Números:** **6 de 7 aplicados** (REV38-02…07; REV38-01 é teste e2e, fora do DESTINO). Overlay `git diff --numstat` = **6/6** (6 campos, 14 trocas de string, só texto PT; 0 número/dado/chave/estrutura/ordem). Glossário **1/1** (`regras.fase6` (12)). Manifest **2/2**. Evidência: `pt15-fase6.md` 10/10 · `amostras-e-anomalias.md` 7/5 · `validacao.md` 3/1 · `resumo-docs.md` 1/1 · `00-index.md` 1/1 (+ esta evidência e `fixpt-h/**`).

## 2 · O que mudou (antes → depois)

### 2.1 · REV38-02 — `reincarnate` usa «Pequenino» (1 string)

| `arquivo:linha` | antes | depois |
|---|---|---|
| `catalog.pt-BR.json:5193` `spells/reincarnate` `descricaoPt` | linha `\| 7 \| Halfling \|` | linha `\| 7 \| Pequenino \|` |

Igual ao `nomePt` de `species/halfling` (`catalog.pt-BR.json:1156-1157`, fase 1b) e às outras 8 linhas da tabela (Draconato, Anão, Elfo, Gnomo, Golias, Humano, Orc, Tiefling); `1d10` e `|` intactos (741 → 742 chars).

### 2.2 · REV38-03 — templates PT alinhados ao base (10 strings em 3 campos)

**Regra (registrada em `regras.fase6` (12)(a)):** frase EN idêntica recebe **uma** forma PT; base do trio Dominate = `dominate-beast` (`:4936`), base da frase do lago = `hallucinatory-terrain` (`:4977`).

| Campo (`arquivo:linha`) | antes | depois (= base) |
|---|---|---|
| `dominate-person` `:5110` — vantagem | «…no teste de resistência…» (já igual à base) | — (0 troca) |
| `dominate-monster` `:5509` — vantagem | «O alvo tem vantagem no **teste** se você ou seus aliados…» | «O alvo tem vantagem no **teste de resistência** se você ou seus aliados…» |
| `dominate-person` `:5110` — comandos | «…para dar **comandos** ao alvo (sem exigir ação), como "**Atacar** aquela criatura", "**Mover-se até ali**" ou "**Pegar** aquele objeto".» | «…para dar **ordens** ao alvo (sem exigir ação), como "**Ataque** aquela criatura", "**Vá até ali**" ou "**Pegue** aquele objeto".» |
| `dominate-monster` `:5509` — comandos | «…para dar comandos ao alvo (**não é necessária uma ação**), como "Atacar aquela criatura", "**Mover-se para lá**" ou "**Trazer** aquele objeto".» | idem base (com "dar ordens", "(sem exigir ação)", "Ataque…", "Vá até ali", "Pegue…") |
| `dominate-person` `:5110` — obedecer | «O alvo faz o **possível** para obedecer no turno dele.» | «O alvo faz o **melhor que pode** para obedecer no turno dele.» |
| `dominate-monster` `:5509` — obedecer | «O alvo faz o **possível** para obedecer no turno dele.» | «O alvo faz o **melhor que pode** para obedecer no turno dele.» |
| `dominate-person` `:5110` — ordem | «Se **completar** uma ordem e não receber mais orientações suas, ele age…» | «Se **cumprir** uma ordem e não receber mais orientações suas, ele age…» |
| `dominate-monster` `:5509` — ordem | «Se **ele concluir** uma ordem e não receber mais orientações suas, age e se move…» | «Se **cumprir** uma ordem e não receber mais orientações suas, **ele** age e se move…» |
| `dominate-person` `:5110` — reação | «Você pode ordenar **que o alvo realize** uma reação, mas deve **realizar a** sua própria reação para isso.» | «Você pode ordenar **ao alvo que use** uma reação, mas deve **usar a** sua própria reação para isso.» |
| `dominate-monster` `:5509` — reação | «Você pode ordenar ao alvo que **realize** uma reação, mas deve **gastar sua** própria reação para isso.» | «Você pode ordenar ao alvo que **use** uma reação, mas deve **usar a sua** própria reação para isso.» |
| `mirage-arcane` `:5438` — frase do lago | «**Uma lagoa** pode parecer um prado **verdejante**, … ou **uma ravina cheia** de pedras…» | «**Um lago** pode parecer um prado **coberto de grama**, … ou **um barranco cheio** de pedras…» (= `hallucinatory-terrain` `:4977`) |

- **Fica como está (legítimo):** a 1ª frase de cada uma (`One Beast…` / `One Humanoid…` / `One creature…` — EN diferentes, sujeitos diferentes) e a variação de gênero/pronome conforme o antecedente («ele» × «ela»).
- **Verificação pós-fix (script próprio, 200 campos, sentence split por `(?<=[.!?])\s+`):** 60 frases EN repetidas entre campos; **2 grupos** ainda divergem e nenhum é template: `Multiattack.` de `giant-insect` × `summon-dragon` (sentenças EN diferentes, cada uma com ações do bloco) e «ele» × «ela» em `harm` × `sunbeam`/`sunburst` (gênero do antecedente). Os 5 grupos do trio Dominate e a frase do lago agora são idênticos (0 divergência).
- **Base escolhida:** `dominate-beast` (como sugerido no PT-16, é o mais literal: «teste de resistência», «dar ordens», imperativos «Ataque…/Vá até ali/Pegue…», «faz o melhor que pode», «cumprir», «use uma reação… usar a sua»); no lago, `hallucinatory-terrain` (mais literal: `grassy meadow` → «prado coberto de grama», `rock-strewn gully` → «barranco cheio de pedras», `pond` → «lago»).

### 2.3 · REV38-04 — nomes de monstro no corpo (3 strings em 2 campos)

| `arquivo:linha` | antes | depois | regra / evidência |
|---|---|---|---|
| `catalog.pt-BR.json:5267` `spells/create-undead` `campos.higher_level` | «…cinco Carniçais ou dois **Carniçais Abjetos ou Espectros**.» / «…seis Carniçais, três **Carniçais Abjetos ou Espectros**, ou duas Múmias.» | «…cinco Carniçais ou dois **Ghasts ou Wights**.» / «…seis Carniçais, três **Ghasts ou Wights**, ou duas Múmias.» | opção (b) do PT-16: EN como o catálogo — `monsters/ghast` `:2349` e `monsters/wight` `:3750` **não têm `nomePt`** (regra da fase 5c (3)) e «Espectro» é o `nomePt` de `monsters/specter` `:3330-3331` (colisão); EN original: «two Ghasts or Wights» / «three Ghasts or Wights» |
| `catalog.pt-BR.json:5058` `spells/awaken` `descricaoPt` | «…estatísticas do **Arbusto Desperto** ou da **Árvore Desperta** em "Monstros".» | «…estatísticas do **Arbusto desperto** ou da **Árvore desperta** em "Monstros".» | caixa do `nomePt` do catálogo: `monsters/awakened-shrub` «Arbusto desperto», `monsters/awakened-tree` «Árvore desperta» (a frase já usava «Planta desperta»/«criatura desperta» em minúscula) |

`git diff` do overlay: 6 linhas alteradas (6 campos) — `spells/awaken`, `spells/create-undead` (`campos.higher_level`), `spells/dominate-monster`, `spells/dominate-person`, `spells/mirage-arcane`, `spells/reincarnate`. As outras **923** entradas seguem `deep-equal` ao HEAD `8445a1a`, mesma ordem e mesmas chaves; `spells/wish` continua com `i18n` (`:5609-5611`, produto correto — REV38-01 é só o teste e2e).

### 2.4 · REV38-05 — 4 imprecisões da evidência do PT-15

| Ponto | antes | depois |
|---|---|---|
| `pt15-fase6.md:12`, `resumo-docs.md:3` | «148.548 chars PT» | «**148.555** chars PT = 140.264 + 8.291» (+ nota: depois do FIX-PT-H a soma é **148.521** = 140.258 + 8.263) |
| `pt15-fase6.md:45`, `validacao.md:32` | «razão média 1,077 (mín. 0,967 `prismatic-spray`; máx. 1,227 `blight`)» na frase dos 200 campos | «média 1,077 nos **200 campos** (mín. 0,934 `arcane-hand` `higher_level`; máx. 1,342 `banishment`/`charm-monster`/`freedom-of-movement`/`hold-monster` `higher_level`); nas **156 `descricaoPt`**: 0,967 (`prismatic-spray`) a 1,227 (`blight`)» |
| `pt15-fase6.md:60` | «`regras.fase6` com as decisões (1)–(10)» | «(1)–(11) (o FIX-PT-H acrescentou a (12) — `fixpt-h.md` §3)» |
| `pt15-fase6.md:88` | «`Feywild`/`Shadowfell` … registrado em `regras.fase6` (4)/(10)» | «registrado em `regras.fase6` **(12)(e)** (FIX-PT-H; antes citado aqui como (4)/(10), onde não estava)» — a decisão passou a estar **na regra** |

### 2.5 · REV38-06 — células do dossiê (`amostras-e-anomalias.md`)

| Ponto | antes | depois |
|---|---|---|
| `:34` citação EN do bloco de `giant-insect` | «ND / CR None (XP 0; PB equals your Proficiency Bonus)» | «**CR None** (XP 0; PB equals your Proficiency Bonus)» — texto literal do snapshot |
| `:87` travessão `—` | «`teleport` (EN 8) → PT 27 (aposto com `—` espaçado…) · 8 ≤ 27» | «`teleport` mantém **8 = 8**; o total PT de **27** nos 200 campos = 8 do `teleport` + **19 novos** em 10 campos (… a citação é de `teleportation-circle`, «uma sequência de sigilos única — uma fileira de runas…») · 8 EN ≤ 27 PT» |
| `:88` hífen-aposto do EN → `—` | 4 campos (`teleportation-circle`, `raise-dead`, `astral-projection`, `mind-blank`) | **10 campos**: `contingency`, `fabricate`, `locate-creature`, `mass-suggestion`, `prismatic-wall`, `resilient-sphere`, `astral-projection`, `mind-blank`, `raise-dead` (0 → 2 cada) + `teleportation-circle` (0 → 1) |
| `:89` `1/2`, `5+`, `10+` | «`giant-insect` (`10+` em `HP 30 + 10 …`? não: `20+`/`10+` do bloco), `blade-barrier`» | «`1/2` **2 = 2** em `forcecage`; `10+` **1 = 1** em `commune-with-nature` (`5+`/`20+` não ocorrem no recorte; `giant-insect` e `blade-barrier` não têm nenhum dos três)» — dúvida de rascunho apagada |
| `pt15-fase6.md:37` e `:49` | «`—` do EN (8 em `teleport` → 27 no PT, 0 a menos)» / «hífen-aposto … (`teleportation-circle`…)» / artefatos «`1/2`, `5+`, `10+`» | «`teleport` 8 = 8; total PT 27 = 8 do `teleport` + 19 novos em 10 campos» / «em **10 campos**» / «`1/2` 2× em `forcecage`; `10+` 1× em `commune-with-nature`; `5+`/`20+` não ocorrem» |
| `pt15-fase6.md:38`, `:87`; `amostras-e-anomalias.md:137` | `5+` na lista de artefatos; `create-undead` («Carniçais Abjetos», «Espectros»); `reincarnate` sem Elfo/Humano | `10+` (1× `commune-with-nature`); `create-undead` («Carniçal», «Ghasts», «Wights», «Múmias» — desde o FIX-PT-H); `reincarnate` com as 9 espécies (inclui Elfo e Humano) |

Números reconferidos por script próprio (200 campos): `—` EN 8 / PT 27 (11 campos: `teleport` 8 = 8 + 10 campos novos, 9 com 0→2 e 1 com 0→1); `1/2` 2 EN = 2 PT (`forcecage`); `10+` 1 EN = 1 PT (`commune-with-nature`); `5+`/`20+` 0 = 0.

### 2.6 · REV38-07 — método único nas contagens de termos do §4

`pt15-fase6.md:46` reescrita com o método explícito — **limite de palavra (`\b`), caixa insensível; no PT aceita o plural do substantivo** (`espaços de magia`, `Cubos`) — e as contagens reemitidas (pós-FIX-PT-H):

`saving throw` 105 → «teste de resistência» **138** (137 antes do FIX-PT-H; +1 em `dominate-monster` pelo alinhamento REV38-03) · `advantage` 9 → «vantagem» 9 · `disadvantage` 9 → «desvantagem» 9 · `spell slot` 51 → «espaço(s) de magia» 52 · `Hit Points` 51 → «pontos de vida» 58 · `Temporary Hit Points` 9 → 9 · `Hit Point maximum` 6 → 7 · `Bright Light` 6 → «luz plena» 6 · `Dim Light` 4 → 4 · `Emanation` 11 → 11 · `Cylinder` 13 → 13 · `Sphere` 32 → 32 · `Cube` 14 → «Cubo(s)» 17 · `Difficult Terrain` 10 → 11 · `GM` 25 → «Mestre» 25 · `Bonus Action` 10 → «ação bônus» 10 · `Concentration` 7 → 7 · `Long Rest` 8 → 8 · `spell save DC` 12 → «CD de resistência de magia» 12 · `spellcasting ability` 9 → 9 · `Challenge Rating` 9 → «Nível de Desafio» 9 · `Darkvision` 4 → «Visão no Escuro» 4 · `Truesight` 3 → «Visão Verdadeira» 3 · `Blindsight` 2 → «Percepção às Cegas» 2.
A linha explica ainda que a tabela anterior contava por substring/caixa em alguns itens (`advantage` 18 incluía `disadvantage`; `Sphere` 25 era caixa-sensível; `saving throw` 108 incluía plural).

## 3 · Decisões e registro no glossário

`glossario.json:19` (`regras.fase6`) ganhou o item **(12)** (1 linha alterada, `git diff --numstat` 1/1; 58.869 → **60.526 B**):

> (12) FIX-PT-H (revisão PT-16, 2027-01-01 — REV38-02…04): (a) templates PT para EN idêntico fixados com base em `dominate-beast` — as 3 magias Dominate iguais (vantagem no teste de resistência; «dar ordens ao alvo (sem exigir ação)…»; «faz o melhor que pode para obedecer»; «Se cumprir uma ordem…»; «use uma reação… usar a sua própria reação»); frase do lago fixada com base em `hallucinatory-terrain` (também em `mirage-arcane`); sobra só a variação legítima de gênero/pronome conforme o antecedente («ele» × «ela»). (b) Nome de monstro no corpo sem `nomePt` no catálogo fica em EN: `create-undead` `higher_level` usa «Ghasts»/«Wights» (`monsters/ghast`/`monsters/wight`; «Espectro» é o `nomePt` de `monsters/specter`). (c) Nome de monstro com `nomePt` no catálogo segue a caixa dele: `awaken` usa «Arbusto desperto»/«Árvore desperta» (= `monsters/awakened-shrub`/`awakened-tree`). (d) `reincarnate` usa os nomes PT das espécies da fase 1b («Pequenino» = `species/halfling`). (e) `Feywild`/`Shadowfell` ficam em EN (nomes próprios de plano, como na fase 2).

Nenhum termo novo em `termos` (151, 0 mudança em `ocorrenciasSnapshot`/`notas`); `nomes-canonicos-EN.json` não alterado (`da887e48…`).

## 4 · Validação (execução real, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (929 entradas, sha256 30c74bddc79e…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (10,17 s) — igual ao baseline do PT-15; 0 teste alterado |
| `sha256sum` (pós-fix) | overlay `30c74bddc79e087b30161c90324aa615303509d952c481ef3e3dbee4daa09896` (**668.126 B**, 929 entradas, 5.614 linhas, LF) = `manifest.pt-BR.json.sha256`; manifesto `35ccfaf68cb23f19589a742d3e9c79a9e7a8b7f122e8665b6f6742baad5e2992` (327 B); glossário `09e32e0e936370e3cebc3f122c1a4c5bd8b652347d6973d768a7f7ef995c632c` (**60.526 B**, 1.042 linhas, 151 termos); snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B); canônicos `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (intocado) |
| `git diff --numstat` (só os meus) | `catalog.pt-BR.json` **6/6** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `pt15-fase6.md` 10/10 · `amostras-e-anomalias.md` 7/5 · `validacao.md` 3/1 · `resumo-docs.md` 1/1 · `00-index.md` 1/1 (+ `fixpt-h.md` e `fixpt-h/**`) — zero alteração em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` |
| Auditoria pós-fix (script próprio, 929 entradas) | 6 entradas alteradas (`spells/awaken`, `spells/create-undead`, `spells/dominate-monster`, `spells/dominate-person`, `spells/mirage-arcane`, `spells/reincarnate`), 14 trocas de string; 923 entradas `deep-equal` ao HEAD `8445a1a`, mesma ordem, mesmas chaves; nos 6 campos: dados `\d+d\d+` iguais, números iguais nas duas direções, pipes, `\n` e `**` 6/6 preservados |
| Comparação por frase (script próprio, 200 campos) | 60 frases EN repetidas entre campos; 0 divergência de template (só `Multiattack.` de `giant-insect` × `summon-dragon`, EN diferentes, e «ele» × «ela» por antecedente) |
| Reconferência de números da evidência (script próprio) | chars EN 139.242 → PT **148.521** (desc 140.258 + hl 8.263; pré-fix 148.555 = 140.264 + 8.291); palavras 26.548 × 25.104; razão 1,077 (min 0,934 `arcane-hand` hl; max 1,342 `banishment`/`charm-monster`/`freedom-of-movement`/`hold-monster` hl; descrições 0,967–1,227); `—` EN 8 / PT 27 (10 campos novos); `1/2` 2=2; `10+` 1=1; contagens do §2.6 |

Round-trip do JSON verificado antes e depois (`json.dumps(ensure_ascii=False, indent=2)` + `\n` — o arquivo é exatamente esse formato, LF): só as 6 linhas alteradas aparecem no diff; glossário idem (1 linha).

## 5 · Observações / o que ficou aberto

- **REV38-01 (atrito, fora do DESTINO — código/teste e2e):** `app\e2e\tests\18-pt2-traducao.spec.mjs:85-115` ainda usa `spells/wish` como «item sem tradução» (`:88`, assert `:96`), mas `spells/wish` tem `i18n` desde o PT-15 (`catalog.pt-BR.json:5609-5611` — `nomePt` «Desejo» + `descricaoPt`) → `12 passed · 2 failed` (desktop e mobile). Correção mínima sugerida pelo PT-16: trocar o exemplo «sem tradução» por `magic-items/armor` (ou `classes/fighter`) mantendo os asserts; opcionalmente um bloco do Wish PT como o do Fireball (`:117-148`). **Não toquei** (`app\e2e` é código/teste) e não rodei a suíte e2e nesta rodada — card separado de e2e.
- **Decisões de forma (registradas em `regras.fase6` (12)):** (a) base do trio Dominate = `dominate-beast` e base do lago = `hallucinatory-terrain` (as duas mais literais ao EN); (b) `create-undead` usa EN `Ghasts`/`Wights` em vez de adicionar `nomePt` de Ghast/Wight (adicionar `nomePt` é decisão do dono, fora do PT-15); (c) `awaken` alinhado à caixa do `nomePt` do catálogo. Todas são troca de string se o dono preferir o outro lado.
- **`pt15-fase6.md` e a pirâmide `pt15-fase6\**` são evidência do PT-15:** os números do PT-15 foram corrigidos para o que era real no commit `d4ce920` (148.555; razão 0,934–1,342 nos 200 e 0,967–1,227 nas descrições; (1)–(11)) e uma nota aponta os valores pós-FIX-PT-H (148.521 chars; `saving throw` PT 138). As linhas de exemplos anotadas no §2.5 também foram corrigidas.
- **Não rodei `app\web` nem `e2e`:** mudanças só de prosa PT no overlay e de documentação; nenhum assert web depende destes textos (o único vermelho conhecido é o do Wish, REV38-01, teste e2e anterior a este card).
- **Fora de escopo (não tocado):** docs de estado (`README.md:3`, `:261`, `proposta.md:3`) seguem com drift (registrado no PT-13 §8/PT-15 §8); divergência cross-fase dos monstros das fases 4/5c citando magias nv 4+ em EN segue registrada (PT-15 §7).
- **Pirâmide:** `evidencia\pos-fase-b\fixpt-h\` (00-index, 01-summary, 02-analysis, 03-dossiers/validacao).

## 6 · Commit

- `fix(catalog): ajustes da revisao PT-16 (fase 6 magias 4-9)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`); arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json`, `glossario.json`, `manifest.pt-BR.json`, `evidencia\pos-fase-b\pt15-fase6.md`, `evidencia\pos-fase-b\pt15-fase6\{00-index.md, 01-summary/resumo-docs.md, 03-dossiers/amostras-e-anomalias.md, 03-dossiers/validacao.md}`, `evidencia\pos-fase-b\fixpt-h.md`, `evidencia\pos-fase-b\fixpt-h\**`.
