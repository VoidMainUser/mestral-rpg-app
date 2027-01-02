# Evidência — FIX-E2E18b · e2e 18: «item sem tradução» sai de `magic-items/vorpal-sword` (traduzido no PT-19) e passa a `classes/fighter` — REV40-01

**Card:** FIX-E2E18b (`t_53725286`) · **Data:** 2027-01-01
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase7c.md` (PT-20, commit `23657cb`) — **REV40-01 reaberto** (§1 e §5 Observação 2: a spec 18 usa `magic-items/vorpal-sword` como «sem tradução» e o PT-19 `2821d4d` traduziu todos os 277 itens mágicos → **12 passed · 2 failed**; sugestão do reviewer: `classes/fighter`).
**HEAD de partida:** `23657cb` (`docs(review): revisao da fase 7b da traducao PT-BR`) — acima de `cf6101d` (re-review FIX-PT-I), `1f8035d` (FIX-PT-I), `2821d4d` (PT-19).
**DESTINO editado:** `app\e2e\tests\18-pt2-traducao.spec.mjs` + `evidencia\pos-fase-b\fix-e2e18b.md` (este arquivo).
**Não tocado:** `app\server\` (inclui `catalog\pt-BR\catalog.pt-BR.json`, `catalog\srd-5.2.1.json`, `src\`, `test\`), `app\web\`, `ux\`, `web\` do original (não lido); sem `kanban_create`; **sem push** (commit local; o push+CI é do filho `t_582fcbae`).

## 1 · Achado → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV40-01** (reaberto no PT-20) — o teste «item sem tradução» (`tests/18-pt2-traducao.spec.mjs:102-129` no HEAD) usava `magic-items/vorpal-sword` (comentário `:93-101`: «154 de 277 itens mágicos ainda sem … e `vorpal-sword` não tem chave no overlay»). O **PT-19** (`2821d4d`, fase 7b — magic-items M–Z) fechou os 277/277 itens mágicos: `magic-items/vorpal-sword` agora tem `nomePt: "Espada vorpal"` + `descricaoPt` → a lista mostra «Vorpal Sword (Espada vorpal)» e a ficha ganha `section.cat-pt`; o filtro `hasText: /^Vorpal Sword$/` (`:109`) deixa de casar → **12 passed · 2 failed** (desktop + mobile) e o CI reprova no próximo push. | O teste «item sem tradução» passou a usar **`Fighter`** (`classes/fighter` — a categoria `classes` **não tem nenhuma entrada** em `catalog.pt-BR.json`; `getCatalogEntry('classes','fighter')` devolve o registro do snapshot **sem `i18n`**). Busca `fighter` → linha com `.ms-lista__titulo` exato `Fighter`, `[lang="en"]` = `Fighter`, **zero** `.cat-nome-pt`, `mark.cat-realce` = `Fighter`, `.cat-tipo-rot` = **`Classes`**, `.ms-lista__meta` = **`Dado de vida d10`**, `href` canônico `/c/<cid>/biblioteca/catalogo/classes/fighter`; busca em PT `guerreiro` → `role=status` «14 resultados», a mesma linha continua só «Fighter» (sem `.cat-nome-pt`, alias pt→EN); ficha: `h1` `Fighter` (nível 1), kicker `Classes · SRD 5.2.1`, heading «Texto do SRD (inglês)» visível, cartão com o resumo `Dado de vida d10`, **zero** `section.cat-pt`, **zero** `.cat-nome-pt-linha`, **zero** «Ver original em inglês», `p.sr-text[lang="en"]` visível e com o registro do snapshot (`Fighter`, texto não vazio); `expectNoHorizontalOverflow`. Comentário do bloco atualizado (`FIX-E2E18b`, histórico FIX-PT-C/FIX-R3(F)/FIX-E2E18 preservado). | `app\e2e\tests\18-pt2-traducao.spec.mjs:85-166` (comentário `:85-116`, `test(` `:117`) | e2e `18` teste `:117` (2 projetos) |

**Conferência de fonte (somente leitura; overlay + probe `node` sobre `app/server/src/catalog.js`, HEAD `23657cb`):**

- `app\server\catalog\pt-BR\catalog.pt-BR.json`: **1.206 entradas**; por prefixo — `conditions` 15, `spells` 339, `skills` 18, `weapon-masteries` 8, `feats` 17, `species` 9, `equipment` 182, `monsters` 341, `magic-items` 277. **`classes` = 0** (nenhuma chave `classes/*`; busca `/fighter|classes/` nas chaves → 0).
- **Contrato do servidor que fixa isso:** `app\server\test\catalog-i18n.test.js:120-160` — overlay real com **1.206** entradas, asserts por prefixo e `REAL_ENTRY_IDS.every((id) => [9 prefixos].some((p) => id.startsWith(p)))` — ou seja, **nenhum** id de `classes/` (nem `subclasses/`, `subspecies/`, `backgrounds/`, `traits/`) pode estar no overlay. (Não existe assert pontual para `classes/fighter`: o contrato é a lista de prefixos.)
- **Probe `node` (dados reais, HEAD):**
  - `getCatalogEntry('classes','fighter')` → `Object.hasOwn(entry,'i18n') === false`, `name: "Fighter"`, `hit_die: 10`; chaves do registro: `index,name,primary_ability,hit_die,proficiency_choices,proficiencies,saving_throws,starting_equipment_options,class_levels,multi_classing,subclasses,url` (sem `desc`/`description`/`entries`).
  - `getCatalogEntry('magic-items','vorpal-sword')` → `Object.hasOwn(entry,'i18n') === true`, `nomePt` «Espada vorpal» (a causa do vermelho do HEAD).
  - `searchCatalog({q:'fighter', limit:5})` → **total 2**: `classes/fighter | Fighter | summary "Dado de vida d10" | typeLabel "Classes" | nomePt null` (1º, nome exato) e `subclasses/champion | Champion | "Subclasse"` (2º).
  - `searchCatalog({q:'guerreiro', limit:50})` → **total 14**: 6 `monsters/*-warrior` (1º–6º), **`classes/fighter` (7º, `nomePt` ausente)**, 6 `magic-items/*` (Valhalla, deck…), `subclasses/champion` (14º) — o alias pt→EN acha a classe, e a linha aparece **só EN**.
  - `listCatalogTypes()` → `classes:12` (Barbarian, Bard, Cleric, Druid, Fighter, Monk, Paladin, Ranger, Rogue, Sorcerer, Warlock, Wizard).
- **Mecânica de UI (código lido, sem alteração):** `app\web\src\screens\Biblioteca.jsx:346-360` (linha: título `[lang="en"]` + `.cat-nome-pt` só quando `traducoes && reg.nomePt`; `.ms-lista__meta` = `reg.summary`; `.cat-tipo-rot` = `reg.typeLabel`), `:144-173` `realcar` (realce sem caixa/acento → `mark.cat-realce` quando `consulta.q` casa o nome inteiro: «fighter» → `Fighter`), `:412-415` kicker `{entry.typeLabel} · SRD 5.2.1` + `h1[lang="en"]`, `:445-451` ramo **sem** `i18n`: «Texto do SRD (inglês)» + `p.ap-p.sr-text[lang="en"]` com `textoSrd(entry.record)`.
- **Nada em `app\server` nem em `app\web` precisou mudar** (o overlay é lido dinamicamente; não há `i18n` para `classes`).
- **Ajuste de seletor/rota:** a **rota** mudou para `classes/fighter` (a mesma `biblioteca/catalogo/:tipo/:slug`); **nenhum seletor novo além dos já usados** — só entraram `.cat-tipo-rot` (`Classes`) e `.ms-lista__meta` (`Dado de vida d10`), já presentes no markup da linha (`Biblioteca.jsx:353/355`), e `p.ap-kicker` na ficha. A busca passou a ser `fighter` (EN; a classe não tem nome PT) e o resultado tem **2 linhas** (Fighter + Champion) — daí o `filter({ has: .ms-lista__titulo hasText /^Fighter$/ })`, mesma salvaguarda de antes.

## 2 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| **Baseline** (spec do HEAD, antes do fix) | `git show HEAD:app\e2e\tests\18-pt2-traducao.spec.mjs` → cópia temporária `tests/18-pt2-traducao-baseline.tmp.spec.mjs` (apagada depois) · `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao-baseline.tmp.spec.mjs -g "Vorpal Sword"` | **2 failed** (desktop + mobile, retry #1 idem): `:109` `locator('a.ms-lista__linha').filter({ has: locator('.ms-lista__titulo').filter({ hasText: /^Vorpal Sword$/ }) })` → **element(s) not found** (o título agora é «Vorpal Sword (Espada vorpal)») — assinatura exata do REV40-01 do PT-20. |
| **E2E `18-pt2-traducao` (2 projetos: `desktop-1280x720` e `mobile-360x800`)** | `cd app\e2e && env -u PLAYWRIGHT_BROWSERS_PATH E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **14 passed (31,7 s)** — 7 testes × 2 projetos, 0 failures, 0 retries (3 corridas verdes seguidas: 32,1 s · 31,9 s · 31,7 s). Antes (HEAD `23657cb`): 12 passed · 2 failed. |
| Web (`app\web`) / Servidor (`app\server`) | — | **não rodados**: nenhum arquivo de `app\web`/`app\server` foi tocado (só o spec e2e e esta evidência). |

**Log real da corrida final (saída do Playwright, servidor efêmero próprio):**

```
[e2e] servidor em http://127.0.0.1:59798 (pid 3236) data=C:\Users\jonna\AppData\Local\Temp\mestral-e2e-qSBwzV campanha=52df2b71-c9dc-4f9f-b92d-0f374a7c3331 ficha=5246da76-3fb1-4316-87ec-37216b5447e6

Running 14 tests using 1 worker

[1/14] [desktop-1280x720] › tests\18-pt2-traducao.spec.mjs:16:3 › … busca em PT («caido») acha Prone (Caído) …
PT2 {"p":"desktop-1280x720","alturaSummary":44,"marcador":{"delta":15.9,"h":44,"display":"list-item"},"overflow":0,"h1":{"x":200,"w":880,"h":31},"pt":{"x":200,"w":880,"h":24},"summary":{"x":217,"w":846,"h":44},"tema":"claro"}
[2/14] [desktop-1280x720] › tests\18-pt2-traducao.spec.mjs:117:3 › … item sem tradução (Fighter, classe sem entrada no overlay) …
[3/14] [desktop-1280x720] › … magia da fase 2 (Fireball, nv 3) …
[4/14] [desktop-1280x720] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[5/14] [desktop-1280x720] › … monstro com special_abilities (aboleth) …
[6/14] [desktop-1280x720] › … Licença … sem logos
[7/14] [desktop-1280x720] › … «Exibir traduções» (REV15-04) …
PT2 toggle {"p":"desktop-1280x720","alvo":{"w":148,"h":44,"x":780}}
[8/14] [mobile-360x800] › … busca em PT («caido») … → PT2 {"p":"mobile-360x800",…,"overflow":0,…,"tema":"claro"}
[9/14] [mobile-360x800] › tests\18-pt2-traducao.spec.mjs:117:3 › … item sem tradução (Fighter, classe sem entrada no overlay) …
[10/14] [mobile-360x800] › … magia da fase 2 (Fireball, nv 3) …
[11/14] [mobile-360x800] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[12/14] [mobile-360x800] › … monstro com special_abilities (aboleth) …
[13/14] [mobile-360x800] › … Licença … sem logos
[14/14] [mobile-360x800] › … «Exibir traduções» (REV15-04) …
PT2 toggle {"p":"mobile-360x800","alvo":{"w":148,"h":44,"x":16}}
[e2e] teardown: servidor 3236 encerrado, dataDir C:\Users\jonna\AppData\Local\Temp\mestral-e2e-qSBwzV removido
  14 passed (31.7s)
```

**Log real da baseline (mesma máquina, spec do HEAD):**

```
[1/2] [desktop-1280x720] › tests\18-pt2-traducao-baseline.tmp.spec.mjs:102:3 › … item sem tradução (Vorpal Sword, item mágico M–Z sem entrada no overlay) …
[2/2] (retries) [desktop-1280x720] › … (retry #1)
  1) [desktop-1280x720] › … :102:3 › … item sem tradução (Vorpal Sword …)
    Error: expect(locator).toBeVisible() failed
    Locator: locator('a.ms-lista__linha').filter({ has: locator('.ms-lista__titulo').filter({ hasText: /^Vorpal Sword$/ }) }).first()
    Expected: visible
    Error: element(s) not found
      109 |     const linha = gmPage.locator('a.ms-lista__linha').filter({ has: gmPage.locator('.ms-lista__titulo', { hasText: /^Vorpal Sword$/ }) }).first()
[3/2] [mobile-360x800] › … (mesma falha no mobile)
```

**Observação de ambiente (real, encontrada nesta corrida):** `PLAYWRIGHT_BROWSERS_PATH` desta sessão aponta para `%LOCALAPPDATA%\hermes\tools` (só tem `chromium-1208`/`chromium-1254`), enquanto `@playwright/test 1.66.1` procura `chromium_headless_shell-1260` em `%LOCALAPPDATA%\ms-playwright` (existe: `chromium_headless_shell-1260`, `chromium-1260`). Corrido com `env -u PLAYWRIGHT_BROWSERS_PATH`; **nenhuma mudança de config/repo** por causa disso.

**O que o teste `:117` garante (2 projetos):** `buscar('fighter')` → linha com `.ms-lista__titulo` texto exato `Fighter`; `[lang="en"]` = `Fighter`; zero `.cat-nome-pt`; `mark.cat-realce` = `Fighter`; `.cat-tipo-rot` = `Classes`; `.ms-lista__meta` = `Dado de vida d10`; `href` = `/c/<cid>/biblioteca/catalogo/classes/fighter`; `buscar('guerreiro')` → status «14 resultados» e a mesma linha só com `Fighter` (sem `.cat-nome-pt`); ficha: `h1` `Fighter`, kicker `Classes · SRD 5.2.1`, «Texto do SRD (inglês)» visível, cartão com `Dado de vida d10`, zero `section.cat-pt` / `.cat-nome-pt-linha` / «Ver original em inglês», `p.sr-text[lang="en"]` visível, com `Fighter` e não vazio; overflow horizontal 0 nos dois viewports.

## 3 · Observações de escopo

- **Diff:** só `app\e2e\tests\18-pt2-traducao.spec.mjs` (`git diff --numstat` → `52 14`; 0 arquivos em `app\web`/`app\server`/`ux`). O bloco histórico do comentário (`:85-101`) foi mantido; entraram o comentário `FIX-E2E18b` (`:102-116`) e as asserções novas do Fighter.
- **Varredura:** `vorpal`/`Vorpal Sword` só aparecem no spec 18 (comentário histórico `:97-104`); nenhum outro spec/helper referencia o item.
- **OBSERVAÇÃO NOVA (pré-existente, fora do DESTINO) — a ficha de `classes` mostra o JSON do snapshot em «Texto do SRD (inglês)».** Medido no navegador real (log do teste, antes de virar asserção): `p.sr-text[lang="en"]` do `classes/fighter` tem **10.382 chars** e começa em `{\n  "index": "fighter",\n  "name": "Fighter",\n  "primary_ability": {…` — `textoSrd` (`app\web\src\screens\Biblioteca.jsx:76-130`) só tem o ramo monstro (`armor_class`/`actions`/`traits`/`special_abilities`/`hit_points`) e o genérico de `description`/`desc`/`entries` (fallback `JSON.stringify(record, null, 2)` em `:130`). Contagem por script sobre os 1.326 registros do snapshot (mesma regra do `textoSrd`): **103 registros caem no fallback** — `classes` **12/12** (JSON do 1º registro: 5.511 B), `backgrounds` **4/4** (1º: 3.206 B), `equipment` **87/182** (1º: 1.786 B); todas as outras categorias 0. **Não é causado por este card nem pela tradução** (independe do overlay) e nenhum teste assere isso hoje. Por isso o teste do Fighter **não** afirma «não JSON cru» (essa asserção segue nos casos de item mágico/magia do mesmo spec, onde o registro tem `desc` legível); o bloco do Fighter afirma que o cartão EN traz o registro (`Fighter`, não vazio) e que não há bloco PT. Sugestão para lane própria (UI do catálogo): ramo `classes` no `textoSrd` (hit die, habilidade primária, saving throws, proficiências, `class_levels`/features) para os 103 registros. Registrado no `kanban_comment` do card; **não** criei card (`kanban_create` proibido no card) e **não** toquei `app\web`.
- **`E2E_SKIP_BUILD=1`** como o card manda; `app\web\dist` é de 01/01 e nenhum arquivo de `app\web\src`/`app\server\src` é mais novo.
- **Worktree compartilhado (`dir`):** `git status --short` tinha **só** ` M app/e2e/tests/18-pt2-traducao.spec.mjs` no início e no fim; nenhum `node.exe` rodava; `.e2e-state.json` estava obsoleto (pid 27328 morto) e a corrida subiu servidor próprio (teardown encerrou pid 3236 e removeu o dataDir). A cópia temporária da baseline foi apagada (`git status` limpo). `app\e2e\test-results` é ignorado pelo git.
- **Não rodei** (fora do DESTINO): suíte e2e completa, `npm test` de servidor/web, lint do overlay — o card só pede a spec 18 (e o web se tocado). O CI do push (filho `t_582fcbae`) valida o restante.
- `web\` do original não lido; sem push; sem `kanban_create`; sem `kanban_block`; `app\server\`, `ux\` intocados.

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\traducao-srd\revisao-fase7c.md` → §1 (REV40-01 reaberto), §5 Observação 2 (12 passed · 2 failed em `:110`; sugestão `classes/fighter`; 120 registros só EN: classes 12, subclasses 12, subspecies 24, backgrounds 4, traits 68), §6 (HEAD `23657cb`).
- `app\e2e\tests\18-pt2-traducao.spec.mjs` → `:85-101` histórico (FIX-PT-C/FIX-R3(F)/FIX-E2E18, «Wish → Defender → Vorpal Sword»), `:102-116` comentário `FIX-E2E18b`, `:117-166` teste «item sem tradução (Fighter…)»; `:8-13` helper `buscar`; `:169-199` Fireball PT; `:219-246` Aboleth PT/EN.
- `app\server\catalog\pt-BR\catalog.pt-BR.json` → 1.206 entradas; **nenhuma** chave `classes/*` (`magic-items/` 277, `spells/` 339, `monsters/` 341, `equipment/` 182, …).
- `app\server\catalog\srd-5.2.1.json` → `categories.classes` (12; `fighter`: `index`, `name: "Fighter"`, `hit_die: 10`, `primary_ability`, `proficiencies`, `saving_throws`, `class_levels`, …).
- `app\server\src\catalog.js` → `catalogEntrySummary` (`:348-384`; `classes` → `` `Dado de vida d${record.hit_die}` ``), `scoreEntry`/`scoreEntryWithAliases` (`:310-345`), `searchCatalog` (`:386+`), `getCatalogEntry` (`:463+`).
- `app\server\src\routes\catalog.route.js:75-97` → `/api/catalog/entries/:type/:index` devolve `entry.i18n = null` quando não há overlay para o id.
- `app\server\test\catalog-i18n.test.js:120-160` → contrato «1.206 entradas, só os 9 prefixos» (sem `classes/`).
- `app\web\src\screens\Biblioteca.jsx` → `textoSrd` (`:76-130`; fallback `JSON.stringify` em `:130`), `realcar` (`:144-173`), lista (`:330-363`), ficha (`:411-451`).
- `app\server\src\rulesets\dnd5e-2024\catalog-data.js:28-40` → `CATALOG_TYPES` (`classes` → label `Classes`).
- `evidencia\pos-fase-b\fix-e2e18.md` → formato e histórico do ciclo anterior (Defender → Vorpal Sword, REV40-01 do PT-18).
