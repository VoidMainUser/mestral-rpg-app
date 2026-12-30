# Evidência — PU · PWA update: o app instalado pega a versão nova depois do deploy

**Card:** t_db312e4c (PU) · **Data:** 2026-12-30 (madrugada, UTC-3) · **Prod:** https://mestral-rpg.fly.dev (Fly app `mestral-rpg`, volume `mestral_data` intacto)
**Escopo:** `app/web` (SW template, `pwa.js`, `AvisoAtualizacao`, banner da campanha, CSS, testes). `app/server` **não** foi tocado.

## 1. Resumo

- **O fluxo já tinha a base correta** (SW com hash do build, precache do shell, navegação network-first, `clients.claim()` no activate, `SKIP_WAITING` por mensagem, reload no `controllerchange`, banner na campanha) — **mas havia 5 lacunas reais**, corrigidas neste card:
  1. **Nenhuma checagem ativa de `/sw.js`**: o `reg.update()` nunca era chamado; um PWA instalado deixado aberto (sem navegação) podia não descobrir o deploy. Agora checa ao voltar para a aba (`visibilitychange`), ao voltar a conexão (`online`) e a cada 30 min, com `updateViaCache: 'none'`.
  2. **Registro preso ao evento `load`**: se o `load` já tivesse disparado, o SW nunca registrava. Agora registra na hora quando `document.readyState === 'complete'`, senão no `load`.
  3. **Outra aba com `controllerchange` sem clique**: não recarregava (correto) mas o botão «Atualizar» do banner ficava inerte (`waitingWorker` nulo). Agora a aba passa a oferecer o reload e `aplicarAtualizacao()` recarrega quando não há worker em espera. Um `controllerchange` de primeira instalação (`clients.claim()` sem controller antigo) não é tratado como atualização.
  4. **Sem aviso nas telas públicas**: o banner existia só no `CampaignShell` (login/convites/campanhas ficavam sem aviso). Agora há um aviso discreto (`AvisoAtualizacao`, `.ms-aviso-versao`): «Há uma nova versão.» + **Recarregar / Agora não**, `role="status"`, `aria-live="polite"`, alvos 48 px, cores por token (dois temas).
  5. **Navegação sem fallback em 5xx e precache sem `cache: 'reload'`**: no meio de um deploy um 5xx do proxy prendia a aba numa resposta de erro; e o precache podia ler HTTP cache. Agora 5xx/offline caem no último shell guardado e o precache do SW novo ignora o cache HTTP.
- **Decisão de UX: prompt (aviso), não reload automático** — preserva a fila offline e a digitação; reload único só depois de «Atualizar/Recarregar». Detalhes em `app/docs/fase-b/pwa-update.md`.
- **Prova real (Playwright/Chromium headless, servidor local + DB temporário):** v1 (`76acc6a218a2`, build igual ao prod antes do deploy) → SW ativo → login real → deploy v2 (`6fd9f59f922b`) com a aba aberta → aviso → reload único → bundle novo, sessão mantida, caches antigos removidos → confirmado em **1280×720 e 360×800**; aviso público medido nos **dois temas** (contraste 13,01:1 escuro / 17,14:1 claro), sem overflow; **offline** abre o shell da última versão; **0 erro de console** de aplicação (só os 401 esperados de `/api/auth/me` em carga anônima).
- **Suíte web:** `vitest run` → **12 arquivos, 118 testes, 118 passed** (12 novos no ciclo de update + 1 contrato ajustado).
- **Deploy:** release **v5** · `mestral-rpg:deployment-01MB2KQ1PB8WAC6SH72P4HVB2S` · health check **1/1 passing** · `GET /` 200 · prod com SW `6fd9f59f922b` ativo/controlando, 0 erro de console, installability 0 erros.

## 2. Auditoria do fluxo ANTES (código em `c22b5fd`, build em prod `76acc6a218a2`)

| Ponto | Onde (antes) | Comportamento |
|---|---|---|
| Geração/versão do `sw.js` | `app/web/scripts/pwa-build.mjs:32-46` | `VERSION` = sha256 (12 hex) do conteúdo de todos os arquivos do precache; template `sw/sw-template.js:11-12` (`__VERSION__`/`__PRECACHE__`). Muda quando qualquer arquivo do build muda. |
| O que é precacheado | `pwa-build.mjs:27-32` | tudo em `dist/` exceto `sw.js`, `*.map` e `index.html` (que entra como `/` e `/index.html`) — 22 arquivos, incluindo chunks hashed `/assets/*`, ícones, manifest, `/tema.js`. Nada de `/api`, `/ws`. |
| Navegação/HTML | `sw/sw-template.js:124-138` (antes) | **Já era network-first**: `fetch(req)` → em `ok` guarda em `/index.html`; no catch cai no `/index.html` do cache. **Sem fallback para 5xx** (`!resp.ok` ia direto para a página). |
| Assets hashed | `sw-template.js:140-147`, `160-168` | cache-first; `/sw.js` e `/tema.js` fora do fetch handler. |
| `skipWaiting` / `clients.claim` / `controllerchange` | `sw-template.js:46-52` (install **sem** skipWaiting), `54-57` (`message SKIP_WAITING` → `self.skipWaiting()`), `82-88` (activate apaga caches não atuais + `clients.claim()`); `src/pwa.js:121-139` (registro no `load`, `reg.waiting`/`updatefound` → `podeAtualizar`, `controllerchange` → reload **só se** `estado.atualizando`) | Fluxo de prompt já existia; banner em `components/Shells.jsx:101-143` (só `CampaignShell`; `Shells.jsx:122-134`), botão desabilitado com fila offline. |
| Checagem de `/sw.js` | `pwa.js:119-135` | **Nenhum `reg.update()`**; só o registro inicial e o `updatefound`. PWA aberto sem navegação não checa. |
| Registro | `pwa.js:121` | `window.addEventListener('load', …)` — se o load já passou, nunca registra. |
| Outra aba | `pwa.js:136-139` | `controllerchange` sem clique não atualiza o estado; `aplicarAtualizacao()` (`pwa.js:78-83`) retorna `false` com `waitingWorker` nulo → botão inerte. |
| Telas públicas | `src/App.jsx` (sem aviso) | Sem qualquer aviso de nova versão fora da campanha. |
| Cache HTTP do SW no servidor | `app/server/src/app.js:100,147` (lido, não alterado) | `/sw.js` e `/` com `Cache-Control: no-cache`; `/assets/*` immutable. Correto. |

**O que acontecia com um deploy novo e uma aba aberta (antes):** a aba continuava rodando o bundle antigo; o SW novo só era detectado se houvesse navegação/reload ou o `updatefound` do registro; na campanha o banner aparecia e «Atualizar» aplicava (SKIP_WAITING → activate → claim → reload). Em tela pública não havia aviso; um PWA deixado aberto sem navegação só veria a versão nova ao reabrir; e um 5xx durante o deploy mostrava erro em vez do shell guardado. **Nada de "versão antiga presa" no protocolo de cache** (navegação já era network-first).

## 3. O que mudou (`d46f645` + `06288d1`)

| Arquivo | Mudança |
|---|---|
| `app/web/src/pwa.js` | `updateViaCache: 'none'`; registro imediato se `readyState === 'complete'`; `verificarAtualizacao()` (`reg.update()`) + gatilhos `visibilitychange` (visível), `online`, intervalo 30 min; `controllerchange` de outra aba → oferece reload (sem reload automático) e `aplicarAtualizacao()` recarrega quando o SW novo já ativou; `recarregou` garante **um reload por ciclo**; `controladoAntes` evita tratar o `clients.claim()` da primeira instalação como atualização. |
| `app/web/sw/sw-template.js` | `navegacao()` cai no shell guardado (`shellGuardado()`) em erro de rede **ou** resposta não-ok (5xx no deploy); precache com `new Request(u, { cache: 'reload' })`; comentário do ciclo atualizado. Sem `skipWaiting` no install (continua esperando o aviso). |
| `app/web/src/components/AvisoAtualizacao.jsx` (novo) | Aviso discreto nas telas públicas: `.ms-aviso-versao`, `role="status"`, `aria-live="polite"`, «Há uma nova versão.» + `Recarregar` (`ms-btn--48`) + `Agora não` (`ms-btn--48`). |
| `app/web/src/App.jsx` | Monta `<AvisoAtualizacao />` fora do `campanha-shell` (na campanha vale o banner do topo). |
| `app/web/src/components/Shells.jsx` | `aria-live="polite"` explícito no banner «Nova versão disponível» (o resto do banner/fila offline preservado). |
| `app/web/src/styles/app.css` | `.ms-aviso-versao` (fixo inferior, `max-width: 440px`, tokens de superfície/info, `--z-toast`, `--sombra-3`; sem animação — o global de `prefers-reduced-motion` já zera transições). |
| `app/web/test/pwa-atualizacao.test.jsx` (novo) | 12 testes: registro/`updateViaCache`; instalação em espera → aviso → `SKIP_WAITING` → `controllerchange` recarrega 1×; primeira instalação não gera aviso/reload; outra aba só oferece reload; `visibilitychange`/`online` chamam `update`; template (install sem skipWaiting, `cache: 'reload'`, SKIP_WAITING/skipWaiting, activate/claim, network-first com fallback); `AvisoAtualizacao` (`aria-live=polite`, `ms-btn--48`, dispensar). |
| `app/web/test/pwa-instalacao.test.js` | Contrato do `register` passa a exigir `{ scope: '/', updateViaCache: 'none' }`. |

Sem mudança em `app/server`. `dist/` não é versionado.

## 4. Testes (reais, medidos)

### 4.1 Suíte web (`cd app/web && npx vitest run`)

```
Test Files  12 passed (12)
     Tests  118 passed (118)
```

### 4.2 Prova em navegador real — servidor local (`server/src/server.js`, `NODE_ENV=production`, porta efêmera, `DATA_DIR` temporário), Playwright/Chromium 161 headless, script temporário fora do projeto

Builds: **v1** = build do código em `c22b5fd` (idêntico ao prod antes do deploy: `index-C2kadTdv.js`, SW `76acc6a218a2`); **v2** = código novo (`index-Dd4jcxMp.js`, SW `6fd9f59f922b`); **v3** = build idêntico ao v2 com um `<meta name="pu-v3">` extra só para haver um "próximo deploy" e exercitar o aviso **já com o código novo rodando** (SW `87b15de4dbf0`; o aviso é renderizado pelo bundle carregado antes do deploy).

Resultado (`ok: true`, 0 erros), por viewport:

| Passo | 1280×720 | 360×800 |
|---|---|---|
| v1 carrega, SW **activated**, controller ativo, scope `/`, caches `mestral-shell-76acc6a218a2` + `mestral-meta` | ✅ | ✅ |
| Login pela UI (GM semeado via API) → «Minhas campanhas», cookie `mestral_sid` presente | ✅ | ✅ |
| Entra na Mesa (`/c/<id>/mesa`, `[data-shell="1"]`), deploy v2 com a aba aberta | ✅ | ✅ |
| Checagem (`visibilitychange`+`online`) → banner v1 «Nova versão disponível — atualize quando puder.» (role=status), botões 48 px | ✅ | ✅ |
| Clica «Atualizar» → reload único → bundle `index-Dd4jcxMp.js`, SW `6fd9f59f922b`, shell da campanha ok (**sessão mantida**), banner some, caches só `mestral-shell-6fd9f59f922b` + `mestral-meta` + `mestral-api-<uid>-6fd9f59f922b` | ✅ | ✅ |
| Público (`/entrar`, tema claro): v2 → deploy v3 → aviso `.ms-aviso-versao` `role=status` `aria-live=polite` «Há uma nova versão.» + Recarregar 48 px + Agora não 48 px; caixa 440×66 (esq. 420–860) no desktop / 336×122 (esq. 12–348) no mobile; overflow 0 | ✅ | ✅ |
| Clica «Recarregar» → reload único → SW `87b15de4dbf0`, `metaV3=true`, overflow 0 | ✅ | ✅ |
| **Temas do aviso:** escuro fundo `rgb(38,34,28)` texto `rgb(242,232,213)` **contraste 13,01:1**; claro fundo `rgb(255,252,244)` texto `rgb(31,24,14)` **contraste 17,14:1**; overflow 0 nos dois | ✅ | ✅ |
| **Offline** (`context.setOffline(true)`): `/entrar` abre com o shell v3 (`h1="Entrar na mesa"`, bundle `index-Dd4jcxMp.js`, controller ativo) | ✅ | ✅ |
| Campanha com código novo (tema escuro): v2 → v3 → banner «Nova versão disponível» `role=status` **`aria-live=polite`**, botões 48 px → «Atualizar» → SW `87b15de4dbf0`, `metaV3=true`, banner some, overflow 0 | ✅ | ✅ |
| Console: **0 `pageerror`**, 0 requisições falhas; únicos `console.error`: `401` de `GET /api/auth/me` em carga anônima (esperado pelo contrato auth-401; servidor registra `code: unauthorized`), nenhum durante/depois da troca de versão | ✅ | ✅ |

> Observação: no ciclo v1→v2 o banner foi renderizado pelo bundle v1 (o carregado antes do deploy), por isso sem o `aria-live` explícito que só existe no v2 (tinha `role="status"`, que já implica `aria-live="polite"`); o banner/código novos foram medidos no ciclo v2→v3 (linha «Campanha com código novo»).

## 5. Deploy no Fly (app/web mudou)

```
cd app && flyctl deploy --remote-only -a mestral-rpg
→ Release v5 · image registry.fly.io/mestral-rpg:deployment-01MB2KQ1PB8WAC6SH72P4HVB2S (136 MB, 21.8 s push)
→ Machine 8745346b67d008 (iad) updated; volume vol_v390nyo1k6d887xv preservado
flyctl machines list → started · CHECKS 1/1
flyctl checks list  → servicecheck-00-http-3000 passing ({"status":"ok","db":{"ok":true,...}})
```

| Verificação | Antes (prod v4) | Depois (prod v5) |
|---|---|---|
| `curl -s https://mestral-rpg.fly.dev/sw.js \| shasum` | `cfc1af2e9a39f058171015fd91e8e90b2dbdee90` | **`dab41855f65a18dce5f1061bf655fea49590d0fa`** (≠) |
| `VERSION` no `sw.js` | `76acc6a218a2` | **`6fd9f59f922b`** |
| `curl -I https://mestral-rpg.fly.dev/` | 200, `no-cache` | **200**, `no-cache`, bundle `assets/index-Dd4jcxMp.js` |
| Health | — | **1/1 passing**, `/api/health` `status: ok` |

**Chromium headless contra o prod (uma vez, 1280×720, 2026-12-30):**
```
url: https://mestral-rpg.fly.dev/ → redireciona para /primeiro-acesso ("Sua mesa começa aqui")
swVersion: 6fd9f59f922b · active: activated · controller: true · scope: https://mestral-rpg.fly.dev/
caches: ["mestral-meta","mestral-shell-6fd9f59f922b"] · bundle: assets/index-Dd4jcxMp.js
manifest: "/ standalone" · overflow: 0
console: [] · pageerror: [] · failedRequests: []
Page.getInstallabilityErrors: [] · Page.getAppManifest.errors: []
```

## 6. Commits

- `d46f645` `fix(web): atualizacao de service worker e aviso de nova versao`
- `06288d1` `test(web): ciclo de atualizacao do service worker e aviso de nova versao`
- (a seguir) `docs(pwa): ...` com este arquivo, `app/docs/fase-b/pwa-update.md` e a nota em `ux/12-splashscreen.md`.

## 7. O que NÃO foi verificado

- **Aparelho real**: PWA instalado (Chrome/Edge desktop, Android) em janela `standalone` e Safari/iOS — o ciclo foi provado em Chromium headless no mesmo protocolo (SW/`controllerchange`/`skipWaiting`/`clients.claim`), não em dispositivo físico.
- **Espera de 30 min / 24 h**: o intervalo periódico e a revalidação de `/sw.js` pelo navegador foram exercitados por chamada direta (`visibilitychange`/`online` → `reg.update()`), não esperando o relógio.
- **Duas abas reais** (outra aba aplicando a atualização): coberto por teste unitário com service worker falso, não em duas abas reais do Chromium.
- **Reload automático × prompt**: o caminho escolhido é prompt; não foi medido comportamento de reload automático (não existe).
- **Leitor de tela real** (NVDA/VoiceOver/TalkBack) no aviso: só marcas ARIA (`role="status"`, `aria-live="polite"`) e contraste medidos.
- **5xx durante deploy real no Fly**: o fallback do SW para 5xx foi verificado por teste de template, não por um deploy real com resposta 5xx capturada.
