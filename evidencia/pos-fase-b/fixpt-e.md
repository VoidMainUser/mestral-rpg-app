# FIX-PT-E · Polimentos do PT-10 — desempate da busca (nome PT × alias EN), 3 strings do `equipment` e contagens 432

**Card:** FIX-PT-E (`t_28bb3741`) · **Data:** 2027-01-01 · **Origem:** `app\docs\fase-b\traducao-srd\revisao-fase3.md` (PT-10, commit `a63f29e`, **APROVADO** com 4 polimentos `REV31-01…04`).
**Escopo:** 4 polimentos — 1 de busca (`app\server\src\catalog.js`), 3 de conteúdo do overlay (`equipment/grappling-hook`, `equipment/tinderbox`, `equipment/lantern-hooded`) — + as contagens de estado dos docs (198 → 432). SRD original **somente leitura**; `app\web\` intocado; commits locais, sem push.

## 1 · REV31-01 — busca: nome PT exato vence alias EN

**Defeito (PT-10):** `searchCatalog({ q: 'escudo' })` devolvia `spells/shield`, `magic-items/shield`, **`equipment/shield`** (nessa ordem) e «armadura» só mostrava as armaduras de `equipment` a partir do 9º. Causa: `scoreEntry` dava **3** ao nome PT exato (`equipment/shield` = «Escudo») e `scoreEntryWithAliases` também dava **3** ao acerto de nome EN via alias (`escudo→shield` em `spells/shield` e `magic-items/shield`, que não têm `nomePt`); no empate, o `TYPE_ORDER` põe `spells` e `magic-items` antes de `equipment`.

**Correção (`app\server\src\catalog.js:265-304`, `:391-403`):** a pontuação passa a ter duas famílias explícitas — **NOME (0–8)** e **TEXTO (9–11)** — para que **qualquer** acerto de nome vença qualquer menção em texto e o nome PT do overlay vença o nome EN atrás de alias:

| faixa | acerto | antes | depois |
|---|---|---|---|
| 0–2 | nome EN direto (exato / prefixo / inclusão) | 0–2 | 0–2 (igual) |
| 3–5 | nome PT do overlay (exato / prefixo / inclusão) | 3–5 | 3–5 (igual) |
| 6–8 | nome via alias pt-BR → EN (exato / prefixo / inclusão) | **3–5** | **6–8** |
| 9 | texto EN direto | 6 | 9 |
| 10 | texto PT do overlay | 7 | 10 |
| 11 | texto via alias | 7 | 11 |

Por que mexer também no texto (6/7 → 9/10): é o que mantém a força do alias (o nome EN atrás do termo PT) **acima** de qualquer menção em texto — sem isso, «bola de fogo» e «fogo» perderiam `spells/fireball`/`spells/fire-shield` para prosa que cita o termo. Sem alias na disputa, o comportamento é o de antes; com alias, a única mudança é que **nome PT do overlay vem primeiro**. `hasNameMatch` (nome EN direto, `NAME_MATCH_MAX_SCORE = 2`) segue desligando o fallback de alias — a busca EN não muda. Comentário do bloco (`:265-280`) reescrito com a tabela.

**Antes → depois (probe `node`, catálogo real, `limit 12`):**

| consulta | total | antes (6 primeiros) | depois (6 primeiros) |
|---|---:|---|---|
| `escudo` | 41 | `spells/shield` > `magic-items/shield` > `equipment/shield`(Escudo) > `spells/shield-of-faith`(Escudo da Fé) > `magic-items/shield-1` > `magic-items/shield-2` | **`equipment/shield`(Escudo)** > `spells/shield-of-faith`(Escudo da Fé) > `spells/shield` > `magic-items/shield` > `magic-items/shield-1` > `magic-items/shield-2` |
| `armadura` | 100 | `magic-items/armor` > `spells/mage-armor`(Armadura Arcana) > `magic-items/armor-1` > `armor-2` > `armor-3` > `armor-of-invulnerability` (1ª armadura de `equipment` = 9ª, `hide-armor`) | **`spells/mage-armor`(Armadura Arcana)** > `equipment/hide-armor` > `leather-armor` > `padded-armor` > `plate-armor` > `splint-armor` (7 armaduras de `equipment` + `half-plate-armor` nas 8 primeiras; `magic-items/armor` cai para 9º e `armor-1..3` para depois) |
| `bola de fogo` | 18 | `spells/fireball` > `delayed-blast-fireball` > `necklace-of-fireballs` > `wand-of-fireballs` > `hat-of-many-spells` > `helm-of-brilliance` | **idêntico** (regressão coberta) |
| `shield` (EN) | 41 | `spells/shield` > `magic-items/shield` > `equipment/shield` > `shield-of-faith` > `shield-1` > `shield-2` | **idêntico** |
| `armor` (EN) | 100 | `magic-items/armor` > `armor-1` > `armor-2` > `armor-3` > `armor-of-invulnerability` > `armor-of-resistance` | **idêntico** |
| `fireball` (EN) | 18 | `spells/fireball` > `delayed-blast-fireball` > `necklace-of-fireballs` > `wand-of-fireballs` … | **idêntico** |
| `fogo` | 188 | `faerie-fire`(Fogo Feérico) > `fire-shield` > `fire-storm` > `flame-strike` > `starry-wisp`(Fogo-Fátuo) > `flame-tongue` | `faerie-fire` > `starry-wisp` > `alchemists-fire`(Fogo do alquimista) > `flaming-sphere`(Esfera de Fogo) > `bullets-firearm` > `fire-shield` > `fire-storm` > `flame-strike` — nomes PT primeiro, alias logo atrás |
| `escudo` + `type=equipment` | 4 | `equipment/shield` em 1º | `equipment/shield, amulet, emblem, reliquary` (igual) |

Varredura das **131 consultas** de `PT_ALIASES` + termos EN (`probe-search.mjs`, antes × depois): totais idênticos nas 131; ordem muda em 58, sempre no mesmo sentido (nome PT do overlay / nome via alias à frente de menção em texto). Sem alteração nas consultas só-EN (`shield`, `armor`, `fireball`, `fire`, `prone`…).

## 2 · REV31-02 / 03 / 04 — 3 strings do `equipment` (`catalog.pt-BR.json`)

| achado | `arquivo:linha` | antes | depois | resto da string |
|---|---|---|---|---|
| REV31-02 | `catalog.pt-BR.json:1399` (`equipment/grappling-hook`) | «…arremessar o Gancho de escalada em **uma grade**, uma saliência ou outro apoio…» | «…em **um corrimão**, uma saliência ou outro apoio…» | intacto (`50 pés`, `CD 13`, `Corda`) |
| REV31-03 | `:1752` (`equipment/tinderbox`) | «Uma **Caixa de pederneira** é um recipiente pequeno contendo **pederneira**, ferro de fogo e acendalha…» | «Uma **Caixa de pederneira** é um recipiente pequeno contendo **sílex**, ferro de fogo e acendalha…» | nome `Caixa de pederneira` mantido (opção «sílex» do PT-10); travessões e `1 minuto` intactos |
| REV31-04 | `:1481` (`equipment/lantern-hooded`) | «…você pode baixar o **abafador**, … ou **levantá-lo** novamente.» | «…você pode baixar a **tampa**, … ou **levantá-la** novamente.» | `30/30/5 pés`, `ação bônus`, `Óleo` intactos; o pronome foi ajustado ao gênero de «tampa» (sem ele a frase ficaria «levantá-lo» = objeto masculino inexistente) |

`glossario.json` / `nomes-canonicos-EN.json`: nenhum termo desses (`railing`, `flint`, `pederneira`, `hood`) estava no glossário — nada a mudar. `node scripts\catalog-ptbr.mjs --write` regenerou `manifest.pt-BR.json`: `entries: 432`, `bytes: 185726` (era 185730), `sha256: c34fb01140d0…` (era `7fefcf09…`), `sourceSnapshotSha256: 20cab21f…`; overlay 1.797 linhas, `git diff --numstat` = **3/3** (só as 3 linhas). Snapshot `srd-5.2.1.json` byte a byte intocado (`20cab21f98…`).

## 3 · Contagens de estado dos docs (198 → 432)

| `arquivo:linha` | antes | depois |
|---|---|---|
| `README.md:3` | «fase 1 = 15 condições; fase 2 = 183 magias nv 0–3; 198 entradas no total» | «fase 1 = 15 condições; fase 2 = 183 magias nv 0–3; fase 1b = 52 perícias/maestrias/talentos/espécies; fase 3 = 182 equipamentos; **432 entradas** no total» |
| `README.md:261` | «fase 1 (15/15) e fase 2 (183/183) … = **198 entradas** … ainda só EN: 52 registros restantes da fase 1 … e as fases 3–5» | «fase 1 (15/15), fase 2 (183/183), fase 1b (52) e fase 3 (182/182) … = **432 entradas** … (revisões PT-6, PT-8 e PT-10); ainda só EN: as fases 4–5 (monstros CR ≤ 5; itens mágicos, magias nv 4–9, monstros CR > 5, classes/traços)» |
| `app\docs\fase-b\traducao-srd\proposta.md:3` | «fase 1 … e fase 2 … = **198 entradas** … `entries:198`, sha256 `fac5ae12…` … Ainda só EN: 52 registros restantes da fase 1 … e as fases 3–5» | «fase 1 (PT-3), fase 1b (PT-7, `e65ad53`), fase 2 (PT-5), fase 3 (PT-9, `0feb6fb`) = **432 entradas** … `entries:432`, sha256 `c34fb011…` … Ainda só EN: as fases 4–5» + `fixpt-e.md` em «Evidências» |
| `README.md:227` (mesmo drift, mesma feature) | «Última entrega registrada \| tradução fase 2 (PT-5, commit `6bdf020`…)» | «tradução fase 3 dos equipamentos (PT-9, commit `0feb6fb`) e polimentos da revisão da fase 3 (FIX-PT-E)…» |
| `README.md:229` (idem) | «tradução PT-BR (fases 1 e 2)» | «tradução PT-BR (fases 1, 1b, 2 e 3 = 432 entradas)» |

Nenhuma outra ocorrência de «198»/«250» em `README.md` ou `proposta.md` (grep); `proposta.md:243` casa só o texto «linhas 143-250» de um mapa de código. `git diff --numstat` = README 4/4, proposta 1/1.

## 4 · Testes (4 novos, em `test\catalog-i18n.test.js:228-302`, bloco do catálogo real)

- `:228` «escudo» abre com o equipamento — `results[0]` = `equipment/shield` `{name:'Shield', nomePt:'Escudo'}`, `results[1]` = `spells/shield-of-faith`, `spells/shield` e `magic-items/shield` continuam acháveis e **depois** do item PT; `type=equipment` também com `equipment/shield` em 1º.
- `:246` «armadura» — as 8 primeiras posições são exatamente as do probe (`mage-armor` + 7 armaduras de `equipment`), todas com `nomePt` casando `/armadura/i`; `magic-items/armor` ≥ 9º.
- `:267` regressões — «bola de fogo» `results[0]` = `spells/fireball`; «fogo» abre em `spells/faerie-fire` e mantém `fire-shield`/`fire-storm` no top 12; EN `shield` (`spells/shield`, `magic-items/shield`, `equipment/shield`), `armor` (`magic-items/armor`) e `fireball` inalterados.
- `:285` REV31-02/03/04 — `grappling-hook` «em um corrimão… CD 13» e sem «uma grade»; `tinderbox` nome «Caixa de pederneira» + «contendo sílex, ferro de fogo e acendalha» + «1 minuto» e sem «contendo pederneira»; `lantern-hooded` «baixar a tampa… ou levantá-la novamente», sem «abafador», `30 pés` intacto.

## 5 · Validação (execução real, `app\server`, 2027-01-01 01:40–01:50 (-03:00))

| Comando | Resultado |
|---|---|
| `node scripts\i18n-lint.mjs` | `invariantes ok: 432/432 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · exit 0 |
| `node scripts\catalog-ptbr.mjs --write` | 1 warn esperado (`overlay_manifest_bytes_mismatch` antes de reescrever) → `manifest escrito: pt-BR\manifest.pt-BR.json (432 entradas, sha256 c34fb01140d0…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 432 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · exit 0 |
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 323 passed (323)** (11,2 s) — baseline do HEAD = 319 (conferido rodando a versão do HEAD de `catalog-i18n.test.js`: 32 testes; agora 36) → **+4 testes do card, 0 falha** |
| `sha256sum` | overlay `c34fb01140d0e6e4258e32bbc6dfd420f297b4e57e49676acaef5e9570f0ae29` = `manifest.pt-BR.json.sha256` (185.726 B, 432 entradas); manifesto `8b95f5fd…` (327 B); snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado) |
| probe `catalog.js` | tabela do §1 + `getCatalogEntry('equipment', …)` das 3 strings do §2 |

## 6 · Intocados / limites

- `app\server\catalog\srd-5.2.1.json`, `catalog\manifest.json`, `catalog\pt-BR\glossario.json`, `catalog\pt-BR\nomes-canonicos-EN.json`, `app\server\scripts\**`, `app\web\**`, `app\e2e\**` — nada alterado (`git diff` vazio nesses caminhos).
- O worktree compartilhado tem alterações de outros cards fora deste diff (`app\web\index.html`, `app\web\src\**`, `app\web\sw\sw-template.js`) — **não tocadas nem commitadas** aqui.
- `app\server\src\catalog-aliases.js` não mudou: a tabela de aliases (`escudo: ['shield']`, `armadura: ['armor']`) continua a mesma; a correção é só de pontuação.
- Nada de UI/web: o resultado da busca é o mesmo contrato (`{results:[{type,typeLabel,index,name,nomePt,summary}], total, query, type}`); só a ordem mudou.

## 7 · Commit

- `fix(server): polimentos da traducao fase 3 (busca escudo/armadura, 3 strings, contagens)` — local, sem push (sha em `metadata.commits` no `kanban_complete`).
