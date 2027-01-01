# R-PU5b · Re-review curto do FIX-PU5 — confirmar `REV35-01…17` (push web)

- **Card:** R-PU5b (`t_025b0ce9`; DESTINO `app\docs\fase-b\revisao-pu5b-push-web.md`) · **Data:** 01/01/2027 (America/Sao_Paulo).
- **HEAD revisado:** `1289897a4822e709efb8c5af9b5520dd3861ce3a` — «fix(web): ajustes da revisao do PU5 (push)», objeto do FIX-PU5 (`t_6e4c1ccc`; pai `6909a9c`). Era o HEAD no início da conferência. Durante a revisão o main andou **1 commit de outro card** — `d46b39a`, «docs(review): verificacao do FIX-PU3b (REV33-01)», só `ux/23-revisoes/R20g-PU3-fix2.md`; `git diff --stat 1289897..d46b39a -- <os 11 arquivos do PU5 + revisao-pu5-push-web.md>` = **vazio** — a árvore revisada é a de `1289897`. O PU5 original está em `e1a55aa`; o R-PU5 em `6909a9c`.
- **Escopo:** re-verificação curta dos 17 achados `REV35-01…17` de `revisao-pu5-push-web.md` (R-PU5: 0 Bloqueador · 10 Atritos · 7 Polimentos). Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; commit local, sem push.
- **Método:** leitura de `revisao-pu5-push-web.md`, de `evidencia\pos-fase-b\fixpu5-r35.md` e do diff completo de `1289897` (`git show`); leitura dos arquivos no HEAD; `cd app\web && npm test` e `npx vitest run` dos 4 arquivos do Push; e2e `tests\21-push.spec.mjs` nos 2 projetos (separados, `E2E_SKIP_BUILD=1`, `dist\sw.js` `VERSION='b08aad41a491'`).

---

## 1 · Veredito do FIX-PU5: **APROVADO**

**17/17 `REV35-xx` CORRIGIDOS · 0 ainda abertos · 0 achados novos.** O diff `1289897` toca só os 11 arquivos do push/spec + `evidencia\pos-fase-b\fixpu5-r35.md` e a nota do REV35-09 em `pu5-push-web.md` (`git show --stat 1289897` = 12 arquivos, +805/−30); `app\server\`, `ux\`, `push.css` e os arquivos do SES5 (`Conta.jsx`, `sessoes.*`) **não** entraram. Os 3 ajustes extras declarados (foco em `agoraNao`/`entendi` do banner, `setAlertaPrefs(null)` no retry bem-sucedido) foram conferidos e não regridem nada.

**Observação (não conta como REV35 aberto; 1, baixa prioridade):** em B com `prefs:null`, `alertaPrefs` agora é **derivado** (`Notificacoes.jsx:362-365`) e pode coexistir com `alertaGeral` (`:369`): ex. `desativarAqui` com 429 (`:238-243`, alerta sem `alvo`) mostra 2 `role="alert"` ao mesmo tempo (derivado + 429). Só nesse estado de borda; o `[Tentar de novo]` derivado já fica `disabled` enquanto `espera > 0`. Sugestão para card futuro: suprimir o derivado quando `alerta && !alerta.alvo`.

---

## 2 · Por achado (HEAD `1289897`)

| Achado | Estado | `arquivo:linha` · medição |
|---|---|---|
| **REV35-01** — `NAVEGAR` sem receptor na página (atrito) | **CORRIGIDO** | `app\web\src\push.js:433-435` — o listener de `message` (mesmo de `PUSH_RESUBSCRITO`, `:428-440`) trata `{type:'NAVEGAR', url}` com a guarda `charAt(0)==='/' && charAt(1)!=='/'` e chama `navegar()` do roteador (`router.js:104`), com `location.assign` de fallback; o SW segue mandando `postMessage({type:'NAVEGAR', url: alvo})` no catch do `navigate` (`sw-template.js:240`). Unidade: `sw-push.test.js:169` (SW manda a mensagem) e `push.test.js:446` (página navega para `/c/cr/combate`, ignora `//outro.host` e `https://outro.host`) |
| **REV35-02** — foco cai no `BODY` ao sumir a linha C78 (atrito) | **CORRIGIDO** | `Notificacoes.jsx:41-42` (`mestreRef`/`tituloRef`), `:335-347` `focarSePerdido()` (`setTimeout 0`; só age se o foco virou `body`/saiu do DOM → `mestreRef` ou `h2`), `:293` chamado **depois** de `await carregar(true)` em `desativarOutrosAqui`; `:432` `ref={mestreRef}` no mestre; `:373` `tabIndex={-1}` no `#conta-notif-t`. Unidade `notificacoes.test.jsx:451`; e2e `21-push.spec.mjs:619` (`activeElement.id === 'conta-notif-mestre'`, `!== body`) |
| **REV35-03** — foco no `BODY` no banner `prefs-falhou` (atrito) | **CORRIGIDO** | `PushBanner.jsx:131` `focarInicioDoConteudo()` no ramo `prefs-falhou` (`:122-131`, depois de `setEstado('oculto')`); extra conferido: `:88` `setAlertaPrefs(null)` no sucesso de `tentarSalvarPrefs` (o alerta some no retry), `:155`/`:163` foco em `agoraNao`/`entendi`. Unidade `push-faixa-banner.test.jsx:223`; e2e `21-push.spec.mjs:649` (foco em `H1`, `!== BODY`; retry limpa o alerta e devolve «Avisos ativados neste aparelho.») |
| **REV35-04** — foco no `BODY` ao fechar a faixa NP-05 (atrito) | **CORRIGIDO** | `PushFaixa.jsx:6-14` helper (`h1` com `tabindex=-1`), `:85` `setTimeout(focarInicioDoConteudo, 0)` no sucesso de `reativar` e `:109` em `fechar()` (usado por `×` `:129`, `Entendi` `:136` e `×` bloqueado `:161`). Unidade `push-faixa-banner.test.jsx:248` e `:265`; e2e AC-448 `21-push.spec.mjs:433-434` (`tagName !== 'BODY'`) |
| **REV35-05** — 429 no `DELETE` perde a pendência (atrito) | **CORRIGIDO** | `app\web\src\push.js:291-293` — `if (status === 429) { gravar(CH_PENDENTE, id); return { resultado:'rate', … } }`. Unidade `push.test.js:271` (429 com `retry-after` 30 grava `mestral.push.pendenteRemocao`; `processarPendencia()` reenvia e o 204 limpa) |
| **REV35-06** — B com `prefs:null` reaberto fica mudo (atrito) | **CORRIGIDO** | `Notificacoes.jsx:128` `prefsSemSalvar = variante==='B' && prefs===null`, `:362-365` `alertaPrefs` derivado do estado (o `alerta` explícito da transição, que pode trazer o texto de 429, tem precedência), render `:486-497`. Unidade `notificacoes.test.jsx:481`; e2e `21-push.spec.mjs:576` (reabrir `/conta` em B/`prefs:null` → alerta + 3 tipos `disabled`; retry envia `{convites:true,vez:true,sessao:true}` e habilita) |
| **REV35-07** — `TEXTOS.religarFalhou` sem uso / §5.2.1 passo 6 (atrito) | **CORRIGIDO** | `Notificacoes.jsx:39` + `:70` assina `P.assinarFaixaPush` (entrega o valor atual — `push.js:407-412`), `:130` `religarFalhou = variante==='C' && faixaPush==='parou'`, `:203-231` `religar()` → `P.reativar()` (com ramos 429/offline/indisponivel), `:368-369` `alertaReligar`/`alertaGeral`, render `:499-511`. Unidade `notificacoes.test.jsx:500`; e2e `21-push.spec.mjs:599` (C + faixa `parou` → alerta «Não consegui religar…», retry → B) |
| **REV35-08** — e2e sem boot e ACs sem teste (atrito) | **CORRIGIDO** | `app\e2e\tests\21-push.spec.mjs` 11 → **20 testes**; `describe` novo `:486-690`: boot C `:487` (0 `/api/push/*`, 0 `subscribe`), boot revogado `:505` (`unsubscribe` 1, chaves apagadas, 0 POST), boot reparo `:523` (1 `subscribe` + 1 POST, 0 `requestPermission`), AC-431 `:541` (429 + `Retry-After` 30 → `role=alert` fora do `role=status`, 3 tipos `disabled`, mestre `aria-disabled`), AC-432 `:565` (401 sem alerta próprio), AC-414 `:576`, religar `:599`, AC-418 `:619`, AC-414/427 `:649`. Unidade nova: `notificacoes.test.jsx:536` (AC-431) e `:564` (AC-432) |
| **REV35-09** — fiação do PU5 fora do commit `e1a55aa` (atrito) | **CORRIGIDO** (documental) | `evidencia\pos-fase-b\pu5-push-web.md:6` — nota de correção apontando `3a13839` como o commit da fiação (`AuthContext.jsx`, `Conta.jsx`, `index.html`); `fixpu5-r35.md` §1 (REV35-09); sem rewrite de histórico (a cadeia já é compartilhada) |
| **REV35-10** — tipos acionáveis durante a contagem do 429 (atrito) | **CORRIGIDO** | `Notificacoes.jsx:529-530` — `aria-disabled={(emCurso && tiposHabilitados) \|\| espera > 0}` e `disabled={!tiposHabilitados \|\| outroEmCurso \|\| espera > 0}`. Unidade `notificacoes.test.jsx:536`; e2e `21-push.spec.mjs:541` (`toBeDisabled()` nos 3 tipos, `#conta-notif-feedback` vazio) |
| **REV35-11** — `showNotification` sem `.catch` no SW (polimento) | **CORRIGIDO** | `app\web\sw\sw-template.js:214-215` — `waitUntil(mostrada && typeof mostrada.catch === 'function' ? mostrada.catch(() => {}) : Promise.resolve())`. Unidade `sw-push.test.js:119` (waitUntil resolve sem unhandled rejection) |
| **REV35-12** — `charAt(0)==='/'` aceita `//outro.host` (polimento) | **CORRIGIDO** | `sw-template.js:219-223` `urlDoApp()` (`charAt(1)==='/'` → `null` + `new URL(...).origin === self.location.origin`), usado no `notificationclick` `:228`. Unidade `sw-push.test.js:161` (`//outro.host/x` e URL absoluta externa → abre `/`) |
| **REV35-13** — `<p role="status">` aninhado no `role="alert"` do banner bloqueado (polimento) | **CORRIGIDO** | `PushBanner.jsx:258` — `<p className="ap-nota push-banner-erro" aria-live="off">` (sem `role="status"`; a única região viva é o `role="alert"` `:241`). Unidade `push-faixa-banner.test.jsx:284` |
| **REV35-14** — typo `reaivado`; `disabled` no `[Reativar]` (polimento) | **CORRIGIDO** | `PushFaixa.jsx:31`/`:68`/`:71` `reativado`; `:155-156` `aria-busy` + `aria-disabled` (sem `disabled`), guard `if (ocupado) return` em `:77`. Unidade `push-faixa-banner.test.jsx:301` (sem `disabled`, foco permanece, clique duplo gera 1 POST) |
| **REV35-15** — AC-392 esperando 800 ms em 5 rotas (polimento) | **CORRIGIDO** | `21-push.spec.mjs:147-158` — `test.setTimeout(150_000)` e `waitForTimeout(5000)` nas **6** rotas do laço (`for (const r of rotas)`) |
| **REV35-16** — `limparPushLocal` não libera o lock do boot (polimento) | **CORRIGIDO** | `push.js:398-400` — `iniciadoPara = null` no fim de `limparPushLocal`. Unidade `push.test.js:421` (1 GET no 1º boot; 0 no 2º com o mesmo uid; 1 depois de `limparPushLocal` + novo boot) |
| **REV35-17** — clique mudo em `indisponivel` / `sem-suporte` (polimento) | **CORRIGIDO** | `Notificacoes.jsx:171-176` (`indisponivel` → alerta `TEXTOS.indisponivel`; `sem-suporte` → `setSuporte(r.suporte \|\| P.detectarSuporte())`, `ativar` devolve `suporte` em `push.js:220`); `PushBanner.jsx:132-137`. Unidade `notificacoes.test.jsx:553`, `push-faixa-banner.test.jsx:331` |

---

## 3 · Números (execução real)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` (03:04:49; árvore limpa em `1289897`) | **31 arquivos · 376/376** (11,6 s) — igual à evidência (`fixpu5-r35.md` §3); antes do fix era 357/357 |
| `npx vitest run test\push.test.js test\sw-push.test.js test\notificacoes.test.jsx test\push-faixa-banner.test.jsx` (03:05:08) | **4 arquivos · 91/91** (3,2 s) — 33 + 15 + 29 + 14 (antes 29 + 12 + 23 + 8 = 72) |
| `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests\21-push.spec.mjs --project=desktop-1280x720` | **20/20** (1,2 min) |
| `… --project=mobile-360x800` | **20/20** (1,2 min) — **40 execuções** no total, rodados separados (`.e2e-state.json` compartilhado) |

- `dist\sw.js` usado pelo e2e: `VERSION = 'b08aad41a491'` (`dist\sw.js:15`), com `urlDoApp` em `:251`/`:260` — o bundle é o do FIX, não precisa rebuild para esta conferência (não re-rodei `npm run build`).
- `git show --stat 1289897`: 12 arquivos — `21-push.spec.mjs` (+219), `Notificacoes.jsx` (+102), `PushBanner.jsx` (+14), `PushFaixa.jsx` (+20), `push.js` (+16), `sw-template.js` (+14), 4 testes (+373), `fixpu5-r35.md` (76), `pu5-push-web.md` (1).

---

## 4 · O que não verifiquei

- **Push real (SO → SW), VAPID real, FCM/APNs/Mozilla/WNS**: fora do recorte, como no R-PU5/FIX-PU5 — o e2e injeta payload só no handler do SW em `node:vm`.
- **`NAVEGAR` entre SW real e aba não controlada**: os dois lados estão provados em unidade (SW → `postMessage`; página com `serviceWorker` stubado → `navegar()`); o caminho num navegador real com cliente não controlado não foi exercitado.
- **iOS/iPad físico, Firefox/Safari** (incl. `pushsubscriptionchange` real) e **leitor de tela real** (NVDA/VoiceOver/TalkBack).
- **`npm run build`** re-rodado (usei o `dist` de `b08aad41a491`, conferido) e **corrida única dos 2 projetos** de e2e (rodados separados por desenho do harness).
- **Contraste/2 temas e alvos 44/48 px** não remedidos: `push.css` não mudou em `1289897` (`git show --stat` não o inclui); herda PU2/PU3.
- **AC-438** (deep link com sessão expirada) e a variante bloqueada da NP-05 seguem só em unidade, como no R-PU5.
- **Árvore no fim da conferência:** `app\web\src\components\sessoes.jsx` e `app\web\test\sessoes.test.jsx` modificados por outro card (não meus, não staged); `npm test` rodou **antes** disso, com a árvore limpa em `1289897`.

---

## 5 · HEAD e commit

- **HEAD no início:** `1289897a4822e709efb8c5af9b5520dd3861ce3a` (FIX-PU5). **HEAD antes deste commit:** `d46b39a` (outro card, só `ux/23-revisoes/R20g-PU3-fix2.md`); `git diff --stat 1289897..d46b39a -- <arquivos do PU5>` = **vazio**.
- **Commit desta revisão:** `docs(review): re-review do FIX-PU5 (push web)` — local, sem push, só este arquivo.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-pu5-push-web.md
 -> R-PU5 (REV35-01…17) — achados conferidos nesta revisão
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpu5-r35.md
 -> evidência do FIX-PU5 (tabela REV35 → corrigido, arquivos, números)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\push.js · app\web\sw\sw-template.js
 -> REV35-01, 05, 16 (push.js) · REV35-11, 12 (SW)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Notificacoes.jsx · PushBanner.jsx · PushFaixa.jsx
 -> REV35-02, 06, 07, 10, 17 (Notificacoes) · 03, 13, 17 (Banner) · 04, 14 (Faixa)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\21-push.spec.mjs · app\web\test\push.test.js · sw-push.test.js · notificacoes.test.jsx · push-faixa-banner.test.jsx
 -> 20 e2e (9 novos) e 91 unidade (19 novos) — números de §3
```
