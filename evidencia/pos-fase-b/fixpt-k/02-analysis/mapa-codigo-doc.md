# FIX-PT-K · Mapa doc ↔ código (evidência dupla)

**Leitor:** revisor do PT-22b / orchestrator. **HEAD:** `5066310` → `HEAD` do commit deste card. Todos os `arquivo:linha` abaixo são do estado pós-fix.

## 1 · Achado → `arquivo:linha` → texto EN do snapshot → texto PT do overlay

| Achado | Doc / arquivo afetado | `arquivo:linha` (pós-fix) | EN (snapshot `srd-5.2.1.json`) | PT (overlay) |
|---|---|---|---|---|
| REV42-08 | `app\server\catalog\pt-BR\catalog.pt-BR.json` `subclasses/fiend-patron` `campos["features[4].description"]` | `:6825` | `… unless you expend a Pact Magic spell slot (no action required) to regain …` | «… a menos que gaste um espaço de Magia de Pacto (não exige ação) para recuperar o uso dela.» |
| REV42-09 | `catalog.pt-BR.json` `subclasses/thief` `campos["features[2].description"]` | `:6882` | `Stealth Attack (Cost: 1d6). If you have the Invisible condition …` | «Ataque da Furtividade (Custo: 1d6). Se você tiver a condição Invisível …» |
| REV42-06b (3) | `app\server\catalog\pt-BR\glossario.json` `regras.fase8` (3) | `:22` | `export const CLASSES = [` … `]` em `app\web\src\ficha\dados.js:34-104` | «`web/src/ficha/dados.js:34-104`» |
| REV42-06b (6) | `glossario.json` `regras.fase8` (6) | `:22` | `features[].name` de `subclasses/circle-of-the-land`: `Nature's Ward` (3× EN, 1× no corpo PT); `Mindless Rage` só em `path-of-the-berserker` (0× PT) | «ex.: `Nature's Ward`» |
| REV42-09 (decisão) | `glossario.json` `regras.fase8` (9) — nova | `:22` | `Sneak Attack` 0× · `Stealth Attack` 1× | «Ataque da Furtividade» (`Stealth` = Furtividade: `app\server\src\rulesets\dnd5e-2024\srd.js:12-31` e `glossario.json` termo `skill (Stealth, Perception, …)`) |
| REV42-06a | `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md` | `:5` (nota), `:9`/`:26`/`:43`/`:72`/`:81` (cabeçalhos), `:28-39` (12 subclasses) e `:83-150` (68 traits) | `len(description)` do snapshot (ex.: `champion` 308, `brave` 86, `stonecunning` 342) | `len(descricaoPt)` do overlay (ex.: 336, 98, 395) |
| REV42-03 | `README.md` | `:3`, `:229`, `:261` | `manifest.pt-BR.json` `entries: 1326`; 14 categorias (`srd-5.2.1.json` `categories`) | «1.326 entradas», fases 1–8; produção v14 (432) por `evidencia\pos-fase-b\deploy-ib-pt.md:37`, `:120` |
| REV42-03 | `app\docs\fase-b\traducao-srd\proposta.md` | `:3` | commits das fases: `37dc6a0`, `e65ad53`, `6bdf020`, `0feb6fb`, `6a5a3e8`, `7b54931`, `d4ce920`, `2c8a70d`, `2821d4d`, `8c2bded` | «Status (02/01/2027): … executada por inteiro — catálogo completo (1.326/1.326, 14 categorias)» |
| REV42-03 | `app\server\catalog\pt-BR\manifest.pt-BR.json` | `:5` sha `57d12e95…`, `:6` bytes `973192`, `:7` entries `1326`, `:9` snapshot `20cab21f…` | — | regenerado por `node scripts\catalog-ptbr.mjs --write` |

## 2 · Contagens medidas (script próprio, 2027-01-02)

| Grandeza | Valor | Fonte |
|---|---|---|
| Entradas do overlay | 1.326 (= snapshot; diferença simétrica vazia) | `catalog.pt-BR.json` × `srd-5.2.1.json` |
| Categorias | 14 | `srd-5.2.1.json` `categories` |
| Registros sem PT | 0 | todo entry tem `nomePt`, `descricaoPt` ou `campos` |
| Registros sem `nomePt` | 43 (canônicos EN / auto-homônimos, decisão por fase) | `catalog.pt-BR.json` |
| Entradas com `nomePt` / `descricaoPt` / `campos` | 1.283 / 836 / 456 | idem |
| Fases entregues (soma) | 15 + 52 + 183 + 182 + 251 + 90 + 156 + 123 + 154 + 120 = **1.326** | `glossario.json` `regras.fase*`; commits `feat(catalog)` |
| Campos de prosa da fase 8 | 150 (12 `description` + 12 `summary` + 58 `features[i].description` + 68 traits) | `subclasses/*`, `traits/*` |
| Chars PT desses 150 campos | 44.018 → **44.016** (−9 do REV42-08, +7 do REV42-09); EN 40.201 | script próprio |
| Linhas do `ids-fase8.md` | 149 → **151** (150 de conteúdo + LF) | arquivo |
| `ids-fase8.md` linhas com `descricaoPt` | 80 (12 subclasses + 68 traits) — 80/80 com EN e PT conferidos | script próprio |
| Linhas do `README.md` alteradas | 3 (`:3`, `:229`, `:261`), 0 linha adicionada/removida | `git diff --numstat` |

## 3 · Convenções aplicadas

- **Fonte única do texto:** toda edição foi feita no `catalog.pt-BR.json` / `glossario.json` (o gerador do glossário não existe no repo; edição textual com round-trip `indent=2` conferido). `manifest.pt-BR.json` **nunca** escrito à mão — regenerado com `node scripts\catalog-ptbr.mjs --write`.
- **LF estrito:** 0 `\r` nos 3 JSONs do overlay; todos terminam com LF.
- **Regra de decisão registrada:** léxico novo/divergente vai para `regras.fase<N>` do glossário, não para um comentário no overlay (aqui, `regras.fase8` (9)).
- **Docs de estado:** distinguem **repositório** (overlay 1.326) de **produção** (release v14, 432) — não se declara no ar o que não foi implantado (`deploy-ib-pt.md:37`).
- **Evidências datadas:** `revisao-fase8.md` (PT-22) não é reescrita; o polimento fica nesta evidência + pirâmide e o `ids-fase8.md` ganhou a nota de quando a coluna passou a valer.
- **Código intocado:** `app\server\src`, `app\server\scripts`, `app\server\test`, `app\web`, `app\e2e` — 0 linha; `srd-5.2.1.json` e `catalog\manifest.json` byte a byte iguais.

## 4 · Arquivos alterados (este card)

| Arquivo | `numstat` | O quê |
|---|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | 2/2 | REV42-08 (`:6825`), REV42-09 (`:6882`) |
| `app\server\catalog\pt-BR\glossario.json` | 1/1 | `regras.fase8` (3), (6), (9) |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | 2/2 | sha256 + bytes |
| `evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md` | 87/85 | REV42-06a (5 cabeçalhos + 80 linhas + nota) |
| `README.md` | 3/3 | REV42-03 (`:3`, `:229`, `:261`) |
| `app\docs\fase-b\traducao-srd\proposta.md` | 1/1 | REV42-03 (`:3`) |
| `evidencia\pos-fase-b\fixpt-k.md` + `fixpt-k\**` | novo | esta evidência + pirâmide |

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :6825 fiend-patron f4 (REV42-08) · :6882 thief f2 (REV42-09)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :22 regras.fase8 (3) dados.js:34-104 · (6) Nature's Ward · (9) decisão REV42-09 · :1151 termo Pact Magic
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5 sha 57d12e95… · :6 bytes 973192 · :7 entries 1326 · :9 snapshot 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> 1.326 registros, 14 categorias (somente leitura; sha 20cab21f…)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-i18n.js
 -> :41 OVERLAY_PROSE_FIELDS · :47 OVERLAY_PROSE_ARRAYS · :69-120 OVERLAY_PROSE_DEEP_PATHS/resolveProsePath/isOverlayProsePath (REV42-02, 5066310 — finding aberto da regra (1))
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\rulesets\dnd5e-2024\srd.js
 -> :12-31 SKILLS (Stealth = Furtividade)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\ficha\dados.js
 -> :34-104 CLASSES (REV42-06b) · :121-126 ANTECEDENTES (somente leitura)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt21-fase8\03-dossiers\ids-fase8.md
 -> :5 nota da coluna · :9/:26/:43/:72/:81 cabeçalhos · :28-39 subclasses · :83-150 traits
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\deploy-ib-pt.md
 -> :37 release v14 · :120 release v14 / commit 37defc1 (produção = 432 entradas)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md
 -> :3 estado · :227 «Última entrega registrada» (stale, fora do card) · :229 Gate 0/Fase B · :261 linha da tabela
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> :3 status (atualizado) · :195 princípio «nada de prometer 100% de uma vez» (histórico, mantido)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase8.md
 -> :52-55 REV42-06 · :66-69 REV42-08 · :71-74 REV42-09 · :42-44 REV42-03 (documento de revisão, mantido)
```
