# Evidência — FIX-IB4 · Ajustes do R18 no IB4 — REV20-01 (e2e de tema em /conta e /campanhas), REV20-02, REV20-03

**Card:** FIX-IB4 (`t_61d8bd5b`) · **Data:** 2026-12-31
**Revisão de origem:** `app\docs\fase-b\revisao-ib4-topo.md` (R18, `t_679b764a`, commit `a478432`, HEAD revisado `b81b2d5`) — 0 B / 1 Atrito / 2 Polimentos.
**HEAD de partida:** `8ada7ce` (`fix(web): ajustes da revisao PT-4 (toggle de traducao, licenca via modifications, summary)`, FIX-PT-B — pai deste card).
**DESTINO editado:** `app\e2e\tests\17-icones-topo.spec.mjs`, `app\web\src\styles\topo.css`, `evidencia\pos-fase-b\ib4-icones-web.md`, `evidencia\pos-fase-b\fixib4-r18.md` (este arquivo).
**Não tocado:** `app\server\`, `web\` do original (não lido), artefatos `ux\`; sem `kanban_create`; **sem push**.

## 1 · Achados → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV20-01** (Atrito) — o e2e não trocava o tema em `/conta` nem no shell público (`/campanhas`); a evidência do IB4 lia como cobertura onde não era. | **5º teste** em `17-icones-topo.spec.mjs` (gm, 2 projetos: desktop 1280×720 e mobile 360×800), em `/conta` (`header.ms-auth-topo`) e `/campanhas` (`header.pub-cab`): exatamente **1** `button[data-btn-tema]` naquele header, rect **44×44**, `aria-label="Mudar para o tema claro"`, `title="Tema escuro — toque para claro"`, `use[href="#i-lua"]`, sem `aria-pressed`, **0** `[aria-label="Ajuda"]` e **0** `[aria-label="Configurações da campanha"]`, `overflow ≤ 1`; clique → `html[data-tema="claro"]`, `localStorage['mestral.tema']="claro"`, `#i-sol`, `aria-label`/`title` de ação, sem navegar (`pathname` igual), `overflow ≤ 1`; segundo clique → escuro (`data-tema` removido, `mestral.tema="escuro"`, `#i-lua`, rótulos de volta). Também ampliado o **teste 2** (opcional sugerido pelo R18): ⚙ `aria-current="page"` também em `/c/:id/campanha/convites` e `/c/:id/campanha/ajustes` (antes só na unidade), com o `?` não atual. Evidência corrigida: a linha TO-07 (antes `ib4-icones-web.md:57`) agora diz que o e2e 12 passa **sem exercitar** o tema e aponta o teste 5. | `app\e2e\tests\17-icones-topo.spec.mjs:147-158` (teste 2, convites/ajustes) e `:160-236` (teste 5); `evidencia\pos-fase-b\ib4-icones-web.md:57` | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/17-icones-topo.spec.mjs` → **10 passed (5 testes × 2 projetos) em 24,2 s**, 0 retries |
| **REV20-02** (Polimento) — `topo.css:76` `.ms-auth-topo .pub-tema{margin-left:0}` era ramo morto (a `:77` sobrescrevia com `auto`). | Linha 76 reduzida a `.pub-cab .pub-tema{ margin-left: 0; }` e linha 77 mantida `.ms-auth-topo .pub-tema{ margin-left: auto; }` — exatamente a correção mínima do R18, sem mudança de pixels (o `margin-left: 0px` do `.pub-cab` e o `auto` do auth seguem, medido no teste 5: botão em x **1220** / **300**). | `app\web\src\styles\topo.css:76-77` | `cd app\web && npm test` → **21 arquivos · 220/220** (5,5 s; inclui os contratos CSS de `ib4-topo.test.jsx`) |
| **REV20-03** (Polimento) — a evidência citava `Shells.jsx:25` (hoje `AnuncioTema`), quando o `title` literal está em `Shells.jsx:55`. | Linha 17 corrigida para «literal única do IB1, hoje em `Shells.jsx:55`». Conferido: é a única referência de linha desatualizada neste arquivo (as demais citadas pelo R18 seguem válidas). | `evidencia\pos-fase-b\ib4-icones-web.md:17` | leitura direta de `app\web\src\components\Shells.jsx:44-62` (`BotaoTema`; `title` em `:55`; `AnuncioTema` em `:25-40`) |

## 2 · Testes — execução real (esta máquina, 2026-12-31)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (Vitest/jsdom 5.1.2) | `cd app\web && npm test` | **21 arquivos · 220/220** (5,57 s) — baseline 220/220, nada quebrou com a troca do seletor no `topo.css` |
| Build | `cd app\web && npm run build` | ok — `dist/assets/index-BENUWTHf.js 275.54 kB`, `pwa-build: sw.js versão cbb7c5ad9261 · 30 arquivos no precache` |
| E2E `17-icones-topo` (2 projetos) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/17-icones-topo.spec.mjs` | **10 passed em 24,2 s** (5 testes × 2 projetos; 0 falhas, 0 retries) |
| Servidor | não tocado | — |

**Medições reais da spec 17 (console do Playwright, linha `IB4TEMA`):**

- `desktop-1280x720`: `/conta` → botão `x 1220, y 6, w 44, h 44`, `#i-lua`, «Mudar para o tema claro», `title` «Tema escuro — toque para claro», `overflow 0`, `ajuda 0`, `config 0`; `/campanhas` → idêntico (`x 1220`, 44×44, `overflow 0`, `ajuda 0`, `config 0`).
- `mobile-360x800`: `/conta` → `x 300, y 6, w 44, h 44`, `#i-lua`, mesmo `aria-label`/`title`, `overflow 0`, `ajuda 0`, `config 0`; `/campanhas` → idêntico (`x 300`).
- Teste 1 (`IB4TOPO`, inalterado): desktop cab 1280×56, alvos x 16/1116/1168/1220, gaps 8/8, overflow 0; mobile cab 360×56, alvos x 8/204/256/308, gaps 8/8, overflow 0; glifos lua 16×16, `?` 19×19, ⚙ 20×20.

## 3 · Observações de escopo

- `12-conta-membros-sessao-og.spec.mjs` **não foi editado**: o teste 5 cobre `/conta` na spec 17 sem conta nova (usa `gmPage`), como sugerido pelo R18.
- `topo.css:76-77`: o artefato `ux\25-barra-topo-icones-ui\css\extensoes-topo.css` mantém o par antigo (é o delta do IB2, fora do destino deste card); `app\web\src\styles\topo.css` é a única fonte do app.
- `app\server\` não tocado; suíte completa do e2e não foi rodada (fica para o card de deploy, conforme o card); `web\` do original não lido; sem push; `git status` limpo dos meus após o commit local.

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\revisao-ib4-topo.md` → REV20-01 (`:23-29`), REV20-02 (`:31-38`), REV20-03 (`:40-42`).
- `app\e2e\tests\17-icones-topo.spec.mjs` → 5 testes × 2 projetos (teste 2 com convites/ajustes; teste 5 `/conta` + `/campanhas`).
- `app\web\src\styles\topo.css` → C70 (`:73-77`): `.pub-cab .pub-tema` e `.ms-auth-topo .pub-tema` separados.
- `app\web\src\components\Shells.jsx` → `BotaoTema` (`:44-62`; `title` em `:55`), `PublicShell` (`:64-82`).
- `app\web\src\components\auth.jsx` → `AuthShell` (`:8-54`; `header.ms-auth-topo` com `BotaoTema` em `:29`).
- `app\web\src\screens\Publicas.jsx` → `Campanhas` (heading «Minhas campanhas», `:503-508`).
- `evidencia\pos-fase-b\ib4-icones-web.md` → `:17` (Shells.jsx:55), `:57` (TO-07 corrigido).
