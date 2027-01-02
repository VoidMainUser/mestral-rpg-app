# FIX-PT-K · Polimentos do PT-22 (fase 8) + contagens dos docs — REV42-03, -06, -08, -09

**Card:** FIX-PT-K (`t_c4151819`) · **Data:** 2027-01-02 · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase8.md` (PT-22, commit `1b9e36b` — **AJUSTES 0 B · 2 A · 3 P**; os 2 atritos são de outros cards: REV42-01 → FIX-E2E18C `706e8f7`, REV42-07 → FIX-TEXTSRD `b420c80`; REV42-02 → FIX-I18N-PATHS `5066310`).
**HEAD de partida:** `5066310` (`feat(catalog): paths de prosa de classes e backgrounds no overlay (REV42-02)`), árvore de trabalho limpa (`git status --short` vazio). Overlay de partida: 1.326 entradas, sha `9290abd2…` (973.194 B, 7.254 linhas); glossário `e392e39a…` (103.999 B, 1.417 linhas, 213 termos); manifesto `6bcc5cf5…` (328 B).
**Escopo (só o DESTINO autorizado):** `app\server\catalog\pt-BR\catalog.pt-BR.json` (2 strings, REV42-08/09), `glossario.json` (`regras.fase8` (3) e nova (9), REV42-06/09), `manifest.pt-BR.json` regenerado (`--write`, LF), `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md` (REV42-06), `README.md` (`:3`, `:229`, `:261`) + `app\docs\fase-b\traducao-srd\proposta.md` (`:3`) (REV42-03), esta evidência + pirâmide `fixpt-k\**`.
**Regras cumpridas:** snapshot `srd-5.2.1.json` e `web\` do original **somente leitura**; **não toquei em código** (`app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` intocados — `git diff --numstat` não os lista); sem `kanban_create`; commit local, sem push.

## 1 · Placar REV42 → estado → onde verificar

| Achado | Sev. | Estado aqui | Onde (`arquivo:linha` pós-fix) | Como verificar |
|---|---|---|---|---|
| REV42-06a `ids-fase8.md`: 80 chars **EN** rotulados como `descricaoPt` | P | **CORRIGIDO** — coluna vira «prosa (chars EN → PT)» nas 5 tabelas, 80/80 linhas com **EN → PT**, nota de método no topo | `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md:5`, `:9`, `:26`, `:43`, `:72`, `:81`; 80 linhas em `:28-39` e `:83-150` | §2.1 |
| REV42-06b `glossario.json:22` (`regras.fase8` (3)): cita `dados.js:35-105` (real `:34-104`) e `Mindless Rage` como exemplo | P | **CORRIGIDO** — `:34-104`; exemplo só `Nature's Ward` | `glossario.json:22` (`regras.fase8` (3) e (6)); `app\web\src\ficha\dados.js:34-104` | §2.2 |
| REV42-08 «gaste um espaço de magia de Magia de Pacto» (`fiend-patron` f4) | P | **CORRIGIDO** (1 string → «gaste um espaço de Magia de Pacto») | `catalog.pt-BR.json:6825` `subclasses/fiend-patron` `campos["features[4].description"]` | §2.3 |
| REV42-09 «Ataque Furtivo» para *Stealth Attack* (`thief` f2) | P | **CORRIGIDO** (1 string → «Ataque da Furtividade») **+ decisão registrada** em `regras.fase8` (9) | `catalog.pt-BR.json:6882` `subclasses/thief` `campos["features[2].description"]`; `glossario.json:22` (`regras.fase8` (9)) | §2.4 |
| REV42-03 docs de estado atrás do real (432 entradas / «fases 4–5 só EN») | — (fora do DESTINO do PT-22) | **CORRIGIDO** nos 4 pontos: 1.326 entradas, 14 categorias, fases 1–8 com revisão independente; produção mantida como está (v14 = 432) | `README.md:3`, `:229`, `:261`; `app\docs\fase-b\traducao-srd\proposta.md:3` | §2.5 |

**Números:** **4 de 4 achados do card aplicados** (REV42-06 desdobrado em 2 arquivos = 5 itens). Overlay `git diff --numstat` = **2/2** (2 strings, só texto PT; 1.324 das 1.326 entradas `deep-equal` ao HEAD, mesma ordem). Glossário **1/1** (`regras.fase8` apenas; `termos` 213 intactos; os 14 outros `regras.*` `deep-equal`). Manifest **2/2** (sha256 + bytes). `ids-fase8.md` **87/85** (80 linhas + 5 cabeçalhos + nota). `README.md` **3/3**; `proposta.md` **1/1**. Volume PT dos 150 campos de prosa da fase 8: 44.018 → **44.016** chars (EN 40.201; −9 da REV42-08, +7 da REV42-09).

## 2 · O que mudou (antes → depois)

### 2.1 · REV42-06a — `ids-fase8.md`: chars EN × chars PT (80 linhas + 5 cabeçalhos + nota)

Conferido antes no arquivo × snapshot × overlay: **80/80** números da coluna «prosa» eram `len(description)` do snapshot EN e **0** eram `len(descricaoPt)`; em 2 linhas os dois valores só coincidem numericamente (`:126` `traits/lineage-spell-druidcraft` 32c EN → 32c PT; `:134` `traits/lineage-spell-minor-illusion` 34c EN → 34c PT). Correção escolhida: **rotular os dois** (EN → PT) em vez de trocar pelo PT, mantendo a rastreabilidade da conferência EN×PT.

| `arquivo:linha` | antes | depois |
|---|---|---|
| `ids-fase8.md:9`, `:26`, `:43`, `:72`, `:81` | `\| id \| name (EN) \| nomePt \| prosa \|` | `\| id \| name (EN) \| nomePt \| prosa (chars EN → PT) \|` |
| `ids-fase8.md:28` `subclasses/champion` | `` `descricaoPt` (308c) + `campos.summary` + 6 `campos.features[i].description` `` | `` `descricaoPt` 308c EN → 336c PT + `campos.summary` + 6 `campos.features[i].description` `` |
| `ids-fase8.md:84` `traits/brave` | `` `descricaoPt` (86c) `` | `` `descricaoPt` 86c EN → 98c PT `` |
| `ids-fase8.md:147` `traits/stonecunning` | `` `descricaoPt` (342c) `` | `` `descricaoPt` 342c EN → 395c PT `` |
| `ids-fase8.md:150` `traits/wood-elf-speed-increase` | `` `descricaoPt` (32c) `` | `` `descricaoPt` 32c EN → 37c PT `` |
| `ids-fase8.md:5` | — | nota nova: «Coluna «prosa (chars EN → PT)» (corrigida no FIX-PT-K, REV42-06): o primeiro número é o comprimento do campo no **snapshot EN** (`description`) e o segundo o do `descricaoPt` no **overlay PT** …» |

As 40 linhas sem prosa (`— (só `nomePt`: sem campo de prosa)` — classes 12, subspecies 24, backgrounds 4) não mudaram. Verificação pós-fix (script próprio): **80/80** linhas com `EN == len(description)` **e** `PT == len(descricaoPt)`; 0 linha no formato antigo (`(NNNc)`); 5 cabeçalhos novos; contagem de linhas 149 → **151** (150 de conteúdo + LF final).

### 2.2 · REV42-06b — `regras.fase8` (3) e (6): `dados.js:34-104` e o exemplo real

| `arquivo:linha` | antes | depois | evidência |
|---|---|---|---|
| `glossario.json:22` (`regras.fase8` (3)) | «Nomes de classe = rótulos `pt` de `CLASSES` (`web/src/ficha/dados.js:35-105`: Bárbaro, …)» | «… (`web/src/ficha/dados.js:34-104`: Bárbaro, …)» | `app\web\src\ficha\dados.js:34` = `export const CLASSES = [`, `:104` = `]` (o `:105` é `export const CLASSE_POR_ID`) |
| `glossario.json:22` (`regras.fase8` (6)) | «… títulos que a UI mostra em EN — ex.: `Mindless Rage`, `Nature's Ward`) ficam EN no corpo» | «… — ex.: `Nature's Ward`) ficam EN no corpo» | `Mindless Rage` é `features[].name` de `path-of-the-berserker` (snapshot 1×), **0× no texto PT** (não aparece em corpo); `Nature's Ward` (apóstrofo reto) 3× EN / **1× no PT** — corpo de `subclasses/circle-of-the-land` `features[4].description` |

### 2.3 · REV42-08 — «espaço de Magia de Pacto» (`fiend-patron`, 1 string)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:6825` `subclasses/fiend-patron` `campos["features[4].description"]` | «… a menos que gaste um **espaço de magia de Magia de Pacto** (não exige ação) para recuperar o uso dela.» | «… a menos que gaste um **espaço de Magia de Pacto** (não exige ação) para recuperar o uso dela.» | `unless you expend a Pact Magic spell slot` |

Duplo «de» eliminado; `Pact Magic` → «Magia de Pacto» (`glossario.json:1151`) e `spell slot` → «espaço de magia» seguem os termos. Números/estrutura intactos (`1d10`, `8d10`, `10 pés`, `\n  ` do 2.º parágrafo). Ocorrência de «espaço de magia» no PT do recorte: verificado nenhum outro caso do padrão «espaço de magia de Magia de Pacto» (0 restante no overlay).

### 2.4 · REV42-09 — «Ataque da Furtividade» (`thief`, 1 string) + decisão em `regras.fase8` (9)

| `arquivo:linha` | antes | depois | EN |
|---|---|---|---|
| `catalog.pt-BR.json:6882` `subclasses/thief` `campos["features[2].description"]` | «Você ganha a seguinte opção de Golpe Astuto.`\n  `**Ataque Furtivo** (Custo: 1d6). Se você tiver a condição Invisível …» | «… `\n  `**Ataque da Furtividade** (Custo: 1d6). Se você tiver a condição Invisível …» | `Stealth Attack (Cost: 1d6).` |

Decisão: **aplicar «Ataque da Furtividade»** (opção recomendada pelo PT-22) e **registrar** em `regras.fase8` **(9)** — texto novo em `glossario.json:22`: «(9) Decisão de léxico do FIX-PT-K (REV42-09): `Stealth Attack` — opção do Golpe Astuto em `subclasses/thief` `features[2].description` — → «Ataque da Furtividade» (`Stealth` = Furtividade: perícia de `srd.js:12-31` e `skill (Stealth, Perception, …)` neste glossário); «Ataque Furtivo» fica reservado para *Sneak Attack*, que não ocorre no snapshot (`Sneak Attack` 0×, `Stealth Attack` 1×).»

Conferido: `Sneak Attack` **0×** no snapshot EN; `Stealth Attack` **1×**; «Ataque Furtivo» 0× após o fix; «Ataque da Furtividade» 1×; dados `1d6` intactos.

### 2.5 · REV42-03 — `README.md` (`:3`, `:229`, `:261`) e `proposta.md` (`:3`)

Estado real (medido no overlay pós-fix): **1.326/1.326 entradas**, 14 categorias, 0 registro sem PT; fases entregues: 1 (15) + 1b (52) + 2 (183) + 3 (182) + 4 (251) + 5c (90) + 6 (156) + 7 (123) + 7b (154) + 8 (120) = 1.326; revisões independentes `revisao-fase1` … `revisao-fase8` (+ `revisao-lint`) em `app\docs\fase-b\traducao-srd\`. **Produção:** release **v14** (31/12/2026) = **432 entradas** (`evidencia\pos-fase-b\deploy-ib-pt.md:37`, `:120`; commit implantado `37defc1`) — as fases 4–8 estão no repositório, ainda sem deploy. O texto novo mantém essa distinção (não afirma 1.326 em produção).

| `arquivo:linha` | antes | depois |
|---|---|---|
| `README.md:3` | «… e **tradução PT-BR do catálogo** (overlay i18n: fase 1 = 15 condições; fase 2 = 183 magias nv 0–3; fase 1b = 52 perícias/maestrias/talentos/espécies; fase 3 = 182 equipamentos; **432 entradas** no total — release **v14**, 31/12/2026 BRT).» | «… e **tradução PT-BR do catálogo** (overlay i18n: **1.326 entradas** = catálogo completo, 14 categorias — fases 1, 1b, 2, 3, 4, 5c, 6, 7, 7b e 8 entregues e revisadas de 1 a 8; no ar a release **v14** de 31/12/2026 BRT, com 432 entradas — as fases 4–8 estão no repositório, ainda sem deploy).» |
| `README.md:229` | «**Pós-Fase B no ar:** auth v2, domínio próprio, rodada IB e tradução PT-BR (fases 1, 1b, 2 e 3 = 432 entradas). **Sem Fase C iniciada.**» | «**Pós-Fase B no ar:** auth v2, domínio próprio, rodada IB e tradução PT-BR (fases 1, 1b, 2 e 3 = 432 entradas na release v14). **No repositório:** tradução PT-BR completa do catálogo — 1.326/1.326 entradas, 14 categorias, fases 1–8 com revisão independente (ainda sem deploy). **Sem Fase C iniciada.**» |
| `README.md:261` (linha da tabela «Propostas futuras») | «\| Tradução PT-BR do catálogo SRD (overlay i18n + glossário) \| **em andamento**: fase 1 (condições 15/15), fase 2 (magias nv 0–3, 183/183), fase 1b (perícias 18, maestrias de arma 8, talentos 17, espécies 9 = 52) e fase 3 (equipamentos 182/182) entregues = **432 entradas** … ; ainda só EN: as fases 4–5 (monstros CR ≤ 5; itens mágicos, magias nv 4–9, monstros CR > 5, classes/traços) — proposta em … \|» | «\| Tradução PT-BR do catálogo SRD (overlay i18n + glossário) \| **catálogo completo traduzido (1.326/1.326 entradas, 14 categorias)**: fase 1 (condições 15/15), fase 1b (… = 52), fase 2 (magias nv 0–3, 183/183), fase 3 (equipamentos 182/182), fase 4 (monstros CR ≤ 5, 251/251), fase 5c (monstros CR > 5, 90/90), fase 6 (magias nv 4–9, 156/156), fase 7 (itens mágicos A–L, 123/277) + fase 7b (M–Z, 154/154) e fase 8 (classes 12, subclasses 12, subespécies 24, antecedentes 4, traços 68 = 120) entregues = **1.326 entradas** no overlay … , todas com revisão independente (`revisao-fase1`…`revisao-fase8` …; polimentos em `fixpt-a`…`fixpt-k`); **nenhum registro sem PT** — só a prosa de `classes` (12) e `backgrounds` (4) segue EN (paths fora da lista fechada do validador, decisão em `regras.fase8` do glossário); no ar só a release v14 (fases 1–3 = 432 entradas) — proposta em … \|» |
| `proposta.md:3` | «**Status (01/01/2027):** **aprovada pelo dono em 31/12/2026 e em execução/entregue em parte** — … fase 1 … fase 1b … fase 2 … e fase 3 … = **432 entradas** (`manifest.pt-BR.json` `entries:432`, sha256 `c34fb011…`). **Ainda só EN:** as fases 4–5 (…). Evidências: …» | «**Status (02/01/2027):** **aprovada pelo dono em 31/12/2026 e executada por inteiro — catálogo completo (1.326/1.326, 14 categorias)** — … fase 1 … 1b … 2 … 3 … **fase 4 = monstros CR ≤ 5 251/251** (PT-11, `6a5a3e8`), **fase 5c = monstros CR > 5 90/90** (PT-13, `7b54931`), **fase 6 = magias nv 4–9 156/156** (PT-15, `d4ce920`), **fase 7 = itens mágicos A–L 123** (PT-17, `2c8a70d`) + **fase 7b = M–Z 154** (PT-19, `2821d4d`) e **fase 8 = … = 120** (PT-21, `8c2bded`) = **1.326 entradas** (`entries:1326`, sha256 `57d12e95…`), cada fase com revisão independente … **0 registro sem PT** (1.326/1.326; 43 ficam sem `nomePt` por nome canônico EN ou auto-homônimo); a única prosa que segue EN é a de `classes` (12) e `backgrounds` (4) … Evidências: … `pt11-fase4.md`, `pt13-fase5.md`, `pt15-fase6.md`, `pt17-fase7.md`, `pt19-fase7b.md`, `pt21-fase8.md`, `fixpt-e.md`, `fixpt-j.md`, `fixpt-k.md`.)» |

Os demais pontos de `README.md`/`proposta.md` não foram tocados (0 linha alterada fora dos 4 pontos). Linhas preservadas: nenhuma linha adicionada/removida nos dois arquivos (substituições dentro da mesma linha).

## 3 · Glossário (`catalog\pt-BR\glossario.json`)

- `regras.fase8` (**`:22`**) — 3 edições na mesma string: (3) `web/src/ficha/dados.js:35-105` → **`:34-104`**; (6) «ex.: `Mindless Rage`, `Nature's Ward`» → **«ex.: `Nature's Ward`»**; **(9) nova** — decisão de léxico da REV42-09 (texto em §2.4).
- `termos` **intactos** (213; nenhum termo novo/removido); `ocorrencias`, `siglas`, `naoTraduzir`, `termosProibidosNoPt`, `propriedadesDeArma`, `maestriasDeArma` e os 14 outros `regras.*` `deep-equal` ao HEAD (script próprio).
- Arquivo: 103.999 B / `e392e39a…` → **104.393 B** / `8ab81ff4…`, 1.417 linhas, LF (0 CR), round-trip `indent=2` conferido (`True`).

## 4 · Validação (execução real, `app\server`, 2027-01-02)

| Comando / verificação | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (1326 entradas, sha256 57d12e9556fc…)` (antes, com o manifesto antigo: `overlay_manifest_bytes_mismatch`, esperado) |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 347 passed (347)** (20,8 s) — igual ao baseline do `5066310` (FIX-I18N-PATHS); 0 teste alterado |
| `sha256sum` (pós-fix) | overlay `57d12e9556fc385d6a32307e1ce97c5cbb5ee9ca483ba706ab1f4071a638aa66` (**973.192 B**, 1.326 entradas, 7.254 linhas, LF) = `manifest.pt-BR.json.sha256`; manifesto `623aff35b8393923aa4192639ee728655288c74a61b2a190c730594a19747a4a` (328 B, 10 linhas); glossário `8ab81ff4e815b49f23675e0b645b671be27cd053120856e720054f286a870c74` (104.393 B, 1.417 linhas); snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (1.966.533 B, **intocado**) |
| baseline de partida (HEAD `5066310`) | overlay `9290abd2…` (973.194 B, 7.254 linhas) · manifesto `6bcc5cf5…` (328 B) · glossário `e392e39a…` (103.999 B, 1.417 linhas) — `git show HEAD:<path>` |
| `git diff --numstat` (só os meus) | `README.md` **3/3** · `proposta.md` **1/1** · `catalog.pt-BR.json` **2/2** · `glossario.json` **1/1** · `manifest.pt-BR.json` **2/2** · `ids-fase8.md` **87/85** (+ `fixpt-k.md` e `fixpt-k\**`) — **zero** em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `srd-5.2.1.json`, `catalog\manifest.json` |
| auditoria pós-fix (script próprio) | overlay: 2 entradas alteradas (`subclasses/fiend-patron`, `subclasses/thief`), 1.324/1.326 `deep-equal` ao HEAD, mesma ordem (1.326), mesmas chaves; glossário: só `regras.fase8` muda, `termos` 213; 150 campos de prosa da fase 8 = 44.018 → **44.016** chars PT (EN 40.201); dígitos/linhas/`**`/`\|` dos 2 campos alterados intactos |
| `ids-fase8.md` (script próprio) | **80/80** linhas com `EN == len(description)` e `PT == len(descricaoPt)`; 0 linha no formato antigo; 5 cabeçalhos `prosa (chars EN → PT)`; 151 linhas |
| round-trip JSON | `raw == json.dumps(json.loads(raw), ensure_ascii=False, indent=2) + "\n"` → `True` (overlay e glossário); 0 `\r`; overlay/glossário/manifesto terminam em LF |
| busca no PT (pós-fix) | «espaço de magia de Magia de Pacto» **0×**; «espaço de Magia de Pacto» 1×; «Ataque Furtivo» **0×**; «Ataque da Furtividade» 1×; `Sneak Attack` 0× no EN; `Stealth Attack` 1× no EN |
| `dados.js` (REV42-06b) | `app\web\src\ficha\dados.js:34` `export const CLASSES = [` … `:104` `]`; `:105` `export const CLASSE_POR_ID` — `:34-104` confirmado |
| `Mindless Rage` / `Nature's Ward` | EN: `Mindless Rage` 1× (só `features[].name` de `path-of-the-berserker`), `Nature's Ward` 3×; PT: `Mindless Rage` **0×**, `Nature's Ward` 1× (corpo de `circle-of-the-land` `features[4].description`) |

## 5 · Decisões registradas e o que ficou aberto

- **REV42-09 — divergência de conduta assumida:** apliquei «Ataque da Furtividade» (não mantive «Ataque Furtivo») e gravei a decisão em `regras.fase8` (9), para que o termo não volte em outra fase e «Ataque Furtivo» siga reservado a *Sneak Attack*. Se o dono preferir «Ataque sorrateiro», é 1 string + a regra (9).
- **REV42-06a — forma da correção:** rotulei os dois números (EN → PT) em vez de simplesmente trocar pelo PT; assim a coluna continua servindo à conferência EN×PT que a evidência do PT-21 declarava.
- **REV42-03 — produção × repositório:** `README.md:3` continua dizendo «já no ar em produção», mas agora distingue o overlay do repositório (1.326, fases 1–8) da release no ar (**v14**, 31/12/2026, 432 entradas — `deploy-ib-pt.md:37`, `:120`). Não inventei deploy posterior; se houver publicação das fases 4–8, o texto passa a ser só «1.326 no ar».
- **Aberto — `regras.fase8` (1) ficou parcialmente superado pelo `5066310` (FIX-I18N-PATHS):** a regra ainda diz «paths fora da lista fechada do validador (`catalog-i18n.js:40-56`)», mas o validador **já aceita** os 9 templates novos (`OVERLAY_PROSE_DEEP_PATHS`, `app\server\src\catalog-i18n.js:69-120`, REV42-02 resolvido); o overlay real segue com 0 chars de prosa em `classes`/`backgrounds` (16 registros só `nomePt`). Precisa de um ajuste de texto da regra (1) junto com o card de conteúdo que traduzir essa prosa (16.813 chars / 122 caminhos). **Não alterei** (fora dos achados deste card).
- **Aberto — `README.md:227` («Última entrega registrada»)** ainda cita «tradução fase 3 dos equipamentos (PT-9, `0feb6fb`, 31/12/2026) e polimentos da revisão da fase 3 (FIX-PT-E)». A REV42-03 listou só `:3`, `:229` e `:261`; não mexi em `:227` para não trocar uma frase de histórico por conta própria — fica registrado (a última entrega é a fase 8, `8c2bded`, e o polimento FIX-PT-K).
- **Fora do escopo (intocado):** `revisao-fase8.md` (documento de revisão datado — não é reescrito por cards de polimento), docs das outras fases, `app\server\src`/`scripts`/`test`, `app\web`, `app\e2e`. Os 3 polimentos do PT-22 estão fechados; os 2 atritos são de outros cards (JÁ resolvidos: `706e8f7` FIX-E2E18C e `b420c80` FIX-TEXTSRD).
- **Não rodei `app\web` nem o e2e:** nada aqui muda comportamento (2 strings de prosa PT, texto de glossário/regras, manifesto, documentação). Suíte do servidor 347/347 garante o contrato do overlay/glossário.
- **Pirâmide:** `evidencia\pos-fase-b\fixpt-k\` — `00-index.md`, `01-summary\resumo-docs.md`, `02-analysis\mapa-codigo-doc.md`, `03-dossiers\validacao.md`.

## 6 · Commit

- `fix(catalog,doc): polimentos da revisao PT-22 (fase 8) e contagens 1326` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`); arquivos: `app\server\catalog\pt-BR\catalog.pt-BR.json`, `app\server\catalog\pt-BR\glossario.json`, `app\server\catalog\pt-BR\manifest.pt-BR.json`, `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md`, `README.md`, `app\docs\fase-b\traducao-srd\proposta.md`, `evidencia\pos-fase-b\fixpt-k.md`, `evidencia\pos-fase-b\fixpt-k\**`.
