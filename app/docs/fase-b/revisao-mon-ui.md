# R-MON · Verificação curta do FIX-MON-UI — `special_abilities` EN+PT e rótulo

- **Card:** R-MON (`t_599bb9c0`; DESTINO `app\docs\fase-b\revisao-mon-ui.md`) · **Data:** 01/01/2027 (America/Sao_Paulo).
- **HEAD revisado:** `ae3815ef64fce30e6e8d60ab017daedf2072f96e` — «fix(web): habilidades especiais dos monstros (EN+PT) e rotulo» (FIX-MON-UI, `t_5b32a910`; pai `2e09852`). Era o HEAD no início; **no fim da verificação (antes deste commit) HEAD = `9f036f8`** («fix(catalog): polimentos da revisao PT-14 (fase 5c)», 04:03:00) — outro card, só `app\server\catalog\pt-BR\*` + `evidencia\pos-fase-b\*`; `git diff ae3815e..HEAD -- app/web app/e2e` = **vazio** (o código revisado é o do HEAD atual). Árvore limpa no fim.
- **Escopo:** verificação curta de **REV34-01** e **REV34-07** (`revisao-fase4.md:22-25` e `:52-55`; reabertos como Observação 3 do PT-14, `revisao-fase5c.md:121`). Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** leitura de `revisao-fase4.md`, `evidencia\pos-fase-b\fix-mon-ui.md`, `git show ae3815e` completo, HEAD de `Biblioteca.jsx`/`fix-mon-ui.test.jsx`/`18-pt2-traducao.spec.mjs`; `cd app\web && npm test` (2×); e2e `18-pt2-traducao.spec.mjs` (teste novo isolado e spec inteiro, 2 projetos, `E2E_SKIP_BUILD=1`); probe `node` com o **`textoSrd` real** de `ae3815e~1` × `ae3815e` sobre os **1326** registros do snapshot; probe com dados reais (aboleth + 3 monstros sem habilidades); contagens por script no snapshot+overlay.

---

## 1 · Veredito do FIX-MON-UI: **APROVADO**

**2/2 `REV34-xx` CORRIGIDOS (`REV34-01`, `REV34-07`) · 0 AINDA ABERTO · 0 achados novos.**

O diff `ae3815e` toca só os 4 arquivos esperados — `git show --numstat`: `18-pt2-traducao.spec.mjs` **+35** (1 teste, `:167-195`), `Biblioteca.jsx` **+20/−6**, `fix-mon-ui.test.jsx` **+239** (novo, 5 testes), `fix-mon-ui.md` **+64** (`--stat`: 4 arquivos, +358/−6) — sem `app\server\`, sem `ux\`, sem CSS, sem remover/afrouxar teste. Os dois achados estão aplicados como o review pedia, cada um com teste que o fixa em unidade e em e2e, e os números declarados se reproduzem: **387/387** unit (32 arquivos), **2/2** no teste novo isolado (1 × 2 projetos) e **14/14** na spec inteira (7 × 2 viewports).

**Observações (baixa prioridade; não são REV, não bloqueiam):**
1. O cabeçalho novo do `textoSrd` (atributos 5.2.1, `Senses:`, `Languages:`) muda o texto EN dos **341** monstros, não só os 207 com `special_abilities` — probe old×new: só `monsters` mudaram (341/1326); as outras 13 categorias (985 registros) saem idênticas. É a «correção mínima» do review (atributos; senses/languages opcionais) e não regride nada.
2. `record.abilities` (formato antigo) agora só imprime `STR…CHA` se os 6 valores existirem (`Biblioteca.jsx:88-91`); antes imprimiria `STR undefined …`. 0 monstros do snapshot usam `abilities` (`[]`). Melhora.
3. A lista estruturada `actions[i].spellcasting.spells` segue não impressa no EN (opcional no review; 3 monstros) — como a evidência já registrava; não é REV aberto.
4. `bloco('Traits', record.traits)` permanece por compatibilidade (`:106`) mas **0/341** monstros 5.2.1 têm `traits` → no-op; nada inventado (probe: «Traits: false» em aboleth, animated-armor, bandit, goblin-warrior).

---

## 2 · Por achado (HEAD `ae3815e`; `app\web`/`app\e2e` iguais em `9f036f8`)

| Achado | Estado | `arquivo:linha` · medição |
|---|---|---|
| **REV34-01** — «Ver original em inglês» sem `special_abilities` (atrito) | **CORRIGIDO** | `app\web\src\screens\Biblioteca.jsx:107` — `bloco('Special Abilities', record.special_abilities)` **antes** de `bloco('Actions', record.actions)` (`:108`); guard do ramo aceita `record.special_abilities` (`:81`); atributos 5.2.1 `record.strength…charisma` com fallback `record.abilities` (`:88-91`); `Senses:` (`:92-95`); `Languages:` (`:96`). **Medição com o `textoSrd` real sobre o snapshot:** aboleth → `Special Abilities` presente (`- Amphibious. The aboleth can breathe air and water.`), `Traits` ausente, `Special Abilities` entre `CHA 18` e `\nActions`; 3 monstros sem habilidades (animated-armor, bandit, goblin-warrior) → **sem** bloco e sem título vazio (`bloco` retorna cedo, `:98`), com `Actions`. Dados: 341 monstros · 207 com `special_abilities` (353 itens, 0 sem `name`, 0 sem `desc`) · 134 sem · **0 com `traits`** · `special_abilities` fora de monstros = 0. **Bloco PT:** `blocosPt` (`:197-213`) já montava 1 bloco por path; rótulo = `ROTULO_BLOCO_PT[bloco]` + `' · ' + item.name` (`:208`), com o **nome canônico EN** de `entry.record` sempre visível — probe aboleth: 11 rótulos = 5 «Habilidades especiais · Amphibious/Eldritch Restoration/Legendary Resistance/Mucus Cloud/Probing Telepathy» + 4 «Ações · Multiattack/Tentacle/Consume Memories/Dominate Mind» + 2 «Ações lendárias · Lash/Psychic Drain». Unidade: `app\web\test\fix-mon-ui.test.jsx:100` (aboleth real: PT + EN, ordem `CHA 18` < `Special Abilities` < `\nActions`), `:133` (sem tradução: cartão «Texto do SRD (inglês)» já traz o bloco), `:145` (sem `special_abilities`: não imprime bloco nem título vazio). e2e: `app\e2e\tests\18-pt2-traducao.spec.mjs:167-195` (Chromium real, 2 projetos) |
| **REV34-07** — rótulo PT de `special_abilities` = «Ações especiais» (polimento) | **CORRIGIDO** | `Biblioteca.jsx:185` — `special_abilities: 'Habilidades especiais'` (era `'Ações especiais'`). É o 1º rótulo da «Correção mínima» de `revisao-fase4.md:55` («Habilidades especiais» ou «Traços»); `ux\` não fixa rótulo para este bloco (grep `special_abilities\|Habilidades especiais\|Ações especiais` em `ux\` só acha `ux\00:430`, o mapeamento `traits` de `statblock-schema`) e «Traços» ficaria ambíguo com o `traits` da ficha de NPC — escolha coerente com o EN que o mesmo cartão imprime («Special Abilities»). Grep em `app\web\src`: «Ações especiais» só no comentário `:183`; os outros 4 rótulos inalterados (`:186-189`: `Ações`, `Reações`, `Ações bônus`, `Ações lendárias`). Probe com dados reais: aboleth → «Habilidades especiais · Amphibious»…; 0 rótulo «Ações especiais». Unidade: `fix-mon-ui.test.jsx:163` (5 rótulos na ordem, `document.body.textContent` sem «Ações especiais», 5 títulos EN no original). e2e: `18-pt2-traducao.spec.mjs:167-195` (`h3` «Habilidades especiais · Amphibious» e «… · Legendary Resistance», `main` sem «Ações especiais») |

---

## 3 · Números (execução real)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` (04:02:54, HEAD `ae3815e` em `app\web`) | **32 arquivos · 387/387** (12,44 s) — igual à evidência (`fix-mon-ui.md:29`); evidência registra 31 · 382/382 antes do card |
| `cd app\web && npm test` (repetido com HEAD `9f036f8`) | **32 arquivos · 387/387** (21,65 s) |
| `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests\18-pt2-traducao.spec.mjs -g "special_abilities"` | **2/2** (7,5 s) = 1 teste × 2 projetos (`desktop-1280x720`, `mobile-360x800`) |
| `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests\18-pt2-traducao.spec.mjs` | **14/14** (32,6 s) = 7 testes × 2 viewports (antes 6×2=12; `grep -c "^  test("` = 7) |

- **dist usado no e2e:** `app\web\dist\assets\Biblioteca-CeRUYhhd.js` contém «Habilidades especiais» (build de 03:56, depois da edição do `Biblioteca.jsx` às 03:53 e igual ao HEAD — `git diff ae3815e..HEAD -- app/web` vazio); **não re-rodei `npm run build`**.
- **Contagens por script (snapshot × overlay, HEAD atual):** monstros 341 · com `special_abilities` 207 · sem 134 · com `traits` 0 · itens 353 (0 sem `name`, 0 sem `desc`) · overlay `special_abilities` 353 em 207 · fase 5c (CR > 5) 159 em 71 · outros tipos com `special_abilities` 0 (species 9 · subspecies 24 têm `traits`, não caem no ramo de statblock).
- **Probe old×new** (`textoSrd` extraído de `git show ae3815e~1` × `ae3815e`, `new Function`, todos os 1326 registros): mudaram **341** — só `monsters`; 13 categorias restantes idênticas byte a byte.

---

## 4 · O que não verifiquei

- **Suíte e2e completa** (20 specs): não rodada — só `18-pt2-traducao.spec.mjs`; specs de ficha de NPC (`04`, `07`) não rodadas (`Ficha.jsx` está fora do diff).
- **Leitor de tela real** (NVDA/VoiceOver), zoom 200 %, contraste e tema claro do e2e novo: não medidos (CSS não mudou no diff; o e2e novo roda DOM + `expectNoHorizontalOverflow`).
- **`actions[i].spellcasting.spells` no EN** (opcional do review, 3 monstros): segue fora, por desenho do FIX e registrado na evidência.
- **`npm run build`** re-rodado: usei o `dist` de 03:56 (conferido por grep que contém o rótulo novo).
- **Navegador à mão:** não aberto; a renderização foi medida pelos testes (jsdom unit + Chromium e2e).
- **Árvore suja de outro card** no início (`app\server\catalog\pt-BR\*`, `evidencia\pos-fase-b\pt13-fase5*`, `fixpt-g*`): commitada em `9f036f8` durante a revisão — não lida nem tocada; `app\web`/`app\e2e` nunca estiveram sujos.

---

## 5 · HEAD e commit

- **HEAD no início:** `ae3815ef64fce30e6e8d60ab017daedf2072f96e` (FIX-MON-UI). **HEAD no fim (antes deste commit):** `9f036f8` («fix(catalog): polimentos da revisao PT-14 (fase 5c)») — outro card, só `app\server\catalog\pt-BR\*` + evidência; `git diff ae3815e..HEAD -- app/web app/e2e` = vazio.
- **Commit desta revisão:** `docs(review): verificacao do FIX-MON-UI` — **local, sem push**, só este arquivo.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase4.md
 -> REV34-01 (:22-25) · REV34-07 (:52-55) — achados conferidos nesta revisão
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase5c.md
 -> :121 Observação 3 (REV34-01/07 abertos no produto; 159 special_abilities em 71 monstros CR > 5)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-mon-ui.md
 -> evidência do FIX-MON-UI: :13 REV34-01 · :14 REV34-07 · :29-37 números e contagens · :41-48 decisões
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :76-131 textoSrd (:81 guard, :88-91 atributos, :92-95 Senses, :96 Languages, :106 Traits, :107 Special Abilities, :108 Actions)
 -> :181-191 ROTULO_BLOCO_PT (:185 «Habilidades especiais») · :197-213 blocosPt (:208 rótulo + nome EN do item)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\fix-mon-ui.test.jsx
 -> :100-131 aboleth real (PT + EN, ordem) · :133-143 sem tradução · :145-159 sem special_abilities · :163-199 5 rótulos · :203-238 contrato de dados (353/207, 159/71)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :167-195 teste do FIX-MON-UI (aboleth real, desktop 1280 e mobile 360, sem overflow)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md
 -> :430 único hit de special_abilities em ux\ (mapeamento traits de statblock-schema) — sem rótulo fixado por ux
```
