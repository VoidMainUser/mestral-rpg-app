# 00 · Inventário funcional verificado — Mestral RPG (Card A1)

- **Missão:** Fase A (UX) da reconstrução UI-driven do Mestral RPG — inventário do **comportamento** do app original, somente leitura, sem olhar a interface atual.
- **Data da coleta:** 2026-12-29.
- **Fonte (somente leitura):** `C:\Users\jonna\Documents\mestral-rpg-app`
- **O que foi lido (permitido):** `README.md`; `server/src/**` (regras, rotas, privacidade, rolagem, combate, eventos, rulesets, transfer); `server/migrations/001..012`; `server/catalog/manifest.json` e `server/catalog/srd-5.2.1.json`; `docs/fichas.md`, `docs/combate.md`, `docs/catalogo-mesa.md`, `docs/pwa.md`, `docs/exportacao.md`; `docs/adr/README.md` e ADRs 0001, 0002, 0005, 0009, 0011, 0013, 0014, 0015.
- **O que NÃO foi lido (proibido):** todo o `web/` do original, `docs/plano/`, `docs/investigacao/`, `.hermes/`, `melhorias/`, `artifacts/`, `mestral-rpg-app-design/`, `arcane-dice-relatorio-ux-mesa-rpg-online.md`. Nenhuma descrição de tela, CSS, componente ou design anterior foi consultado.
- **Convenção de evidência:** todo `arquivo:linha` é relativo à raiz `C:\Users\jonna\Documents\mestral-rpg-app\`. Ex.: `server/src/access.js:27` = `C:\Users\jonna\Documents\mestral-rpg-app\server\src\access.js`, linha 27.
- **Regra de honestidade:** só entra o que foi lido/confirmado. O que é comportamento de cliente (no `web/`, proibido) ou de documento fora da lista permitida está em **§8 Não verificável**.

---

## 0 · Contagens reais (medidas por mim, não copiadas do prompt)

| Medida | Valor | Como foi medido / evidência |
|---|---|---|
| Arquivos lidos integralmente | **88** | 60 em `server/src` (36 top-level + 17 `routes/` + 4 `rulesets/` + 3 `transfer/`), 12 migrações, 2 do catálogo (`manifest.json`, `srd-5.2.1.json` inspecionado via script), 6 docs (`README.md` + 5 docs temáticos), 8 em `docs/adr/` (índice + 7 ADRs). Mais 1 leitura **parcial** (`server/src/transfer/schema.js:1-80`) e `README.md` cortado por tamanho no final. |
| Arquivos `.js` em `server/src` | **64** | 39 top-level + 17 rotas + 4 rulesets + 4 transfer (`ls`/`os.walk`) |
| Rotas HTTP `/api` | **70** | varredura `app.(get\|post\|put\|patch\|delete)` nos 17 `*.route.js` |
| Arquivos de rota | **17** | `server/src/routes/*.route.js` |
| Endpoint WebSocket | **1** (`/ws`) | `server/src/ws.js:351` |
| Tipos de frame WS | **8** (3 cliente→servidor + 5 servidor→cliente) | `server/src/ws.js:251-288`, `:199`, `:263`, `:508` |
| Tipos de evento do feed (coluna `events.type`) | **8** (`message`, `roll`, `note`, `session`, `combat`, `whisper`, `handout`, `hp`) | `server/migrations/009-hp-events.sql:10` |
| Migrações SQL | **12** (001–012) | `server/migrations/` |
| Tabelas no schema final | **18** | ver §4 |
| Tipos de catálogo | **14** | `server/catalog/manifest.json:12-111`, `server/src/rulesets/dnd5e-2024/catalog-data.js:17-102` |
| Registros do catálogo | **1.326** | soma de `snapshot.categories[*].length` (Python): 339+277+182+341+12+12+9+24+4+17+15+8+18+68 |
| Papéis de campanha | **2** (`gm`, `player`) | `server/src/access.js:27`, `server/migrations/001-init.sql:33` |
| Condições (catálogo do sistema) | **15** (14 ativas + exaustão) | `server/src/rulesets/dnd5e-2024/srd.js:35-111`, `:115` |
| Perícias | **18** | `server/src/rulesets/dnd5e-2024/srd.js:12-31` |
| Maestrias de arma | **8** | `server/src/rulesets/dnd5e-2024/srd.js:117-158` |
| Classes / Espécies / Subespécies / Antecedentes / Talentos | **12 / 9 / 24 / 4 / 17** | `server/catalog/manifest.json:117-132` |
| Campos compartilháveis de NPC | **18** | `server/src/statblock-schema.js:6-25` |

Contagem por tipo do catálogo (medida no `srd-5.2.1.json`, igual ao `manifest.json`):

| tipo | rótulo (PT-BR) | registros |
|---|---|---:|
| `spells` | Magias | 339 |
| `magic-items` | Itens mágicos | 277 |
| `equipment` | Equipamentos | 182 |
| `monsters` | Monstros | 341 |
| `classes` | Classes | 12 |
| `subclasses` | Subclasses | 12 |
| `species` | Espécies | 9 |
| `subspecies` | Subespécies | 24 |
| `backgrounds` | Antecedentes | 4 |
| `feats` | Talentos | 17 |
| `conditions` | Condições | 15 |
| `weapon-masteries` | Maestrias de arma | 8 |
| `skills` | Perícias | 18 |
| `traits` | Traços | 68 |
| **total** | | **1.326** |

Evidência dos rótulos e da ordem: `server/src/rulesets/dnd5e-2024/catalog-data.js:17-102`; contagens esperadas fixadas em `:104-119`; contagens reais em `server/catalog/manifest.json:117-132`.

---

## 1 · Papéis e regras de visibilidade

### 1.1 Papéis e autorização

| Ator | O que é | Regra núcleo | Evidência |
|---|---|---|---|
| **Mestre (GM)** | `memberships.role = 'gm'` | Gerencia tudo na mesa; rotas `requireGm`; gerencia qualquer recurso com dono (personagem/ficha/retrato). | `server/src/access.js:27`, `:32-41`, `:63-73` |
| **Jogador** | `memberships.role = 'player'` | Membro: lê; só o dono edita o próprio personagem/ficha/retrato; mutações de GM → 403 `forbidden`. | `server/src/access.js:48-61`, `:69-73` |
| **Não-membro** | Sem `membership` | Em rota de campanha: 404 `campaign_not_found` (não revela existência). Em recurso de dono (`/api/characters/:id/sheet`, `/api/uploads/:id`): 404 `not_found`. | `server/src/access.js:32-41`, `server/src/routes/sheets.route.js:49-55`, `server/src/routes/uploads.route.js:87-91` |
| **Visitante do convite** | Sem sessão | Só: prévia do convite (`GET /api/invites/:token`), aceite (`POST /api/invites/:token/accept`), `GET /api/auth/status`, `POST /api/auth/setup`, `POST /api/auth/login`, `POST /api/auth/password-reset`, `GET /api/catalog/license`, `GET /api/health`, `GET /api/metrics`. | `server/src/routes/invites.route.js:137-197`, `server/src/routes/auth.route.js:40-71`, `server/src/routes/catalog.route.js:97-103`, `server/src/routes/health.route.js:298-310` |

- Papéis são fixos: `MEMBERSHIP_ROLES = ['gm','player']` (`server/src/access.js:27`); a tabela `memberships` tem `CHECK (role IN ('gm','player'))` e PK `(campaign_id, user_id)` (`server/migrations/001-init.sql:30-36`).
- Convite é **sempre** de `player`: `role TEXT NOT NULL DEFAULT 'player' CHECK (role = 'player')` (`server/migrations/001-init.sql:43`); a rota grava `'player'` fixo (`server/src/routes/invites.route.js:92-94`).
- Não existe rota para promover/rebaixar papel ou transferir GM; só remover membro (`DELETE /api/campaigns/:campaignId/members/:userId`, GM não remove a si mesmo → 400) (`server/src/routes/campaigns.route.js:174-199`).
- Origem (`Origin` == `Host`) é exigida nas rotas públicas de escrita: setup, login, accept, password-reset (`server/src/auth.js:11-23`; `server/src/routes/auth.route.js:46,57`; `server/src/routes/invites.route.js:148`; `server/src/routes/password-reset.route.js:80`).
- Sessão: cookie opaco `mestral_sid` (`HttpOnly`, `SameSite=Lax`, `Secure` em produção, TTL 30 dias) com só o hash SHA-256 no banco (`server/src/auth.js:5`, `:89-99`, `:165-173`, `server/src/config.js:37-38`). Senha Argon2id (`server/src/passwords.js:3-13`), política 10–200 caracteres (`server/src/passwords.js:8-9`).
- Limites: login 5 tentativas/min por `ip:email` (`server/src/routes/auth.route.js:38,60-65`); escrita HTTP por IP 600/min e por usuário 300/min, família sensível 120/min (mensagem, sussurro, rolagem, handout), importação 20/usuário e 40/IP a cada 10 min (`server/src/config.js:55-61`; `server/src/write-limit.js:43-50`, `:62-99`); WS token bucket 30 msg/s (`server/src/ws.js:7-8`, `:401-421`).

### 1.2 Modelo de visibilidade de conteúdo (sempre filtrado no servidor)

| Mecanismo | Quem vê | Quem NÃO vê | Evidência |
|---|---|---|---|
| Evento `visibility = 'public'` | Todos os membros | — | `server/src/events.js:141-143` |
| Evento `visibility = 'gm'` (ex.: rolagem privada do mestre) | Só GM | Jogador | `server/src/events.js:141-143`, `server/src/ws.js:498`, `server/src/routes/rolls.route.js:84-86` |
| **Sussurro** `visibility = 'whisper'` | Só o par (ator e `recipientUserId`); GM só vê se for ator/destinatário | Terceiros, inclusive **outro GM** | `server/src/events.js:105-114`, `:148-150`; `server/src/ws.js:499-503` |
| Permissão do sussurro | Apenas GM→jogador **ou** jogador→GM (um destinatário nomeado) | Jogador↔jogador e GM↔GM → 403 `forbidden`; a si mesmo / não-membro → 400 `invalid_input` | `server/src/routes/events.route.js:160-182` |
| TTL do sussurro | — (retido 30 dias por padrão, `WHISPER_RETENTION_DAYS=0` desliga) | — | `server/src/housekeeping.js:107-133`, `server/src/config.js:50`, `docs/adr/0013-sussurro-em-repouso-ttl-sem-cifra.md:25-30` (sem cifra em repouso; risco aceito) |
| **Nota** `visibility = 'gm_only'` (padrão) | Só GM | Jogador: não lista, não lê (404 `not_found`), nunca gera evento | `server/src/notes.js:38-56`, `:73`; `server/src/routes/notes.route.js:90,100`; `server/migrations/003-npcs-notes-sessions.sql:61` |
| **Nota** `visibility = 'public'` | Todos os membros | — | `server/src/notes.js:38-47` |
| **Eventos de nota** | Públicos, só `{noteId, action, title}` (nunca o `body`) | — | `server/src/routes/notes.route.js:140-149`, `:190-200`, `:221-230`; `docs/catalogo-mesa.md:68-77` |
| **Handout** (evento público `handout`) | Todos veem o cartão `{noteId, title, excerpt, noteVisibility}` | Em nota `gm_only`, **não-GM recebe `excerpt: ''`** (título, noteId e noteVisibility permanecem) | `server/src/handout.js:12-43`; `server/src/events.js:155`; `server/src/ws.js:504-511`; `docs/adr/0011-handout-gm-only-sem-trecho-para-nao-gm.md:24-46` |
| Trecho do handout | Corpo colapsado em espaços, cortado em 280 chars + `…` | O corpo completo nunca vai no evento (nem de nota pública) | `server/src/handout.js:12-27` |
| **NPC** (`statblocks`) | Biblioteca pessoal do GM; privada por padrão | Outro GM: 404; usuário sem nenhum papel `gm`: 403 | `server/src/statblocks.js:45-50`, `:52-57`; `server/src/routes/statblocks.route.js:74-79` |
| **Compartilhamento de NPC** | Por campanha e lista explícita de 18 campos; a lista da campanha devolve só os campos projetados (inclusive para o dono) | `privateNotes` nunca está em `SHAREABLE_FIELDS` e nunca é projetado | `server/src/statblock-schema.js:6-25`, `:281-295`; `server/src/statblocks.js:141-165` |
| **Retrato** (`/api/uploads/:id`) | Membro da campanha do upload | Não-membro: 404 | `server/src/routes/uploads.route.js:83-106` |
| **Export/import** | Export só GM; leva `gm_only` e `privateNotes` de NPC | **Sussurros nunca entram no export** (nem corpo, nem par) | `server/src/routes/transfer.route.js:22-49`; `server/src/transfer/export.js:232-243` |
| **Presença** | Só membros online `{userId, role}`, derivada dos sockets vivos (zero persistência) | — | `server/src/ws.js:177-204` |
| Revalidação contínua | Revogação de sessão → fecha socket (4401); perda de membership/papel corta a entrega no próximo evento | — | `server/src/ws.js:466-512`; `server/src/ws.js:477-497` |
| Risco aceito (SEC B-05) | `id`/`lastSeq` são ids globais crescentes; membro pode inferir existência/timing de eventos invisíveis (nunca conteúdo/participantes) | — | `server/src/events.js:94-104` |

Resumo de "quem vê o quê" no feed: o GM vê `public` + `gm` + os seus sussurros; o jogador vê `public` + os sussurros de que participa (`server/src/events.js:141-150`). A mesma matriz vale para `GET /events`, `tail=1` e para o frame WS `event` (`server/src/events.js:152-192`; `server/src/ws.js:498-511`).

---

## 2 · Rotas da API (70 rotas)

Notação: **Quem** = `pública`, `auth` (sessão), `membro`, `GM`, `dono ou GM`. Erros transversais: `401 unauthorized` sem sessão; `404 campaign_not_found` para não-membro; `403 forbidden` para papel insuficiente (`server/src/access.js:32-41`); `429 too_many_requests` com `Retry-After`; `400 invalid_input` | `invalid_notation` | etc. `Cache-Control: no-store` em todo `/api` (`server/src/app.js:115-116,189-196`). Corpo JSON global 16 KiB, exceto rotas com `bodyLimit: 65536` indicadas (`server/src/config.js:5`).

### 2.1 Acesso (5) — `server/src/routes/auth.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/auth/status` | pública | — | `{ setupRequired: boolean }` (true se 0 usuários) | `auth.route.js:40-43` |
| POST | `/api/auth/setup` | pública (Origin; só com 0 usuários) | `{ email, name (2–80), password (10–200) }` | `201 { user }` + cookie; `409 setup_closed` | `auth.route.js:45-54` |
| POST | `/api/auth/login` | pública (Origin; 5/min) | `{ email, password }` | `{ user }` + cookie; `401 invalid_credentials`; `429` | `auth.route.js:56-71` |
| POST | `/api/auth/logout` | pública | — | `204` (revoga sessão + limpa cookie) | `auth.route.js:73-78` |
| GET | `/api/auth/me` | auth | — | `{ user: { id, email, name } }` | `auth.route.js:80-82` |

### 2.2 Campanhas (6) — `server/src/routes/campaigns.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| POST | `/api/campaigns` | auth | `{ name (1–120), requestId? }` | `201 { campaign }` (nasce `system: 'dnd5e-2024'`, `status: 'active'`, cria membership `gm`); retry → `200` | `campaigns.route.js:53-80` |
| GET | `/api/campaigns` | auth | — | `{ campaigns: [{ id, name, system, status, role, createdAt }] }` (ordem `created_at DESC`) | `campaigns.route.js:82-102` |
| GET | `/api/campaigns/:campaignId` | membro | — | `{ campaign: { id, name, system, status, createdAt, updatedAt }, members: [{ userId, name, role, joinedAt }] }` | `campaigns.route.js:104-121` |
| PATCH | `/api/campaigns/:campaignId` | GM | `{ name?, status? ('active'\|'archived') }` | `{ campaign }` | `campaigns.route.js:123-142` |
| DELETE | `/api/campaigns/:campaignId` | GM | — | `204` (cascata total + apaga arquivos de retrato após commit) | `campaigns.route.js:144-172` |
| DELETE | `/api/campaigns/:campaignId/members/:userId` | GM | — | `204` (não remove a si mesmo → 400; personagens ficam) | `campaigns.route.js:174-199` |

### 2.3 Convites (5) — `server/src/routes/invites.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/invites` | GM | `{ expiresInHours? (1–168, padrão 72), requestId? }` | `201 { invite: { id, token, role:'player', expiresAt, createdAt } }`; retry → `200` com `token: null` | `invites.route.js:53-99` |
| GET | `/api/campaigns/:campaignId/invites` | GM | — | `{ invites: [{ id, role, expiresAt, usedAt, revokedAt, createdAt }] }` | `invites.route.js:101-116` |
| DELETE | `/api/campaigns/:campaignId/invites/:inviteId` | GM | — | `204` (marca `revoked_at`; idempotente) | `invites.route.js:118-135` |
| GET | `/api/invites/:token` | pública | — | `{ campaignName, role, expiresAt }`; `404 invite_invalid` (inválido/revogado/usado/expirado) | `invites.route.js:137-145` |
| POST | `/api/invites/:token/accept` | pública (Origin) | `{ email, name (2–80), password (10–200) }` | `201 { user, campaignId }` + cookie; `409 email_taken`; `404 invite_invalid` (e desfaz o usuário criado) | `invites.route.js:147-197` |

### 2.4 Catálogo SRD (4) — `server/src/routes/catalog.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/catalog/search?q=&type=&limit=` | auth | `q` ≤100; `type` opcional; `limit` inteiro 1–50 (padrão 20) | `{ results: [{ type, typeLabel, index, name, summary }], total, query, type }` | `catalog.route.js:43-65` |
| GET | `/api/catalog/types` | auth | — | `{ types: [{ type, label, count }] }` (14) | `catalog.route.js:67-73` |
| GET | `/api/catalog/entries/:type/:index` | auth | — | `{ entry: { type, typeLabel, index, name, summary, record } }`; `404 not_found` | `catalog.route.js:75-95` |
| GET | `/api/catalog/license` | **pública** | — | `{ edition, attribution, license:'CC BY 4.0', licenseUrl, licenseLegalUrl, source:{repository,commit,generatedAt}, snapshot:{file,sha256}, modifications }` | `catalog.route.js:97-103`; `server/src/catalog-license.js:11-28` |

`503 catalog_unavailable` quando snapshot/manifesto faltam ou estão corrompidos (`catalog.route.js:29-37`).

### 2.5 Personagens (4) — `server/src/routes/characters.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/characters` | membro | — | `{ characters: [{ id, campaignId, ownerUserId, ownerName, name, portraitUploadId, createdAt, updatedAt }] }` | `characters.route.js:55-69` |
| POST | `/api/campaigns/:campaignId/characters` | membro | `{ name (1–80), requestId? }` | `201 { character }`; retry → `200` | `characters.route.js:71-99` |
| PATCH | `/api/characters/:characterId` | dono ou GM | `{ name, expectedUpdatedAt?, requestId? }` | `{ character }` + `ETag`; `409 conflict` (com `currentVersion` e `current`) | `characters.route.js:101-133` |
| DELETE | `/api/characters/:characterId` | dono ou GM | — | `204` (apaga uploads do personagem) | `characters.route.js:135-153` |

### 2.6 Ficha (2) — `server/src/routes/sheets.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/characters/:characterId/sheet` | membro | `If-None-Match?` | `{ character, sheet, derived }` + `ETag`/`Last-Modified`; `304` | `sheets.route.js:45-61` |
| PUT | `/api/characters/:characterId/sheet` (64 KiB) | dono ou GM | `{ sheet, expectedUpdatedAt?, requestId? }` (envelope `.strict()`) | `{ character, sheet, derived }` + `ETag`; `400 invalid_input` + `issues:[{path,message}]`; `409 conflict`; se `hp.current` mudou, grava evento público `hp` | `sheets.route.js:63-127` |

### 2.7 Retrato (2) — `server/src/routes/uploads.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/characters/:characterId/portrait` | dono ou GM (`403` se não) | multipart, campo `image`; PNG/JPEG/WebP por magic bytes; ≤ 2 MiB | `201 { portraitUploadId, url:'/api/uploads/<id>' }` | `uploads.route.js:21-81`; `server/src/uploads.js:5-9,92-178`; `server/src/config.js:6` |
| GET | `/api/uploads/:uploadId` | membro da campanha | — | stream da imagem; `Cache-Control: private, max-age=300`; `X-Content-Type-Options: nosniff` | `uploads.route.js:83-106` |

### 2.8 Rolagem (1) — `server/src/routes/rolls.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/rolls` | membro (`visibility:'gm'` só GM → `403`) | **corpo estrito** `{ expression (1–200), dc? (int 0–100 \| null), visibility? ('public'\|'gm'), requestId? }` | `201 { roll, event }`; retry com `requestId` → `200 { roll, event }`; `400 invalid_notation` | `rolls.route.js:12-22`, `69-157` |

### 2.9 Mesa: feed, mensagens, sussurros (3) — `server/src/routes/events.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/events?after=&limit=&tail=` | membro | `after` inteiro ≥0; `limit` 1–200 (padrão 100); `tail=1` (não combina com `after`) | Modo histórico `{ events, lastSeq }`; modo cauda `{ events, lastSeq, hasMore }` (mais antigos primeiro; `events` já filtrados por papel/sussurro) | `events.route.js:38-79`; `server/src/events.js:116-192` |
| POST | `/api/campaigns/:campaignId/messages` | membro | `{ body (1–2000), requestId? }` | `201 { message, event }`; retry → `200` (dedupe em `events.request_id`) | `events.route.js:81-158` |
| POST | `/api/campaigns/:campaignId/whispers` | membro (par GM↔jogador) | `{ body (1–2000), recipientUserId (uuid), requestId? }` | `201 { message, event }`; retry → `200` | `events.route.js:160-257` |

### 2.10 Handout (1) — `server/src/routes/handout.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/handouts` | GM | `{ noteId, requestId? }` | `201 { event, noteId }` (evento `handout` público com snapshot; redigido na entrega a não-GM); retry → `200`; `404 not_found` se nota não existe | `handout.route.js:24-69` |

### 2.11 Notas (5) — `server/src/routes/notes.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/notes` | membro | — | `{ notes }` (GM: todas; jogador: só `public`); ordem `position, created_at` | `notes.route.js:85-93` |
| GET | `/api/campaigns/:campaignId/notes/:noteId` | membro | `If-None-Match?` | `{ note }` + `ETag`; `404 not_found` (inclusive `gm_only` para jogador) | `notes.route.js:95-108` |
| POST | `/api/campaigns/:campaignId/notes` (64 KiB) | GM | `{ title (1–120), body (≤20000, padrão ''), visibility ('gm_only'\|'public'), sessionId? (null), tags? (≤10, 1–30 cada), position? (0–9999), requestId? }` | `201 { note, event }` (evento só se pública → `action:'published'`); retry → `200 { note, event: null }` | `notes.route.js:110-156` |
| PATCH | `/api/campaigns/:campaignId/notes/:noteId` (64 KiB) | GM | subconjunto dos campos + `expectedUpdatedAt?` | `{ note, event }` (evento em transição pública: `published`/`updated`/`unpublished`); `409 conflict` | `notes.route.js:158-208`; `notes.js:84-125` |
| DELETE | `/api/campaigns/:campaignId/notes/:noteId` | GM | — | `204` (evento `deleted` só se a nota era pública) | `notes.route.js:210-238` |

### 2.12 Sessões da campanha (5) — `server/src/routes/sessions.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/sessions` | membro | — | `{ sessions }` (ordem `date DESC, created_at ASC`) | `sessions.route.js:46-53`; `server/src/sessions.js:21-30` |
| GET | `/api/campaigns/:campaignId/sessions/:sessionId` | membro | — | `{ session }`; `404 not_found` | `sessions.route.js:55-64` |
| POST | `/api/campaigns/:campaignId/sessions` (64 KiB) | GM | `{ title (1–120), date ('YYYY-MM-DD' válida), summary? (≤20000), requestId? }` | `201 { session, event }` (`type:'session'`, `action:'created'`); retry → `200` | `sessions.route.js:66-111` |
| PATCH | `/api/campaigns/:campaignId/sessions/:sessionId` (64 KiB) | GM | `{ title?, date?, summary? }` (ao menos um) | `{ session, event }` (`action:'updated'`) | `sessions.route.js:113-146` |
| DELETE | `/api/campaigns/:campaignId/sessions/:sessionId` | GM | — | `204` (evento `deleted`; notas da sessão ficam com `session_id = NULL` por FK `ON DELETE SET NULL`) | `sessions.route.js:148-178`; `server/migrations/003-npcs-notes-sessions.sql:58` |

### 2.13 Combate (11) — `server/src/routes/combat.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/combat` | membro | `If-None-Match?` | `{ combat }` (DTO do ativo ou `null`); `304` possível | `combat.route.js:151-165` |
| POST | `/api/campaigns/:campaignId/combat` (64 KiB) | GM | `{ title (1–80), requestId? }` | `201 { combat, event }` (`action:'created'`); `409 combat_active` | `combat.route.js:167-235` |
| POST | `/api/campaigns/:campaignId/combat/from-sheets` (64 KiB) | GM | `{ title, characterIds? (≤50; ausente/vazio = todas as fichas), requestId? }` | `201 { combat, rolled:[{combatantId,characterId,name,die,modifier,initiative}], event }`; `409 combat_active`/`no_characters`; `404 character_not_found` | `combat.route.js:245-353` |
| POST | `/api/campaigns/:campaignId/combat/roll-initiatives` (64 KiB) | GM | `{ requestId? }` (ou vazio) | `{ combat, rolled, events }` (um `combatant_updated` por vinculado); `409 no_linked_combatants` | `combat.route.js:359-436` |
| POST | `/api/campaigns/:campaignId/combat/combatants` (64 KiB) | GM | `{ name? (obrigatório sem vínculo), initiative (-99..999), characterId?, requestId? }` | `201 { combat, event }` (`combatant_added`); `404 combat_not_found` | `combat.route.js:438-521` |
| PATCH | `/api/campaigns/:campaignId/combat/combatants/:combatantId` (64 KiB) | GM | `{ name?, initiative?, characterId? (null desvincula), expectedUpdatedAt?, requestId? }` | `{ combat, event }` (`combatant_updated`); `409 conflict`; `404 not_found` | `combat.route.js:523-580` |
| DELETE | `/api/campaigns/:campaignId/combat/combatants/:combatantId` | GM | — | `204` + evento `combatant_removed` | `combat.route.js:582-621` |
| POST | `/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions` (64 KiB) | GM | `{ conditionId (15 do catálogo), level? (1–6), duration? (1–40), requestId? }` | `201 { combat, condition, event }` (`condition_added`); upsert | `combat.route.js:629-708` |
| DELETE | `/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions/:conditionId` | GM | — | `{ combat, condition, event }` (`condition_removed`); `404 condition_not_found` | `combat.route.js:710-781` |
| POST | `/api/campaigns/:campaignId/combat/advance` (64 KiB) | GM | `{ direction? ('next'\|'previous', padrão 'next'), requestId? }` | `{ combat, event }` (`turn_advanced`/`turn_retreated`); recuo sem efeito → `{ combat, event: null }`; `409 no_combatants` | `combat.route.js:783-849` |
| POST | `/api/campaigns/:campaignId/combat/end` | GM | — | `{ combat, event }` (`action:'ended'`, status `ended`) | `combat.route.js:851-904` |

Erros de domínio mapeados: `NO_ACTIVE_COMBAT`→404 `combat_not_found`, `COMBATANT_NOT_FOUND`→404 `not_found`, `COMBAT_ACTIVE`→409 `combat_active`, `NO_COMBATANTS`→409 `no_combatants`, `NO_CHARACTERS`→409 `no_characters`, `NO_LINKED_COMBATANTS`→409 `no_linked_combatants`, `CHARACTER_NOT_FOUND`→404 `character_not_found`, `CONDITION_NOT_FOUND`→404 `condition_not_found` (`combat.route.js:132-146`).

### 2.14 Biblioteca de NPCs (10) — `server/src/routes/statblocks.route.js`

Todas exigem usuário com papel `gm` em **alguma** campanha (`isGmUser`, `server/src/statblocks.js:45-50`); caso contrário `403 forbidden`. Biblioteca é do **dono** (`owner_user_id`), não da campanha.

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/statblocks` | GM (usuário) | — | `{ statblocks }` (do próprio GM; `updated_at DESC`) | `statblocks.route.js:74-79` |
| POST | `/api/statblocks` (64 KiB) | GM (usuário) | documento do statblock **ou** envelope `{ statblock, requestId }` | `201 { statblock }`; retry → `200` | `statblocks.route.js:81-96` |
| POST | `/api/statblocks/from-catalog` | GM (usuário) | `{ index (slug do monstro), requestId? }` | `201 { statblock }` (mapeado do monstro; tag `SRD 5.2.1`); `404 not_found`; `503 catalog_unavailable` | `statblocks.route.js:98-122`; `server/src/statblock-schema.js:239-279` |
| GET | `/api/statblocks/:statblockId` | GM dono | — | `{ statblock }`; `404 not_found` | `statblocks.route.js:124-131` |
| PUT | `/api/statblocks/:statblockId` (64 KiB) | GM dono | documento do statblock (ou envelope) | `{ statblock }` | `statblocks.route.js:133-149` |
| DELETE | `/api/statblocks/:statblockId` | GM dono | — | `204` (remove compartilhamentos em cascata) | `statblocks.route.js:151-159` |
| POST | `/api/statblocks/:statblockId/duplicate` | GM dono | — (`x-request-id` opcional) | `201 { statblock }` (nome `Cópia de …`; não herda shares) | `statblocks.route.js:161-181`; `statblocks.js:95-101` |
| GET | `/api/campaigns/:campaignId/statblocks` | membro | — | `{ statblocks: [{ id, fields, statblock (projetado), updatedAt }] }` | `statblocks.route.js:183-189`; `statblocks.js:141-165` |
| PUT | `/api/campaigns/:campaignId/statblocks/:statblockId/share` | GM da campanha + dono do NPC | `{ fields: [1–18 campos únicos de SHAREABLE_FIELDS] }` (corpo estrito) | `{ share }` (upsert) | `statblocks.route.js:191-208` |
| DELETE | `/api/campaigns/:campaignId/statblocks/:statblockId/share` | GM da campanha + dono | — | `204` (idempotente) | `statblocks.route.js:210-220` |

Schema do NPC (Zod estrito, 20 chaves): `schemaVersion:1`, `name`, `description`, `ac` 0–40, `hp` 1–999, `hitDice`, `speed`, `abilities` 1–30, `savingThrows`, `skills`, `senses`, `languages`, `challengeRating`, `traits` ≤30, `actions` ≤40, `reactions` ≤20, `legendaryActions` ≤20, `spellcasting` ≤8000, `privateNotes` ≤8000, `tags` ≤10 (`server/src/statblock-schema.js:27-78`).

### 2.15 Transferência (2) — `server/src/routes/transfer.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/export` | GM | — | `200` JSON `mestral-campaign` v2 com `Content-Disposition: attachment; filename="mestral-campanha-<slug>-<ts>.json"` e `Cache-Control: no-store`; `413 export_too_large` | `transfer.route.js:22-49` |
| POST | `/api/campaigns/import` (corpo até 8 MiB) | auth (qualquer usuário) | arquivo `mestral-campaign` v1 ou v2 (envelope validado antes do dedup) | `201 { campaign, summary }`; mesmo conteúdo ignorando o `exportedAt` de topo + mesmo importador → `200 { campaignId, deduped: true }`; editado → `201` retrato novo; `400 invalid_input`; `413 payload_too_large`; `429 too_many_requests` (cota própria) | `transfer.route.js:51-135` |

### 2.16 Saúde/observabilidade (2) — `server/src/routes/health.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| GET | `/api/health` | pública | — | `200`/`503 { status, rssMb, wsClients, db:{ok,readonly,writable}, dbBytes, walBytes, schemaVersion, lastBackupAt }` | `health.route.js:297-301`; `:119-156` |
| GET | `/api/metrics` | pública | — | `text/plain; version=0.0.4` (Prometheus) | `health.route.js:303-310`; `:179-295` |

### 2.17 Redefinição de senha (2) — `server/src/routes/password-reset.route.js`

| Método | Rota | Quem | Pedido | Resposta | Evidência |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/members/:userId/password-reset` (64 KiB) | GM | `{ expiresInMinutes? (5–1440, padrão 30) }` | `201 { passwordReset: { token, expiresAt, createdAt } }` (token em claro só aqui); alvo precisa ser `player` da campanha → senão 404/400 | `password-reset.route.js:50-77` |
| POST | `/api/auth/password-reset` | pública (Origin; 10/min por IP) | `{ token, password (10–200) }` | `200 { user }` + cookie (revoga sessões antigas e abre nova); `404 reset_invalid` (sem distinguir motivo) | `password-reset.route.js:79-103`; `server/src/password-reset.js:77-114` |

---

## 3 · Eventos WebSocket

- **Endpoint:** `ws://<host>/ws` (mesmo servidor Fastify; `server/src/ws.js:351`, `server/src/app.js:284-291`).
- **Autenticação:** cookie `mestral_sid` na conexão; sem sessão válida → fecha **4401** `unauthorized`; `Origin` de outro host → fecha **4403** `forbidden_origin` (`ws.js:353-384`).
- **Limites:** payload máx. 64 KiB (`ws.js:6`); token bucket 30 mensagens/1 s → excedeu, fecha **1008** `rate_limited` (`ws.js:7-8`, `:401-421`); heartbeat ping/pong do servidor a cada 30 s, sem pong → encerra (`ws.js:12`, `:314-335`); backpressure: fila de saída > 1 MiB descarta frame e, após 5 quedas consecutivas (ou > 4 MiB), fecha **1013** `backpressure` (`ws.js:13-15`, `:106-128`).

**Frames cliente → servidor (3 tipos)** (`ws.js:238-289`):

| Frame | Efeito |
|---|---|
| `{ type:'subscribe', campaignId }` | Exige membership no papel existente; senão `{ type:'error', code:'forbidden' }`. Inscreve a sala, responde `subscribed`, envia snapshot `presence` a quem entrou e faz broadcast `presence` à sala se o usuário ficou online (primeiro socket). (`ws.js:251-272`) |
| `{ type:'unsubscribe', campaignId }` | Sai da sala; se foi o último socket do usuário, broadcast `presence`. (`ws.js:274-281`) |
| `{ type:'ping' }` | Responde `{ type:'pong' }`. (`ws.js:283-286`) |

Qualquer outro conteúdo → `{ type:'error', code:'invalid_message' }` (`ws.js:242-249`, `:288`).

**Frames servidor → cliente (5 tipos)**:

| Frame | Quando | Evidência |
|---|---|---|
| `{ type:'subscribed', campaignId }` | Resposta ao subscribe aceito | `ws.js:263` |
| `{ type:'presence', campaignId, userId, online: [{ userId, role }] }` | Ao entrar (snapshot), ao entrar/sair qualquer membro, e ao encerrar o hub (`userId: ''`, lista vazia) | `ws.js:189-204`, `:264-270`, `:278`, `:310`, `:521-523` |
| `{ type:'event', event }` | Um evento do feed entregue à sala (filtrado por papel/sussurro; handout redigido por papel) | `ws.js:454-513` |
| `{ type:'pong' }` | Resposta ao ping | `ws.js:284` |
| `{ type:'error', code }` | `invalid_message` / `forbidden` | `ws.js:243`, `:247`, `:254`, `:288` |

**Evento do feed (DTO `event`, comum a HTTP e WS):** `{ id (inteiro crescente global), campaignId, type, visibility, actor: { id, name }, payload, createdAt }` (`server/src/events.js:11-21`, `:23-28`).

**Os 8 tipos de evento (`events.type`)** — `server/migrations/009-hp-events.sql:10`; payloads:

| `type` | `visibility` possível | Payload | Emitido por | Evidência |
|---|---|---|---|---|
| `message` | `public` | `{ messageId, body, requestId? }` | `POST /messages` | `events.route.js:129-145` |
| `whisper` | `whisper` | `{ messageId, body, recipientUserId, direction:'gm_to_player'\|'player_to_gm', requestId? }` | `POST /whispers` | `events.route.js:219-242` |
| `roll` | `public` ou `gm` | `{ rollId, expression, result, visibility, dc? }` (`result` = `{ expression, groups[], modifier, total }`) | `POST /rolls` | `rolls.route.js:96-138`; `dice.js:134-168` |
| `note` | `public` | `{ noteId, action:'published'\|'updated'\|'unpublished'\|'deleted', title }` (nunca `body`) | `POST/PATCH/DELETE /notes` só em transição pública | `notes.route.js:138-155`, `:187-205`, `:218-236` |
| `session` | `public` | `{ sessionId, action:'created'\|'updated'\|'deleted', title, date }` | `POST/PATCH/DELETE /sessions` | `sessions.route.js:91-108`, `:124-143`, `:156-171` |
| `combat` | `public` | `{ combatId, action, … }` — `created` (`title`, `fromSheets?`, `combatantCount?`), `combatant_added` (`combatantId`, `name`, `initiative`, `characterId?`, `die?`, `modifier?`), `combatant_updated` (idem + `die/modifier` no lote), `combatant_removed`, `condition_added`/`condition_removed` (`combatantId`, `name`, `conditionId`, `label`, `level?`, `duration?`), `turn_advanced`/`turn_retreated` (`round`, `currentTurn`, `currentCombatantId`), `ended` (`title`) | rotas de combate | `combat.route.js:209-221`, `:301-337`, `:404-422`, `:492-508`, `:551-565`, `:596-607`, `:677-694`, `:750-768`, `:821-835`, `:878-890` |
| `handout` | `public` | `{ noteId, title, excerpt, noteVisibility }` (+ `requestId?`) — entregue com `excerpt:''` a não-GM quando `noteVisibility = 'gm_only'` | `POST /handouts` | `handout.js:20-43`; `handout.route.js:53-67` |
| `hp` | `public` | `{ action:'hp_changed', characterId, characterName, before, after, max, deathState }` | `PUT /sheet` quando `hp.current` muda | `sheets.route.js:96-123`; `server/migrations/009-hp-events.sql:10` |

**Retomada por sequência:** o `id` de `events` é `AUTOINCREMENT` global (migrations 001/003/004/005/006/009 preservam `sqlite_sequence`); o cliente retoma com `GET /events?after=<lastSeq>` (modo histórico, `id > after`, `lastSeq` = último id **visível** devolvido, ou o `after` se vazio). A Sala pode abrir direto no presente com `tail=1`, que devolve os `limit` mais recentes em ordem cronológica + `lastSeq` + `hasMore` (`events.js:116-192`; `events.route.js:60-76`). Publicação WS sempre **após o commit** (`app.hub.publish` fora da transação; ex.: `events.route.js:145-146`, `combat.route.js:232`, `rolls.route.js:139-140`).

**Entrega:** `publish(event)` itera só os sockets da sala; por evento faz um único sweep de acesso (membership + validade de sessão) sobre `sessionId`s; descarta sessão revogada fechando 4401; corta quem perdeu papel; aplica `visibility === 'gm'`; aplica `canReadEvent` (sussurro só o par); serializa **um frame por audiência** (`gm` × `player`) com `redactHandoutForViewer` (`ws.js:430-513`).

**Presença:** derivada dos sockets vivos (zero persistência); snapshot ordenado por `userId` (`ws.js:79-85`, `:177-204`). O hub morre com o processo; auto-stop do provedor derruba os sockets e o cliente reconecta/replay (ADR-0009).

---

## 4 · Modelo de dados (migrações 001–012)

Runner: `server/src/db.js:18-58` (aplica `.sql` pendentes em transação, registra em `schema_migrations`, `foreign_keys` desligado durante a migração, `foreign_key_check` ao fim, `WAL`, `busy_timeout 5000`). **12 migrações** (`server/migrations/`).

| # | Arquivo | O que muda | Evidência |
|---|---|---|---|
| 001 | `001-init.sql` | Cria `users` (id, email UNIQUE NOCASE, name, password_hash, created_at), `sessions` (id, user_id, token_hash UNIQUE, created_at, expires_at, last_seen_at, revoked_at), `campaigns` (id, name, system DEFAULT 'dnd5e-2024', status CHECK active/archived, created_at, updated_at), `memberships` (campaign_id, user_id, role CHECK gm/player, joined_at, PK composta), `invites` (id, campaign_id, created_by, role DEFAULT 'player' CHECK = player, token_hash UNIQUE, expires_at, used_at, used_by, revoked_at, created_at), `characters` (id, campaign_id, owner_user_id, name, portrait_upload_id FK uploads SET NULL, created_at, updated_at), `uploads` (id, campaign_id, character_id SET NULL, filename, mime, size, sha256, storage_path, created_by, created_at), `events` (id AUTOINCREMENT, campaign_id, type CHECK message/roll, visibility DEFAULT public CHECK public/gm, actor_user_id, payload_json, created_at), `rolls` (id, campaign_id, user_id, expression, result_json, visibility, request_id, event_id SET NULL, created_at; índice único parcial `(campaign_id,user_id,request_id)`), `messages` (legado: id, campaign_id, user_id, body, event_id SET NULL, created_at) | `001-init.sql:1-110` |
| 002 | `002-character-sheet.sql` | `characters.sheet_json TEXT NOT NULL DEFAULT '{}'` | `002-character-sheet.sql:1` |
| 003 | `003-npcs-notes-sessions.sql` | Reconstrói `events` (type inclui `note`,`session`); cria `statblocks` (id, owner_user_id, name, data_json, created_at, updated_at), `statblock_shares` (statblock_id, campaign_id, fields_json, shared_by, shared_at, updated_at, PK `(statblock_id, campaign_id)`), `campaign_sessions` (id, campaign_id, title, date, summary, created_by, created_at, updated_at), `notes` (id, campaign_id, session_id FK `campaign_sessions` SET NULL, title, body, visibility DEFAULT 'gm_only' CHECK gm_only/public, tags_json, position, created_by, created_at, updated_at) | `003-npcs-notes-sessions.sql:1-69` |
| 004 | `004-combat.sql` | Reconstrói `events` (type inclui `combat`); cria `combat_sessions` (id, campaign_id, title, status CHECK active/ended, round ≥1, current_turn ≥0, created_by, created_at, updated_at, ended_at; índice único parcial `(campaign_id) WHERE status='active'`), `combatants` (id, combat_session_id, name, initiative CHECK -99..999, position, created_at, updated_at) | `004-combat.sql:1-46` |
| 005 | `005-whisper.sql` | Reconstrói `events`: type inclui `whisper`; visibility inclui `whisper` | `005-whisper.sql:1-25` |
| 006 | `006-handout.sql` | Reconstrói `events`: type inclui `handout` | `006-handout.sql:1-25` |
| 007 | `007-combat-character-link.sql` | `combatants.character_id` FK `characters` `ON DELETE SET NULL` (+ índice) | `007-combat-character-link.sql:8-10` |
| 008 | `008-combat-conditions.sql` | Cria `combat_conditions` (combatant_id FK CASCADE, condition_id, label, summary, level CHECK NULL ou 1–6, duration CHECK NULL ou 1–40 chars, created_at, updated_at, PK `(combatant_id, condition_id)`) | `008-combat-conditions.sql:13-24` |
| 009 | `009-hp-events.sql` | Reconstrói `events`: type inclui `hp` (lista final de 8 tipos) | `009-hp-events.sql:7-25` |
| 010 | `010-request-idempotency.sql` | `request_id` + índices únicos parciais em `campaigns`, `messages`, `characters`, `notes`, `campaign_sessions`, `statblocks`, `combat_sessions`, `combatants`, `invites` | `010-request-idempotency.sql:8-33` |
| 011 | `011-events-recipient-request.sql` | `events.recipient_user_id` (FK users SET NULL) + `events.request_id`; backfill; índices parciais de sussurro (não-único) e de `message.request_id` (único) | `011-events-recipient-request.sql:18-56` |
| 012 | `012-password-resets.sql` | Cria `password_resets` (id, user_id CASCADE, campaign_id CASCADE, created_by CASCADE, token_hash UNIQUE, expires_at, used_at, revoked_at, created_at) | `012-password-resets.sql:9-20` |

**Tabelas finais (18):** `users`, `sessions`, `campaigns`, `memberships`, `invites`, `characters`, `uploads`, `events`, `rolls`, `messages` (legado, sem leitor/escritor ativo), `statblocks`, `statblock_shares`, `campaign_sessions`, `notes`, `combat_sessions`, `combatants`, `combat_conditions`, `password_resets`. Mais `schema_migrations` (controle, criada pelo runner `db.js:22-27`).

Pontos de comportamento do schema: `events` é a fonte única do histórico (mensagens e sussurros vivem só no `payload_json`; `messages` deixou de ser escrito — `events.route.js:89-93`, `events.js:30-49`); `rolls` guarda `result_json` e aponta `event_id`; `characters.sheet_json` é o documento da ficha; `campaigns.request_id` também hospeda a chave de importação `import-<sha256>` (`transfer/import.js:15-23`, `:64-79`); `combat_sessions` garante **um combate ativo por campanha** no banco (`004-combat.sql:35`).

---

## 5 · Regras verificadas

### 5.1 Ficha 5e 2024: modelo, validação e derivados (servidor)

**Documento** (`sheet-schema.js:329-348`, `schemaVersion: 1`): `identity` (`classes[≤4] {name≤40, level 1–20, hitDie d6/d8/d10/d12, subclass≤60|null}`, `species≤80`, `background {name≤80, originFeat≤80, abilityBonuses}`, `speed 0–120`), `abilities {str..cha 1–30}`, `proficiencies {saves (6 booleanos), skills (18 em none/proficient/expertise)}`, `hp {current 0–999, temp 0–999, hitDiceUsed d6..d12 0–99, deathSaves {successes 0–3, failures 0–3}}`, `inventory[≤100] {id,name,quantity 1–999,weight 0–9999,equipped,notes≤300,armor|null}`, `attacks[≤20] {id,name,ability,proficient,damageDice,damageAbility ('auto'|'none'|habilidade),attackBonusOverride,damageBonusOverride,mastery|null,notes}`, `spellcasting {ability, slotsUsed {1..9 0–9}, spells[≤100] {id,name,level 0–9,prepared,notes}}`, `features[≤50]`, `resources[≤30] {max 1–99, used 0–99, recharge short|long|none}`, `conditions[≤14]` (ids de `SHEET_CONDITION_IDS`), `exhaustion 0–6`, `concentration {active, spell}`, `adjustments[≤30] {label,target,key,value -20..20}`, `overrides {ac, hpMax, initiative, passivePerception, speed, preparedLimit, slotMax|null}`, `notes ≤4000`.

**Validações de coerência** (todas rejeitam com `400 invalid_input` + `issues`):
- nível total 1–20 (`sheet-schema.js:89-95`); subclasse só com nível ≥3 na classe (`:42-45`);
- bônus de antecedente vazio, `+2/+1` ou `+1/+1/+1` em atributos distintos (`:47-71`);
- no máximo 1 armadura e 1 escudo equipados (`:176-186`); `damageDice` casa `/^([1-9]|10)d(4|6|8|10|12)$/` (`:30`, `:194`);
- truque (nível 0) não pode ser preparado (`:220-223`); `used ≤ max` em recursos (`:251-254`); condições sem repetição (`:256-261`); concentração ativa exige nome da magia (`:263-272`); `adjustments` exigem `key` coerente com `save`/`skill` (`:283-307`); `hitDiceUsed` por tipo ≤ total de dados daquele tipo (`:349-364`).
- Ficha vazia/ilegível → `defaultSheet()` (nível 1, d8, atributos 10, PV 8 = PV máximo do modelo, `deathState: conscious`) (`sheet-schema.js:366-434`, `:495-534`). Valores `hp.current` já gravados (inclusive 0) são preservados (`normalizeSheet` não reescreve) — `docs/fichas.md:7`.
- Limites `LIMITS`: classes 4, inventory 100, attacks 20, spells 100, features 50, resources 30, adjustments 30, conditions 14 (`sheet-schema.js:6-15`).
- Mensagens de erro do `issues` em PT-BR, com `path` relativo ao `sheet` (`sheet-schema.js:440-493`; `sheets.route.js:71-79`).

**Derivados** (`deriveSheet` = `computeBase` + `computeCombat` + `computeMagic`, `sheet-calc.js:5-12`). Todo derivado com origem traz `{ value, origin: 'calculated'|'manual', … }`:

| Derivado | Fórmula / regra | Evidência |
|---|---|---|
| Modificador de atributo | `floor((score − 10) / 2)` | `sheet-calc-base.js:7-9` |
| Bônus de proficiência | `2 + floor((level − 1) / 4)` pelo nível **total** (soma das classes) | `sheet-calc-base.js:11-13`, `:26-27` |
| Exaustão | `d20Penalty = −2 × nível`, `speedPenalty = −5 × nível`, `dead` se nível ≥ 6 | `sheet-calc-base.js:28-34` |
| Perícia (18) | mod habilidade + (proficiência; especialização = 2×) + ajustes `skill` + penalidade de exaustão; `expression = 1d20±N` | `sheet-calc-base.js:45-64` |
| Salvaguarda (6) | mod habilidade + proficiência (se proficiente) + ajustes `save` + exaustão; `expression` | `sheet-calc-base.js:66-80` |
| Iniciativa | mod Destreza + ajustes `initiative` + exaustão; override `overrides.initiative` → `origin:'manual'` | `sheet-calc-base.js:82-95` |
| Percepção passiva | `10 + bônus de Percepção + ajustes passivePerception`; override | `sheet-calc-base.js:97-104` |
| Deslocamento | `max(0, base − 5×exaustão + ajustes speed)`; override | `sheet-calc-base.js:106-115` |
| CA | override `ac` → manual; senão com armadura equipada (máx. 1): `base + min(mod DEX, dexCap ou ∞) + escudos + ajustes`; sem armadura: `10 + mod DEX + escudos + ajustes`; `breakdown` com a composição | `sheet-calc-combat.js:15-69` |
| PV máximo | 1º nível do personagem: dado cheio + mod CON (mín 1); níveis seguintes: `max(1, floor(dado/2)+1+mod CON)` por classe/nível; override `hpMax` → manual; `hitDice {total, used, remaining}` por tipo; `deathState` ∈ `dead` (exaustão 6 ou 3 falhas), `conscious` (`current > 0`), `stable` (3 sucessos), `dying` (padrão) | `sheet-calc-combat.js:71-115` |
| Ataques | bônus = mod habilidade + proficiência (se proficiente) + ajustes `attack` + exaustão (override `attackBonusOverride`); dano = mod da habilidade de dano (`auto` = mesma) + ajustes `damage` (override `damageBonusOverride`); expressões `1d20±N`, `<dados>±N`, crítico com **dados dobrados** e modificador uma vez | `sheet-calc-combat.js:117-155` |
| Espaços de magia | tabela por classe única (`spell-slots.js:5-27` completo; `:29-51` pacto do Bruxo; meio-conjurador = `ceil(level/2)` em `:63-65`); `used`/`remaining`; `overrides.slotMax` → manual; multiclasse/sem tabela → 0 | `sheet-calc-magic.js:8-24`, `:30-34`; `spell-slots.js:53-72` |
| Preparadas | para Clérigo/Druida/Mago de classe única com habilidade definida: `max(1, mod habilidade + nível da classe)`; `overrides.preparedLimit`; truques não contam | `sheet-calc-magic.js:36-51`; `srd.js:192` |
| Recursos / condições da ficha | espelha `resources`; condições viram `{id,label,summary}` do catálogo do sistema | `sheet-calc-magic.js:53-68` |
| Concentração | `active`, `spell`, `dcNote = 'CD 10 ou metade do dano sofrido, o que for maior'` | `sheet-calc-magic.js:6`, `:82-86` |
| `slotsRecoverOnShortRest` | `true` só para Bruxo de classe única | `sheet-calc-magic.js:75-76`; `srd.js:181` |

- `CLASS_CASTING` (12 classes): bardo/clerigo/druida/feiticeiro/mago `full`; bruxo `pact`; paladino/patrulheiro `half`; barbaro/guerreiro/ladino/monge `null` (`srd.js:162-190`). `classKeyFromName` aceita pt-BR e inglês, sem acento/caixa (`srd.js:194-229`).
- **Evento `hp`**: salvar a ficha com `hp.current` diferente emite evento público `hp` com de/para, `max` e `deathState`; salvar sem mudar PV não emite (`sheets.route.js:96-123`).
- Concorrência otimista: `ETag: "<updatedAt>"` + `Last-Modified`; `If-Match` ou `expectedUpdatedAt`; divergiu → `409 { error:'conflict', message, currentVersion, current }`; sem pré-condição, LWW (legado); `If-None-Match` → `304` (`server/src/concurrency.js:27-116`; `sheets.route.js:56-59,84-91`).
- Quem grava: dono ou GM (`sheets.js:55-57`, `access.js:69-73`); quem lê: qualquer membro (`sheets.route.js:50-55`).
- Operações de dano/cura/PV temporários, descansos, espaços, recursos, condições e exaustão são **aplicadas no cliente** e validadas no `PUT` (o servidor recalcula derivados, não executa as operações) — `docs/fichas.md:37-48`, `:76`, `:84`.

### 5.2 Rolagem 2D determinística, CD, rolagem privada, idempotência e fila offline

- **Gramática do servidor** (`server/src/dice.js`): lados permitidos `d4, d6, d8, d10, d12, d20, d100` (`:3`); termo `N?dS(kh|klN)?` separados por `+`, modificador final `±N` até 4 dígitos (`:8-9`, `:62-113`); limites: ≤100 dados por grupo e ≤200 no total (`:6-7`, `:96-108`); expressão 1–200 chars (`:67-69`); `keep` (`kh` = maiores, `kl` = menores) marca `kept` e soma só os mantidos (`:120-156`); `total = Σ subtotais + modifier` (`:166`). RNG padrão `crypto.randomInt(1, sides+1)` (injetável) (`:54-56`, `:134`). Resultado: `{ expression, groups:[{count,sides,keep,keepCount,dice:[{sides,value,kept}],subtotal}], modifier, total }` (`:132-167`).
- **Autoridade do servidor:** o cliente envia só a expressão; o resultado nasce no servidor; erro de notação → `400 invalid_notation` (`rolls.route.js:96-104`).
- **Persistência atômica:** na **mesma transação** grava o evento `roll` (`type:'roll'`, `visibility` = a da rolagem) e a linha em `rolls` com `result_json`, `event_id` (`rolls.route.js:106-138`); publica no WS após o commit (`:140`). `LOOKUP` do `dc` para a idempotência lê o payload do evento vinculado (`rolls.route.js:33-57`).
- **CD opcional:** `dc` inteiro 0–100 ou ausente/`null`; string/decimal/fora da faixa → `400 invalid_input` (corpo estrito, chave extra também 400) (`rolls.route.js:12-22`). O `dc` **não tem coluna**: mora no `payload_json` do evento `roll` (`{ rollId, expression, result, visibility, dc? }`), a chave só existe quando presente; 201 devolve `roll.dc`; retry idempotente devolve o mesmo `dc` (`rolls.route.js:113-115`, `:142-154`). **O servidor não calcula veredito**: comparar total × CD é do cliente (`docs/combate.md:77`, `:78` — formato `Total: N vs CD M — Sucesso/Falha`, selo `Passou · CD M`/`Falhou · CD M`, crítico do d20 acompanha sem substituir; sem CD, `Total: N` neutro).
- **Rolagem privada do mestre:** `visibility: 'gm'` exige papel `gm` (jogador → `403 forbidden`) (`rolls.route.js:84-86`); o evento sai com `visibility:'gm'` e nunca chega ao jogador (HTTP ou WS) (`events.js:141-143`, `ws.js:498`).
- **Idempotência por `requestId`:** chave `(campaign_id, user_id, request_id)` única parcial em `rolls` (`001-init.sql:100`); se já existe, devolve `200 { roll, event }` com o mesmo resultado, sem novo evento (`rolls.route.js:88-94`).
- **Retry idempotente em geral:** o cliente manda `requestId` no corpo ou `x-request-id` (formato `[A-Za-z0-9._-]{1,64}`); escopo é `(dono, escopo, request_id)` (`server/src/request-id.js:58-87`); índices únicos parciais da migração 010. Rotas idempotentes: criações de campanha, convite, personagem, nota, sessão, NPC (inclusive `from-catalog`/`duplicate`), combate, combatente, mensagem, sussurro, handout, condição, avanço de turno, encerramento (`campaigns.route.js:13-16,58-66`; `invites.route.js:59-84`; `characters.route.js:78-90`; `notes.route.js:121-136`; `sessions.route.js:74-89`; `statblocks.route.js:88-93`; `events.route.js:94-124`, `:187-214`; `handout.route.js:37-51`; `combat.route.js:177-200`, `:255-290`, `:374-398`, `:452-478`, `:644-667`, `:725-739`, `:798-815`, `:858-873`).
- **Fila offline (outbox) — comportamento de cliente documentado:** só **mensagens, sussurros e rolagens** entram na fila (chaves `mestral:outbox:v1`, teto 50), com o **mesmo `requestId`** da tentativa; replay ao reconectar (`online`, WS conectado, abertura da Sala); `409 conflict` sai da fila com aviso e **nunca sobrescreve**; outro 4xx descarta; rede/5xx mantém o restante; demais escritas (nota, ficha, combate, sessão, convite, upload) exigem rede (`docs/pwa.md:100-106`, `docs/adr/0001-pwa-offline-first-limitado.md:40-50`). O servidor que dá suporte é o dedupe por `requestId` descrito acima.
- **Sem dado 3D:** o servidor nunca teve o 3D (`docs/adr/0015-remocao-do-dado-3d.md:8`, `:50-55`); o payload do evento `roll` não tem campo de animação (`rolls.route.js:113-114`; `docs/combate.md:57`). O card 2D e o `DiceSvg` são do cliente (`docs/combate.md:66`, `:96`).
- **Histórico:** rolagens antigas chegam por `GET /events` com o mesmo payload (`events.js:11-21`), e a paginação paginada `after/limit` percorre todo o histórico; `tail=1` abre no presente (`events.js:116-192`).

### 5.3 Combate

- **Um combate ativo por campanha**, garantido por índice único parcial no banco (`004-combat.sql:35`); outro `POST /combat` → `409 combat_active` (`combat.js:222-243`).
- **Ordem de iniciativa:** `initiative DESC, position ASC, id ASC` (`combat.js:118-128`). `position` = ordem de inserção (`MAX(position)+1`, `combat.js:256-261`).
- **Estado do DTO:** `{ id, campaignId, title, status, round, currentTurn, currentCombatantId, combatants:[{ id, name, initiative, position, characterId, linked?, conditions:[] }], createdAt, updatedAt, endedAt }`; `currentTurn` é índice 0-based com *clamp* ao tamanho da lista; `currentCombatantId` = `combatants[currentTurn].id` ou `null` (`combat.js:147-164`).
- **Turnos/rodadas:** `round` começa em 1; `next` no último combatente volta ao 0 e incrementa `round`; `previous` no turno 0 da rodada 1 não muda nada (`changed:false`, sem evento, sem publicar) (`combat.js:360-391`; `combat.route.js:818-848`). Sem combatentes, `advance` → `409 no_combatants` (`combat.js:366-367`).
- **Preservação do turno atual:** adicionar, editar ou remover combatente recalcula o índice para manter o mesmo combatente atual quando ele continua; se o removido era o atual, assume o próximo na nova ordem (ou o último) (`combat.js:266-273`, `:313-320`, `:333-353`).
- **Combatente vinculado ao personagem:** `characterId` opcional; `null` no PATCH desvincula; com vínculo o `name` é ignorado e passa a ser o nome da ficha; personagem de outra campanha/inexistente → `404 character_not_found` (`combat.js:78-88`, `:245-265`, `:280-303`; `combat.route.js:47-64`). PV/CA/**condições da ficha** **não são copiados**: derivam da ficha a cada leitura (`linkedSheetSummary` → `deriveSheet`: `ac`, `hp {current,max,temp}`, `conditions[{id,label}]`), mais `ownerUserId` para o selo “Sua vez” (`combat.js:40-76`).
- **Condições do tracker:** tabela própria `combat_conditions`; catálogo fixo de **15** condições do sistema; aplicar a mesma condição faz **upsert** (nível/duração substituem, `created_at` preservado); `level` 1–6 opcional, `duration` texto 1–40 opcional; remover condição não aplicada → `404 condition_not_found`; snapshot `label`/`summary` gravado na aplicação (`combat.js:90-111`, `:511-570`; `srd.js:35-113`; `combat.route.js:109-125`, `:710-781`). Um combatente vinculado pode exibir as condições da ficha **e** as do tracker (listas separadas por origem) (`combat.js:90-99`).
- **Iniciar combate das fichas:** `POST /combat/from-sheets` cria sessão + um combatente vinculado por ficha, com `1d20 + mod` de iniciativa rolado no servidor (`rollInitiativeByModifier`, `combat.js:215-220`), numa única transação (tudo ou nada); `characterIds` ausente/vazio = **todas** as fichas da campanha; ids deduplicados; id inexistente → transação desfeita; eventos públicos: um `combat.created` com `fromSheets:true` e `combatantCount`, e um `combatant_added` por ficha com auditoria `die`, `modifier`, `initiative`; retry idempotente → `200` com `rolled` (`combat.js:404-467`; `combat.route.js:245-353`).
- **Rolar iniciativas de todos:** `POST /combat/roll-initiatives` rola só os combatentes **vinculados** (`1d20 + mod` derivado da ficha); manual fica como está; sem vinculados → `409 no_linked_combatants`; um `combatant_updated` por combatente com `die`/`modifier`; turno atual preservado (`combat.js:469-509`; `combat.route.js:359-436`). Modificador de iniciativa clampado a −50..99 (`combat.js:196-205`).
- **Encerrar:** `POST /combat/end` marca `status='ended'`, `ended_at`; evento `action:'ended'` (`combat.js:393-402`; `combat.route.js:851-904`). `GET /combat` devolve só o ativo ou `null` — **não há histórico de combates encerrados exposto** (`combat.js:186-189`; `docs/combate.md:22`).
- **Permissões:** GM cria, adiciona, edita, remove, aplica/remove condições, avança/recua e encerra; qualquer membro lê; jogador em mutação → `403 forbidden` (`combat.route.js:151-904`; `docs/combate.md:21`).
- **Concorrência:** PATCH de combatente aceita `If-Match`/`expectedUpdatedAt` contra `updated_at` da sessão → `409 conflict` (`combat.route.js:536-545`).
- Corpo estrito: `title` 1–80; `initiative` inteira −99..999; chaves extra → 400 (`combat.route.js:29-125`).

### 5.4 Catálogo SRD 5.2.1

- **Fonte e integridade:** snapshot único `server/catalog/srd-5.2.1.json` (1.966.533 bytes, SHA-256 `20cab21f…`), origem `5e-bits/5e-srd-api` no commit `4a936a9047ac73354d57c36c0e0d2dbfc47c8d25`, caminho `packages/5e-database/src/2024/en`, licença CC BY 4.0 (`server/catalog/manifest.json:5-11`, `:112-116`; `catalog-data.js:5-15`). O loader confere hash dos bytes do snapshot, `schemaVersion`, edição e contagem por tipo antes de servir; qualquer divergência → `503 catalog_unavailable` (`server/src/catalog.js:70-119`, `:121-141`).
- **14 tipos × 1.326 registros** (tabela §0).
- **Busca textual determinística:** normaliza consulta e texto (NFD sem diacríticos, minúsculas, espaços colapsados) (`catalog.js:210-217`); casa **nome** ou **qualquer texto** do registro (inclusive descrições, que são em inglês) (`:147-195`, `:234-241`); pontuação: nome exato 0 → prefixo 1 → trecho do nome 2 → texto 6; desempate por ordem do tipo, nome e índice (`:231-241`, `:348-355`); `limit` padrão 20 (máx. 50), aplicado após calcular `total`; `q` vazia devolve tudo (ordenado) (`catalog.js:300-372`; `catalog.route.js:50-58`).
- **Fallback pt-BR → inglês:** só quando **nenhum nome** do snapshot casa; tabela de aliases (+ frases, ex.: `bola de fogo` → `fireball`, `cura` → `cure/heal`, `guerreiro` → `fighter`) (`catalog.js:332-346`, `catalog-aliases.js:19-189`). Sem fuzzy, sem tradução de descrições, sem paginação além do limite (`docs/catalogo-mesa.md:25`, `:114`).
- **Resumo por tipo** (`catalogEntrySummary`): magias `Nível N · Escola`, itens mágicos `rareza`, equipamentos categoria, monstros `CR x · tipo`, classes `Dado de vida dN`, etc. (`catalog.js:262-298`).
- **Cache de busca** por `(type, limit, q)` com teto de 500 entradas (`catalog.js:20-24`, `:309-318`, `:364-365`).
- **Busca/rotas autenticadas**; **licença pública** (`catalog.route.js:43-103`).

### 5.5 Biblioteca privada de NPCs (statblocks)

- Biblioteca **pessoal do GM**, não pertence a campanha; privada por padrão; exige papel `gm` em alguma campanha para usar as rotas de biblioteca (`statblocks.js:45-50`, `statblocks.route.js:75-78`; `docs/catalogo-mesa.md:38`).
- **Criar** por documento validado (Zod estrito, 20 chaves) ou **copiar do catálogo** (monstro `index` → `statblockFromMonster`: `ac` do `armor_class[0].value`, `hp` de `hit_points`, `hitDice`, `speed` formatada, 6 atributos, `savingThrows`/`skills` de `proficiencies` com prefixo `Saving Throw: `/`Skill: `, `senses`, `languages`, `challengeRating` (frações 1/8, 1/4, 1/2), `traits` de `special_abilities`, `actions`, `reactions`, `legendaryActions`, tag `SRD 5.2.1`; `spellcasting` e `privateNotes` vazios) (`statblock-schema.js:138-279`).
- **Duplicar:** novo id, nome `Cópia de <nome>` (≤80), conteúdo completo inclusive `privateNotes`, **sem herdar compartilhamentos** (`statblocks.js:95-101`; `statblocks.route.js:161-181`).
- **Compartilhar:** por campanha + lista explícita de campos (1–18, sem repetir) (`statblocks.route.js:35-43`, `:191-208`); upsert por `(statblock_id, campaign_id)` (`statblocks.js:121-132`); a lista da campanha **projeta** só os campos compartilhados, inclusive para o dono; `privateNotes`, `schemaVersion` e chaves internas nunca aparecem (`statblock-schema.js:281-295`; `statblocks.js:141-165`; `docs/catalogo-mesa.md:40`). Remover share retira da campanha sem apagar o NPC (`statblocks.js:134-139`).
- **18 campos compartilháveis:** `name, description, ac, hp, hitDice, speed, abilities, savingThrows, skills, senses, languages, challengeRating, traits, actions, reactions, legendaryActions, spellcasting, tags` (`statblock-schema.js:6-25`).
- Sem evento WS para NPC: jogador vê a projeção ao recarregar a lista (`docs/catalogo-mesa.md:113`).

### 5.6 Notas, sessões e crônica

- **Notas:** `gm_only` (padrão) × `public`; escrita só GM; leitura qualquer membro; filtragem no SQL; `gm_only` para jogador → 404 no detalhe e ausência na lista; `gm_only` nunca gera evento (`notes.js:38-56`; `notes.route.js:85-238`; `docs/catalogo-mesa.md:64-77`). Campos: `title` 1–120, `body` ≤20.000, `sessionId` (precisa ser da mesma campanha ou null → senão 400), `tags` ≤10 de 1–30, `position` 0–9999 (`notes.route.js:22-61`, `:66-73`). Eventos públicos só em transições públicas: `published` (criação pública ou `gm_only→public`), `updated` (`public→public`), `unpublished` (`public→gm_only`), `deleted` (exclusão de pública); payload sem `body` (`notes.route.js:75-80`, `:138-155`, `:187-205`, `:218-236`).
- **Sessões:** `title` 1–120, `date` `YYYY-MM-DD` válida, `summary` ≤20.000; qualquer membro lê, só GM escreve; todo create/update/delete gera evento público `session` (`sessions.route.js:15-41`, `:46-178`). Excluir sessão desvincula notas (`session_id → NULL`) (`003-npcs-notes-sessions.sql:58`; `docs/catalogo-mesa.md:93`).
- **Crônica da sessão:** **não há rota nem módulo de servidor para "crônica"**; o que o servidor oferece à crônica é o histórico paginado de eventos (`after`/`limit` percorre todo o histórico; `tail=1` abre no presente) mais notas vinculadas a `sessionId` e a lista de sessões (`events.js:116-192`; `notes.route.js:26`; `sessions.route.js:46-53`). A composição da crônica (filtro, texto, recorte por sessão) é de cliente e não foi verificada — ver §8.

### 5.7 Export/import JSON da campanha

- **Formato** `mestral-campaign`, versão corrente **2**, importação aceita **1 e 2** (`transfer/format.js:7-12`). Chaves raiz: `format, schemaVersion, exportedAt, campaign, members, characters, notes, sessions, combats, statblocks, events` (`transfer/export.js:253-271`; `docs/exportacao.md:14-114`).
- **Export (GM):** somente leitura, não grava evento nem publica (`docs/exportacao.md:149`); membros por e-mail; personagens com `sheet` e `portrait {mime,size,sha256}|null`; notas inclusive `gm_only` com `sessionIndex`, `tags`, `position`; sessões; combates com `combatants[characterName, conditions[]]`; statblocks compartilhados com `data` completo (inclui `privateNotes`) e `fields`; eventos em ordem com `actorEmail`. **Sussurros ficam fora** (`transfer/export.js:232-243`). Nunca contém `password_hash`, `token_hash`, convites, sessões de auth, `storage_path`, `portrait_upload_id`, nome/binário de upload, `messages`, `rolls`; ids internos fora (`docs/exportacao.md:169-178`).
- **Limites:** corpo 8 MiB + tetos simétricos no export e no import (`members 500`, `characters 500`, `notes 5000`, `sessions 1000`, `combats 2000` com ≤200 combatentes e ≤32 condições, `statblocks 2000`, `events 50000`) (`transfer/format.js:19-34`; `transfer/export.js:50-72`). Export acima → `413 export_too_large`; import acima → `400 invalid_input`/`413 payload_too_large` (`docs/exportacao.md:155-165`).
- **Import (qualquer usuário autenticado):** cria **sempre** campanha nova (nunca mescla), importador vira `gm`; membros existentes por e-mail viram `player`, desconhecidos ignorados (não cria usuários); personagens com dono pelo e-mail ou o importador; retrato religado por fingerprint (`sha256,size,mime`) copiando o arquivo para novo `storage_path`; sessões/notas/combates/statblocks/eventos com ids novos e remapeamento; **uma única transação** (rollback completo em erro); não recria `messages`/`rolls`; não publica no WS (`transfer/import.js:137-481`; `docs/exportacao.md:195-207`).
- **Idempotência por conteúdo:** chave `import-<sha256 do JSON canônico do conteúdo sem o exportedAt de topo + userId>` gravada em `campaigns.request_id`; mesmo conteúdo ignorando o `exportedAt` de topo + mesmo importador → `200 { campaignId, deduped: true }`; editado → `201` retrato novo; outro importador → campanha própria; acerto pela chave legada pré-FIX-RT promove a linha à canônica (`transfer/import.js:15-135`; `transfer.route.js:51-102`). Cota própria de importação (`transfer.route.js:104-114`; `config.js:59-61`).
- Sem migração de schema para transfer (`docs/exportacao.md:8`).

### 5.8 PWA, leitura offline e cache HTTP

- **Instalável:** manifest `name/short_name = Mestral RPG`, `lang pt-BR`, `display standalone`, `theme_color`/`background_color` `#0f1115`, ícones 192/512/maskable; HTTPS obrigatório (localhost é exceção) (`docs/pwa.md:7-33`, `:156`).
- **Service worker** gerado no build (`web/dist/sw.js`), `STATIC_CACHE = mestral-static-<versão>`, `API_CACHE = mestral-api-<hash do escopo>-<versão>` (hash djb2 de `userId|campaignId`), versão = SHA-256 de 12 hex do precache; precache exato (`/`, `/index.html`, `/manifest.webmanifest`, 3 ícones, `/assets/**` exceto `.map`); **nunca** precache `/api*`, `/ws`, `/sw.js`; `install` sem `skipWaiting` automático (nova versão fica em `waiting` até `SKIP_WAITING`); `activate` apaga caches `mestral-*` antigos e faz `clients.claim()` (`docs/pwa.md:35-64`, `:108-117`).
- **Estratégias:** navegação `network-first` com fallback `index.html` (503 `Offline` sem cache); estáticos precached `cache-first`; **leituras da API** `GET /api/campaigns` e `GET /api/campaigns/{id}/…` (exceto `invites`, `export`, `password-reset`, sem `Authorization`, com escopo conhecido) `network-first` com fallback ao cache escopado marcado `x-mestral-cached: 1`; erro de servidor (4xx/5xx) **não** cai no cache; `/ws`, non-GET e cross-origin passam direto; auth/convites/export/catálogo não são cacheados (`docs/pwa.md:60-64`).
- **Offline legível:** shell + estáticos + leitura da campanha atual após ao menos uma visita online, com selo “dados em cache”; nunca serve outro usuário/campanha; troca de escopo/logout apaga cache e outbox (`docs/pwa.md:93-106`, `:145-152`; `docs/adr/0001-…:31-39`).
- **Escrita offline:** outbox só para mensagens, sussurros e rolagens (ver §5.2); **sem** Background Sync nem push notifications (`docs/pwa.md:64`, `:158`).
- **Avisos:** banner de nova versão (“Atualizar”/“Agora não”, reload único), convite de instalação (Android via `beforeinstallprompt`; iOS com instrução “Compartilhar → Adicionar à Tela de Início”; dispensa persistida e nunca insiste), banner de conectividade (“Sem conexão…” / “Conexão restabelecida.” ~4 s) — nunca bloqueiam a mesa (`docs/pwa.md:77-91`).
- **Cache HTTP do servidor:** `/api/*` → `no-store` (prevalece o header da rota, ex.: upload `private, max-age=300`); `/`, `/index.html`, `/sw.js`, `/manifest.webmanifest`, `*.html` → `no-cache` (ETag/Last-Modified, revalida com 304); `/assets/<nome>-<8 hash>.<ext>` → `public, max-age=31536000, immutable`; erros → `no-store` (`server/src/app.js:93-128`, `:182-196`).
- **Fallback da SPA:** GET fora de `/api` cai em `index.html` cacheado com ETag/304; `/api*` ou não-GET → 404 `not_found` (`app.js:247-267`).

### 5.9 Licença e créditos

- Rota pública `GET /api/catalog/license` devolve: `edition: 'SRD 5.2.1 (2024)'`, texto de atribuição literal da Wizards of the Coast, `license: 'CC BY 4.0'`, URLs da licença (resumo e legalcode), `source {repository, commit, generatedAt}`, `snapshot {file, sha256}`, `modifications` (“O texto do SRD 5.2.1 é mantido em inglês; a interface, os rótulos e os resumos de metadados estão em português brasileiro (PT-BR)… nenhum texto do SRD foi traduzido ou alterado.”) (`catalog-license.js:1-28`; `catalog.route.js:97-103`).
- O README registra que a página `/licenca` do cliente (SPA) funciona sem login e que o rodapé tem o link `Licença e créditos` (`README.md:100`), e que há atribuição também em `NOTICE.md` (`README.md:85`). `NOTICE.md` **não foi lido** (fora da lista permitida) — ver §8.

### 5.10 Mensagens, sussurros, presença e histórico (regras de comportamento)

- Mensagem: `body` 1–2000 após trim; evento `message` público; dedupe por `(campanha, ator, type='message', request_id)` em `events` (`events.route.js:8-12`, `:94-124`; `011-events-recipient-request.sql:50-52`).
- Sussurro: corpo 1–2000, destinatário UUID membro da campanha, par GM↔jogador, `direction` gravada no payload; `recipient_user_id` derivado no `appendEvent` (não confia só no payload) (`events.route.js:18-22`, `:165-182`; `events.js:38-49`, `:78`).
- Presença: só `{userId, role}` de membros online; múltiplos sockets do mesmo usuário contam um; o broadcast só acontece na transição online↔offline (`ws.js:206-236`, `:260-270`).
- Histórico: `after`/`limit`/`tail` acima; `limit` max 200; `after` inválido → 400 (`events.route.js:45-68`).

---

## 6 · Telas e fluxos que o sistema precisa ter (derivados do comportamento — sem layout)

Cada linha é uma **capacidade verificada** que exige uma decisão de tela. Não é desenho: é requisito de superfície e de estado.

| Capacidade (fonte) | Superfície que ela exige | Estados que a tela precisa saber mostrar | Evidência |
|---|---|---|---|
| Setup do 1º mestre (só quando 0 usuários) | Entrada que distingue “primeiro acesso” de “login” | `setupRequired: true/false`; `409 setup_closed`; validação `name 2–80`, `password 10–200` | `auth.route.js:16-25,40-54` |
| Login / sessão / logout | Login e estado “sessão ativa” (`me`) | `401 invalid_credentials`; `429` + espera (`Retry-After`); logado como `{email,name}` | `auth.route.js:56-82` |
| Redefinição de senha sem e-mail | (a) tela do GM que gera código de uso único por jogador da mesa; (b) tela pública do jogador com `token` + nova senha | token mostrado **uma vez** com `expiresAt`; `404 reset_invalid`; política 10–200; mensagem de que sessões antigas caem e uma nova sessão abre | `password-reset.route.js:50-103`; `password-reset.js:77-114` |
| Lista de campanhas + criar + arquivar | Lista com papel (`gm`/`player`), status, e ação de criar/arquivar | lista vazia (nenhuma campanha); `role` distingue GM de jogador na lista | `campaigns.route.js:53-142` |
| Campanha (abrigo) | Visão da campanha com membros e papel, convites, export/import | membros `{userId,name,role,joinedAt}`; `status active/archived`; remover membro (GM não remove a si); excluir campanha (cascata) como ação destrutiva | `campaigns.route.js:104-199` |
| Convite por link com prévia e revogar | Tela do GM para gerar/listar/revogar links; página pública de prévia + aceite | link com `token` (só na criação; retry devolve `token:null`), `expiresAt`, `usedAt`, `revokedAt`; prévia `{campaignName, role, expiresAt}`; `invite_invalid`; `email_taken` | `invites.route.js:53-197` |
| Mesa: feed cronológico único | Timeline única de eventos (8 tipos) com retomada | estados: carregando histórico; `after=<lastSeq>`; `tail=1` + `hasMore`; rolagem privada só para GM; sussurro só para o par; cartão de handout sem trecho para não-GM; combate; hp; nota/sessão | `events.route.js:38-79`; `events.js:116-192`; `handout.js:36-43` |
| Mensagem/sussurro/rolagem ao vivo | Composer na Mesa com visibilidade (pública/privada) e destinatário de sussurro | erro `invalid_input`, `429`, offline (guardar na fila com aviso) | `events.route.js:81-257`; `rolls.route.js:69-157`; `docs/pwa.md:100-106` |
| Rolagem com CD opcional e veredito | Controle de rolar com campo CD opcional e exibição do resultado auditável | `invalid_notation`; `dc` fora de 0–100 bloqueia; com CD mostra Passou/Falhou; sem CD neutro; crítico/falha crítica; rolagem `gm` só para GM | `rolls.route.js:12-22,84-86`; `docs/combate.md:71-79` |
| Presença | Indicador de membros online `{userId, role}` por sala | entra/sai; múltiplos sockets = 1 presença | `ws.js:177-204,251-272` |
| Personagens da campanha | Lista de personagens por campanha (dono, retrato) e criar/editar nome/excluir | lista vazia; criar/`409`/`404`; retrato (upload → URL privada) | `characters.route.js:55-153`; `uploads.route.js:21-106` |
| Ficha (leitura) | Ficha com derivados do servidor e botões de rolo | origem `Calculado`/`Manual`; `issues`; PV/CA/iniciativa; condições | `sheets.route.js:45-61`; `sheet-calc-base.js`, `sheet-calc-combat.js`, `sheet-calc-magic.js` |
| Ficha (edição) | Editor restrito a dono/GM, com conflito de versão | `409 conflict` com `currentVersion`; `400` com lista de `issues [{path,message}]`; ficha nova já nasce com PV cheios | `sheets.route.js:63-127`; `sheet-schema.js:366-369` |
| Combate (painel) | Painel do combate ativo: ordem, turno/rodada, condições, ações do GM | sem combate (`combat: null`); `409 combat_active`; vazio (0 combatentes); avançar/recuar; recuo sem efeito; encerrado; jogador sem controles; “vinculado à ficha” com PV/CA/condições derivados | `combat.route.js:151-904`; `combat.js:40-76,147-164` |
| Iniciar combate das fichas | Fluxo GM: título + seleção de fichas (padrão todas) | `409 no_characters`; `404 character_not_found`; mostra auditoria do dado de iniciativa por combatente | `combat.route.js:245-353`; `combat.js:429-467` |
| Rolagem de iniciativa em lote | Ação GM “rolar iniciativas dos vinculados” | `409 no_linked_combatants` | `combat.route.js:359-436` |
| Catálogo SRD | Busca com filtro por tipo e detalhe do registro | 14 tipos com contagem; `q`/`type`/`limit` inválidos → 400; `503 catalog_unavailable`; conteúdo do registro em inglês (descrições) | `catalog.route.js:43-95`; `catalog.js:300-379` |
| Licença e créditos | Página pública (sem login) e acesso a partir das telas | `503 catalog_unavailable` | `catalog.route.js:97-103`; `catalog-license.js:1-28` |
| Biblioteca de NPCs (GM) | Lista/criação/edição/duplicação/cópia do catálogo/compartilhamento por campos | NPC privado por padrão; 403 para não-GM; 404 para NPC de outro GM; 1–18 campos; `privateNotes` nunca exibido na campanha | `statblocks.route.js:74-220`; `statblock-schema.js:6-78` |
| NPC compartilhado na campanha | Leitor da campanha com os campos projetados | lista vazia quando nada compartilhado; campos “só os escolhidos” | `statblocks.js:141-165` |
| Notas | Painel de notas: GM vê todas, jogador só públicas | `gm_only` × `public`; 404 honesto; `sessionId` inválido → 400; transições publicam/ocultam no feed | `notes.route.js:85-238` |
| Sessões | Lista/criação/edição/exclusão com data e resumo | excluir desvincula notas; `title`/`date` obrigatórios | `sessions.route.js:46-178` |
| Handout | Ação GM “publicar nota no feed” | evento público com `title` + `excerpt`; trecho vazio para não-GM em nota `gm_only`; `404` se nota inexistente | `handout.route.js:24-69`; `handout.js` |
| Exportar/importar campanha | Ação GM de exportar (download) e tela de importar arquivo | `413 export_too_large`; `400 invalid_input`; `200 deduped`; `429`; resumo por coleção; campanha nova com importador GM | `transfer.route.js:22-135`; `transfer/import.js:137-481` |
| PWA | Convite de instalação, aviso de nova versão, banner offline/cache, selo de fila | instalado × não instalado; offline; dados em cache; N guardadas aguardando conexão | `docs/pwa.md:77-106` |
| Ajuda no primeiro uso | Entrada que explica o próximo passo em estados vazios | lista de campanhas vazia, mesa sem combate, biblioteca vazia, catálogo sem resultado | derivado dos estados vazios das rotas acima |

Regras de tela que decorrem dos dados (não são layout, são decisões): (a) **não existe tela para trocar a própria senha autenticado** nas 70 rotas (o comentário `password-reset.route.js:59-61` cita “fluxo autenticado”, mas nenhuma rota equivalente foi encontrada — §8); (b) **não existe tela de histórico de combates encerrados** (`combat.js:186-189`); (c) **não existe tela de gestão de papéis** além de remover membro (`campaigns.route.js:181-199`); (d) **não há tema/3D/preferências de dado** (ADR-0015).

---

## 7 · Template de personagem por raça/classe/antecedente (5e 2024)

O pedido do dono (criação por template) é **feature nova**: não há rota nem código de template no original. O que existe é o **material** (catálogo SRD) e o **modelo de ficha** onde o resultado precisa caber.

### 7.1 O que o modelo de ficha aceita (alvo do template)

`identity.classes[{ name, level 1–20, hitDie d6/d8/d10/d12, subclass|null (só nível ≥3) }]`, `identity.species` (texto ≤80), `identity.background { name, originFeat, abilityBonuses (+2/+1 ou +1/+1/+1) }`, `identity.speed 0–120`; `abilities` 1–30; `proficiencies.saves` (6 booleanos) e `skills` (18 ids em `none/proficient/expertise`); `hp` (current/temp/hitDiceUsed/deathSaves); `inventory` (armadura/escudo tipados); `attacks` (`damageDice` `1–10`d`4|6|8|10|12`, `damageAbility`, `mastery` nos 8 ids); `spellcasting` (`ability`, `slotsUsed`, `spells[]`); `features[]`; `resources[]`; `conditions[]` (ids do sistema) (`sheet-schema.js:17-348`).
O **nome do personagem** vive em `characters.name` (≤80), não no JSON da ficha (`characters.route.js:15`, `:94-96`; `docs/fichas.md:7`). Criação = `POST /campaigns/:id/characters` → `PUT /characters/:id/sheet` (`characters.route.js:71-99`; `sheets.route.js:63-127`).
Derivados são **calculados pelo servidor** (não é preciso pré-calcular no template): CA, PV máx., iniciativa, percepção passiva, deslocamento, perícias, salvaguardas, ataques, espaços, preparadas (§5.1). O único cuidado é `hp.current`: a ficha nova nasce com 8 (padrão); para “ficha jogável”, o template deve gravar `hp.current = PV máximo` calculado (o mesmo valor de `derived.hp.max` após o save) (`sheet-schema.js:366-369`; `sheet-calc-combat.js:71-115`).

### 7.2 Material do catálogo para o template (o que dá para puxar)

| Peça | Registros | Campos úteis | Evidência (arquivo + caminho no JSON) |
|---|---|---|---|
| **Classes** | 12 | `name` (EN), `hit_die` (6/8/10/12), `saving_throws` (2 ids `str..cha`), `primary_ability.desc` (ex.: “Strength or Dexterity”), `proficiencies` (armadura/armas), `proficiency_choices` (perícias com `choose`: 1–4), `starting_equipment_options[0].desc` + opções estruturadas (referências a `equipment` por `index`, contagens e `money`), `subclasses[1]` (`index/name`), `class_levels` (**string de URL**, não tabela) | `srd-5.2.1.json` → `categories.classes[0..11]`; `catalog-data.js:17-102`; inspeção: 12 classes, todas com `class_levels` do tipo `str` |
| **Subclasses** | 12 | `name`, `class` (index), `summary`, `description`, `features[{ name, level, description }]` | `categories.subclasses` (ex.: `path-of-the-berserker` com features em níveis 3/6/10/14) |
| **Espécies** | 9 (`dragonborn, dwarf, elf, gnome, goliath, halfling, human, orc, tiefling`) | `name`, `type`, `size` (pode vir **ausente/null** em `human` e `tiefling`), `speed` (30; `goliath` 35), `traits` (referências para `traits`: 3–5 por espécie, **todas resolvíveis** no catálogo), `subspecies` (10/0/3/2/6/0/0/0/3) | `categories.species`; `categories.traits` (68, com `description`) |
| **Subespécies** | 24 | `name`, `species`, `damage_type` (ex.: `draconic-ancestor-red`), `traits` (2 refs) | `categories.subspecies` |
| **Antecedentes** | 4 (`acolyte, criminal, sage, soldier`) | `name`, `ability_scores` (3 ids — encaixa em `+2/+1` ou `+1/+1/+1`), `feat {index, name, note?}`, `proficiencies` (`Skill: X`, `Tool: X`), `proficiency_choices` (só `soldier`), `equipment_options` | `categories.backgrounds`; validação de `abilityBonuses` em `sheet-schema.js:47-71` |
| **Talentos** | 17 | `type`: `origin` 4 (`alert, magic-initiate, savage-attacker, skilled`), `general` 2, `fighting-style` 4, `epic-boon` 7; `description` | `categories.feats`; `backgrounds[].feat` aponta sempre para um `origin` (4 de 4) |
| **Magias** | 339 | `level` (0–9), `school`, `classes[{index,name}]`, `casting_time`, `range`, `components`, `duration`, `concentration`, `damage`, `description`; por classe: Wizard 218, Sorcerer 140, Bard 130, Druid 124, Cleric 109, Warlock 72, Ranger 48, Paladin 38 | `categories.spells` (medido no JSON) |
| **Equipamentos** | 182 | Armas **38** (`damage.damage_dice`, `damage_type`, `properties`, `mastery`, `two_handed_damage`), armaduras **13** (`armor_class {base, dex_bonus, max_bonus}`, `str_minimum`), escudo **1** (`armor_class.base = 2`), demais itens 130 | `categories.equipment` (medido: weapons 38, armor 13, shields 1) |
| **Maestrias / perícias / condições** | 8 / 18 / 15 | ids idênticos aos do ruleset (`MASTERY_IDS`, `SKILLS`, `CONDITION_IDS`) | `srd.js:12-31,35-158`; `categories` (chaves `weapon-masteries`, `skills`, `conditions`) |

### 7.3 Mapa template → ficha (passo a passo derivado)

1. **Classe** (1 das 12) + nível (padrão 1): `identity.classes[0] = { name: <nome EN ou PT — `classKeyFromName` aceita os dois, `srd.js:194-229`>, level: 1, hitDie: 'd'+hit_die, subclass: null }` (subclasse só a partir do nível 3: `sheet-schema.js:42-45`; cada classe tem 1 subclasse no snapshot).
2. **Salvaguardas proficientes**: `proficiencies.saves[<id>] = true` para os 2 `saving_throws` da classe (`sheet-schema.js:108-110`; `srd.js:1`).
3. **Perícias da classe**: `proficiency_choices` da classe dá `choose` (1–4 conforme a classe; ex.: Rogue 4, Bard 3+3, Fighter 2) e a lista de perícias (`Skill: X` → id minúsculo com hífen: `sleight-of-hand`, `animal-handling` etc.); o template deve pedir exatamente `choose` escolhas (`srd.js:12-31`; `sheet-schema.js:112-121`).
4. **Espécie** (+ subespécie quando houver): `identity.species = <name>`, `identity.speed = <speed>`; traços da espécie/subespécie entram como `features[]` (nome + `description` do catálogo `traits`, ≤50 features, ≤2000 chars cada) (`sheet-schema.js:233-239`; `categories.traits`). **Tamanho** e idiomas não têm campo no modelo (`size` não existe na ficha) — vão para `notes`/`features` se desejado.
5. **Antecedente**: `identity.background.name`, `identity.background.originFeat = <feat.name>`; os 3 `ability_scores` do antecedente recebem o bônus escolhido (`+2/+1` ou `+1/+1/+1`, `sheet-schema.js:47-71`); perícias fixas do antecedente (`Skill: X`) marcam `skills[id]='proficient'`; ferramentas não têm campo (vão para `inventory`/`notes`) (`categories.backgrounds`).
6. **Atributos**: base `10` em todos (ou array padrão 15/14/13/12/10/8 se o template oferecer) + bônus de antecedente; limite 1–30 (`sheet-schema.js:32`). O servidor deriva modificadores, proficiência (nível 1 → +2), CA (10 + mod DEX, ou armadura), PV máx (dado cheio + mod CON no nível 1) (`sheet-calc-base.js:7-13`; `sheet-calc-combat.js:57-68,71-115`).
7. **Equipamento inicial**: das `starting_equipment_options` da classe (opções estruturadas com `counted_reference` → `equipment.index`, `money` → `notes`), mapear para `inventory[] { id, name, quantity 1–999, weight, equipped, notes, armor }`. Armadura do catálogo (`armor_class.base`, `dex_bonus`): `armor = { kind:'armor', base, dexCap: dex_bonus ? (max_bonus ?? null) : 0 }` (limites `base 10–21`, `dexCap 0–10|null`, `sheet-schema.js:148-162`; `equipment` inspecionado: `chain-mail` base 16 dex_bonus false; `leather-armor` base 11 dex_bonus true; `shield` base 2 → `{ kind:'shield', bonus: 2 }`, máximo 1 armadura + 1 escudo equipados, `sheet-schema.js:176-186`). Armas: `damage.damage_dice` → `attacks[].damageDice` (regex aceita `1d4`…`10d12`), `mastery` → `mastery` (8 ids), `ability` pelo tipo (`finesse`/ranged → `dex`, senão `str`), `proficient: true` se a classe é proficiente na categoria (`proficiencies`/`equipment_categories`), `damageAbility:'auto'`, overrides `null` (`sheet-schema.js:188-201`; `sheet-calc-combat.js:117-155`).
8. **Conjuração** (só classes com magia: bardo/clerigo/druida/feiticeiro/mago/bruxo/paladino/patrulheiro; `CLASS_CASTING`, `srd.js:177-190`): `spellcasting.ability` **não vem do catálogo de classes** (não há campo `spellcasting` no registro da classe — §7.4), então o template precisa de um mapa fixo (ex.: Mago Inteligência, Clérigo Sabedoria, Bardo Carisma). Magias: filtrar `spells` por `classes[].index` = a classe (218/140/130/124/109/72/48/38) e por `level` 0–1 (nível 1); `spells[] { id, name, level, prepared, notes }` — truques (nível 0) com `prepared:false` (schema rejeita truque preparado: `sheet-schema.js:220-223`); espaços máximos são derivados pelo servidor (tabela por classe: nível 1 → 2 espaços de 1º para conjurador completo; 2 para meio-conjurador; 1 para Bruxo) (`spell-slots.js:5-72`; `sheet-calc-magic.js:8-34`); limite de preparadas é derivado para Clérigo/Druida/Mago (`sheet-calc-magic.js:36-51`).
9. **PV atuais**: após salvar, ler `derived.hp.max` e gravar `hp.current = max` num segundo `PUT` (ou calcular no cliente pela mesma fórmula). `hitDiceUsed` zerado, `deathSaves 0/0` (`sheet-schema.js:404-409`).
10. **Editável depois**: tudo o que o template gravou é um `sheet` comum — o editor existente (dono/GM) continua valendo (`sheets.route.js:63-127`; `docs/fichas.md:46`).
11. **Ficha “jogável” em poucos passos**: mínimo de decisões = **classe → espécie (→ subespécie se existir) → antecedente → escolher perícias da classe → nome**. Atributos e equipamento podem ser derivados com padrão sensato (10 + bônus de antecedente; primeiro conjunto de equipamento da classe). Nenhuma rota nova é necessária: o template é um **produtor de documento `sheet`** enviado às rotas existentes (`POST characters` + `PUT sheet`).

### 7.4 Lacunas do catálogo que o template precisa cobrir com mapa local (não inventar)

| Lacuna | O que falta | Efeito no template | Evidência |
|---|---|---|---|
| Progressão de classe | `classes[].class_levels` é uma **URL em string** (`/api/2024/classes/<x>/levels`), não a tabela 2024 por nível; não há características de classe base, incrementos de atributo (nível 4/8/12/16/19), Ataque Extra etc. no snapshot | O template cobre **nível 1** com folga (dado de vida, salvaguardas, perícias, equipamento inicial). Acima do nível 1 só dá para usar o que a subclasse traz (`subclasses[].features[{name,level,description}]`), que começa no nível 3 | `srd-5.2.1.json` `classes[].class_levels` (12/12 `str`); `categories.subclasses[].features` |
| Habilidade de conjuração da classe | Não há campo que diga “Mago usa Inteligência” no registro da classe (só `primary_ability.desc`, que em classes como Paladino é “Strength and Charisma”) | Mapa fixo local (8 classes conjuradoras) ou decisão na tela da classe | `categories.classes[].primary_ability`; `srd.js:177-190` |
| Tamanho/idiomas de espécie | `size` ausente em `human` e `tiefling`; a ficha não tem campo de tamanho/idiomas | Fallback “Medium” em tela; idiomas/tamanho vão para `notes`/`features` | `categories.species` (inspeção) |
| Nome EN vs PT-BR | Catálogo em inglês (nomes e descrições); a interface é PT-BR; `classKeyFromName` mapeia EN↔PT só para classes | O template pode mostrar o nome em inglês ou precisar de rótulo PT-BR local (espécies/antecedentes/perícias têm rótulo PT-BR só para as 18 perícias e 15 condições do ruleset) | `docs/catalogo-mesa.md:114`; `catalog-license.js:8-9`; `srd.js:12-31` |
| Equipamento: descrição por opção | `starting_equipment_options[0]` traz `desc` (texto) **e** opções estruturadas (`multiple`/`counted_reference`/`money`) — as estruturadas cobrem escolha; descrições soltas de variantes (ex.: arma versátil `two_handed_damage`) não são modeladas na ficha | Usar `desc` como rótulo e as referências para montar `inventory`/`attacks` | `categories.classes[].starting_equipment_options` (inspeção de `fighter`) |
| Proficiência em arma/armadura | Existe só como lista `proficiencies` (“All armor”, “Simple Weapons”, “Martial Weapons”) sem código de categoria | O template decide `attack.proficient` por categoria do item (`equipment_categories`) | `categories.classes[].proficiencies` |

Nenhum endpoint de template, de “wizard” ou de criação assistida existe no servidor hoje (as 70 rotas estão em §2; a criação de personagem é `POST /campaigns/:id/characters` + `PUT /characters/:id/sheet`).

---

## 8 · Não verificável (motive-se)

1. **Toda a camada de interface do app atual** (`web/` — views, componentes, CSS, hooks, testes): leitura **proibida** pelo card. Por isso não afirmo nada sobre telas, rótulos, atalhos, layout, foco, responsividade, `DiceSvg`, `roll-audit.js`, filtro da timeline (`TimelineFilter`), auto-scroll, `combatSubtitle`, selo “Sua vez”, `sheet-ops.js`, `offline-queue.js`, `offline-scope.js`, `pwa-register.js`. Onde essas coisas aparecem em `docs/*.md` (permitidas), eu as citei **como documentação**, não como código verificado — ex.: `docs/combate.md:66-69`, `docs/pwa.md:77-106`.
2. **Crônica da sessão (AR-5)** e “kit sessão-zero”: o único documento que os descreve é `docs/kit-sessao-zero-cronica-ar5.md`, **fora da lista permitida**; não há rota/arquivo de servidor com o nome. Só verifiquei o que a sustenta: histórico paginado/tail (`events.js:116-192`), `notes.sessionId` (`003-npcs-notes-sessions.sql:58`) e sessões (`sessions.route.js:46-53`). A computed crônica (filtros, recorte por data/sessão, exportação) é **não verificável**.
3. **“Reusar lineup anterior”** (`docs/combate.md:69`, UX #10): reconstrução no cliente a partir de eventos de combate; nenhuma rota/regra no servidor. Não verificável.
4. **Veredito por CA** (“Acerto · CA N”/“Errou · CA N”) e crítico/falha crítica: são do cliente (`docs/combate.md:66`, `:78`); o servidor só guarda `dc` inteiro 0–100 (não há campo de CA/alvo no evento de rolagem). O server-side tem apenas o total.
5. **Troca de senha autenticada** (sem token): `password-reset.route.js:59-61` cita “sessão atual do GM troca senha por fluxo autenticado”, mas **nenhuma rota disso existe** entre as 70 (`server/src/routes/*.route.js`). Não confirmado.
6. **`NOTICE.md`**, `docs/pwa.md` referenciado como fontes de créditos adicionais: `NOTICE.md` está **fora da lista permitida** e não foi lido; créditos foram verificados só via `GET /api/catalog/license` (`catalog-license.js`) e `README.md:85,100`.
7. **Arquivos de servidor não lidos:** `server/src/logger.js`, `server/src/metrics.js`, `server/src/validation.js` (comportamento inferido apenas por chamadas/comentários em `app.js`, `health.route.js`); `server/src/transfer/schema.js` lido só até a linha 80 de 267 (regras de validação v1/v2 além de `campaign`/`member`/`character`/`note` não verificadas linha a linha; o resumo em `docs/exportacao.md:186-193` foi usado como documentação).
8. **`README.md`** foi lido com corte por tamanho no final (após ~linha 170); tudo que cito dele está nas linhas visíveis.
9. **Docs fora da lista** que são citados por outros docs e não li: `docs/arquitetura.md`, `docs/observabilidade.md`, `docs/operacao.md`, `docs/seguranca-limites-mel24.md`, `docs/sussurro-ar8.md`, `docs/handout-ar9.md`, `docs/combat-*.md`, `docs/auth-mel25.md`, `docs/busca-catalogo-mel23.md`, `docs/higiene-dados-mel21.md`, `docs/fase5-aceite.md`, `docs/adr/0003,0004,0006,0007,0008,0010,0012`, `docs/adr/pendencias-do-dono.md`. Fatos desses temas foram verificados **pelo código** quando possível; o que só existe neles não entra.
10. **Números do prompt** (39 arquivos em `server/src`; 14 tipos; 1.326 registros) foram reconferidos por mim: `server/src` tem **64** `.js` (39 top-level + 17 rotas + 4 rulesets + 4 transfer — o prompt contava só o top-level ou outra fatia); 14 tipos e 1.326 registros **conferem** (§0).
11. **Comportamento de cliente offline** (outbox, cache, banners): verificado em `docs/pwa.md` e ADR-0001 (documentos permitidos), não no código do SW (`web/` proibido). O que o **servidor** garante (dedupe por `requestId`, `409 conflict`, `Cache-Control`) está verificado em código.

---

## 9 · Fontes lidas (caminhos absolutos)

Base: `C:\Users\jonna\Documents\mestral-rpg-app\`

**Servidor (lidos integralmente — 60):**
- `server\src\`: `access.js`, `app.js`, `auth.js`, `campaign-transfer.js`, `catalog-aliases.js`, `catalog-license.js`, `catalog-snapshot.js`, `catalog.js`, `combat.js`, `concurrency.js`, `config.js`, `db.js`, `dice.js`, `events.js`, `handout.js`, `housekeeping.js`, `notes.js`, `password-reset.js`, `passwords.js`, `ratelimit.js`, `request-id.js`, `server.js`, `sessions.js`, `sheet-calc.js`, `sheet-calc-base.js`, `sheet-calc-combat.js`, `sheet-calc-magic.js`, `sheet-schema.js`, `sheets.js`, `spell-slots.js`, `srd2024.js`, `statblock-schema.js`, `statblocks.js`, `uploads.js`, `write-limit.js`, `ws.js`
- `server\src\routes\`: `auth.route.js`, `campaigns.route.js`, `catalog.route.js`, `characters.route.js`, `combat.route.js`, `events.route.js`, `handout.route.js`, `health.route.js`, `invites.route.js`, `notes.route.js`, `password-reset.route.js`, `rolls.route.js`, `sessions.route.js`, `sheets.route.js`, `statblocks.route.js`, `transfer.route.js`, `uploads.route.js`
- `server\src\rulesets\`: `index.js`, `dnd5e-2024.js`, `dnd5e-2024\srd.js`, `dnd5e-2024\catalog-data.js`
- `server\src\transfer\`: `format.js`, `export.js`, `import.js`

**Parcial:** `server\src\transfer\schema.js` (linhas 1–80 de 267).

**Não lidos (em `server/src`):** `logger.js`, `metrics.js`, `validation.js`.

**Migrações (12):** `server\migrations\001-init.sql` … `012-password-resets.sql` (todos).

**Catálogo (2):** `server\catalog\manifest.json` (lido), `server\catalog\srd-5.2.1.json` (inspecionado por script Python: contagens, chaves e amostras de todos os 14 tipos).

**Documentos (14):** `README.md` (corte por tamanho no final); `docs\fichas.md`; `docs\combate.md`; `docs\catalogo-mesa.md`; `docs\pwa.md`; `docs\exportacao.md`; `docs\adr\README.md`; `docs\adr\0001-pwa-offline-first-limitado.md`; `docs\adr\0002-identidade-conta-unica-e-reset-delegado.md`; `docs\adr\0005-visibilidade-e-privacidade-de-conteudo.md`; `docs\adr\0009-tempo-real-e-observabilidade.md`; `docs\adr\0011-handout-gm-only-sem-trecho-para-nao-gm.md`; `docs\adr\0013-sussurro-em-repouso-ttl-sem-cifra.md`; `docs\adr\0014-arq-08-sem-multissistema-seam-mantido.md`; `docs\adr\0015-remocao-do-dado-3d.md`.

**Proibidos e não abertos:** `web\**`, `docs\plano\**`, `docs\investigacao\**`, `.hermes\**`, `melhorias\**`, `artifacts\**`, `C:\Users\jonna\Documents\mestral-rpg-app-design\**`, `C:\Users\jonna\Documents\arcane-dice-relatorio-ux-mesa-rpg-online.md`.

---

### SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\` — 64 arquivos `.js`; regras de domínio (ficha, rolagem, combate, catálogo, NPC, notas, sessões, export/import), 17 arquivos de rota (70 rotas), `ws.js` (hub em tempo real).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\migrations\` — 12 migrações SQL; schema final e regras de integridade (18 tabelas + `schema_migrations`).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\catalog\` — `manifest.json` e `srd-5.2.1.json`; 14 tipos, 1.326 registros, hashes de origem (SRD 5.2.1, CC BY 4.0).
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\` — `fichas.md`, `combate.md`, `catalogo-mesa.md`, `pwa.md`, `exportacao.md` (regras de produto documentadas; comportamento de cliente descrito em prosa).
- `C:\Users\jonna\Documents\mestral-rpg-app\docs\adr\` — índice + 0001, 0002, 0005, 0009, 0011, 0013, 0014, 0015 (decisões do dono que emendam comportamento: handout redigido, sussurro sem cifra, sem multi-sistema, remoção do 3D).
- `C:\Users\jonna\Documents\mestral-rpg-app\README.md` — visão por fases e decisões correntes (usado como índice, não como fonte primária).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — este inventário (entrada da Fase A; próximo card: A2 — personas, princípios e jornadas).
