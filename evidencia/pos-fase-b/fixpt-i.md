# FIX-PT-I · Ajustes do PT-18 — fase 7 (`magic-items` A–L): REV40-01…07

**Card:** FIX-PT-I (`t_4a63d58e`) · **Data:** 2027-01-01 · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase7.md` (PT-18, `t_e7d83d7c`, commit `9c75a38` — **AJUSTES: 0 B · 2 A · 5 P**, `REV40-01…07`, objeto revisado `2c8a70d` = PT-17, 123 itens mágicos A–L).
**HEAD de partida:** `2821d4d` (`feat(catalog): traducao pt-BR dos magic-items M-Z (154)` — PT-19, pai `84a9040` = FIX-E2E18, que já resolvia o REV40-01 trocando o exemplo «sem tradução» para `magic-items/vorpal-sword`). Overlay de partida: 1206 entradas, `magic-items` 277/277.
**Escopo:** os `REV40-xx` de conteúdo/evidência aplicados no DESTINO autorizado: prosa do overlay `app\server\catalog\pt-BR\catalog.pt-BR.json` (REV40-03…06), `glossario.json` (`regras.fase7` (12)/(14)), `manifest.pt-BR.json` regenerado (`--write`), evidência `evidencia\pos-fase-b\pt17-fase7.md` + `pt17-fase7\03-dossiers\amostras-e-anomalias.md` (REV40-07) e esta evidência + pirâmide `fixpt-i\**`.
**Regras cumpridas:** snapshot `srd-5.2.1.json` e `web\` do original **somente leitura**; **não toquei em código** (`app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` intocados); sem `kanban_create`; commit local, sem push.

## 1 · Placar REV40 → estado → onde verificar

| Achado | Sev. | Estado aqui | Onde (`arquivo:linha` pós-fix) | Como verificar |
|---|---|---|---|---|
| REV40-01 e2e `18` fixa `magic-items/defender` «sem tradução» → 2/2 failed | A | **FORA DE ESCOPO (código/teste e2e)** — não tocado. O FIX-E2E18 (`84a9040`) já tinha passado o exemplo para `magic-items/vorpal-sword`… **e o PT-19 (`2821d4d`) traduziu `vorpal-sword`** («Espada vorpal» + `descricaoPt` em `catalog.pt-BR.json`, `magic-items/vorpal-sword`) → **regressão**: rodei a spec → **12 passed · 2 failed** (desktop + mobile, `:110`). Card novo de e2e (§5) | `app\e2e\tests\18-pt2-traducao.spec.mjs:93-101` (comentário), `:102` (teste), `:110` (assert que falha); `app\server\catalog\pt-BR\catalog.pt-BR.json` → `magic-items/vorpal-sword`; `app\server\test\catalog-i18n.test.js:285-289` (contrato novo do PT-19: `vorpal-sword` **com** `i18n`) | §4 (saída real da spec) |
| REV40-02 lint não compara EN×PT em `magic-items` (`recordDescriptionEN` lê `record.description`; tipo usa `desc` array) | A | **FORA DE ESCOPO (código — `app\server\scripts`)**: não tocado; o portão segue cego para os 277 itens (`--check`/`i18n-lint` passam, mas sem par EN×PT nos `magic-items`) | `app\server\scripts\i18n-lint.mjs:80-85`, `:171-180`; `app\server\src\catalog-i18n.js:34-36` | §5 |
| REV40-03 Force → «dano de energia»/`energia` em 3 itens | P | **CORRIGIDO** (4 strings: 3 de prosa + 1 célula de tabela) | `catalog.pt-BR.json:5635`, `:5679`, `:5691` | §2.1 |
| REV40-04 família das trompas: «vivos que respiram» (base, `-1`) × «vivos e que respiram» (`-2/-3/-4`) | P | **CORRIGIDO** (2 strings; forma única nas 5) | `:6046`, `:6050` (base e `-1`); iguais a `:6054`/`:6058`/`:6062` | §2.2 |
| REV40-05 `deck-of-illusions`: «The card drawer» → «Quem compra a carta» (2×) | P | **CORRIGIDO** (2 strings → «Quem saca a carta» / «quem saca a carta») | `:5858` | §2.3 |
| REV40-06 caixa: `berserker/ettin/troll` (`deck-of-illusions`), «Escalada de Aranha.» (`cloak-of-arachnida`), «**_Chamar Dragões._**»/«**_Destruindo um Orbe._**» (`dragon-orb`) | P | **CORRIGIDO** (6 strings: 3 células + 1 título + 2 títulos `**_…_**`) | `:5858`; `:5794`; `:5874` | §2.4 |
| REV40-07 evidência: comprimentos 4.203/4.041 e 3.144/3.027; «dano de força restaurado» que não estava; `shield-of-missile-attraction` fora do recorte | P | **CORRIGIDO** (3 pontos; o 2º ficou verdadeiro com o REV40-03) | `pt17-fase7.md:47`, `:56`; `glossario.json` → `regras.fase7` (12); `amostras-e-anomalias.md:113` | §2.5 |

**Números:** **5 de 7 aplicados** (REV40-03…07; REV40-01 e REV40-02 são código/teste, fora do DESTINO). Overlay `git diff --numstat` = **8/8** (8 campos `descricaoPt`, **14 trocas de string**, só texto PT; 0 número/dado/chave/estrutura/ordem). Glossário **1/1** (`regras.fase7`: (12) anotada + (14) nova). Manifest **2/2**. Evidência: `pt17-fase7.md` 2/2 · `amostras-e-anomalias.md` 1/1 (+ esta evidência e `fixpt-i\**`).

## 2 · O que mudou (antes → depois)

### 2.1 · REV40-03 — «dano de força»/`força` em 3 itens (4 strings)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:5635` `magic-items/ammunition-of-slaying` `descricaoPt` | «…sofrendo 6d10 de **dano de energia** extra…» | «…sofrendo 6d10 de **dano de força** extra…» | «taking an extra 6d10 Force damage» |
| `catalog.pt-BR.json:5679` `magic-items/armor-of-resistance` `descricaoPt` | linha `\| 4 \| energia \|` | linha `\| 4 \| força \|` | `\| 4 \| Force \|` |
| `catalog.pt-BR.json:5691` `magic-items/bag-of-beans` `descricaoPt` (2×) | «…sofrendo 5d4 de **dano de energia**…» / «…sofre 10d6 de **dano de energia** devido a uma explosão interna.» | «…sofrendo 5d4 de **dano de força**…» / «…sofre 10d6 de **dano de força** devido a uma explosão interna.» | «5d4 Force damage» / «10d6 Force damage» |

Fica igual aos outros 6 itens do recorte que citam Force (`bead-of-force`, `brooch-of-shielding`, `dwarven-thrower` 2×, `energy-bow`, `feather-token`, `horn-of-blasting`) e ao glossário (`regras.fase6`, dano de **força**). Conferido: nos 123 itens A–L o PT não tem mais «dano de energia» (restam 3 ocorrências legítimas de «energia» sem `Force` no EN: `cubic-gate` «energia mágica», `elemental-gem` «energia elemental», `energy-bow` «energia dourada»/«flecha de energia»). Nos 154 M–Z (PT-19) o mesmo cruzamento EN×PT dá 0 ocorrência de «dano de energia» para `Force` — nada a mudar lá.

### 2.2 · REV40-04 — família das trompas com uma forma só (2 strings)

Forma adotada (a de `-2/-3/-4`, maioria): **«guerreiros vivos e que respiram»**; EN idêntico nas 5 («The spirits look like living, breathing warriors»).

| `arquivo:linha` | antes | depois |
|---|---|---|
| `catalog.pt-BR.json:6046` `magic-items/horn-of-valhalla` | «Os espíritos parecem guerreiros **vivos que respiram**, e têm imunidade…» | «Os espíritos parecem guerreiros **vivos e que respiram**, e têm imunidade…» |
| `catalog.pt-BR.json:6050` `magic-items/horn-of-valhalla-1` | idem antes | idem depois |
| `:6054` `-2`, `:6058` `-3`, `:6062` `-4` | «vivos e que respiram» (já) | — (0 troca) |

Verificação pós-fix (script próprio, 123 itens): 13 grupos de linha EN-idêntica, **0 divergência** PT (normalizando números; antes: 1 grupo — as trompas). Os 3 demais candidatos (`armor-1..3`, `ammunition-2/3`, armas +1…+3) divergem só no número que muda por item.

### 2.3 · REV40-05 — `deck-of-illusions`: «The card drawer» → «Quem saca a carta» (2 strings)

| `arquivo:linha` | antes | depois |
|---|---|---|
| `catalog.pt-BR.json:5858` `magic-items/deck-of-illusions` — linha da tabela `\| 97–00 \|` | `\| 97–00 \| Quem compra a carta \|` | `\| 97–00 \| Quem saca a carta \|` |
| idem — rodapé | «…(exceto **quem compra a carta**) aparecem em "Monstros."» | «…(exceto **quem saca a carta**) aparecem em "Monstros."» |

Alinhado ao resto do item, que já traduz *draw* por «sacar» («sacar uma carta ao acaso do baralho», «suas cartas forem sacadas ao acaso»); `\*` escapado e a contagem de números/linhas intactos.

### 2.4 · REV40-06 — caixa (6 strings)

| `arquivo:linha` | antes | depois | regra |
|---|---|---|---|
| `catalog.pt-BR.json:5858` `deck-of-illusions` tabela | `\| 16–18 \| berserker \|` · `\| 31–33 \| ettin \|` · `\| 88–90 \| troll \|` | `\| 16–18 \| Berserker \|` · `\| 31–33 \| Ettin \|` · `\| 88–90 \| Troll \|` | `nomePt` do catálogo: `monsters/berserker` «Berserker», `monsters/ettin` «Ettin», `monsters/troll` «Troll» (as outras 30 linhas da tabela já estavam em maiúscula) |
| `:5794` `cloak-of-arachnida` | «**Escalada de Aranha.** Você tem um Deslocamento de Escalada…» | «**Escalada de aranha.** Você tem um Deslocamento de Escalada…» | caixa de frase dos títulos de propriedade (como «Resistência a veneno.», «Caminhada de aranha.») |
| `:5874` `dragon-orb` | «**_Chamar Dragões._**» / «**_Destruindo um Orbe._**» | «**_Chamar dragões._**» / «**_Destruindo um orbe._**» | caixa de frase dos outros 6 `**_…_**` do recorte («**_Magias._**», «**_Foco de Conjuração._**», «**_Flecha de contenção._**»…) |

### 2.5 · REV40-07 — rastreabilidade da evidência do PT-17 (3 pontos)

| Ponto | antes (`arquivo:linha`) | depois |
|---|---|---|
| comprimentos do campo PT | `pt17-fase7.md:47`: «`figurine-of-wondrous-power` **4.203** chars (EN **4.041**); `ioun-stone` **3.144** (EN **3.027**)» | «**5.966** (EN **5.444**); **4.308** (EN **3.890**)» — conferido no overlay (`len(descricaoPt)`) e na própria tabela `ids-fase7.md:91`/`:124` |
| «dano de força restaurado» | `pt17-fase7.md:56` e `glossario.json` → `regras.fase7` (12) afirmavam restauração em `ammunition-of-slaying`/`bag-of-beans`/`armor-of-resistance` (falso até aqui: estavam com «energia») | anotados: restauração **efetivada no FIX-PT-I (REV40-03)** — o texto agora corresponde ao arquivo (§2.1); idem a nota das trompas (REV40-04). `regras.fase7` ganhou também a (14) com os ajustes deste card |
| exemplo de «Shield» | `amostras-e-anomalias.md:113` citava `shield-of-missile-attraction` entre os 9 «Shield» do recorte | **5** em `animated-shield`, **3** em `arrow-catching-shield`, **1** em `bracers-of-defense` («using no Shield» → «não estiver usando Escudo»); `shield-of-missile-attraction` é de M–Z, fora do A–L (conferido: `\bShield\b` no EN dos 123 = 10 → 5+3+1 + 1 a magia em `cube-of-force`) |

## 3 · Glossário (`catalog\pt-BR\glossario.json`)

- `regras.fase7` (12): duas anotações de rastreabilidade (REV40-03 e REV40-04), sem mudar a regra.
- `regras.fase7` (14) **nova**: ajustes do FIX-PT-I — «The card drawer» → «Quem saca a carta» (`deck-of-illusions`, 2×; *draw* = sacar, como no resto do item); caixa de frase nos títulos de propriedade e nomes de criatura da tabela («Escalada de aranha.», «**_Chamar dragões._**», «**_Destruindo um orbe._**», «Berserker»/«Ettin»/«Troll» pelo `nomePt` de `monsters`).
- `termos` 190 (sem termo novo; 0 mudança em `ocorrenciasSnapshot`/`notas`); `termosProibidosNoPt`, `siglas`, `naoTraduzir`, `propriedadesDeArma`, `maestriasDeArma` intactos; `nomes-canonicos-EN.json` não alterado (`da887e48…`).
- Arquivo: 86.642 B / `faa51a81…` → **87.262 B** / `2eaa9c14…`, 1.278 linhas, LF (round-trip `indent=2` conferido).

## 4 · Validação (execução real, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (1206 entradas, sha256 7f91e2cdfe50…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** (a lacuna do REV40-02 para `desc` array segue — §5) |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** — igual ao baseline do PT-19; 0 teste alterado |
| `sha256sum` (pós-fix) | overlay `7f91e2cdfe5016e94a041d5823860f23a71385d918e590a18e306117a66154b3` (**912.458 B**, 1206 entradas, 6.721 linhas, LF) = `manifest.pt-BR.json.sha256`; manifesto `efe12e02b996942e199cc44474a50dbf17884812207e09bd4ee352aa0aa9c354` (328 B); glossário `2eaa9c1496f6cf7ff5285bbcc3a6b7b62c933ef398ff7fe2cee45c076a87a4ae` (87.262 B, 1.278 linhas, 190 termos); snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado, 1.966.533 B); canônicos `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` (intocado) |
| baseline de partida (HEAD `2821d4d`) | overlay `833502ab…` (912.462 B, 6.721 linhas, 1206) · manifesto `c089000d…` · glossário `faa51a81…` (86.642 B, 1.278 linhas) — `git show HEAD:<path>` |
| `git diff --numstat` (só os meus) | `catalog.pt-BR.json` **8/8** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `pt17-fase7.md` 2/2 · `amostras-e-anomalias.md` 1/1 (+ `fixpt-i.md` e `fixpt-i\**`) — zero alteração em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` |
| auditoria pós-fix (script próprio, 123 itens A–L) | 8 entradas alteradas (`ammunition-of-slaying`, `armor-of-resistance`, `bag-of-beans`, `cloak-of-arachnida`, `deck-of-illusions`, `dragon-orb`, `horn-of-valhalla`, `horn-of-valhalla-1`), 14 trocas de string; 1198 das 1206 entradas `deep-equal` ao HEAD `2821d4d` (115 das 123 A–L), mesma ordem, mesmas chaves, 0 mudança fora de `entries`; nos 123: multiconjunto de dados **123/123** igual, números **123/123** iguais nas duas direções, linhas 677=677, `\|` 877=877, `**` 74=74, `*` 180=180; PT 90.055 EN → **97.209** chars (pré-fix 97.217; razão 1,0794) |
| template divergente (script próprio) | 13 grupos de linha EN-idêntica (números → `#`), **0 divergência** PT (pré-fix: 1 — trompas, REV40-04) |
| probe `node` (`catalog.js`) | `getCatalogEntry('magic-items','vorpal-sword')` → `hasI18n: true`, `nomePt: 'Espada vorpal'`; `getCatalogEntry('classes','fighter')` → `hasI18n: false` (`Fighter`); `searchCatalog({q:'fighter'})` → total 2 (`Fighter`, `Champion`) |
| e2e spec `18-pt2-traducao` (não tocada; só evidência) | `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` → **12 passed · 2 failed** (2,0 min) — 2 falhas = `item sem tradução (Vorpal Sword…)`, desktop + mobile, em `:110` (`hasText: /^Vorpal Sword$/` não casa com «Vorpal Sword (Espada vorpal)`) → REV40-01 (regressão do PT-19, §5) |

Round-trip do JSON verificado antes e depois (`json.dumps(ensure_ascii=False, indent=2)` + `\n` — o arquivo é exatamente esse formato, LF): só as 8 linhas alteradas aparecem no diff do overlay; glossário idem (1 linha).

## 5 · O que ficou para código / aberto

- **REV40-01 (atrito, e2e — `app\e2e\tests\18-pt2-traducao.spec.mjs`)**: o FIX-E2E18 (`84a9040`) trocou o exemplo «item sem tradução» para `magic-items/vorpal-sword` (M–Z, «sem entrada no overlay» na época, 1052 entradas) — **o PT-19 (`2821d4d`) traduziu os 154 M–Z**, inclusive `vorpal-sword` (`nomePt` «Espada vorpal» + `descricaoPt`). Resultado real: **12 passed · 2 failed** (desktop + mobile, `:110`). O teste do servidor mudou junto (`catalog-i18n.test.js:285-289` agora espera `i18n` em `vorpal-sword`). **Não toquei** (código/teste e2e; fora do DESTINO). Sugestão de correção mínima: usar como «sem tradução» um registro ainda fora das fases entregues — restam **120** registros só EN: `classes` (12, ex. `classes/fighter`), `subclasses` (12), `subspecies` (24), `backgrounds` (4), `traits` (68) — ou `magic-items` não serve mais (277/277 traduzidos). `classes/fighter` tem `hasI18n: false` e `searchCatalog({q:'fighter'})` → total 2 (`Fighter` 1º).
- **REV40-02 (atrito, código — `app\server\scripts\i18n-lint.mjs`)**: `recordDescriptionEN` (`:80-85`) continua lendo só `record.description`; `magic-items` usa `desc` (array) → o lint não compara EN×PT nos **277** itens mágicos (dados/números/canônicos passam em branco; sobra `texto_vazio`/`placeholder`/`termo_proibido`). Provado no PT-18 (entrada adulterada → `ok:true, 0 violations`). Correção mínima: aceitar `record.desc` (array/string) + teste com um `magic-items/*` adulterado. **Não toquei** (código).
- **Decisão registrada (não bloqueia):** forma única nas trompas = «guerreiros vivos e que respiram» (maioria: `-2/-3/-4`); se o dono preferir «vivos que respiram», são 3 strings (`-2/-3/-4`).
- **Evidência do PT-17 (`pt17-fase7.md`/`pt17-fase7\**`) é snapshot do commit `2c8a70d`:** os totais (1052 entradas, 97.217 chars PT, sha `2e27c97f…`) ficaram como estavam; só os 3 pontos do REV40-07 foram acertados. Estado atual: 1206 entradas, 97.209 chars nos 123 A–L, sha `7f91e2cd…`.
- **Fora de escopo (não tocado):** docs de estado (`README.md:3`, `:261`, `proposta.md:3`) seguem com drift de contagens (já registrado em PT-7…PT-19); a divergência da busca «escudo» de `magic-items/shield` (PT-19, finding) segue como está; `pt19-fase7b.md` não foi alterado.
- **Não rodei `app\web`:** nenhuma mudança afeta web (só prosa PT no overlay e documentação); o único teste com assert nesses textos é o e2e acima (espécime).
- **Pirâmide:** `evidencia\pos-fase-b\fixpt-i\` (00-index, 01-summary, 02-analysis, 03-dossiers/validacao).

## 6 · Commit

- `fix(catalog): ajustes da revisao PT-18 (fase 7 magic-items A-L)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`); arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json`, `app\server\catalog\pt-BR\glossario.json`, `app\server\catalog\pt-BR\manifest.pt-BR.json`, `evidencia\pos-fase-b\pt17-fase7.md`, `evidencia\pos-fase-b\pt17-fase7\03-dossiers\amostras-e-anomalias.md`, `evidencia\pos-fase-b\fixpt-i.md`, `evidencia\pos-fase-b\fixpt-i\**`.
