# Evidência — PI · PWA não instala: diagnóstico de installability, correção, deploy e instruções

**Card:** t_eaa0242c (PI) · **Data:** 2026-12-30 (madrugada, UTC-3) · **Prod:** https://mestral-rpg.fly.dev
**Relato do dono:** em PC Chrome e Android Chrome não aparecia a opção de instalar como app, mesmo depois de desinstalar o PWA antigo e limpar dados do site.

## 1. Resumo executivo

- **Critérios de installability do Chromium já passavam no prod v3 antes de qualquer mudança:** `Page.getInstallabilityErrors` = `[]` (0 erros) e `Page.getAppManifest` = `errors: []`, em Chromium 161 headless, contra `https://mestral-rpg.fly.dev`; manifest 200 `application/manifest+json`, ícones 192/512/maskable 200 com dimensões reais corretas, `sw.js` 200 JS `no-cache` registrado e ativo (scope `/`, handler de `fetch`).
- **`beforeinstallprompt` dispara no Chrome real:** verificado em **Chrome 161 headed** (perfil novo, Windows) contra o prod — `fired: true`, `installabilityErrors: []`. No Chromium **headless** o evento **não** dispara (limitação do headless, não do app).
- **Causa do relato (descoberta/UX, não installability quebrada):** o cartão «Instalar o Mestral» do app novo só renderizava se `beforeinstallprompt` chegasse **e** apenas dentro da **Mesa** (exige login + campanha). Em login/Setup/lista de campanhas não havia nada; no iOS (sem prompt) nunca aparecia; faltavam também as metas `mobile-web-app-capable`/`apple-mobile-web-app-*`, o `apple-touch-icon` 180×180 real (o link apontava para o ícone 192) e o `id` no manifest; o CSS do cartão não existia; e o registro do SW não tinha `scope: '/'` explícito. O app antigo tinha um banner de instalação **global** (montado no `document.body`, em qualquer tela, inclusive login) e mostrava a instrução do iOS no mount.
- **Correção:** cartão passa a aparecer **sempre que não instalado e não dispensado** (com prompt → botão «Instalar app»; sem prompt → instrução por plataforma), estado de modo app (`display-mode: standalone`), bloco «Instalar o app» em **Ajuda → Este dispositivo** (inclui religar o convite), manifest com `id`, head com apple-touch 180 + metas mobile/apple, `register('/sw.js', { scope: '/' })`, estilos do cartão. **Sem mudança em `app/server`** (Content-Type/cache já corretos) e Dockerfile já restrito ao contexto `app/`.
- **Depois:** `Page.getInstallabilityErrors` = `[]` e `getAppManifest` sem erros no build local **e** no prod após deploy (v4); `beforeinstallprompt` dispara em Chrome headed; SW novo `76acc6a218a2` ativo; 0 erros de console; 1280×720 e 360×800 sem overflow.

## 2. Diagnóstico ANTES (prod v3, build SW `02c48d3473d3`, deploy 2026-12-29 21:53 UTC-3)

### 2.1 HTTP (curl)

| Recurso | Status | Content-Type | Cache-Control | Observação |
|---|---|---|---|---|
| `GET /` (e `/login`, `/setup`) | 200 | `text/html; charset=utf-8` | `no-cache` | `<link rel="manifest" href="/manifest.webmanifest">` presente; `apple-touch-icon` → `/icons/icon-192.png`; **sem** metas `mobile-web-app-capable`/`apple-mobile-web-app-*` |
| `GET /manifest.webmanifest` | 200 | `application/manifest+json` | `no-cache` | JSON válido, 794 bytes; `name`, `short_name`, `lang`, `start_url: "/"`, `scope: "/"`, `display: "standalone"`, cores `#12100d`, ícones 192/512 (`any`) + 512 (`maskable`); **sem `id`** |
| `GET /icons/icon-192.png` | 200 | `image/png` | `no-cache` | 192×192 |
| `GET /icons/icon-512.png` | 200 | `image/png` | `no-cache` | 512×512 |
| `GET /icons/maskable-512.png` | 200 | `image/png` | `no-cache` | 512×512 |
| `GET /icons/apple-touch-icon.png` | 200 | `image/png` | `no-cache` | 180×180, **gerado e servido mas não referenciado** no `<head>` |
| `GET /sw.js` | 200 | `application/javascript; charset=utf-8` | `no-cache` | 7283 bytes, `VERSION = '02c48d3473d3'`, 22 no precache, handler de `fetch` |

### 2.2 CDP — Chromium 161 headless (Playwright 1.5x do repo `app/e2e`), 1280×720, prod

```
rootStatus: 200
manifestLink: { href: "/manifest.webmanifest", abs: "https://mestral-rpg.fly.dev/manifest.webmanifest" }
manifestStatus: { status: 200, contentType: "application/manifest+json" }
sw: registrations[0] = { scope: "https://mestral-rpg.fly.dev/", active: ".../sw.js", activeState: "activated",
                          swFetch: { status: 200, contentType: "application/javascript; charset=utf-8",
                                     cacheControl: "no-cache", version: "02c48d3473d3", hasFetchHandler: true } }
sw.ready: { ok: true, scope: "https://mestral-rpg.fly.dev/" }
Page.getInstallabilityErrors: []
Page.getAppManifest: { url: "https://mestral-rpg.fly.dev/manifest.webmanifest", errors: [] }
console: [] · pageerrors: [] · failedRequests: []
```

### 2.3 `beforeinstallprompt` (Chrome real, headed, perfil novo)

```
modo: "headed"  (Chrome/161.0.0.0 em Windows, Playwright launchPersistentContext)
installabilityErrors: []
state.bip: { fired: true }
state.controller: true · registrations: [{ scope: "https://mestral-rpg.fly.dev/", active: "activated" }]
errors: []
```

Headless: `bip.fired = false` (esperado — o headless não despacha `beforeinstallprompt`).

### 2.4 Lighthouse (observação)

`lighthouse 13.9.1` está instalado neste ambiente, mas a categoria **`pwa` foi removida do Lighthouse na v12+** (não há auditoria de installability no LH atual) — por isso a prova objetiva de installability é o CDP `Page.getInstallabilityErrors` / `getAppManifest`. Uma corrida de LH no prod pós-deploy (v4) deu **performance 100 · acessibilidade 100 · best-practices 100 · SEO 91** (ver §7).

### 2.5 Código (antes)

- `app/web/src/screens/Mesa.jsx` `CartaoInstalar`: `if (!pwa.instalavel || pwa.instalacaoDispensada) return null` — só aparecia com `beforeinstallprompt` capturado; renderizado só na Mesa.
- `app/web/src/pwa.js`: `beforeinstallprompt` → `instalavel: true`; `instalarApp()` → `prompt()`/`userChoice`; `appinstalled`; dispensa em `localStorage['mestral.instalacao']`; `navigator.serviceWorker.register('/sw.js')` dentro de `load`; **não** checava `display-mode: standalone`; **não** havia instrução por plataforma; `registrarPWA()` era chamado uma vez em `main.jsx`.
- `app/web/src/styles/app.css`: **nenhuma** regra `.mesa-instalar*`.
- `app/web/index.html`: manifest/ícone/apple-touch-icon(192)/theme-color; sem metas mobile/apple.

## 3. O que o app antigo (`mestral-rpg-app`, somente PWA) fazia diferente

Leitura autorizada pelo dono no meio da execução, restrita a manifest/`<head>`/SW/registro e lógica do aviso de instalação (`web/public/manifest.webmanifest`, `web/index.html`, `web/src/pwa-register.js`, `web/pwa/sw.js`, `web/vite.config.js`). Nada de CSS/markup/telas foi copiado.

| Aspecto | Antigo | Novo (antes) | Adotado / adaptado |
|---|---|---|---|
| Manifest | 192/512 any + 512 maskable, `display: standalone`, cores, sem `id` | igual, sem `id` | **adicionado `id: "/"`** (não existia no antigo) |
| `<head>` | manifest, theme-color, apple-touch-icon (ícone 192), `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style` | sem as 3 metas; apple-touch 192 | **adaptado:** metas adotadas (mesmos valores) + `apple-mobile-web-app-title`; apple-touch passa ao PNG 180×180 real gerado pelo build |
| Registro do SW | `register('/sw.js', { scope: '/' })` no import | `register('/sw.js')` (scope padrão `/`) no `load` | **adotado `scope: '/'` explícito**; mantido no `load` |
| Aviso de instalação | banner global em `document.body`, em **qualquer tela** (login inclusive); aparece no `beforeinstallprompt`; no iOS mostra instrução no mount; some se dispensado (`localStorage`), se `display-mode: standalone` ou em `appinstalled`; `prompt()` no clique e `userChoice` | cartão só na **Mesa** e só com prompt; sem iOS; sem check de standalone | **lógica adotada/adaptada** ao cartão aprovado (`ux/03 §8.9` — cartão dispensável na Mesa, não modal): mostra com prompt (botão) **ou** sem prompt (instrução por plataforma), some em modo app (`emModoApp`), `appinstalled`, dispensa persistida por dispositivo em `localStorage['mestral.instalacao']`; **acrescentado** bloco em Ajuda → Este dispositivo para descoberta/religar. Sem banner global no login (fora do desenho aprovado) |
| SW (`fetch`/cache) | network-first em navegação, cache-first em assets, `clients.claim()` no activate, sem `skipWaiting` automático | equivalente (mesma arquitetura) | nada a mudar neste card (fluxo de update é o card PU) |
| Prompt nativo do Chrome | — | — | no PC/Android o Chrome também oferece pelo ícone da barra de endereço / menu ⋮ (documentado em `app/docs/fase-b/pwa-instalacao.md`) — independe do cartão do app |

**Conclusão da comparação:** a installability não diferia (mesmo conjunto de manifest/ícones/SW); o que diferia era **onde e quando o convite aparece** (global desde o login + iOS) e metas do `<head>`.

## 4. Correção (commits)

- `fix(web): pwa instalavel — manifest, icones e service worker` (`a26de4e`)
  - `app/web/public/manifest.webmanifest`: `"id": "/"`.
  - `app/web/index.html`: `apple-touch-icon` 180×180 `/icons/apple-touch-icon.png`; `icon` 512; `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`.
  - `app/web/src/pwa.js`: `emModoApp()` (`display-mode: standalone|window-controls-overlay|minimal-ui` e `navigator.standalone`), `plataformaInstalacao(ua)`, `instrucoesInstalacao(ua)` (Android/desktop/iOS), `religarInstalacao()`; `estado.instalado` nasce de modo app; `appinstalled` → instalado; `register('/sw.js', { scope: '/' })`; dispensa mantém chave `mestral.instalacao` e descarta o evento.
  - `app/web/src/screens/Mesa.jsx`: cartão renderiza se `!instalado && !dispensada`; com prompt → «Instalar app» + texto offline; sem prompt → instrução da plataforma; botões `ms-btn--48`/44×44.
  - `app/web/src/screens/Ajuda.jsx`: bloco «Instalar o app» em «Este dispositivo» (estado, instrução, «Instalar app» quando há prompt, «Mostrar de novo o convite na Mesa» quando dispensado, como remover).
  - `app/web/src/styles/app.css`: layout `.mesa-instalar*` e `.ajuda-instalar` (inexistentes antes).
  - **Sem mudança em `app/server`:** `/manifest.webmanifest` já sai `application/manifest+json`; `/`, `/index.html`, `/manifest.webmanifest`, `/sw.js` e `/icons/*` já saem `no-cache`; `/assets/*` hasheados `immutable`. `app/Dockerfile` usa contexto `app/` (não copia o `index.html` da raiz do repo — conferido).
- `test(web): contrato de installability e cartao de instalacao` (`c28807c`)
  - `app/web/test/pwa-instalacao.test.js`: 10 testes — contrato estático (manifest `id`/`start_url`×`scope`/`display`/cores/ícones 192+512 any e maskable com PNG real/apple-touch 180 real/metas/registro do SW com scope+fetch) e comportamento (`beforeinstallprompt` → instalável, `instalarApp()` chama `prompt()`, dispensa persiste/religa, `appinstalled`, modo app, dispensa pré-existente).
- Do card anterior (P1) na mesma `main`: `43e2cc2 test(e2e): suite playwright versionada da mesa` (não é meu; entra no push fast-forward).

### Testes locais (reais)

```
app/web: npx vitest run            → Test Files 11 passed (11) · Tests 106 passed (106)
app: npm run build                 → vite build ok · pwa-build: sw.js versão 76acc6a218a2 · 22 arquivos no precache
```

## 5. Prova DEPOIS — build local (`http://127.0.0.1:3187`, `DATA_DIR` temporário, `NODE_ENV=production`)

- `Page.getInstallabilityErrors`: `[]` · `Page.getAppManifest`: `errors: []` (manifest `id: "/"`).
- Manifest 200 `application/manifest+json`; ícones 192×192 / 512×512 / 512×512 (maskable) 200 `image/png`; `sw.js` 200 JS `no-cache` versão `76acc6a218a2`; `navigator.serviceWorker.ready` ok; console 0 erros.
- Chrome headed (perfil novo): `beforeinstallprompt` **disparou** (`fired: true`), `installabilityErrors: []`.
- **Cartão na Mesa (build real, conta/campanha criadas via API, 1280×720 e 360×800):**
  - sem prompt: título «Instalar o Mestral como app», texto «No Chrome ou Edge do computador: ícone de instalar na barra de endereço → «Instalar».», botões fechar 44×44 e «Agora não» 114×48, overflow horizontal 0, 0 erros de console;
  - com `beforeinstallprompt` simulado: aparece «Instalar app» 124×48; clique → `prompt()` chamado 1×; «Agora não» → cartão some, `localStorage['mestral.instalacao'] = 'dispensada'`, persiste após reload;
  - 360×800 idêntico (sem overflow).
- **Ajuda → Este dispositivo** (`/c/{id}/ajuda`): bloco «Instalar o app» renderiza (instrução do desktop + como remover), overflow 0, 0 erros.

## 6. Deploy no Fly

```
cd app && flyctl deploy --remote-only -a mestral-rpg
→ release v4 · imagem mestral-rpg:deployment-01MB2HQ09GR130QN2JMZA7C4FA
→ machine 8745346b67d008 · checks 1 total, 1 passing · /api/health 200
→ /sw.js sha256 39c618e9309d24063fcbe3be41996f54a7c828a52adc597ed51eb6c1c8b8fdd1 · VERSION '76acc6a218a2'
```

Volume `mestral_data` e dados em `/data/fase-b` intocados; nenhum segredo impresso; `flyctl releases` mostra v4 complete.

## 7. Prova DEPOIS — prod (`https://mestral-rpg.fly.dev`, v4)

- `GET /` 200 `text/html; charset=utf-8` `no-cache`; manifest linkado; `apple-touch-icon` 180; metas mobile/apple presentes.
- `GET /manifest.webmanifest` 200 `application/manifest+json` com `"id": "/"`.
- Ícones 192/512/maskable 200 `image/png` com dimensões reais; `/icons/apple-touch-icon.png` 200.
- `GET /sw.js` 200 `application/javascript; charset=utf-8` `no-cache`, `VERSION = '76acc6a218a2'`, `fetch` handler; registrado/ativo scope `/`.
- CDP `Page.getInstallabilityErrors`: `[]` · `Page.getAppManifest`: `errors: []` · console 0 · 0 requests falhas.
- Chrome 161 headed (perfil novo): `beforeinstallprompt` **fired: true**; `installabilityErrors: []`.
- Smoke 2 viewports (prod): 1280×720 e 360×800 → status 200, manifest 200 `application/manifest+json`, 3 ícones 200, SW `ready` ok, `installabilityErrors: []`, overflow 0, console 0.
- Lighthouse 13.9.1 (prod v4, `--only-categories=performance,accessibility,best-practices,seo`, CHROME_PATH = Chromium 1260 do Playwright): performance 100 · acessibilidade 100 · best-practices 100 · SEO 91.

### Antes × depois (mesmos comandos)

| Medida | Antes (v3, `02c48d3473d3`) | Depois (v4, `76acc6a218a2`) |
|---|---|---|
| `Page.getInstallabilityErrors` (Chromium headless, prod) | `[]` (0) | `[]` (0) |
| `Page.getAppManifest.errors` | `[]` | `[]` |
| `beforeinstallprompt` (Chrome headed, prod) | dispara | dispara |
| Manifest `id` | ausente | `"/"` |
| `apple-touch-icon` no `<head>` → arquivo 180×180 | apontava p/ `icon-192.png` | `/icons/apple-touch-icon.png` (180×180) |
| Metas `mobile-web-app-capable` / `apple-mobile-web-app-*` | ausentes | presentes |
| Cartão de instalação sem prompt (iOS, navegador sem prompt, antes do evento) | não existia | instrução por plataforma (Mesa + Ajuda) |
| Cartão de instalação em modo app (`standalone`) | podia aparecer | escondido (`emModoApp()`) |
| Descoberta fora da Mesa | nenhuma | Ajuda → Este dispositivo (+ religar convite) |

## 8. O que NÃO foi verificado

- **Instalar de fato num Android físico / iOS físico** e concluir o diálogo nativo do Chrome/WebAPK (headless não abre o prompt nativo; headed provou só que o evento dispara e os critérios passam) — o dono valida no aparelho depois do deploy, reabrindo com dados do site limpos.
- **Edge desktop** (mesma engine Chromium, mas não executado aqui) e **Safari iOS real** (a regra «Compartilhar → Adicionar à Tela de Início» é documental/da especificação; o cartão no iOS não foi observado em aparelho).
- **Estado do aparelho do dono** (se o PWA/SW antigo ainda está registrado): coberto pelas instruções de limpeza; não foi possível inspecionar os dispositivos dele.
- **Lighthouse `--only-categories=pwa`**: categoria removida no Lighthouse 13 (instalado 13.9.1); só as 4 categorias restantes foram medidas (acima).
- **Suíte e2e (`app/e2e`)**: não executada aqui (card P1 em andamento no mesmo workspace, com alterações não commitadas de outro card que não foram tocadas).
- PWA em **Firefox desktop**: não instala por limitação do navegador (documentado); não é falha do app.
