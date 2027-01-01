# Evidência — FIX-PT-C · e2e 18 pós-fase 2: «sem tradução» usa magia nv 9 (wish) + bloco PT do fireball — REV21-01

**Card:** FIX-PT-C (`t_7f65cc3d`) · **Data:** 2027-01-01
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase2.md` (PT-6, `t_0b02058a`, commit `30fd786`) — **REV21-01 (Atrito)**.
**Handoff de entrada:** nenhum comment — o card veio direto da revisão PT-6 (pai `t_26652e4e`/RL2, commit `9229808`).
**HEAD de partida:** `9229808` (`feat(web): rotulo da rolagem no feed`).
**DESTINO editado:** `app\e2e\tests\18-pt2-traducao.spec.mjs` + `evidencia\pos-fase-b\fixpt-c.md` (este arquivo).
**Não tocado:** `app\server\` (inclui `catalog.pt-BR.json`, `srd-5.2.1.json`, `src/`), `app\web\`, `ux\`, `web\` do original (não lido); sem `kanban_create`; **sem push** (commit local).

## 1 · Achado → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV21-01** (Atrito) — `tests/18-pt2-traducao.spec.mjs:85-105` fixava `spells/fireball` como «item sem tradução» (`:100` espera «Texto do SRD (inglês)»; `:101-103` zero `section.cat-pt` / `.cat-nome-pt-linha` / «Ver original em inglês»). No HEAD `spells/fireball` **tem** `i18n` (fase 2, PT-5: `descricaoPt` + `campos.higher_level`) → **2 failed** (desktop + mobile) e o job `e2e` do CI reprovaria no próximo push. | O teste «item sem tradução» passou a usar **`Wish`** (`spells/wish`, magia nv 9, **fora da fase 2** — não está no `catalog.pt-BR.json`: 198 entradas, 183 `spells/*` com `level ≤ 3`; `getCatalogEntry('spells','wish')` **não tem** chave `i18n`). Asserções de ausência mantidas (zero `section.cat-pt`, `.cat-nome-pt-linha`, «Ver original em inglês»; heading «Texto do SRD (inglês)») + o EN legível do SRD (`Wish is the mightiest spell a mortal can cast.`, não JSON cru) + `href` canônico `/c/<cid>/biblioteca/catalogo/spells/wish` + overflow 0. | `app\e2e\tests\18-pt2-traducao.spec.mjs:85-115` | e2e `18` teste `:88` (2 projetos) |
| **REV21-01 (parte opcional, recomendada)** — sem cobertura e2e do atual `fireball` PT depois da fase 2. | Novo bloco curto para o `fireball`: busca `fireball`, nome canônico EN na lista (`[lang="en"]` = `Fireball`, realce em `mark.cat-realce`), ficha com `h1` `Fireball`, cartão `section.cat-pt` visível com selo `PT-BR` + heading «Tradução de apoio», bloco «Descrição (PT-BR)» (texto PT), bloco **«Nível superior (higher_level)»** (vindo de `i18n.campos.higher_level` = `Biblioteca.jsx:165,188-196`) com o texto PT, e o original EN em `details.cat-origem` («Ver original em inglês» → abre e fica visível; `A bright streak flashes…`). | `app\e2e\tests\18-pt2-traducao.spec.mjs:117-148` | e2e `18` teste `:117` (2 projetos) |

**Conferência de fonte (somente leitura, probe `node` sobre `app/server/src/catalog.js`):**

- `catalog.pt-BR.json`: 198 entradas; `spells/*` = 183 (nv 0–3); **`spells/wish` ausente** → `getCatalogEntry('spells','wish')` devolve `{index:'wish', name:'Wish', level:9, …}` **sem** `i18n`.
- `getCatalogEntry('spells','fireball').i18n` = `{locale:'pt-BR', descricaoPt:'Um feixe brilhante relampeja…', campos:{higher_level:'O dano aumenta em 1d6 para cada nível de espaço de magia acima de 3.'}}` — **sem `nomePt`** (as 7 canônicas sem nome PT: `fireball, shield, magic-missile, fire-bolt, cure-wounds, shillelagh, hex`, conforme `glossario.json` `regras.fase2`), então o bloco PT do fireball **não** tem subtítulo `.cat-nome-pt-linha` e a lista não mostra «(…)» — o teste reflete isso.
- `searchCatalog({q:'wish', limit:50})` → **total 17**, 1º resultado **`spells/wish` Wish (nome exato)**; 2º `magic-items/ring-of-three-wishes` (casa por substring «Wish» em «Wishes» — por isso o locator da linha usa `filter({ has: .ms-lista__titulo hasText /^Wish$/ })`).
- `textoSrd()` (`Biblioteca.jsx:76-119`) do `wish` devolve `description` (EN) → «Wish is the mightiest spell a mortal can cast.»; para `fireball`, o EN de `details.cat-origem` traz `A bright streak flashes…` (o `higher_level` EN não entra no `textoSrd`, só no record cru).
- **Nada em `app\server` nem em `app\web` precisou mudar** (overlay lido dinamicamente: `catalog.js:427`, `Biblioteca.jsx:164-198, :412-427`).

## 2 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| E2E `18-pt2-traducao` (2 projetos: `desktop-1280x720` e `mobile-360x800`) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **12 passed (27,7 s)** — 6 testes × 2 projetos, 0 retries (antes: 5×2 = 10; +1 teste novo do fireball). Antes da troca, o «item sem tradução» (Fireball) dava 2 failed em `:100` (PT-6). |
| Web / Servidor | — | **não rodados**: `app\web` e `app\server` não foram tocados neste card (o card só pede `npm test` do web se tocar web; a suíte e2e completa não é executada por instrução do card — outro worker pode estar usando o servidor efêmero). |

**Log real da corrida (resumo do console do Playwright):**

```
[e2e] servidor em http://127.0.0.1:50478 (pid 11376) data=C:\Users\jonna\AppData\Local\Temp\mestral-e2e-cIgH1Z campanha=da88d195-… ficha=466834c2-…
Running 12 tests using 1 worker
[1/12] [desktop-1280x720] › … busca em PT («caido») acha Prone (Caído) …   → PT2 {"p":"desktop-1280x720","alturaSummary":44,"marcador":{"delta":15.9,"h":44,"display":"list-item"},"overflow":0,…,"tema":"claro"}
[2/12] [desktop-1280x720] › … item sem tradução (Wish, magia nv 9 fora da fase 2) …
[3/12] [desktop-1280x720] › … magia da fase 2 (Fireball, nv 3) mostra o cartão PT-BR com «Nível superior (higher_level)» …
[4/12] [desktop-1280x720] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[5/12] [desktop-1280x720] › … Licença: mantém o crédito, indica a alteração …
[6/12] [desktop-1280x720] › … «Exibir traduções» (REV15-04) …   → PT2 toggle {"p":"desktop-1280x720","alvo":{"w":148,"h":44,"x":780}}
[7/12] [mobile-360x800] › … busca em PT («caido») …   → PT2 {"p":"mobile-360x800","alturaSummary":44,"marcador":{"delta":15.9,"h":44,"display":"list-item"},"overflow":0,…,"tema":"claro"}
[8/12] [mobile-360x800] › … item sem tradução (Wish, magia nv 9 fora da fase 2) …
[9/12] [mobile-360x800] › … magia da fase 2 (Fireball, nv 3) …
[10/12] [mobile-360x800] › … busca por outro termo em PT («cego») acha Blinded (Cego)
[11/12] [mobile-360x800] › … Licença …
[12/12] [mobile-360x800] › … «Exibir traduções» (REV15-04) …   → PT2 toggle {"p":"mobile-360x800","alvo":{"w":148,"h":44,"x":16}}
[e2e] teardown: servidor 11376 encerrado, dataDir …\mestral-e2e-cIgH1Z removido
  12 passed (27.7s)
```

**O que cada teste novo garante (asserções):**

- **Wish (`:88`)**: `buscar('wish')` → 1º item com `.ms-lista__titulo` texto exato `Wish` (`hasText /^Wish$/`); `titulo [lang="en"]` = `Wish`; zero `.cat-nome-pt`; `mark.cat-realce` = `Wish`; `href` = `/c/<cid>/biblioteca/catalogo/spells/wish`; ficha: `h1` `Wish`, heading «Texto do SRD (inglês)» visível, **zero** `section.cat-pt`, **zero** `.cat-nome-pt-linha`, **zero** «Ver original em inglês», EN `p.sr-text[lang="en"]` contém «Wish is the mightiest spell a mortal can cast.» e não começa com `{`; `expectNoHorizontalOverflow`.
- **Fireball (`:117`)**: `buscar('fireball')` → linha `Fireball`; `.ms-lista__titulo [lang="en"]` = `Fireball`; `mark.cat-realce` = `Fireball`; ficha: `h1` = `Fireball`; `section.cat-pt` **visível**; heading /Tradução de apoio/; selo `.cat-selo-pt` = `PT-BR`; heading `Descrição (PT-BR)`; texto PT «Um feixe brilhante relampeja de você»; heading `Nível superior (higher_level)`; texto PT «O dano aumenta em 1d6 para cada nível de espaço de magia acima de 3.»; `details.cat-origem > summary` = «Ver original em inglês»; `[lang="en"]` contém «A bright streak flashes»; clicar no summary → EN visível; `expectNoHorizontalOverflow`.

## 3 · Observações de escopo

- Só `app\e2e\tests\18-pt2-traducao.spec.mjs` mudou no produto (linhas 85-116 substituídas/ampliadas + 117-148 novas; +49 −6 no `git diff --numstat`). **Nenhuma mudança em `app\web`** → `npm test` do web não foi executado (critério do card: só se tocar web).
- Varredura: nenhum outro spec e2e nem helper referencia `fireball` como «sem tradução» (`grep -rn "fireball|Fireball|spells/wish|sem tradução" app/e2e/tests app/e2e/helpers` → só o `18-pt2-traducao.spec.mjs`).
- `E2E_SKIP_BUILD=1` usado como o card manda; `app\web\dist\index.html` é de 31/12 23:58 (posterior à última alteração de `src/` 23:56) → dist fresco, sem rebuild necessário.
- WIP de outros cards no worktree (13-exclusao, 16-rolagem, `main.jsx`, `viewport.js`, `package*.json`, `ux/28-sessions/`) **não** foi commitado nem tocado; o commit deste card leva só o spec 18 + esta evidência.
- `web\` do original não lido; sem push; sem `kanban_create`; `app\server\`, `ux\` intocados.

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\traducao-srd\revisao-fase2.md` → §2 `REV21-01` (achado, prova dos 2 failed em `:100`, correção mínima e bloco opcional do fireball).
- `app\e2e\tests\18-pt2-traducao.spec.mjs` → `:85-115` (Wish, sem tradução) e `:117-148` (Fireball PT + `higher_level`); helpers `buscar` (`:8-13`) e `expectNoHorizontalOverflow`.
- `app\server\catalog\pt-BR\catalog.pt-BR.json` → 198 entradas; `spells/*` 183 (nv 0–3); `spells/wish` **ausente**; `spells/fireball` = `descricaoPt` + `campos.higher_level` (sem `nomePt`).
- `app\server\src\catalog.js` → `searchCatalog` (`:341-416`, score por nome antes de resumo), `getCatalogEntry` (`:418-428`, `applyOverlayEntry`).
- `app\server\src\routes\catalog.route.js:75-101` → `entry.i18n` aditivo (`null` sem overlay) e `entry.record` = snapshot EN.
- `app\web\src\screens\Biblioteca.jsx` → `textoSrd` (`:76-119`), `ROTULO_CAMPO_PT.higher_level` (`:165`), `blocosPt` (`:183-198`), cartão PT / `Texto do SRD (inglês)` (`:412-434`), `details.cat-origem` (`:422-425`).
- `app\web\src\styles\app.css` → `summary{display:list-item}` (FIX-PT-B/REV15-05) — coberto pela spec 18 teste `:16`.
- `evidencia\pos-fase-b\fixpt-b.md` → formato da evidência anterior (FIX-PT-B) e histórico do toggle/Licença.
