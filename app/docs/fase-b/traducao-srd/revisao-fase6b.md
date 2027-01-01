# PT-16b · Re-review curto do FIX-PT-H — confirmar `REV38-01…07` (fase 6 da tradução PT-BR, `spells` nv 4–9)

- **Card:** PT-16b (`t_249e0bc8`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase6b.md`) · **Data:** 2027-01-01.
- **HEAD revisado (objeto):** `c1fb48acb7b261c1f7768c21b108a71414318f06` — «fix(catalog): ajustes da revisao PT-16 (fase 6 magias 4-9)» (**FIX-PT-H**, pai `e3ab81f` «docs(ops): deploy R3 (v16)…»). Por baixo: `8445a1a` (revisão PT-16) e `d4ce920` (PT-15). Era o HEAD no início da conferência. Durante a revisão a main andou **2 commits de outro card** — `fe0bdb4` e `75b9e77` (`docs(ux): … FIX-UX-SES2`; só `evidencia\pos-fase-b\fixux-ses.md` e `ux\**`; `git diff c1fb48a..75b9e77 -- app/server/catalog app/server/src app/server/test` = **vazio**) — e este commit senta sobre `75b9e77`. **Worktree compartilhado:** a partir de ~05:43 outro card (FIX-SEARCH) deixou modificações **não commitadas** em `app\server\src\catalog.js`, `app\server\test\{catalog-i18n.test.js, catalog.test.js}`, `app\web\src\**` e `ux\**` (24 caminhos) — não tocadas por mim; o overlay, o glossário, o manifesto e `evidencia\**` seguem limpos no status. Toda a conferência de conteúdo foi feita sobre o **blob do commit** (`git show c1fb48a:<path>`) e sobre o `sha256sum` do disco do overlay (intocado).
- **Escopo:** verificação curta dos 7 achados `REV38-xx` de `revisao-fase6.md` (PT-16: 0 B · 1 A · 6 P) contra o commit `c1fb48a`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** leitura de `revisao-fase6.md`, `evidencia\pos-fase-b\fixpt-h.md`, `pt15-fase6.md` e da pirâmide (`pt15-fase6\**`, `fixpt-h\**`); `git show c1fb48a` (diff completo de overlay/glossário/manifesto/evidência) e `git show --numstat`; parse próprio do diff (Python) — comparação JSON completa `c1fb48a^` × `c1fb48a` e `8445a1a` × `c1fb48a` (entradas, ordem, chaves, campos, `nomePt`); localização das linhas no HEAD; paridade EN×PT dos 6 campos alterados (dados, números, `**`, `\n`, `|`, `•`, espaço inicial, `—`); agrupamento por frase EN exata nos **200 campos** para detectar template divergente; recontagem própria dos números da evidência (chars, palavras, razão por campo, `—`, `1/2`, `10+`, `5+`, `20+`, contagens de termos do §4 com `\b` e caixa insensível); `sha256sum` próprio (disco e blob); leitura das linhas editadas da evidência; execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check` e `cd app\server && npm test`.

---

## 1 · Veredito: **APROVADO**

**6/6 `REV38` de escopo CORRIGIDOS (`REV38-02…07`) · `REV38-01` fora de escopo (código/e2e) · 0 AINDA ABERTO · 1 observação de baixa prioridade (2 contagens do §4).**

O diff `c1fb48a` faz o que a evidência declara: `git show --numstat` = `catalog.pt-BR.json` **6/6** · `glossario.json` **1/1** (`regras.fase6` (12)) · `manifest.pt-BR.json` **2/2** · `pt15-fase6.md` 10/10 · `amostras-e-anomalias.md` 7/5 · `validacao.md` 3/1 · `resumo-docs.md` 1/1 · `00-index.md` 1/1 · `fixpt-h.md` 126/0 · `fixpt-h\{00-index, 01-summary/resumo-docs, 02-analysis/mapa-codigo-doc, 03-dossiers/validacao}` 76/0. **Zero** alteração em `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e`, `nomes-canonicos-EN.json` ou `srd-5.2.1.json`. Meu parse confirma **6 entradas / 6 campos** alterados no overlay (nada mais: as 923 outras entradas são `deep-equal` a `8445a1a`, mesma ordem e mesmas chaves), **paridade 6/6** nos campos alterados e as linhas citadas batem com o HEAD. As 4 pontas de evidência do REV38-05…07 estão no HEAD e os números se reproduzem — exceto 2 das 24 contagens do §4 (Observação 1). Lint **929/929**, validador **929/929**, servidor **35/35 · 323/323**.

---

## 2 · Por achado (`REV38-01…07`)

### 2.1 · REV38-01 · e2e spec `18` fixa `spells/wish` «sem tradução» — **FORA DE ESCOPO (código/e2e)**
`app\e2e\tests\18-pt2-traducao.spec.mjs` não está no diff (`--numstat` de `c1fb48a`: 0 em `app/e2e`). No HEAD o teste segue: `:85-87` comentário «`spells/wish` não tem `i18n`…», `:88` título do teste, `:95-96` localizador `.ms-lista__titulo` com `hasText: /^Wish$/` — e o produto segue correto: `catalog.pt-BR.json:5609-5611` (`spells/wish` com `nomePt` «Desejo» + `descricaoPt`). O vermelho do PT-16 (12 passed · 2 failed, desktop e mobile, `:96`) **persiste** até o card de e2e; não é regressão do FIX-PT-H. **Não rodei** a spec nesta rodada (ver §6).

### 2.2 · REV38-02 · `reincarnate` linha 7 da tabela — **CORRIGIDO**
`catalog.pt-BR.json:5193` `spells/reincarnate` `descricaoPt`: `| 7 | Halfling |` → **`| 7 | Pequenino |`** (nenhum «Halfling» restante no campo; 741 → 742 chars). Igual ao `nomePt` de `species/halfling` (`:1157`, «Pequenino») e às outras 8 linhas (Draconato, Anão, Elfo, Gnomo, Golias, Humano, Orc, Tiefling); `1d10` e `|` idênticos (paridade ok).

### 2.3 · REV38-03 · templates PT divergentes para EN idêntico — **CORRIGIDO**
- **Trio Dominate** (`dominate-beast :4936` base; `dominate-person :5110`; `dominate-monster :5509`): as **frases 1–7 das três são idênticas** (vantagem no teste de resistência; vínculo; «dar ordens ao alvo (sem exigir ação), como "Ataque aquela criatura", "Vá até ali" ou "Pegue aquele objeto"»; «faz o melhor que pode para obedecer»; «Se cumprir uma ordem…»; «use uma reação… usar a sua própria reação»). Só a frase 0 difere, pelo sujeito (`One Beast`/`One Humanoid`/`One creature`). `git diff` confirma `dominate-person` já tinha a frase da vantagem (0 troca) e recebeu 4 trocas; `dominate-monster` recebeu 5.
- **Frase do lago**: `hallucinatory-terrain :4977` × `mirage-arcane :5438` agora idênticas — «Um lago pode parecer um prado coberto de grama, um precipício pode parecer uma encosta suave, ou um barranco cheio de pedras pode parecer uma estrada larga e lisa.»
- **Meu teste (frases EN exatas nos 200 campos, `(?<=[.!?])\s+`):** 63 grupos de frase EN repetida entre campos; **2 divergem e nenhum é template** — `Actions\nMultiattack.` de `giant-insect` × `summon-dragon` (dois blocos de estatísticas distintos, fragmento de split) e «Em um sucesso, ele/ela sofre apenas metade desse dano.» (`harm` × `sunbeam`/`sunburst`, gênero do antecedente). Os 5 grupos do trio e a frase do lago: 0 divergência. Decisão registrada em `glossario.json:19` (`regras.fase6` (12)(a)).

### 2.4 · REV38-04 · nomes de monstro no corpo — **CORRIGIDO**
- `catalog.pt-BR.json:5267` `spells/create-undead` `campos.higher_level`: «dois **Ghasts ou Wights**» e «três **Ghasts ou Wights**» (2 ocorrências; 0 «Carniçais Abjetos» e 0 «Espectros»; 0 no overlay inteiro). Confere com o catálogo: `monsters/ghast :2349` e `monsters/wight :3750` **sem `nomePt`** (só `campos`), e «Espectro» é o `nomePt` de `monsters/specter :3331`.
- `catalog.pt-BR.json:5058` `spells/awaken` `descricaoPt`: «**Arbusto desperto** ou **Árvore desperta**» = `monsters/awakened-shrub :1863` / `monsters/awakened-tree :1869` (caixa alinhada; 0 «Arbusto Desperto»/«Árvore Desperta» no overlay).
- Regra em `regras.fase6` (12)(b)(c) (`glossario.json:19`).

### 2.5 · REV38-05 · 4 imprecisões da evidência — **CORRIGIDO**
| Ponto | HEAD | Recontagem própria |
|---|---|---|
| `pt15-fase6.md:12`, `resumo-docs.md:3` | 148.555 (valor do PT-15) + nota «depois do FIX-PT-H … **148.521** = 140.258 + 8.263» | PT **148.521** = desc **140.258** + hl **8.263** ✓ · EN **139.242** = 131.791 + 7.451 ✓ · palavras **26.548** × 25.104 ✓ |
| `pt15-fase6.md:45`, `validacao.md:32` | «média 1,077 nos **200 campos** (mín. 0,934 `arcane-hand` `higher_level`; máx. 1,342 `banishment`/`charm-monster`/`freedom-of-movement`/`hold-monster` `higher_level`); nas **156 `descricaoPt`**: 0,967 (`prismatic-spray`) a 1,227 (`blight`)» | razão média por campo **1,0771** ✓ · mín. **0,9338** `arcane-hand` hl ✓ · máx. **1,3425** nos 4 `higher_level` ✓ · descrições **0,9671** `prismatic-spray` – **1,2266** `blight` ✓ |
| `pt15-fase6.md:60` | «`regras.fase6` com as decisões (1)–(11) (o FIX-PT-H acrescentou a (12))» | `regras.fase6` tem itens (1)…(12) — o «(13)» que aparece é «Termos novos (13)» dentro do (11) ✓ |
| `pt15-fase6.md:88` | «registrado em `regras.fase6` **(12)(e)** (FIX-PT-H; antes citado aqui como (4)/(10), onde não estava)» | `glossario.json:19` (12)(e) «`Feywild`/`Shadowfell` ficam em EN…» ✓ · 0 ocorrências da frase antiga nos 4 arquivos de evidência |

### 2.6 · REV38-06 · células do dossiê — **CORRIGIDO**
`evidencia\pos-fase-b\pt15-fase6\03-dossiers\amostras-e-anomalias.md` (linhas no HEAD):
| Ponto | HEAD | Recontagem própria |
|---|---|---|
| `:34` | «> **CR None** (XP 0; PB equals your Proficiency Bonus)» | texto literal do snapshot ✓ |
| `:87` | «`teleport` mantém **8 = 8**; o total PT de **27** nos 200 campos = 8 do `teleport` + **19 novos** em 10 campos … a citação é de `teleportation-circle`» | `—` EN **8** / PT **27** ✓; 11 campos com `—` no PT (teleport 8=8 + 10 campos novos: 9 com 0→2 e 1 com 0→1 = 19) ✓ |
| `:88` | «**10 campos**: `contingency`, `fabricate`, `locate-creature`, `mass-suggestion`, `prismatic-wall`, `resilient-sphere` (0 → 2 cada) + `astral-projection`, `mind-blank`, `raise-dead` (0 → 2) e `teleportation-circle` (0 → 1)» | lista medida, exatamente igual (10 campos: 9×0→2 + 1×0→1) ✓ |
| `:89` | «`1/2` **2 = 2** em `forcecage`; `10+` **1 = 1** em `commune-with-nature` (`5+`/`20+` não ocorrem; `giant-insect` e `blade-barrier` não têm nenhum dos três)» | `1/2` 2=2 (`forcecage`) ✓ · `10+` 1=1 (`commune-with-nature`) ✓ · `5+` 0=0 · `20+` 0=0 ✓ |
| `pt15-fase6.md:37`, `:38`, `:49` | `—` (teleport 8=8; 27 = 8+19 em 10 campos); `1/2` 2× `forcecage`, `10+` 1× `commune-with-nature`, `5+`/`20+` não ocorrem; «em **10 campos**» | confere ✓ |
| `pt15-fase6.md:87`, `amostras-e-anomalias.md:139` | `create-undead` «Carniçal», «Ghasts», «Wights», «Múmias»; `reincarnate` com as **9** espécies (inclui Elfo e Humano) | confere ✓ |
A dúvida de rascunho «? não:» foi apagada (0 ocorrência nos 4 arquivos de evidência; 0 «148.548»).

### 2.7 · REV38-07 · contagens do §4 com método misto — **CORRIGIDO (com ressalva: Observação 1)**
`pt15-fase6.md:46` declara o método («limite de palavra `\b`, caixa insensível; no PT aceita o plural do substantivo, `espaços de magia`/`Cubos`; números pós-FIX-PT-H»), reemite as **24** contagens e explica a tabela antiga (`advantage` 18 incluía `disadvantage`; `Sphere` 25 era caixa-sensível; `saving throw` 108 incluía plural) e a passagem de `saving throw` PT 137 → 138 pelo alinhamento do `dominate-monster`. Recontei as 24 por método próprio (`\b`, `re.I`, PT com plural): **22/24 batem exatamente** — advantage 9→9 · disadvantage 9→9 · spell slot 51→52 (51+1 «espaços») · Hit Points 51→58 · Temporary Hit Points 9→9 · Hit Point maximum 6→7 · Bright Light 6→6 · Dim Light 4→4 · Emanation 11→11 · Cylinder 13→13 · Sphere 32→32 · Cube 14→17 (14+3 «Cubos») · Difficult Terrain 10→11 · GM 25→25 · Bonus Action 10→10 · Concentration 7→7 · Long Rest 8→8 · spell save DC 12→12 · spellcasting ability 9→9 («atributo de conjuração») · Challenge Rating 9→9 · Darkvision 4→4 · Truesight 3→3 · Blindsight 2→2 — e `saving throw` EN 105 ✓ (singular; `saving throws` 3 à parte). **2 não batem** sob a regra declarada: ver Observação 1. O núcleo do REV38-07 (método fixado, contagens antigas erradas corrigidas) está atendido; nada no overlay depende disso.

---

## 3 · Integridade do diff `c1fb48a` e sha/bytes (LF)

| Item | Medição própria (HEAD `c1fb48a`, blob = disco) |
|---|---|
| `catalog.pt-BR.json` | **668.126 B** · sha256 `30c74bddc79e087b30161c90324aa615303509d952c481ef3e3dbee4daa09896` · 5.614 linhas · **0 CRLF** · 929 entradas · `git diff --numstat` **6/6** · **6 entradas / 6 campos** alterados: `spells/awaken` `:5058` (`descricaoPt`), `spells/dominate-person` `:5110`, `spells/reincarnate` `:5193`, `spells/create-undead` `:5267` (`campos.higher_level`), `spells/mirage-arcane` `:5438`, `spells/dominate-monster` `:5509` — chaves e ordem iguais às de `8445a1a`; 923 entradas `deep-equal` |
| `manifest.pt-BR.json` | 327 B · sha256 `35ccfaf68cb23f19589a742d3e9c79a9e7a8b7f122e8665b6f6742baad5e2992` · `sha256: 30c74bdd…` = sha do overlay · `bytes: 668126` = tamanho do overlay · `entries: 929` · `sourceSnapshotSha256: 20cab21f…` · numstat 2/2 |
| `glossario.json` | **60.526 B** · sha256 `09e32e0e936370e3cebc3f122c1a4c5bd8b652347d6973d768a7f7ef995c632c` · 1.042 linhas · 0 CRLF · **151 termos** (0 mudança em `termos`) · numstat **1/1** (só `regras.fase6`, linha 19, item (12) com (a)…(e)) |
| `srd-5.2.1.json` | 1.966.533 B · `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` · intocado (fora do diff) |
| `nomes-canonicos-EN.json` | `da887e489a7c1de089eb85672aa052a612a6532ca61003ef420436cb5cb97e45` · intocado |
| Paridade dos 6 campos (7 strings: inclui `create-undead` `descricaoPt` no mesmo objeto) | dados `\d+d\d+` iguais ✓ · números iguais ✓ · `**` 0=0 ✓ · `\n` iguais ✓ · `|` iguais ✓ · `•` 0=0 ✓ · espaço inicial igual ✓ · `—` 0=0 ✓ |
| `git show --numstat c1fb48a` | só `app/server/catalog/pt-BR/{catalog.pt-BR.json, glossario.json, manifest.pt-BR.json}` + `evidencia/pos-fase-b/**`; nada em `src`, `scripts`, `test`, `app\web`, `app\e2e` |

---

## 4 · Números executados (reais, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\i18n-lint.mjs` | `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (10,40 s) — igual ao baseline do PT-15; rodado às 05:39:57, quando a árvore ainda estava limpa (`git status` vazio às ~05:38; o WIP do FIX-SEARCH aparece só depois) |

---

## 5 · Observações (baixa prioridade; não bloqueiam)

1. **Duas das 24 contagens do §4 não seguem a própria frase do método (`pt15-fase6.md:46`):** «no PT aceita o plural do substantivo» está aplicado a `espaço(s) de magia` (52 = 51 + 1 «espaços») e `Cubo(s)` (17 = 14 + 3 «Cubos»), mas **não** a:
   - `saving throw` 105 → «teste de resistência» **138** (só singular; há +3 «testes de resistência» — `contagion`, `irresistible-dance`, `holy-aura`, os mesmos 3 `saving throws` do EN → **141** sob a regra declarada);
   - `Bonus Action` 10 → «ação bônus» **10** (só singular; há +2 «ações bônus» em `confusion` → **12**).
   E, na mesma linha, «`Cube` 14 → «Cubo(s)» 17» compara o EN **singular** (14) com o PT com plural (17), quando o EN com plural também é 17 (`Cubes` 3 em `fabricate`, `fire-storm`, `magnificent-mansion`). Nada disso toca o overlay (0 assert depende); sugestão para o próximo ajuste de evidência: corrigir os 3 números ou trocar a frase para «no PT aceita o plural só onde o substantivo PT é plural (`espaços de magia`, `Cubos`)».
2. **`fixpt-h.md` §2.5 cita `amostras-e-anomalias.md:137` com a numeração de antes do fix** (a lista das 9 espécies de `reincarnate` está hoje em `:139`; `:137` é o título 4.3). A tabela é «antes → depois», sem erro de conteúdo.
3. **Worktree compartilhado:** outros cards trabalham no mesmo diretório; durante esta revisão apareceu WIP não commitado do FIX-SEARCH (`app\server\src\catalog.js`, `test\catalog-i18n.test.js`, `test\catalog.test.js`, `app\web\**`, `ux\**`) — não toquei e não entra no meu commit.
4. **«14 trocas de string»** confere pela soma declarada: 10 no trio Dominate + frase do lago (9 + 1) · 2 em `create-undead` (`Ghasts`, `Wights`) · 1 em `awaken` · 1 em `reincarnate` = 14.

---

## 6 · O que não verifiquei

- **`app\web` e `app\e2e`:** não rodei (o diff `c1fb48a` não toca código nem testes; mudança só de prosa PT no overlay e de documentação). O vermelho do `tests/18-pt2-traducao.spec.mjs` (REV38-01) é herdado do PT-16 e persiste, porque a spec está inalterada e `spells/wish` segue com `i18n`.
- **UI/navegador:** não abri a ficha de magia; nenhum texto de UI mudou (só prosa do overlay).
- **Amostra editorial de 104 campos e os 13 termos novos do glossário:** não reconferidos (herdados do PT-16; esta é uma verificação curta e focada nos 7 ajustes).
- **Demais números do PT-15 não tocados pelo FIX:** não reconferidos (só os citados na evidência do FIX e nas 4 pontas do REV38-05…07).
- **`web\` do original:** não lido.

---

## 7 · HEAD e commit

- **HEAD no início:** `c1fb48acb7b261c1f7768c21b108a71414318f06` (FIX-PT-H). **HEAD antes deste commit:** `75b9e7796b43b7d193d34772d05b159ec7ede55b` — a main andou **2 commits de outro card** durante a revisão (`fe0bdb4`, `75b9e77`, docs de UX/FIX-UX-SES2), que tocam só `evidencia\pos-fase-b\fixux-ses.md` e `ux\**`; `git diff c1fb48a..75b9e77 -- app/server/catalog app/server/src app/server/test` = **vazio**, então as medições do FIX-PT-H valem no HEAD.
- **Commits desta revisão:** `docs(review): re-review do FIX-PT-H (fase 6)` — **local, sem push**, só este arquivo (`app\docs\fase-b\traducao-srd\revisao-fase6b.md`): `b2147a0` (texto) + o commit de nota de HEAD (sha em `metadata.commits`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase6.md
 -> PT-16: REV38-01…07 (:22-74), veredito e números (:10-16, :107-115); achados conferidos nesta verificação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-h.md
 -> evidência do FIX-PT-H: placar REV38→estado (:7-19), antes→depois (:21-90), glossário (:91-97), validação (:99-113), observações (:115-122)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> 6 campos alterados: :5058 awaken, :5110 dominate-person, :5193 reincarnate, :5267 create-undead hl, :5438 mirage-arcane, :5509 dominate-monster; bases: :4936 dominate-beast, :4977 hallucinatory-terrain; referências: :1157 species/halfling, :1863/:1869 awakened-shrub/tree, :2349 ghast, :3331 specter, :3750 wight, :5609-5611 wish
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :19 regras.fase6 (1)–(12), item (12) (a)…(e); 1.042 linhas, 151 termos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-6 sha 30c74bdd… / 668126 bytes; entries 929; snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6.md
 -> :12 148.555/148.521; :37-38 `—`/`1/2`/`10+`; :45 razão; :46 contagens do §4; :49 10 campos; :60 (1)–(11)+(12); :87-88 nomes de opção e Feywild/Shadowfell
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\amostras-e-anomalias.md
 -> :34 «CR None»; :87-89 `—`/hífen-aposto/`1/2`/`10+`; :139 opções (9 espécies)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt15-fase6\03-dossiers\validacao.md
 -> :32 razão PT/EN (REV38-05)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :85-115 «item sem tradução (Wish)» — REV38-01, inalterado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> EN de referência (1.966.533 B, sha 20cab21f…, intocado)
```
