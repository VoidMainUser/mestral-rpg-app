# Evidência — FIX-PT-B · Ajustes do PT-4 no frontend — REV15-02 (web), REV15-04 (toggle), REV15-05

**Card:** FIX-PT-B (`t_24947b85`) · **Data:** 2026-12-31
**Revisão de origem:** `app\docs\fase-b\traducao-srd\revisao-fase1.md` (PT-4, `t_ba66c1e6`, commit `1a894ce`, HEAD revisado `c441e3f`) — 0 B / 4 A / 4 P.
**Handoff de entrada:** comment do FIX-PT-A (`t_9dc81e78`, commit `374982f`) — texto novo de `SRD_MODIFICATIONS` e a instrução de `/licenca`.
**HEAD de partida:** `374982f` (`fix(server): ajustes da revisao PT-4 (testes, licenca, lint de invariantes)`). Entre o pai e este commit entrou no workspace, de outro card, `a478432` (`docs(review): revisao do IB4 (topo no app)` — só adiciona `app\docs\fase-b\revisao-ib4-topo.md`, não toca no meu destino); o commit deste card é `f77d200` (HEAD local).
**DESTINO editado:** `app\web\src\traducoes.js` (novo), `app\web\src\screens\Biblioteca.jsx`, `app\web\src\screens\Publicas.jsx`, `app\web\src\styles\app.css`, `app\web\test\pt2-catalogo.test.jsx`, `app\e2e\tests\18-pt2-traducao.spec.mjs`, `evidencia\pos-fase-b\fixpt-b.md` (este arquivo).
**Não tocado:** `app\server\` (FIX-PT-A), `web\` do original (não lido), snapshot/manifesto; sem `kanban_create`; **sem push**.

## 1 · Achados → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV15-04** (Atrito — decisão do dono: implementar) — preferência local «exibir traduções» (proposta §4/§10 item 3) não existia. | Novo módulo `traducoes.js` (espelho de `theme.js`): chave `mestral.traducoes` em `localStorage`, `lerTraducoes()` com **padrão LIGADO** (só `'off'` desliga), `definirTraducoes()` (grava `'on'`/`'off'` e notifica), `assinarTraducoes()` + `storage` para sincronizar outra aba. UI: `ToggleTraducoes` em `Biblioteca.jsx` — `<label>` «Exibir traduções» + input real `type=checkbox role=switch` (opacity 0, **cobre a linha inteira**: alvo 148×44 px, focável) + trilha/polegar decorativos `aria-hidden` (sem pointer-events), foco na trilha via `:focus-visible + .cat-traducoes__trilha`, ajuda ligada por `aria-describedby` (`useId`). Colocado no **cabeçalho do Catálogo** (`.cab-tela`, `.cab-tela__acoes`) e na **ficha** (`RegistroCatalogo`, logo após o `h1`), então é achável e reversível nos dois lugares. Comportamento: **ligado** → «Prone (Caído)» na lista e cartão PT-BR + `Ver original em inglês` na ficha (como hoje); **desligado** → lista omite `(nomePt)` (só o EN em `lang="en"`), ficha usa o cartão EN atual (`Texto do SRD (inglês)`) sem subtítulo PT nem `.cat-pt`. A busca continua no índice EN+PT do servidor (só a exibição fica EN). Só tokens nos 2 temas, sem hex novo. | `app\web\src\traducoes.js` (novo, 40 linhas); `app\web\src\screens\Biblioteca.jsx:9,204-236` (hook + toggle), `:241,269` (Catalogo), `:331` (lista), `:356,397-400,412` (ficha); `app\web\src\styles\app.css:341-356` | `app\web\test\pt2-catalogo.test.jsx:314-389` (3 testes: padrão ligado/switch acessível; desligado grava `'off'`, omite PT, persiste ao remontar e religar volta a «Prone (Caído)»; ficha desligada = cartão EN, religar traz o cartão PT); contrato CSS `:303-311`; e2e `18-pt2-traducao.spec.mjs:149-205` |
| **REV15-02 (web)** (Atrito) — `/licenca` mostrava texto próprio fixo e não renderizava `dados.modifications` (`Publicas.jsx:359-363`). | `Licenca` lê `dados.modifications` (string, `trim`; só fallback se vazio/ausente) e o renderiza **integral** na seção «Alterações ao SRD (CC BY 4.0)» num `<p data-modificacoes>`; o cartão próprio anterior virou o **fallback** (mantido texto a texto). Crédito (`attribution`) e links `licenseUrl`/`licenseLegalUrl` intactos; 0 imagens. Texto novo vem da API (FIX-PT-A, `catalog-license.js:8-9`). | `app\web\src\screens\Publicas.jsx:341-345` (leitura) e `:363-377` (render + fallback) | `app\web\test\pt2-catalogo.test.jsx:235` (fixture atualizado para o texto novo), `:238-267` (parágrafo = `modifications` integral; sem texto fixo nem «nenhum texto do SRD foi traduzido ou alterado»), `:269-278` (fallback com `modifications` vazio); e2e `18-pt2-traducao.spec.mjs:119-146` (`[data-modificacoes]`, frase nova) |
| **REV15-05** (Polimento) — `.cat-origem > summary{display:flex}` eliminava o marcador nativo do `<details>` (delta 0 px). | `display: list-item` (mantém `min-height: 44px`, padding vertical 10 px, foco e alvo de clique) + `summary::marker` na cor primária. Re-medido no Chromium real: **delta do texto 15,9 px** (marcador presente) e **44 px de altura** nos dois viewports. | `app\web\src\styles\app.css:336-338` | Contrato CSS `app\web\test\pt2-catalogo.test.jsx:291-301` (exige `display:list-item`, proíbe `display:flex`); e2e `18-pt2-traducao.spec.mjs:66-76` (delta ≥ 8, h ≥ 44, `display` computado `list-item`) |

## 2 · Testes — execução real (esta máquina, 2026-12-31)

| Suíte | Comando | Resultado |
|---|---|---|
| Web (Vitest/jsdom 5.1.2) | `cd app\web && npm test` | **21 arquivos · 220/220** (5,5 s) — baseline 215/215 (+5: 3 toggle, 1 fallback da Licença, 1 contrato CSS do toggle) |
| Web (só o arquivo PT) | `cd app\web && npx vitest run test/pt2-catalogo.test.jsx` | **13/13** (2,1 s) |
| Build | `cd app\web && npm run build` | ok — `pwa-build: sw.js versão 8fd6e1dd697f · 30 arquivos no precache` |
| E2E `18-pt2-traducao` (2 projetos) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **10 passed em 24,2 s** (1280×720 e 360×800; 0 retries) |
| Servidor (não tocado) | `cd app\server && npm test` | **229/229** (7,6 s) — confirma que o FIX-PT-A segue verde |

**Medições reais da spec 18 (console do Playwright):**

- `desktop-1280x720`: `alturaSummary 44`, `marcador {delta: 15.9, h: 44, display: "list-item"}`, `summary {x: 217, w: 846, h: 44}`, `overflow 0`, tema `claro`; toggle `alvo {w: 148, h: 44, x: 780}`.
- `mobile-360x800`: `alturaSummary 44`, `marcador {delta: 15.9, h: 44, display: "list-item"}`, `summary {x: 33, w: 294, h: 44}`, `overflow 0`, tema `claro`; toggle `alvo {w: 148, h: 44, x: 16}`.

**Nota de depuração (para re-review):** a primeira rodada da spec 18 falhou no `getByRole('switch').click()` porque o `role=switch` (input `opacity:0`) ficava atrás de um ancestral com `pointer-events:none`. Corrigido na fonte: o input cobre a linha toda (`position:absolute; inset:0; width/height:100%; pointer-events:auto`) e só a trilha/polegar decorativos ficam sem eventos; sonda de hit-test em Chromium confirmou que o centro do label, o texto e a trilha retornam o `INPUT`. A spec passou 10/10 depois disso.

## 3 · Observações de escopo

- `app\server\` não foi tocado; o `SRD_MODIFICATIONS` novo (commit `374982f`, FIX-PT-A) é lido pela página via `/api/catalog/license` — o fixture `pt2-catalogo.test.jsx:235` agora fixa o texto novo.
- Toggle: preferência por aparelho (`localStorage`), **padrão ligado** (ausente = ligado), mesmo padrão do tema (`mestral.tema`); não há campo novo na API (o `i18n`/`nomePt` continuam chegando do servidor; a preferência só controla a exibição).
- `web\` do original não lido; sem push; `git status` limpo dos meus após o commit local.
- Suíte e2e completa (164 testes) não foi reexecutada — só a spec 18 (destino deste card), como o card permite.

## SOURCES (NAVEGAÇÃO — EVIDÊNCIA)

- `app\docs\fase-b\traducao-srd\revisao-fase1.md` → REV15-02/04/05 (achados e correções mínimas).
- `app\docs\fase-b\traducao-srd\proposta.md` → §4 UI (`:120` preferência local), §7 legal (`:179-180`), §10 fase 1 (`:221-222`).
- `app\web\src\traducoes.js` → `lerTraducoes`/`definirTraducoes`/`assinarTraducoes`, chave `mestral.traducoes`.
- `app\web\src\screens\Biblioteca.jsx` → `useTraducoes`, `ToggleTraducoes`, Catalogo (cabeçalho + lista), RegistroCatalogo (ficha).
- `app\web\src\screens\Publicas.jsx` → `Licenca` renderiza `dados.modifications` + fallback.
- `app\web\src\styles\app.css` → `summary` `display:list-item` e bloco do toggle.
- `app\web\test\pt2-catalogo.test.jsx` → fixture novo, fallback, toggle on/off/persistência, contratos CSS.
- `app\e2e\tests\18-pt2-traducao.spec.mjs` → 10 testes (marcador 15,9 px/44 px, Licença `[data-modificacoes]`, toggle + reload).
- `app\server\src\catalog-license.js` → `SRD_MODIFICATIONS` novo (FIX-PT-A, somente leitura).