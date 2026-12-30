# Segurança da Fase B — autorização, audiências, sessão e limites (B5)

- **Card:** B5 · **Data:** 2026-12-29 · **Escopo:** app reconstruído em `app/` (`server/`, `web/`, `docs/fase-b/`), `ux/00`, ADRs em `decisoes/`.
- **Tipo de revisão:** leitura de código + suítes + `npm audit`. **Nenhum código de aplicação foi alterado** — só este documento.
- **Convenção de evidência:** caminhos relativos a `C:\Users\jonna\Documents\mestral-rpg-ui-driven\` — código do app em `app/server/...` e `app/web/...`; contrato em `app/docs/fase-b/...`; ADRs em `decisoes/...`. O original `mestral-rpg-app` foi lido **somente** em `docs/adr/` (permitido) e citado pelo caminho completo quando usado.
- **Classificação:** **Bloqueador** (impede aprovar), **Atrito** (corrigir antes de uso compartilhado/produção, não bloqueia o fluxo feliz), **Polimento** (ajuste de contrato/documentação/defesa em profundidade).
- **Resumo:** 1 Bloqueador · 5 Atrito · 4 Polimento. 76 rotas HTTP + `/ws` + estáticos/PWA revisados; 0 vulnerabilidades no `npm audit`.

---

## 1 · Modelo de ameaças

### 1.1 Ativos

| Ativo | Onde vive | Sensibilidade |
|---|---|---|
| Conta / sessão | `users.password_hash` (argon2id), `sessions.token_hash` (sha256), cookie `mestral_sid` | crítica |
| Convites | `invites.token_hash` (sha256), `expires_at`, `used_at`, `revoked_at` | alta |
| Sussurro (`visibility='whisper'`) | `events.payload_json`, `events.recipient_user_id`; TTL 30 d | alta (par GM↔jogador) |
| Nota `gm_only` | `notes.body` (`visibility='gm_only'`) | alta (só GM) |
| Handout | evento `handout` público com snapshot `{noteId,title,excerpt,noteVisibility}` | média (trecho de `gm_only` é redigido para não-GM) |
| `privateNotes` de NPC | `statblocks.data_json` (biblioteca do GM) | alta (nunca compartilhado) |
| Rolagem privada (`visibility='gm'`) | `events.visibility='gm'`, `rolls.visibility='gm'` | média |
| Export/import | JSON `mestral-campaign` v2 (até 8 MiB; export só GM; sussurros fora) | alta |
| Ficha de outro | `characters.sheet_json` | média (visível a membros; escrita só dono/GM) |
| WebSocket | frames `event` (filtrados por papel/sussurro/handout) e presença | alta (canal ao vivo) |
| Retrato | `uploads` (PNG/JPEG/WebP ≤ 2 MiB) + arquivo em disco | baixa/média |

### 1.2 Superfícies e fronteiras de confiança

| Superfície | Entrada | Fronteira / controle esperado |
|---|---|---|
| Rotas HTTP `/api/*` (76) | corpo JSON (Zod), query, params, cookie de sessão | `requireAuth` → `requireMember`/`requireGm`/dono↔GM; `Origin`+`SameSite` (CSRF); rate limit de escrita |
| WebSocket `/ws` | cookie de sessão no handshake, frames `subscribe`/`unsubscribe`/`ping` | sessão+`Origin` no connect; membership no subscribe; **revalidação por publish** |
| Estáticos (`app/web/dist`) | `/`, `/assets/*`, `/index.html`, `/sw.js`, `/icons/*` | `@fastify/static` com raiz em `dist`; CSP/HSTS/nosniff/X-Frame-Options |
| PWA / cache offline | Service Worker (`sw.js`) + `localStorage` (`mestral.cache.v1.<uid>`, `mestral:outbox:v1`) | cache de leitura escopado por usuário; fila offline; limpeza em logout |
| Import de arquivo | `POST /api/campaigns/import` (8 MiB) | `requireAuth`, schema Zod estrito, tetos por coleção, cota 20/usuário+40/IP por 10 min |
| Upload multipart | `POST …/portrait` (2 MiB, 1 arquivo) | magic bytes + MIME allowlist; `resolveUploadPath` confere prefixo do diretório |

### 1.3 Ameaças priorizadas (STRIDE aplicada ao desenho)

- **Spoofing**: cookie opaco 32 bytes (`server/src/auth.js:89-99,165-173`), httpOnly/SameSite=Lax/Secure em produção (`config.js:37`), token só em hash; argon2id com hash dummy anti-timing (`auth.js:66-87`, `passwords.js:3-13`). Sessão nova a cada login/setup/accept/join/reset — sem fixação por token pré-existente.
- **Tampering/Privilege escalation**: autorização única em `access.js` (`requireMember`/`requireGm`/`canManageOwnedResource`, `access.js:32-73`); role é **por campanha** (`memberships`), e a conta é global — é exatamente essa composição que gera o achado **S-01** (reset de senha) e **S-04** (import cria membership).
- **Repudiation**: log JSON estruturado sem token/senha/corpo (`server/src/app.js:239-261`, `logger.js`), `x-request-id` correlaciona; eventos de domínio no feed.
- **Information disclosure**: filtragem de audiência feita no servidor em SQL (`events.js:128-192`), WS (`ws.js:431-512`), notas (`notes.js:38-56`), handout (`handout.js:36-43`), NPC (`statblock-schema.js:6-25,281-295`), export sem sussurro (`transfer/export.js:232-243`). Resíduos: **S-03**, **S-07**, **S-10**.
- **Denial of service**: body limits (16 KiB padrão/64 KiB/8 MiB), rate limit de escrita por IP/usuário/família (`write-limit.js`), WS token bucket 30/s + backpressure (`ws.js:6-8,106-128,401-421`). Resíduos: **S-05** (health/metrics públicos) e **S-06** (sem teto de sockets WS).
- **Elevation of privilege**: **S-01** (GM de uma mesa assume conta global de um jogador que é GM em outra mesa).
- **Cross-site**: CSRF por `SameSite=Lax` + hook global de `Origin` (`app.js:111-139,195-203`), sem CORS; CSP restritiva sem `unsafe-inline`/`unsafe-eval` (`app.js:116-123`); XSS: React sem `dangerouslySetInnerHTML`/`innerHTML`/`eval` em `web/src`.

---

## 2 · Matriz de autorização (rota × papel × condição)

Conferida contra `app/docs/fase-b/contrato-api.md` §1/§2/§3/§8 e o código (preHandlers/guardas). **Todas as 76 rotas batem com o contrato**; nenhuma rota de campanha é acessível a não-membro (404 `campaign_not_found`) nem tem mutação de GM acessível a jogador (403 `forbidden`).

Legenda: V = visitante (sem sessão) · A = autenticado não-membro · M = membro · D = dono do recurso · G = GM da campanha · B = usuário com papel GM em alguma campanha.

| # | Rota | V | A | M | D/G | G | B | Evidência (papel exigido) |
|---|---|---|---|---|---|---|---|---|
| 1 | `GET /api/auth/status` | ✔ | — | — | — | — | — | `auth.route.js:40` |
| 2 | `POST /api/auth/setup` | ✔ (só 1º usuário) | — | — | — | — | — | `auth.route.js:45-54`; `auth.js:43-64` (transação immediate) |
| 3 | `POST /api/auth/login` | ✔ + Origin; 5/min ip:email | — | — | — | — | — | `auth.route.js:56-71` |
| 4 | `POST /api/auth/logout` | ✔ | — | — | — | — | — | `auth.route.js:73-78`; `auth.js:129-135` |
| 5 | `GET /api/auth/me` | — | ✔ | — | — | — | — | `auth.route.js:80` |
| 6 | `POST /api/campaigns` | — | ✔ | — | — | — | — | `campaigns.route.js:53` |
| 7 | `GET /api/campaigns` | — | ✔ (só as suas) | — | — | — | — | `campaigns.route.js:82-102` |
| 8 | `GET /api/campaigns/:id` | — | 404 | ✔ | — | — | — | `campaigns.route.js:106` |
| 9 | `PATCH /api/campaigns/:id` | — | 404 | 403 | — | ✔ | — | `campaigns.route.js:125` |
| 10 | `DELETE /api/campaigns/:id` | — | 404 | 403 | — | ✔ | — | `campaigns.route.js:153` |
| 11 | `DELETE /api/campaigns/:id/members/:uid` | — | 404 | 403 | — | ✔ (não a si) | — | `campaigns.route.js:183-186` |
| 12 | `GET /api/catalog/search` | — | ✔ | — | — | — | — | `catalog.route.js:43` |
| 13 | `GET /api/catalog/types` | — | ✔ | — | — | — | — | `catalog.route.js:67` |
| 14 | `GET /api/catalog/entries/:type/:index` | — | ✔ | — | — | — | — | `catalog.route.js:75` |
| 15 | `GET /api/catalog/license` | ✔ | ✔ | ✔ | — | — | — | `catalog.route.js:97` |
| 16 | `GET /api/campaigns/:id/characters` | — | 404 | ✔ | — | — | — | `characters.route.js:105` |
| 17 | `POST /api/campaigns/:id/characters` | — | 404 | ✔ | — | — | — | `characters.route.js:121` |
| 18 | `PATCH /api/characters/:id` | — | 404 | 404 (não dono) | ✔ | — | — | `characters.route.js:151,155`; `access.js:69-73` |
| 19 | `DELETE /api/characters/:id` | — | 404 | 404 (não dono) | ✔ | — | — | `characters.route.js:185,189` |
| 20 | `POST …/characters/:id/hp` | — | 404 | 404 (não dono) | ✔ | — | — | `characters.route.js:208,212-218` |
| 21 | `POST …/characters/:id/death-save` | — | 404 | 404 (não dono) | ✔ | — | — | `characters.route.js:264,268-274` |
| 22 | `POST …/characters/:id/death-state` | — | 404 | 403 | — | ✔ | — | `characters.route.js:309` |
| 23 | `GET /api/campaigns/:id/combat` | — | 404 | ✔ | — | — | — | `combat.route.js:167` |
| 24–34 | `POST .../combat` (+from-sheets, roll-initiatives, combatants, conditions, advance, end, skip-turn), `PATCH/DELETE combatants…conditions` | — | 404 | 403 | — | ✔ | — | `combat.route.js:183,261,375,454,539,598,645,726,799,871,935` |
| 35 | `GET /api/campaigns/:id/events` | — | 404 | ✔ (filtrado por papel/sussurro; handout redigido) | — | — | — | `events.route.js:40`; `events.js:128-192` |
| 36 | `POST /api/campaigns/:id/messages` | — | 404 | ✔ | — | — | — | `events.route.js:83` |
| 37 | `POST /api/campaigns/:id/whispers` | — | 404 | ✔ (só par GM↔jogador) | — | — | — | `events.route.js:162,177-182` |
| 38 | `POST /api/campaigns/:id/handouts` | — | 404 | 403 | — | ✔ | — | `handout.route.js:26` |
| 39 | `GET /api/health` | ✔ | ✔ | ✔ | — | — | — | `health.route.js:298` (público por contrato; ver S-05) |
| 40 | `GET /api/metrics` | ✔ | ✔ | ✔ | — | — | — | `health.route.js:306` (público por contrato; ver S-05) |
| 41 | `POST /api/campaigns/:id/invites` | — | 404 | 403 | — | ✔ | — | `invites.route.js:55` |
| 42 | `GET /api/campaigns/:id/invites` | — | 404 | 403 | — | ✔ | — | `invites.route.js:103` |
| 43 | `DELETE …/invites/:inviteId` | — | 404 | 403 | — | ✔ | — | `invites.route.js:120` |
| 44 | `GET /api/invites/:token` | ✔ (prévia) | ✔ | ✔ | — | — | — | `invites.route.js:137-144` |
| 45 | `POST /api/invites/:token/accept` | ✔ + Origin (cria conta) | ✔ | ✔ | — | — | — | `invites.route.js:147-197` |
| 46 | `POST /api/invites/:token/join` | 401 | ✔ (sem membership) | ✔ | — | — | — | `join.route.js:42-96` |
| 47 | `GET /api/campaigns/:id/notes` | — | 404 | ✔ (só `public`) | — | — | — | `notes.route.js:87,90`; `notes.js:38-48` |
| 48 | `GET …/notes/:noteId` | — | 404 | ✔ (404 em `gm_only`) | — | — | — | `notes.route.js:97,100`; `notes.js:50-56` |
| 49 | `POST /api/campaigns/:id/notes` | — | 404 | 403 | — | ✔ | — | `notes.route.js:112` |
| 50 | `PATCH …/notes/:noteId` | — | 404 | 403 | — | ✔ | — | `notes.route.js:160` |
| 51 | `DELETE …/notes/:noteId` | — | 404 | 403 | — | ✔ | — | `notes.route.js:212` |
| 52 | `POST …/members/:uid/password-reset` | — | 404 | 403 | — | ✔ alvo `player` | — | `password-reset.route.js:52,57-61` (**ver S-01**) |
| 53 | `POST /api/auth/password-reset` | ✔ + Origin; 10/min/IP | — | — | — | — | — | `password-reset.route.js:79-103` (`reset_invalid` uniforme) |
| 54 | `POST /api/campaigns/:id/rolls` | — | 404 | ✔ (`visibility:'gm'` → 403) | — | — | — | `rolls.route.js:72,86-88` |
| 55 | `GET /api/campaigns/:id/sessions` | — | 404 | ✔ | — | — | — | `sessions.route.js:48` |
| 56 | `GET …/sessions/:sessionId` | — | 404 | ✔ | — | — | — | `sessions.route.js:57` |
| 57 | `POST /api/campaigns/:id/sessions` | — | 404 | 403 | — | ✔ | — | `sessions.route.js:68` |
| 58 | `PATCH …/sessions/:sessionId` | — | 404 | 403 | — | ✔ | — | `sessions.route.js:115` |
| 59 | `DELETE …/sessions/:sessionId` | — | 404 | 403 | — | ✔ | — | `sessions.route.js:150` |
| 60 | `GET /api/characters/:id/sheet` | — | 404 | ✔ | — | — | — | `sheets.route.js:48,53` |
| 61 | `PUT /api/characters/:id/sheet` | — | 404 | 404 (não dono) | ✔ | — | — | `sheets.route.js:66,69`; `sheets.js:58-60` |
| 62 | `GET /api/statblocks` | — | 403 | 403 (só GM) | — | — | ✔ (dono) | `statblocks.route.js:74-78`; `statblocks.js:45-50` |
| 63 | `POST /api/statblocks` | — | 403 | 403 | — | — | ✔ | `statblocks.route.js:81-84` |
| 64 | `POST /api/statblocks/from-catalog` | — | 403 | 403 | — | — | ✔ | `statblocks.route.js:98-101` |
| 65 | `GET /api/statblocks/:id` | — | 403 | 403 | — | — | ✔ (só dono) | `statblocks.route.js:124-130` |
| 66 | `PUT /api/statblocks/:id` | — | 403 | 403 | — | — | ✔ (só dono) | `statblocks.route.js:133-141` |
| 67 | `DELETE /api/statblocks/:id` | — | 403 | 403 | — | — | ✔ (só dono) | `statblocks.route.js:151-156` |
| 68 | `POST /api/statblocks/:id/duplicate` | — | 403 | 403 | — | — | ✔ (só dono) | `statblocks.route.js:161-169` |
| 69 | `GET /api/campaigns/:id/statblocks` | — | 404 | ✔ (projetado) | — | — | — | `statblocks.route.js:185`; `statblocks.js:141-165` |
| 70 | `PUT …/statblocks/:id/share` | — | 404 | 403 | — | ✔ + dono do NPC | — | `statblocks.route.js:191-197` |
| 71 | `DELETE …/statblocks/:id/share` | — | 404 | 403 | — | ✔ + dono do NPC | — | `statblocks.route.js:210-216` |
| 72 | `GET /api/campaigns/:id/export` | — | 404 | 403 | — | ✔ | — | `transfer.route.js:20-22` |
| 73 | `POST /api/campaigns/import` | — | ✔ (cria mesa própria) | ✔ | — | — | — | `transfer.route.js:49-51` (**ver S-03, S-04**) |
| 74 | `POST …/characters/:id/portrait` | — | 404 | 403 (não dono) | ✔ | — | — | `uploads.route.js:22-39` |
| 75 | `GET /api/uploads/:uploadId` | — | 401/404 | ✔ (membro da campanha do upload) | — | — | — | `uploads.route.js:84-92` |
| 76 | `DELETE …/characters/:id/portrait` | — | 404 | 403 (não dono) | ✔ | — | — | `uploads.route.js:112-130` |

### 2.1 WebSocket (`/ws`) e audiências

| Evento / ação | Visitante | Auth | Membro | GM | Evidência |
|---|---|---|---|---|---|
| Handshake | close 4401 (sem cookie válido) ou 4403 (`Origin` ≠ `Host`) | ✔ | ✔ | ✔ | `ws.js:353-384` |
| `subscribe` | 4401 | erro `forbidden` (sem membership) | ✔ | ✔ | `ws.js:251-257` |
| `event` `visibility='public'` | — | — | ✔ | ✔ | `ws.js:496-511` |
| `event` `visibility='gm'` (rolagem privada) | — | — | ✘ | ✔ | `ws.js:498` |
| `event` `visibility='whisper'` | — | — | só ator/destinatário | só se membro do par (**GM não vê sussurro alheio**) | `ws.js:499-503`; `events.js:105-114` |
| `event` `handout` de nota `gm_only` | — | — | ✔ com `excerpt:''` | ✔ com trecho | `ws.js:504-510`; `handout.js:36-43` |
| Revogação de sessão/membership | — | — | corte no próximo `publish` (4401 ou omissão) | idem | `ws.js:431-495` |
| Presença | — | — | ✔ (só quem tem role atual) | ✔ | `ws.js:177-204` |

**Conclusão da matriz:** o servidor é a fronteira; a filtragem de audiência (papel, par do sussurro, redação de handout) está em SQL e no `publish`, não no cliente (`web` apenas filtra apresentação). Nenhuma rota diverge do contrato. Os desvios encontrados são de **escopo adicional** (S-01, S-03, S-04) e de **superfície operacional** (S-05, S-06, S-02, S-07, S-08, S-09, S-10).

---

## 3 · Achados

### S-01 · Reset de senha delegado ao GM permite tomada de conta global (cross-campanha) — **Bloqueador**

- **Evidência:** `app/server/src/routes/password-reset.route.js:50-77` (GM gera o token para um `player` da própria mesa; `:61`), `app/server/src/routes/password-reset.route.js:79-103` (rota pública consome `{token, password}` e faz `setSessionCookie` em `:101`), `app/server/src/password-reset.js:77-113` (consome com a senha **escolhida por quem chama**, marca uso único, revoga todas as sessões do alvo e abre uma nova). O próprio ADR da origem reconhece que "a conta continua global" e que "um GM não gera código para outro GM" (`C:\Users\jonna\Documents\mestral-rpg-app\docs\adr\0002-identidade-conta-unica-e-reset-delegado.md:62-65`), mas o papel é **por campanha** (`memberships`), então a premissa não se sustenta.
- **O que está errado:** a autorização do reset é de campanha (`requireGm` + alvo `player` naquela mesa), mas o efeito é de **identidade global**. Nada exige que a própria vítima digite o código ou escolha a senha: o GM recebe o token em claro e pode consumi-lo imediatamente com uma senha própria.
- **Cenário de abuso:** atacante é GM da mesa A; a vítima é `player` em A e **GM** da mesa B (ou membro de B). Atacante chama `POST /api/campaigns/A/members/<vítima>/password-reset`, recebe o token (`:69-75`), chama `POST /api/auth/password-reset` com `{token, password: "senha-do-atacante"}` e sai com cookie de sessão da vítima. A troca revoga as sessões antigas da vítima (encobre a invasão) e dá ao atacante acesso de GM a B — export, notas `gm_only`, convites, tudo.
- **Correção sugerida (mínima):** retirar a geração por terceiro. Substituir por **troca autenticada de senha do próprio usuário** (`POST /api/auth/change-password` com senha atual + nova) ou, se o fluxo delegado for mantido, exigir **confirmação dentro da sessão do alvo** (o código só abre a tela; o alvo autenticado aprova) — nunca permitir que o mesmo ator gere e consuma. Enquanto isso não muda, limitar o alvo a usuários sem papel `gm` em nenhuma campanha — mitigação parcial, ainda permite tomar contas de jogadores globais.

### S-02 · Fila offline (outbox) é global, não por conta, e sobrevive à expiração de sessão — **Atrito**

- **Evidência:** `app/web/src/outbox.js:5` (chave única `mestral:outbox:v1`), `:12-25` (leitura/gravação sem `userId`); `app/web/src/context/AuthContext.jsx:58-70` (handler de 401 só zera o usuário; **não** chama `limparFila`/`limparCacheLocal`) vs `:73-81` (só o `sair` explícito limpa fila/cache/Cache Storage); `app/web/src/App.jsx:130-136` (mesmo handler duplicado, também sem limpeza); `app/web/src/context/CampaignContext.jsx:209-236` (o dreno envia todos os itens da fila da campanha com o cookie da sessão **atual**; só compara `item.campaignId !== cid`); `app/web/src/screens/Mesa.jsx:107` (a UI até filtra por `autorId`, mas o dreno não).
- **O que está errado:** a fila guarda sussurros/mensagens/rolagens em `localStorage` sem escopo de conta e o replay não valida o dono do item. O logout limpa, mas a **expiração de sessão (401)** não.
- **Cenário de abuso:** tablet compartilhado na mesa. Jogador A fica offline, enfileira um sussurro para o GM; a sessão de A expira (401 → volta para `/entrar`, fila intacta). Jogador B faz login no mesmo navegador e abre a mesma campanha: `drenar()` envia o sussurro de A **usando o cookie de B** (autoria errada; conteúdo de A já estava legível no `localStorage` e o `requestId` de A é reaproveitado). Se B não for membro, o item é descartado como 4xx sem nunca chegar ao destinatário.
- **Correção sugerida (mínima):** prefixar a chave por conta (`mestral:outbox:v1.<userId>`), gravar/checar `autorId` em `lerFila`/`drenarFila`/`enfileirar` (descartar item de outro usuário), e limpar fila + `limparCacheLocal` + `CLEAR_CACHES` também no caminho 401.

### S-03 · Idempotência sem escopo de dono em `POST /api/campaigns` e `POST /api/campaigns/import` — **Atrito**

- **Evidência:** `app/server/src/routes/campaigns.route.js:59-65` (`SELECT id FROM campaigns WHERE request_id = ?` e devolve `toCampaign` de quem tiver aquele `request_id`), `app/server/src/routes/transfer.route.js:61-67` (mesma consulta sem dono → devolve `{campaignId, deduped:true}` alheio); índice global `CREATE UNIQUE INDEX idx_campaigns_request ON campaigns(request_id)` em `app/server/migrations/010-request-idempotency.sql:9`; o cliente gera UUID aleatório (`app/web/src/api.js:17-22`).
- **O que está errado:** o contrato exige escopo `(dono, escopo, request_id)` (`app/docs/fase-b/contrato-api.md:21`), mas as duas rotas buscam só por `request_id` global — violação de tenancy em consulta de idempotência.
- **Cenário de abuso:** (a) vazamento entre contas: se o `requestId` de A vazar (ou for customizado via `x-request-id`), B chama `POST /api/campaigns` com o mesmo id e recebe `{campaign:{id,name,system,status,createdAt}}` de A; com `requestId` de import, recebe o `campaignId` da campanha de A. (b) Griefing: quem registrar primeiro um id pré-escolhido "ocupa" o id para a outra conta (o índice é global). Exploração prática exige conhecer/colidir o id (UUIDv4), por isso **Atrito** e não Bloqueador.
- **Correção sugerida (mínima):** restringir a busca à participação do chamador (`JOIN memberships m ON m.campaign_id = c.id AND m.user_id = ?`) nas duas rotas; ou trocar o índice por `(user_id, request_id)` (exige migração) mapeando o criador.

### S-04 · Import adiciona usuários existentes como membros sem consentimento e serve de oráculo de e-mail — **Atrito**

- **Evidência:** `app/server/src/transfer/import.js:87-118` (`resolveUser(email)` busca qualquer usuário do banco e insere `memberships` com papel `'player'`), `:354-365` (`summary.members` conta quantos e-mails existiam); `app/server/src/transfer/schema.js:42-46` (membros por e-mail, até 500); rota aberta a qualquer autenticado (`transfer.route.js:49-51`).
- **O que está errado:** a única porta de entrada de membro numa mesa deveria ser convite/aceite (`invites`/`join`). O import cria vínculo direto por e-mail, sem aceite do usuário, e devolve a contagem de e-mails que existem no sistema.
- **Cenário de abuso:** qualquer conta autenticada importa um JSON com até 500 e-mails de terceiros; todos os que têm conta **viram membros da campanha do atacante** (aparece em `GET /api/campaigns` deles; podem ser alvo de sussurro GM→jogador e ter personagens atribuídos). Variando a lista, `summary.members` revela quais e-mails têm conta (enumerador). Não dá acesso à campanha da vítima, por isso **Atrito**.
- **Correção sugerida (mínima):** no import, **não inserir memberships** para terceiros: o importador é o único GM; `members` do arquivo serve só para mapear `ownerEmail` de personagens já membros (ou fica sem dono / importador assume); remover `membersInserted` do `summary` ou contá-lo só como "ignorados".

### S-05 · `/api/health` e `/api/metrics` públicos, sem limite de leitura, e `/api/health` escreve em disco/abre `BEGIN IMMEDIATE` por requisição — **Atrito**

- **Evidência:** `app/server/src/routes/health.route.js:40-53` (`BEGIN IMMEDIATE` + `ROLLBACK`), `:23-38` (cria/apaga `.health-write-probe-<pid>` em `DATA_DIR`), `:119-156` (o corpo inclui `schemaVersion`, `lastBackupAt`, `dbBytes/walBytes`), `:297-310` (as duas rotas são públicas); `app/server/src/app.js:199-215` e `app/server/src/write-limit.js:33-38` (o limitador só age em `POST/PUT/PATCH/DELETE`; GET nunca é limitado).
- **O que está errado:** endpoints de sonda não autenticados executam escrita real e lock de escrita SQLite a cada chamada, sem nenhuma cota. A exposição de metadados operacionais já está documentada como risco aceito (`health.route.js:176-178`; `contrato-api.md:200-205`), mas o custo por request não.
- **Cenário de abuso:** rajada anônima de `GET /api/health` obriga I/O de arquivo e `BEGIN IMMEDIATE` em série; com escritas concorrentes da mesa, aumenta `SQLITE_BUSY`/erros 500 e consumo de CPU/disco. `GET /api/metrics` expõe versão de migração, tamanho do banco e último backup para reconhecimento.
- **Correção sugerida (mínima):** cachear o resultado do health por alguns segundos (ou exigir `HEALTH_TOKEN`/rede interna no Fly para `/api/metrics`), e aplicar limite por IP também em GET/POST de `/api/health` e `/api/metrics` (ou expor só leitura de estado sem probe de escrita a cada chamada).

### S-06 · Sem teto de conexões WebSocket por usuário/sessão/IP — **Atrito**

- **Evidência:** `app/server/src/ws.js:67` (`clients = new Set()`), `:351-395` (handshake valida só cookie + Origin; não conta sockets por usuário/IP), `:401-421` (rate limit é por mensagem na conexão, 30/s), `:454-464` (`publish` percorre todos os sockets da sala) e `:106-128` (backpressure só atua depois de frames acumulados > 1 MiB).
- **O que está errado:** não há limite de conexões simultâneas por sessão/usuário/IP; o handshake autenticado é barato e ilimitado.
- **Cenário de abuso:** um membro abre milhares de sockets `/ws` (mesmo cookie) — consome FDs/memória do processo e aumenta o custo de cada `publish` da sala (cada socket é iterado e, no limite, recebe frame serializado + `ws.send`). O backpressure não evita o custo de manter sockets ociosos.
- **Correção sugerida (mínima):** limitar sockets por usuário/sessão (ex.: 5–10) e por IP no `connection` (fechar o mais antigo com código próprio, ex.: 4408, e contar); opcionalmente contar conexões por IP no limitador compartilhado.

### S-07 · Cache do SW e cache local de leitura sobrevivem à expiração de sessão (só logout limpa); escopo do SW nasce `anon` — **Polimento**

- **Evidência:** `app/web/src/context/AuthContext.jsx:58-70` e `app/web/src/App.jsx:130-136` (caminho 401 não chama `limparCacheLocal`, `limparFila` nem envia `CLEAR_CACHES`), contra `AuthContext.jsx:73-81` (logout limpa os três); `app/web/sw/sw-template.js:15-16` (`let escopo='anon'`, `cacheApiAtual` derivado dele até o primeiro `SET_SCOPE`) e `:30-46` (só limpa caches de API no `SET_SCOPE`/`CLEAR_CACHES`); `app/web/src/pwa.js:42-48`.
- **O que está errado:** respostas privadas de leitura (feed com sussurros do participante, fichas, notas públicas) ficam no Cache Storage sob `mestral-api-<uid>-<versão>`, e `localStorage` sob `mestral.cache.v1.<uid>`. A expiração de sessão deixa esses dados no aparelho sem limpeza (o logout limpa, o 401 não). Se o worker for encerrado e reiniciado, o escopo volta a `anon` até a próxima mensagem `SET_SCOPE`.
- **Cenário de abuso:** aparelho compartilhado; sessão de A expira (ou A fecha o navegador sem logout); outra pessoa inspeciona Cache Storage/devtools e lê dados de A até o próximo login de outra conta. Não há serviço de dados de A para B pelo app (o cache é escopado e apagado na troca), por isso **Polimento**.
- **Correção sugerida (mínima):** no handler de 401, executar a mesma limpeza do logout (`limparCacheLocal`, `limparFila`, `CLEAR_CACHES`); no SW, persistir o escopo (ex.: `IndexedDB`/`caches` marcador) ou não cachear API enquanto `escopo==='anon'`.

### S-08 · Contrato/ADR descrevem código de reset de "6 chars"; a implementação emite 43 chars — **Polimento**

- **Evidência:** `app/docs/fase-b/contrato-api.md:211` ("token em claro só aqui; 6 chars"), `decisoes/ADR-0011-sessao-auth.md:13,21` ("código de 6 chars/30 min"); `app/server/src/password-reset.js:38` (`randomBytes(32).toString('base64url')` → 43 chars, 256 bits); `app/docs/fase-b/arquitetura.md:222` repete "6 chars".
- **O que está errado:** divergência de documentação (a implementação é mais forte que o documento; entropia 256 bits). Quem implementar cliente/validação pelo contrato pode limitar o campo a 6 caracteres e quebrar o fluxo.
- **Cenário de abuso:** nenhum direto (não reduz segurança); risco operacional/integração.
- **Correção sugerida (mínima):** atualizar os três textos para "token opaco base64url de 43 caracteres (256 bits)" — ou, se o produto exige código curto de digitação, mudar a implementação para PBKDF2 + código de 6 chars com rate limit (não recomendado).

### S-09 · Schemas Zod não estritos aceitam chaves extras em silêncio em várias rotas — **Polimento**

- **Evidência:** `app/server/src/routes/auth.route.js:16-25` (`setup`/`login` `z.object`), `campaigns.route.js:11-23`, `invites.route.js:17-27`, `password-reset.route.js:21-33`; contra o contrato "validação estrita, chave extra → 400" (`app/docs/fase-b/contrato-api.md:16`) e as rotas que já usam `strictObject` (`rolls.route.js:13`, `notes.route.js:31`, `handout.route.js:15`, `join.route.js:11-21`, `characters.route.js:28-51`, `combat.route.js:37` etc.).
- **O que está errado:** campo extra é descartado silenciosamente nessas rotas (não 400), divergindo do contrato e da postura "fail closed".
- **Cenário de abuso:** hoje sem efeito explorável (os campos são lidos explicitamente, não há spread do corpo); risco de mass-assignment futuro e de confusão em auditoria.
- **Correção sugerida (mínima):** trocar por `.strict()` nesses schemas (ou registrar a exceção no contrato §1).

### S-10 · Import localiza retrato por fingerprint global, sem escopo de campanha/dono — **Polimento**

- **Evidência:** `app/server/src/transfer/import.js:126-132` (`SELECT … FROM uploads WHERE sha256 = ? AND size = ? AND mime = ?` sem `campaign_id`/`created_by`), `:141-171` (copia o arquivo de `source.storagePath` para a campanha do importador e cria linha própria).
- **O que está errado:** a referência opaca `{mime,size,sha256}` do import resolve contra **qualquer** upload do banco; quem importa recebe uma cópia do arquivo mesmo sem pertencer à campanha de origem.
- **Cenário de abuso:** atacante obtém `sha256`/`size`/`mime` de um retrato de outra campanha (só aparece no export do GM daquela mesa, ou se o atacante já era membro de uma mesa onde o retrato foi exportado/compartilhado) e importa um JSON com `portrait` apontando para esse hash: recebe o arquivo. Exige conhecimento prévio do hash; impacto baixo.
- **Correção sugerida (mínima):** restringir o lookup a uploads de campanhas do próprio usuário (`WHERE created_by = ?` ou `JOIN memberships ON role='gm'`), ou exigir que o importador envie o arquivo como upload próprio.

---

## 4 · Controles verificados e conformes (com evidência)

| Tema | Resultado | Evidência |
|---|---|---|
| Sessão: cookie | `HttpOnly; SameSite=Lax; Secure` em produção; `Path=/`; `Max-Age=30d`; logout revoga e limpa cookie | `server/src/auth.js:165-182`; `config.js:37-38` |
| Sessão: token/expiração/fixação | token 32 bytes aleatórios, só SHA-256 no banco; `expires_at` absoluto (30 d); sessão nova em todo login/setup/accept/join/reset; sem reciclagem de id; sessão revogada rejeitada em `getSessionUser` | `auth.js:89-127`; `ws.js:24-29,356`; `housekeeping.js:30-41` |
| Login | argon2id (19 MiB, t=2), hash dummy anti-timing, 5/min por `ip:email` (+ 30/min por IP default do limitador), `Retry-After` | `passwords.js:1-20`; `auth.js:66-87`; `auth.route.js:38,60-65`; `ratelimit.js:13-81` |
| CSRF | `SameSite=Lax` + hook global de `Origin` em todo `POST/PUT/PATCH/DELETE /api/*` (em produção, `Origin` ausente → 403) + rotas públicas revalidam `isOriginAllowed`; sem CORS | `app.js:111-139,195-203`; `auth.js:11-23`; `auth.route.js:46,57`; `invites.route.js:148`; `password-reset.route.js:80`; `join.route.js:46` |
| IDOR / autorização | política única em `access.js`; 76 rotas conferidas (matriz §2); não-membro → 404 `campaign_not_found`; recurso com dono fora do alcance → 404 `not_found`; testes de autorização verdes | `access.js:20-73`; `app/server/test/authorization-audience.test.js` |
| WS: auth e audiência | sessão+Origin no connect; membership no subscribe; sweep de sessão+role a cada publish; `visibility='gm'` só GM; sussurro só o par; handout redigido por papel; sessão revogada → 4401; sem cache entre eventos | `ws.js:353-384,251-257,431-512`; `events.js:105-114` |
| Sussurro | só par GM↔jogador (jogador↔jogador e GM↔GM → 403; a si mesmo/não-membro → 400); nunca em `messages`; fora do export; TTL 30 d no housekeeping; filtro SQL e WS com a mesma matriz | `events.route.js:160-182`; `events.js:148-150`; `ws.js:499-503`; `transfer/export.js:232-243`; `housekeeping.js:115-133` |
| `gm_only` / handout | nota `gm_only` não lista/lê para jogador (404) e não gera evento; handout carrega só snapshot ≤280 chars; trecho de `gm_only` trocado por `''` para não-GM em histórico, `tail` e WS | `notes.js:38-56`; `notes.route.js:90,100,141-149`; `handout.js:12-43`; `events.js:155`; `ws.js:504-510` |
| `privateNotes` de NPC | fora de `SHAREABLE_FIELDS`; `projectStatblock` só whitelist; lista da campanha projeta para todos; export leva o documento completo só para o GM dono (o único GM da campanha) | `statblock-schema.js:6-25,281-295`; `statblocks.js:141-165`; `statblocks.route.js:191-216` |
| Rolagem privada | `visibility:'gm'` exige GM (403 para jogador); evento `gm` filtrado no SQL (jogador não vê em histórico/tail) e no WS | `rolls.route.js:86-88`; `events.js:141-143`; `ws.js:498` |
| Injeção SQL | todos os valores via `?`; SQL dinâmico só com literais internos/colunas whitelisted (`notes.js:87-121`, `sessions.js:53-74`, `combat.js:300-324`, `request-id.js:98-120`); nenhuma concatenação de entrada | varredura de `prepare(` (11 ocorrências dinâmicas, todas com fragmentos fixos) |
| Zod | JSON validado com Zod 4 em todas as rotas de escrita; `invalid_input` 400; limites por campo; import com `strictObject` e tetos por coleção (500 membros … 50 000 eventos) | rotas em §2; `transfer/schema.js:34-267`; `transfer/format.js:19-34` |
| XSS | React 19 sem `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` (varredura vazia); CSP `default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`; `index.html` só tem scripts externos (`/tema.js`, `/src/main.jsx`) e sem `style=` inline; links externos com `rel="noopener noreferrer"` | `app.js:116-123`; `app/web/index.html:15,64`; `Campanha.jsx:219` |
| Headers | `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: DENY`, `Content-Security-Policy`, `Strict-Transport-Security` em toda resposta | `app.js:116-123,218-237` |
| Convites | token 256 bits aleatório, só SHA-256 no banco, emissão única, expiração 1–168 h (padrão 72), revogação por GM, uso único atômico (`immediate`), `/join` idempotente para já-membro, `accept` desfaz usuário em corrida | `invites.route.js:34-48,85-197`; `join.route.js:23-96` |
| Reset de senha (mecânica) | token 256 bits, hash, expiração 5–1440 min (padrão 30), uso único atômico, geração nova revoga anteriores, troca revoga todas as sessões, erro uniforme `404 reset_invalid`, 10/min por IP — **mas ver S-01 (autorização)** | `password-reset.js:30-113`; `password-reset.route.js:46,79-103` |
| Rate limit / limites | escrita 600/min IP + 300/min usuário + 120/min sensível (sussurro/mensagem/rolagem/handout/death-save) + import 20/usuário e 40/IP/10 min; `Retry-After`; body limit 16 KiB padrão, 64 KiB nas rotas grandes, 8 MiB import, 2 MiB retrato, 1 arquivo multipart; WS 30 msg/s e `maxPayload` 64 KiB; backpressure 1 MiB/5 frames → 1013 | `write-limit.js:1-146`; `config.js:5-6,55-61`; `app.js:183-188,311-313`; `ws.js:6-8,106-154,401-421` |
| Estáticos/PWA | `dist` sem `.map`; cache HTTP: `/api` `no-store`, hash `immutable`, HTML/SW/manifest `no-cache`; SW não precacheia `/api`, `/ws`, `sw.js`; cache de leitura escopado por `userId` e apagado em `SET_SCOPE`/`CLEAR_CACHES`; 4xx/5xx não caem no cache; outbox só mensagem/sussurro/rolagem, teto 50 | `app.js:106-158,224-230`; `sw-template.js:11-46,57-65,67-87,114-133`; `outbox.js:1-73`; `find app/web/dist -name '*.map'` vazio |
| Segredos / `.env` | nenhum `.env`, banco, chave, `fly.toml` ou backup versionado; `git ls-files` sem segredos; config só por env (`config.js`) | `git ls-files` filtrado; `.gitignore` (2 linhas de app) + `app/.gitignore` |
| Logs | JSON estruturado; só `request_id`, `user_id`, `campaign_id`, método, rota-template, status, duração, `code`; erro 500 loga `name`/`message`; WS loga ids/contadores; nenhum token/senha/corpo/`privateNotes` | `app.js:239-286`; `logger.js:52-90`; `ws.js:69-78,303-306,358-395` |
| Export/import | export só GM (404 não-membro/403 jogador), `no-store`, 413 se exceder 8 MiB/tetos; sussurros fora; import autenticado, schema estrito, 8 MiB, cota própria, dedupe por conteúdo+importador; criador vira GM | `transfer.route.js:20-104`; `transfer/export.js:50-72,232-243`; `transfer/format.js:19-34`; `transfer/import.js:36-49` |
| Uploads | MIME allowlist + magic bytes (PNG/JPEG/WebP), 2 MiB, 1 arquivo, extensão derivada do MIME, `resolveUploadPath` impede path traversal (`startsWith(root+sep)`), `nosniff`, leitura só por membro da campanha, nome original não vira caminho | `uploads.js:5-41,70-80,92-178`; `uploads.route.js:22-145` |
| Eventos (oráculo) | gaps de id entre visíveis revelam existência/timing (nunca conteúdo/par) — risco aceito e documentado | `events.js:94-104` |

---

## 5 · Riscos aceitos / decisões documentadas (não contam como achado)

- **Sussurro em texto simples no SQLite/backups** com TTL de 30 dias — decisão do dono (`C:\Users\jonna\Documents\mestral-rpg-app\docs\adr\0013-sussurro-em-repouso-ttl-sem-cifra.md`), replicada em `app/docs/fase-b/arquitetura.md:222` e `ux/00:85`.
- **`/api/health` e `/api/metrics` públicos** com agregados/sem PII — risco de informação documentado (`health.route.js:176-178`, `contrato-api.md:200-205`); o achado S-05 é sobre custo/cota, não sobre o conteúdo.
- **`409 email_taken`** no aceite público de convite (enumeração de conta existente) — comportamento herdado e documentado (`contrato-api.md:447,500`; `invites.route.js:158`); mantido para o cliente saber redirecionar para "já tenho conta".
- **`/api/auth/setup` sem rate limit próprio** — só o primeiro usuário entra (transação `immediate`, `auth.js:43-64`); janela de boot de instância vazia é responsabilidade de operação.
- **`trustProxy` só no salto 0** — pressupõe porta interna inacessível fora do proxy do Fly (`app.js:81-91`); documentado.
- **Sessão com TTL fixo de 30 dias, sem timeout de inatividade nem rotação** — decisão ADR-0011 (`decisoes/ADR-0011-sessao-auth.md:19,44`).

---

## 6 · O que foi rodado e o que não deu para verificar

### 6.1 Comandos (workspace `C:\Users\jonna\Documents\mestral-rpg-ui-driven`)

| Comando | Saída resumida |
|---|---|
| `git status --short; git log --oneline -5; git branch --show-current; git remote -v` | working tree limpo; `main`; **sem remote**; HEAD prévio `969ff17 test(qa): matriz de paridade e e2e da fase B` |
| `git ls-files \| grep -iE "\.env\|secret\|key\|pem\|crt\|data/\|\.db\|fly\.toml"` | vazio (nada sensível versionado) |
| `grep -rn "dangerouslySetInnerHTML\|innerHTML\|document.write\|eval(\|new Function" app/web/src app/web/sw app/web/public app/server/src` | nenhuma ocorrência |
| `grep -rn "privateNotes\|private_notes" app/server/src app/web/src` | só na biblioteca do GM (`statblock-schema.js`, `Biblioteca.jsx`); `SHAREABLE_FIELDS` em `statblock-schema.js:6-25` não a inclui |
| `grep -rn "prepare(\`" …` + inspeção das 11 ocorrências dinâmicas | só fragmentos fixos/colunas whitelist; valores por `?` |
| `npm audit --json` em `app/server` e `app/web` (lock único do workspace `app/package-lock.json`, workspaces `server`/`web`) | **0 vulnerabilidades**: info 0, low 0, moderate 0, high 0, critical 0; 212 dependências (prod 86, dev 114, optional 42, peer 11) |
| `npx vitest run test/auth-security.test.js test/authorization-audience.test.js` (em `app/server`) | 2 arquivos, **15/15 testes verdes** (1,38 s) |
| `find app/web/dist -name "*.map"` | vazio (dist sem sourcemaps) |
| Leitura integral/parcelada de: `app.js`, `auth.js`, `access.js`, `ws.js`, `events.js`, `handout.js`, `password-reset.js`, `config.js`, `write-limit.js`, `ratelimit.js`, `uploads.js`, `housekeeping.js`, `logger.js`, `request-id.js`, `dice.js`, `notes.js`, `statblocks.js`, `statblock-schema.js`, `transfer/{export,import,schema,format}.js`, 17 arquivos de rota, `health.route.js`, `web/src/{api,outbox,pwa}.js`, `web/sw/sw-template.js`, `web/src/context/{AuthContext,CampaignContext}.jsx`, `App.jsx`, `Mesa.jsx`, `Campanha.jsx`, `index.html`, `pwa-build.mjs`; docs `contrato-api.md`, `arquitetura.md`, `paridade-escopo.md`, `ux/00`; ADRs `decisoes/ADR-0011` e do original `0002/0005/0013` (somente `docs/adr/`, permitido) | — |
| `grep -n "app\.(get\|post\|put\|patch\|delete)(" -A 3 app/server/src/routes/*.js` | 76 rotas + preHandler/preHandler condizentes com a matriz §2 |

### 6.2 O que **não** deu para verificar

- **Teste dinâmico de intrusão** contra servidor real (HTTP/WS com doutros headers, `Origin` ausente em `NODE_ENV=production`, corrida de convite/import, flood de `/ws`): revisão estática + suítes existentes; não subi instância para PoC de S-01/S-03/S-04/S-05/S-06.
- **Comportamento de `SameSite=Lax` + `Origin` atrás do proxy do Fly** (cabeçalhos reescritos, `X-Forwarded-For` forjado): lido o código (`app.js:81-91,125-139`), não exercitado em ambiente Fly/edge.
- **PWA em navegador real** (persistência do Cache Storage após expiração, restart do SW, offline): inferido pelo código; B4 fez e2e em Chromium do fluxo funcional, não desta borda de cache.
- **Dependências transitivas** além do que o `npm audit` (advisories públicos, lock do workspace) reporta — sem SCA/SAST dedicado (`semgrep`/`osv-scanner` indisponíveis/executados).
- **Revisão de `web/` do original**: proibida pelo card; não comparada paridade de controles com o original além do `docs/adr/` permitido.
- **Cifra em repouso / backup / segredos de operação**: fora do escopo do código (risco aceito documentado, §5).
- **`license`/compliance de dependências**: não avaliado (fora do foco).

---

## 7 · Conclusão

A aplicação reconstruída tem um **núcleo de autorização e audiência sólido**: o servidor é a fronteira (filtro SQL + `publish`), as 76 rotas estão cobertas por `requireAuth`/`requireMember`/`requireGm`/dono↔GM conforme o contrato, CSRF é defesa em profundidade (`SameSite=Lax` + `Origin` global sem CORS), sessão usa cookie opaco httpOnly/SameSite/Secure com token em hash, convites têm 256 bits/expiração/revogação/uso único atômico, WS revalida sessão+papel a cada evento e redige handout por papel, e `npm audit` está limpo (0/212). Nenhuma injeção SQL/XSS/`dangerouslySetInnerHTML` ou segredo versionado foi encontrado.

O **Bloqueador S-01** (reset delegado ao GM ⇒ tomada de conta global entre campanhas) precisa de decisão/correção antes de aprovar; os **Atritos S-02…S-06** (fila offline global, idempotência sem escopo de dono, import criando membership sem consentimento, health/metrics públicos com probe de escrita, ausência de teto de sockets WS) devem entrar em BF/FF; os **Polimentos S-07…S-10** são de limpeza de cache/contrato/schema/import. O card não alterou código de aplicação.

---

## 8 · Correções pós-gate (BF e FF) — status por achado

> O corpo acima é o **snapshot do B5 (pré-correções)**: cita 76 rotas e os arquivos `password-reset.route.js`/`password-reset.js`, removidos no BF. Status após as correções (evidência completa em `evidencia\fase-b\correcoes-backend.md` e `evidencia\fase-b\correcoes-frontend.md`):

| Achado | Classe B5 | Status pós-BF | Evidência |
|---|---|---|---|
| S-01 | Bloqueador | **Corrigido** (BF + FF) | Reset delegado removido (2 rotas + `password-reset.js`); `POST /api/auth/change-password` autenticado com senha atual, revoga todas as sessões, Zod estrito, 120/min. Testes `routes-coverage.test.js` (troca de senha), `contrato-rotas.test.js` (75 rotas). **FF:** `/redefinir-senha` virou «Trocar senha» autenticado (senha atual + nova; `noAuthRedirect` no 401 de senha errada), link de código do mestre saiu de Entrar e o botão/diálogo «Código de redefinição» saiu de Membros; e2e nos dois viewports. |
| S-02 | Atrito | **Corrigido** (FF) | `app/web/src/outbox.js`: chave `mestral:outbox:v1.<userId>`, filtro/descarte por `autorId` em `lerFila`/`salvarFila`/`enfileirar`/`drenarFila`, `limparFilaLegada` para a chave global antiga; `CampaignContext.jsx` lê e drena só a fila do `uid`; testes `outbox.test.js` (S-02/B6) + `auth-401.test.jsx`; e2e offline/401 nos dois viewports. |
| S-03 | Atrito | **Corrigido** (BF) | `campaigns.route.js` + `transfer.route.js`: chave de idempotência escopada por dono (`campaign-<userId>-<requestId>`) + JOIN em `memberships`; `findImportedCampaign(..., userId)`. Teste em `routes-coverage.test.js` (S-03). |
| S-04 | Atrito | **Corrigido** (BF) | `transfer/import.js`: import não cria memberships; `summary.members = 0`, `membersIgnored` sem distinguir existência; importador assume personagens. Teste em `export-import.test.js`. |
| S-05 | Atrito | **Corrigido** (BF) | `health.route.js` cache 5 s (`HEALTH_CACHE_MS`); `write-limit.js`/`config.js` 120/min por IP para health/metrics. Teste `correcoes-seguranca.test.js`. |
| S-06 | Atrito | **Corrigido** (BF) | `ws.js`: 5 sockets/usuário e 50/IP; excedente fecha 4408. Teste `ws.test.js` (S-06). |
| S-07 | Polimento | **Corrigido** (FF) | `AuthContext.jsx`: handler único de 401 faz a limpeza do logout (cache local, fila da conta + legada, ajuda, `CLEAR_CACHES` do SW); handler duplicado de `App.jsx` removido; `sw/sw-template.js`: escopo persistido em `mestral-meta` (`/__escopo__`) e **nada** de `/api` é lido/gravado enquanto `anon`; `pwa.js` reenvia o escopo no `controllerchange`; testes `pwa.test.js` (S-07/B6) + `auth-401.test.jsx`; e2e offline com SW parado + 401 em sessão ativa. |
| S-08 | Polimento | **Corrigido** (BF docs) | Contrato/arquitetura/ADR-0011 atualizados; o token de reset deixou de existir junto com o fluxo delegado (S-01). |
| S-09 | Polimento | **Corrigido** (BF) | `z.strictObject` em auth, campaigns, characters, events, invites, password-change; chave extra → 400. Teste `correcoes-seguranca.test.js` (S-09). |
| S-10 | Polimento | **Corrigido** (BF) | `transfer/import.js`: retrato resolve só upload criado pelo importador ou de campanha em que é GM. Teste `export-import.test.js` (S-10). |
