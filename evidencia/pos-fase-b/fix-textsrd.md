# Evidência — FIX-TEXTSRD · `textoSrd` (EN) das 5 categorias novas: subclasses (features/summary), subspecies fora do ramo monstro, classes/backgrounds legíveis — REV42-07

**Card:** FIX-TEXTSRD (`t_f07f7d0a`) · **Data:** 2027-01-01
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase8.md` (PT-22, `1b9e36b`) — **REV42-07** (Atrito, pré-existente, dono lane web): `app\web\src\screens\Biblioteca.jsx:76-136` (`textoSrd`) não cobria as 5 categorias novas do catálogo; o cartão PT (`blocosPt`) já mostrava os 5 tipos completos — a dívida era só no EN.
**HEAD de partida:** `706e8f7` (`test(e2e): 18-pt2-traducao sem item sem traducao (1326/1326)`).
**DESTINO editado:** `app\web\src\screens\Biblioteca.jsx` · `app\web\test\fix-textsrd.test.jsx` (novo) · `evidencia\pos-fase-b\fix-textsrd.md` (este arquivo).
**Não tocado:** `app\server\` (snapshot, overlay, `src\`, `test\`), `app\e2e\`, `ux\`, `web\` do original (não lido); sem `kanban_create`; **sem push** (commit local).

## 1 · Antes → depois (medido com a função real, snapshot real)

| Item | Antes (HEAD `706e8f7`) | Depois | O que mudou |
|---|---|---|---|
| `subclasses/champion` | **308c** — só `description` (sem `summary`, sem `features[]`) | **1.613c / 15 linhas** | `Champion — Fighter` + `summary` («Pursue Physical Excellence in Combat») + `description` + bloco `Features` (`- Improved Critical (Level 3). …`, … 6 features) |
| `subspecies/draconic-ancestor-black` | **106c** — ramo monstro: `AC — · HP — · Speed —` + `Traits` `- Breath Weapon: Acid.` | **120c / 5 linhas** | ramo próprio: `Draconic Ancestor: Black — Dragonborn · Acid` + `Traits` como lista (`- Breath Weapon: Acid (Level 1)`, `- Damage Resistance: Acid (Level 1)`); **sem AC/HP/Speed** |
| `classes/fighter` | **10.382c / 366 linhas** de JSON cru (`JSON.stringify`) | **514c / 10 linhas** | `Fighter — d10 Hit Die · Primary Ability: Strength or Dexterity`; `Proficiencies: All armor, Shields, Simple Weapons, Martial Weapons`; `Saving Throws: STR, CON`; `Proficiency Choices`; `Starting Equipment` (`- (a) Chain Mail, Greatsword, Flail, 8 Javelins, …`) |
| `backgrounds/sage` | **3.179c / 118 linhas** de JSON cru | **278c / 9 linhas** | `Sage`; `Ability Scores: CON, INT, WIS`; `Feat: Magic Initiate (Wizard)`; `Skill Proficiencies: Arcana, History`; `Tool Proficiency: Calligrapher's Supplies`; `Equipment` (`- Choose A or B: (A) Quarterstaff, …`) |
| `traits/brave` | **86c** (`description` pura) | **86c** — idêntico | não regrediu (teste compara `toBe(record.description)`) |
| `monsters/aboleth` | statblock EN (2757c) | **2757c — idêntico** | ramo monstro intocado (`AC 17 · HP 150 (20d10) · Speed 10 ft., swim 40 ft.`, `STR 21 …`, `Special Abilities`, `Actions`) |
| `species/dragonborn` (extra) | caía no ramo monstro pelo `traits[]` (mesma causa de `subspecies`; inferido pela leitura do `:81` antigo, não medido antes) | **391c / 19 linhas** | ramo próprio: `Dragonborn — Humanoid, Medium` + `Speed 30 ft.` + `Traits` + `Subspecies` |

## 2 · Correção aplicada (`app\web\src\screens\Biblioteca.jsx`)

`textoSrd(record)` → **`textoSrd(record, tipo)`** (exportado para teste unit; o único chamador passou `entry.type` — `:612`). Quando o tipo não é passado, `tipoDoRegistro` (forma do registro) decide os ramos novos **antes** do ramo monstro — era o ramo monstro que capturava `subspecies`/`species` pelo array `traits[]`.

| Linhas | Peça | Contrato EN (concise, mesmo estilo `- item` do statblock) |
|---|---|---|
| `:85` `nomeRef` / `:93` `textoLegivel` | helpers | `{name}`/`{desc}`/string/array → texto (nunca JSON) |
| `:107` `blocoLinhas` / `:115` `linhaTrait` / `:126` `linhasEquip` | helpers de bloco | linha em branco + título + `- item`; equipe lê `equipment_options[].desc`, `starting_equipment_options[].desc`, `starting_equipment[{quantity, equipment}]` e `equipment[]` (suporta 2024 e a forma antiga 2014) |
| `:147` `textoSubclasse` | **subclasses** | `Name — Class`, `summary`, `description`, bloco `Features` (`- Nome (Level N). descrição`) |
| `:167` `textoSubespecie` | **subspecies** | `Name — Species · DamageType`, `Traits` como lista (`- Nome (Level N)`); **sem AC/HP/Speed** |
| `:181` `textoEspecie` | **species** (extra, mesma causa) | `Name — Type, Size`; `Speed`; `Size:` se `size_options.desc` (human/tiefling); `Traits`; `Subspecies` |
| `:199` `textoClasse` | **classes** | `Name — dN Hit Die · Primary Ability: …`; `description` quando existir; `Proficiencies:` (sem os `Saving Throw:` duplicados); `Saving Throws:`; `Proficiency Choices`; `Starting Equipment`; `Spellcasting (ABILITY)` com `info[].name. desc[]` (`class_levels`/`multi_classing` ficam de fora — são URLs/objetos de API, não prosa) |
| `:241` `textoAntecedente` | **backgrounds** | `Name`; `description` quando existir; `Ability Scores:`; `Feat: Nome (especialização)`; `Skill Proficiencies:`/`Tool Proficiency:` (2024: `proficiencies` «Skill: …»/«Tool: …»; 2014: `skill_proficiencies`/`tool_proficiency`); `Proficiency Choices`; `Equipment` |
| `:290` `tipoDoRegistro` | detecção por forma | subclasses → subspecies → species → classes → backgrounds → `null` (segue o fluxo antigo) |
| `:299` `textoSrd` | despacho | 5 ramos novos + `species`; **ramo monstro (`:310-341`) e fallback de prosa (`:343-`) intocados** — traits/monsters/spells/conditions/feats/skills/weapon-masteries/equipment/magic-items seguem o caminho de antes |
| `:612` chamador | `RegistroCatalogo` | `textoSrd(entry.record, entry.type)` |

O bloco PT (`blocosPt`) **não** foi alterado — o EN é complementar, na seção «Ver original em inglês» / «Texto do SRD (inglês)»; nada foi traduzido aqui.

## 3 · Testes novos (`app\web\test\fix-textsrd.test.jsx`, 24 testes, dados reais do snapshot + overlay)

- **Por categoria (1 item real cada):** `subclasses/path-of-the-berserker` + `champion` (o caso medido) + `life-domain` (sem tipo); `subspecies/draconic-ancestor-black` (saída exata) + `elven-lineage-drow`; `species/dragonborn`; `classes/fighter` + `wizard` (spellcasting) + `barbarian` (sem description); `backgrounds/sage` (saída exata do topo) + `soldier` + `acolyte`; `traits/brave` (idêntico à `description`); `monsters/aboleth` (com e sem tipo, statblock intacto); `spells/fireball`.
  - Asserts negativos em todos: `not «AC —»` (fora do ramo monstro), `not /"index":|"url":|\{\s*"/` (JSON cru), `not "options_array"`.
- **Contrato nos 100% do snapshot:** `subclasses` **12/12** — **82 campos de prosa** (12 `description` + 12 `summary` + **58** `features`: nome com nível **58/58** + descrição **58/58**; 0 faltando); `subspecies` **24/24** — **53** refs de `traits` presentes como `- Nome (Level N)`, 10 com `damage_type`, 0 com `AC —`/`· HP`/`· Speed`; `species` **9/9** — 31 traits + 24 subespécies, `Size:` nos 2 com `size_options`; `classes` **12/12** — **44** proficiências (sem os `Saving Throw:`), **24** saving throws, **14** escolhas, **12** equipamentos (`[].desc`), **46** `spellcasting.info[]` e **72** parágrafos `desc[]` presentes, 0 JSON; `backgrounds` **4/4** — **12** ability scores, **8** skills + **3** tools, **1** escolha, **4** equipamentos, 0 JSON; `traits` **68/68** — saída `=== description`, 0 statblock.
- **UI (`RegistroCatalogo`, dados reais):** `subclasses/path-of-the-berserker` (com cartão PT, `details.cat-origem [lang=en]` → `Name — Class`, summary, `Features`); `classes/fighter` (sem cartão PT, `«Texto do SRD (inglês)»` → texto legível, sem `"hit_die"`); `subspecies/draconic-ancestor-black` (saída exata, sem `AC —`); `backgrounds/sage` (sem JSON) e `traits/brave` (EN `=== description`).
- Corrida isolada: **24 passed (24)** · 5,31 s.

## 4 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| **Web (suíte inteira)** | `cd app\web && npm test` | **33/33 arquivos · 415/415 testes** (25,01 s) — baseline `706e8f7`: 32/32 · 391/391 → **+1 arquivo, +24 testes**, 0 falha |
| **Web (arquivo novo)** | `cd app\web && npx vitest run test/fix-textsrd.test.jsx` | **24 passed (24)** (5,31 s) |
| **Build web** | `cd app\web && npm run build` | `✓ built in 880ms` · `pwa-build: sw.js versão e4ea08c58be1 · 31 arquivos no precache` (`dist/` é gitignored: `app/.gitignore:3 web/dist/`) |
| **E2E 18 (desktop + mobile, bundle novo)** | `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **16 passed (45,1 s)** — 8 testes × 2 projetos, 0 retries; inclui a ficha de `classes/fighter` com `expectNoHorizontalOverflow` (desktop e mobile) depois do novo EN |

**Probe de varredura (pré-testes, função real):** 0 JSON cru nas 5 categorias; 0 `AC —` em `subclasses`/`subspecies`/`species`/`backgrounds`/`traits`; `subspecies`: 0 linha de statblock (a única ocorrência de «Speed » é o nome do traço `Wood Elf: Movement Speed Increase`, não o cabeçalho).

## 5 · Observações (fora do DESTINO — não tocadas)

- **`equipment`/armadura (pré-existente, não regressão):** `equipment/chain-mail` (tem `armor_class`, sem `description`) ainda sai `Chain Mail\nAC — · HP — · Speed —` — é o ramo monstro capturando `armor_class` desde antes (`:81` antigo) e não faz parte das 5 categorias do card. Antes × depois: idêntico. Fica como atrito registrado para uma lane de UI futura (ramo de equipamento: AC/weight/cost legíveis).
- **`classes`/`backgrounds` não têm `description` no snapshot 5.2.1** (REV42-02): os ramos novos imprimem `description`/`desc` **se existir**; com os dados atuais a prosa é a `summary`/`desc` mecânica (`starting_equipment_options[].desc`, `spellcasting.info[].desc[]`, `equipment_options[].desc`), que é o que a proposta §4 pede para o EN. Nada foi inventado.
- **`species` foi incluído** (mesma causa de `subspecies`: `traits[]` → ramo monstro). Se a lane de review preferir escopo fechado nas 5, é um `if` em `textoSrd`/`tipoDoRegistro`.
- **`multi_classing`/`class_levels`/`subclasses` de `classes` ficam de fora do EN** (são URLs/objetos de API — não prosa; emiti-los seria reabrir o JSON cru que o card quer eliminar).
- **Checklist de `revisao-fase8.md:104`** («Busca/UI nas 5 categorias ◐ (REV42-07)») não foi editada — o arquivo de revisão não está no DESTINO; fica para o dono da revisão.
- **`dist/` foi recompilado** para o e2e 18 (gitignored; 0 efeito no `git status`).
