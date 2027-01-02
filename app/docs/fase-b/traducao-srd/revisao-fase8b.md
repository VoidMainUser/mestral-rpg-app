# R-PT-K · Verificação curta do FIX-PT-K — polimentos da fase 8 (REV42-03, -06, -08, -09)

- **Card:** R-PT-K (`t_6d6af152`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase8b.md`) · **Data:** 2027-01-02.
- **Objeto:** `77ffaa06b08f9c53b42164adba0a12494c2c84ee` — «fix(catalog,doc): polimentos da revisao PT-22 (fase 8) e contagens 1326» (pai `5066310`); evidência `evidencia\pos-fase-b\fixpt-k.md` + pirâmide `fixpt-k\**`; achados REV42-03/06/08/09 de `revisao-fase8.md` (`:42-44`, `:52-55`, `:66-82`).
- **HEAD no início e no fim:** `3e4cb966864deeb264330d24b8e045a3e65aa464` — 2 commits depois do objeto: `65eb132` («docs(review): verificacao do FIX-TEXTSRD», só doc) e `3e4cb96` («feat(catalog): prosa aninhada de classes e backgrounds em PT (REV42-02)», PT-23). `git status --short` vazio no início e no fim.
- **Escopo:** leitura de `revisao-fase8.md`, `fixpt-k.md` e diff `77ffaa0`; execução de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test`; script próprio (Node) para `ids-fase8.md` EN×PT, diff overlay `77ffaa0^ → 77ffaa0 → HEAD`, glossário e `dados.js`. Nada corrigido; `web\` do original não lido; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito: **AJUSTES**

**3 corrigidos · 1 aberto · 0 bloqueadores.**

| Achado | Estado | Onde verificar (HEAD `3e4cb96`) |
|---|---|---|
| REV42-06 (evidência + glossário) | **CORRIGIDO** | `ids-fase8.md:5`, `:9`, `:26`, `:43`, `:72`, `:81`; linhas `:28-39` e `:83-150` · `glossario.json:22` (`regras.fase8` (3) e (6)); `app\web\src\ficha\dados.js:34-104` |
| REV42-08 (conteúdo) | **CORRIGIDO** | `catalog.pt-BR.json:6966` `subclasses/fiend-patron` `campos["features[4].description"]` |
| REV42-09 (conteúdo + glossário) | **CORRIGIDO** | `catalog.pt-BR.json:7023` `subclasses/thief` `campos["features[2].description"]`; `glossario.json:22` (`regras.fase8` (9)) |
| REV42-03 (docs de estado) | **AINDA ABERTO (parcial)** — repositório corrigido; frase de **produção** errada | `README.md:3`, `:229`, `:261` (× `deploy-r3b.md:6`, `deploy-r3.md:6`, `deploy-ib-pt.md:129`, manifesto em `37defc1`) |

Os 3 polimentos (06, 08, 09) estão aplicados exatamente como o PT-22 pediu e sobreviveram ao PT-23; o repositório de estado (1.326/1.326, 14 categorias, fases 1–8) está correto em `README.md:3`/`:229`/`:261` e `proposta.md:3`. O que segura o APROVADO é a **frase de produção** que o próprio FIX-PT-K escreveu nas 3 linhas do README: ela diz «no ar a release **v14** de 31/12/2026 BRT, com 432 entradas — as fases 4–8 estão no repositório, ainda sem deploy», mas a evidência do repo mostra **v17** (01/01/2027, conteúdo `497773c`, **929** entradas = fases 1–6) e um manifesto de **15 entradas** na v14 (`37defc1`). É 1 correção de texto (3 linhas, mesma frase) — nada no overlay, nos testes ou no código.

---

## 2 · Por achado

### REV42-06 — **CORRIGIDO** (2 arquivos)

**a) `ids-fase8.md` (EN × PT).** Cabeçalho das 5 tabelas: `| id | name (EN) | nomePt | prosa (chars EN → PT) |` em `:9` (classes), `:26` (subclasses), `:43` (subspecies), `:72` (backgrounds), `:81` (traits) — 5/5; nota de método nova em `:5` («o primeiro número é o comprimento do campo no snapshot EN (`description`) e o segundo o do `descricaoPt` no overlay PT»). Script próprio (snapshot × overlay do HEAD): **80/80** linhas com `descricaoPt` — `EN == len(description)` **e** `PT == len(descricaoPt)`; **0** linha no formato antigo `(NNc)`; 151 linhas. Exemplos: `subclasses/champion` (`:28`) `308c EN → 336c PT`; `traits/brave` (`:84`) `86c → 98c`; `traits/stonecunning` (`:147`) `342c → 395c`; `traits/wood-elf-speed-increase` (`:150`) `32c → 37c`.

**b) `glossario.json:22` (`regras.fase8`).**
- (3) `... (web/src/ficha/dados.js:34-104: Bárbaro, ... )` — no arquivo real, `:34` = `export const CLASSES = [`, `:104` = `]`, `:105` = `export const CLASSE_POR_ID`; `dados.js:35-105` **0×** no glossário.
- (6) só `ex.: Nature's Ward`; `Mindless Rage` **0×** no glossário inteiro. `Nature's Ward` (apóstrofo reto) 3× EN / 1× PT — a ocorrência PT é `subclasses/circle-of-the-land` `features[4].description` (o `features[3].name` é `Nature's Ward`, o corpo que o cita é o f4 — confere com `fixpt-k.md:42`).

### REV42-08 — **CORRIGIDO** (1 string)

`77ffaa0` alterou **exatamente 2** entradas do overlay vs pai (script: só `subclasses/fiend-patron` e `subclasses/thief`; 1.324 `deep-equal`, mesma ordem). `subclasses/fiend-patron` `campos["features[4].description"]`: **739 → 730** chars, removeu apenas `"magia de "` (prefixo idêntico até 672, sufixo idêntico em 58). No HEAD está em `catalog.pt-BR.json:6966` (em `77ffaa0` era `:6825`; +141 linhas pelo PT-23) e é **idêntica** à de `77ffaa0`: «… a menos que gaste um **espaço de Magia de Pacto** (não exige ação) para recuperar o uso dela.». Overlay: `espaço de magia de Magia de Pacto` **0×**, `espaço de Magia de Pacto` 1×; `8d10` e `10 pés` intactos; dígitos EN == PT.

### REV42-09 — **CORRIGIDO** (1 string + decisão)

`subclasses/thief` `campos["features[2].description"]`: **260 → 267** chars, `"Furtivo"` → `"da Furtividade"`; no HEAD em `catalog.pt-BR.json:7023` (em `77ffaa0`: `:6882`), idêntica à de `77ffaa0`: «… `\n  `**Ataque da Furtividade** (Custo: 1d6). …». Overlay: `Ataque Furtivo` **0×**, `Ataque da Furtividade` 1×; `1d6` intacto; EN `Sneak Attack` 0× / `Stealth Attack` 1×. Decisão registrada em `glossario.json:22` (`regras.fase8` (9)): «`Stealth Attack` … → «Ataque da Furtividade» … «Ataque Furtivo» fica reservado para *Sneak Attack*…».

### REV42-03 — **AINDA ABERTO (parcial)**: repositório ok, produção errada

**Corrigido (repositório):** `README.md:3`, `:229`, `:261` e `proposta.md:3` trazem **1.326/1.326** entradas / 14 categorias / fases 1 a 8 com revisão independente; `ainda só EN` e `em andamento` **0×**; `432` sobrou só no contexto de produção; soma das fases 15+52+183+182+251+90+156+123+154+120 = 1.326 ✔. (`README.md:261` e `proposta.md:3` foram reescritos depois pelo PT-23 para tirar «só a prosa de classes/backgrounds segue EN» — coerente com `3e4cb96`.)

**Aberto (produção) — `README.md:3`, `:229`, `:261`:**
- `:3` — «… no ar a release **v14** de 31/12/2026 BRT, com 432 entradas — as fases 4–8 estão no repositório, ainda sem deploy»
- `:229` — «**Pós-Fase B no ar:** … (fases 1, 1b, 2 e 3 = 432 entradas na release v14). … (ainda sem deploy)»
- `:261` — «… no ar só a release v14 (fases 1–3 = 432 entradas)»

Contra a evidência do próprio repo:
- `evidencia\pos-fase-b\deploy-r3b.md:6` — «Estado final (prod): release **v17**, … conteúdo de **`497773c`** (FIX-R3 + FIX-SEARCH + fase 6 até `c1fb48a`)» → **929** entradas (`manifest.pt-BR.json` em `497773c`: `entries: 929`, 668.126 B) = fases 1–6;
- `evidencia\pos-fase-b\deploy-r3.md:6` — v16 = `a640082` → 773 entradas; `:5` — v14 anterior = commit `37defc1`;
- `manifest.pt-BR.json` em `37defc1` (v14): `entries: 15`; `deploy-ib-pt.md:129` — «overlay de 15 condições implantado no v14»; `deploy-ib-pt.md:37`/`:120` (citadas em `fixpt-k.md:64` e `:103`) não falam de 432.

Conclusão: (a) a v14 tinha 15 entradas, não 432; (b) as fases **4, 5c e 6 estão no ar** (v17 = 929), só **7, 7b e 8** seguem sem deploy. O FIX-PT-K declarou «produção mantida como está (release v14 = 432)» (`fixpt-k.md:103`) — a afirmação herdada do FIX-PT-E e propagada para `:229`/`:261`.

**Correção mínima (proposta):** nas 3 linhas trocar «v14 … 432 … fases 4–8 … ainda sem deploy» por «no ar a release **v17** de 01/01/2027, com 929 entradas (fases 1–6); fases 7, 7b e 8 no repositório, ainda sem deploy», citando `evidencia\pos-fase-b\deploy-r3b.md:6` — relendo a evidência de deploy mais recente antes de publicar (a esteira pode ter subido outra release depois da v17).

---

## 3 · Números (77ffaa0 e HEAD `3e4cb96`)

| Arquivo | `77ffaa0` (objeto) | HEAD `3e4cb96` |
|---|---|---|
| `catalog.pt-BR.json` | `57d12e95…` · 973.192 B · 7.254 linhas · 1.326 entradas | `8c168ef0…` · 998.488 B · 7.408 linhas · 1.326 entradas |
| `glossario.json` | `8ab81ff4…` · 104.393 B · 1.417 linhas · 213 termos | `98073262…` · 113.296 B · 1.490 linhas · 225 termos; `regras.fase8` **idêntico** ao `77ffaa0`; `regras.fase8b` novo (`:23`, PT-23) |
| `manifest.pt-BR.json` | `623aff35…` · 328 B · sha overlay `57d12e95…` · bytes 973.192 · entries 1326 | `eb10ac93…` · 328 B · sha overlay `8c168ef0…` · bytes 998.488 · entries 1326 |
| `srd-5.2.1.json` | `20cab21f…` · 1.966.533 B — intacto | idem |

- **`git show --numstat 77ffaa0`:** `README.md` 3/3 · `proposta.md` 1/1 · overlay 2/2 · glossário 1/1 · manifesto 2/2 · `ids-fase8.md` 87/85 · `fixpt-k.md` 112/0 + pirâmide `fixpt-k\` (21+27+82+60) — **11 arquivos**; **0** em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, snapshot.
- **Entre `77ffaa0` e HEAD:** 16 entradas do overlay mudaram (classes 12 + backgrounds 4 — PT-23); as 2 strings do FIX-PT-K estão **idênticas**; as outras 1.310 entradas `deep-equal`.

---

## 4 · Execuções reais (2027-01-02, deste worker)

| Comando | Resultado |
|---|---|
| `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** (lista os 1.326 ids) |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 347 passed (347)** (13,20 s) |
| Script próprio (Node) | `ids-fase8` **80/80** EN/PT; diff `77ffaa0^→77ffaa0`: **2** entradas; `77ffaa0→HEAD`: **16** entradas; ocorrências (`espaço de magia de Magia de Pacto` 0× / `espaço de Magia de Pacto` 1×; `Ataque Furtivo` 0× / `Ataque da Furtividade` 1×; `Stealth Attack` 1× EN / `Sneak Attack` 0×; `Mindless Rage` 0× PT); `dados.js:34`/`:104`; manifestos por commit (`37defc1` 15 · `a640082` 773 · `497773c` 929) |

Obs.: os dois scripts estão em `app\server\scripts\` (rodados de `app\server`, como nas evidências das fases).

---

## 5 · Observações (fora dos 4 achados; não entram como abertos)

1. **`README.md:227` («Última entrega registrada»)** ainda cita «tradução fase 3 dos equipamentos (PT-9, `0feb6fb`, 31/12/2026) e … polimentos … (FIX-PT-E)». O FIX-PT-K registrou (`fixpt-k.md:105`) e não mexeu; continua. Sugestão: apontar a fase 8 (PT-21, `8c2bded`) e o FIX-PT-K.
2. **`glossario.json:22` `regras.fase8` (1)** ainda diz «paths fora da lista fechada do validador (`catalog-i18n.js:40-56`)» — superado pelo FIX-I18N-PATHS (`5066310`) e pelo PT-23 (`3e4cb96`), que abriu a prosa e criou `regras.fase8b` (`glossario.json:23`). Já registrado (`fixpt-k.md:104`); continua. Sugestão: reescrever (1) remetendo a `regras.fase8b`.
3. **`ids-fase8.md` (dossiê datado do PT-21):** as **16** linhas de `classes` (`:11-22`) e `backgrounds` (`:74-77`) ainda dizem «— (só `nomePt`: sem campo de prosa)»; depois do PT-23 esses 16 registros têm `campos` (122 caminhos / 16.813 → 18.713 chars). Não é defeito do FIX-PT-K (o dossiê reflete o PT-21); caberia uma nota remetendo ao PT-23.
4. **`README.md:3`** mantém o carimbo «Estado atual (31/12/2026)» para um estado de 02/01/2027 (menor).

---

## 6 · O que não verifiquei

- **Produção ao vivo (`flyctl`, smoke):** não consultei. A objeção de produção confronta só a evidência do repo (`deploy-r3b.md:6`, `deploy-r3.md:6`, `deploy-ib-pt.md:37`/`:120`/`:129`, manifestos por commit).
- **Suítes `app\web` e `app\e2e`, navegador:** não rodei (nada de código em `77ffaa0`; o FIX-PT-K também não as rodou).
- **Conteúdo do PT-23 (`3e4cb96`):** não auditei (122 caminhos, 16.813 → 18.713 chars, 12 termos novos, 3 asserts de estado alterados) — só o que cruza os 4 achados (16 entradas alteradas, strings intactas, `ids-fase8` 80/80, `regras.fase8` idêntico, `regras.fase8b` presente).
- **Auditoria editorial dos 150 campos da fase 8:** não refeita (valem PT-22/PT-23).
- **`web\` do original:** não lido.
- **Deploy posterior à v17:** não sei se a esteira já publicou algo (não há evidência no repo depois de `deploy-r3b.md`).

---

## 7 · HEAD e commit

- **HEAD no início:** `3e4cb966864deeb264330d24b8e045a3e65aa464`. **HEAD antes deste commit:** idem; `git status --short` vazio no início e no fim.
- **Objeto verificado:** `77ffaa06b08f9c53b42164adba0a12494c2c84ee` (FIX-PT-K; pai `5066310`).
- **Commit desta verificação:** `docs(review): verificacao do FIX-PT-K (fase 8)` — **local, sem push**, só este arquivo (`app\docs\fase-b\traducao-srd\revisao-fase8b.md`; sha em `metadata.commits`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase8.md
 -> REV42-03 :42-44 · REV42-06 :52-55 · REV42-08 :66-69 · REV42-09 :71-74 · tabela :76-82 · observações :129-136
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-k.md
 -> placar :8-18 · ids-fase8 :22-35 · glossário :37-42 · strings :44-60 · docs :62-73 · validação :81-97 · abertos :99-108
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md
 -> :5 nota de método · :9/:26/:43/:72/:81 cabeçalhos · :28-39 e :83-150 as 80 linhas EN → PT · :11-22 e :74-77 (16 linhas «só nomePt»)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :6966 fiend-patron features[4].description (REV42-08) · :7023 thief features[2].description (REV42-09)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :22 regras.fase8 ((1) (3) (6) (9)) · :23 regras.fase8b (PT-23) · termos 225
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5 sha 8c168ef0… · :6 bytes 998488 · :7 entries 1326 · :9 snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md
 -> :3 estado (frase de produção v14/432) · :227 «Última entrega registrada» · :229 pós-Fase B · :261 tabela de propostas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> :3 status 02/01/2027 (1.326/1.326; PT-23)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\ficha\dados.js
 -> :34 `export const CLASSES = [` · :104 `]` · :105 `export const CLASSE_POR_ID` (REV42-06b)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\deploy-r3b.md
 -> :6 Estado final (prod): v17, 497773c, fase 6 até c1fb48a
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\deploy-r3.md
 -> :5 v14 anterior (37defc1) · :6 v16 a640082
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\deploy-ib-pt.md
 -> :37/:120 release v14 · :129 «overlay de 15 condições implantado no v14»
```
