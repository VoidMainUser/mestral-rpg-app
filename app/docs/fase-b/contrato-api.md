# Contrato de API — Fase B (Mestral RPG)

- **Card:** B1 · **Data:** 2026-12-29 · **Base:** `arquitetura.md` + `modelo-dados.md` + protótipo aprovado (`ux\07-prototipo`, 36 rotas + 404) + inventário verificado (`ux\00`).
- **Contagem:** **75 rotas HTTP** na abertura + `+1` (ADR-0012, `/join` → 76) + **`+12`** do **auth v2 (card U4, §10)** + **`+5`** do **Web Push (card PU4, §11)** + **`+3`** das **Sessões ativas (card SES4, §12)** = **96 rotas HTTP** hoje em contrato (1 asset estático novo `/og/mestral-rpg-1200x630.png`); **auth v2 detalhado em `auth-v2\contrato-auth.md`** (fonte normativa das rotas de auth/convite/membros/landing). Mais **1 endpoint WS** (`/ws`, frames inalterados; 1 novo **tipo de evento** `death_save`).
- **Convenção de evidência:** `arquivo:linha` = relativo a `C:\Users\jonna\Documents\mestral-rpg-app\` (original, somente leitura; `[V]` = lido). `[D]` = decisão desta arquitetura. `ux\…` = pacote Fase A (destino).
- **Sem campo `mode` de vantagem/desvantagem** (ADR-0014): V/D viajam na expressão (`2d20kh1`/`2d20kl1`). **Tema claro não vai ao servidor** (ADR-0009): é do dispositivo.
- **Status de cada rota herdada:** `reuso` (idêntica) ou `estendida` (mesma rota, resposta/validação ampliada de forma compatível).

---

## 1 · Convenções gerais

| Item | Contrato | Evidência |
|---|---|---|
| Base | Mesma origem do app; prefixo `/api`. Sem CORS: nenhum header `Access-Control-Allow-*` é emitido; `Origin` divergente em escrita → `403 forbidden`. | `[V]` `auth.js:11-23`, `app.js:269-299`; `[D]` hook global (§7) |
| Formato | JSON UTF-8; corpo de escrita `application/json` (exceto `POST …/portrait`, multipart). Validação **estrita** com Zod 4: `.strict()` — chave extra → `400 invalid_input` (rolls: chave extra → 400, `rolls.route.js:28-39`). | `[V]` `rolls.route.js:28-39`, `ux\00:105` |
| Sessão | Cookie `mestral_sid` (HttpOnly, SameSite=Lax, Secure em produção, `Path=/`, Max-Age 30 d). Sem sessão → `401 { "error": "unauthorized" }`. | `[V]` `auth.js:137-173` |
| Autorização | `membro` (`requireMember`) · `GM` (`requireGm`) · `dono ou GM` (`canManageCharacter`) · `GM da campanha + dono do NPC`. Não-membro em rota de campanha → `404 { "error": "campaign_not_found" }` (não revela existência); papel insuficiente → `403 { "error": "forbidden" }`. | `[V]` `access.js:27-73` |
| Papéis | `gm` \| `player` (fixos). Convite é sempre `player`. | `[V]` `access.js:27`, `001-init.sql:43` |
| Erros | `{ "error": "<codigo_snake_case>", "message"?: "...", ... }`. Catálogo em §6. `400 invalid_input` pode trazer `issues: [{ path, message }]` (mensagens em PT-BR na ficha: `sheets.route.js:71-79`; `sheet-schema.js:440-493`). `429` traz `Retry-After` (segundos). | `[V]` `[D]` |
| Idempotência | `requestId` no corpo ou header `x-request-id` (`[A-Za-z0-9._-]{1,64}`); escopo `(dono, escopo, request_id)`; retry devolve `200` com o registro existente (sem novo evento). Rotas idempotentes: criações de campanha, convite, personagem, nota, sessão, NPC (incl. `from-catalog`/`duplicate`), combate, combatente, mensagem, sussurro, handout, condição, avanço de turno, encerramento + **novas**: `hp`, `death-save`, `death-state`, `skip-turn` (índices parciais — `010-request-idempotency.sql`, `011-events-recipient-request.sql`, `013-death-save-events.sql`). | `[V]` `request-id.js:58-87`; `ux\00:396` |
| Conflito | `ETag: "<updatedAt>"` + `Last-Modified`; `If-Match`/`If-None-Match`/`expectedUpdatedAt`; divergência → `409 { "error": "conflict", "message", "currentVersion", "current" }`; `If-None-Match` igual → `304`. Sem pré-condição: LWW (legado). | `[V]` `concurrency.js:27-116` |
| Cache HTTP | `/api/*` → `Cache-Control: no-store` (prevalece o header da rota: upload `private, max-age=300`); estáticos: `/assets/<hash>` `immutable`; `index.html`, `/sw.js`, `/manifest.webmanifest` `no-cache`; erros `no-store`. | `[V]` `app.js:93-128`, `ux\00:459` |
| Limites de corpo | 16 KiB padrão; 64 KiB nas rotas indicadas; 8 MiB no import; 2 MiB no retrato; excesso → `413 payload_too_large`. | `[V]` `config.js:5-6`; `ux\00:105` |
| Rate limit | Login 5/min (`ip:email`); escritas 600/min por IP, 300/min por usuário, 120/min sensível; import 20/usuário + 40/IP a cada 10 min; troca de senha autenticada na família sensível (120/min por usuário); `/api/health` e `/api/metrics` 120/min por IP (sondas); `DELETE /api/auth/sessions/:id` e `POST /api/auth/sessions/revoke-others` só no balde geral de escrita (§12) → `429 too_many_requests` + `Retry-After`. | `[V]` `config.js:55-61`; `write-limit.js:43-99`; `[BF]` S-01/S-05 |
| Corpo de escrita em rota pública | Exige `Origin` compatível com `Host` → senão `403 forbidden`. | `[V]` `auth.js:11-23`; `[D]` hook global §7 |
| Datas | ISO-8601 UTC (`toISOString()`) em timestamps; `date` de sessão `YYYY-MM-DD`. | `[V]` `[D]` |
| Convite/links | Token em claro só na resposta de criação; banco guarda `sha256`; retry devolve `token: null`. | `[V]` `invites.route.js:53-99` |

---

## 2 · Rotas herdadas (69 herdadas + 1 `change-password` da Fase B = 70; §2.17 e §10 atualizam) — reuso do original

Legenda da coluna **Muda?**: `reuso` = contrato idêntico; `estendida` = mudança aditiva documentada em §4.

### 2.1 Acesso (5) — `server\src\routes\auth.route.js` · **reformada pelo auth v2 (U4, §10)**

> **Nota do card U4 (30/12/2026):** esta tabela descreve o estado da abertura da Fase B. O **auth v2** (`auth-v2\contrato-auth.md`) ajusta/amplia: `GET /api/auth/status` ganha `providers`; `POST /api/auth/setup` fica **deprecado**; `POST /api/auth/login` ganha `403 email_not_verified`; `GET /api/auth/me` ganha `hasPassword`/`hasGoogle`; `POST /api/auth/change-password` ganha `409 password_not_set`; e entram 9 rotas novas de auth/conta (`/register`, `/register/resend`, `/verify-email`, `/forgot-password`, `/reset-password`, `/google`, `/set-password`, `/account/impact`, `/account/delete` — ver §10 e `contrato-auth.md` §3).

| Método | Caminho | Auth | Pedido (Zod) | Resposta | Erros | Origem | Muda? |
|---|---|---|---|---|---|---|---|
| GET | `/api/auth/status` | pública | — | `{ setupRequired: boolean }` | — | `auth.route.js:40-43` | reuso |
| POST | `/api/auth/setup` | pública + Origin | `z.strictObject({ email: z.email(), name: z.string().trim().min(2).max(80), password: z.string().min(10).max(200) })` | `201 { user }` + cookie | `409 setup_closed`, `400 invalid_input`, `403 forbidden` | `auth.route.js:45-54` | reuso (estrito BF) |
| POST | `/api/auth/login` | pública + Origin; 5/min | `z.strictObject({ email: z.email(), password: z.string().min(1).max(200) })` | `200 { user }` + cookie | `401 invalid_credentials`, `429` | `auth.route.js:56-71` | reuso (estrito BF) |
| POST | `/api/auth/logout` | pública | — | `204` (revoga sessão, limpa cookie) | — | `auth.route.js:73-78` | reuso |
| GET | `/api/auth/me` | auth | — | `{ user: { id, email, name } }` | `401` | `auth.route.js:80-82` | reuso |
| POST | `/api/auth/change-password` | auth + Origin; 120/min (família sensível) | `z.strictObject({ currentPassword: 1–200, newPassword: 10–200 })` | `200 { user }` + cookie novo (revoga TODAS as sessões antigas do usuário) | `400 invalid_input`, `401 invalid_credentials` (senha atual errada), `403 forbidden`, `429` | `password-change.route.js`; `auth.js:changePassword` | **BF/S-01** (substitui o reset delegado) |

`user` = `{ id, email, name }` (`auth.js:107-127`; no auth v2 = `{id,email,name,hasPassword,hasGoogle}` — `auth.js:119-141`).

> **Nota (31/12/2026):** `POST /api/auth/change-password` está listada aqui (§2.1, por histórico) **e** em §2.17, onde está o contrato vigente — é **uma única rota** (`password-change.route.js`). O auth v2 detalhado está em `auth-v2\contrato-auth.md` e na referência de código `docs\api\referencia.md` §10 (88 rotas).

### 2.2 Campanhas (6) — `campaigns.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| POST | `/api/campaigns` | auth | `{ name: z.string().trim().min(1).max(120), requestId? }` | `201 { campaign }`; retry `200` | `400`, `429` | `campaigns.route.js:53-80` |
| GET | `/api/campaigns` | auth | — | `{ campaigns: [{ id, name, system, status, role, createdAt }] }` (`created_at DESC`) | `401` | `:82-102` |
| GET | `/api/campaigns/:campaignId` | membro | — | `{ campaign: { id, name, system, status, createdAt, updatedAt }, members: [{ userId, name, role, joinedAt }] }` | `404 campaign_not_found` | `:104-121` |
| PATCH | `/api/campaigns/:campaignId` | GM | `{ name?, status?: 'active'\|'archived' }` | `{ campaign }` | `400`, `403` | `:123-142` |
| DELETE | `/api/campaigns/:campaignId` | GM | — | `204` (cascata; apaga arquivos de retrato após commit) | `403` | `:144-172` |
| DELETE | `/api/campaigns/:campaignId/members/:userId` | GM | — | `204` (não remove a si mesmo → `400`; personagens ficam) | `400`, `404` | `:174-199` |

### 2.3 Convites (5) — `invites.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/invites` | GM | `{ expiresInHours?: int 1–168 (padrão 72), requestId? }` | `201 { invite: { id, token, role:'player', expiresAt, createdAt } }`; retry `200` com `token: null` | `400`, `403`, `429` | `invites.route.js:53-99` |
| GET | `/api/campaigns/:campaignId/invites` | GM | — | `{ invites: [{ id, role, expiresAt, usedAt, revokedAt, createdAt }] }` | `403` | `:101-116` |
| DELETE | `/api/campaigns/:campaignId/invites/:inviteId` | GM | — | `204` (marca `revoked_at`; idempotente) | `403` | `:118-135` |
| GET | `/api/invites/:token` | pública | — | `{ campaignName, role, expiresAt }` | `404 invite_invalid` | `:137-145` |
| POST | `/api/invites/:token/accept` | pública + Origin | `{ email: z.email(), name: 2–80, password: 10–200 }` | `201 { user, campaignId }` + cookie | `409 email_taken`, `404 invite_invalid` (desfaz o usuário criado), `400` | `:147-197` |

**Novo na Fase B:** `POST /api/invites/:token/join` (§3.1) para conta existente. A prévia pública continua `{ campaignName, role, expiresAt }` (`:137-145`); o cliente descobre a sessão por `GET /api/auth/me` e a participação por `GET /api/campaigns`. O botão «Entrar nesta mesa» chama `/join` e trata `404 invite_invalid` / `200`.

### 2.4 Catálogo SRD (4) — `catalog.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| GET | `/api/catalog/search?q=&type=&limit=` | auth | `q` ≤100; `type` opcional (um dos 14); `limit` int 1–50 (padrão 20) | `{ results: [{ type, typeLabel, index, name, nomePt, summary }], total, query, type }` — `name` = nome canônico EN; `nomePt` = `string \| null` (overlay pt-BR, **aditivo**, PT-1); a busca casa EN **e** PT (nome PT, descrição/campos PT do overlay; acerto de nome EN sempre vence) | `400 invalid_input`, `503 catalog_unavailable` | `catalog.route.js:43-65` |
| GET | `/api/catalog/types` | auth | — | `{ types: [{ type, label, count }] }` (14) | `503` | `:67-73` |
| GET | `/api/catalog/entries/:type/:index` | auth | — | `{ entry: { type, typeLabel, index, name, summary, i18n, record } }` — `name`/`record` = snapshot SRD em EN (inalterados); `i18n` = `null` ou `{ locale: 'pt-BR', nomePt?, descricaoPt?, campos? }` (**aditivo**, PT-1; `campos` = `{ <caminho de prosa>: string }`, ex.: `higher_level`, `actions[0].desc`) | `404 not_found`, `503` | `:75-101` |
| GET | `/api/catalog/license` | pública | — | `{ edition, attribution, license:'CC BY 4.0', licenseUrl, licenseLegalUrl, source, snapshot, modifications }` | `503` | `:103-109`; `catalog-license.js:1-28` |

**Overlay `pt-BR` do catálogo (PT-1, aditivo — nenhum contrato anterior muda):** o snapshot `server/catalog/srd-5.2.1.json` continua intocado (hash conferido no boot); o texto PT-BR vive em `server/catalog/pt-BR/catalog.pt-BR.json` (+ `manifest.pt-BR.json`, `glossario.json`, `nomes-canonicos-EN.json`) e é carregado por `server/src/catalog-i18n.js`. Overlay ausente/vazio/inválido → catálogo sobe **só em EN** (degrada, loga `warn`, **nunca** `503`). O overlay só aceita texto (`nomePt`, `descricaoPt`, `campos`); chave mecânica, id inexistente, HTML ou hash divergente fazem o overlay inteiro ser ignorado. `GET /api/catalog/entries` devolve `entry.i18n = null` quando o item ainda não tem tradução; `entry.record` continua exatamente o registro do snapshot (sem o bloco `i18n`).

### 2.5 Personagens (4) — `characters.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/characters` | membro | — | `{ characters: [{ id, campaignId, ownerUserId, ownerName, name, portraitUploadId, createdAt, updatedAt }] }` | `404 campaign_not_found` | `characters.route.js:55-69` |
| POST | `/api/campaigns/:campaignId/characters` | membro | `{ name: 1–80, requestId? }` | `201 { character }`; retry `200` | `400` | `:71-99` |
| PATCH | `/api/characters/:characterId` | dono ou GM | `{ name: 1–80, expectedUpdatedAt?, requestId? }` | `{ character }` + `ETag` | `409 conflict`, `404 not_found` | `:101-133` |
| DELETE | `/api/characters/:characterId` | dono ou GM | — | `204` (apaga uploads do personagem) | `404` | `:135-153` |

### 2.6 Ficha (2) — `sheets.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem | Muda? |
|---|---|---|---|---|---|---|---|
| GET | `/api/characters/:characterId/sheet` | membro | `If-None-Match?` | `{ character, sheet, derived }` + `ETag`/`Last-Modified`; `304` | `404 not_found` | `sheets.route.js:45-61` | reuso |
| PUT | `/api/characters/:characterId/sheet` (64 KiB) | dono ou GM | `z.object({ sheet: SheetSchema, expectedUpdatedAt?, requestId? }).strict()` | `{ character, sheet, derived }` + `ETag`; se `hp.current` mudou grava evento `hp` público | `400 invalid_input` + `issues[]`, `409 conflict`, `413` | `sheets.route.js:63-127` | **estendida**: evento `hp` ganha `deathSaves` e `cause` (§4.1); **regra da Fase B:** o cliente deve usar `/hp` para dano/cura ao vivo; `PUT /sheet` continua aceito (compat) e recalcula/emite `hp` quando `hp.current` muda |

Schema da ficha: `sheet-schema.js:329-348` (`schemaVersion:1`); derivados `deriveSheet` = `computeBase`+`computeCombat`+`computeMagic` (`sheet-calc.js:5-12`); `deathState` em `derived.hp.deathState` (`sheet-calc-combat.js:71-115`, em especial `:102-106`).

### 2.7 Retrato (2) — `uploads.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/characters/:characterId/portrait` | dono ou GM (membro) | multipart, campo `image`; PNG/JPEG/WebP por magic bytes; ≤ 2 MiB | `201 { portraitUploadId, url: '/api/uploads/<id>' }` (substitui o anterior e apaga o arquivo antigo) | `400 invalid_input` (tipo/arquivo), `413 payload_too_large`, `403 forbidden`, `404 not_found` | `uploads.route.js:21-81`; `uploads.js:92-178` |
| GET | `/api/uploads/:uploadId` | membro da campanha | — | stream da imagem; `Content-Type` do upload; `Cache-Control: private, max-age=300`; `X-Content-Type-Options: nosniff` | `404 not_found` (não-membro incluído) | `uploads.route.js:83-106` |

**Novo:** `DELETE /api/campaigns/:campaignId/characters/:characterId/portrait` (§3.6) — «Remover retrato» (A11/R-03). O upload original **não tem** rota de remoção (só o `DELETE` do personagem apaga os arquivos) — `characters.route.js:144-153`.

### 2.8 Rolagem (1) — `rolls.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/rolls` | membro (`visibility:'gm'` só GM → `403`) | `z.object({ expression: z.string().min(1).max(200), dc: z.number().int().min(0).max(100).nullable().optional(), label?: string (strip de C0/DEL/U+0085/U+2028-2029/zero-width/bidi + trim, ≤60; vazio → `null`).nullish(), visibility: z.enum(['public','gm']).optional(), requestId? }).strict()` | `201 { roll, event }`; retry `200 { roll, event }` | `400 invalid_notation`, `400 invalid_input`, `403 forbidden`, `429` | `rolls.route.js:28-39`, `:90-187` |

- **Sem campo `mode`/`advantage`/`disadvantage`** (`rolls.route.js:28-39`; `ux\00:176`). **Vantagem = `2d20kh1`; desvantagem = `2d20kl1`; cancelamento V+D = `1d20`** (ADR-0014 / ADR-0008). O resultado traz `groups[].dice[{ sides, value, kept }]` (`dice.js:132-168`) → o cliente rotula «descartado» e o selo Vantagem/Desvantagem.
- `dc` não tem coluna: mora no `payload_json` do evento `roll` (`rolls.route.js:138-139`; `ux\00:393`). **Veredito é do cliente** (`total × dc`); o servidor não decide acerto/erro.
- **`label` (RL1 — aditivo, migração `015-roll-label.sql`):** rótulo **opcional** da rolagem (ex.: `«Furtividade»`), **cosmético** — não participa do resultado/ADR-0014 (dois d20 e `kept` iguais). Regras (`rolls.route.js:9-21`, `:36`): string; remove controles invisíveis — C0 `\u0000-\u001f`, DEL `\u007f`, U+0085, U+2028/U+2029, zero-width `\u200b-\u200f` e bidi (`\u202a-\u202e`, `\u2066-\u2069`); `trim`; vazio → `null`; após sanitizar > 60 chars → `400 invalid_input`; não-string → `400 invalid_input`. **Nunca obrigatório:** ausente, `null` ou vazio = rolagem de hoje (sem a chave `label` em DTO/payload). Coluna `rolls.label TEXT NULL` (migração 015, aditiva; rolagens antigas ficam `NULL` e seguem lendo sem a chave). Persistido em `rolls.label` e no `payload_json` do evento `roll`; o retry idempotente devolve o `label` persistido.
- `visibility:'gm'` → evento visível só ao GM (HTTP e WS).
- **Evento `roll`** payload: `{ rollId, expression, result, visibility, dc?, label? }` (`rolls.route.js:138-142`). `label` presente **só quando fornecida** (mesma convenção do `dc`).
- **DTO `roll`** (resposta HTTP): `{ id, campaignId, userId, expression, result, dc?, label?, visibility, eventId, createdAt }` (`rolls.route.js:50-78`, `:171-185`) — `dc`/`label` omitidos quando ausentes.

### 2.9 Mesa: feed, mensagens, sussurros (3) — `events.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/events?after=&limit=&tail=` | membro | `after` int ≥0; `limit` 1–200 (padrão 100); `tail=1` (não combina com `after`) | histórico `{ events, lastSeq }`; cauda `{ events, lastSeq, hasMore }` (ordem cronológica; já filtrado por papel/sussurro) | `400 invalid_input` | `events.route.js:38-79`; `events.js:116-192` |
| POST | `/api/campaigns/:campaignId/messages` | membro | `{ body: z.string().trim().min(1).max(2000), requestId? }` | `201 { message, event }`; retry `200` | `400`, `429` | `events.route.js:81-158` |
| POST | `/api/campaigns/:campaignId/whispers` | membro (par GM↔jogador) | `{ body: 1–2000 (trim), recipientUserId: uuid/membro, requestId? }` | `201 { message, event }`; retry `200` | `400 invalid_input` (auto-sussurro/alvo não-membro), `403 forbidden` (jogador↔jogador, GM↔GM), `429` | `events.route.js:160-257` |

**Evento DTO** (HTTP e WS): `{ id, campaignId, type, visibility, actor: { id, name }, payload, createdAt }` (`events.js:11-21`). `events` é a fonte única do histórico (mensagens/sussurros só no `payload_json`).

### 2.10 Handout (1) — `handout.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/handouts` | GM | `{ noteId: uuid, requestId? }` | `201 { event, noteId }` (evento `handout` com snapshot: `{ noteId, title, excerpt, noteVisibility }`; `excerpt:''` entregue a não-GM quando a nota é `gm_only`; trecho ≤280 chars); retry `200` | `404 not_found` | `handout.route.js:24-69`; `handout.js:12-43` |

### 2.11 Notas (5) — `notes.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/notes` | membro | — | `{ notes }` (GM: todas; jogador: só `public`; ordem `position, created_at`) | — | `notes.route.js:85-93` |
| GET | `/api/campaigns/:campaignId/notes/:noteId` | membro | `If-None-Match?` | `{ note }` + `ETag` | `404 not_found` (`gm_only` para jogador = 404) | `:95-108` |
| POST | `/api/campaigns/:campaignId/notes` (64 KiB) | GM | `{ title: 1–120, body: ≤20000 (padrão ''), visibility: 'gm_only'\|'public', sessionId?: uuid\|null, tags?: string[≤10] (1–30 cada), position?: int 0–9999, requestId? }` | `201 { note, event }` (evento `note` só se pública: `action:'published'`, `{ noteId, action, title }`, sem corpo); retry `200 { note, event: null }` | `400`, `403`, `409` | `:110-156` |
| PATCH | `/api/campaigns/:campaignId/notes/:noteId` (64 KiB) | GM | subconjunto dos campos + `expectedUpdatedAt?` | `{ note, event }` (evento só em transição pública: `published`/`updated`/`unpublished`/`deleted`) | `400`, `404`, `409` | `:158-208`; `notes.js:84-125` |
| DELETE | `/api/campaigns/:campaignId/notes/:noteId` | GM | — | `204` (evento `deleted` só se era pública) | `404` | `:210-238` |

### 2.12 Sessões da campanha (5) — `sessions.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/sessions` | membro | — | `{ sessions }` (`date DESC, created_at ASC`) | — | `sessions.route.js:46-53` |
| GET | `/api/campaigns/:campaignId/sessions/:sessionId` | membro | — | `{ session }` | `404 not_found` | `:55-64` |
| POST | `/api/campaigns/:campaignId/sessions` (64 KiB) | GM | `{ title: 1–120, date: 'YYYY-MM-DD' válida, summary?: ≤20000, requestId? }` | `201 { session, event }` (`type:'session'`, `action:'created'`); retry `200` | `400` | `:66-111` |
| PATCH | `/api/campaigns/:campaignId/sessions/:sessionId` (64 KiB) | GM | `{ title?, date?, summary? }` (ao menos um) | `{ session, event }` (`action:'updated'`) | `400`, `404` | `:113-146` |
| DELETE | `/api/campaigns/:campaignId/sessions/:sessionId` | GM | — | `204` (evento `deleted`; notas da sessão ficam com `session_id = NULL`) | `404` | `:148-178` |

### 2.13 Combate (11) — `combat.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem | Muda? |
|---|---|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/combat` | membro | `If-None-Match?` | `{ combat }` (DTO do ativo ou `null`); `304` | — | `combat.route.js:151-165` | **estendida**: DTO ganha `deathState`/`deathSaves` (§4.3) |
| POST | `/api/campaigns/:campaignId/combat` (64 KiB) | GM | `{ title: 1–80, requestId? }` | `201 { combat, event }` (`action:'created'`) | `409 combat_active`, `400` | `:167-235` | estendida (DTO) |
| POST | `/api/campaigns/:campaignId/combat/from-sheets` (64 KiB) | GM | `{ title: 1–80, characterIds?: uuid[] (≤50; ausente/vazio = todas), requestId? }` | `201 { combat, rolled:[{ combatantId, characterId, name, die, modifier, initiative }], event }` | `409 combat_active`, `409 no_characters`, `404 character_not_found` | `:245-353` | estendida (DTO) |
| POST | `/api/campaigns/:campaignId/combat/roll-initiatives` (64 KiB) | GM | `{ requestId? }` (ou vazio) | `{ combat, rolled, events }` (um `combatant_updated` por vinculado) | `409 no_linked_combatants`, `404 combat_not_found` | `:359-436` | estendida (DTO) |
| POST | `/api/campaigns/:campaignId/combat/combatants` (64 KiB) | GM | `{ name?: 1–80 (obrigatório sem vínculo), initiative: int −99..999, characterId?: uuid (da mesma campanha), requestId? }` | `201 { combat, event }` (`combatant_added`) | `404 combat_not_found`, `404 character_not_found` | `:438-521` | estendida (DTO) |
| PATCH | `/api/campaigns/:campaignId/combat/combatants/:combatantId` (64 KiB) | GM | `{ name?, initiative?, characterId?: uuid\|null (null desvincula), expectedUpdatedAt?, requestId? }` | `{ combat, event }` (`combatant_updated`) | `409 conflict`, `404 not_found`, `404 character_not_found` | `:523-580` | estendida (DTO) |
| DELETE | `/api/campaigns/:campaignId/combat/combatants/:combatantId` | GM | — | `204` + evento `combatant_removed` | `404 not_found` | `:582-621` | reuso |
| POST | `/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions` (64 KiB) | GM | `{ conditionId: 15 ids do catálogo, level?: int 1–6 (Exaustão), duration?: string 1–40, requestId? }` | `201 { combat, condition, event }` (`condition_added`; upsert) | `400`, `404 not_found` | `:629-708` | estendida (DTO) |
| DELETE | `/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions/:conditionId` | GM | — | `{ combat, condition, event }` (`condition_removed`) | `404 condition_not_found` | `:710-781` | estendida (DTO) |
| POST | `/api/campaigns/:campaignId/combat/advance` (64 KiB) | GM | `{ direction?: 'next'\|'previous' (padrão 'next'), requestId? }` | `{ combat, event }` (`turn_advanced`/`turn_retreated`); recuo sem efeito → `{ combat, event: null }` | `409 no_combatants`, `404 combat_not_found` | `:783-849` | estendida (DTO) |
| POST | `/api/campaigns/:campaignId/combat/end` | GM | — | `{ combat, event }` (`action:'ended'`, `status:'ended'`) | `404 combat_not_found` | `:851-904` | reuso |

Erros de domínio → HTTP (`combat.route.js:132-146`): `NO_ACTIVE_COMBAT`→404 `combat_not_found` · `COMBATANT_NOT_FOUND`→404 `not_found` · `COMBAT_ACTIVE`→409 `combat_active` · `NO_COMBATANTS`→409 `no_combatants` · `NO_CHARACTERS`→409 `no_characters` · `NO_LINKED_COMBATANTS`→409 `no_linked_combatants` · `CHARACTER_NOT_FOUND`→404 `character_not_found` · `CONDITION_NOT_FOUND`→404 `condition_not_found`.

**Novo:** `POST /api/campaigns/:campaignId/combat/skip-turn` (§3.5).

### 2.14 Biblioteca de NPCs (10) — `statblocks.route.js`

Todas exigem papel `gm` em **alguma** campanha (`isGmUser`, `statblocks.js:45-50`); senão `403 forbidden`. Biblioteca é **do dono**, não da campanha.

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| GET | `/api/statblocks` | GM (usuário) | — | `{ statblocks }` (do próprio GM; `updated_at DESC`) | `403` | `statblocks.route.js:74-79` |
| POST | `/api/statblocks` (64 KiB) | GM | documento Zod estrito (20 chaves) **ou** `{ statblock, requestId }` | `201 { statblock }`; retry `200` | `400 invalid_input` + `issues` | `:81-96`; `statblock-schema.js:27-78` |
| POST | `/api/statblocks/from-catalog` | GM | `{ index: slug do monstro, requestId? }` | `201 { statblock }` (tag `SRD 5.2.1`) | `404 not_found`, `503 catalog_unavailable` | `:98-122` |
| GET | `/api/statblocks/:statblockId` | GM dono | — | `{ statblock }` | `404 not_found` | `:124-131` |
| PUT | `/api/statblocks/:statblockId` (64 KiB) | GM dono | documento (ou envelope) | `{ statblock }` | `400`, `404` | `:133-149` |
| DELETE | `/api/statblocks/:statblockId` | GM dono | — | `204` (remove shares em cascata) | `404` | `:151-159` |
| POST | `/api/statblocks/:statblockId/duplicate` | GM dono | — (`x-request-id?`) | `201 { statblock }` (nome `Cópia de …`; não herda shares) | `404` | `:161-181` |
| GET | `/api/campaigns/:campaignId/statblocks` | membro | — | `{ statblocks: [{ id, fields, statblock (projetado), updatedAt }] }` | `404 campaign_not_found` | `:183-189`; `statblocks.js:141-165` |
| PUT | `/api/campaigns/:campaignId/statblocks/:statblockId/share` | GM da campanha + dono | `z.object({ fields: z.array(z.enum(SHAREABLE_FIELDS)).min(1).max(18) }).strict()` sem repetir | `{ share }` (upsert) | `400`, `403`, `404` | `:191-208`; `statblock-schema.js:6-25` |
| DELETE | `/api/campaigns/:campaignId/statblocks/:statblockId/share` | GM da campanha + dono | — | `204` (idempotente) | `404` | `:210-220` |

`privateNotes` **nunca** está em `SHAREABLE_FIELDS` e nunca é projetado (`statblock-schema.js:281-295`).

### 2.15 Transferência (2) — `transfer.route.js`

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/export` | GM | — | `200` JSON `mestral-campaign` **v2** (`schemaVersion:2`), `Content-Disposition: attachment; filename="mestral-campanha-<slug>-<ts>.json"`, `Cache-Control: no-store`; **sussurros fora** | `413 export_too_large` | `transfer.route.js:22-49`; `transfer/export.js:232-271` |
| POST | `/api/campaigns/import` (corpo até 8 MiB) | auth (qualquer usuário) | arquivo `mestral-campaign` v1 ou v2 (envelope validado antes do dedup) | `201 { campaign, summary }`; mesmo conteúdo ignorando o `exportedAt` de topo + mesmo importador → `200 { campaignId, deduped: true }` (chave legada pré-FIX-RT é promovida à canônica); editado → `201` retrato novo | `400 invalid_input`, `413 payload_too_large`, `429` | `:51-135`; `transfer/import.js:64-135`, `:466-479` |

### 2.16 Saúde/observabilidade (2) — `health.route.js`

| Método | Caminho | Auth | Resposta | Origem |
|---|---|---|---|---|
| GET | `/api/health` | pública; cache 5 s; 120/min por IP | `200`/`503 { status, rssMb, wsClients, db:{ok,readonly,writable}, dbBytes, walBytes, schemaVersion, lastBackupAt }` | `health.route.js:119-156`, `:297-325`; `[BF]` S-05 |
| GET | `/api/metrics` | pública; 120/min por IP | `text/plain; version=0.0.4` (Prometheus) | `:179-295`, `:303-325`; `[BF]` S-05 |

### 2.17 Troca de senha (1) — `password-change.route.js` (BF/S-01)

| Método | Caminho | Auth | Pedido | Resposta | Erros | Origem |
|---|---|---|---|---|---|---|
| POST | `/api/auth/change-password` (64 KiB) | auth + Origin; 120/min por usuário (família sensível) | `z.strictObject({ currentPassword: 1–200, newPassword: 10–200 })` | `200 { user }` + cookie novo; revoga TODAS as sessões antigas do usuário | `400 invalid_input`, `401 invalid_credentials` (senha atual errada), `403 forbidden`, `429` | `password-change.route.js`; `auth.js:changePassword` |

> **BF/S-01:** as rotas do reset delegado (`POST /api/campaigns/:campaignId/members/:userId/password-reset` e `POST /api/auth/password-reset`) foram **removidas**. O GM de uma mesa podia gerar o código para um jogador e consumi-lo ele mesmo, assumindo a conta global da vítima (papel é por campanha; conta é global). Não há mais geração por terceiro nem rota pública de reset; senha só é trocada pelo próprio usuário autenticado com a senha atual. O token base64url de 43 chars citado em S-08 deixou de existir; a tabela `password_resets` permanece só como histórico da migração 012.

---

## 3 · Rotas novas da Fase B (6)

### 3.1 `POST /api/invites/:token/join` — aceite de convite com conta existente (ADR-0012)

- **Auth:** sessão válida (`requireAuth`), **sem** exigir membership. `Origin` obrigatório/igual ao `Host` (escrita sensível).
- **Pedido:** sem corpo (ou `{}`); `x-request-id` opcional.
- **Regras (transação imediata):**
  1. convite válido (`token_hash`, `revoked_at IS NULL`, `used_at IS NULL`, `expires_at > agora`) → senão `404 invite_invalid`;
  2. se o usuário **já é membro** da campanha: `200 { campaignId, campaignName, role, alreadyMember: true }` (não consome convite; idempotente);
  3. senão: `UPDATE invites SET used_at=?, used_by=? WHERE id=? AND revoked_at IS NULL AND used_at IS NULL` (se 0 linhas → `404 invite_invalid`) + `INSERT INTO memberships (campaign_id, user_id, role='player', joined_at)` → `200 { campaignId, campaignName, role:'player', alreadyMember: false }`.
  4. **Não** cria usuário, **não** emite cookie novo (mantém a sessão atual), **não** emite evento no feed.
- **Erros:** `401 unauthorized` · `403 forbidden` (Origin) · `404 invite_invalid` · `429`.
- **Origem da base:** `invites.route.js:137-197` (validação de convite/uso) e `001-init.sql:39-51` + `access.js:27-61` (membership). Rota **nova** — o original não tem aceite logado (`409 email_taken` em `invites.route.js:147-197`).
- **Fluxo de UI (W2):** `/convite/:token` com sessão ativa → «Entrar nesta mesa» → `/join` → `200` → `/c/:campaignId/mesa`; `404` → mesma tela de convite inválido; erro de rede → «precisa de conexão».

### 3.2 `POST /api/campaigns/:campaignId/characters/:characterId/hp` — dano/cura/PV temporário (ADR-0013)

- **Auth:** dono da ficha ou GM. `Origin`/`x-request-id` conforme §1.
- **Pedido (Zod estrito):**

```js
z.object({
  op: z.enum(['damage', 'heal', 'temp']),
  amount: z.number().int().min(0).max(999),
  critical: z.boolean().optional(),   // só dano: falha em 0 PV = 2 (5e 2024)
  note: z.string().trim().max(200).optional(),
  requestId: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/).optional(),
}).strict()
```

- **Regras 5e 2024 (no servidor, `hp.js`; `ux\10` §3):**
  - `temp`: `hp.temp = amount` (não empilha; 5e: substitui, não soma) — sem mudar `current`.
  - `damage`: `absorb = min(hp.temp, amount)`; `hp.temp -= absorb`; `dano = amount - absorb`; `before = hp.current`; `hp.current = max(0, before - dano)`; se `before > 0` e `hp.current === 0` → estado `dying` (contadores intactos, 0/0 no primeiro evento); se `before === 0` e `dano > 0` → **falha** = `1` (ou `2` se `critical`), exceto se **excedente** `dano >= hp.max` (PV máximo efetivo) → **morte imediata**: `failures = 3`, `deathState='dead'`, sem contar falhas intermediárias; se `3` falhas → `dead`.
  - `heal`: `hp.current = min(hp.max, hp.current + amount)`; se `hp.current > 0` → `successes = 0`, `failures = 0`, `deathState='conscious'` («Volta consciente · contadores zerados»); cura > 0 em estável também volta consciente e zera.
  - `amount = 0` → `400 invalid_input`.
- **Transação:** atualiza `characters.sheet_json` (`hp`), atualiza `updated_at` (ETag muda), grava **evento `hp` público** (`type:'hp'`, payload §4.1, `cause` conforme a operação; `note`, se enviada, vai no payload). A marcação de dano é `hp` (o cliente lê `deathState`/`deathSaves` do payload).
- **Resposta `200`:** `{ character, sheet, derived, event }` (`event` = o `hp` gravado). Retry com mesmo `requestId` → `200` com o mesmo `event` e sem reaplicar.
- **Erros:** `400 invalid_input` · `403 forbidden` · `404 not_found` (ficha fora da campanha ou usuário não pode gerenciar) · `429`.
- **Concorrência:** a rota aplica a operação sobre o estado lido **dentro da transação imediata** (não usa ETag); para edição concorrente de ficha o fluxo é `PUT /sheet` com `expectedUpdatedAt`.
- **Observação de compat:** `PUT /api/characters/:id/sheet` continua existindo e, se `hp.current` mudar por lá, emite `hp` como antes (`sheets.route.js:96-123`); ele **não** aplica as regras de excedente/falha (o cliente que optar por `PUT` assume a regra no cliente). A UI do app usa `/hp` para tudo que é dano/cura ao vivo.

### 3.3 `POST /api/campaigns/:campaignId/characters/:characterId/death-save` — rolar teste de morte (ADR-0013)

- **Auth:** dono da ficha **ou** GM (o GM «rola por \<nome\>»); `Origin`; 120/min sensível (família escrita sensível).
- **Pedido (Zod estrito):** `{ requestId?: string, combatantId?: uuid }` — `combatantId` opcional só para rastrear o vínculo no payload do evento (deve pertencer ao combate ativo, se enviado).
- **Pré-condições:** ficha da campanha; `sheet.hp.current === 0` e `derived.hp.deathState === 'dying'` (i.e. `successes < 3` e `failures < 3`, exaustão < 6) → senão `409 not_dying`. **Fora de combate é permitido** (botão explícito da Ficha em PV 0); dentro do combate o cliente mostra o botão só no turno do caído.
- **Regra (atômica, `death.js`):** `d20 = crypto.randomInt(1, 21)`;
  - `d20 === 20` → **sucesso crítico**: `hp.current = 1`, `successes = 0`, `failures = 0`, `deathState = 'conscious'` (volta com 1 PV);
  - `d20 === 1` → `failures = min(3, failures + 2)`;
  - `10 ≤ d20 ≤ 19` → `successes = min(3, successes + 1)`;
  - `2 ≤ d20 ≤ 9` → `failures = min(3, failures + 1)`;
  - pós-contagem: `failures === 3` → `dead`; senão `successes === 3` → `stable`; senão `dying`.
- **Persistência (mantida na mesma transação):** `characters.sheet_json` (hp/deathSaves) + `updated_at`; linha em `rolls` (`expression:'1d20'`, `result_json` do d20 com `kept:true`, `visibility:'public'`, `request_id`, `event_id` = evento abaixo) para auditoria/histórico; **evento `death_save`** público; **evento `hp`** adicional **somente** se `hp.current` mudou (nat 20 → 0 → 1).
- **Resposta `201`:** `{ character, sheet, derived, roll, event, hpEvent? }` — `roll` = `{ id, expression:'1d20', result, dc:10 }`; `event` = DTO do `death_save`; `hpEvent` = DTO do `hp` (ou `null`). Retry idempotente → `200` com o mesmo `{ roll, event, hpEvent? }` (via `events.request_id`, índice 013).
- **Payload do evento `death_save`:** `{ characterId, characterName, combatantId?, rollId, d20, outcome: 'success'|'failure'|'critical_success'|'critical_failure'|'stable'|'dead', successes, failures, deathState, manual: false, requestId? }` — **visível a todos** (`ux\10` §4.6).
- **Erros:** `400 invalid_input` · `403 forbidden` · `404 not_found` · `409 not_dying` · `429`.

### 3.4 `POST /api/campaigns/:campaignId/characters/:characterId/death-state` — marcação manual do GM (ADR-0013)

- **Auth:** **GM** apenas (`requireGm`). `Origin`; idempotente por `requestId`.
- **Pedido (Zod estrito):**

```js
z.object({
  mark: z.enum(['success', 'failure', 'stable', 'dead', 'dying']),
  reason: z.string().trim().max(200).optional(),
  requestId: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/).optional(),
}).strict()
```

- **Efeitos:** `success` → `successes+1` (máx 3; 3 → `stable`); `failure` → `failures+1` (máx 3; 3 → `dead`); `stable` → `successes=3` (e `hp.current` permanece 0); `dead` → `failures=3`; `dying` → volta a **Caída** (`successes=0`, `failures=0`, `hp.current` inalterado; usado para reverter «Morta» à mão). `hp.current = 0` é premissa para `success`/`failure`/`stable`/`dying` → se `hp.current > 0` → `409 not_dying`.
- **Persistência:** `sheet_json` + `updated_at` + evento `death_save` público com `{ characterId, characterName, combatantId?, rollId: null, d20: null, outcome: 'manual', mark, successes, failures, deathState, manual: true, byUserId, requestId? }`. Em `dead`/`stable` não grava linha em `rolls`.
- **Resposta `200`:** `{ character, sheet, derived, event }`; retry → `200` com o mesmo `event`.
- **Erros:** `400`, `403`, `404 not_found`, `409 not_dying`, `429`.

### 3.5 `POST /api/campaigns/:campaignId/combat/skip-turn` — pular turno (ADR-0013)

- **Auth:** GM. `Origin`; `requestId` opcional.
- **Pedido (Zod estrito):** `{ requestId?: string }` (vazio aceito).
- **Efeito:** equivale a `advance` `next` (mesma aritmética de `advanceTurn`: último turno → rodada+1 e volta ao 0) **sem** cobrar o teste de morte — a escapatória do GM no turno do caído (`ux\10` §4.3 passo 5). Emite evento `combat` público com `action:'turn_skipped'`, payload `{ combatId, skippedCombatantId, skippedName, round, currentTurn, currentCombatantId }`.
- **Resposta `200`:** `{ combat, event }`. Sem combatentes → `409 no_combatants`; sem combate ativo → `404 combat_not_found`. Retry idempotente → `200` com o mesmo `event` (`request_id` no evento `combat`? — ver nota abaixo).
- **Nota de idempotência:** `combat` é um tipo sem índice único de `request_id` nas migrações 010/011; a rota grava `events.request_id` e a 013 adiciona **índice único parcial para `combat` com `request_id`** (`payload_json.action='turn_skipped'` não é indexável em índice parcial sem expressão) — **solução da Fase B:** índice único parcial por `(campaign_id, actor_user_id, request_id)` para `type='combat'` só cobre `turn_skipped` se o `requestId` for usado **apenas** nessa ação; para não colidir com `requestId` de `advance`/outras ações de combate, o `requestId` desta rota usa prefixo obrigatório `skip-` (validado na rota: `/^skip-[A-Za-z0-9._-]{1,58}$/`) e o índice parcial é `WHERE type='combat' AND request_id LIKE 'skip-%'`. Sem `requestId` → sem idempotência (comportamento igual ao `advance`). Ver `modelo-dados.md` §4 (SQL exato).

### 3.6 `DELETE /api/campaigns/:campaignId/characters/:characterId/portrait` — remover retrato (A11/R-03)

- **Auth:** dono da ficha ou GM (membro); `Origin`.
- **Pedido:** sem corpo.
- **Efeito (transação):** se havia `portrait_upload_id`: zera `characters.portrait_upload_id` e `updated_at`; apaga a linha de `uploads` correspondente; apaga o arquivo do disco **após** o commit (padrão do `DELETE /characters` — `characters.route.js:144-153`, `uploads.js:129-155`). Sem retrato → `204` idempotente.
- **Resposta:** `204`.
- **Erros:** `401`, `403`, `404 not_found`, `429`.
- **UX:** o botão «Remover retrato» (editor → Retrato) só aparece se há retrato; avatar volta às iniciais (`ux\03:222`; AC-105). Offline: «Trocar/Remover retrato precisa de conexão» (não enfileira).

---

## 4 · Regras novas e extensões de payload (compatíveis)

### 4.1 Evento `hp` estendido (aditivo, sem migração)

Payload passa a ser: `{ action: 'hp_changed', characterId, characterName, before, after, max, deathState, deathSaves: { successes, failures }, cause: 'damage'|'heal'|'temp'|'death_save'|'manual'|'sheet_save', requestId? }`. Campos antigos (`action`, `characterId`, `characterName`, `before`, `after`, `max`, `deathState`) preservados (`sheets.route.js:96-123`). O card `hp` no feed mostra «Caída · 2✓ 1✗» quando `deathState !== 'conscious'` (`ux\10` §4.6).

### 4.2 Novo tipo de evento `death_save` (`events.type`)

`CHECK (type IN ('message','roll','note','session','combat','whisper','handout','hp','death_save'))`, `visibility` sempre `public` (teste visível a todos — `ux\10` pergunta 4 recomendada). Migração 013 (§ `modelo-dados.md`). A entrega WS é `{ type:'event', event }` (frame `event`) com o payload de §3.3/§3.4; não há novo frame. O cliente atualiza o contador 3×3 na linha do combatente, na folha e no cartão do feed; `aria-live` no cartão (1 anúncio por rolagem).

### 4.3 DTO do combate com `deathState` (ADR-0013)

`GET /combat` e todas as respostas de mutação de combate passam a devolver, para cada combatente:

```jsonc
{
  "id": "…", "name": "Lira", "initiative": 16, "position": 0, "characterId": "…",
  "conditions": [ … ],                    // condições do tracker (inalterado)
  "linked": {                              // null para combatente avulso
    "characterId": "…", "campaignId": "…", "ownerUserId": "…", "characterName": "Lira",
    "ac": 15,
    "hp": { "current": 0, "max": 12, "temp": 0 },
    "deathState": "dying",                // 'conscious' | 'dying' | 'stable' | 'dead'
    "deathSaves": { "successes": 2, "failures": 1 },
    "conditions": [ { "id": "poisoned", "label": "Envenenado" } ]   // condições da ficha (inalterado)
  },
  "deathState": "dying"                   // [NOVO] atalho derivado: igual a linked.deathState; null para avulso
}
```

- Fonte: `linkedSheetSummary` (`combat.js:40-76`) passa a ler `derived.hp.deathState`/`derived.hp.deathSaves` (`sheet-calc-combat.js:71-115`). **Nada é copiado para `combatants`** (a ficha é a fonte; `007-combat-character-link.sql:1-10`).
- Combatente avulso **não** tem PV nem morte no modelo (corte 7; AC-084 retificado no A11/R-02) → `deathState: null`, `linked: null`.
- «Turno do caído»: o cliente deriva de `combat.currentCombatantId` + `combatants[i].deathState === 'dying'` → banner «Turno de \<nome\> — Teste de morte» e ação primária; o servidor **não** cobra nem bloqueia o avanço (o GM decide; escapatórias em §3.5, §3.2, §3.4, `/combat/end`).

### 4.4 Vantagem/desvantagem — expressão (ADR-0014, ratifica ADR-0008)

- Sem campo novo: `POST /rolls { expression: '2d20kh1' | '2d20kl1' }`; `dice.js:8-9, :120-156` já marca `kept` e devolve os dois d20.
- O cliente deriva o selo: `groups[0].keep === 'kh'` → **Vantagem**; `'kl'` → **Desvantagem**; `1d20` → neutro. Cancelamento = `1d20` (sem rastro extra; nota textual no cartão).
- Proibido: `mode`, `advantage`, `disadvantage` no corpo (`400 invalid_input` por `.strict()` — `rolls.route.js:12-22`).

### 4.5 Tema claro — dispositivo (ADR-0009)

Nenhuma rota, nenhum campo, nenhum dado no servidor. `localStorage.mestral.tema` = `"claro" | "escuro"`; `html[data-tema="claro"]` antes do paint; controle em Ajuda → Este dispositivo → Aparência. O export/import **não** leva tema.

### 4.6 Retrato — o que o A11 desenhou/cortou

- **Desenhado (A11/R-03):** avatar (foto ou inicial) na lista e na folha; em Editar → **Retrato**, «Trocar retrato» (PNG/JPEG/WebP ≤ 2 MiB, erros em PT-BR) e «Remover retrato»; AC-105; offline bloqueia. Rotas: `POST …/portrait` (reuso), `GET /api/uploads/:id` (reuso), **`DELETE …/portrait`** (novo §3.6); `DELETE /api/characters/:id` apaga arquivos (reuso `characters.route.js:144-153`).
- **Cortado / não desenhado:** upload de arquivos além do retrato (declarado fora — `ux\07-prototipo\README.md:166`); mockups não ganharam tela própria de retrato (a cobertura ficou no editor + protótipo + AC-105); retrato em outros lugares (capa de campanha, NPC) não existe. Nada mais.

### 4.7 Outras regras normativas do escopo

- **Sessão/CSRF:** cookie e `Origin` como §1/§7 do `arquitetura.md`; `POST /api/auth/logout` é idempotente (204 mesmo sem sessão).
- **Erros de UI → códigos:** `401` → «Sua sessão expirou. Entre de novo.» (`/entrar?motivo=sessao`); `403 forbidden` (papel) nunca deve ocorrer por botão visível (regra «nenhum botão que o servidor recusaria» — `ux\03:311`); `404 campaign_not_found`/`not_found` → mensagem honesta; `409 conflict` → «Recarregar»; `409` de morte (`not_dying`) → recarregar estado; `404 invite_invalid` → tela de convite inválido; `429` → espera com `Retry-After`; `503 catalog_unavailable` → «Não consegui carregar … agora» + «Tentar de novo».
- **Offline:** enfileira só `POST /messages`, `/whispers` e `/rolls` (mesmo `requestId`; teto 50). `/hp`, `/death-save`, `/death-state`, `/join`, `PUT /sheet`, portra, notas, sessões, convites, export, import **exigem rede** e dizem «precisa de conexão» (não enfileiram) — o teste de morte «não enfileira» (`ux\10` §4.5).

---

## 5 · WebSocket (`/ws`)

### 5.1 Conexão

| Item | Contrato | Evidência |
|---|---|---|
| URL | `wss://<host>/ws` (mesmo servidor; `ws://localhost:3000/ws` em dev) | `ws.js:351`; `ux\00:274` |
| Autenticação | cookie `mestral_sid` enviado no handshake; sem sessão válida → fecha **4401** (`unauthorized`) | `ws.js:353-384` |
| Origem | `Origin` de outro host → fecha **4403** (`forbidden_origin`) | idem |
| Limites | payload ≤ 64 KiB; token bucket **30 msg/s** → fecha **1008** (`rate_limited`); ping/pong do servidor a cada 30 s (sem pong → encerra); backpressure: fila > 1 MiB descarta frame; 5 quedas consecutivas (ou > 4 MiB) → fecha **1013** (`backpressure`) | `ws.js:5-15`, `:106-128`, `:314-335`, `:401-421` |

### 5.2 Frames cliente → servidor (3)

| Frame | Efeito | Resposta / erros |
|---|---|---|
| `{ "type": "subscribe", "campaignId": "<uuid>" }` | Exige membership no papel existente; entra na sala; fica presente; envia snapshot `presence` a quem entrou e broadcast `presence` à sala se o usuário ficou online (primeiro socket). | `{ type:'subscribed', campaignId }` + `{ type:'presence', … }`; sem membership → `{ type:'error', code:'forbidden' }` (`ws.js:251-272`) |
| `{ "type": "unsubscribe", "campaignId": "<uuid>" }` | Sai da sala; se foi o último socket do usuário, broadcast `presence`. | — (`:274-281`) |
| `{ "type": "ping" }` | — | `{ type:'pong' }` (`:283-286`) |
| qualquer outro | — | `{ type:'error', code:'invalid_message' }` (`:242-249`, `:288`) |

### 5.3 Frames servidor → cliente (5)

| Frame | Quando | Evidência |
|---|---|---|
| `{ "type": "subscribed", "campaignId" }` | subscribe aceito | `ws.js:263` |
| `{ "type": "presence", "campaignId", "userId", "online": [{ "userId", "role" }] }` | ao entrar (snapshot), ao entrar/sair qualquer membro, ao encerrar o hub (`userId:''`, lista vazia) | `ws.js:177-204`, `:264-270`, `:278`, `:310`, `:521-523` |
| `{ "type": "event", "event": <DTO> }` | evento do feed entregue à sala, **filtrado por audiência e redigido por papel** | `ws.js:430-513` |
| `{ "type": "pong" }` | resposta ao ping | `ws.js:284` |
| `{ "type": "error", "code": "invalid_message" \| "forbidden" }` | frame inválido / subscribe sem membership | `ws.js:243-254`, `:288` |

### 5.4 Feed cronológico único e retomada por sequência

- `event.id` = `AUTOINCREMENT` global de `events`; o cliente guarda `lastSeq` e, ao (re)conectar, chama `GET /api/campaigns/:id/events?after=<lastSeq>` (modo histórico: `id > after`; `lastSeq` = último id visível, ou o `after` se vazio). Abertura inicial: `GET …?tail=1&limit=100` (últimos 100 visíveis em ordem cronológica + `lastSeq` + `hasMore`; «Carregar eventos anteriores» usa `after`/`limit`).
- Publicação WS **somente após o commit** (`events.route.js:145-146`; `combat.route.js:232`; `rolls.route.js:168-169`).
- **Payload do `roll` no WS (RL1):** o frame `event` (DTO de evento, §2.9) leva o MESMO `payload` do HTTP (§2.8) — `payload.label?` (aditivo, migração `015-roll-label.sql`) chega a todos no `visibility:'public'` e só ao GM no `visibility:'gm'`; sem `label`, o payload é **idêntico** ao anterior (a chave não aparece). Nenhum frame novo. Teste: `ws.test.js:144` (teste «entrega por audiencia: publico, sussurro, rolagem gm, handout gm_only e death_save»), bloco RL1 em `ws.test.js:182-195`.
- Dedupe no cliente por `event.id` e por `requestId` (fila offline); `Lookup` idempotente devolve o evento original.
- **Risco aceito (SEC B-05):** `id`/`lastSeq` são globais crescentes; um membro pode inferir existência/timing de eventos invisíveis (nunca conteúdo/participantes) — `events.js:94-104`.

### 5.5 Presença

Derivada dos sockets vivos (zero persistência); múltiplos sockets do mesmo usuário contam 1; broadcast só na transição online↔offline; `online` ordenado por `userId`; só `{ userId, role }` (`ws.js:177-236`, `ux\00:317`). Com o auto-stop do Fly os sockets caem → o cliente reconecta e refaz `subscribe` + replay.

### 5.6 Regras de audiência (servidor, em HTTP e WS)

| Conteúdo | Quem recebe | Quem não recebe | Evidência |
|---|---|---|---|
| `visibility:'public'` | todos os membros | — | `events.js:141-143` |
| `visibility:'gm'` (rolagem privada) | GM | jogador | `events.js:141-143`; `ws.js:498`; `rolls.route.js:84-86` |
| `whisper` | par ator ↔ `recipientUserId` (GM↔jogador) | terceiros, inclusive outro GM | `events.js:105-114`, `:148-150`; `ws.js:499-503` |
| `gm_only` (nota) | GM | jogador: nem lista, nem leitura (404), nem evento | `notes.js:38-56`; `notes.route.js:90`, `:100` |
| handout | todos (cartão) — `gm_only`: `excerpt:''` para não-GM | texto/corpo completo | `handout.js:12-43`; `ws.js:504-511` |
| `privateNotes` de NPC | dono do NPC | ninguém mais (nunca em `SHAREABLE_FIELDS`, nunca projetado) | `statblock-schema.js:6-25`, `:281-295`; `statblocks.js:141-165` |
| retrato | membro da campanha | não-membro: 404 | `uploads.route.js:83-106` |
| export | GM | sussurros nunca entram; `password_hash`/tokens/convites/sessões/storage_path fora | `transfer/export.js:232-271`; `docs/exportacao.md` |
| `death_save` | todos os membros | — | §4.2 |
| presença | membros da sala | — | `ws.js:177-204` |

**Revalidação contínua:** cada `publish` faz um sweep de acesso (membership + sessão válida) sobre os sockets da sala; sessão revogada → fecha 4401; quem perdeu papel é cortado; sem cache entre eventos (`ws.js:430-513`, `:466-512`).

### 5.7 Tipos de evento ao vivo (9)

`message` · `whisper` · `roll` · `note` · `session` · `combat` · `handout` · `hp` · **`death_save`** (novo). Payloads: `ux\00` §3 (linhas 300-311); `death_save` e `hp` em §4.1/§4.2; `combat` ganha `action:'turn_skipped'` (§3.5). `combat` actions existentes: `created`, `combatant_added`, `combatant_updated`, `combatant_removed`, `condition_added`, `condition_removed`, `turn_advanced`, `turn_retreated`, `ended` (`combat.route.js:209-890`).

---

## 6 · Catálogo de erros

| HTTP | `error` | Quando | Ação do cliente |
|---|---|---|---|
| 400 | `invalid_input` | Zod falhou / valor inválido (pode incluir `issues[]`) | mostrar no campo; foco no primeiro |
| 400 | `invalid_notation` | expressão de dado inválida (`rolls.route.js:96-104`) | cartão «rejeitada» com exemplos (`ux\08` AC-066) |
| 401 | `unauthorized` | sem sessão / sessão expirada/revogada | `/entrar?motivo=sessao` |
| 401 | `invalid_credentials` | login com senha errada ou troca de senha com senha atual errada | mostrar no campo |
| 403 | `forbidden` | papel insuficiente, Origin inválido, sussurro proibido, `visibility:'gm'` por jogador | não oferecer a ação (regra da UI); se veio por rota digitada → voltar com mensagem |
| 404 | `campaign_not_found` | não-membro em rota de campanha | «Campanha não encontrada» → `/campanhas` |
| 404 | `not_found` | recurso inexistente ou fora do seu alcance (ficha, upload, nota `gm_only`, NPC de outro GM) | mensagem honesta + saída |
| 404 | `invite_invalid` | convite inválido/revogado/usado/expirado | tela de convite inválido (`ux\03:404`) |
| 404 | `character_not_found` | vínculo/combate com personagem inexistente/outra campanha | recarregar lista |
| 404 | `combat_not_found` / `no active combat` | sem combate ativo | estado vazio da aba |
| 404 | `condition_not_found` | condição não aplicada | atualizar tracker |
| 409 | `setup_closed` | setup com usuários existentes | `/entrar` |
| 409 | `email_taken` | aceite com e-mail existente | dica + «Entrar» e, com sessão, «Entrar nesta mesa» (`/join`) |
| 409 | `combat_active` | já há combate ativo | abrir o ativo |
| 409 | `no_characters` / `no_combatants` / `no_linked_combatants` | pré-condição de combate | mensagem + próximo passo |
| 409 | `conflict` | versão divergente (`expectedUpdatedAt`/`If-Match`) | «Recarregar» (nunca sobrescrever) |
| 409 | `current_session` | `DELETE /api/auth/sessions/:id` com o id da sessão atual (§12) | a UI não oferece o botão na linha atual; recarregar a lista |
| 409 | `not_dying` | teste de morte / marcação em ficha que não está em PV 0 `dying` | recarregar ficha/combate |
| 413 | `payload_too_large` / `export_too_large` | corpo/arquivo/export acima do limite | aviso de tamanho |
| 429 | `too_many_requests` | limite (login, escrita, import, change-password, health/metrics) | esperar `Retry-After` |
| 4401 (WS) | `unauthorized` | sessão inválida/revogada | `/entrar?motivo=sessao` |
| 4403 (WS) | `forbidden_origin` | Origin divergente | — |
| 4408 (WS) | `too_many_connections` | excedeu o teto de sockets por usuário (5) ou por IP (50) | fechar abas extras; reconectar |
| 1008 (WS) | `rate_limited` | > 30 msg/s | reconectar com backoff |
| 1013 (WS) | `backpressure` | socket lento | reconectar |
| 500 | `internal_error` | erro inesperado (log com `request_id`, sem detalhe ao cliente) | «Tentar de novo» + `request_id` para suporte |
| 503 | `catalog_unavailable` | snapshot/manifesto ausente/corrompido | «Não consegui carregar … agora» + «Tentar de novo» |

---

## 7 · CSRF e cabeçalhos (implementação contratual)

1. **Cookie** `HttpOnly; SameSite=Lax; Secure (prod); Path=/` (`auth.js:165-173`).
2. **Hook global `onRequest`** (novo, `app.js`): para `POST|PUT|PATCH|DELETE` em `/api/*`:
   - se `Origin` presente e ≠ `Host` → `403 forbidden`;
   - em `NODE_ENV=production`, `Origin` ausente → `403 forbidden` (exceção: rotas chamadas por ferramenta de smoke usam `Origin: https://<host>`; `GET`/`HEAD` isentos);
   - rotas públicas sensíveis mantêm também o `isOriginAllowed` existente (`auth.js:11-23`).
3. **Sem CORS** (`Access-Control-Allow-Origin` nunca emitido; sem preflight).
4. **WS:** `Origin` do handshake = `Host` (4403 se não) — `ws.js:353-384`.
5. **Headers de resposta:** `X-Content-Type-Options: nosniff` (já no upload; estender a todo `/api`), `Referrer-Policy: same-origin`, `X-Frame-Options: DENY`, `Content-Security-Policy` sem `unsafe-eval` e com `default-src 'self'` (css `'self'`; sem inline script, exceto o script de tema/splash no `<head>` do HTML estático, que pode ser externo `tema.js` — decisão do card B3; se inline, usar hash SHA-256 na CSP), `Strict-Transport-Security` (Fly já força HTTPS; emitir `max-age=31536000`). [D] — ver card B5 (revisão de segurança).
6. **Logs** nunca incluem token de sessão, senha, `token` de convite, `privateNotes`, corpo de sussurro nem o token de reset (rota removida em BF/S-01).

---

## 8 · Matriz resumida de autorização (rota → papéis)

| Grupo | Pública | auth (qualquer) | membro | dono ou GM | GM da campanha | GM (usuário, alguma campanha) |
|---|---|---|---|---|---|---|
| `/api/health`, `/api/metrics`, `/api/catalog/license` | ✔ | | | | | |
| `/api/auth/status`, `/setup`, `/login`, `/logout` | ✔ | | | | | |
| `/api/invites/:token` (GET), `/accept`, **`/join`** (auth) | prévia/aceite | `/join` | | | | |
| `/api/catalog/search`, `/types`, `/entries/…` | | ✔ | | | | |
| `/api/auth/me`, `/api/auth/change-password`, `/api/campaigns` (POST/GET), `/api/campaigns/import`, **`/api/auth/sessions`** (GET), **`/api/auth/sessions/:id`** (DELETE), **`/api/auth/sessions/revoke-others`** (POST) — escopo do próprio usuário (§12) | | ✔ | | | | |
| `GET /api/campaigns/:id`, members, notes list/read, sessions, events, rolls (public), messages, whispers, characters list, sheet GET, combat GET, statblocks list, uploads GET | | | ✔ | | | |
| `PATCH`, `DELETE /api/characters/:id`, `PUT /sheet`, **`/hp`**, **`/death-save`**, portrait POST/**DELETE** | | | | ✔ | | |
| `PATCH`/`DELETE` campanha, invites, members, notes, sessions, handout, combat (todas as mutações), export, share de NPC | | | | | ✔ (+ dono do NPC no share) | |
| `/api/statblocks*` (biblioteca) | | | | | | ✔ |
| **`/death-state`** (marcação manual) | | | | | ✔ (GM da campanha) | |

---

## 9 · Desvios/ambiguidades registrados (para B2/B3/B4/B5)

1. **Idempotência de `combat` (`advance`/`skip-turn`)** — não havia índice para `combat`; a solução está em §3.5 e na migração 013 (`LIKE 'skip-%'`). Se o backend preferir outra chave (`payload_json` `action`), resolver **sem** colidir com `advance` (`advance` continua sem idempotência, como no original).
2. **`PUT /sheet` vs `/hp`** — os dois coexistem; `/hp` é o caminho das regras (excedente, falha em 0 PV, reset na cura); `PUT /sheet` aplica o que o cliente mandou e só recalcula derivados (compatibilidade com o original).
3. **`death_save` e `rolls`** — o original não tinha rota de morte nem tipo `death_save`; o d20 fica auditável em `rolls` (mesma transação) com `event_id` apontando o evento `death_save`. `GET /events` entrega o `death_save` (não entrega um `roll` separado).
4. **`privateNotes` de NPC** — não há rota que o exponha a membros; continua só nas rotas de biblioteca do GM (§2.14).
5. **`POST /api/invites/:token/accept`** continua recusando e-mail existente com `409 email_taken` (comportamento original preservado); o caminho para conta existente é `/join` (ADR-0012). A UI com sessão ativa oferece `/join`; sem sessão, «Já tenho conta — entrar» → `/entrar` → volta ao convite.
6. **`[NV]`** — os docs `docs/operacao.md` e `docs/observabilidade.md` do original não estão na lista permitida e não foram lidos; os números de operação aqui vêm do `README.md`, `fly.toml`, `Dockerfile`, `litestream.yml` e workflows.

---

## 10 · Auth v2 (card U4, 30/12/2026) — resumo e ponte

> **Fonte normativa:** `app\docs\fase-b\auth-v2\contrato-auth.md` (payloads, respostas, erros, rate limits, `voltar`/`perdidos`, deltas de nomenclatura). Aqui só o mapa do que muda neste contrato e o índice de ADRs.

**Rotas novas (+12) e ajustadas (11) — ver `contrato-auth.md` §2–§3:**

| Grupo | Novas | Ajustadas |
|---|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/register/resend`, `POST /api/auth/verify-email`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/google`, `POST /api/auth/set-password`, `GET /api/auth/account/impact`, `POST /api/auth/account/delete` | `GET /api/auth/status` (`+providers`), `POST /api/auth/setup` (deprecada), `POST /api/auth/login` (`403 email_not_verified`), `GET /api/auth/me` (`+hasPassword, hasGoogle`), `POST /api/auth/change-password` (`409 password_not_set`) |
| Convites | `POST /api/campaigns/:id/invites/:inviteId/resend` | `POST …/invites` (corpo `{email, note?, expiresInDays?}`; **sem `token`**; `201/200`; `409 invite_limit`; `503 mail_unavailable`), `GET …/invites` (`status` derivado, `email`, `note`, `acceptedByName`, `resendAvailableAt`, `emailSentLast`), `DELETE …/invites/:inviteId` (`409 invite_not_pending` em aceito), `GET /api/invites/:token` (`inviterName`, `emailMasked`, `+ sessionEmailMatches/alreadyMember/campaignId` com sessão) |
| Membros | `POST /api/campaigns/:id/transfer-gm`, `DELETE /api/campaigns/:id/memberships/me` | `GET /api/campaigns` — contrato de projeção `{id, role, status}` no cliente (API inalterada) |

**Estáticos/meta:** `<head>` de `index.html` com `title/description/canonical` (`https://mestral-rpg.com.br/`) e OG/Twitter; asset `app\web\public\og\mestral-rpg-1200x630.png` servido em `/og/…` (público). `theme-color` alternado antes do paint (`#12100d`/`#ece3d0`). **Landing `/`** é roteamento do SPA — `/api` inalterado; `/setup` e `/primeiro-acesso` redirecionam (`/criar-conta` se 0 contas; senão `/entrar`).

**Novos códigos de erro (§6 ampliado — catálogo completo em `contrato-auth.md` §5):** `401 email_mismatch`, `401 google_token_invalid`, `403 email_not_verified`, `403 google_email_unverified`, `409 password_set`, `409 password_not_set`, `409 gm_must_transfer`, `409 invite_not_pending`, `409 invite_limit`, `409 transfer_required` / `409 transfer_invalid` / `409 membership_changed`, `410 link_invalid`, `503 google_unavailable`, `503 mail_unavailable`.

**CSRF/CSP (§7):** o hook global de `Origin` cobre as novas escritas; a CSP ganha **só** as exceções do GIS (`script-src 'self' https://accounts.google.com/gsi/client`, `frame-src https://accounts.google.com/gsi/`, `connect-src … https://accounts.google.com/gsi/`).

**Migração:** `014-auth-v2.sql` (`auth-v2\modelo-auth.md` §3) — `users` reconstruída (`password_hash` nullable, `email_verified_at`), tabelas `user_identities` e `auth_tokens`, `events`/`rolls`/`messages`/`notes`/`campaign_sessions`/`combat_sessions`/`invites` reconstruídas (FKs para a exclusão de conta + colunas do convite por e-mail).

**ADRs deste bloco:** ADR-0016 (Google GIS), ADR-0017 (Resend + token), ADR-0018 (cadastro/ativação/vínculo), ADR-0019 (exclusão de conta), ADR-0020 (convite por e-mail), ADR-0021 (papéis por campanha e landing), ADR-0022 (conta, membros, sessão expirada), ADR-0023 (domínio canônico e links).

**Documentos do bloco:** `auth-v2\arquitetura-auth.md` (C4, segurança, env/secrets, checklist do dono), `auth-v2\contrato-auth.md` (contrato), `auth-v2\modelo-auth.md` (schema 014).

---

## 11 · Web Push (card PU4, 01/01/2027) — subscriptions, preferências e envio VAPID

> **UX de origem:** `ux\26-push\02-analysis\01-onde-vive-ia-e-mapa-telas.md` §4 e `09-handoff-pu2-pu3-pu4-pu5.md` §3–§4 (revisão **FIX-PU1 / REV24-01, -02 e -04** incorporada — ver §11.5). **Migração:** `016-push.sql`. **Código:** `server\src\push.js`, `server\src\routes\push.route.js`. **Operação (dono):** `docs\operacao\push-vapid.md`.

### 11.1 Rotas novas (+5) — todas autenticadas (`requireAuth`), escopo do próprio usuário, `Origin` nas escritas

| Método | Caminho | Pedido (Zod, estrito) | Resposta | Erros |
|---|---|---|---|---|
| GET | `/api/push/status` | — | `200 { configurado, vapidPublicKey, prefs: { convites, vez, sessao } \| null, aparelhos: { total, itens: [{ id, criadoEm, ultimoUsoEm, revogado }] } }` | `401` |
| POST | `/api/push/subscriptions` | `{ endpoint, expirationTime?, keys: { p256dh, auth } }` | `201 { id }` novo · `200 { id }` upsert do mesmo `endpoint` | `400 invalid_input`, `401`, `429` |
| DELETE | `/api/push/subscriptions/:id` | — | `204` (idempotente, inclusive já revogada) | `404 not_found` (inexistente ou de outro usuário), `401`, `429` |
| POST | `/api/push/subscriptions/revoke-others` | `{ keep?: string \| null }` | `200 { revogadas }` | `400 invalid_input`, `401`, `429` |
| PUT | `/api/push/prefs` | `{ convites, vez, sessao }` (3 booleanos obrigatórios) | `200 { prefs }` | `400 invalid_input`, `401`, `429` |

- `configurado` = VAPID completo e válido (`VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` + `VAPID_SUBJECT`); `vapidPublicKey` é a chave pública (base64url) **só** quando `configurado` (senão `null`). `GET /status` **nunca** devolve `endpoint`, `p256dh` nem `auth`.
- **`prefs` (REV24-01):** `null` quando o usuário **não tem linha** em `notification_prefs` — o servidor **não** inventa `{true,true,true}`. **Sem linha = nenhum tipo ligado** no envio (default ausente): se o `PUT /prefs` falhar depois de assinar, o usuário fica assinado mas não recebe nada até tentar de novo. A linha de `notification_prefs` nasce **só** no `PUT /api/push/prefs` — o `POST /subscriptions` **não grava prefs** (é `.strict()`: mandar `prefs` no corpo → `400 invalid_input`).
- **`aparelhos` (REV24-04):** `total` = assinaturas **ativas** (`revoked_at IS NULL`, ≤ teto de `PUSH_MAX_SUBSCRIPTIONS_PER_USER`); `itens` lista as ativas **e** as revogadas ainda retidas (`revogado: boolean`; a revogada fica retida 7 dias — `PUSH_RETENTION_DAYS`, expurgada pelo housekeeping — e depois some), **limitado a `2 × teto`** (padrão 20 = 10 ativas + até 10 revogadas retidas). `id` fora de `itens` = **ausente** (linha apagada por `404`/`410` do serviço de push ou já expurgada) → o cliente faz re-POST só nesse caso; `revogado:true` = desativada pelo próprio usuário (`DELETE`/`revoke-others`) **ou** expulsa pelo teto de assinaturas, não reassinar sozinho.
- **Validação da assinatura:** `endpoint` https ≤ 2048, porta padrão, sem credenciais, host de serviço de push conhecido (`fcm.googleapis.com`, `push.apple.com`, `push.services.mozilla.com`, `notify.windows.com`; override por `PUSH_ALLOWED_HOSTS`, `*` desliga) e nunca IP literal/localhost (defesa de SSRF — o servidor faz POST para o endpoint guardado); `p256dh` base64url de 65 bytes com prefixo `0x04`; `auth` base64url de 16 bytes; `expirationTime` número ou `null` (opcional); chave extra → `400`.
- **Upsert por `endpoint`** (único): mesmo navegador re-assina → mesmo `id` (atualiza `p256dh`/`auth`/`last_seen_at`, limpa `revoked_at`). Endpoint que estava com outro usuário passa para o usuário logado no navegador (o portador da assinatura) — não existe leitura cruzada.
- **Teto de assinaturas por usuário (REV30-04):** `PUSH_MAX_SUBSCRIPTIONS_PER_USER` (padrão **10**) limita as assinaturas **ativas** do usuário. Quando um `POST` de endpoint **novo** (ou um re-POST que revive uma revogada) levaria o usuário a passar do teto, a ativa **mais antiga** (`created_at ASC, id ASC`, nunca a que está sendo assinada/revivida) é revogada (`revoked_at = now` → `revogado:true` em `itens`); a resposta continua `201 { id }` (ou `200 { id }` no re-POST) — o cliente descobre pela próxima leitura de `/status`. As revogadas retidas ficam limitadas ao teto (as mais antigas por `revoked_at ASC, created_at ASC, id ASC` são apagadas), então a tabela fica em no máximo `2 × teto` linhas por usuário e `itens` nunca cresce sem limite. Re-POST de um endpoint **já ativo** não expulsa ninguém.
- **`DELETE`** marca `revoked_at`: a linha fica como **revogada** (`revogado:true`, retida `PUSH_RETENTION_DAYS` = 7 dias; depois vira ausente) — a UI distingue pelo flag (REV24-04); `revoke-others` revoga todas as ativas do usuário exceto `keep` (id desta assinatura ou `null`) e devolve a contagem. Re-POST no mesmo `endpoint` de uma linha revogada devolve o mesmo `id` e volta a ativar.
- **Rate limit:** escritas `/api/push/*` na família sensível (`write-limit.js` → 120/min por usuário, além do balde geral de 300/min) → `429 too_many_requests` + `Retry-After`.
- **`403` não existe nestas rotas** (sem `:campaignId`, sem papel de mesa); id alheio → `404`.
- **Logout com `{ pushId }` (REV24-03):** `POST /api/auth/logout` (rota herdada, §2.1) aceita corpo **opcional** `{ pushId?: string \| null }`: quando vem (e é do usuário da sessão), revoga **essa assinatura** na mesma requisição, **junto com a sessão** (o usuário é resolvido antes de a sessão ser revogada; a sessão sai primeiro e a assinatura em seguida) → `204`. **Sempre `204`**: corpo ausente ou inválido = comportamento antigo (só a sessão sai); `pushId` de outro usuário/inexistente é ignorado (sem oráculo).
- `POST /subscriptions` é aceito mesmo com `configurado:false` (a assinatura é guardada; o envio fica desligado) — o cliente não assina quando `/status` diz indisponível.

### 11.2 Envio (servidor → push service)

| Origem (rota/evento) | `tipo` | Destinatário | `title` / `body` (`03-copy` §3) | `tag` | `data.url` |
|---|---|---|---|---|---|
| convite aceito (`POST /api/invites/:token/accept`, `POST /api/invites/:token/join`) | `convites` | `invites.created_by` (se ainda membro e ≠ ator) | `Convite aceito em «{campanha}»` / `{nome} entrou na mesa.` | `convite-{inviteId}` | `/c/{id}/campanha` |
| `combat` `created` (só quando o 1º combatente já é de personagem de jogador), `turn_advanced`, `turn_retreated`, `turn_skipped` — `from-sheets` incluso | `vez` | dono (`characters.owner_user_id`) do personagem do `currentCombatantId` (≠ ator) | `É sua vez em «{campanha}»` / `{personagem} · rodada {rodada}` | `vez-{campanhaId}` | `/c/{id}/combate` |
| `session` `created` / `updated` (nunca `deleted`) | `sessao` | membros da campanha (≠ ator) | `Sessão marcada em «{campanha}»` (`updated` → `Sessão alterada em «{campanha}»`) / `{título} · {DD/MM/AAAA}` | `sessao-{campanhaId}-{sessionId}` | `/c/{id}/caderno/sessoes` |

- **Payload enviado (JSON):** `{ title, body, tag, icon: '/icons/icon-192.png', data: { url, tipo, campanhaId } }` — e, em `convites`, `data.inviteId` (**REV24-02**: a `tag` é `convite-{inviteId}`, então o `inviteId` viaja no payload). Só isso (nunca mensagem/sussurro/nota/ficha/token/e-mail). Limites `title ≤ 60` (nome da campanha truncado com «…» em fronteira de palavra), `body ≤ 120`. Fallbacks: campanha sem nome → «Mestral»; personagem vazio → «Seu personagem»; sessão sem título → «Sessão»; sem data → omite ` · data`.
- **Regras do destinatário** (no despachante, depois do commit, best-effort): ≠ ator; membro ativo da campanha; **offline** na campanha (`presenceSnapshot(campaignId)` do hub WS); ≥ 1 assinatura ativa (e no máximo o teto de ativas por usuário — REV30-04); **tipo ligado nas prefs** (sem linha de prefs = nada); teto de 20/min por usuário (`PUSH_MAX_PER_USER_PER_MINUTE`); 1 push por assinatura ativa por evento; dedupe de `vez` por `(combate, rodada, combatente, usuário)` em 30 s (`PUSH_VEZ_DEDUPE_SECONDS`, `0` desliga) com poda por TTL e teto de entradas em memória (REV30-03).
- **Falhas:** `404`/`410` (resposta ou erro do `web-push`) → **apaga** a assinatura (o id some de `aparelhos.itens` = ausente); `429`/`5xx`/erro de rede → descarta sem retry. Logs (`push.sent|failed|subscription_removed|skipped`) levam no máximo `subscription_id`, `tipo`, `status` — nunca endpoint, `p256dh`, `auth` nem VAPID.
- **Sem VAPID** → recurso desligado (`configured=false`); o boot loga `push.disabled` (ou `config_warning` se há configuração parcial inválida) e nada quebra.
- **Ordem:** as chamadas de push ocorrem depois do commit/publicação do evento e não bloqueiam a resposta HTTP.

### 11.3 Migração `016-push.sql`

- `push_subscriptions (id TEXT PK, user_id → users ON DELETE CASCADE, endpoint TEXT NOT NULL UNIQUE, p256dh, auth, created_at, last_seen_at, revoked_at)` + índice `idx_push_subscriptions_user (user_id)`. Sem `user_agent` (DP-09 da UX).
- `notification_prefs (user_id TEXT PK → users ON DELETE CASCADE, convites/vez/sessao INTEGER NOT NULL DEFAULT 0 CHECK IN (0,1), updated_at)`. `DEFAULT 0` (REV24-01): linha criada sem as colunas e ausência de linha = nenhum tipo ligado (§11.1).
- Aditiva: nenhuma tabela herdada é tocada. Excluir a conta leva assinaturas e prefs (cascata).

### 11.4 Env / segredos

| Variável | Onde | Uso |
|---|---|---|
| `VAPID_PUBLIC_KEY` | secret | chave pública VAPID (87 chars base64url; também exposta em `/api/push/status`) |
| `VAPID_PRIVATE_KEY` | secret | chave privada VAPID (43 chars base64url; nunca sai do servidor) |
| `VAPID_SUBJECT` | secret | `mailto:` ou `https://` (contato do emissor) |
| `PUSH_MAX_PER_USER_PER_MINUTE` | env opcional | teto de envios por usuário (20) |
| `PUSH_VEZ_DEDUPE_SECONDS` | env opcional | janela do dedupe de `vez` (30; `0` desliga) |
| `PUSH_TTL_SECONDS` | env opcional | TTL da mensagem no serviço de push (600) |
| `PUSH_ALLOWED_HOSTS` | env opcional | sufixos de host aceitos no `endpoint`, separados por vírgula (`*` desliga) |
| `PUSH_RETENTION_DAYS` | env opcional | retenção (dias) da assinatura **revogada** antes do expurgo pelo housekeeping (7; `0` = expurgo imediato) |
| `PUSH_MAX_SUBSCRIPTIONS_PER_USER` | env opcional | teto de assinaturas **ativas** por usuário (10); excedente revoga a ativa mais antiga; `itens` do `/status` limitado a `2 × teto` (REV30-04) |

Checklist do dono (comandos sem valores): `docs\operacao\push-vapid.md`.

### 11.5 Ajustes do R-PU1 / FIX-PU1 (REV24) incorporados neste contrato

| Revisão | Antes (PU4 1ª versão) | Agora |
|---|---|---|
| REV24-01 | `GET /status` devolvia `prefs:{convites:true,vez:true,sessao:true}` sem linha; sem linha o envio tratava os 3 como ligados; `notification_prefs` com `DEFAULT 1` | `prefs:null` sem linha; **sem linha = nenhum tipo ligado** no envio; `DEFAULT 0` na migração; o `POST /subscriptions` não grava prefs (a linha nasce no `PUT /prefs`) |
| REV24-04 | `aparelhos.itens` listava só ativas (revogado e ausente ficavam iguais) | `itens` lista ativas e revogadas com `revogado:boolean`; `total` conta só ativas; revogada retida 7 dias (housekeeping) e depois ausente; id fora da lista = ausente (re-POST só nesse caso) |
| REV24-02 | `data` do convite sem `inviteId` (a `tag` usava o id) | `data.inviteId` no payload de `convites` |
| REV24-03 | logout só revogava a sessão; o aparelho dependia de um `DELETE` separado | `POST /api/auth/logout` aceita `{ pushId? }` e revoga essa assinatura do próprio usuário na mesma requisição (sempre `204`; corpo ausente/inválido = comportamento antigo) |

### 11.6 Ajustes do R-PU4 / FIX-PU4 (REV30) incorporados neste contrato

| Revisão | Antes | Agora |
|---|---|---|
| REV30-01 | `docs\operacao\push-vapid.md` com `VAPID_PRIVATE_KEY="***"` (asterisco literal → `invalid_private_key` → recurso desligado) e «pairada» | comando só com `<placeholders>` + aviso «não copie o `***`»; «pareada» |
| REV30-02 | bullet do `DELETE` dizia «a linha fica; a UI não distingue» | `DELETE` revoga (`revogado:true`, retido 7 dias; depois ausente) — a UI distingue pelo flag (§11.1) |
| REV30-03 | dedupe de `vez` em `Map` sem poda (cresce para sempre) | TTL por entrada + varredura preguiçosa + teto de 1 000 entradas (`VEZ_DEDUPE_MAX_ENTRIES`); `PUSH_VEZ_DEDUPE_SECONDS=0` desliga sem guardar nada (§11.2) |
| REV30-04 | sem teto de assinaturas por usuário; `itens` devolvia todas | `PUSH_MAX_SUBSCRIPTIONS_PER_USER` (10 ativas); excedente revoga a ativa mais antiga (`created_at ASC, id ASC`); revogadas retidas ≤ teto; `itens` limitado a `2 × teto` (§11.1, §11.4) |
| REV30-05 | `"web-push": "^4.0.0"` | `"web-push": "4.0.0"` (exato, como as deps irmãs; lock alinhado) |
| REV30-06 | comentários citavam `prefs` no `POST /subscriptions` e `prefsDefinidas` | comentários corrigidos (`push.js`, `016-push.sql` — só comentário, sem mudança de DDL) |
| REV30-07 | `GET /api/push/status` listava `429` | só `401` (GET não passa por `checkWrite`; §12.1) |
| REV30-10 | logout «antes de revogar a sessão» | mesma requisição: sessão primeiro, assinatura em seguida (usuário resolvido antes) |
| REV30-11 | `inviteId ?? ''` na chamada → `data.inviteId:''` | `inviteId ?? null` → `data.inviteId:null` (§11.2) |
| REV30-12 | `PUSH_ALLOWED_HOSTS` sem teste | testes de lista custom, `*` e vazio (default) |

---

## 12 · Sessões ativas (card SES4, 01/01/2027) — listar, revogar uma, revogar as outras

> **UX de origem:** `ux\28-sessions\02-analysis\01-onde-vive-ia-e-mapa-telas.md` §3–§4 e `09-handoff-ses2-ses3-ses4-ses5.md` §3–§4 (revisão **R21-SES1 / REV26-03, REV26-10 e REV26-13** incorporada — ver §12.5). **Migração:** `017-sessions-user-agent.sql`. **Código:** `server\src\session-label.js`, `server\src\routes\sessions-auth.route.js`, `server\src\auth.js` (`createSession`, `getSessionUser`, `listUserSessions`, `revokeUserSession`, `revokeOtherUserSessions`, `uaDaRequisicao`). **Decisões de dados:** DS-01 (`user_agent` ≤ 256, sim) e DS-02 (sem IP, sem localização).

### 12.1 Rotas novas (+3) — todas `requireAuth`, escopo do próprio usuário, `Origin` nas escritas (hook global)

| Método | Caminho | Pedido | Resposta | Erros |
|---|---|---|---|---|
| GET | `/api/auth/sessions` | — | `200 { sessions: [{ id, atual, aparelho, navegador, sistema, rotulo, criadaEm, ultimoUsoEm }], total }` | `401 unauthorized`, `5xx` |
| DELETE | `/api/auth/sessions/:id` | — | `204` (vazio; **idempotente**: já revogada → `204`; expirada do próprio usuário → `204`) | `400 invalid_input` (`:id` não é uuid) · `401` · `404 not_found` (inexistente **ou de outro usuário**) · `409 current_session` · `429` |
| POST | `/api/auth/sessions/revoke-others` | `{}` — objeto **vazio e estrito** (campo extra → `400`); corpo ausente equivale a `{}` | `200 { revogadas: N }` (`N ≥ 0`) | `400 invalid_input` · `401` · `429` · `5xx` |

- **`sessions`** = linhas do usuário da sessão atual com `revoked_at IS NULL AND expires_at > now`, ordenadas por `(id = sessão atual) DESC, last_seen_at DESC, created_at DESC, id ASC` (a atual sempre primeiro). `total = sessions.length` (nunca `0`: a atual sempre existe).
- **`atual`**: `id === request.user.sessionId` — exatamente uma linha com `true`. `request.user.sessionId` passou a existir (`getSessionUser` já selecionava `s.id AS sessionId`; agora devolve) e **nunca** vai para resposta (`/api/auth/me` continua `{ id, email, name, hasPassword, hasGoogle }`).
- **Campos por item (fechado):** `id` (uuid da sessão, opaco), `atual` (boolean), `aparelho` (`'computador' | 'celular' | 'tablet' | 'desconhecido'`), `navegador` (`'Chrome' | 'Edge' | 'Firefox' | 'Safari' | 'Samsung Internet' | 'Opera' | 'Outro' | null`), `sistema` (`'Android' | 'iOS' | 'iPadOS' | 'Windows' | 'macOS' | 'Linux' | null`), `rotulo` (string), `criadaEm` (ISO-8601 de `created_at`), `ultimoUsoEm` (ISO-8601 de `last_seen_at`). **Nunca** `token_hash`, `user_agent` bruto, `ip`, `user_id`, `expires_at`.
- **`rotulo`:** `'{navegador} · {sistema}'` quando há navegador conhecido e sistema; `'{navegador}'` quando há navegador conhecido e sistema `null`; `'Aparelho desconhecido'` quando o UA é nulo/ausente (sessões anteriores à migração) **ou** o navegador é `Outro` (`'Outro · Windows'` nunca vai para a tela — REV26-10). Tabela de derivação em `session-label.js` (ordem: Edge `Edg/` → Opera `OPR/` → Samsung `SamsungBrowser` → Firefox `Firefox/`/`FxiOS` → Chrome `Chrome/`/`CriOS` → Safari `Safari/` + `Version/` sem `Chrome` → `Outro`; `aparelho`: iPad/Tablet → tablet, iPhone/iPod → celular, Android **com** `Mobile`/`Mobi` → celular, Android **sem** `Mobile`/`Mobi` → tablet, `Mobi` genérico → celular, Windows/Macintosh/X11/Linux → computador; `sistema`: Android → iOS → iPadOS → Windows → macOS → Linux → `null`; iPad com UA `Macintosh` cai em computador/macOS).
- **`DELETE /api/auth/sessions/:id`:** `:id` fora do formato uuid → `400 invalid_input`; `id === sessionId` atual → `409 { error: 'current_session' }` (o cliente não oferece o botão na linha atual; é defesa contra aba velha) e **nada** é revogado; senão `UPDATE sessions SET revoked_at = now WHERE id = ? AND user_id = ? AND revoked_at IS NULL` → `changes > 0` = `204`. Sem `changes`: linha inexistente **ou** de outro usuário → `404 not_found` (mesmo corpo/status: sem oráculo/IDOR); linha do próprio já revogada → `204`.
- **`POST /api/auth/sessions/revoke-others`:** `UPDATE sessions SET revoked_at = now WHERE user_id = ? AND revoked_at IS NULL AND expires_at > now AND id != ?` (o `sessionId` atual) → `revogadas = changes`. **Não** usa `revokeAllSessions` (que derruba a atual — segue sendo o caminho de troca/definição de senha e de `reset-password`). Linhas já revogadas/expiradas não contam. Repetir devolve `{ "revogadas": 0 }`.
- **Efeito imediato:** a sessão revogada deixa de autenticar em **todas** as rotas HTTP (`getSessionUser` exige `revoked_at IS NULL AND expires_at > now` → `401 unauthorized`) e o WS fecha com `4401 session_revoked` no próximo publish. `POST /api/auth/logout` continua revogando **só** a sessão do cookie (as demais seguem válidas — SES-32).
- **Rate limit:** `DELETE` e `POST` caem no **balde geral de escrita** de `requireAuth` (`checkWrite` — 300/min/usuário, 600/min/IP); `/api/auth/sessions*` **não** entram na `sensitiveFamily` (não é credencial) → `429 too_many_requests` + `Retry-After` (≥ 1 s). `GET` não passa por `checkWrite` (leitura não é limitada por usuário). Não há limitador próprio novo.
- **`403` não existe nestas rotas** (sem `:campaignId`, sem papel de mesa). `Origin` divergente/ausente em produção → `403 forbidden` pelo hook global (§7).
- **Sessão revogada/expirada não aparece** na lista. A limpeza das linhas continua no `housekeeping` (`purgeSessions`, 7 dias — `revoked_at`/`expires_at` antigos; nenhuma regra nova de retenção).

### 12.2 Metadados de aparelho: o que é guardado (DS-01/DS-02, LGPD)

| Dado | Guardar? | Onde | Tamanho | Observação |
|---|---|---|---|---|
| `user_agent` (truncado) | **sim** (DS-01) | `sessions.user_agent` (TEXT, nullable) | ≤ **256** code points | sanitizado na escrita (`session-label.js: sanitizeUserAgent` — remove C0/DEL/C1, separadores unicode, zero-width e bidi, colapsa espaços, trunca em 256 code points sem partir par surrogate). Finalidade única: derivar `aparelho/navegador/sistema/rotulo`. **Nunca** sai da API, **nunca** vai para log (`safeAudit`/`logger`). |
| `ip` / localização / modelo exato | **não** (DS-02) | — | — | Nenhuma coluna de IP é criada; o IP não é coletado para `sessions`. |

- **Origens que gravam o UA (as 7 de `createSession`):** `POST /api/auth/setup`, `POST /api/auth/login`, `POST /api/auth/verify-email`, `POST /api/auth/google`, `POST /api/auth/set-password`, `POST /api/invites/:token/accept` e `changePassword` (`POST /api/auth/change-password`). Sem header `User-Agent` (ou vazio/inválido) → grava `NULL`; a linha continua válida e a API responde `aparelho:'desconhecido'`, `navegador:null`, `sistema:null`, `rotulo:'Aparelho desconhecido'` (e a sessão **segue revogável**).
- **`last_seen_at`:** atualizado com **histerese de 5 min** (`LAST_SEEN_TOUCH_INTERVAL_MS`, em `getSessionUser` — ADR-0011 §1, inalterado). `GET /api/auth/sessions` **não** escreve `last_seen_at` (REV26-03: leitura não escreve; por isso `ultimoUsoEm` é aproximado e a tela traz a nota «O último uso é atualizado a cada 5 minutos.»).
- **`created_at`/`expires_at`/`revoked_at`:** já existiam desde `001-init.sql` — a migração só acrescenta `user_agent`.

### 12.3 Migração `017-sessions-user-agent.sql`

- `ALTER TABLE sessions ADD COLUMN user_agent TEXT NULL;` — aditiva, sem default, **sem tocar dados antigos** (linhas legadas ficam `NULL`). Número livre depois de `016-push.sql` (PU4 no working tree).
- Idempotência: o runner (`db.js`) registra a migração em `schema_migrations` e não reaplica (`ALTER TABLE ADD COLUMN` roda uma única vez por banco, como `015-roll-label.sql`).
- Nenhuma coluna de IP/localização (SES-34/DS-02); nenhum índice novo (a lista usa `idx_sessions_user`); `purgeSessions` e a cascata de exclusão de conta (`users → sessions` ON DELETE CASCADE) inalterados.

### 12.4 Testes

`app\server\test\sessions-label.test.js` (unit — tabela de derivação, UA ausente, ordem de detecção, sanitização/truncamento) e `app\server\test\sessions-auth.test.js` (API — contrato/ordem/privacidade, `total` nunca 0, UA legado, DELETE posse/IDOR/409/idempotência/400/404, revoke-others preserva a atual e conta certo, corpo estrito, 401, 429 + `Retry-After`, `Origin` em produção, UA truncado no login); `test/migrations.test.js` (017 sobre banco até 016 com sessões) e `test/contrato-rotas.test.js` (96 rotas).

### 12.5 Ajustes do R21-SES1 (REV26) incorporados neste contrato

| Revisão | Antes (UX sem este backend) | Agora |
|---|---|---|
| REV26-03 | «Último uso **agora mesmo** (< 60 s)» sobre um `last_seen_at` com histerese de 5 min | `ultimoUsoEm` é aproximado: GET não escreve `last_seen_at`; a tela mostra a nota «O último uso é atualizado a cada 5 minutos.» e mantém os buckets de `03` §2 |
| REV26-10 | Android sem `Mobile`/`Tablet` virava celular; `sistema:'Outro'` compunha «Chrome · Outro»; rótulo só-navegador proibido | Android sem `Mobile`/`Mobi` → `aparelho:'tablet'`; sistema desconhecido → `null` (nunca `'Outro'`); `rotulo` pode ser só `'{navegador}'`; `'Outro · X'` nunca é rótulo (`'Aparelho desconhecido'`); iPad com UA `Macintosh` → computador/macOS |
| REV26-13 | tabela do `01` omitia `400` no `revoke-others` | `400 invalid_input` no corpo estrito (§12.1), critério SES-40 |

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` — contrato normativo do auth v2 (27 entradas, erros, rate limits, deltas).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` — C4, GIS, Resend, segurança, checklist do dono/secrets.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` — tabelas e SQL da migração 014.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` — visão, containers, sessão/CSRF, limites, PWA, build.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\modelo-dados.md` — schema, migração 013, índices.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\plano-implementacao.md` — quem implementa cada parte, ordem e critérios de pronto.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` §2 (70 rotas), §3 (WS, 8 eventos), §5 (regras) — base verificada das rotas herdadas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\10-testes-de-morte.md` §3–§4 — regra 5e 2024 e fluxo de UX da morte.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\11-vantagem-desvantagem.md` §3–§4 — V/D via expressão e cancelamento.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0012-aceite-convite-conta-existente.md` · `ADR-0013-testes-de-morte-fase-b.md` · `ADR-0014-vantagem-desvantagem-expressao.md` · `ADR-0011-sessao-auth.md` — contexto e alternativas das rotas novas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\01-onde-vive-ia-e-mapa-telas.md` §3–§4 · `09-handoff-ses2-ses3-ses4-ses5.md` §3–§4 · `07-decisoes-abertas.md` (DS-01/DS-02/DS-05/DS-07) · `08-privacidade-lgpd-e-nota-adr.md` §2 — UX e dados das sessões ativas (§12).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R21-SES1-sessions-ux.md` — REV26-03/10/13 (§12.5).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ses4-sessions-backend.md` — evidência do card SES4 (migração, rotas, testes).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\` (17 arquivos) — `arquivo:linha` de cada rota herdada (coluna Origem).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\migrations\` — 001–012 (`[V]`) e a nova `013`.
