# FIX-PT-L · Polimentos do R-PT-23 (prosa aninhada) — REV43-01 e REV43-02

**Card:** FIX-PT-L (`t_39dee797`) · **Data:** 2027-01-02 (BRT) · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase8c.md` (R-PT-23, commit `f040863`) — **REV42-02 CORRIGIDO · 0 B · 0 A · 2 P** (`REV43-01` evidência, `REV43-02` concordância no Bardo).
**HEAD de partida:** `f040863` (`docs(review): verificacao do PT-23 (prosa aninhada)`), árvore limpa (`git status --short` vazio). Baseline: overlay `8c168ef0…` (998.488 B, 7.408 linhas, 1.326 entradas); glossário `98073262…` (113.296 B, 1.490 linhas, 225 termos); manifesto `eb10ac93…` (328 B, 10 linhas, `sha256 8c168ef0…`); snapshot `20cab21f…` (intocado).
**DESTINO editado:** `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md` (`:20`, REV43-01), `app\server\catalog\pt-BR\catalog.pt-BR.json` (`:6736`, 1 string, REV43-02), `app\server\catalog\pt-BR\glossario.json` (`regras.fase8b`, item (12) novo), `app\server\catalog\pt-BR\manifest.pt-BR.json` (regerado, LF), `app\docs\fase-b\traducao-srd\proposta.md` (`:3`, sha do manifesto que este card invalidou — ver §5), esta evidência + pirâmide `fixpt-l\**`.
**Regras cumpridas:** snapshot `srd-5.2.1.json` e `web\` do original **somente leitura** (não lidos); **não toquei em código** (`app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` intocados — `git diff --numstat` não os lista); sem `kanban_create`; commit local, sem push.

## 1 · Placar REV43 → estado → onde verificar

| Achado | Sev. | Estado aqui | Onde (`arquivo:linha` pós-fix) | Como verificar |
|---|---|---|---|---|
| **REV43-01** — `pt23-prosa-classes-backgrounds.md:20`, coluna «Registros» de `proficiency_choices[].desc`: «11 classes + 4 backgrounds» | P | **CORRIGIDO** — célula vira «12 classes + 1 background (`soldier`) = 13» (Caminhos 15, EN 1.153, PT 1.227 intactos) | `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md:20` | §2.1 |
| **REV43-02** — `catalog.pt-BR.json:6736` (`classes/bard` `spellcasting.info[0].desc[0]`): «Luzes Dançantes e Zombaria Cruel são **recomendadas**» | P | **CORRIGIDO** — «são **recomendados**» (6/6 frases de truques) **+ regra fixada** em `regras.fase8b` (12) | `catalog.pt-BR.json:6736`; `glossario.json:23` (`regras.fase8b` (12)) | §2.2, §3 |

**Números:** **2 de 2 polimentos do card aplicados.** Overlay `git diff --numstat` = **1/1** (1 string; 1.325 das 1.326 entradas `deep-equal` ao HEAD e na mesma ordem; mesmo tamanho 998.488 B / 7.408 linhas — a troca é «recomendad**a**s» → «recomendad**o**s», 12 → 12 chars; sha muda `8c168ef0…` → **`045ddbfa…`**). Glossário **1/1** (`regras.fase8b` apenas; `termos` 225 intactos; os 15 outros `regras.*` `deep-equal`). Manifest **1/1** (só `sha256`; `bytes 998488` e `entries 1326` iguais). `pt23-prosa-classes-backgrounds.md` **1/1**; `proposta.md` **1/1**. Volume PT dos 122 campos: 18.713 chars (inalterado).

## 2 · O que mudou (antes → depois)

### 2.1 · REV43-01 — célula «Registros» de `proficiency_choices[].desc` na evidência do PT-23

Medido no snapshot (`srd-5.2.1.json`, `categories.classes` + `categories.backgrounds`), enumeração própria de `proficiency_choices[].desc` (string não vazia): **13 registros / 15 caminhos** — `classes/barbarian` (1), `bard` (2), `cleric` (1), `druid` (1), `fighter` (1), `monk` (2), `paladin` (1), `ranger` (1), `rogue` (1), `sorcerer` (1), `warlock` (1), `wizard` (1) = **12 classes, 14 caminhos** + `backgrounds/soldier` (1) = **1 background, 1 caminho**; `acolyte`, `criminal` e `sage` só têm `equipment_options[].desc`. Bate com `fix-i18n-paths.md:26` («classes+backgrounds · 13 · 15») e com `regras.fase8b` («`proficiency_choices[].desc` 15/1.153 (classes 14 + background 1)»).

| `arquivo:linha` | antes | depois |
|---|---|---|
| `pt23-prosa-classes-backgrounds.md:20` | ``| `proficiency_choices[].desc` | 11 classes + 4 backgrounds | 15 | 1.153 | 1.227 |`` | ``| `proficiency_choices[].desc` | 12 classes + 1 background (`soldier`) = 13 | 15 | 1.153 | 1.227 |`` |

Nada mais na evidência mudou (Caminhos 15, Chars EN 1.153, Chars PT 1.227 certos; `:29` já listava `soldier 2`; `:70` já descrevia a amostra do Bardo de magias — segue verdadeira). Arquivo 15.646 → 15.662 B, 94 linhas, LF.

### 2.2 · REV43-02 — concordância de «recomendad*» em `classes/bard` (1 string)

| `arquivo:linha` | antes | depois | EN (snapshot) |
|---|---|---|---|
| `catalog.pt-BR.json:6736` `classes/bard` `campos["spellcasting.info[0].desc[0]"]` | «Você conhece dois truques à sua escolha da lista de magias de Bardo. Luzes Dançantes e Zombaria Cruel são **recomendadas**.» | «… Luzes Dançantes e Zombaria Cruel são **recomendados**.» | `You know two cantrips of your choice from the Bard spell list. Dancing Lights and Vicious Mockery are recommended.` |

**Regra adotada (a do card):** concordar com o substantivo regente da frase — «truques» → «recomendados», «magias» → «recomendadas» (e não com os nomes das magias; a alternativa foi descartada pelo revisor em `revisao-fase8c.md:65`). Medido no overlay pós-fix (script próprio, 13 frases EN `are recommended` no snapshot = 13 no PT):

| Frase | Substantivo regente | PT | `arquivo:linha` |
|---|---|---|---|
| 6 frases de **truques** (Bardo, Clérigo, Druida, Feiticeiro, Bruxo, Mago) | «truques» | «recomendados» | `:6736` (fixado aqui), `:6754`, `:6772`, `:6850`, `:6867`, `:6885` |
| 7 frases de **magias** (Bardo, Clérigo, Druida, Paladino, Patrulheiro, Feiticeiro, Bruxo) | «magias» | «recomendadas» | `:6740`, `:6758`, `:6776`, `:6813`, `:6828`, `:6853`, `:6871` |

**Contagens pós-fix:** «são recomendadas» **7** · «são recomendados» **6** · singular «é recomendado.» 1 (`traits/versatile` `descricaoPt`, `:7401` — «Habilidoso é recomendado.»: sujeito singular, concordância natural mantida, fora deste recorte). Antes: «são recomendadas» 8 · «são recomendados» 5.

## 3 · Glossário (`catalog\pt-BR\glossario.json` → `regras.fase8b`, item (12))

Texto novo (append ao fim da string `regras.fase8b`, `:23`; 3.833 → **4.500 chars**, +667):

> (12) Concordância de «recomendad*» nas 13 frases `… are recommended` do recorte (regra fixada no FIX-PT-L, REV43-02): concorda com o substantivo regente da frase — «truques» → «recomendados» (6 frases de truques: Bardo, Clérigo, Druida, Feiticeiro, Bruxo, Mago) e «magias» → «recomendadas» (7 frases de magias: Bardo, Clérigo, Druida, Paladino, Patrulheiro, Feiticeiro, Bruxo); o singular segue a mesma concordância natural («Habilidoso é recomendado», `traits/versatile`). A única frase fora do padrão das 5 outras classes de truque — `classes/bard` `spellcasting.info[0].desc[0]` («Luzes Dançantes e Zombaria Cruel são recomendadas») — passou a «são recomendados».

- Itens (1)–(11) de `regras.fase8b` **intactos** (só o append); `regras.fase8` e os 14 outros `regras.*` `deep-equal` ao HEAD; `termos` 225 intactos; `ocorrencias`, `siglas`, `naoTraduzir`, `termosProibidosNoPt`, `propriedadesDeArma`, `maestriasDeArma` intactos.
- Arquivo: 113.296 B / `98073262…` → **114.001 B** / `30807f48…`, 1.490 linhas, LF (0 CR), round-trip `indent=2` + LF conferido (`True`).

## 4 · Validação (execução real, `app\server`, 2027-01-02)

| Comando / verificação | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | (antes, com o manifesto antigo: `overlay_manifest_hash_mismatch`, esperado) → `manifest escrito: pt-BR\manifest.pt-BR.json (1326 entradas, sha256 045ddbfa4bc1…)` · `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** (rodado 2×: depois do overlay e depois do glossário) |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** (rodado 2×) |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 347 passed (347)** (10,66 s; repetido no estado final: 10,97 s) — igual ao baseline; 0 teste alterado (a frase do Bardo não é asserida em teste: `grep -rn "recomendad" app/server/test` = 0) |
| `sha256`/tamanho pós-fix | overlay `045ddbfa4bc1a0dad7a7461f3a6f10397d7d95feb58b4a047c82838148a3227e` (**998.488 B**, 7.408 linhas, 1.326 entradas, LF) = `manifest.pt-BR.json.sha256` · manifesto `5edb3de4218ab153e07e1cebe77b0a822f81d2ace3a92fc6ed1133747865d3ae` (328 B, 10 linhas, LF) · glossário `30807f4873a39a27bef1e6f85561e9ce1e60b3509cff21559c31499623da0bda` (114.001 B, 1.490 linhas, LF) · snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (1.966.533 B, **intocado**) |
| round-trip JSON | `raw == json.dumps(json.loads(raw), ensure_ascii=False, indent=2) + "\n"` → `True` (overlay, glossário, manifesto antes e depois); 0 `\r` nos 3 |
| `git diff --numstat` (só os meus) | `catalog.pt-BR.json` **1/1** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `pt23-prosa-classes-backgrounds.md` **1/1** · `proposta.md` **1/1** (+ esta evidência e `fixpt-l\**`) — **zero** em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `srd-5.2.1.json`, `catalog\manifest.json`, `nomes-canonicos-EN.json` |
| auditoria pós-fix (script próprio) | overlay: 1 entrada alterada (`classes/bard`, 1 caminho), 1.325/1.326 `deep-equal` ao HEAD, mesma ordem (1.326), mesmas chaves; 122 caminhos de `campos` = 18.713 chars PT; glossário: só `regras.fase8b` muda (`+667` chars; (1)–(11) intactos), `termos` 225; EN×PT: 13/13 frases `are recommended` traduzidas, 0 vazio, 0 termo proibido, dígitos/`**`/`*`/`|` 0 delta na string alterada |
| enumeração `proficiency_choices[].desc` (snapshot) | **13 registros** — 12 classes (14 caminhos: `bard` 2, `monk` 2, demais 1) + 1 background (`soldier` 1) = **15 caminhos**; `acolyte`/`criminal`/`sage` 0 |
| contagens «recomendad*» | «são recomendadas» **7** · «são recomendados» **6** · «é recomendado.» 1 (`traits/versatile`) · EN `are recommended` 13 (8 classes; wizard 1, paladin 1, ranger 1, bard/cleric/druid/sorcerer/warlock 2) |

## 5 · Decisões e o que ficou aberto

- **REV43-02 — regra escolhida entre as duas alternativas do revisor:** concordar com o substantivo regente («truques» → «recomendados»; «magias» → «recomendadas»), como o card pede; a alternativa «concordar sempre com os nomes das magias» (que mexeria em 4 strings: `:6754`, `:6867`, `:6813`, `:6828`) foi descartada. A regra ficou gravada em `regras.fase8b` (12) para não divergir de novo.
- **REV43-01 — forma da célula:** «12 classes + 1 background (`soldier`) = 13» na coluna «Registros» (mantém a coluna «Caminhos» = 15 à parte e nomeia o background, como pede o card); a alternativa curta «13» do revisor não foi usada para preservar a rastreabilidade que a tabela tem nas outras linhas («8 classes», «4 backgrounds», «1 (monk)»).
- **`proposta.md:3` — drift criado por este card, corrigido no mesmo commit:** `:3` citava `sha256 8c168ef0…` do overlay; com a troca de 1 string o sha passou a **`045ddbfa…`** (tamanho igual, 998.488 B) — a linha foi atualizada só nesse trecho (`1/1`). Nenhum outro doc de estado cita o sha do overlay (`grep 8c168ef0` fora das evidências/revisões datadas).
- **Não reescrito (de propósito):** `revisao-fase8c.md` (revisão datada do R-PT-23), `revisao-fase8b.md`, `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md` §2/§5/§6 (shas e números de 02/01 são do commit `3e4cb96`; só a célula errada do `:20` foi corrigida) e evidências antigas `fixpt-*.md`. Este card não altera dados, path ou regra: 0 código, 0 teste.
- **Fora do DESTINO (não toquei):** `traits/versatile:7401` («Habilidoso é recomendado.») — singular correto, fora das 13 frases «are recommended»; `revisao-fase8c.md:22` e `:65` (texto datado da revisão que descreve o estado anterior); `README.md` (não cita sha do overlay).
- **Não rodei `app\web` nem o `e2e`:** nada aqui muda comportamento (1 string de prosa PT, texto de glossário, manifesto, documentação). Suíte do servidor 347/347 garante o contrato do overlay/glossário.
- **Pirâmide:** `evidencia\pos-fase-b\fixpt-l\` — `00-index.md`, `01-summary\resumo-docs.md`, `02-analysis\mapa-codigo-doc.md`, `03-dossiers\validacao.md`.

## 6 · Commit

- `fix(catalog): polimentos do R-PT-23 (evidencia e concordancia do bardo)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`); arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json`, `app\server\catalog\pt-BR\glossario.json`, `app\server\catalog\pt-BR\manifest.pt-BR.json`, `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md`, `app\docs\fase-b\traducao-srd\proposta.md`, `evidencia\pos-fase-b\fixpt-l.md`, `evidencia\pos-fase-b\fixpt-l\**`.
