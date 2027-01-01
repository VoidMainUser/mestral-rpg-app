# Arquitetura da Fase B — Mestral RPG (app reconstruído)

- **Card:** B1 · **Data:** 2026-12-29 · **Estado:** arquitetura fechada para a Fase B (Gate 0 aprovado pelo dono)
- **Atualizações pós-B1 (31/12/2026, conferidas no código):** a SPA tem **50 rotas + 404** (`app/web/src/router.js`; eram 36), com auth v2 e landing; o servidor tem **88 rotas HTTP** em **20 arquivos** `.route.js` (eram 75/18) e migrações **001–014**; o tema claro é **global no topo** (continua do dispositivo, ADR-0009) e o auth v2 (Google GIS + Resend, ADRs 0016–0023) adiciona `google-auth.js`, `mailer.js`, `mail-templates.js`, `auth-tokens.js`, `account-delete.js`, `reauth.js` e `catalog-i18n.js` — ver `auth-v2\arquitetura-auth.md`. **Correções factuais desta rodada:** `scripts/catalog-build.mjs`, `backup-externo.mjs` e `e2e-smoke.mjs` (§5) **não existem** em `app/scripts/` (drift D2); a regra `MestralOOM`/`ops/prometheus-alerts.yml` (§11) **não está versionada** (D3); não há `backup.yml` (D4); o reset de senha pós-auth v2 tem fluxo público por e-mail (`/api/auth/forgot-password` + `/api/auth/reset-password`, ADR-0017) além da troca autenticada.
- **Escopo:** código de produção em `app\` (servidor `app\server`, interface `app\web`), na mesma `main`, a partir do protótipo aprovado (`ux\07-prototipo`: 36 rotas + 404) e do escopo herdado (`ux\00`, `ux\03`, `ux\08`, `ux\10`, `ux\11`, `ux\12`, ADRs `decisoes\ADR-0001..0009`).
- **Regra da reconstrução:** a **interface não se redesenha** (é a de `ux\07` + DS `ux\05`); o original `C:\Users\jonna\Documents\mestral-rpg-app` foi lido **somente** em `server\src`, `server\migrations`, `server\catalog`, `docs\` permitidos, `README.md` e arquivos de deploy/build — **nunca** `web\` nem os caminhos proibidos.
- **Convenção de evidência:** `arquivo:linha` é relativo à raiz do original (`C:\Users\jonna\Documents\mestral-rpg-app\`), a menos que o caminho comece por `ux\`, `decisoes\` ou `app\` (destino). `[V]` = verificado no código do original (lido nesta fase); `[D]` = decisão desta arquitetura; `[NV]` = não verificado.
- **Decisões registradas:** `decisoes\ADR-0010` … `ADR-0015`; ratificações em `ADR-0007/0008/0009`.

---

## 1 · Visão (C4 nível 1 — contexto)

```mermaid
flowchart LR
  GM["Mestre (navegador / PWA, 360×800 e 1280×720)"] -->|HTTPS · cookie de sessão · WS| S
  PJ["Jogador (navegador / PWA)"] -->|HTTPS · cookie de sessão · WS| S
  VIS["Visitante do convite (sem conta)"] -->|HTTPS público| S
  S["Mestral RPG Fase B — Fastify 5 (API /api + WS /ws + estáticos)"] --> DB[("SQLite WAL — DATA_DIR/mestral.db")]
  S --> UP[("DATA_DIR/uploads — retratos ≤ 2 MiB")]
  S --> BK[("DATA_DIR/backups — .db.gz 7+4+12")]
  S -.->|opcional, desligado por padrão| LS["Litestream 0.5.21 → S3/R2"]
  S --> CAT["Catálogo SRD 5.2.1 local (14 tipos · 1.326 registros, CC BY 4.0)"]
  S --> HOST["Fly.io: 1 Machine shared-cpu-1x 512 MB, volume mestral_data 1 GB em iad"]
```

- **Atores:** mestre (`memberships.role='gm'`), jogador (`role='player'`), visitante do convite (sem sessão: prévia/aceite), sistema (seed de 1º usuário). Papéis fixos — `access.js:27`.
- **Sistema externo único:** hospedagem Fly.io (proxy HTTPS/WSS, volume, auto-stop) e o catálogo SRD versionado em disco (sem chamadas de rede em runtime — `catalog.js:70-119`).
- **Fora de escopo (ADR-0005 do destino):** mapa tático, áudio/voz/vídeo, dado 3D, push, e-mail/SMTP, multissistema. Não há dependência externa de UI (sem CDN, sem fontes externas — `ux\01`, `ux\03`).

---

## 2 · Containers (C4 nível 2)

```mermaid
flowchart TB
  subgraph B["Navegador / PWA (app\web)"]
    R["SPA React 19 + Vite 8 — 36 rotas + 404, 5 abas"]
    SW["Service worker próprio (shell + leitura offline escopada)"]
    LS2["localStorage: mestral.tema · apontamentos · outbox (mestral:outbox:v1)"]
  end
  subgraph S["Servidor app\server (Node ≥ 22, Fastify 5, Zod 4, ws)"]
    HTTP["Rotas /api/* (76) — JSON estrito, no-store"]
    WSH["Hub WS /ws — 3 frames ↑, 5 ↓, presença, retomada por seq"]
    ST["Estáticos web/dist + fallback SPA"]
    DOM["Domínio: ficha/derivados · rolagem · combate/morte · catálogo/NPC · notas/sessões · transferência"]
    SQL["better-sqlite3 (WAL, busy_timeout 5000) + migrações versionadas"]
  end
  R -->|fetch| HTTP
  R <-->|wss| WSH
  SW --> ST
  R --> LS2
  HTTP --> DOM --> SQL
  WSH --> DOM
  ST --> R
  SQL --> DB2[("DATA_DIR/mestral.db + uploads/ + backups/")]
```

| Container | Responsabilidade | Tecnologia | Decisão |
|---|---|---|---|
| **`app\web`** | Interface completa do protótipo aprovado (5 abas + shell público + 404), PWA instalável com leitura offline, tema claro/escuro por dispositivo, splash do card S. | React 19 · Vite 8 · CSS do DS `ux\05` (tokens + C1–C23) · service worker escrito à mão · Vitest | ADR-0010, ADR-0009 (ratificado) |
| **`app\server`** | API REST, WS, autorização por papel/audiência, domínio 5e 2024, persistência SQLite, catálogo, export/import, health/metrics, estáticos. | Node ≥ 22 · Fastify 5 · Zod 4 · `ws` · `better-sqlite3` (WAL) · `@node-rs/argon2` · `@fastify/cookie` · `@fastify/multipart` · `@fastify/static` | ADR-0010, ADR-0011 |
| **Persistência** | Um arquivo SQLite em `DATA_DIR` + diretório de uploads + backups; volume Fly `mestral_data` (1 GB) em `/data`. | SQLite WAL; retratos como arquivo no disco (metadados no banco) | ADR-0010, ADR-0015 |
| **Deploy** | `Dockerfile` multi-stage (Node 22) + `fly.toml` + GitHub Actions (CI e backup diário) no **repo recriado** (mesmo nome). | Fly.io `mestral-rpg` (região `iad`), volume 1 GB, `auto_stop` | ADR-0015, `deploy-fly.md` |

Fronteiras:
- O navegador **nunca** é fonte de verdade de dado de jogo: rolagem nasce no servidor (`rolls.route.js:96-104`), PV/contadores/deathState são derivados no servidor (`sheet-calc-combat.js:71-115`), evento só é publicado após o commit (`events.route.js:145-146`; `rolls.route.js:139-140`).
- O servidor **sempre** filtra audiência (papel, sussurro, `gm_only`, handout redigido, `privateNotes` de NPC, rolagem `gm`) — em HTTP e em WS (`events.js:141-150`; `ws.js:430-513`; `statblocks.js:141-165`; `handout.js:12-43`).

---

## 3 · Componentes internos de `app\server`

### 3.1 Estrutura de diretórios (novo)

```
app/
├─ package.json            # npm workspaces ["server","web"]; scripts raiz: dev, build, test, start, smoke, backup, restore
├─ package-lock.json
├─ Dockerfile              # multi-stage node:22-bookworm-slim (build web → runtime server) — ver deploy-fly.md
├─ .dockerignore
├─ fly.toml
├─ server/
│  ├─ package.json         # "type":"module", engines node>=22
│  ├─ src/                 # cópia adaptada de server/src do original (reuso, §5) + módulos novos
│  │  ├─ server.js config.js db.js app.js logger.js metrics.js
│  │  ├─ auth.js passwords.js access.js ratelimit.js write-limit.js request-id.js concurrency.js
│  │  ├─ events.js ws.js handout.js notes.js sessions.js
│  │  ├─ dice.js combat.js sheet-schema.js sheet-calc*.js sheets.js spell-slots.js srd2024.js
│  │  ├─ catalog.js catalog-aliases.js catalog-license.js catalog-snapshot.js
│  │  ├─ statblock-schema.js statblocks.js uploads.js campaign-transfer.js housekeeping.js
│  │  ├─ death.js          # [NOVO] regras 5e 2024 de teste de morte e marcação manual (ADR-0013)
│  │  ├─ hp.js             # [NOVO] operações de dano/cura/PV temporário/excedente (ADR-0013)
│  │  ├─ routes/           # 17 arquivos .route.js do original + join.route.js (convite logado) — §3.2
│  │  ├─ rulesets/         # dnd5e-2024 (srd.js, catalog-data.js), index.js
│  │  └─ transfer/         # export.js import.js format.js schema.js
│  ├─ migrations/          # 001…012 (cópia) + 013-death-save-events.sql (novo)
│  ├─ catalog/             # srd-5.2.1.json + manifest.json (cópia do original: 14 tipos, 1.326 registros)
│  └─ test/                # Vitest: unit + integração (rotas com inject, WS, derivações)
├─ web/                    # ver §4
└─ docs/fase-b/            # esta pasta
```

- **Workspaces npm** no `app\package.json` (`["server","web"]`): um `package-lock.json` só, um `npm ci` só na imagem (`Dockerfile`) e scripts de raiz que delegam (`npm run build -w web`, `npm test` em ambos). [D]
- `app\server` **não** depende de `app\web` em runtime; serve `app\web\dist` como estático (padrão `STATIC_DIR = <app>/web/dist`, como `config.js:36` fazia com `web/dist`).

### 3.2 Módulos e responsabilidades — servidor

| Módulo (reuso `[V]`) | Papel | Evidência |
|---|---|---|
| `server.js` | Boot: `loadConfig` → `openDb` → `buildApp` → listen → housekeeping; shutdown gracioso com teto de 10 s | `server.js:30-120`; `config.js:28-91` |
| `db.js` | Runner de migrações (`.sql` pendentes em transação, `schema_migrations`, `foreign_keys=OFF` durante migração + `foreign_key_check`, WAL, `busy_timeout 5000`) | `db.js:18-58` |
| `app.js` | Plugins (`@fastify/cookie`, `@fastify/multipart`, `@fastify/static`), registro automático de `routes/*.route.js`, `Cache-Control` por classe, fallback SPA, `trustProxy` do Fly, `x-request-id`, limite de corpo | `app.js:80-89`, `:93-128`, `:269-299`; `ux\00:105` |
| `auth.js` | Sessão opaca `mestral_sid` (hash SHA-256 no banco), `createSession`/`getSessionUser`/`revokeSession`, `requireAuth`, `isOriginAllowed`, cookie `HttpOnly; SameSite=Lax; Secure` em produção, `maxAge` 30 dias | `auth.js:5`, `:11-23`, `:89-127`, `:137-173` |
| `passwords.js` | Argon2id; política 10–200 chars | `passwords.js:3-13` |
| `access.js` | `requireMember`/`requireGm`/`canManageCharacter`; não-membro → `404 campaign_not_found`; papel insuficiente → `403 forbidden` | `access.js:27`, `:32-73` |
| `request-id.js` + migração 010/011 | Idempotência por `requestId` (`[A-Za-z0-9._-]{1,64}`), escopo `(dono, escopo, request_id)` | `request-id.js:58-87` |
| `concurrency.js` | Concorrência otimista `ETag`/`If-Match`/`expectedUpdatedAt` → `409 conflict` com `currentVersion`/`current` | `concurrency.js:27-116` |
| `ratelimit.js` / `write-limit.js` | Limites (tabela §13) | `config.js:55-61`; `write-limit.js:43-50`, `:62-99` |
| `dice.js` | Gramática `NdS(kh|klN)?`, RNG `crypto.randomInt`, `kept`, limites (100 dados/grupo, 200 total) | `dice.js:3-9`, `:62-113`, `:120-156`, `:166` |
| `sheet-schema.js` / `sheet-calc*.js` / `sheets.js` / `spell-slots.js` / `srd2024.js` | Modelo de ficha Zod estrito + derivados 5e 2024 (CA, PV, iniciativa, perícias, salvaguardas, ataques, espaços, preparadas, `deathState`); espelho do JSON no banco | `sheet-schema.js:1-534`; `sheet-calc-combat.js:102-106`; `srd2024.js` (re-export) |
| `combat.js` | Combate ativo único, ordem `initiative DESC, position ASC, id ASC`, turnos/rodadas, vínculo a ficha (PV/CA/condições derivados a cada leitura), condições do tracker, iniciar das fichas, rolar iniciativas, encerrar | `combat.js:40-76`, `:147-164`, `:222-260`, `:360-402`, `:429-570` |
| `events.js` | DTO do evento, lista filtrada (`after`/`limit`/`tail`), `appendEvent`, `canReadEvent` | `events.js:11-21`, `:116-192` |
| `ws.js` | Hub WebSocket: autenticação por cookie, `Origin`, rate 30 msg/s, heartbeat 30 s, backpressure, salas, presença, entrega por audiência (1 frame por audiência, handout redigido) | `ws.js:5-15`, `:177-204`, `:251-288`, `:351`, `:430-513` |
| `handout.js` / `notes.js` / `sessions.js` | Snapshot de handout (trecho 280 chars; `excerpt:''` para não-GM em `gm_only`); notas `gm_only`/`public`; sessões | `handout.js:12-43`; `notes.js:38-56`; `sessions.js:21-30` |
| `catalog*.js` | Snapshot SRD validado por SHA-256/contagem; busca determinística (NFD, pontuação, fallback PT→EN); licença pública | `catalog.js:70-119`, `:147-195`, `:300-372`; `catalog-license.js:1-28` |
| `statblock-schema.js` / `statblocks.js` | Biblioteca privada de NPCs (18 campos compartilháveis, projeção por campos, `privateNotes` nunca exposto) | `statblock-schema.js:6-25`, `:281-295`; `statblocks.js:141-165` |
| `uploads.js` | Retrato: PNG/JPEG/WebP por magic bytes ≤ 2 MiB; substitui/anula o upload anterior; arquivo em `DATA_DIR/uploads/<characterId>/<uploadId>.<ext>` | `uploads.js:5-9`, `:92-178` |
| `transfer/*` | Export v2 / import v1–v2 (`mestral-campaign`), tetos simétricos, idempotência por `import-<sha256>`, transação única | `transfer/format.js:7-34`; `transfer/export.js:232-271`; `transfer/import.js:15-49`, `:51-394` |
| `housekeeping.js` | Expurgo de sessões velhas; retenção de sussurros (30 dias padrão); poda opcional de eventos | `housekeeping.js:107-133`; `config.js:39-50` |
| `logger.js` / `metrics.js` | Log JSON por linha (`request_id`, `user_id`, `campaign_id`, `route`, `status`, `duration_ms`, `err`); métricas Prometheus | `logger.js:1-103`; `README.md:120` |
| **`death.js`** `[NOVO]` | Teste de morte (d20 puro, CD 10; nat 20 → 1 PV; nat 1 → 2 falhas; 3/3 → `stable`/`dead`), marcação manual do GM, regras de dano em 0 PV (1 falha; 2 em crítico), excedente ≥ PV máx → morte imediata, cura > 0 zera contadores — **tudo no servidor, na mesma transação** (ADR-0013) | `ux\10` §3–§4 |
| **`hp.js`** `[NOVO]` | Dano/cura/PV temporário com as regras 5e 2024 (absorve PV temporários; excedente; falha em 0 PV; reset na cura) e evento `hp` estendido | `ux\10` §3; ADR-0013 |
| **`routes/join.route.js`** `[NOVO]` | `POST /api/invites/:token/join` — aceite de convite por **conta existente** (ADR-0012) | ADR-0012 |

### 3.3 Rotas (visão macro) — detalhe em `contrato-api.md`

- **17 arquivos de rota** do original + 1 novo (`join.route.js`) = **18 arquivos**; **70 rotas HTTP herdadas + 6 novas = 76**; ver `contrato-api.md` §2 e §3.
- **WS:** 1 endpoint (`/ws`), 3 frames cliente→servidor (`subscribe`, `unsubscribe`, `ping`), 5 servidor→cliente (`subscribed`, `presence`, `event`, `pong`, `error`) — sem novo tipo de frame; novo **tipo de evento** `death_save` no feed (`events.type`, migração 013).
- **Estáticos:** `GET /` e fallback SPA (não-`/api`, GET) → `web/dist/index.html` com `no-cache` e ETag; `/assets/*` com hash → `immutable, max-age=31536000`; `/sw.js`, `/manifest.webmanifest` → `no-cache`. [V] `app.js:93-128`, `:247-267`.

---

## 4 · Componentes internos de `app\web`

```
app/web/
├─ package.json            # react 19, react-dom 19, vite 8, @vitejs/plugin-react, vitest, jsdom, testing-library, playwright-core (dev)
├─ index.html              # <script> de tema antes do paint + splash (1× por sessão) — ADR-0009 / ux\12
├─ vite.config.js          # build em dist/; dev proxy /api e /ws → http://localhost:3000
├─ public/
│  ├─ manifest.webmanifest # name/short_name "Mestral RPG", lang pt-BR, standalone, theme/background #0f1115, ícones 192/512/maskable
│  └─ icons/               # ícone = símbolo #i-dado (SVG exportável do C23) em PNG 192/512/maskable
├─ sw/                      # service worker próprio (template + script de build com precache/versão)
└─ src/
   ├─ main.jsx / App.jsx    # bootstrap, router de History API, shell (público × campanha), 404
   ├─ router.js             # tabela das 36 rotas + 404 do protótipo (§ plano-implementacao.md §5)
   ├─ api.js                # fetch JSON com cookie; erros → códigos do contrato; x-request-id por gesto
   ├─ ws.js                 # conexão /ws, subscribe, retomada after=<lastSeq>, presença, backoff
   ├─ outbox.js             # fila offline (mensagens, sussurros, rolagens; teto 50; mesmo requestId)
   ├─ store/                # estado por campanha (feed, presença, ficha, combate), cache offline escopado
   ├─ screens/              # 36 telas do protótipo (uma pasta/arquivo por tela/aba)
   ├─ components/           # C1–C23 do DS (ux\05) + compositor, feed, cartões, folhas/diálogos
   ├─ styles/               # tokens + C1–C23 copiados de ux\05 (tema escuro :root + html[data-tema="claro"])
   ├─ ficha/                # template 5e 2024 (5 escolhas) + derivados exibidos do servidor + V/D
   ├─ combate/              # tracker, turno do caído (banner 3×3), pular turno, morte
   ├─ pwa.js                # registro do SW só em produção; banners de instalação/nova versão/conexão
   └─ help/                 # apontamentos (localStorage mestral.ajuda.v1.<userId>), glossário, Aparência
```

Decisões de frontend (registradas em ADR-0010):
1. **Sem biblioteca de roteamento:** router próprio de ~80 linhas com **History API** (`/c/:id/mesa`, `/convite/:token`, …) + tabela das 36 rotas + catch-all 404; o servidor já faz fallback da SPA para qualquer GET fora de `/api` (`app.js:247-267`). Evita dependência fora da stack decidida e espelha o roteador do protótipo (`parseRota`, `ux\07-prototipo\index.html`).
2. **CSS do DS copiado de `ux\05`** (100 tokens, C1–C23), sem reescrita; tema claro por `html[data-tema="claro"]` + script no `<head>` (ADR-0009); nenhum token de tema no servidor.
3. **PWA escrito à mão** (manifest + service worker + `scripts/pwa-build.mjs` próprio): `install` precache do shell e assets; `install` **não** faz `skipWaiting` automático (nova versão fica em `waiting` → banner «Atualizar»); `activate` apaga caches antigos e `clients.claim()`; navegação `network-first` com fallback `index.html`; estáticos `cache-first`; leituras `GET /api/campaigns` e `GET /api/campaigns/{id}/…` (exceto `invites`, `export`, `change-password`, `catalog`, `/api/statblocks*`) `network-first` com fallback a cache **escopado por usuário+campanha** (`mestral-api-<escopo>-<versão>`), marcado por header `x-mestral-cached: 1` no servidor de cache; 4xx/5xx **não** caem no cache; `/ws`, non-GET e cross-origin passam direto; logout/troca de conta limpa cache e outbox. (Comportamento descrito em `docs/pwa.md` — doc permitido; o SW do original em `web/` é **proibido** e não foi lido; a implementação é nova.)
4. **Outbox:** só mensagens, sussurros e rolagens (chaves `mestral:outbox:v1`, teto 50, mesmo `requestId` no replay); demais escritas exigem rede e dizem «precisa de conexão» (`docs/pwa.md:100-106`; `docs/adr/0001-pwa-offline-first-limitado.md:40-50`).
5. **Splash (card S):** camada `#splash` irmã do `#app`, 1× por sessão (`sessionStorage.mestral.splash.visto`), auto-dispensa em ~1 s (teto 1,2 s), dispensa por toque/clique/Enter/Esc/Espaço, `prefers-reduced-motion`, `role="status"`, sem armadilha de foco (`ux\12`; AC-106).
6. **Template de ficha:** produtor de documento `sheet` no cliente; grava com `POST /api/campaigns/:id/characters` + `PUT /api/characters/:id/sheet` (+ 2º PUT de `hp.current = max`); sem rota nova (ADR-0003, ratificado).
7. **V/D:** o cliente compõe `2d20kh1`/`2d20kl1` na expressão (sem campo `mode`); rótulo e «descartado» derivam de `groups[].dice[].kept`; cancelamento V+D = `1d20` normal (ADR-0008/0014).

---

## 5 · Reuso do original (o que se copia/adapta e o que é novo)

**Regra:** copiar `server/src` (lógica, sem tela), `server/migrations` 001–012, `server/catalog` e scripts permitidos para `app\server\`; **não** copiar nada de `web\` (proibido ler). Toda adaptação é registrada.

| Item do original (lido) | Vai para `app\server` | Adaptação |
|---|---|---|
| `server/src/*.js` (36 arquivos top-level, `[V]`) | cópia com mesmo nome | `config.js`: `STATIC_DIR` padrão → `app/web/dist`; `DATA_DIR` padrão `./data`; nova env `DB_PATH`/`UPLOADS_DIR`/`BACKUPS_DIR` mantidas. `app.js`: registrar `join.route.js`; `onRequest` de `Origin` em **toda** escrita (§8.3). `events.js`: `canReadEvent` aceita `death_save` (público). `combat.js`: `linkedSheetSummary` ganha `deathState`/`deathSaves`; `skipTurn`; `toCombat` expõe `deathState` por combatente (§ contrato). |
| `server/src/routes/*.route.js` (17) | cópia | `combat.route.js` + rota `skip-turn`; `characters.route.js`/`sheets.route.js` + rotas `/hp`, `/death-save`, `/death-state`, `DELETE /portrait`; `rolls.route.js` inalterada (V/D é expressão); `invites.route.js` inalterada + `join.route.js` novo. |
| `server/migrations/001…012.sql` | cópia idêntica | Nenhuma alteração; a 013 é nova (§6). |
| `server/catalog/srd-5.2.1.json` + `manifest.json` | cópia idêntica | Nenhuma (SHA-256 verificado pelo loader — `catalog.js:70-119`). |
| `server/src/rulesets/dnd5e-2024/*` | cópia | Nenhuma (15 condições, 18 perícias, 8 maestrias, 12 classes — `srd.js:12-158`). |
| `scripts/backup.mjs`, `restore.mjs`, `catalog-build.mjs`, `start-runtime.mjs`, `backup-externo.mjs`, `smoke.mjs`, `e2e-smoke.mjs` | cópia adaptada | Caminhos de `app\` (ex.: `server/src/server.js`); `pwa-build.mjs` **não** é reutilizável (lê `web/pwa`, proibido) → novo em `app\web\sw\`. |
| `Dockerfile`, `fly.toml`, `litestream.yml`, `.github/workflows/*` | base para o card BFly/BG | ver `deploy-fly.md`. |
| `web/**` | **não lido, não copiado** | Interface nova em React a partir de `ux\05`/`ux\07`. |
| `docs/*` permitidos (`fichas`, `combate`, `catalogo-mesa`, `pwa`, `exportacao`, `adr/*`) | referência de comportamento | Não vão para `app\` (o produto é o app; docs da Fase B ficam em `app\docs\fase-b`). |

**Novo na Fase B (além dos módulos §3.2):** `death.js`, `hp.js`, `routes/join.route.js`, migração `013`, `skip-turn`, `DELETE portrait`, `deathState` no DTO do combate (ADR-0013), `hp` event estendido.

---

## 6 · Persistência e migrações

- **Reuso integral das migrações 001–012** (schema de 18 tabelas + `schema_migrations`; detalhe em `modelo-dados.md`):
  001 `users/sessions/campaigns/memberships/invites/characters/uploads/events/rolls/messages` · 002 `characters.sheet_json` · 003 `statblocks/statblock_shares/campaign_sessions/notes` + `events` types `note`,`session` · 004 `combat_sessions/combatants` + type `combat` · 005 type `whisper` + visibility `whisper` · 006 type `handout` · 007 `combatants.character_id` · 008 `combat_conditions` · 009 type `hp` · 010 `request_id` + índices únicos parciais · 011 `events.recipient_user_id`, `events.request_id` + índices de sussurro/mensagem · 012 `password_resets`.
- **Nova: `013-death-save-events.sql`** — reconstrói `events` (padrão da 009/011) incluindo `death_save` no `CHECK(type)`, preservando ids/`sqlite_sequence`/`recipient_user_id`/`request_id`; cria índices únicos parciais de idempotência para `death_save` e `hp` (detalhe e SQL em `modelo-dados.md` §4). **Sem outra mudança de schema**: contadores de morte vivem em `characters.sheet_json.hp.deathSaves` (já zoning-validado — `sheet-schema.js:132-146`), e `deathState` é derivado (`sheet-calc-combat.js:102-106`).
- **Nova (card U4): `014-auth-v2.sql`** — auth v2: `users` reconstruída (`password_hash` nullable, `email_verified_at`), `user_identities` (Google), `auth_tokens` (reset 30 min / verify 24 h, só hash), `events`/`rolls`/`messages`/`notes`/`campaign_sessions`/`combat_sessions` reconstruídas (FKs de anonimização/exclusão de conta) e `invites` reconstruída (+`email`, `note`, `last_sent_at`, `resend_available_at`, `last_email_status`, índice único parcial de pendente por e-mail). SQL canônico em `auth-v2\modelo-auth.md` §3.
- **WAL + `busy_timeout 5000`** (`db.js:18-58`); uma única conexão escrevendo (better-sqlite3 síncrono), transações `IMMEDIATE` para escritas concorrentes (idempotência e combate/morte).
- **Fonte única do histórico:** `events` (mensagens/sussurros/rolagens/hp/morte vivem no `payload_json`; `messages` é legado sem escritor — `events.route.js:89-93`). `rolls` guarda `result_json` e aponta `event_id` (usado também pelo teste de morte para auditoria do d20).
- **Convenção de tempo:** ISO-8601 UTC em TEXT (`new Date().toISOString()`); datas de sessão `YYYY-MM-DD` (calendário, sem fuso).

---

## 7 · Sessão, autenticação, CSRF e segredos (ADR-0011)

| Item | Decisão | Evidência |
|---|---|---|
| Cookie | `mestral_sid` — valor opaco `base64url(32 bytes)`; **HttpOnly**; **SameSite=Lax**; **Secure** quando `COOKIE_SECURE=true` ou `NODE_ENV=production`; `Path=/`; `Max-Age = SESSION_TTL_DAYS × 86400` (padrão **30 dias**) | `auth.js:5`, `:89-99`, `:165-173`; `config.js:37-38` |
| Armazenamento | Só `sha256(token)` em `sessions.token_hash`; `expires_at`, `last_seen_at` (histerese 5 min), `revoked_at` | `auth.js:89-127` |
| Senha | Argon2id (`@node-rs/argon2`); 10–200 caracteres; `verify` com hash dummy para e-mail inexistente (timing) | `passwords.js:3-13`; `auth.js:66-87` |
| Expiração | TTL fixo de 30 dias no `expires_at`; sessão expirada/revogada → `401 unauthorized` em HTTP e fechamento **4401** no WS | `auth.js:107-127`; `ws.js:353-384` |
| Logout | `POST /api/auth/logout` revoga a sessão (`revoked_at`) e limpa o cookie; WS da sessão recebem 4401 no próximo publish | `auth.route.js:73-78`; `ws.js:466-512` |
| Setup | `POST /api/auth/setup` só com 0 usuários (`409 setup_closed`), transação `IMMEDIATE` | `auth.js:43-64` |
| Reset de senha | **Corrigido no BF (S-01):** o reset delegado (GM gerava código e o próprio GM podia consumir) foi removido. Troca de senha é só autenticada pelo próprio usuário com a senha atual (`POST /api/auth/change-password`, `strictObject`, 120/min na família sensível, revoga todas as sessões antigas e abre uma nova). Rotas antigas de reset não existem mais; `password_resets` (migração 012) fica só como histórico. | `password-change.route.js`; `auth.js:changePassword`; `contrato-api.md` §2.17 |
| **CSRF** | (a) `SameSite=Lax` no cookie impede envio cross-site em POST/PUT/PATCH/DELETE; (b) **verificação de `Origin`**: rotas públicas de escrita (`setup`, `login`, `accept`, `join`) exigem `Origin` compatível com `Host` (`isOriginAllowed`, `auth.js:11-23`); **[Fase B]** hook global `onRequest` para **todo** método mutante em `/api/*`: se `Origin` presente e diferente do `Host` → `403 forbidden`; se ausente em produção → `403 forbidden` (navegadores enviam `Origin` em POST/PUT/PATCH/DELETE same-origin); (c) sem CORS (mesma origem; não responder `Access-Control-Allow-*`); (d) JSON estrito (Zod) e `Content-Type: application/json` exigido nas rotas JSON; (e) WS: `Origin` do handshake comparado ao `Host` → senão fecha **4403** (`ws.js:353-384`). | `[V]` + `[D]` (hook global) |
| Fixação de sessão | Sessão nova a cada login/setup/accept/join/reset; token só no `Set-Cookie`; nenhum token em URL ou log | `auth.js:89-99` |
| Rate limit de login | 5 tentativas/min por `ip:email` → `429` + `Retry-After` | `auth.route.js:38`, `:60-65` |
| **Segredos** | Nenhum no repositório: `LITESTREAM_*` (S3/R2) e o segredo do workflow de backup (`FLY_API_TOKEN`) ficam em `fly secrets set` / GitHub Secrets. `litestream.yml` só contém `${VAR}` (`litestream.yml:1-14`). O app **não** usa segredo de assinatura: sessão é token opaco opaco em banco, não JWT. | `README.md:55-60`, `:142`; `litestream.yml` |
| Roles | `gm`/`player` fixos por campanha; `requireGm` nas mutações de GM; dono ou GM para ficha/personagem/retrato; NPC exige papel `gm` em alguma campanha | `access.js:27-73`; `statblocks.js:45-50` |
| **Auth v2 (card U4, ADR-0016…0023)** | Google **GIS** (ID token validado por JWKS no servidor; `POST /api/auth/google`; sem Firebase e sem `client_secret`); cadastro aberto com ativação por e-mail, recuperação e convite por **Resend** (`auth_tokens`, só hash; `202` uniforme; `410 link_invalid`); `GET /api/auth/me` com `hasPassword`/`hasGoogle`; `set-password` (conta só-Google); excluir a própria conta (`/account/impact`, `/account/delete`, transação única, anonimização); `transfer-gm` e `memberships/me`; papéis **por campanha** (conta sem `role`), landing `/` pública e `/setup` aposentado; sessão expirada → `/entrar?motivo=sessao&voltar=…&perdidos=N`; CSP ganha as 3 exceções do GIS. Detalhe: **`auth-v2\arquitetura-auth.md`** e **`auth-v2\contrato-auth.md`**; schema: **`auth-v2\modelo-auth.md`** (migração 014). | `[D]` ADR-0016…0023 |

---

## 8 · Tempo real (WS) — resumo executivo

- Endpoint `/ws` no mesmo servidor (`ws.js:351`); autenticação pelo cookie da sessão no handshake (4401 sem sessão; 4403 origem errada); limite de payload 64 KiB; token bucket 30 msg/s → fecha 1008; ping/pong 30 s; backpressure 1 MiB / 5 quedas → 1013 (`ws.js:5-15`).
- Frames (inalterados): cliente → `subscribe{campaignId}`, `unsubscribe{campaignId}`, `ping`; servidor → `subscribed`, `presence{campaignId,userId,online[]}`, `event{event}`, `pong`, `error{code}`.
- **Retomada:** `event.id` é `AUTOINCREMENT` global; o cliente retoma com `GET /api/campaigns/:id/events?after=<lastSeq>` (modo histórico) ou abre no presente com `tail=1` (devolve `hasMore`); o WS só entrega eventos novos após o commit; a origem do feed é o mesmo `GET /events` filtrado — **um feed cronológico único**.
- **Audiência (servidor):** `public` todos os membros; `gm` só GM; `whisper` só o par (ator/destinatário); handout `gm_only` chega com `excerpt:''` para não-GM; `death_save` é público. Entrega em 1 frame por audiência (`ws.js:430-513`).
- **Presença:** derivada dos sockets (zero persistência), só `{userId, role}` (não vaza `privateNotes`/sussurro).

---

## 9 · PWA e leitura offline

- **Instalável:** manifest `Mestral RPG`, `pt-BR`, `standalone`, `theme/background #0f1115`, ícones 192/512/maskable com o símbolo `#i-dado` (C23); HTTPS obrigatório (localhost é exceção); `theme-color`/`apple-touch-icon` no HTML (`docs/pwa.md:7-33`, `:156`).
- **Service worker (novo, escrito em `app\web`):** precache exato do shell (`/`, `/index.html`, `/manifest.webmanifest`, ícones, `/assets/**` exceto `.map`); **nunca** cacheia `/api*` no precache, `/ws` nem `sw.js`; versão = hash do precache; `skipWaiting` só pela ação «Atualizar»; `activate` limpa caches antigos; Cache API **não** é usada para escrita (só outbox em `localStorage`).
- **Cache de leitura:** apenas `GET /api/campaigns` e `GET /api/campaigns/{id}/…` exceto `invites`, `export`, `change-password` (e não cacheia `catalog`, `statblocks`, convite público, licença, login) — escopado por `userId|campaignId`, limpo no logout/troca. Erro 4xx/5xx **passa direto** (não cai no cache). [V] `docs/pwa.md:60-64`, `:93-106` (doc permitido).
- **Offline de escrita:** outbox de mensagens/sussurros/rolagens (até 50), mesmo `requestId` no replay; dedupe no servidor (`requestId`); `409` sai da fila com aviso e nunca sobrescreve; demais escritas exigem rede.
- **Splash:** 1× por sessão, funciona offline, não depende do SW (`ux\12`).
- **Tema:** do dispositivo, nunca no servidor (ADR-0009).

---

## 10 · Armazenamento, backup e restauração

| Item | Decisão | Evidência |
|---|---|---|
| `DATA_DIR` | `/data` no Fly; local `./data` | `config.js:32-35`; `fly.toml:10` |
| Banco | `DATA_DIR/mestral.db` (+ `-wal`, `-shm`); WAL; `busy_timeout 5000` | `db.js:18-58` |
| Uploads | `DATA_DIR/uploads/<characterId>/<uploadId>.<ext>` (retratos ≤ 2 MiB); o banco guarda só metadados (`mime`, `size`, `sha256`, `storage_path`) | `uploads.js:118-178`; `README.md:132` |
| Backups locais | `npm run backup` → `DATA_DIR/backups/mestral-AAAAMMDDHHMMSS.db.gz` via `VACUUM INTO` + `PRAGMA integrity_check` + gzip; retenção **7 diários + 4 semanais (semana ISO UTC) + 12 mensais (mês UTC)** por união | `README.md:34`, `:121`; `scripts/backup.mjs` |
| Restauração | `npm run restore -- <backup> <dir> [--force]` → temporário atômico, `integrity_check`, tabelas obrigatórias (`schema_migrations`, `users`, `campaigns`), recusa sobrescrever sem `--force` | `README.md:35`; `scripts/restore.mjs` |
| Volume Fly | `mestral_data` montado em `/data` (1 GB no original; crescer para 2–5 GB quando passar de 70%; não encolhe) | `fly.toml:14-16`; `README.md:123` |
| Backup externo | GitHub Actions `backup.yml` diário (cron `17 5 * * *` = 02:17 BRT): acorda a Machine, `npm run backup`, baixa `.db.gz` + `.uploads.tar.gz` + `.manifest.json`, confere `sha256` e publica artefato (retenção 90 dias); exige `FLY_API_TOKEN` como secret | `.github/workflows/backup.yml:1-50` |
| Litestream (opcional) | `0.5.21` na imagem, desligado (`LITESTREAM_ENABLED=false`); `litestream.yml` aponta `/data/mestral.db` → S3/R2 via `${LITESTREAM_*}`; `start-runtime.mjs` escolhe `litestream replicate -exec node server/src/server.js` ou o server direto | `Dockerfile:14-24`; `litestream.yml:1-14`; `scripts/start-runtime.mjs:13-22` |
| Higiene | Sessões expiradas/revogadas (7 dias), sussurros (30 dias), poda opcional de `events` | `config.js:39-50`; `housekeeping.js:107-133` |
| Fase B | `DATA_DIR` no volume; **não destruir** `/data/mestral.db` do original no deploy: usar subpasta nova (ex.: `/data/fase-b/mestral.db`, `/data/fase-b/uploads`) ou `DB_PATH` explícito — decisão do card BFly | `deploy-fly.md` §5 |

---

## 11 · Health check, logs e observabilidade

- **`GET /api/health`** (pública): `SELECT 1`, sonda de escrita real (`BEGIN IMMEDIATE` + `ROLLBACK`) e sonda de 1 byte em `DATA_DIR`; `200 {status:"ok", rssMb, wsClients, db:{ok,readonly,writable}, dbBytes, walBytes, schemaVersion, lastBackupAt}` ou `503 {status:"error", …}` sem detalhe interno (`health.route.js:119-156`, `:297-301`; `README.md:120`).
- **Docker/Fly:** `HEALTHCHECK` do Docker e `[[http_service.checks]]` do Fly apontam para `GET /api/health` (30 s / 5 s / grace 10 s) (`Dockerfile:55-58`; `fly.toml:25-30`).
- **`GET /api/metrics`** (pública): texto Prometheus 0.0.4 (`mestral_up`, contadores HTTP/WS, tamanho de banco/WAL, última migração/backup) (`health.route.js:179-295`, `:303-310`).
- **Logs JSON** em stdout, 1 linha por evento: `ts, level, request_id, user_id, campaign_id, method, route, status, duration_ms, err, msg`; `LOG_LEVEL` controla (`silent` desliga); `NODE_ENV=test` silencia (`logger.js:1-103`; `README.md:120`).
- **`x-request-id`**: aceito quando casa `[A-Za-z0-9._-]{1,64}`, sempre devolvido; correlaciona idempotência e logs (`app.js:189-196` região; `request-id.js:58-87`).
- **Alerta:** regra Prometheus `MestralOOM` (`fly_instance_exit_oom > 0`) em `ops/prometheus-alerts.yml` (do original; copiar para `app/ops` no card de deploy/obs).
- **Runbook (do original, `README.md:120`):** `fly status` → `fly checks list` → `fly logs` → `fly apps metrics` → `fly ssh console` (`df -h`, `-wal`, `integrity_check`). [NV] `docs/observabilidade.md` e `docs/operacao.md` não estão na lista permitida da Fase B — não lidos.

---

## 12 · Limites (valores herdados do original; não alterar sem ADR)

| Limite | Valor | Evidência |
|---|---|---|
| Corpo JSON | 16 KiB (global); 64 KiB em `PUT /sheet`, NPC, notas, sessões, combate | `config.js:5`; `ux\00:105` |
| Upload de retrato | 2 MiB; PNG/JPEG/WebP por magic bytes | `config.js:6`; `uploads.js:5-9`, `:92-112` |
| Import de campanha | 8 MiB; tetos por coleção (`members 500`, `characters 500`, `notes 5000`, `sessions 1000`, `combats 2000` ≤200 combatentes/≤32 condições, `statblocks 2000`, `events 50000`) | `transfer/format.js:19-34` |
| Export | 413 `export_too_large` acima dos mesmos tetos | `transfer.route.js:20-47` |
| Login | 5/min por `ip:email` | `auth.route.js:38`, `:60-65` |
| Escritas HTTP | 600/min por IP; 300/min por usuário; 120/min família sensível (mensagem, sussurro, rolagem, handout) | `config.js:55-61`; `write-limit.js:43-50`, `:62-99` |
| Importação | 20/usuário e 40/IP a cada 10 min | `config.js:59-61` |
| Troca de senha (autenticada) | 120/min por usuário (família sensível); `POST /api/auth/change-password` | `password-change.route.js`; `write-limit.js` |
| Health/metrics (públicos) | cache do health 5 s (`HEALTH_CACHE_MS`); 120/min por IP (`PROBE_RATE_LIMIT_PER_IP`) | `health.route.js`; `write-limit.js`; `config.js` |
| WS | payload 64 KiB; 30 msg/s; heartbeat 30 s; backpressure 1 MiB / 5 quedas → 1013; teto 5 sockets/usuário e 50/IP no handshake (excedente 4408) | `ws.js:5-18` |
| Entrada de texto | mensagem/sussurro 1–2000; nota título 1–120/body ≤20.000; sessão título 1–120/resumo ≤20.000; nome de campanha 1–120; nome de personagem 1–80; `q` catálogo ≤100; `limit` 1–50 (padrão 20); expressão 1–200; `dc` inteiro 0–100; iniciativa −99..999 | `ux\00` §2, §5 |
| Dados | ficha: classes ≤4, inventário ≤100, ataques ≤20, magias ≤100, features ≤50, recursos ≤30, ajustes ≤30, condições ≤14, exaustão 0–6, PV 0–999, atributos 1–30; NPC 20 chaves Zod estrito, `privateNotes` ≤8.000 | `sheet-schema.js:6-15`, `:329-348`; `statblock-schema.js:27-78` |
| Memória | 512 MB (Machine `shared-cpu-1x`); `rssMb` no health; investigar > 400 MB | `fly.toml:32-34`; `README.md:120` |

---

## 13 · Atributos de qualidade e restrições (arc42 §1–4, resumo)

**Metas de qualidade (ordem):**
1. **Privacidade por audiência** — nada vaza para quem não deve ver (sussurro, `gm_only`, handout, `privateNotes`, rolagem `gm`); filtrado no servidor em toda leitura, WS, export.
2. **Fidelidade ao protótipo aprovado** — as 36 rotas + 404, textos, estados, acessibilidade (AA nos 2 temas, alvos ≥ 44 px, 360×800 sem overflow) e o fluxo da noite de jogo.
3. **Autoridade do servidor e auditabilidade** — rolagem determinística, derivados e morte no servidor, idempotência por `requestId`, feed único com sequência.
4. **Resiliência de rede** — leitura offline escopada, outbox idempotente, reconexão por `lastSeq`, banners honestos.
5. **Operabilidade barata** — 1 Machine/1 banco/1 volume, health detalhado, backup 7+4+12 + cópia externa, logs JSON.

**Restrições:**
- Node ≥ 22; Fastify 5; Zod 4; `ws`; `better-sqlite3` (SQLite WAL); React 19; Vite 8; PWA sem biblioteca; Vitest (ADR-0010).
- 5e 2024 / SRD 5.2.1 apenas (ADR do original 0006/0014 preservados); catálogo em inglês com UI PT-BR; sem tradução do SRD.
- Sem e-mail/SMTP (reset por código do GM); sem push, sem voz, sem mapa, sem dado 3D, sem multissistema.
- Interface não se redesenha (fonte: `ux\05` + `ux\07` + `ux\08`).
- Dados: SQLite em um único volume; 1 processo Node; WS em memória (presença morre com o processo; auto-stop derruba sockets — cliente reconecta/replay).
- Repositório recriado com o mesmo nome no GitHub; app Fly com o mesmo nome (ADR-0015).

**Riscos e tradeoffs (com mitigação):**

| Risco | Consequência | Mitigação |
|---|---|---|
| SQLite single-writer + `better-sqlite3` síncrono | pico de escritas serializa | Transações curtas, `IMMEDIATE` só onde há corrida, índices parciais, limites de escrita; teto de 512 MB monitorado |
| Auto-stop do Fly derruba WS | queda a cada ociosidade | Cliente reconecta com backoff e retoma por `after=<lastSeq>`; `min_machines_running=0` mantido (custo) |
| Presença em memória | snapshot some no restart | Presença derivada dos sockets; reconexão repõe |
| `deathState` derivado da ficha + evento `death_save` separado | dois lugares para ler estado | Evento carrega contadores/estado pós-transação; DTO de combate expõe `deathState` derivado; `PUT /sheet` continua compatível |
| Handout `gm_only` | vazamento de texto se errar | `excerpt:''` no servidor para não-GM (`handout.js:12-43`), teste de audiência dedicado |
| Upload em disco + backup | retrato fora do `.db` | `uploads.tar.gz` no backup externo; restauração documentada; retrato órfão removido no DELETE do personagem/persona |
| Dados do original no mesmo volume | colisão de schema | `DB_PATH` em subpasta nova (`/data/fase-b/…`) — não destruir `/data/mestral.db` (deploy-fly §5) |
| Sem e-mail (~~abertura da Fase B~~) | recuperação dependia do GM on-line | **Resolvido pelo auth v2 (card U4):** Resend + domínio verificado (ADR-0017), cadastro/recuperação/convite por e-mail; enquanto `RESEND_API_KEY`/`MAIL_FROM` não estiverem configurados, as rotas de envio respondem `503 mail_unavailable` e o `POST /api/auth/setup` segue como bootstrap interno (deprecado; ADR-0021 §5) |

---

## 14 · Decisões (índice)

| ADR | Tema | Efeito nesta arquitetura |
|---|---|---|
| ADR-0001…0009 (Fase A, ratificadas no Gate 0) | abas, ajuda, template, chat/rolagem, cortes, direção visual, morte, V/D, tema claro | requisitos de UI/UX que `app\web` implementa |
| **ADR-0010** | Arquitetura da Fase B: stack, estrutura `app\`, workspaces, router próprio, reuso do original | §2–§5 |
| **ADR-0011** | Sessão/auth: cookie httpOnly/SameSite/Secure, TTL 30 dias, token opaco em banco, CSRF por `SameSite` + `Origin` + sem CORS, reset por código do GM | §7 |
| **ADR-0012** | Aceite de convite com conta existente: rota mínima `POST /api/invites/:token/join` | §3.2, `contrato-api.md` §3.1 |
| **ADR-0013** | Testes de morte na Fase B: estado por combatente (DTO), rotas `death-save`/`death-state`/`hp`/`skip-turn`, evento `death_save`, migração 013 | §3.2, §6, `modelo-dados.md` |
| **ADR-0014** | V/D via expressão (`2d20kh1`/`2d20kl1`), sem campo `mode` | §4.7, `contrato-api.md` §3.4 |
| **ADR-0015** | Deploy GitHub/Fly: mesmo nome `mestral-rpg`, repo `VoidMainUser/mestral-rpg-app` recriado vazio e push da `main` | §10, `deploy-fly.md` |
| **ADR-0016** | Google Sign-In via **GIS** (ID token no servidor), sem Firebase e sem `client_secret` | §7, `auth-v2\arquitetura-auth.md` §2–§3, `contrato-auth.md` §3.13 |
| **ADR-0017** | Recuperação de senha por e-mail via **Resend** + token de uso único (hash no banco) | §7, `auth-v2\modelo-auth.md` §2.3, `contrato-auth.md` §3.11–§3.12 |
| **ADR-0018** | Cadastro aberto com ativação por e-mail, senha 10–200 e vínculo automático Google | §7, `auth-v2\contrato-auth.md` §3.3/§3.8–§3.10 |
| **ADR-0019** | Exclusão da própria conta: imediata, confirmação forte, anonimização e transferência de GM | §6 (014), `auth-v2\modelo-auth.md` §4 |
| **ADR-0020** | Convite por e-mail (nominal, sem copiar link, 7 dias, reenvio com cooldown e rotação de token) | §6 (014), `contrato-auth.md` §3.16–§3.22 |
| **ADR-0021** | Papéis por campanha, landing pública em `/` e setup aposentado como porta de entrada | §7, `contrato-auth.md` §3.1/§3.2, §3.26 |
| **ADR-0022** | Conta e membros: `/auth/me` com provedores, `set-password`, `transfer-gm`, `memberships/me`, sessão expirada/`voltar` | §7, `contrato-auth.md` §3.5/§3.7/§3.23–§3.24/§4 |
| **ADR-0023** | Domínio canônico `mestral-rpg.com.br` como origem dos links, e-mails e do `client_id` Google | §7, `docs\operacao\dominio.md` §7 |

---

## 15 · Build e execução local (comandos)

Pré-requisitos: Node ≥ 22 (`node -v`), npm; Windows: bash (Git Bash) nesta máquina.

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app
npm install            # workspaces server + web (uma lockfile)
npm run dev            # servidor com node --watch em http://localhost:3000 (API, WS e web/dist se existir)
npm run dev:web        # Vite dev em http://localhost:5173 com proxy /api e /ws → :3000 (outro terminal)
npm run build          # vite build em app/web/dist + service worker/ícones (script próprio de app/web)
npm start              # node server/src/server.js servindo app/web/dist
npm test               # Vitest nos dois workspaces (server + web)
npm run smoke          # sobe servidor real em DATA_DIR temporário: health, setup, campanha, WS, rolagem 1d20
npm run e2e:smoke      # e2e de fumaça no Chromium (pula se não houver browser)
npm run backup         # backup VACUUM INTO + integrity_check + gzip + retenção 7+4+12
npm run restore -- <backup.db.gz> <dir> [--force]
npm run catalog:build  # (opcional, com rede) regenera snapshot SRD no commit fixado e confere SHA-256
```

- **Variáveis** (mesmos nomes do original — `config.js:28-91`; `README.md:40-60`): `PORT=3000`, `HOST=0.0.0.0`, `NODE_ENV`, `DATA_DIR=./data` (`/data` no Fly), `DB_PATH`, `UPLOADS_DIR`, `BACKUPS_DIR`, `STATIC_DIR` (padrão `app/web/dist`), `COOKIE_SECURE`, `SESSION_TTL_DAYS=30`, `LOG_LEVEL=info`, `LITESTREAM_ENABLED=false` + `LITESTREAM_*` (segredos), `SESSION_RETENTION_DAYS=7`, `WHISPER_RETENTION_DAYS=30`, `EVENT_RETENTION_DAYS=0`, `EVENT_RETENTION_MAX_PER_CAMPAIGN=0`, `HOUSEKEEPING_INTERVAL_MINUTES=60`, `WRITE_RATE_LIMIT_*`, `SENSITIVE_WRITE_RATE_LIMIT_PER_USER=120`, `IMPORT_RATE_LIMIT_*`.
- **Banco local:** `DATA_DIR/mestral.db` criado e migrado no boot (`db.js:18-58`). Para começar do zero: apagar `app/server/data/`.
- **Acesso:** 1º usuário → `POST /api/auth/setup` (ou `/primeiro-acesso`); depois login. Sem seed de dados de exemplo em produção (o protótipo tinha Demo; o app real começa vazio).
- **Publicação:** `app/fly.toml` + `app/Dockerfile`; deploy a partir de `app/` (`fly deploy`); ver `deploy-fly.md`.

---

## 16 · Menu de verificação desta arquitetura (para B2/B3/B4/B5/B6)

- [ ] `app/server` contém as **88 rotas** (75 do núcleo + 13 do auth v2 — `docs/api/referencia.md` §10) e `/ws`; 0 rota sem `requireAuth`/`requireGm` onde o contrato manda.
- [ ] Migrações 001–012 aplicam do zero e a 013 aplica sobre um banco já migrado (com eventos antigos), preservando ids/`sqlite_sequence`.
- [ ] Nenhum documento proibido (`web\` do original etc.) citado como fonte em `app\` (`grep`).
- [ ] Catálogo com 14 tipos · 1.326 registros (contadores do `/api/catalog/types`).
- [ ] `GET /api/health` 200 com as chaves do original; `GET /api/metrics` responde Prometheus.
- [ ] Cookie `HttpOnly; SameSite=Lax; Secure` em produção; `401` sem sessão; `403` papel errado; `404` não-membro (sem vazamento).
- [ ] WS filtra por audiência (sussurro, `gm`, handout `gm_only`, `death_save` público) e fecha 4401/4403.
- [ ] `app/web` builda, serve de `app/server` e abre as 36 rotas + 404 nos dois viewports/temas (ver `plano-implementacao.md` §5).

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` — **auth v2 (card U4)**: C4, Google GIS, Resend, segurança, env/secrets, checklist do dono.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` — contrato do auth v2 (27 entradas, erros, rate limits, 401/`voltar`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` — schema/migração **014**. 
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` — 88 rotas HTTP (75 do núcleo + 13 do auth v2), payloads Zod, erros, WS, audiências, rotas novas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\modelo-dados.md` — tabelas/colunas herdadas + migração 013, índices, integridade.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\plano-implementacao.md` — frentes B2–B6/BF/BG/BFly, ordem, critérios de pronto, mapa 36 rotas → serviço.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` — fatos de deploy lidos do original (sem segredos).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-escopo.md` — matriz escopo herdado → tela → rota → teste.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\` — ADR-0001…0009 (Fase A) + ADR-0010…0015 (Fase B).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — inventário verificado do original (70 rotas, 8 tipos de evento, 18 tabelas, regras 5e, visibilidade).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\` — código permitido reusado: `auth.js`, `config.js`, `ws.js`, `combat.js`, `dice.js`, `events.js`, `sheet-calc-combat.js`, `routes\*`.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\migrations\` — 001–012 (cópia); base para `013-death-save-events.sql`.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\catalog\` — `srd-5.2.1.json` + `manifest.json` (14 tipos · 1.326 registros).
- `C:\Users\jonna\Documents\mestral-rpg-app\fly.toml` · `Dockerfile` · `litestream.yml` · `.github\workflows\` · `README.md` — fatos de deploy e operação (resumidos em `deploy-fly.md`).
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\pwa.md` · `fichas.md` · `combate.md` · `catalogo-mesa.md` · `exportacao.md` · `adr\` — comportamento documentado e permitido.
- Nenhum código foi executado nesta card (artefato de arquitetura/contrato); os números de arquivos/linhas vêm da leitura real do original e do pacote Fase A.
