# R-TEXTSRD · Verificação curta do FIX-TEXTSRD — `textoSrd` (EN) das 5 categorias (REV42-07)

- **Card:** R-TEXTSRD (`t_7f30b97a`; DESTINO `app\docs\fase-b\revisao-textsrd.md`) · **Data:** 2027-01-02 (America/Sao_Paulo).
- **HEAD revisado (objeto):** `77ffaa06b08f9c53b42164adba0a12494c2c84ee` — «fix(catalog,doc): polimentos da revisao PT-22 (fase 8) e contagens 1326». O diff sob verificação é `b420c80c8232b7f5a82cc6305e2fe0dc37e4bdea` («fix(web): textoSrd das categorias novas…», pai `706e8f7`); `git diff --stat b420c80..HEAD -- app/web` = **vazio** (os 2 commits seguintes não tocaram `app\web`). HEAD igual no início e no fim da conferência; `git status --short` vazio.
- **Escopo:** verificação curta do FIX-TEXTSRD (REV42-07 de `revisao-fase8.md`): evidência `evidencia\pos-fase-b\fix-textsrd.md`, diff `b420c80`, `cd app\web && npm test`, probe com a função `textoSrd` **real** (importada do `Biblioteca.jsx` do HEAD) no snapshot real + varredura das 1.326 entradas. Nada corrigido; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** `git show b420c80` + `--numstat`; leitura de `app\web\src\screens\Biblioteca.jsx:76-360` e `:612`, de `app\web\test\fix-textsrd.test.jsx` (507 linhas, 24 `it`) e da evidência; suíte web inteira; **2 probes temporários** (arquivos de teste descartáveis, apagados antes do commit) chamando a função real: (a) 6 itens pedidos + 1 de cada categoria fora das 5 + `species`; (b) varredura das **1.326** entradas (14 categorias) contando JSON cru / `AC —` / vazios.

---

## 1 · Veredito: **APROVADO**

**0 achados · 0 abertos · 0 bloqueadores · 2 observações fora do escopo (dívida pré-existente em `equipment`; §6).**

**REV42-07 — CORRIGIDO.** Os 4 defeitos nomeados no achado (`revisao-fase8.md:59-64`) estão fechados e medidos com a função real no HEAD:
- `subclasses/champion` saiu de **308c** (só `description`) para **1.613c / 15 linhas** — `Champion — Fighter`, `summary` («Pursue Physical Excellence in Combat»), `description` e **6/6** features (`- Nome (Level N). descrição`, todas as `description` presentes) → cobre os **82/82** campos de prosa das 12 subclasses (12 `description` + 12 `summary` + 58 `features`);
- `subspecies/draconic-ancestor-black` saiu de **106c** no ramo monstro (`AC — · HP — · Speed —`) para **120c / 5 linhas** no ramo próprio, `Traits` em lista (`- Breath Weapon: Acid (Level 1)` / `- Damage Resistance: Acid (Level 1)`), **sem** `AC —`/`· HP`/`· Speed`;
- `classes/fighter` saiu de **10.382c** de JSON cru para **514c / 10 linhas** legíveis; `backgrounds/sage` de **3.179c** para **278c / 9 linhas**;
- `traits` (68/68) intactos (`textoSrd === description`), `monsters/aboleth` 2.757c idêntico.

O diff `b420c80` é **233/2** em `app\web\src\screens\Biblioteca.jsx` · **507/0** `app\web\test\fix-textsrd.test.jsx` (novo) · **66/0** `evidencia\pos-fase-b\fix-textsrd.md`; **0** em `app\server`, `app\e2e`, `ux`, snapshots/overlay. Suíte web: **33/33 arquivos · 415/415 testes** (15,32 s). A evidência confere em todos os números que reconferi (chars, linhas, `:linha` do código, 24 testes).

---

## 2 · O que mudou no código (conferência linha a linha, HEAD `77ffaa06`)

| `arquivo:linha` | Mudança | Conferência |
|---|---|---|
| `Biblioteca.jsx:76-84` | comentário FIX-TEXTSRD/REV42-07 | descreve o defeito e a correção; confere |
| `:85` `nomeRef` · `:93` `textoLegivel` | helpers `{name}`/`{desc}`/string/array → texto | `nomeRef` junta arrays com `', '`; `textoLegivel` aceita número/booleano; nunca `JSON.stringify` |
| `:107` `blocoLinhas` · `:115` `linhaTrait` · `:126` `linhasEquip` | bloco `\nTítulo\n- item`; traço com `(Level n)`; equipamento por `equipment_options`/`starting_equipment_options`/`starting_equipment[{quantity,equipment}]`/`equipment[]` | `linhasEquip` só cai em `starting_equipment` se as opções não renderem; não emite `from`/`options_array` |
| `:147` `textoSubclasse` | `Name — Class`, `summary`, `description`, `Features` (`- Nome (Level N). desc`) | bate com o probe (`champion`, `path-of-the-berserker`, `life-domain`) |
| `:167` `textoSubespecie` | `Name — Species · DamageType`, `Traits` em lista, **sem AC/HP/Speed** | saída exata do `draconic-ancestor-black` idêntica à do teste (`:141`) e à evidência |
| `:181` `textoEspecie` | ramo extra: `Name — Type, Size`, `Speed`, `Size:` (se `size_options.desc`), `Traits`, `Subspecies` | `species/dragonborn` 391c, `semTipoIgual true`; 9/9 |
| `:199` `textoClasse` | `Name — dN Hit Die · Primary Ability: …`, `description` se houver, `Proficiencies:` (sem os `Saving Throw:` duplicados), `Saving Throws:`, `Proficiency Choices`, `Starting Equipment`, `Spellcasting (ABILITY)` | `fighter` 514c/10 linhas; `wizard` com `Spellcasting (INT)`; `barbarian` sem `description` não gera linha vazia |
| `:241` `textoAntecedente` | `Name`, `description` se houver, `Ability Scores:`, `Feat:`, `Skill Proficiencies:`/`Tool Proficiency:` (2024 e 2014), `Proficiency Choices`, `Equipment` | `sage` 278c/9 linhas; `soldier`/`acolyte` cobertos por teste |
| `:290` `tipoDoRegistro` | detecção por forma, antes do ramo monstro | **varredura 1.326/1.326:** `textoSrd(r)` (sem tipo) `===` `textoSrd(r, tipo)` em **todas** as 14 categorias — 0 desvio, 0 falso-positivo em spells/magic-items/equipment/monsters… |
| `:299-306` `textoSrd(record, tipo)` | 6 ramos novos antes do ramo monstro | `:301` `tipo \|\| tipoDoRegistro(record)`; `:302-306` despacho |
| `:307-342` ramo monstro · `:343-360` fallback | **intocados** (diff só acrescenta antes deles) | `monsters/aboleth` 2.757c idêntico ao antes; fallback `JSON.stringify` `:358` inalterado |
| `:612` chamador | `textoSrd(entry.record, entry.type)` | único chamador da função (grep: 1 ocorrência de uso); `entry.type` vem da rota de entries |

**Testes (diff):** arquivo novo com **24 `it`** — 3 subclasses, 3 subspecies/species, 3 classes, 2 backgrounds, 3 regressões (traits/monsters/spells), 6 de contrato 100% do snapshot (12/12 subclasses, 24/24 subspecies, 9/9 species, 12/12 classes, 4/4 backgrounds, 68/68 traits), 4 de UI `RegistroCatalogo`. 0 `expect` removido (arquivo novo). Dados reais de `srd-5.2.1.json` + `catalog.pt-BR.json` (sem mock de dados; só `fetch`/contexto).

---

## 3 · REV42-07 — os 4 itens, medidos com a função real (HEAD `77ffaa06`, snapshot real)

| Item (card) | Antes (`revisao-fase8.md:59-61`, HEAD `706e8f7`) | Medido agora (`probe` próprio) | | |
|---|---|---|---|---|
| `subclasses/champion` | 308c, só `description` | **1.613c / 15 linhas** — `Champion — Fighter` › `Pursue Physical Excellence in Combat` › desc › `Features` com **6/6** features + descrições | ✓ |
| `subspecies/draconic-ancestor-black` | 106c, ramo monstro `AC — · HP — · Speed —` | **120c / 5 linhas**, saída exata: `Draconic Ancestor: Black — Dragonborn · Acid\n\nTraits\n- Breath Weapon: Acid (Level 1)\n- Damage Resistance: Acid (Level 1)`; 0 `AC —`/`· HP`/`· Speed` | ✓ |
| `classes/fighter` | 10.382c / 366 linhas de JSON | **514c / 10 linhas** — `Fighter — d10 Hit Die · Primary Ability: Strength or Dexterity`, `Proficiencies: …`, `Saving Throws: STR, CON`, `Proficiency Choices`, `Starting Equipment`; 0 JSON/`options_array` | ✓ |
| `backgrounds/sage` | 3.179c / 118 linhas de JSON | **278c / 9 linhas** — `Sage`, `Ability Scores: CON, INT, WIS`, `Feat: Magic Initiate (Wizard)`, `Skill Proficiencies: Arcana, History`, `Tool Proficiency: Calligrapher's Supplies`, `Equipment`; 0 JSON | ✓ |
| `traits/stonecunning` (card) | — | **342c**, `=== description` (idêntico) | ✓ |
| `traits/brave` (evidência) | 86c | **86c**, `=== description` | ✓ |
| `monsters/aboleth` (regressão) | 2.757c | **2.757c**, `semTipoIgual true`, statblock intocado (`AC 17 · HP 150 (20d10) · Speed 10 ft., swim 40 ft.`) | ✓ |
| `species/dragonborn` (extra) | ramo monstro (inferido) | **391c**, cabeçalho `Dragonborn — Humanoid, Medium` + `Speed 30 ft.` + `Traits` + `Subspecies`; 0 `AC —` | ✓ |

**Subclasses — 12/12 são "features/summary"?** Sim: para as **12** subclasses, `Name — Class` + `summary` presente + `description` presente + **58/58** `features` com `- Nome (Level N)` e `description` presente (0 faltando). `champion` = 6 features.

**Sem JSON cru:** regex `"index":|"url":|\{\s*"` → 0 nas 5 categorias + species + traits (ver §4).

---

## 4 · Varredura das 1.326 entradas (probe próprio, função real)

| Categoria | n | JSON cru | `AC —` | vazios | Faltando no texto (check próprio) |
|---|---:|---:|---:|---:|---|
| `subclasses` | 12 | 0 | 0 | 0 | 0 — 12 `description`, 12 `summary`, 58 `features` (nome+nível e descrição) |
| `subspecies` | 24 | 0 | 0 | 0 | 0 — 53 refs de traço como `- Nome (Level n)`; 0 `· HP`/`· Speed` |
| `species` | 9 | 0 | 0 | 0 | 0 — 31 traços + 24 subespécies |
| `classes` | 12 | 0 | 0 | 0 | 0 — `hit_die`/`Name —`, proficiências (sem `Saving Throw:`), 12 equipamentos (`[].desc`), `info[].name. ` |
| `backgrounds` | 4 | 0 | 0 | 0 | 0 — feat, 4 equipamentos (`[].desc`) |
| `traits` | 68 | 0 | 0 | 0 | 0 — `=== description` em 68/68 |
| spells · magic-items · monsters · feats · conditions · weapon-masteries · skills | 1.002 | 0 | 0 | 0 | — (não regridem; amostras: fireball 386c, prone 494c, skilled 80c, magic-items/shield 156c) |
| **`equipment`** | 182 | **87** | **13** | 0 | **pré-existente, fora do escopo** (ver §6 obs. 1) |
| **Total** | **1.326** | 87 | 13 | 0 | todos em `equipment` |

- **`tipoDoRegistro` (sem tipo):** `textoSrd(r) === textoSrd(r, tipo)` nas **1.326** entradas das 14 categorias → a detecção por forma não desvia nenhuma entrada; o parâmetro `tipo` do chamador (`:612`) é reforço, não necessidade.
- Os números da evidência §1 (1.613/15, 120/5, 514/10, 278/9, 86, 2.757, 391) batem **exatamente** com o medido; a varredura da evidência §4 («0 JSON cru nas 5; 0 `AC —` em subclasses/subspecies/species/backgrounds/traits») reproduz.

---

## 5 · Números executados (reais, 2027-01-02 ~00:33–00:37)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` | **Test Files 33 passed (33) · Tests 415 passed (415)** (15,32 s) — baseline `706e8f7` da evidência: 32/32 · 391/391 → **+1 arquivo, +24 testes**, aritmética confere |
| `npx vitest run test/fix-textsrd.test.jsx` (via suíte; arquivo com 24 `it`) | incluído nos 415/415; 24 `it` contados no arquivo |
| Probe próprio 1 (função `textoSrd` real, snapshot real) | 6 itens do card + `species/dragonborn` + 8 amostras de regressão; `semTipoIgual` em todos; saída exata do `draconic-ancestor-black` |
| Probe próprio 2 (varredura 1.326) | tabela do §4 |

Probes rodaram como teste descartável dentro de `app\web\test\` (importa o `Biblioteca.jsx` real) e foram **apagados** no mesmo comando; `git status --short` vazio depois.

---

## 6 · Observações (fora do escopo do card; não bloqueiam)

1. **`equipment` — dívida pré-existente maior do que a evidência cita.** `fix-textsrd.md:61` cita só `equipment/chain-mail` (`AC —`, 32c). A varredura mostra, em `equipment` (182): **87** saídas ainda com JSON cru (ex.: `longsword` 1.393c começando em `{`, `alchemists-supplies`, `arrows`, `battleaxe`, `blowgun`) e **13** com `AC —` (`breastplate`, `chain-mail`, `chain-shirt`, `half-plate-armor`, `hide-armor`…). É **pré-existente e fora das 5 categorias do REV42-07** — o ramo monstro/fallback dessas entradas não mudou no diff (código idêntico em `:307-360`), então antes × depois é igual; `equipment/longsword` já saía `JSON.stringify` antes. Sugestão para uma lane futura (não é pedido deste card): ramo de equipamento legível (AC/weight/cost) + ramo próprio para armas/itens de equipamento, como a própria evidência §5 já anota para `chain-mail`. Não é regressão do FIX-TEXTSRD.
2. **`species` veio de extra** (`fix-textsrd.md:63`): o card fala em 5 categorias, o FIX corrige também `species` (mesma causa: `traits[]` → ramo monstro). Medido: 9/9 limpos, `Dragonborn — Humanoid, Medium` + `Speed 30 ft.` + `Traits` + `Subspecies`; a evidência declara a decisão. OK manter — o escopo extra é a mesma causa-raiz e está documentado.

---

## 7 · O que não verifiquei

- **e2e** (spec 18 ou suíte): não rodei; só a suíte web (33/33 · 415/415) e os probes da função real. O e2e citado na evidência (§4 «16 passed») não foi reexecutado.
- **Navegador / UI real:** não abri navegador; a integração `RegistroCatalogo` foi coberta pelos 4 testes de UI do arquivo novo (que passaram) e por leitura de `:612`.
- **`npm run build`:** não rodei (evidência cita `✓ built`; `dist/` é gitignored).
- **Recount independente dos números finos de `classes`/`backgrounds`:** 44 proficiências, 24 saving throws, 14 escolhas, 12 equipamentos, 46 `spellcasting.info[]`, 72 parágrafos, 12 ability scores, 8 skills, 3 tools, 4 equipamentos — são o que os asserts do teste (que passou) fixam; minha varredura própria confirmou presença item a item e ausência de JSON, não recontei cada total à mão.
- **Baseline `706e8f7` (32/32 · 391/391):** não reexecutado; conferido por aritmética (+1 arquivo, +24 `it`) e pela evidência.
- **`web\` do original:** não lido.
- **Conteúdo PT do overlay** (`revisao-fase8.md`): fora do escopo; os commits `5066310`/`77ffaa0` (REV42-02/06/08/09) não tocaram `app\web`.

---

## 8 · HEAD e commit

- **HEAD no início:** `77ffaa06b08f9c53b42164adba0a12494c2c84ee`. **HEAD antes deste commit:** `77ffaa06b08f9c53b42164adba0a12494c2c84ee` — a main não andou durante a conferência; `git status --short` vazio no início e no fim.
- **Diff verificado:** `b420c80c8232b7f5a82cc6305e2fe0dc37e4bdea` (FIX-TEXTSRD), 3 arquivos (233/2 · 507/0 · 66/0).
- **Commit desta verificação:** `docs(review): verificacao do FIX-TEXTSRD` — **local, sem push**, só este arquivo (`app\docs\fase-b\revisao-textsrd.md`; sha em `metadata.commits`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase8.md
 -> REV42-07 :57-64 (achado e correção mínima) · tabela :79 · checklist busca/UI :104 · probe antigo :120
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-textsrd.md
 -> antes→depois :9-19 · correção/linhas :21-38 · testes :40-46 · execução real :48-57 · observações :59-66
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :76-84 comentário · :85 nomeRef · :93 textoLegivel · :107 blocoLinhas · :115 linhaTrait · :126 linhasEquip · :147 textoSubclasse · :167 textoSubespecie · :181 textoEspecie · :199 textoClasse · :241 textoAntecedente · :290 tipoDoRegistro · :299-306 textoSrd · :307-342 ramo monstro · :343-360 fallback · :612 chamador
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\fix-textsrd.test.jsx
 -> 507 linhas, 24 it: :104-136 subclasses · :138-168 subspecies/species · :170-205 classes · :207-234 backgrounds · :236-263 regressões · :265-447 contrato 100% · :454-507 UI
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> snapshot EN (1.326 registros, 14 categorias) usado nos probes
```
