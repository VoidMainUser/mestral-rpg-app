# R-PT-23 · Verificação curta do PT-23 — prosa aninhada de `classes`/`backgrounds` (REV42-02 · 122 caminhos)

- **Card:** R-PT-23 (`t_f534666e`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase8c.md`) · **Data:** 2027-01-02.
- **Objeto:** `3e4cb966864deeb264330d24b8e045a3e65aa464` — «feat(catalog): prosa aninhada de classes e backgrounds em PT (REV42-02)» (pai `65eb132`); **13 arquivos** (`git show --numstat 3e4cb96`): `catalog.pt-BR.json` **170/16** · `glossario.json` **77/4** · `manifest.pt-BR.json` **2/2** · `test/catalog-i18n.test.js` **32/14** · `test/i18n-lint.test.js` **1/1** · `README.md` 1/1 · `proposta.md` 1/1 · evidência `pt23-prosa-classes-backgrounds.md` +94 · pirâmide (8+13+21+13+13); **0** em `app\server\src`, `app\server\scripts`, `app\web`, `app\e2e`, `srd-5.2.1.json`, `nomes-canonicos-EN.json`, `catalog\manifest.json`.
- **HEAD no início e no fim:** `d65c25ac34fdccf331c9528a2df53138559b06e3` — 1 commit depois do objeto (`d65c25a` «docs(review): verificacao do FIX-PT-K (fase 8)», só doc: `git diff --stat 3e4cb96..HEAD` = `revisao-fase8b.md` 144/0); `git status --short` vazio nos dois momentos.
- **Escopo:** leitura de `revisao-fase8.md` (REV42-02, `:29`, `:38-40`), `evidencia\pos-fase-b\fix-i18n-paths.md`, `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md` + pirâmide e do diff `3e4cb96`; execução de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test`; **script próprio (Node)** — overlay × pai (`3e4cb96^`), overlay × snapshot (enumeração dos 9 templates), paridade EN×PT, glossário (225 termos; 12 novos recontados pelo método `prosa`), manifest/sha/LF, docs; **probe** de `catalog-i18n.js` (`loadCatalogOverlay`/`resolveProsePath`), de `catalog.js` (`getCatalogEntry`) e da **API real** (Fastify `inject`, sessão de teste) em `/api/catalog/entries/classes/fighter`, `/backgrounds/sage`, `/spells/fireball` e `/conditions/prone`. Leitura editorial própria dos **122/122** pares EN×PT. Nada corrigido; `web\` do original não lido; sem `kanban_create`; sem push; sem `kanban_block`.

---

## 1 · Veredito: **AJUSTES**

**REV42-02 — CORRIGIDO. 0 bloqueadores · 0 atritos · 2 polimentos** (1 de evidência, 1 de léxico) — nenhum deles toca dado, número, path ou o texto do overlay em conteúdo; o produto do PT-23 está correto nos 5 itens do card.

| Item | Estado | Onde (HEAD `d65c25a`) |
|---|---|---|
| **REV42-02** — prosa aninhada de `classes` (12) e `backgrounds` (4) no overlay | **CORRIGIDO** | `app\server\catalog\pt-BR\catalog.pt-BR.json:6720-7135` (16 registros `nomePt`+`campos`, 122/122 caminhos, 16.813 → 18.713 chars PT); `app\server\src\catalog-i18n.js:69-79` (9 templates), `:183-200` (`validateCampos`); `manifest.pt-BR.json:5-9`; `glossario.json:23` (`regras.fase8b`) |
| **REV43-01** · Polimento · evidência (PT-23) | aberto | `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md:20` — coluna «Registros» da linha `proficiency_choices[].desc` |
| **REV43-02** · Polimento · léxico (PT-23) | aberto | `catalog.pt-BR.json:6736` (`classes/bard` `spellcasting.info[0].desc[0]`) — concordância de «recomendad*» |

O PT-23 fecha o REV42-02 exatamente na medida do FIX-I18N-PATHS: **122/122** caminhos (enumeração independente dos 9 templates sobre o snapshot = 122; overlay = 122; 0 faltando, 0 sobrando, 0 path fora da lista fechada), **16/16** registros (12 classes + 4 backgrounds), `campos` plano com índices concretos, `nomePt` preservado, as outras **1.310** entradas `deep-equal` ao pai e na mesma ordem. Paridade EN×PT: dígitos **122/122** (multiconjunto **e** sequência), `**` 0 delta, linhas 0, proibidos 0, resíduo EN só `Cure Wounds` 3× (canônico) e `Hex` 1× (sem `nomePt`). Snapshot **byte a byte intocado** (`20cab21f…`, 1.966.533 B); manifesto coerente e LF; glossário 213 → **225** termos (+12, os 213 anteriores `deep-equal`, 12/12 `ocorrenciasSnapshot` recomputadas). `i18n-lint` **1326/1326** (exit 0), validador **1326/1326** (exit 0), servidor **35/35 · 347/347**. Probe real: API 200 em `classes/fighter` (`campos` 3 PT) e `backgrounds/sage` (`campos` 1 PT), `record` em EN e sem `i18n`; paths antigos intactos (`spells/fireball`, `conditions/prone`, `monsters/aboleth`).

O que segura o APROVADO são **dois polimentos de texto**: (1) **REV43-01** — a tabela §1 da evidência do PT-23 dá «11 classes + 4 backgrounds» como registros de `proficiency_choices[].desc`; o real é **12 classes + 1 background** (`backgrounds/soldier`) = **13 registros** / 15 caminhos (a própria evidência logo abaixo lista `soldier 2`, e o `fix-i18n-paths.md:26` traz `13`; o `regras.fase8b` do glossário traz `classes 14 + background 1` caminhos); (2) **REV43-02** — 13 frases «are recommended»: as 7 de magias usam «recomendadas» (com «magias»), as 6 de truques usam 5× «recomendados» (com «truques») e 1× «recomendadas» (`classes/bard`, `:6736`); fixar a regra em `regras.fase8b` e alinhar 1 string. Nenhum muda dado, número, path ou regra.

---

## 2 · REV42-02 — CORRIGIDO (arquivo:linha e medições)

### 2.1 Os 9 templates do FIX-I18N-PATHS (`catalog-i18n.js:69-79`) — medido no HEAD, enumeração própria

| Template (forma-modelo) | Registros com o template | Caminhos | Chars EN | Chars PT |
|---|---|---:|---:|---:|
| `spellcasting.info[].desc[]` | 8 classes | 72 | 13.528 | 15.158 |
| `starting_equipment_options[].desc` | 12 classes | 12 | 1.374 | 1.518 |
| `proficiency_choices[].desc` | 12 classes + 1 background (`soldier`) = 13 | 15 | 1.153 | 1.227 |
| `equipment_options[].desc` | 4 backgrounds | 4 | 481 | 515 |
| `primary_ability.desc` | 12 classes | 12 | 147 | 136 |
| `starting_equipment_options[].from.options[].items[].choice.desc` | 1 (`monk`) | 1 | 37 | 45 |
| `starting_equipment_options[].from.options[].items[].choice.from.options[].choice.desc` | 1 (`monk`) | 2 | 37 | 47 |
| `proficiency_choices[].from.options[].choice.desc` | 1 (`monk`) | 2 | 33 | 41 |
| `multi_classing.proficiency_choices[].desc` | 1 (`bard`) | 2 | 23 | 26 |
| **Total** | **16 (12 classes + 4 backgrounds)** | **122 (117 + 5)** | **16.813** | **18.713** |

- **Cobertura:** os 122 caminhos do snapshot (enumeração independente) = os 122 `campos` do overlay; **0 faltando**, **0 sobrando** (`extra` = 0), `isOverlayProsePath` **122/122** `true`, `resolveProsePath` string **122/122**. `campos` é plano com índice concreto (`spellcasting.info[0].desc[0]`…), como o FIX-I18N-PATHS define. `validateCampos` (`catalog-i18n.js:183-200`) aceita → `catalog-ptbr --check` exit 0. `spellcasting.info[].name` e nomes de itens/proeficiências seguem EN (0 `campos` com `.name`).
- **Registros (overlay `:6720-7135`):** `classes/barbarian :6720`, `bard :6728`, `cleric :6749`, `druid :6767`, `fighter :6785`, `monk :6793`, `paladin :6807`, `ranger :6822`, `rogue :6837`, `sorcerer :6845`, `warlock :6862`, `wizard :6880`; `backgrounds/acolyte :7111`, `criminal :7117`, `sage :7123`, `soldier :7129-7135`. **16/16** com `Object.keys` = `['nomePt','campos']`; `nomePt` **16/16 idêntico** ao pai; **0** chave nova além de `campos`; **1.310** outras entradas `deep-equal` ao pai `3e4cb96^` e na mesma ordem; **0** removidas; 1.326 = 1.326.
- **Paridade EN×PT (122/122):** dígitos **122/122** no multiconjunto (`EN ⊆ PT` e igual) e na **sequência** (0 reordenação); `**` 0 delta, `*`/`|`/`#`/`–`/`—`/`−`/crase/`_` 0 delta; linhas EN 0 = PT 0; indentação/continuação 0 divergência; 0 `termo_proibido` (saving throw, spell slot, advantage, disadvantage); 0 vazio; 0 tag HTML; **18 grupos** de template normalizado (nome de classe PT/EN → `{C}`, dígito → `#`) → **0 grupo divergente**; resíduo de inglês: só `Cure Wounds` 3× (canônico) e `Hex` 1× (sem `nomePt` na fase 2); canônicos presentes: `Cure Wounds` 3× (os 10 canônicos 0× fora dele).
- **Anomalias preservadas (como declaradas):** `classes/druid :6782` «… e 9 PO; ou (a) 50 PO» (o `(a)` repetido do EN); `classes/warlock :6867` «… dois truques de Bruxo de sua.» (frase truncada do EN); `classes/warlock :6869` «A tabela do Bruxo …» (sem «Features»). **Normalizados:** `classes/monk :6798-6799` «ferramentas de artesão» (sem o mojibake `artisanâ€™s tools`; 0 mojibake novo no overlay); `classes/cleric :6759` «para o qual você tenha espaços de magia» (typo `oyu`).
- **Snapshot intocado:** `srd-5.2.1.json` sha `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` · 1.966.533 B; **não** está no `git show --name-only 3e4cb96` (0 em `src`/`scripts`/`web`/`e2e`/snapshot); `manifest.sourceSnapshotSha256` confere.
- **Manifest/LF (`manifest.pt-BR.json:5-9`):** `sha256 8c168ef01f4bee189ff99f8b6c7ce6b224a707add9961d53a96bf19009929c6d` = overlay (998.488 B, **7.408 linhas**, sha igual, 0 CR, termina em LF) · `bytes 998488` · `entries 1326` · `sourceSnapshotSha256 20cab21f…`; manifesto 328 B, 10 linhas, sha `eb10ac93…`, 0 CR, LF. Glossário: 113.296 B, 1.490 linhas, sha `98073262…`, 0 CR, LF. Pai (`3e4cb96^`): overlay `57d12e95…`, 973.192 B.
- **Glossário:** 213 → **225** termos; os 213 anteriores `deep-equal`; bloco novo `:1224-1295` (`feature` … `Pact Magic spell slots`), `ocorrenciasSnapshot` 12/12 reproduzidas pelo método `prosa` (47, 25, 23, 19, 75, 60, 4, 6, 8, 2, 2, 1); `regras.fase8b` `:23` (novo, 3.833 chars); `regras.fase8` **idêntico** ao pai; `ocorrencias.aplicaSe/:recontadoEm/:card` `:1317-1319` atualizados; demais chaves (`termosProibidosNoPt`, `siglas`, `naoTraduzir`, …) intactas.
- **Docs de estado:** `proposta.md:3` e `README.md:261` passam a dizer «traduzida no PT-23 / não sobra prosa EN» (0× «segue EN»); `proposta.md` cita a evidência nova; sha do manifesto no `proposta.md` = `8c168ef0…`.
- **Testes (diff 3e4cb96):** `catalog-i18n.test.js` **32/14** — 3 asserções de ESTADO (`:315-340` `fighter`/`acolyte`; `:1262-1282` `realBard`/`realSage`; `:1408-1429` 16 registros/122 caminhos/18.713 chars, título `:1365`); `i18n-lint.test.js` **1/1** (só título `:525`). **14 `expect(` adicionadas, 7 removidas**; `.toEqual({locale,nomePt})` → `.toMatchObject(...)` **mais** asserts novos que fixam `campos` (chaves 3 / 16 / `['equipment_options[0].desc']` e o texto de `primary_ability.desc` e `spellcasting.info[2].desc[0]`) — nenhum assert de lógica removido ou afrouxado.

---

## 3 · Achados novos

### REV43-01 · Polimento · dono: evidência (PT-23)
**O que falta:** `evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md:20` — na tabela §1 (`| Template | Registros | Caminhos | Chars EN | Chars PT |`), a linha `proficiency_choices[].desc` traz «**11 classes + 4 backgrounds**» na coluna «Registros». Medido (snapshot × overlay): o template cobre **12 classes + 1 background (`backgrounds/soldier`) = 13 registros** e **15 caminhos** (14 das classes + 1 de `soldier`); `acolyte`, `criminal` e `sage` só têm `equipment_options[].desc`. A própria evidência (`:29`) lista `soldier 2` (= `equipment_options` + `proficiency_choices`), o FIX-I18N-PATHS (`fix-i18n-paths.md:26`) traz «classes+backgrounds · **13** · 15» e o `regras.fase8b` (`glossario.json:23`) traz «`proficiency_choices[].desc` 15/1.153 (classes 14 + background 1)». Caminhos (15), chars EN (1.153) e PT (1.227) estão certos.
**Por que polimento:** rastreabilidade; nenhum número do overlay/glossário/testes muda (eles usam 13/14+1 ou só o total 16/122).
**Correção mínima:** trocar a célula por **`12 classes + 1 background`** (ou `13`), como no `fix-i18n-paths.md:26`.

### REV43-02 · Polimento · dono: conteúdo (PT-23) + glossário
**O que falta:** concordância de «recomendad*» nas 13 frases «are recommended» do recorte (7 de magias + 6 de truques): as **7 de magias** usam «recomendadas» (concordando com «magias»), consistentes (`:6740`, `:6758`, `:6776`, `:6813`, `:6828`, `:6853`, `:6871`); das **6 de truques**, 5 usam «recomendados» (concordando com «truques»: `:6754` Clérigo, `:6772` Druida, `:6850` Feiticeiro, `:6867` Bruxo, `:6885` Mago) e **1** usa «recomendadas» — `classes/bard` `spellcasting.info[0].desc[0]` (`catalog.pt-BR.json:6736`): «… dois truques … **Luzes Dançantes e Zombaria Cruel são recomendadas.**». A evidência (`pt23-prosa-classes-backgrounds.md:70`) declara «recomendadas no feminino (magias)» só para o exemplo do Bardo — a regra não está no `regras.fase8b` e as outras 5 classes de truque não a seguem.
**Por que polimento:** léxico/concordância; 1 string diverge do padrão das outras 5; números/dados intactos.
**Correção mínima:** fixar em `regras.fase8b` a regra adotada (sugestão: concordar com o substantivo regente — «truques» → «recomendados», «magias» → «recomendadas») e, no caso, trocar `:6736` «são recomendadas» → «são recomendados» (1 string). (Alternativa: concordar sempre com os nomes das magias — aí mudam `:6754` «Orientação, Chama Sagrada e Taumaturgia» [3 femininos] e `:6867` «Rajada Mística e Prestidigitação» [2 femininos] para «recomendadas», e `:6813` «Heroísmo e Castigo Flamejante» [2 masculinos] e `:6828` «Cure Wounds e Golpe Enredante» [masculino] para «recomendados».)

---

## 4 · Checklist

| Item | Estado | Evidência |
|---|---|---|
| **122/122 caminhos** | ☑ | enumeração independente dos 9 templates sobre o snapshot = 122; overlay = 122 (`campos` dos 16); 0 faltando, 0 sobrando; `isOverlayProsePath`/`resolveProsePath` 122/122; tabela §2.1 |
| **16 registros** (12+4) | ☑ | `classes/*` 12 + `backgrounds/*` 4 = todos os registros dessas categorias no snapshot; 16/16 `['nomePt','campos']` (overlay `:6720-7135`); `nomePt` 16/16 igual ao pai |
| **`campos` no formato dos 9 templates do FIX-I18N-PATHS** | ☑ | 122/122 chaves com índice concreto; templates ∈ `OVERLAY_PROSE_DEEP_PATHS` (`catalog-i18n.js:69-79`); `validateCampos` (`:183-200`); `catalog-ptbr --check` exit 0 |
| **Paridade EN×PT — dados** | ☑ | dígitos 122/122 (multiconjunto e sequência); 0 `termo_proibido`; 0 vazio/HTML; 0 `NdN` (`1d…`) neste recorte; faixas `1-5`/`1-3` preservadas; `GP` → `PO` |
| **Paridade EN×PT — negrito/markdown** | ☑ | `**` 122/122 iguais; `*`, `|`, `#`, `–`, `—`, `−`, crase, `_` 0 delta; linhas 0 = 0; 18 grupos normalizados → 0 divergente |
| **Snapshot intocado** | ☑ | sha próprio `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 B; fora do `3e4cb96`; `manifest.sourceSnapshotSha256` |
| **Manifest LF e coerente** | ☑ | 328 B · 10 linhas · sha `eb10ac93…` · `entries 1326` · `bytes 998488` · `sha256 8c168ef0…` · snapshot `20cab21f…`; overlay/manifest/glossário 0 CR e LF final |
| **Overlay só aditivo** | ☑ | 16 entradas alteradas (só `campos`; `nomePt` igual); 1.310 `deep-equal` ao pai e na mesma ordem; 0 removidas; 1.326 = `3e4cb96^` 1.326 |
| **Glossário** | ☑ | 225 termos (+12; 213 anteriores `deep-equal`); 12/12 `ocorrenciasSnapshot` recomputadas (`prosa`); `regras.fase8b :23`; `regras.fase8` idêntico; `:1317-1319` |
| **Docs de estado** | ☑ | `proposta.md:3`, `README.md:261` (PT-23; 0× «segue EN»); fora do escopo: frase de produção v14 (REV42-03 parcial, §6) |
| **Testes** | ☑ | `catalog-i18n.test.js` 32/14 (3 asserts de estado + título); `i18n-lint.test.js` 1/1 (título); 14 `expect(` +, 7 −; `npm test` **35/35 · 347/347** |
| **Probe API/`catalog-i18n.js`** | ☑ | `loadCatalogOverlay` `loaded`/1326; `getCatalogEntry('classes','fighter')` → `i18n {locale, nomePt:'Guerreiro', campos:3}`; `('backgrounds','sage')` → `{…, nomePt:'Sábio', campos:1}`; API 200 nos dois; `record` EN sem `i18n`; `spells/fireball` (descricaoPt + `higher_level` `1d6`), `conditions/prone` («Caído») e `monsters/aboleth` (11 `campos`) intactos; busca «guerreiro» → `classes/fighter` 1.º |

---

## 5 · Execuções reais (2027-01-02, deste worker)

| Comando | Resultado |
|---|---|
| `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 347 passed (347)** (11,75 s) |
| Script próprio (Node): overlay × pai | 1.326 = 1.326, mesma ordem; **16** alteradas (`classes` 12 + `backgrounds` 4), só `nomePt`+`campos`; 1.310 `deep-equal`; 0 removidas; sha `57d12e95…` → `8c168ef0…` |
| Script próprio: overlay × snapshot (9 templates) | **122** caminhos / 16.813 EN / **18.713** PT; 0 faltando / 0 sobrando; tabela §2.1; 122/122 dígitos e marcadores; 18 grupos normalizados, 0 divergente; resíduo só `Cure Wounds` 3× / `Hex` 1× |
| Script próprio: glossário/manifest/LF | 225 termos (+12; 213 `deep-equal`); 12/12 `prosa`; manifest coerente; 0 CR/LF final nos 3 arquivos; 7.408 linhas overlay · 1.490 glossário |
| Probe `node` (`catalog-i18n.js` + `catalog.js` + Fastify `inject`) | `loadCatalogOverlay`: `loaded` 1326; `getCatalogEntry` fighter/sage com `campos` PT; `/api/catalog/entries/classes/fighter` **200** (`campos` 3 PT; `record` EN sem `i18n`; `typeLabel` Classes; `summary` «Dado de vida d10»); `/api/catalog/entries/backgrounds/sage` **200** (`campos` 1 PT; «Antecedente»); `/spells/fireball` 200; `/conditions/prone` 200; `search?q=guerreiro` → `classes/fighter` 1.º |
| `git show --numstat 3e4cb96` | overlay 170/16 · glossário 77/4 · manifesto 2/2 · `catalog-i18n.test.js` 32/14 · `i18n-lint.test.js` 1/1 · `README.md` 1/1 · `proposta.md` 1/1 · evidência +94 + pirâmide (8+13+21+13+13) — 13 arquivos; 0 em `src`/`scripts`/`web`/`e2e`/snapshot |
| `git diff --stat 3e4cb96..HEAD` | só `revisao-fase8b.md` 144/0 (commit `d65c25a`, doc) — o HEAD do produto = o objeto |
| Leitura editorial própria | **122/122** pares EN×PT lidos (41.192 chars no dump): 0 erro de sentido/dado; 2 polimentos de texto (REV43-01 evidência; REV43-02 concordância); nomes de magia 29/29 = `nomePt` de `spells`; perícias = `SKILLS` |

---

## 6 · Observações (fora do objeto; não bloqueiam)

1. **`regras.fase8` (1) (`glossario.json:22`)** ainda diz «paths fora da lista fechada do validador (`catalog-i18n.js:40-56`)» — superado pelo FIX-I18N-PATHS (`5066310`) e pelo PT-23 (`3e4cb96`), que criou `regras.fase8b` (`:23`). Já registrado em R-PT-K (`revisao-fase8b.md:93`); continua. Sugestão: (1) remeter a `regras.fase8b`.
2. **`ids-fase8.md:11-22` e `:74-77`** (dossiê datado do PT-21) ainda dizem «— (só `nomePt`: sem campo de prosa)» nas 16 linhas de `classes`/`backgrounds`; depois do PT-23 os 16 têm `campos`. Já apontado em R-PT-K (`:94`); continua. Nota de remissão ao PT-23 resolveria.
3. **`blocosPt` (`app\web\src\screens\Biblioteca.jsx:426-442`) — rótulos do cartão PT:** o PT-23 põe `campos` nos 16 registros e o cartão PT passa a mostrar 122 blocos, mas 91/122 caminhos não casam com `ROTULO_CAMPO_PT` (`:404-409`) nem com a regex de 1.º nível (`:433`): os nested viram rótulo cru (`spellcasting.info[0].desc[0]`, `primary_ability.desc`, `multi_classing.proficiency_choices[0].desc`, os 5 `*.choice.desc` do monge) e os 31 de 1.º nível viram `proficiency_choices · #1`, `starting_equipment_options · #1`, `equipment_options · #1`. Já declarado fora do escopo no FIX-I18N-PATHS (`fix-i18n-paths.md:35`) e `app\web` não foi tocado pelo PT-23 — dívida de UI exposta pelo PT-23 (como o REV42-07 foi exposta pela fase 8). Sugestão: card web de rótulos por tipo.
4. **`fix-i18n-paths.md:37` (evidência anterior, fora do objeto):** cita `spellcasting.info[].name` «46 cabeçalhos, 448 chars»; medido no snapshot: **46** nomes, **888 chars** (6 nomes únicos repetidos entre as 8 classes). Não altera o PT-23 (0 de 46 está no overlay) — só a evidência anterior.
5. **`README.md:3`/`:229`/`:261`** mantêm a frase de produção «no ar a release v14 … 432 entradas» (REV42-03 parcial, veredito de R-PT-K, `revisao-fase8b.md:43-59`); o PT-23 só reescreveu a parte da prosa no `:261`. Continua fora deste objeto.
6. **`pt23-prosa-classes-backgrounds.md:70`** (amostra editorial) — nada a objetar no texto do exemplo do Bardo; o polimento REV43-02 é a regra para os 13 casos (§3).

---

## 7 · O que não verifiquei

- **Suítes `app\web` e `app\e2e`, navegador:** não rodei (o PT-23 não toca `app\web`/`app\e2e`; `git show --name-only 3e4cb96` = 0 neles). A API foi exercitada por `inject` real, com sessão de teste, não por navegador.
- **Produção (`flyctl`, smoke):** não consultei; nada no card pede deploy.
- **Re-auditoria das 1.310 entradas anteriores:** não refeita; estão `deep-equal` ao pai `3e4cb96^` (verificado); valem PT-21/PT-22 e o FIX-PT-K.
- **Recontagem manual de cada número dos dossiês do PT-23:** os totais do meu script coincidem (122/16.813/18.713; 12/4; glossário 225/+12; hashes/bytes/linhas/LF); não recontei linha a linha `amostras.md` nem o `resumo-docs.md`.
- **`catalog-ptbr.mjs --write`:** não rodei (só `--check`); o manifesto do HEAD confere com o overlay byte a byte.
- **`web\` do original:** não lido.
- **Editoração das fases 1–8 (150 campos do PT-21/PT-22):** não refeita; valem as revisões anteriores.

---

## 8 · HEAD, números e commit

- **HEAD no início:** `d65c25ac34fdccf331c9528a2df53138559b06e3`. **HEAD antes deste commit:** idem; `git status --short` vazio no início e no fim. **Objeto verificado:** `3e4cb966864deeb264330d24b8e045a3e65aa464` (pai `65eb132`); `d65c25a` (só doc) entre o objeto e o HEAD.
- **Números:** **16** registros (12 classes + 4 backgrounds) · **122/122** caminhos (9 templates; 0 falta/0 sobra) · 16.813 EN → **18.713** PT (razão 1,113) · overlay `8c168ef0…` (998.488 B, 7.408 linhas, 1.326) · glossário `98073262…` (113.296 B, 1.490 linhas, 225 termos, +12; 12/12 `prosa`) · manifesto `eb10ac93…` (328 B, 10 linhas, entries 1326) · snapshot `20cab21f…` (1.966.533 B, intacto) · pai `57d12e95…` (973.192 B) · lint **1326/1326** (exit 0) · validador **1326/1326** (exit 0) · servidor **35/35 · 347/347** · paridade EN×PT 122/122 **0 issue** (dígitos 122/122, negrito 0 delta, 18 grupos 0 divergente) · **Veredito AJUSTES: REV42-02 CORRIGIDO · 0 B · 0 A · 2 P (REV43-01, REV43-02)**.
- **Commit desta verificação:** `docs(review): verificacao do PT-23 (prosa aninhada)` — **local, sem push**, só este arquivo (`app\docs\fase-b\traducao-srd\revisao-fase8c.md`; sha em `metadata.commits`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase8.md
 -> REV42-02 :29, :38-40 · tabela :76-82 · observações :129-136
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase8b.md
 -> R-PT-K: veredito :10-21 · REV42-03 parcial :43-59 · observações :90-95
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-i18n-paths.md
 -> 9 templates :18-33 · forma do caminho :35 · fora da lista :37 · verificação :51-61
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt23-prosa-classes-backgrounds.md
 -> tabela :16-27 (linha do polimento :20) · por registro :29 · arquivos :35-44 · termos :48-56 · anomalias :58-66 · amostras :68-74 · validação :76-88 · commit :90-94
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt23-prosa-classes-backgrounds\03-dossiers\validacao.md
 -> saídas :5-9 · shas :11 · antes/depois dos testes :13
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> bloco dos 16 :6720-7135 · barbarian :6720 · bard :6728 (cantrip :6736) · cleric :6749 (:6754, :6758) · druid :6767 (:6772, :6776, :6782) · fighter :6785 · monk :6793 (:6798-6799) · paladin :6807 (:6813) · ranger :6822 (:6828) · rogue :6837 · sorcerer :6845 (:6850, :6853) · warlock :6862 (:6867, :6869, :6871) · wizard :6880 (:6885) · backgrounds :7111-7135 (sage :7123, soldier :7129)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> regras.fase8 :22 · regras.fase8b :23 · termos novos :1224-1295 · ocorrencias :1317-1319
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5 sha 8c168ef0… · :6 bytes 998488 · :7 entries 1326 · :9 snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-i18n.js
 -> OVERLAY_PROSE_DEEP_PATHS :69-79 · resolveProsePath :96-112 · isOverlayProsePath :116-121 · validateCampos :183-200
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> getCatalogEntry :463-475
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\catalog.route.js
 -> /api/catalog/entries/:type/:index :75-101
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> PT-21 atualizado :315-340 · REAL_BARD/REAL_SAGE :1262-1282 · título :1365 · 16/122/18713 :1408-1429
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> título :525
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> ROTULO_CAMPO_PT :404-409 · ROTULO_BLOCO_PT :410-420 · blocosPt :426-442
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md
 -> :3 e :229 produção v14 (REV42-03 parcial) · :261 PT-23
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> :3 status 02/01/2027 (PT-23)
```
