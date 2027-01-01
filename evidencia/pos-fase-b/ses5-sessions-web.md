# Evidência — SES5 · Frontend das sessões ativas em Sua conta (`/conta`)

**Card:** SES5 (`t_d31b1b96`) · **Data:** 01/01/2027
**Fontes (somente leitura):** `ux\28-sessions\02-analysis\03-copy-pt-br.md` (copy literal), `04-hierarquia-acessibilidade-360-1280.md`, `06-criterios-aceite-ses.md` (SES-01…SES-48), `ux\29-sessions-ui\02-analysis\01-componentes-sessoes.md` (C79–C88), `03-telas-e-estados.md`, `06-handoff-ses3-ses5.md` §2 (descrição do SES5), `ux\29-sessions-ui\css\extensoes-sessoes.css` (delta CSS), amostras `telas\ss-01-*.html` / `ss-02-*.html`, protótipo `ux\07-prototipo\index.html` (`#/conta`), handoff do SES4 no comment de `t_b199ff1e` (rotas/campos/409/404/429) e `app\docs\fase-b\contrato-api.md` §12.
**DESTINO editado (só `app\web\`, `app\e2e\` e esta evidência):**
- `app\web\src\components\sessoes.jsx` (novo — C79–C88 + datas + estado/anúncios)
- `app\web\src\styles\sessoes.css` (novo — cópia do delta `extensoes-sessoes.css` **sem** `.ses-demo`, que é só de amostra)
- `app\web\src\components\auth.jsx` (só a prop **opcional** `className` no `AlertaAuth`, para o `.ses-erro` do C87)
- `app\web\src\screens\Conta.jsx` (import + `<SecaoSessoes />` entre `<Notificacoes />` e «Sair»)
- `app\web\src\context\AuthContext.jsx` (AC-372/SES-29: revalidação no foco/`visibilitychange` com `GET /api/auth/me`, 1×/30 s)
- `app\web\index.html` (linha do `<link>` para `styles/sessoes.css`)
- `app\web\test\sessoes.test.jsx` (novo — 27 testes) · `app\web\test\sessoes-revalidacao.test.jsx` (novo — 3 testes)
- `app\e2e\tests\21-sessoes-conta.spec.mjs` (novo — 7 testes × 2 projetos = 14 execuções)

**Não tocado:** `app\server\`, `ux\`, `decisoes\`, `web\` do original (somente leitura). Sem `kanban_create`; **commits locais, sem push**; sem segredo/PII.

## 1 · Onde o bloco vive (`/conta`) e ordem dos blocos

`Conta.jsx` (AuthShell largo) agora tem, na ordem: «Seu e-mail» → «Como você entra» → «Senha» → **«Notificações» (PU5, `<Notificacoes />`)** → **«Onde você está conectado» (`<SecaoSessoes />`, `#conta-sessoes`)** → «Sair» → «Excluir minha conta». Critério SES-01/AC-344: sessões **entre «Notificações» e «Sair»** (o PU5 estava no mesmo workspace e já tinha inserido o bloco dele; o SES5 entrou **depois** dele; sem o PU5, o bloco fica entre «Senha» e «Sair», como prevê o fallback do handoff §2.1). Sem rota nova, sem aba, sem modal.

Raiz (mesma marcação das amostras):
`<section class="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t" data-variante="A|B|C|D|F|S">` + `<h2 class="conta-sec__titulo ses-bloco__titulo" id="conta-sessoes-t" tabindex="-1">Onde você está conectado</h2>` + apoio TX-02 + corpo + `.ses-notas` (TX-03 e TX-03c) + região viva única `<div class="ms-sr" role="status" aria-live="polite" aria-atomic="true">` **no fim**, vazia na carga (presente desde o estado A).

## 2 · UI por variante (SS-01 A–I · SS-02 A–D) — `components\sessoes.jsx`

| Variante | O que é renderizado | Literais (de `ux\28\03`, sem reescrever) |
|---|---|---|
| **A** carregando | `.ses-esqueleto` `role=status aria-busy=true aria-label="Carregando onde você está conectado"` + 2 linhas de barras (`aria-hidden`); notas sob o esqueleto | «Carregando onde você está conectado…» |
| **B** lista | `<ul class="ses-lista" aria-label="Aparelhos conectados">` + `<li class="ses-linha [--atual]">`; atual = rótulo + selo `ms-selo ses-selo` («Este aparelho» + `ms-sr` « (onde você está agora)») + nota da linha, **sem botão**; outras = rótulo + `<button class="ms-btn ms-btn--secundario ms-btn--48 ses-acao" aria-label="Sair deste aparelho — {rotulo}">Sair deste aparelho</button>` | «Este aparelho» · «Para sair aqui, use **Sair** logo abaixo.» · «Sair deste aparelho» |
| **C** só este | linha da atual + `<p class="ap-p ses-vazio">` no lugar do botão em massa | «Você só está conectado neste aparelho.» |
| **D** erro de carga | `AlertaAuth` (`role=alert`, `foco={false}`, `className="ses-erro"`) + `[Tentar de novo]` (48) que refaz **só** o `GET` | offline: «Sem conexão» / «Ver os aparelhos conectados precisa de conexão. Nada mudou.» · 5xx: «Não consegui ver seus aparelhos» / «Nada mudou. Tente de novo em instantes.» |
| **E** revogando (linha) | botão da linha «Saindo…» com `aria-disabled="true"` + `aria-busy="true"` (sem `disabled`), `li.ses-linha--saindo`; as demais ações seguem habilitadas | «Saindo…» |
| **E/H** resultado | linha removida + anúncio na região viva + `GET` silencioso; foco no **próximo** botão «Sair deste aparelho» ou no `h2` (tabindex −1, anel `.ses-bloco__titulo:focus`) | «Você saiu de {rotulo}. Esse aparelho vai precisar entrar de novo.» · «Esse aparelho já não estava conectado. A lista foi atualizada.» (404) |
| **F** 429 | `.ms-alerta.ms-alerta--aviso.ses-espera` (sem `role`/`aria-live`; ícone `info`; o número que muda tem `aria-hidden="true"`), botão `aria-disabled="true"` (sem `disabled`), texto sem contagem; reabilita ao zerar | «Muitas tentativas. Aguarde {N} s e tente de novo.» (anunciado **1×** na região viva com o N inicial) |
| **SS-02** (C85) | grupo inline `role=group aria-label="Confirmar saída dos outros aparelhos" aria-describedby="ses-conf-corpo"` no lugar do gatilho; 2 botões `.ms-btn--secundario.ms-btn--48` (nunca destrutivo); `[Cancelar]` recebe foco; `Esc` fecha e devolve o foco ao gatilho | «Sair dos outros aparelhos?» · TX-12a «…O outro aparelho ({rotulo}) vai precisar entrar de novo.» / TX-12b «…Os {N} outros aparelhos vão precisar entrar de novo.» · TX-13 (2+) «Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.» · «Cancelar» · «Sair do aparelho» / «Sair dos outros aparelhos ({N})» / «Saindo…» |
| **SS-02 D** | alerta inline **acima** do grupo (grupo continua aberto) + `[Tentar de novo]` que repete o **mesmo** `POST` | TX-16 «Não consegui desconectar os aparelhos» / «Nada mudou — eles continuam conectados. Tente de novo.» · TX-17 «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.» |

- **Ação em massa (C84):** «Sair dos outros aparelhos» (1 outro, sem contagem) · «Sair dos outros aparelhos ({N})» (2+) · «Saindo…»; 429 → texto sem contagem.
- **Notas (TX-03 e TX-03c) em todos os estados** (A, B, C, D, F, SS-02) — SES-46: «O último uso é atualizado a cada 5 minutos.» sempre visível (histerese de 5 min do `last_seen_at`).
- **Datas (03 §2, helpers exportados e testados):** `rotuloUso` → «agora mesmo» (< 60 s, inclui relógio adiantado) · «há N min» · «há 1 h» / «há N h» (< 24 h) · «ontem, HH:MM» · «dd/mm/aaaa, HH:MM»; `rotuloEntrou` → «hoje» · «ontem» · «dd/mm/aaaa» (render: «Entrou hoje/ontem» e «Entrou em dd/mm/aaaa»); `<time dateTime="{ISO da API}" title="{dd/mm/aaaa} às {HH:MM}">`. A ordem do regime é aplicada **antes** do bucket «ontem» (ex.: 15 h de ontem = «há 15 h»).
- **Rótulo:** exibido direto de `s.rotulo` do servidor (nunca re-derivado no cliente; `aparelho`/`navegador`/`sistema` não são usados para compor texto). Fallback «Aparelho desconhecido» só se `rotulo` vier vazio.
- **`aria-disabled` + guarda (REV26-02, P0):** nenhum `disabled` em botão do bloco (`aria-disabled="true"` + `aria-busy="true"` + guarda no `onClick`), inclusive `[Cancelar]` durante o `POST`. Foco permanece no botão acionado (é o mesmo nó DOM).
- **Guarda em duas camadas:** (1) refs de estado (`esperaRef`/`saindoRef`/`revogandoRef`) e (2) leitura do `aria-disabled` do próprio botão no `onClick` (`bloqueado(ev)`, `ev.currentTarget`). A 2ª camada fecha o caso em que o navegador entrega um `click` de um render anterior à atualização do estado.
- **Sem hover-only; sem spinner; sem `disabled`; sem `<dialog>`/`aria-modal`; sem truncar rótulo.**

## 3 · Comportamento (chamadas, estados e foco)

| Ação | Chamada | Sucesso | Erros → estado |
|---|---|---|---|
| montar / «Tentar de novo» | `get('/api/auth/sessions')` (sem `noAuthRedirect`: 401 dispara o fluxo global) | 200 → `ok` (B/C) | `status 0` → D offline · `5xx` → D 5xx · `401` → global (sem alerta do bloco) |
| `[Sair deste aparelho]` | `del('/api/auth/sessions/' + encodeURIComponent(id))` | `204` → remove a linha, anúncio, foco no próximo botão/`h2`, `GET` silencioso · `404` → mesmo efeito + anúncio «já não estava» | `409 current_session` → «Esse é o aparelho onde você está» / «Para sair aqui, use Sair.» (sem retry) + `GET` · `429` → F (usa `err.retryAfter`) · `0`/`5xx` → alerta + `[Tentar de novo]` que repete o **mesmo** `DELETE` |
| `[Sair dos outros aparelhos]` | 1º clique abre SS-02 (C85) | confirmar → `post('/api/auth/sessions/revoke-others', {})` | idem; `200 { revogadas: N }` → lista vira C, anúncio (N=0 → «Não havia outros aparelhos conectados.»), foco no `h2`, `GET` silencioso; erro mantém o grupo aberto |
| 401 em qualquer chamada | — | — | `api.js` dispara `mestral:nao-autorizado` → `AuthContext.on401` → `/entrar?motivo=sessao&voltar=%2Fconta` (aviso «Sua sessão expirou.»), sem toast e sem alerta só do bloco |

- **A sessão atual não cai**: o servidor recusa `409` na atual e filtra `id != atual` no `revoke-others`; o cliente nunca chama `DELETE` para a linha `atual` (a linha atual não tem botão) e não toca `AuthContext.sair`/`auth`.
- **Lista nunca em cache:** `GET` direto (o servidor responde `Cache-Control: no-store`); sem `guardarCache`/`localStorage`; nada de estado antigo em D.
- **Anúncios (`aria-live`):** região viva única (`.ms-sr role=status aria-live=polite aria-atomic=true`) no fim do `<section>`, existente desde A; limpa no início de cada ação e recebe o texto no fim (1 mutação por ação). `role=alert` só no `AlertaAuth` de erro (assertivo).

## 4 · SES-29 / AC-372 — revalidação no foco (`AuthContext`)

Handoff §2.2: «É do `AuthContext`/`App`, não do bloco». Como não há outro card web depois do SES5 e o AC-372 é **P0**, entrou no `AuthContext` (bloco `SES-29 / AC-372`):
- `visibilitychange` → `document.visibilityState === 'visible'` e `window.focus` → se `ref.current.user` e `navigator.onLine !== false`: `GET /api/auth/me` com `noAuthRedirect: true`, **no máximo 1× a cada 30 s** (relógio local do efeito);
- `401` → `window.dispatchEvent(new CustomEvent('mestral:nao-autorizado'))` (fluxo global); `200` → nada visível muda;
- **sem `setInterval`**; aba oculta (`hidden`) não dispara; erro de rede é best-effort (silencioso).

## 5 · Testes executados de verdade

### 5.1 · Unit/componente — `cd app\web && npm test`

```
Test Files  31 passed (31)
     Tests  357 passed (357)
```
- Meus arquivos: `test\sessoes.test.jsx` (**27**) e `test\sessoes-revalidacao.test.jsx` (**3**) = **30 novos** (baseline do repo antes deles: 28 arquivos · 319 testes — o restante do delta vem do card PU5, que também está no workspace).
- `sessoes.test.jsx` (jsdom + Testing Library, `fetch` mockado por rota/método): datas (`rotuloUso` 11 buckets incl. «há 15 h» de ontem e «ontem, 09:04»; `rotuloEntrou`; `tituloQuando`); **A** (esqueleto `role=status` + aria-label + notas + região viva vazia + 0 botões); **B** (3 linhas, selo da atual, atual sem botão, `aria-label` de cada botão, contagem, ordem de Tab = ordem do DOM, `<time datetime/title>`, 0 `disabled`, 0 destrutivo, 0 dialog/aria-modal); B/1 outro (sem contagem); **C**; **D** 500 (retry refaz só o GET) e D offline (fetch rejeita); **401** no GET (dispara `mestral:nao-autorizado`, sem alerta); TX-03c em A/C/D; termos proibidos («sessão», «token», «IP», «user agent», «Mozilla», «localiza», «expira»); **E** (deferred: `aria-disabled`+`aria-busy`, «Saindo…», sem `disabled`, foco fica no botão, clique repetido não dispara 2º DELETE; ao resolver: linha some, anúncio, foco no próximo botão, massa sem contagem, GET recarrega); última outra linha → foco no `h2` + C; **H** 404; **409** (alerta + GET + linha fica); **500** no DELETE (alerta + retry repete o mesmo `DELETE`); offline no DELETE; **429** (`Retry-After: 2` — texto na região viva 1×, `.ses-espera` sem `role`/`aria-live`, número `aria-hidden`, botão `aria-disabled` sem `disabled`, foco fica, `fireEvent` no botão desabilitado não dispara nada, contagem desce 1×/s, anúncio não muda — `MutationObserver`, reabilita ao zerar); **SS-02** (abrir com 2/1 outro: TX-12b+TX-13 / TX-12a, `[Cancelar]` focado, gatilho some, Esc devolve o foco, botões secundário 48); confirmar (corpo `{}` literal, «Saindo…» + `[Cancelar] aria-disabled` sem `disabled`, C + anúncio + foco no `h2` + GET); `revogadas: 0` e `2`; **500** e offline no POST (grupo continua aberto, retry repete o POST); **429** no POST (grupo aberto, botões `aria-disabled`, `[Cancelar]` segue clicável).
- `sessoes-revalidacao.test.jsx`: foco revalida (`/api/auth/me`, `GET`, `noAuthRedirect`), throttle de 30 s (não repete em 5 s; repete após 31 s), `visibilitychange` oculto não dispara, voltar a visível dispara respeitando o throttle, anônimo não revalida, `401` na revalidação → usuário cai para anônimo e URL vira `/entrar?motivo=sessao…`.

### 5.2 · e2e — `cd app\e2e && npx playwright test tests\21-sessoes-conta.spec.mjs`

```
14 passed (39.8s)     ← 7 testes × [desktop-1280x720, mobile-360x800]
```
Servidor real + dist buildado (`npm run build` no global-setup). **2 sessões reais do MESMO usuário** em cada teste real: conta nova por convite do GM (aceite com UA `Chrome · Android` → sessão 1) + confirmação de e-mail (`POST /api/auth/verify-email` com UA `Safari · iOS` → sessão 2) — `pwRequest.newContext({ userAgent })`; a API confirma `total: 2`, `rotulos: ['Chrome · Android','Safari · iOS']`, `atual: [true,false]`.

1. **Lista real com 2 sessões** — atual marcada (`.ses-selo` = «Este aparelho (onde você está agora)», rótulo, sem botão, nota da linha), botão só nas outras, massa sem contagem (1 outro), TX-03/TX-03c, 0 `button[disabled]`, 0 destrutivo, **ordem** («Senha» < «Onde você está conectado» < «Sair»), clique em `[Sair deste aparelho — Safari · iOS]` → linha some, texto do vazio, anúncio exato, **foco no `h2`**, `GET` recarregado (`data-variante="C"`), `/api/auth/me` 200 no cookie atual, `GET /api/auth/sessions` → `total: 1`, `/api/auth/me` **401** no cookie revogado, **reload continua em `/conta`** (não vai para `/entrar`).
2. **SS-02 real** — grupo aberto com TX-12a (+ rótulo entre parênteses) e sem TX-13, `[Cancelar]` focado, botões secundário/48 com altura ≥ 44 px, gatilho some; `Esc` fecha e devolve o foco ao gatilho; confirmar → «Você só está conectado neste aparelho.», anúncio exato, foco no `h2`; a outra sessão responde **401** em `/api/auth/me` e a atual **200** (`total: 1`, `atual: true`).
3. **401 ao revogar (sessão já morta)** — página montada com o cookie do Safari · iOS; `POST /api/auth/logout` com o mesmo cookie (revoga só aquela sessão) → clique em `[Sair deste aparelho — Chrome · Android]` → `DELETE` 401 → `/entrar?…voltar=%2Fconta`, «Sua sessão expirou.», `motivo` sai da URL (replaceState), sem alerta do bloco.
4. **401 no GET das sessões** (stub) → mesmo fluxo global; nenhum `.ms-alerta`/`.ses-erro` dentro de `#conta-sessoes`.
5. **A/D com stub** — `GET` segurado → esqueleto `role=status aria-busy aria-label`, «Carregando onde você está conectado…», 0 botões, TX-03c, região viva vazia, `data-variante="A"`; `500` → alerta «Não consegui ver seus aparelhos» / «Nada mudou. Tente de novo em instantes.»; `route.abort` → «Sem conexão» / «Ver os aparelhos conectados precisa de conexão. Nada mudou.»; retry com o servidor real → 1 linha (atual marcada) + C.
6. **429 (`Retry-After: 5`)** — `.ses-espera` sem `role`/`aria-live`, número em `span[aria-hidden=true]`, texto visível com o N corrente, **região viva com o N inicial (5)**, botão `aria-disabled` (sem `disabled`) e focado, 0 `button[disabled]`; **clique por `el.click()` enquanto `aria-disabled="true"` não dispara requisição** (`deletes` continua 1); `MutationObserver` na região viva = **0 mutações** durante a contagem; contagem desce 1×/s até zerar e o botão reabilita **sem recarregar** (texto da região viva inalterado).
7. **SS-02 com 2 outros (stub, 3 linhas)** — botão «Sair dos outros aparelhos (2)», ordem de Tab = DOM (`Android` → `iOS` → massa), alvos ≥ 44 px, grupo com TX-12b + TX-13 + «Sair dos outros aparelhos (2)», `[Cancelar]` focado, Esc; revogar a linha do meio → anúncio + **foco no botão da próxima linha**; com 1 outro restante, TX-12a (sem TX-13) + «Sair do aparelho» → confirmar → C, anúncio, foco no `h2`.

**Regressão (mesmo comando, dist atual):** `tests\01-acesso.spec.mjs` + `tests\12-conta-membros-sessao-og.spec.mjs` (desktop 1280×720 + mobile 360×800) → **26 passed · 2 failed (2.1m)** — as 2 falhas são **pré-existentes do PU5** (não do SES5): ver §11. Os dois testes de «sessão expirada» do `12` (boot e 401 → `/entrar?motivo=sessao`) e todos os de `01-acesso` passam.

## 6 · Mapa de critérios (SES-01…SES-48 / AC-344…AC-391) — o que esta camada prova

| Critério (AC) | Onde é provado |
|---|---|
| SES-01…07 (IA/encaixe/ordem/forma) | `Conta.jsx` (ordem «Senha» → «Notificações» → «Sessões» → «Sair», assert no e2e 1), CSS do delta (sem hex novo), 2 temas/360/1280 pelos tokens e classes do DS (medidos no SES2) |
| SES-08…16 (B/E/H, atual marcada, linha) | unit `B/E/H`, e2e 1, e2e 7 (foco no próximo botão) |
| SES-17…21 (SS-02) | unit SS-02 (3 testes + 4 de erro/429) · e2e 2 e 7 |
| SES-22/23/24 (erro de carga/revogação) | unit D/500/offline/retry · e2e 5 (A/D) |
| SES-25 (429, anúncio único, contagem não-live) | unit 429 (DELETE e POST) · e2e 6 (`MutationObserver`, `el.click()` bloqueado) |
| SES-26 (401 → `/entrar?motivo=sessao`) | unit 401 no GET · e2e 3 (DELETE) e e2e 4 (GET) |
| SES-27 (409 current_session) | unit 409 |
| SES-28 (SLA = 1 requisição) | e2e 1 e 2 (cookie revogado → 401 em `/api/auth/me`) |
| SES-29 (revalidação no foco, 1×/30 s) | unit `sessoes-revalidacao.test.jsx` (3 testes) — ver §4 |
| SES-30 (WS 4401) | já existente (`ws.js:64`) + servidor (SES4) — não alterado |
| SES-31 (atual não cai) | e2e 1 (`/me` 200 + reload em `/conta`) e e2e 2 |
| SES-32 («Sair» intacto) | `Conta.jsx` «Sair» não alterado; e2e 3 usa `POST /api/auth/logout` (revoga só a sessão do cookie) |
| SES-33…42 (contrato/posse/rótulo/rate) | SES4 (`sessions-auth.test.js`, `sessions-label.test.js`); o cliente consome só `id/atual/rotulo/criadaEm/ultimoUsoEm` |
| SES-43…48 (a11y/datas/proibições) | unit: sem `disabled`, sem destrutivo, sem dialog/aria-modal, sem termos proibidos, `<time datetime/title>`, TX-03c em todos os estados, ordem de Tab, foco; e2e: alvos ≥ 44, foco, anúncio, `aria-disabled` |

**Não verificado (NV):** leitor de tela real (NVDA/VoiceOver), Safari/iOS/Firefox/alto contraste/zoom 200 %, inspeção visual humana dos prints (o CSS é cópia literal do delta medido no SES2: 0 falhas AA/UI/alvo/overflow nos 2 temas), contraste medido **ao vivo** no app (o teste `contraste.test.js` cobre os tokens do DS; o delta do SES5 não cria hex novo).

## 7 · Armadilhas encontradas (para quem mexer depois)

- **Playwright `click()` trata `aria-disabled="true"` como desabilitado** e **espera o botão reabilitar** antes de clicar: testar «clique durante a espera do 429» com `btn.click()` do Playwright mede o estado *depois* da contagem (gerava um 2º `DELETE` legítimo e um falso vermelho). No e2e 6 o clique no estado desabilitado é feito por `el.click()` (JS) — aí a guarda é a do componente.
- **Estado ocupado = `aria-disabled` (REV26-02)**: se o navegador entregar o `click` de um render anterior ao commit, a guarda por `ref` pode ler o valor antigo — por isso o `onClick` lê o `aria-disabled` do próprio botão (`bloqueado(ev)`). As duas camadas juntas (ref + DOM) é o desenho.
- **`AlertaAuth` não tinha `className`**: prop opcional adicionada (`auth.jsx`) para o `.ses-erro` (C87) sem duplicar markup.

## 8 · Pendências que são do dono / do deploy (não feitas aqui — commit local, sem push)

- **Política de Privacidade** (`Legais.jsx`, «Quais dados guardamos»): parágrafo de `ux\28\08-privacidade-lgpd-e-nota-adr.md` §5 («Aparelhos conectados…») e **`VIGENCIA`** — a própria UX diz «dono + SES5 no mesmo deploy»; não entram antes do deploy (como PU1/DP-10).
- **`README.md`**: a proposta «Gerenciar sessões ativas / dispositivos por usuário» só sai quando o SES5 **entrar no deploy**.
- **Nota de ADR** (`ux\28\08` §7) permanece com o arquiteto.

## 9 · Log desta execução

- `npm test` (web): `31 passed (31)` arquivos · `357 passed (357)` testes.
- `playwright test tests\21-sessoes-conta.spec.mjs` (desktop 1280×720 + mobile 360×800): `14 passed (39.8s)`.
- Regressão e2e (auth/401/conta): `tests\01-acesso.spec.mjs` + `tests\12-conta-membros-sessao-og.spec.mjs` → **26 passed · 2 failed (2.1m)**; as 2 falhas = `12-conta…` «Minha conta: e-mail, método de login, sair e links legais» nos 2 projetos — **pré-existente do PU5** (§11)
- Build de verificação: `cd app\web && npm run build` → `✓ built in 306ms` · `pwa-build: sw.js versão a3e50d38af46 · 31 arquivos no precache`.

## 10 · Hotspot / convivência com o PU5 no mesmo workspace (`dir`)

- `app\web\src\screens\Conta.jsx` e `app\web\index.html` foram editados **também** pelo PU5 (`<Notificacoes />`, `push.css`) no mesmo working tree. O commit do SES5 entrou só com os **hunks próprios** (patch parcial via `git apply --cached`): linha do `sessoes.css` no `index.html` e `import` + `<SecaoSessoes />` no `Conta.jsx`; `Notificacoes.jsx`, `push.js`, `push.css`, `sw-template.js` e a linha do `push.css` **não** entraram.
- Aviso registrado por `kanban_comment` no card antes de editar.

## 11 · Achado pré-existente (não é do SES5): «Sair» em `/conta` fica pendurado com service worker bloqueado (PU5)

- **Sintoma no e2e:** `tests\12-conta-membros-sessao-og.spec.mjs:40` («Minha conta: e-mail, método de login, sair e links legais») clica em `[Sair]`, o `POST /api/auth/logout` responde **204**, e a página **fica em `/conta`** com o botão `Sair` `disabled` (`sairEstado.ocupado` preso). Falha nos 2 projetos e nos 2 attempts (2.1m de regressão: **26 passed · 2 failed**).
- **Causa (código do PU5, já no HEAD):** `AuthContext.sair` passou a fazer `await limparPushLocal({ desinscrever: true })` depois do 204 (`app\web\src\context\AuthContext.jsx:225-229`) → `push.js:384-387` → `obterAssinatura()` → `registroServiceWorker()` → **`await navigator.serviceWorker.ready`** (`app\web\src\push.js:162-167`). Nos contextos do e2e o service worker é bloqueado (`serviceWorkers: 'block'`), então `ready` **nunca resolve** → o `await` em `sair()` nunca volta → `navegar('/entrar?motivo=saiu')` não é chamado.
- **Prova (sonda descartável, 1 teste):** com a página parada em `/conta` e `Sair` disabled depois do 204, `Promise.race([navigator.serviceWorker.ready, 800 ms])` → `PENDENTE (nao resolve)`; `mestral.push.id` ausente (`(nenhuma)`) — ou seja, nem havia push para limpar. `POST /api/auth/logout` → 204; nenhum `history.replaceState/pushState` nem `mestral:navegar` depois do 204.
- **Origem:** commit `3a13839` («docs(ux): fecha a evidencia do FIX-SES3…») carregou, pelo índice compartilhado, `AuthContext.jsx` (+18 linhas do PU5) e `Conta.jsx`; o `sair` antigo (`await api` → `navegar`) não tinha o `await limparPushLocal`.
- **Não é do SES5:** meu diff em `AuthContext.jsx` é só o **novo `useEffect`** da revalidação do SES-29 (nenhuma linha de `sair`/`limparLocal`), e o bloqueio acontece *depois* do 204 dentro de `limparPushLocal`.
- **Não corrigido aqui** (arquivo/fluxo do card PU5; regra do card: não ampliar escopo). Sugestão para o FIX-PU5: timeout/`Promise.race` em `registroServiceWorker()` (ou `if (!navigator.serviceWorker.controller)` pular a desinscrição; `serviceWorker.ready` só é seguro com timeout) e um teste e2e de «Sair» em `/conta` com SW bloqueado.
