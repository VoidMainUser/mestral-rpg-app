# Evidência — RL2 · Rótulo da rolagem no feed/Mesa + envio quando há origem (web)

**Card:** RL2 (`t_26652e4e`) · **Data:** 2026-12-31 · **Depende de:** RL1 (`t_162ae5f3`, commit `dab1616`)
**DESTINO editado:** `app\web\src\components\feed.jsx`, `app\web\src\context\CampaignContext.jsx`, `app\web\src\screens\Ficha.jsx`, `app\web\src\styles\ds.css`, `app\web\test\feed.test.jsx`, `app\web\test\rl2-rotulo.test.jsx` (novo), `app\e2e\tests\04-ficha-vd.spec.mjs`, `evidencia\pos-fase-b\rl2-roll-label.md` (este arquivo).
**Não tocado:** `app\server\` (RL1), `web\` do original (não lido), `app\web\src\main.jsx` / `app\e2e\tests\13-exclusao.spec.mjs` / `16-rolagem.spec.mjs` / `app\server\catalog\` (WIP de outros cards, deixados como estão); sem `kanban_create`; commit local, sem push.

## 1 · Contrato do RL1 consumido

- Evento `roll`: `event.payload.label?` (string ≤60 já sanitizada) — **a chave não existe** quando não há rótulo (`'label' in payload === false`). Feed HTTP (`GET /events`) e frame WS trazem o mesmo `payload`; audiência inalterada (public = todos, gm = só GM).
- `POST /api/campaigns/:campaignId/rolls`: `label` opcional no corpo; vazio/`null` = sem rótulo; `> 60` ou não-string → `400 invalid_input`.

## 2 · Exibição no feed/Mesa (`feed.jsx` + `ds.css`)

- `EventoCard` (tipo `roll`): `const rotulo = typeof p.label === 'string' && p.label.trim() ? p.label : null`.
  - **com rótulo:** `<p className="ms-evento__titulo ms-rolagem__rotulo" lang="pt-BR">{rotulo}</p>` logo depois do cabeçalho e **antes** da equação — mesmo desenho dos títulos de nota/sessão (`ms-evento__titulo` + `font-weight: var(--peso-forte)`, `color: var(--cor-texto)`), com `overflow-wrap: anywhere` para 60 chars a 360 px. O `lang="pt-BR"` marca o texto digitado pelo usuário (não é traduzido nem passa pelo overlay PT; React escapa HTML).
  - **sem rótulo (ou só espaços):** nada é renderizado — `article.ms-evento--rolagem` fica idêntico ao de antes (sem `.ms-evento__titulo`, sem `.ms-rolagem__rotulo`).
  - **Formato do resultado intacto:** `EqRolagem` (expressão, descartado, mantido, total), selos Vantagem/Desvantagem/Crítico/Falha crítica/Privada e veredito (`Passou · CD N` / `Sem CD · Total N`) não mudaram de posição nem de texto.
- `PendenteCard` (rolagem na fila offline): quando `item.payload.label` existe, mostra `<b lang="pt-BR">{label}</b> · Rolagem …` antes da expressão.
- CSS: uma regra nova em `ds.css` (`.ms-evento--rolagem .ms-rolagem__rotulo`), só com tokens de tema → os 2 temas herdam da mesma fonte; contraste `--cor-texto` sobre `--cor-superficie-1` já é coberto pelo teste de contraste AA (escuro e claro).
- `aria`: o texto do rótulo é lido normalmente pelo leitor de tela (é `<p>` textual dentro do `<article>`, como os títulos de handout/nota/sessão); nenhum `aria-hidden`, nenhum papel novo, nenhuma mudança nos selos/veredito.

## 3 · Envio quando há origem do rótulo

- **Origem existente encontrada:** `app\web\src\screens\Ficha.jsx` — `LinhaRolagem` (6 salvaguardas «Salvaguarda de Força»…, 18 perícias «Atletismo»…), botões «Acerto · <arma>» e «Dano · <arma>», todos já chamam `rolar(expression, rotulo)`.
- **Antes:** `rolar()` chamava `camp.rolar({ expression, dc: cd, visibility: 'public' })` — o `rotulo` só ia para o toast. **Agora:** `camp.rolar({ expression, dc: cd, visibility: 'public', label: rotulo })`.
- **`CampaignContext.jsx`:**
  - novo `labelRolagem(valor)` exportado (espelha o servidor: remove `[\r\n\t\0]`, `trim`, vazio/não-string → `null`, corta em `ROTULO_MAX = 60` para nunca virar `400` — ex.: «Acerto · <arma>» com nome longo);
  - `rolar({ expression, dc, visibility, label })`: monta `base = { expression, dc, visibility, ...(rotulo ? { label: rotulo } : {}) }`; **sem rótulo o corpo não tem a chave `label`** (idêntico ao de antes);
  - fila offline: o item `rolagem` guarda `base` (com `label` quando há); `drenar` reenvia `label: labelRolagem(item.payload.label)` no replay, mantendo `requestId` (idempotência do RL1);
  - `drenar` (replay) também omite `label` quando a fila não tem rótulo.
- **Mesa (Compositor) / rolagem manual:** não há contexto de origem (o usuário digita só a expressão) → continua sem rótulo; o cartão só exibe quando o evento traz `payload.label`. Nenhum campo novo na Mesa.
- **Teste de morte / Combate:** não passam por `…/rolls` (rotas próprias, payload sem `label`) → intocados.

## 4 · Testes (executados de verdade)

- **`cd app\web && npm test` → 24 arquivos · 241/241** (base 23 · 230; **+11**: +5 em `feed.test.jsx`, +6 em `rl2-rotulo.test.jsx` novo).
  - `feed.test.jsx` (13/13) — novos:
    1. rolagem com `label: 'Furtividade'`: mostra o título (classes `ms-evento__titulo ms-rolagem__rotulo`, `lang="pt-BR"`), antes da equação, e mantém `6 (descartado)`, `17`, `Vantagem`, `Passou · CD 15`;
    2. sem rótulo: nenhum `.ms-rolagem__rotulo`/`.ms-evento__titulo`, veredito igual ao de hoje;
    3. `label` só com espaços → não vira título;
    4. `label: 'Percepção <b>×</b>'` → texto literal, nenhum `<b>` injetado;
    5. `PendenteCard` da fila mostra `Atletismo` + `1d20+3`.
  - `rl2-rotulo.test.jsx` (6/6) — novos:
    1. `labelRolagem` sanitiza como o servidor (`'\t Furti\r\nvidade\0'` → `'Furtividade'`; vazio/espaços/`null`/número → `null`);
    2. corta em 60 (nunca `400` por tamanho);
    3. `CampaignProvider`: `rolar({ label: 'Furtividade' })` → POST `…/rolls` com `{ expression, dc, visibility, label, requestId }` e total lido normal;
    4. `rolar()` sem `label` → corpo só com `dc, expression, requestId, visibility` (sem a chave `label`);
    5. `label` só com espaços/controle → corpo sem `label`;
    6. offline (`onLine=false`): item da fila guarda `label`; ao voltar a conexão (`online`) o replay manda o mesmo `requestId` e o `label`.
- **E2E (`app\e2e`, `tests/04-ficha-vd.spec.mjs`, build do `app\web` feito pelo global-setup):**
  - desktop-1280x720 → **5/5 passed** (12.2 s); mobile-360x800 (`E2E_SKIP_BUILD=1`) → **5/5 passed** (9.6 s).
  - «ficha semeada abre com PV/CA/atributos e rola da folha»: após «Rolar Salvaguarda de Força» na ficha, o feed da Mesa mostra o texto **«Salvaguarda de Força»** (rótulo ponta a ponta: botão → POST `label` → evento → cartão).
  - «Vantagem na Mesa (2d20kh1) mostra o dado descartado»: a última rolagem do feed (manual, sem origem) **não tem** `.ms-rolagem__rotulo` e mantém `descartado`.

## 5 · Fechamento

- `git status`: só os arquivos do card (mais o WIP dos outros cards no worktree, não commitado por mim).
- **Commit local** `feat(web): rotulo da rolagem no feed` — sem push.
