# Referência de API — Mestral RPG (gerada do código real)

> Fonte da verdade: `app/server/src/routes/*.route.js` (**20 arquivos, 88 rotas HTTP** — 75 do núcleo + 13 do auth v2, ver §10) + `app/server/src/ws.js`. Confrontada com `app/docs/fase-b/contrato-api.md` (518 linhas, B1 de 29/12/2026; abertura atualizada para 88 rotas): onde divergem, **esta referência segue o código** e a divergência está marcada com `⚠` e detalhada em §9. Data da conferência: 30/12/2026; §10 acrescentada em 31/12/2026 (auth v2). Destinatário: quem consome/mantém a API.

## Convenções gerais (todas as rotas `/api`)

| Item | Regra real | Evidência |
|---|---|---|
| Base | Mesma origem, prefixo `/api`, sem CORS | `app/server/src/app.js:218-222` |
| Sessão | Cookie `mestral_sid`, HttpOnly, SameSite=Lax, Secure em produção, `Path=/`, Max-Age = `SESSION_TTL_DAYS` (padrão 30 d) | `app/server/src/auth.js:5`, `:197-205`; `app/server/src/config.js:38` |
| Sem sessão | `401 { "error": "unauthorized" }` | `app/server/src/auth.js:169-175` |
| Autorização de campanha | Não-membro/campanha inexistente → `404 campaign_not_found`; papel insuficiente → `403 forbidden`; recurso com dono (dono ou GM) fora de `:campaignId` → `404 not_found` (não vaza existência) | `app/server/src/access.js:15-19`, `:32-41`, `:69-73` |
| Papéis | `gm` \| `player` (fixos); convite é sempre `player` | `app/server/src/access.js:27`; `app/server/src/routes/invites.route.js:93`, `:180` |
| Erros | Corpo `{ "error": "<codigo_snake_case>" }` (+ `message`/`issues`/`current` quando indicado); 4xx de validação → `invalid_input` (413 → `payload_too_large`); 5xx → `internal_error` | `app/server/src/app.js:282-305` |
| Idempotência | `requestId` no corpo **ou** header `x-request-id` (`[A-Za-z0-9._-]{1,64}`; corpo vence); escopo `(dono, escopo, requestId)`; retry → `200` com o registro existente, sem novo evento | `app/server/src/request-id.js:1-22`, `:58`, `:84-95`; `app/server/src/routes/campaigns.route.js:59-75` |
| Concorrência | `ETag: "<updatedAt>"` + `Last-Modified`; `If-Match`/`If-None-Match` ou `expectedUpdatedAt` no corpo; divergência → `409 {error:"conflict", message, currentVersion, current}`; `If-None-Match` igual → `304`; sem pré-condição = último-escreve-vence | `app/server/src/concurrency.js:39`, `:63-116` |
| Limites de corpo | 16 KiB padrão; 64 KiB nas rotas marcadas; 8 MiB no import; retrato ≤ 2 MiB; excesso → `413 payload_too_large` | `app/server/src/config.js:5-6`; `app/server/src/transfer/format.js:19` |
| Rate limit (escritas) | IP 600/min, usuário 300/min, família sensível 120/min, import 20/usuário + 40/IP por 10 min; login 5/min por `ip:email`; health/metrics 120/min por IP → `429 too_many_requests` + `Retry-After` | `app/server/src/config.js:55-67`; `app/server/src/write-limit.js:1-22`, `:74-119`; `app/server/src/routes/auth.route.js:38`, `:60-65` |
| CSRF/Origin | Toda escrita `/api/*` com `Origin` divergente do `Host` → `403 forbidden`; em produção `Origin` ausente → `403` (dev/teste aceita ausência); GET/HEAD isentos | `app/server/src/app.js:111-139`, `:218-222` |
| Segredos de senha | Senha 10–200 chars (setup/convite/troca); login aceita 1–200 só para verificar | `app/server/src/passwords.js:5-9`; `app/server/src/routes/auth.route.js:16-25` |

Legenda de auth: **pública** = sem sessão · **auth** = sessão válida (`requireAuth`) · **membro/GM** = sessão + membership/papel na campanha (`requireMember`/`requireGm`, `access.js:48-65`) · **dono ou GM** = `canManageOwnedResource` (`access.js:69-73`) · **GM-usuário** = usuário com papel `gm` em alguma campanha (`isGmUser`, usado pela biblioteca).

## 1. Acesso e sessão (6)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/auth/status` | pública | — → `{ setupRequired: boolean, providers: {google, email} }` (auth v2 — §10) | — | `auth.route.js:306-315` |
| POST | `/api/auth/setup` | pública + Origin | `{email, name 2–80, password 10–200}` → `201 {user}` + cookie | `400 invalid_input`, `403 forbidden`, `409 setup_closed` | `auth.route.js:16-20`, `:45-54` |
| POST | `/api/auth/login` | pública + Origin, 5/min `ip:email` | `{email, password}` → `200 {user}` + cookie | `400`, `401 invalid_credentials`, `403`, `429` | `auth.route.js:22-25`, `:56-71` |
| POST | `/api/auth/logout` | pública (idempotente) | — → `204`, revoga a sessão do cookie se houver | — | `auth.route.js:73-78` |
| GET | `/api/auth/me` | auth | — → `{user:{id,email,name,hasPassword,hasGoogle}}` (auth v2 — §10) | `401` | `auth.route.js:379`; `auth.js:119-141` |
| POST | `/api/auth/change-password` (64 KiB) | auth + Origin, família sensível 120/min | `{currentPassword, newPassword 10–200}` → `200 {user}` + cookie novo; revoga **todas** as sessões antigas | `400`, `401 invalid_credentials`, `403`, `429` | `password-change.route.js:11-14`, `:24-41`; `auth.js:133-159` |

`user` = `{id, email, name}` na abertura desta referência; no auth v2 o DTO público é `{id, email, name, hasPassword, hasGoogle}` (`app/server/src/auth.js:119-141`) e as rotas de cadastro, verificação, recuperação de senha por e-mail, Google e conta estão em **§10**. O reset **delegado ao GM** foi removido no BF/S-01; não existe mais rota de reset por código do mestre (ver §9/D3). A rota `POST /api/auth/change-password` (`password-change.route.js`) segue sendo a troca autenticada.

## 2. Campanhas (6)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| POST | `/api/campaigns` | auth | `{name 1–120, requestId?}` → `201 {campaign}`; retry idempotente `200` | `400`, `401`, `429` | `campaigns.route.js:11-16`, `:53-105` |
| GET | `/api/campaigns` | auth | — → `{campaigns:[{id,name,system,status,role,createdAt}]}` (`created_at DESC`) | `401` | `campaigns.route.js:107-127` |
| GET | `/api/campaigns/:campaignId` | membro | — → `{campaign:{id,name,system,status,createdAt,updatedAt}, members:[{userId,name,role,joinedAt}]}` | `401`, `404 campaign_not_found` | `campaigns.route.js:129-146` |
| PATCH | `/api/campaigns/:campaignId` | GM | `{name?, status?:'active'\|'archived'}` (≥1 campo) → `{campaign}` | `400`, `403`, `404 campaign_not_found` | `campaigns.route.js:18-23`, `:148-167` |
| DELETE | `/api/campaigns/:campaignId` | GM | — → `204` (cascata transacional; arquivos de retrato apagados após o commit) | `403`, `404 campaign_not_found` | `campaigns.route.js:176-197` |
| DELETE | `/api/campaigns/:campaignId/members/:userId` | GM | — → `204`; GM não remove a si mesmo; personagens do removido permanecem | `400 invalid_input` (a si mesmo), `403`, `404 not_found` | `campaigns.route.js:206-224` |

`campaign` = `{id, name, system, status, createdAt, updatedAt}` (`campaigns.route.js:39-48`); criador entra como `gm` (`:83-85`).

## 3. Convites (6)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/invites` | GM | `{expiresInHours?: int 1–168 (padrão 72), requestId?}` → `201 {invite:{id,token,role:'player',expiresAt,createdAt}}`; retry `200` com `token:null` | `400`, `401`, `403`, `404 campaign_not_found`, `429` | `invites.route.js:17-21`, `:53-99` |
| GET | `/api/campaigns/:campaignId/invites` | GM | — → `{invites:[{id,role,expiresAt,usedAt,revokedAt,createdAt}]}` (sem token) | `403`, `404 campaign_not_found` | `invites.route.js:101-116` |
| DELETE | `/api/campaigns/:campaignId/invites/:inviteId` | GM | — → `204` (marca `revoked_at`; idempotente) | `403`, `404 not_found` | `invites.route.js:118-135` |
| GET | `/api/invites/:token` | pública | — → `{campaignName, role, expiresAt}` | `404 invite_invalid` | `invites.route.js:137-145` |
| POST | `/api/invites/:token/accept` | pública + Origin | `{email, name 2–80, password}` → `201 {user, campaignId}` + cookie (cria conta) | `400`, `403`, `404 invite_invalid`, `409 email_taken` | `invites.route.js:23-27`, `:147-197` |
| POST | `/api/invites/:token/join` | auth + Origin (sem membership prévia) | `{requestId?}` → `200 {campaignId, campaignName, role, alreadyMember}`; já-membro → `alreadyMember:true` sem consumir | `400`, `401`, `403`, `404 invite_invalid` | `join.route.js:11-21`, `:42-98` |

Token em claro só na criação; banco guarda `sha256` (`invites.route.js:90-94`). `/join` não cria usuário, não emite cookie nem evento no feed (`join.route.js:1-7`).

## 4. Catálogo SRD (4)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/catalog/search?q=&type=&limit=` | auth | `q` ≤100; `type` um dos 14 tipos; `limit` 1–50 (padrão 20) → `{results:[{type,typeLabel,index,name,summary}], total, query, type}` | `400 invalid_input`, `503 catalog_unavailable` | `catalog.route.js:18-22`, `:43-65`; `catalog.js:357-373` |
| GET | `/api/catalog/types` | auth | — → `{types:[{type,label,count}]}` (14 tipos) | `503` | `catalog.route.js:67-73` |
| GET | `/api/catalog/entries/:type/:index` | auth | — → `{entry:{type,typeLabel,index,name,summary,record}}` | `400`, `404 not_found`, `503` | `catalog.route.js:24-27`, `:75-95` |
| GET | `/api/catalog/license` | pública | — → `{edition, attribution, license:'CC BY 4.0', licenseUrl, licenseLegalUrl, source, snapshot, modifications}` | `503` | `catalog.route.js:97-103`; `catalog-license.js:14-28` |

Tipos (14) e registros (1.326 no total) conferidos em `app/server/catalog/manifest.json` + `app/server/src/rulesets/dnd5e-2024/catalog-data.js:19-97`: spells 339, magic-items 277, equipment 182, monsters 341, classes 12, subclasses 12, species 9, subspecies 24, backgrounds 4, feats 17, conditions 15, weapon-masteries 8, skills 18, traits 68. Índice `:index` casa `^[a-z0-9-]{1,80}$`.

## 5. Personagens, ficha, retrato e morte (9)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/characters` | membro | — → `{characters:[{id,campaignId,ownerUserId,ownerName,name,portraitUploadId,createdAt,updatedAt}]}` | `404 campaign_not_found` | `characters.route.js:103-117` |
| POST | `/api/campaigns/:campaignId/characters` | membro | `{name 1–80, requestId?}` → `201 {character}`; retry `200` | `400`, `404 campaign_not_found` | `characters.route.js:63-67`, `:119-147` |
| PATCH | `/api/characters/:characterId` | dono ou GM | `{name, expectedUpdatedAt?, requestId?}` → `{character}` + `ETag` | `400`, `404 not_found`, `409 conflict` | `characters.route.js:70-74`, `:149-181` |
| DELETE | `/api/characters/:characterId` | dono ou GM | — → `204` (apaga uploads do personagem) | `404 not_found` | `characters.route.js:183-201` |
| POST | `/api/campaigns/:campaignId/characters/:characterId/hp` | dono ou GM | `{op:'damage'\|'heal'\|'temp', amount int 1–999, critical?, note ≤200?, requestId?}` → `200 {character, sheet, derived, event}` | `400 invalid_input` (incl. `amount=0`), `404 not_found` | `characters.route.js:28-36`, `:206-256` |
| POST | `/api/campaigns/:campaignId/characters/:characterId/death-save` | dono ou GM | `{requestId?, combatantId?: uuid}` → `201 {character, sheet, derived, roll:{id,expression:'1d20',result,dc:10}, event, hpEvent}`; retry `200` | `400`, `404 not_found`, `409 not_dying` | `characters.route.js:38-43`, `:262-303`; `death.js:111-126`, `:235-254` |
| POST | `/api/campaigns/:campaignId/characters/:characterId/death-state` | GM | `{mark:'success'\|'failure'\|'stable'\|'dead'\|'dying', reason ≤200?, requestId?}` → `200 {character, sheet, derived, event}` | `400`, `403`, `404 campaign_not_found`/`not_found`, `409 not_dying` | `characters.route.js:45-51`, `:307-343` |
| GET | `/api/characters/:characterId/sheet` | auth + membro da campanha da ficha | `If-None-Match?` → `{character, sheet, derived}` + `ETag`/`Last-Modified`; `304` se igual | `401`, `404 not_found` | `sheets.route.js:46-62` |
| PUT | `/api/characters/:characterId/sheet` (64 KiB) | dono ou GM | `{sheet, expectedUpdatedAt?, requestId?}` estrito → `{character, sheet, derived}` + `ETag`; se `hp.current` mudou, grava evento `hp` público | `400 invalid_input` + `issues[]`, `404 not_found`, `409 conflict`, `413` | `sheets.route.js:20-30`, `:64-130` |

Regras de `/hp` (servidor, 5e 2024): `temp` substitui (não empilha); dano absorve do temp primeiro; dano em 0 PV conta falha (2 se `critical`) salvo excedente ≥ PV máximo → morte imediata; cura > 0 zera contadores e volta `conscious` (`characters.route.js:203-205` comenta; lógica em `app/server/src/hp.js`). `amount=0` → 400 (`characters.route.js:220`).

Retrato (campo multipart `image`; PNG/JPEG/WebP por magic bytes; ≤ 2 MiB):

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/characters/:characterId/portrait` | membro + (dono ou GM) | multipart `image` → `201 {portraitUploadId, url:'/api/uploads/<id>'}` (substitui o anterior) | `400 invalid_input`, `403 forbidden`, `404 not_found`, `413 payload_too_large` | `uploads.route.js:22-81`; mimes em `uploads.js:6-8` |
| GET | `/api/uploads/:uploadId` | auth + membro da campanha do upload | — → stream; `Content-Type` do upload; `Cache-Control: private, max-age=300` | `401`, `404 not_found` (não-membro incluído) | `uploads.route.js:84-107` |
| DELETE | `/api/campaigns/:campaignId/characters/:characterId/portrait` | membro + (dono ou GM) | — → `204` (idempotente; apaga arquivo após o commit) | `401`, `403`, `404 campaign_not_found`/`not_found` | `uploads.route.js:112-144` |

## 6. Mesa: eventos, mensagens, sussurros, rolagens, handout (5)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/events?after=&limit=&tail=` | membro | `after` int ≥0; `limit` 1–200 (padrão 100); `tail=1` = N mais recentes visíveis (não combina com `after`) → histórico `{events, lastSeq}` ou cauda `{events, lastSeq, hasMore}` | `400 invalid_input`, `404 campaign_not_found` | `events.route.js:38-79`; `events.js:128-193` |
| POST | `/api/campaigns/:campaignId/messages` | membro | `{body 1–2000 (trim), requestId?}` → `201 {message, event}`; retry `200` | `400`, `429` | `events.route.js:8-12`, `:81-158` |
| POST | `/api/campaigns/:campaignId/whispers` | membro, par GM↔jogador | `{body 1–2000, recipientUserId: uuid membro, requestId?}` → `201 {message, event}`; retry `200` | `400 invalid_input` (si mesmo/alvo não-membro), `403 forbidden` (jogador↔jogador, GM↔GM), `429` | `events.route.js:18-22`, `:160-257` |
| POST | `/api/campaigns/:campaignId/rolls` | membro; `visibility:'gm'` só GM | `{expression 1–200, dc?: int 0–100\|null, visibility?:'public'\|'gm', requestId?}` estrito → `201 {roll, event}`; retry `200` | `400 invalid_input`, `400 invalid_notation`, `403 forbidden`, `429` | `rolls.route.js:13-23`, `:70-159` |
| POST | `/api/campaigns/:campaignId/handouts` | GM | `{noteId, requestId?}` → `201 {event, noteId}` (snapshot título+trecho; nota `gm_only` sai com `excerpt:''` para não-GM); retry `200` | `400`, `403`, `404 not_found` | `handout.route.js:15-19`, `:24-69`; `handout.js` (redação) |

- **DTO de evento** (HTTP e WS): `{id, campaignId, type, visibility, actor:{id,name}, payload, createdAt}` (`events.js:11-21`). Tipos (`CHECK` final em `app/server/migrations/013-death-save-events.sql:15`): `message, roll, note, session, combat, whisper, handout, hp, death_save`.
- **Rolagem:** sem campo `mode`/`advantage` — vantagem = `2d20kh1`, desvantagem = `2d20kl1` (`rolls.route.js:9-23`); `dc` mora no payload do evento (sem coluna) e o veredito é do cliente (`rolls.route.js:34-58`, `:112-124`).
- **Audiência no histórico:** `public` → membros; `gm` → só GM; `whisper` → só o par ator↔destinatário (terceiro GM não lê) — `events.js:105-114`, `:141-150`.

## 7. Notas, sessões, combate e biblioteca (22)

### 7.1 Notas (5) — `notes.route.js`

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/notes` | membro | — → `{notes}` (GM: todas; jogador: só `public`) | `404 campaign_not_found` | `notes.route.js:85-93`; `notes.js` (filtro) |
| GET | `/api/campaigns/:campaignId/notes/:noteId` | membro | `If-None-Match?` → `{note}` + `ETag`; `404` p/ jogador em nota `gm_only` | `404 not_found` | `notes.route.js:95-108` |
| POST | `/api/campaigns/:campaignId/notes` (64 KiB) | GM | `{title 1–120, body ≤20000='', visibility:'gm_only'\|'public', sessionId?:string\|null, tags ≤10, position 0–9999, requestId?}` → `201 {note, event}` (evento só se pública); retry `200 {note, event:null}` | `400`, `403`, `404`, `409` (pré-condição) | `notes.route.js:31-40`, `:110-156` |
| PATCH | `/api/campaigns/:campaignId/notes/:noteId` (64 KiB) | GM | subconjunto dos campos + `expectedUpdatedAt?` → `{note, event}` + `ETag` | `400`, `404`, `409 conflict` | `notes.route.js:42-53`, `:158-208` |
| DELETE | `/api/campaigns/:campaignId/notes/:noteId` | GM | — → `204` (evento `deleted` só se era pública) | `404 not_found` | `notes.route.js:210-238` |

### 7.2 Sessões (5) — `sessions.route.js`

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/sessions` | membro | — → `{sessions}` | `404 campaign_not_found` | `sessions.route.js:46-53` |
| GET | `/api/campaigns/:campaignId/sessions/:sessionId` | membro | — → `{session}` | `404 not_found` | `sessions.route.js:55-64` |
| POST | `/api/campaigns/:campaignId/sessions` (64 KiB) | GM | `{title 1–120, date:'YYYY-MM-DD' válida, summary ≤20000='', requestId?}` → `201 {session, event}`; retry `200 {session, event:null}` | `400`, `403` | `sessions.route.js:27-33`, `:66-111` |
| PATCH | `/api/campaigns/:campaignId/sessions/:sessionId` (64 KiB) | GM | `{title?, date?, summary?}` (≥1) → `{session, event}` | `400`, `404 not_found` | `sessions.route.js:35-41`, `:113-146` |
| DELETE | `/api/campaigns/:campaignId/sessions/:sessionId` | GM | — → `204` (evento `deleted`) | `404 not_found` | `sessions.route.js:148-178` |

### 7.3 Combate (12) — `combat.route.js` (todas GM exceto GET; corpo 64 KiB salvo indicação)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/combat` | membro | `If-None-Match?` → `{combat}` (ativo ou `null`) + `ETag`; `304` | `404 campaign_not_found` | `combat.route.js:165-179` |
| POST | `/api/campaigns/:campaignId/combat` | GM | `{title 1–80, requestId?}` → `201 {combat, event}`; retry `200` | `400`, `403`, `409 combat_active` | `combat.route.js:37-41`, `:181-247` |
| POST | `/api/campaigns/:campaignId/combat/from-sheets` | GM | `{title, characterIds?: string[] ≤50 (ausente/vazio = todas), requestId?}` → `201 {combat, rolled, event}` | `400`, `404 character_not_found`, `409 combat_active`, `409 no_characters` | `combat.route.js:111-116`, `:259-352` |
| POST | `/api/campaigns/:campaignId/combat/roll-initiatives` | GM | `{requestId?}` (corpo vazio aceito) → `{combat, rolled, events}` | `404 combat_not_found`, `409 no_linked_combatants` | `combat.route.js:119-121`, `:373-448` |
| POST | `/api/campaigns/:campaignId/combat/combatants` | GM | `{name? (obrigatório sem vínculo), initiative int −99..999, characterId?, requestId?}` → `201 {combat, event}` | `404 combat_not_found`, `404 character_not_found` | `combat.route.js:48-65`, `:452-533` |
| PATCH | `/api/campaigns/:campaignId/combat/combatants/:combatantId` | GM | `{name?, initiative?, characterId?: string\|null, expectedUpdatedAt?, requestId?}` → `{combat, event}` | `400`, `404 combat_not_found`/`not_found`/`character_not_found`, `409 conflict` | `combat.route.js:67-83`, `:537-580` |
| DELETE | `/api/campaigns/:campaignId/combat/combatants/:combatantId` | GM | — → `204` + publica `combatant_removed` | `404 combat_not_found`, `404 not_found` | `combat.route.js:596-635` |
| POST | `/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions` | GM | `{conditionId: enum 15 ids, level?: int 1–6\|null, duration?: string 1–40\|null, requestId?}` → `201 {combat, condition, event}` (upsert) | `400`, `404 not_found` | `combat.route.js:133-139`, `:643-720` |
| DELETE | `/api/campaigns/:campaignId/combat/combatants/:combatantId/conditions/:conditionId` | GM | — → `{combat, condition, event}` (`condition_removed`) | `404 combat_not_found`/`not_found`, `404 condition_not_found` | `combat.route.js:724-782` |
| POST | `/api/campaigns/:campaignId/combat/advance` | GM | `{direction?:'next'\|'previous', requestId?}` → `{combat, event}`; recuo sem efeito → `{combat, event:null}` | `404 combat_not_found`, `409 no_combatants` | `combat.route.js:88-92`, `:797-850` |
| POST | `/api/campaigns/:campaignId/combat/skip-turn` | GM | `{requestId?: 'skip-…'}` (prefixo obrigatório quando presente) → `{combat, event}` (`turn_skipped`) | `400`, `404 combat_not_found`, `409 no_combatants` | `combat.route.js:98-105`, `:869-918` |
| POST | `/api/campaigns/:campaignId/combat/end` | GM | `{requestId?}` via corpo/header → `{combat, event}`; retry `200 {combat:null, event}` | `404 combat_not_found` | `combat.route.js:933-986` |

Mapa domínio→HTTP: `NO_ACTIVE_COMBAT→404 combat_not_found`, `COMBATANT_NOT_FOUND→404 not_found`, `COMBAT_ACTIVE→409 combat_active`, `NO_COMBATANTS→409 no_combatants`, `NO_CHARACTERS→409 no_characters`, `NO_LINKED_COMBATANTS→409 no_linked_combatants`, `CHARACTER_NOT_FOUND→404 character_not_found`, `CONDITION_NOT_FOUND→404 condition_not_found` (`combat.route.js:146-160`). Condições (15): blinded, charmed, deafened, exhaustion, frightened, grappled, incapacitated, invisible, paralyzed, petrified, poisoned, prone, restrained, stunned, unconscious (`app/server/src/rulesets/dnd5e-2024/srd.js:35-113`). DTO do combatente vinculado expõe `linked.deathState/deathSaves` e atalho `deathState` (avulso: `null`) — contrato §4.3 do `contrato-api.md`, conferido em `combat.js` via `getActiveCombat`.

### 7.4 Biblioteca de NPCs/statblocks (10) — todas exigem GM-usuário (`isGmUser`), senão `403 forbidden`

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/statblocks` | GM-usuário | — → `{statblocks}` (só os do próprio dono) | `403` | `statblocks.route.js:74-79` |
| POST | `/api/statblocks` (64 KiB) | GM-usuário | documento estrito **ou** envelope `{statblock, requestId}` → `201 {statblock}`; retry `200` | `400 invalid_input` | `statblocks.route.js:81-96`; `statblock-schema.js:27-78` |
| POST | `/api/statblocks/from-catalog` | GM-usuário | `{index: slug ^[a-z0-9-]{1,80}$, requestId?}` → `201 {statblock}` | `400`, `404 not_found`, `503 catalog_unavailable` | `statblocks.route.js:25-33`, `:98-122` |
| GET | `/api/statblocks/:statblockId` | GM dono | — → `{statblock}` | `403`, `404 not_found` | `statblocks.route.js:124-131` |
| PUT | `/api/statblocks/:statblockId` (64 KiB) | GM dono | documento (ou envelope) → `{statblock}` | `400`, `404 not_found` | `statblocks.route.js:133-149` |
| DELETE | `/api/statblocks/:statblockId` | GM dono | — → `204` | `404 not_found` | `statblocks.route.js:151-159` |
| POST | `/api/statblocks/:statblockId/duplicate` | GM dono | sem corpo (`x-request-id?`) → `201 {statblock}` (nome «Cópia de …», sem shares); retry `200` | `404 not_found` | `statblocks.route.js:161-180` |
| GET | `/api/campaigns/:campaignId/statblocks` | auth + membro | — → `{statblocks:[{id, fields, statblock (projetado), updatedAt}]}` | `401`, `404 campaign_not_found` | `statblocks.route.js:183-189`; `statblocks.js:141-165` |
| PUT | `/api/campaigns/:campaignId/statblocks/:statblockId/share` | GM da campanha + dono | `{fields: enum SHAREABLE_FIELDS[18], 1–18, sem repetir}` → `{share}` (upsert) | `400`, `403`, `404 not_found` | `statblocks.route.js:35-43`, `:191-208`; `statblock-schema.js:6-25` |
| DELETE | `/api/campaigns/:campaignId/statblocks/:statblockId/share` | GM da campanha + dono | — → `204` (idempotente) | `403`, `404 not_found` | `statblocks.route.js:210-220` |

`privateNotes` nunca é compartilhável nem projetado (`statblock-schema.js:6-25`; projeção em `statblocks.js:141-165`).

## 8. Transferência, saúde e WebSocket

### 8.1 Transferência (2) e saúde (2)

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| GET | `/api/campaigns/:campaignId/export` | GM | — → `200` JSON `mestral-campaign` v2, `Content-Disposition: attachment`, `Cache-Control: no-store` (sussurros fora; tetos = import) | `404 campaign_not_found`, `413 export_too_large` | `transfer.route.js:22-49` |
| POST | `/api/campaigns/import` (8 MiB) | auth (qualquer usuário) | corpo `mestral-campaign` v1/v2 (envelope validado antes do dedup) → `201 {campaign, summary}`; mesmo conteúdo ignorando o `exportedAt` de topo + mesmo importador → `200 {campaignId, deduped:true}`; editado → `201` retrato novo | `400 invalid_input`, `413 payload_too_large`, `429` | `transfer.route.js:51-135`; `transfer/import.js:64-135`, `:466-479` |
| GET | `/api/health` | pública, cache 5 s, 120/min IP | `200`/`503 {status, rssMb, wsClients, db:{ok,readonly,writable}, dbBytes, walBytes, schemaVersion, lastBackupAt}` | `429` acima da cota | `health.route.js:119-156`, `:297-313` |
| GET | `/api/metrics` | pública, 120/min IP | `200 text/plain; version=0.0.4` (Prometheus) | `429` | `health.route.js:179-295`, `:318-323` |

No import, `summary.members` é **sempre 0** e `membersIgnored` conta os endereços ignorados — nenhum vínculo é criado a partir do arquivo (S-04/BF, `transfer/import.js:466-479`).

### 8.2 WebSocket `/ws` (1 endpoint)

**Conexão** (`app/server/src/ws.js:354-459`): `ws://<host>/ws` (mesmo servidor). Handshake exige cookie `mestral_sid` válido → senão fecha **4401** (`unauthorized`, `:362-370`); `Origin` de outro host → **4403** (`forbidden_origin`, `:372-389`); teto de 5 sockets/usuário e 50/IP → excedente fecha **4408** (`too_many_connections`, `:394-417`). Payload ≤ 64 KiB (`WS_MAX_PAYLOAD`, `:6`); token bucket 30 msg/s → fecha **1008** (`rate_limited`, `:433-453`); ping/pong do servidor a cada 30 s, sem pong encerra (`:319-346`); backpressure: fila > 1 MiB descarta frame; 5 quedas (ou > 4 MiB) → fecha **1013** (`backpressure`, `:111-159`).

**Cliente → servidor** (3 tipos, `ws.js:243-294`):

| Frame | Efeito | Resposta |
|---|---|---|
| `{"type":"subscribe","campaignId":"…"}` | Exige membership (qualquer papel); entra na sala e fica presente | `{type:'subscribed',campaignId}` + snapshot `{type:'presence',…}`; broadcast de presença se foi o 1º socket; sem membership → `{type:'error',code:'forbidden'}` |
| `{"type":"unsubscribe","campaignId":"…"}` | Sai da sala; se último socket do usuário, broadcast `presence` | — |
| `{"type":"ping"}` | — | `{type:'pong'}` |
| outro/inválido | — | `{type:'error',code:'invalid_message'}` |

**Servidor → cliente** (4 tipos + fechamentos codados acima): `{type:'subscribed'}`, `{type:'presence', campaignId, userId, online:[{userId,role}]}` (snapshot ao entrar; transição online/offline; hub fechando → lista vazia com `userId:''`, `ws.js:547-555`), `{type:'event', event:<DTO>}`, `{type:'pong'}`, `{type:'error', code}` (`ws.js:248-293`, `:486-545`).

**Audiência do `event`:** cada `publish` revalida sessão+membership de todos os sockets da sala numa consulta única (`ws.js:462-484`, `:498-545`): sessão revogada/ausente → fecha 4401 e não entrega; sem papel → não entrega; `visibility:'gm'` → só GM; sussurro → só o par (`canReadEvent`, `events.js:105-114`); handout de nota `gm_only` → `excerpt:''` para jogador (frame serializado 1× por papel, `ws.js:536-544`). Publicação só após o commit nas rotas (ex.: `rolls.route.js:141-143`, `events.route.js:145-146`).

**Retomada:** `event.id` é `AUTOINCREMENT` global; o cliente guarda `lastSeq` e ao (re)conectar chama `GET …/events?after=<lastSeq>` (histórico) ou abre com `?tail=1&limit=100` (`events.js:116-193`; risco aceito SEC B-05 em `events.js:94-104`: lacunas entre ids visíveis revelam existência/timing de eventos invisíveis, nunca conteúdo). Presença é derivada dos sockets vivos, zero persistência, múltiplos sockets contam 1 (`ws.js:82-88`, `:182-213`).

## 9. Divergências código × contrato (`contrato-api.md`)

Conferência linha a linha das seções 1–5 do contrato contra o código atual. **Em todos os itens, o código é quem está certo** (é o que roda); a correção recomendada é atualizar o contrato (drift completo em `docs/auditoria-drift.md`).

| # | Contrato diz | Código faz | Quem está certo |
|---|---|---|---|
| K1 | `contrato-api.md:32` “Rotas herdadas (70)” mas `:4` “69 herdadas + 6 novas = 75” | 75 rotas registradas (18 arquivos de rota versionados) | Código/`:4`; o título `:32` é erro interno do contrato (69+1 troca autenticada contada à parte em §2.17) |
| K2 | `contrato-api.md:5` evidências relativas ao repo **original** (`C:\...\mestral-rpg-app\`) | Código atual vive em `app/server/src/` deste repo | Código; trocar a base das evidências para `app/server/src/…` |
| K3 | `contrato-api.md:45` e `:212` listam `POST /api/auth/change-password` **duas vezes** (§2.1 e §2.17) | Rota única (`password-change.route.js:24-41`) | Código; remover a duplicidade do contrato |
| K4 | `contrato-api.md:299` nota/teste de idempotência do `skip-turn` como “solução da Fase B” hipotética | Implementado: prefixo `skip-` validado (`combat.route.js:98-105`) + índice único parcial (`013-…sql:52-53`) | Código; contrato pode virar afirmação (sem “?”) |
| K5 | `contrato-api.md:214` “tabela `password_resets` permanece só como histórico da migração 012” | Verdade no código: sem `password-reset*.js` em `app/server/src/`; só a migração 012 | Código; contrato ok — registrado porque `seguranca.md`/`arquitetura.md` ainda citam o fluxo como vivo (drift D2/D3) |

Fora essas, payloads, erros, audiência e frames do contrato batem com o código nas 75 rotas do núcleo + WS conferidos (incl. estrito Zod, `issues` só em `PUT /sheet` — `sheets.route.js:72-80` — e limites `bodyLimit` por rota). As **13 rotas do auth v2** foram acrescentadas em **§10** (conferência de 31/12/2026 contra `app/server/src/routes/` e `app/server/test/contrato-rotas.test.js`).

## 10. Auth v2 e conta (13 rotas novas — atualização 31/12/2026)

> O núcleo acima foi gerado em 30/12/2026 (75 rotas). O **auth v2** (U4/U5/FIX-W1, ADR-0016…0023, migração `014-auth-v2.sql`) acrescentou **13 rotas** = **88 rotas HTTP** registradas (`app/server/test/contrato-rotas.test.js:12-105`; 20 arquivos `.route.js`). Fora da contagem ficam 2 rotas de teste do mailer stub (`GET`/`DELETE /api/test/mail-outbox`, `test-support.route.js:15-37`) registradas só em `NODE_ENV=test/e2e`. Detalhe normativo: `app/docs/fase-b/auth-v2/contrato-auth.md` §3.

Legenda de auth como no topo; **pública** = sem sessão + `Origin` nas escritas.

| Método | Caminho | Auth | Payload / resposta | Erros | Código |
|---|---|---|---|---|---|
| POST | `/api/auth/set-password` | auth + Origin + reautenticação (`credential` Google fresco ou `token` de e-mail) | `{newPassword 10–200, credential? 100–8192, token? 20–200}` → `200 {user}` + cookie novo; só quando `hasPassword=false` | `400`, `401 reauth_required`/`google_token_invalid`, `403`, `409 password_set`, `429`, `503 google_unavailable` | `auth.route.js:729` |
| POST | `/api/auth/register` | pública + Origin | `{name 2–80, email, password 10–200}` → sempre `202 {status:'link_sent'}` (sem cookie; envia `verify_email` 24 h ou `existing_account`) | `400`, `403`, `429`, `503 mail_unavailable` | `auth.route.js:384` |
| POST | `/api/auth/register/resend` | pública + Origin | `{email}` → sempre `202 {status:'link_sent'}` | `400`, `403`, `429`, `503 mail_unavailable` | `auth.route.js:395` |
| POST | `/api/auth/verify-email` | pública + Origin | `{token 20–200}` → `200 {user}` + cookie; ativa a conta e zera `password_hash` se pendente | `400`, `403`, `410 link_invalid`, `429` | `auth.route.js:406` |
| POST | `/api/auth/forgot-password` | pública + Origin | `{email}` → sempre `202 {status:'link_sent'}` (token `password_reset` 30 min se conta verificada) | `400`, `403`, `429`, `503 mail_unavailable` | `auth.route.js:454` |
| POST | `/api/auth/reset-password` | pública + Origin | `{token 20–200, newPassword 10–200}` → `200 {status:'password_changed'}` sem cookie; revoga **todas** as sessões | `400`, `403`, `410 link_invalid`, `429` | `auth.route.js:524` |
| GET | `/api/auth/reset-password/:token/verify` | pública (leitura, sem Origin) | — → **sempre `200`** `{valido:true}` ou `{valido:false, motivo:'invalido'\|'expirado'\|'usado'}`; não consome o token | `429` (20/min IP + 20/min token) | `auth.route.js:562`; `auth-tokens.js` |
| POST | `/api/auth/google` | pública + Origin | `{credential 100–8192, nonce? 16–256}` (ID token GIS) → `200 {user, created, linked}` + cookie; anti-replay | `400`, `401 google_token_invalid`, `403 google_email_unverified`, `403 forbidden`, `429`, `503 google_unavailable` | `auth.route.js:586`; `google-auth.js` |
| GET | `/api/auth/account/impact` | auth | — → `{user, onlyUser, memberships:[{campaignId,name,role,status,memberCount,willDeleteCampaign,transferCandidates,myCharacters}]}` | `401`, `429` | `account.route.js:68` |
| POST | `/api/auth/account/delete` | auth + Origin + senha ou reautenticação | `{confirm:'EXCLUIR', password?/email?/credential?/token?, transfers? ≤50}` → `200 {deletedAt, emailSent}` + limpa cookie; transação única | `400`, `401 invalid_credentials`/`email_mismatch`/`reauth_required`/`google_token_invalid`, `403`, `409 transfer_required`/`transfer_invalid`/`membership_changed`, `429`, `503` | `account.route.js:76`; `account-delete.js` |
| POST | `/api/campaigns/:campaignId/invites/:inviteId/resend` | GM | sem corpo → `200 {invite, emailSent, resendAvailableAt}`; rotaciona o token (link anterior → `404 invite_invalid`) | `403`, `404 not_found`, `409 invite_not_pending`, `429`, `503 mail_unavailable` | `invites.route.js:346` |
| POST | `/api/campaigns/:campaignId/transfer-gm` | GM | `{toUserId uuid, leave?}` → `200 {campaign, members, left}`; alvo vira `gm`, chamador vira `player` (ou sai se `leave`) | `400`, `403`, `404 campaign_not_found`/`not_found`, `429` | `campaigns.route.js:269` |
| DELETE | `/api/campaigns/:campaignId/memberships/me` | membro | — → `204`; GM precisa transferir antes; personagens/fichas ficam | `403`, `404 campaign_not_found`, `409 gm_must_transfer`, `429` | `campaigns.route.js:333` |

Rotas existentes que mudaram de contrato no auth v2 (detalhe em `contrato-auth.md` §3.1–§3.6 e §3.16–§3.22): `GET /api/auth/status` passa a expor `{setupRequired, providers:{google,email}}` (`auth.route.js:306-315`); `POST /api/auth/setup` fica **deprecado** (ainda existe para 0 usuários, `:317`); `POST /api/auth/login` ganha `403 email_not_verified` (`:330`); `GET /api/auth/me` devolve `{id,email,name,hasPassword,hasGoogle}` (`auth.js:119-141`); `POST /api/auth/change-password` ganha `409 password_not_set`; convite cria com `email`/`note`/`expiresInDays` e sem `token` na resposta (`invites.route.js`), `GET /api/invites/:token` ganha `inviterName`/`emailMasked`/`legacyLinkOnly` e `POST /api/invites/:token/accept|join` devolvem `403 invite_email_mismatch` quando o e-mail diverge.

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\` → as **88 rotas** (20 arquivos; linha de cada rota na tabela; §10 = auth v2).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` → contrato normativo do auth v2 (§3.1–§3.26), conferido rota a rota em §10.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\contrato-rotas.test.js` → lista das 88 rotas registradas no Fastify.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\ws.js` · `events.js` · `access.js` · `auth.js` · `concurrency.js` · `request-id.js` · `write-limit.js` → WS, audiência, authz, sessão, conflito, idempotência, rate limit.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` → contrato B1 confrontado (§9).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\config.js` · `passwords.js` · `catalog-license.js` · `rulesets\dnd5e-2024\srd.js` → limites, senha, licença, condições.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\operacao\runbook.md` → operação do Fly (health/métricas em produção).
