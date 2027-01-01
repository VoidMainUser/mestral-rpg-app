# FIX-SEARCH · Ranking da busca após a fase 6 — «bola de fogo» → `spells/fireball` em 1º

**Card:** FIX-SEARCH (`t_5f30f5e5`) · **Data:** 2027-01-01 · **Origem:** achado do DEP-R3 (`evidencia\pos-fase-b\deploy-r3.md` §4, comment: com o overlay de `d39b50f`/929 entradas o smoke `q=bola de fogo` passa a abrir com `spells/delayed-blast-fireball` em vez de `spells/fireball`).
**Escopo:** pontuação da busca em `app\server\src\catalog.js` + 2 testes (`catalog-i18n.test.js`, `catalog.test.js`) + esta evidência. Overlay (`catalog\pt-BR\**`), snapshot SRD, `app\web\`, `ux\` e `app\e2e\` — **intocados**. Commits locais, sem push.

## 1 · Reprodução e causa (não era o que o card supunha)

`HEAD` (`c1fb48a`, 929 entradas), probe `node` sobre o catálogo real:

| consulta | total | ordem (top 5) |
|---|---:|---|
| `bola de fogo` | 18 | **`spells/delayed-blast-fireball`** (Bola de Fogo com Atraso) > `spells/fireball` (sem `nomePt`) > `magic-items/necklace-of-fireballs` > `wand-of-fireballs` > `hat-of-many-spells` |
| `bola de fogo` + `type=spells` | 2 | `delayed-blast-fireball` > `fireball` |

**Causa real:** `spells/fireball` **não tem `nomePt`** — `Fireball` está na lista de nomes canônicos que ficam em EN (`catalog\pt-BR\nomes-canonicos-EN.json`, `nomes`; `nomePtAprovado` só tem `Shield → Escudo`), então o overlay dele só traz `descricaoPt`/`campos`. Logo «bola de fogo» só alcança `fireball` pelo **alias** pt-BR → EN (`catalog-aliases.js:26` `'bola de fogo': ['fireball']`), que pontuava **6**, enquanto `spells/delayed-blast-fireball` (`nomePt: "Bola de Fogo com Atraso"`) casava por **prefixo de nome PT**, faixa **4**. O bloco de pontuação do FIX-PT-E tinha as faixas de **nome PT (3–5) sempre à frente do alias (6–8)** → nome PT mais longo contendo o termo vencia o acerto exato do alias. (Confirmado: `git show HEAD:app\server\src\catalog.js` → 40 das 929 entradas do overlay não têm `nomePt`; 7 delas são magias da lista canônica: `fireball`, `cure-wounds`, `magic-missile`, `fire-bolt`, `shield`, `hex`, `shillelagh`.)

## 2 · Correção (`app\server\src\catalog.js`)

**Uma única faixa nova** — `ALIAS_EXACT_TRANSLATED = 4` — entre o nome PT exato (3) e o nome PT de prefixo (5). O alias só ganha a faixa 4 quando **o acerto é exato** (`nameNorm === needle`) **e o registro participa da tradução** (`translated`, campo novo do índice em `:225`: `ptParts.length > 0`, i.e., o overlay tem prosa/campo PT para ele — é o caso de `spells/fireball`). Registro sem tradução nenhuma (`magic-items\*`, fora das fases entregues) continua com o alias em **7** → o nome PT (3–6) segue à frente, como o REV31-01 exige.

| faixa | acerto | antes | depois |
|---|---|---|---|
| 0–2 | nome EN direto (exato / prefixo / inclusão) | 0–2 | 0–2 (igual) |
| 3 | nome PT exato do overlay | 3 | 3 (igual) |
| 4 | **alias pt-BR → EN exato de registro traduzido** | — | **novo** |
| 5–6 | nome PT do overlay (prefixo / inclusão) | 4–5 | 5–6 |
| 7–9 | nome via alias pt-BR → EN (exato / prefixo / inclusão) | 6–8 | 7–9 |
| 10 | texto EN direto | 9 | 10 |
| 11 | texto PT do overlay | 10 | 11 |
| 12 | texto via alias | 11 | 12 |

`SCORE` nomeado (`:294-308`, comentário `:269-292` com a tabela e as duas regras: REV31-01 e FIX-SEARCH), `scoreEntry` `:310-326`, `scoreEntryWithAliases` `:328-341`, `NAME_MATCH_MAX_SCORE = SCORE.EN_NAME_INCLUDES` (2, inalterado) e `hasNameMatch` `:420` (nome EN direto segue desligando o fallback de alias — a busca EN não muda). Empates de mesma faixa continuam no `TYPE_ORDER` → `sortName` → `index` (critério antigo, aprovado nos testes do REV31-01); não entrou "nome mais curto primeiro" porque o empate da faixa já não existe no caso do card e um desempate por tamanho reordenaria o top-8 do «armadura» (aprovado no PT-11).

## 3 · Antes → depois (probe `node`, catálogo real, `limit 5`)

| consulta | total | antes | depois |
|---|---:|---|---|
| `bola de fogo` | 18 | **`spells/delayed-blast-fireball`** > `spells/fireball` > `necklace-of-fireballs` > `wand-of-fireballs` > `hat-of-many-spells` | **`spells/fireball`** > `delayed-blast-fireball` > `necklace-of-fireballs` > `wand-of-fireballs` > `hat-of-many-spells` |
| `bola de fogo` + `type=spells` | 2 | `delayed-blast-fireball` > `fireball` | **`fireball`** > `delayed-blast-fireball` |
| `Bola de Fogo` / `BOLA DE FOGO` | 18 | `delayed-blast-fireball` > `fireball` | **`fireball`** > `delayed-blast-fireball` (caixa/acento não mudam) |
| `curar ferimentos` | 13 | `spells/mass-cure-wounds` > `spells/cure-wounds` > `magic-items/dragon-orb` … | **`spells/cure-wounds`** > `mass-cure-wounds` > `dragon-orb` … (mesmo critério: `cure-wounds` sem `nomePt`, alias exato) |
| `escudo` | 41 | `equipment/shield`(Escudo) > `spells/fire-shield` > `shield-of-faith` > `shield-guardian` > `spells/shield` | **`equipment/shield`** > `spells/shield` > `fire-shield` > `shield-of-faith` > `shield-guardian` > `magic-items/shield` … (`spells/shield` é registro traduzido com alias exato → faixa 4; REV31-01 preservado: equipamento em 1º e `magic-items` fora do topo) |

**Não quebraram (idênticos ao HEAD):** «escudo» → `equipment/shield` 1º (`type=equipment` idem); «armadura» (top-8 = `mage-armor` + 7 armaduras de `equipment`, `half-plate-armor` 9º, `magic-items/armor` 10º); «caído»/«caido» → `conditions/prone` (Caído); «wish» → `spells/wish` (`nomePt: "Desejo"`); «desejo» → `spells/wish`; «meia» → `equipment/half-plate-armor` (Meia armadura); «palavra curativa» → `spells/healing-word`; «bola» → `delayed-blast-fireball`; EN «fireball» → `spells/fireball` 1º, «shield» → `spells/shield` > `magic-items/shield` > `equipment/shield`, «armor» → `magic-items/armor` 1º, «prone» → `conditions/prone`; «fogo» (top-12 com `faerie-fire` 1º, `fire-shield`, `fire-storm`, `wall-of-fire`, `delayed-blast-fireball`).

**Varredura:** as **144** consultas (todas as chaves de `PT_ALIASES` + 18 termos EN de alto uso) antes × depois: **totais idênticos nas 144**; a ordem muda em **3** — `bola de fogo`, `curar ferimentos` e `escudo` —, todas no mesmo sentido (acerto exato do alias de registro traduzido à frente do nome PT mais longo). 141 consultas com ordem bit a bit igual.

## 4 · Testes

| arquivo:linha | o que cobre |
|---|---|
| `app\server\test\catalog-i18n.test.js:356-413` (**novo `it`**, bloco do catálogo real 929) | «bola de fogo» `results[0]` = `spells/fireball` `{name:'Fireball', nomePt:null}`, `results[1]` = `delayed-blast-fireball` (`Bola de Fogo com Atraso`), `total 18`; `type=spells`: `total 2` e `fireball` 1º; `Bola de Fogo` / `BOLA DE FOGO` 1º = `fireball`; «curar ferimentos» → `cure-wounds` 1º / `mass-cure-wounds` 2º; «caido» → `conditions/prone`; «palavra curativa» → `spells/healing-word`; «escudo» 1º = `equipment/shield` e `magic-items/shield` depois de `shield-of-faith`; EN «fireball» 1º (global e `type=spells`) e «wish» → `spells/wish` `nomePt:'Desejo'` |
| `app\server\test\catalog-i18n.test.js:281-305` (REV31-01 «escudo», atualizado) | `results[0]` = `equipment/shield` intacto; `results[1]` = `spells/shield` (alias exato de registro traduzido), `results[2..3]` = `fire-shield` / `shield-of-faith`; asserts antigos de achabilidade mantidos + 1 novo (`magic-items/shield` depois de `shield-of-faith`). **Nenhum assert removido** |
| `app\server\test\catalog-i18n.test.js:331-354` (regressões, atualizado) | «bola de fogo» passa a esperar `fireball` 1º / `delayed-blast-fireball` 2º (era o inverso — era o registro do defeito); resto do teste (fogo, EN shield/armor/fireball) intocado |
| `app\server\test\catalog.test.js:128-146` (**novo `it`**, contrato HTTP) | `GET /api/catalog/search?q=bola%20de%20fogo&limit=5` (autenticado) → 200, `query: 'bola de fogo'`, `results[0]` = `spells/fireball`, `results[1]` = `spells/delayed-blast-fireball` |

O teste do `armadura` (top-8 exato + `magic-items/armor` ≥ 9º) e os do `fogo`/«bola de fogo» (alias) não precisaram mudar de expectativa — passaram sem edição.

## 5 · Validação (execução real, `app\server`, 2027-01-01 05:40–05:55 (-03:00))

| Comando | Resultado |
|---|---|
| `cd app\server && npm test` | **Test Files 35 passed (35) · Tests 325 passed (325)** (11,4 s). Baseline do HEAD = **323** (execução antes das edições: `2 failed \| 321 passed (323)`, as 2 falhas sendo exatamente as expectativas antigas do defeito em `catalog-i18n.test.js:289` e `:331`) → **+2 testes do card, 0 falha** |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 929/929 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · exit 0 |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 929 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · exit 0 |
| probe `searchCatalog` (48 consultas) + varredura (144) | tabelas dos §1 e §3 (antes = `git show HEAD:app\server\src\catalog.js` num diretório de sonda próprio; depois = working tree) |

## 6 · Intocados / limites

- `app\server\catalog\srd-5.2.1.json`, `catalog\manifest.json`, `catalog\pt-BR\**` (overlay do FIX-PT-H), `app\server\src\catalog-aliases.js`, `app\server\scripts\**` — nada alterado. Não houve mudança de dados: a correção é só de ordenação.
- `app\web\**`, `app\e2e\**`, `ux\**` — alterações de outros cards presentes no worktree (`FIX-R3`/`FIX-UX-SES2`) **não tocadas nem commitadas** aqui.
- Contrato da resposta inalterado: `{ results: [{ type, typeLabel, index, name, nomePt, summary }], total, query, type }` — só a **ordem** mudou (e `total` idêntico nas 144 consultas varridas).
- `spells/fireball` (e as outras 6 magias da lista canônica) continua **sem `nomePt`**: se um dia o `nomePtAprovado` ganhar `Fireball → Bola de Fogo` (decisão do dono, `nomes-canonicos-EN.json`), o acerto passa a ser nome PT exato (faixa 3) e o resultado do card continua o mesmo.

## 7 · Commit

- `fix(server): ranking da busca — nome exato vence nome mais longo contendo o termo (fase 6)` — local, sem push (sha em `metadata.commits` no `kanban_complete`).
