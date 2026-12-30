# 02 · API, esquema e limites do convite hoje (e o que não existe)

- **Card:** G1 · **Data:** 2026-12-30
- **Fonte:** código deste repo (`app\server\src\routes\invites.route.js`, `join.route.js`; `app\server\migrations\001-init.sql`, `010-request-idempotency.sql`; `app\web\src\screens\Campanha.jsx`, `Publicas.jsx`), conferido com `docs\api\referencia.md:50-61` e `app\docs\fase-b\contrato-api.md:60-70, 220-231`. **Evidência `[V]`.**

## 1 · Rotas hoje (6 + as que o aceite usa)

| Método | Caminho | Auth | Payload → resposta | Erros | Código |
|---|---|---|---|---|---|
| POST | `/api/campaigns/:campaignId/invites` | GM + `Origin` | `{ expiresInHours?: int 1–168 (padrão **72**), requestId? }` → `201 { invite: { id, token, role:'player', expiresAt, createdAt } }`; retry → `200` com `token:null` | `400`, `401`, `403`, `404 campaign_not_found`, `429` | `invites.route.js:17-21, 53-99` |
| GET | `/api/campaigns/:campaignId/invites` | GM | — → `{ invites: [{ id, role, expiresAt, usedAt, revokedAt, createdAt }] }` (sem token, **sem e-mail**) | `403`, `404 campaign_not_found` | `invites.route.js:101-116` |
| DELETE | `/api/campaigns/:campaignId/invites/:inviteId` | GM | — → `204` (marca `revoked_at`; idempotente; aceita revogar qualquer linha) | `403`, `404 not_found` | `invites.route.js:118-135` |
| GET | `/api/invites/:token` | pública | — → `{ campaignName, role, expiresAt }` | `404 invite_invalid` (expirado/revogado/usado/inexistente — **um só**) | `invites.route.js:137-145` |
| POST | `/api/invites/:token/accept` | pública + `Origin` | `{ email, name 2–80, password 10–200 }` → `201 { user, campaignId }` + cookie (cria conta) | `400`, `403`, `404 invite_invalid` (desfaz usuário), `409 email_taken` | `invites.route.js:23-27, 147-197` |
| POST | `/api/invites/:token/join` | auth + `Origin` | `{ requestId? }` → `200 { campaignId, campaignName, role, alreadyMember }` (já-membro não consome) | `400`, `401`, `403`, `404 invite_invalid`, `429` | `join.route.js:11-21, 42-98` |
| GET | `/api/campaigns/:campaignId` | membro | `{ campaign, members:[{userId, name, role, joinedAt}] }` — **membro não traz e-mail** | `401`, `404` | `referencia.md:43` |
| GET | `/api/auth/me` | auth | `{ user:{id, email, name} }` | `401` | `referencia.md:32` |

## 2 · Esquema `invites` hoje

```sql
CREATE TABLE invites (            -- 001-init.sql:39-51
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'player' CHECK (role = 'player'),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  used_by TEXT REFERENCES users(id),
  revoked_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_invites_campaign ON invites(campaign_id);
-- 010-request-idempotency.sql:32-33
ALTER TABLE invites ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_invites_request ON invites(campaign_id, created_by, request_id) WHERE request_id IS NOT NULL;
```

**Não existem:** `email`, `note`, `last_sent_at`, `send_count`, status persistido, índice por e-mail. Token em claro só na resposta de criação; banco guarda `sha256` (`invites.route.js:90-94`). Papel sempre `player` (`CHECK` no esquema; `:93`).

## 3 · Limites e garantias que já existem

| Item | Valor real | Evidência |
|---|---|---|
| Validade do convite | `expiresInHours` 1–168, padrão **72** (o teto atual é 7 dias) | `invites.route.js:18`; `referencia.md:54`; `contrato-api.md:64` |
| Rate limit de escrita | IP 600/min; usuário 300/min; família sensível 120/min; `429` + `Retry-After` | `referencia.md:18`; `config.js:55-67` |
| CSRF/Origin | toda escrita `/api/*`: `Origin` ≠ `Host` → `403` | `referencia.md:19`; `app.js:111-139` |
| Idempotência | `requestId` no corpo/header; escopo `(dono, escopo, requestId)`; retry → `200` sem repetir efeito | `referencia.md:15`; `invites.route.js:53-78` |
| Sessão | cookie `mestral_sid`, HttpOnly, SameSite=Lax, Secure em produção, 30 d | `referencia.md:10` |
| Senha no aceite | 10–200 chars | `referencia.md:20` |
| Erros de UI → código | `404 invite_invalid` → tela de convite inválido; `409 email_taken` → dica + «Entrar»/`/join`; `429` → espera | `contrato-api.md:444, 449` |
| Offline | `/join`, conjuntos de escrita e convites **exigem rede** (não enfileiram) | `contrato-api.md:365` |
| Cache | lista de convites do GM é guardada no aparelho (`guardarCache(camp.uid,'invites:'+cid)`), limpa no logout/401 — **o código cacheia `invites`, embora `ux\03:442` diga o contrário** (divergência doc × código); a prévia do convite **não** é cacheada | `Campanha.jsx:124-139`; `api.js:66-85`; `contrato-api.md:365` |

## 4 · O que **não** existe hoje (e a UX pressupõe do U4/U5)

| Falta | Consequência para a UX | Onde se resolve |
|---|---|---|
| Coluna `email` e status derivado com e-mail | lista não tem destinatário; nada de pendente/aceito/revogado/expirado com e-mail | U4 (`01` §7) |
| `POST …/invites/:id/resend` e cooldown | não há como reenviar | U4 (`01` §7, `02` §6) |
| **Envio de e-mail** (Resend/SMTP) — `arquitetura.md:313` diz «Sem e-mail/SMTP»; grep no server não acha mailer | o convite não sai por e-mail de forma alguma | U4/U5 + dono (DNS: `dominio.md:49, :124`; U1 D-02 `13\02\08:10`) |
| `inviterName`, `emailMasked`, `sessionEmailMatches`, `alreadyMember` na prévia | prévia não diz quem convidou nem para qual e-mail; com sessão não sabe se o e-mail bate nem se já é membro (hoje só `/join` responde `alreadyMember`) | U4 (extensão de `GET /api/invites/:token`) |
| `alreadyMember` antes do clique | hoje o botão «Entrar nesta mesa» aparece mesmo para quem já é membro (`Publicas.jsx:306`) | U4/U5 |
| Revogar aceito? | `DELETE` aceita qualquer linha (`invites.route.js:118-135`) — a UI simplesmente não oferece `[Revogar]` em `Aceito` | U4 (recomendo `409 invite_not_pending`) |
| PII de e-mail no cache do GM | a lista passa a guardar e-mails de jogadores no aparelho | U4 confirma limpeza em logout/401 (`api.js:76-85`) |

## 5 · O que a API **não** pode distinguir (decisão vigente)

- `GET /api/invites/:token` devolve `404 invite_invalid` para expirado, revogado, usado e token inventado (mesmo status e código) — `invites.route.js:137-145`; `ADR-0012:21, :43`; `contrato-api.md:444`. A UX de IV-06 cobre os três motivos (`DI-04` recomenda manter).
- `POST …/accept` devolve `409 email_taken` quando o e-mail existe (`invites.route.js:158`; `seguranca.md:252` — comportamento herdado e documentado; mantido por `ADR-0012:24` e `contrato-api.md:503`). No **lado GM** isso não aparece em nenhum fluxo desta pirâmide (`IV-05`).
- `POST …/join` devolve `401` sem sessão e `404 invite_invalid` para convite inválido mesmo com sessão (`join.route.js:42-51`; `ADR-0012:43`).

## 6 · Estado da UI atual (para o delta)

| Onde | O que já existe `[V]` | O que o G1 muda |
|---|---|---|
| Aba Convites (`Campanha.jsx:117-235`) | form «Gerar link de convite» + validade 1/24/72/168; cartão «Este link aparece uma só vez…» + [Copiar link] + «Abrir convite como visitante»; lista «convite {id}» com selo Válido/Usado/Revogado/Expirado e [Revogar] sem confirmação; nota «o token não é mostrado de novo…» | form «Convidar por e-mail» (email + apelido + validade 1/3/7); estado «Convite enviado» uniforme; lista com e-mail/status/ações; [Reenviar] com cooldown; [Revogar] com confirmação inline; [Convidar de novo]; [Atualizar] |
| Prévia (`Publicas.jsx:294-318`) | h1 «Você foi convidado para «X»»; Mesa/Sistema/Papel/Validade; com sessão: aviso «Você já está na sua conta» + [Entrar nesta mesa] + [Ir para Minhas campanhas]; sem sessão: [Aceitar convite] + [Já tenho conta — entrar] + nota | + «{Mestre} convidou você»; + `Para: a•••@exemplo.com`; com sessão: 3 variantes (mesmo e-mail · outro e-mail · já membro); link `[Sair e usar outra conta]` |
| Aceite (`Publicas.jsx:415-447`) | «Passo 2 de 2» / «Entrar em «X»»; 3 campos; [Aceitar convite e entrar]; [Já tenho conta — entrar] no 409; textarea «Mensagem pronta para o mestre» | + [Continuar com o Google] (AV-09 do U1); texto novo do 409 («Seu convite continua valendo…»); **sem** «copiar mensagem para o mestre»; «Já tem conta? Entrar» |
| 404 (`Publicas.jsx:274-286, 382-392`) | «Este convite não vale mais» + «Peça um novo link ao mestre» + [Já tenho conta — entrar] + [Licença e créditos] | «…um novo convite pelo e-mail»; saídas deslogado ([Ir para o início]) e logado ([Ir para Minhas campanhas]); variante «Link de convite incompleto» |

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md
 -> §7 (API esperada) e §4 (telas) derivados desta base
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\01-fontes-lidas.md
 -> Linhas exatas de cada arquivo citado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\02-fluxos-e-estados.md
 -> §6 (regras de servidor de que a UX depende)
