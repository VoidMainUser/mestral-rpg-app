# Modelo de dados — Auth v2 (Mestral RPG, Fase B)

- **Card:** U4 (`t_5a1f0760`) · **Data:** 2026-12-30 · **Status:** especificação de origem (U4) — **migração `014-auth-v2.sql` implementada e aplicada em produção** (schema `014-auth-v2.sql`, U9 em 31/12/2026; `app\server\migrations\014-auth-v2.sql`).
- **Base:** `modelo-dados.md` (tabelas 001–013; 18 tabelas + `schema_migrations`), `contrato-auth.md`, `arquitetura-auth.md`, ADRs 0016–0023.
- **Banco:** SQLite (arquivo `DATA_DIR/mestral.db`, WAL, `foreign_keys=ON`, runner `db.js:18-58` que **desliga FK durante a migração** e roda `foreign_key_check` no fim).
- **Convenção:** `[V]` = lido no SQL atual (`app\server\migrations\`); `[D]` = decisão desta spec. `arquivo:linha` relativo a `app\`.

**Resumo:** 1 migração nova — **`014-auth-v2.sql`**: **3 tabelas novas** (`user_identities`, `auth_tokens`; `password_resets` legada fica intacta), **8 tabelas reconstruídas** (`users`, `events`, `rolls`, `messages`, `notes`, `campaign_sessions`, `combat_sessions`, `invites`) e `invites` ganha 5 colunas do convite por e-mail. Nenhum dado é apagado pela migração.

---

## 1 · Visão geral (o que muda e por quê)

| Necessidade (ADR) | Mudança no schema |
|---|---|
| Conta só-Google; ativação por e-mail (ADR-0016/0018) | `users.password_hash` **nullable**; `users.email_verified_at TEXT` (contas existentes = `created_at`) |
| Vínculo Google (ADR-0016) | tabela `user_identities` (`provider='google'`, `provider_sub`) |
| Tokens de uso único: reset (30 min), verificação (24 h) (ADR-0017/0018) | tabela `auth_tokens` (hash SHA-256, `purpose`, `expires_at`, `used_at`, `revoked_at`) |
| Exclusão de conta com anonimização (ADR-0019) | FKs: `events.actor_user_id` → `ON DELETE SET NULL`; `rolls.user_id` nullable + `SET NULL`; `messages.user_id` nullable + `CASCADE`; `notes.created_by`/`campaign_sessions.created_by`/`combat_sessions.created_by` → nullable + `SET NULL`; `invites.used_by` → `SET NULL` |
| Convite por e-mail (ADR-0020) | `invites.email`, `note`, `last_sent_at`, `resend_available_at`, `last_email_status`; índice único parcial `idx_invites_pending_email` |

**Não muda:** `sessions` (token opaco, ADR-0011), `campaigns`, `memberships` (papel por campanha já existe — ADR-0021), `characters`, `uploads`, `statblocks`, `statblock_shares`, `combatants`, `combat_conditions`, `password_resets` (012, legada, sem escritor nem leitor — mantida; remoção futura fora deste escopo), `schema_migrations`.

```mermaid
erDiagram
  users ||--o{ user_identities : "provedores (google)"
  users ||--o{ auth_tokens : "reset/verify (hash)"
  users ||--o{ sessions : "sessões (inalterado)"
  users ||--o{ memberships : "papel por campanha"
  campaigns ||--o{ invites : "convite por e-mail (email, status derivado)"
  users ||--o{ events : "actor_user_id (SET NULL)"
  users ||--o{ rolls : "user_id (SET NULL)"
  users ||--o{ notes : "created_by (SET NULL)"
```

---

## 2 · Tabelas (estado final após 014)

### 2.1 `users` — **reconstruída** `[D]`

| Coluna | Tipo/restrição | Nota |
|---|---|---|
| `id` | `TEXT PRIMARY KEY` | UUID |
| `email` | `TEXT NOT NULL` | normalizado minúsculo na escrita (`auth.js:26`); índice único `idx_users_email ON users(email COLLATE NOCASE)` (recriado) |
| `name` | `TEXT NOT NULL` | 2–80 |
| `password_hash` | `TEXT` **nullable** | `NULL` = conta só-Google; Argon2id (`passwords.js`); `hasPassword` em `/me` |
| `email_verified_at` | `TEXT` (novo) | `NULL` = cadastro pendente (login por senha → `403 email_not_verified`); contas antigas = `created_at`; setup/accept/Google = `agora` |
| `created_at` | `TEXT NOT NULL` | inalterado |

- **Backfill:** `email_verified_at = created_at` para todas as contas existentes (ADR-0018 §6).
- `users` não ganha `role` (ADR-0021), nem `deleted_at` (exclusão é hard delete, ADR-0019).

### 2.2 `user_identities` — **nova** `[D]`

| Coluna | Tipo/restrição |
|---|---|
| `id` | `TEXT PRIMARY KEY` |
| `user_id` | `TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE` |
| `provider` | `TEXT NOT NULL CHECK (provider IN ('google'))` |
| `provider_sub` | `TEXT NOT NULL` (claim `sub` do Google — imutável) |
| `email` | `TEXT NOT NULL` (e-mail no momento do vínculo; auditoria; não é chave) |
| `created_at` | `TEXT NOT NULL` |

- `UNIQUE (provider, provider_sub)` (uma conta Google ↔ uma conta Mestral); `UNIQUE (user_id, provider)` (uma identidade Google por conta); índice `idx_user_identities_user(user_id)`.

### 2.3 `auth_tokens` — **nova** `[D]`

| Coluna | Tipo/restrição |
|---|---|
| `id` | `TEXT PRIMARY KEY` |
| `user_id` | `TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE` |
| `purpose` | `TEXT NOT NULL CHECK (purpose IN ('password_reset','email_verify'))` |
| `token_hash` | `TEXT NOT NULL UNIQUE` (sha256 hex do token base64url de 32 B — **só o hash**) |
| `expires_at` | `TEXT NOT NULL` (reset: +30 min; verify: +24 h) |
| `used_at` | `TEXT` |
| `revoked_at` | `TEXT` |
| `created_at` | `TEXT NOT NULL` |

- Índice `idx_auth_tokens_user(user_id, purpose)`.
- Regras: no máximo **um token aberto por (user_id, purpose)** — a criação revoga os abertos antes de inserir (ADR-0017 §4); `used_at` marca o consumo; a existência de token aberto recente (`created_at` > agora − 60 s) define o **cooldown de e-mail** (contrato §1.2).
- **Sem PII** (não guarda e-mail nem IP). Limpeza de linhas expiradas/usadas pode entrar no `housekeeping.js` (U5, opcional).

### 2.4 `invites` — **reconstruída** (5 colunas novas + FKs) `[D]`

Colunas finais: `id`, `campaign_id (CASCADE)`, `created_by (CASCADE)`, `role ('player')`, `token_hash UNIQUE`, `expires_at`, `used_at` (= `acceptedAt`), `used_by` (**agora `ON DELETE SET NULL`** = `acceptedBy`), `revoked_at`, `created_at`, `request_id`, **`email TEXT NULL`**, **`note TEXT NULL`**, **`last_sent_at TEXT NULL`**, **`resend_available_at TEXT NULL`**, **`last_email_status TEXT NULL CHECK (last_email_status IN ('sent','failed'))`**.

- `email NULL` = convite legado por link (`legacy_link_only`); `email` normalizado minúsculo.
- **`status` é derivado no SQL/DTO, não é coluna** (ordem: `used_at` → `accepted`; `revoked_at` → `revoked`; `expires_at <= agora` → `expired`; `email IS NULL` → `legacy_link_only`; senão `pending`).
- Índices: `idx_invites_campaign(campaign_id)`; `idx_invites_request UNIQUE (campaign_id, created_by, request_id) WHERE request_id IS NOT NULL` (010, recriado); **`idx_invites_pending_email UNIQUE (campaign_id, lower(email)) WHERE email IS NOT NULL AND used_at IS NULL AND revoked_at IS NULL`** (um pendente por mesa+e-mail).
  - Consequência operacional: um convite **expirado** ainda ocupa o índice até ser revogado → o `POST …/invites` marca o expirado com `revoked_at = agora` antes de inserir o novo (contrato §3.16).

### 2.5 `events` — **reconstruída** (só a FK do ator)

Igual à versão da 013 (`modelo-dados.md` §4: `type` inclui `death_save`, `visibility` `public|gm|whisper`, `recipient_user_id`, `request_id`), **única diferença:** `actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL`. Todos os 7 índices da 013 são recriados (`idx_events_campaign`, `idx_events_whisper_recipient`, `idx_events_message_request`, `idx_events_whisper_request`, `idx_events_death_save_request`, `idx_events_hp_request`, `idx_events_combat_skip_request`, `idx_events_death_save_character`), `sqlite_sequence` preservado (padrão 003/004/005/006/009/011/013 — `sqlite_sequence` dance, `DROP`, `RENAME`).

### 2.6 `rolls` — **reconstruída**

`user_id` passa a **nullable** com `REFERENCES users(id) ON DELETE SET NULL` (rolagem de mestre que transfere a mesa fica no feed com autor anulado → «Conta excluída»). Demais colunas iguais (`id, campaign_id CASCADE, expression, result_json, visibility public|gm, request_id, event_id SET NULL, created_at`); recria `idx_rolls_request UNIQUE (campaign_id, user_id, request_id) WHERE request_id IS NOT NULL` (NULLs distintos no índice único — ok).

### 2.7 `messages` (legado) — **reconstruída**

Sem escritor/leitor (`eventos.route` usa `events`; `contrato-api.md` §2.9); `user_id` passa a nullable com `ON DELETE CASCADE` (linhas legadas do usuário saem junto). Preserva `id, campaign_id, body, event_id SET NULL, created_at, request_id` e os índices `idx_messages_campaign`, `idx_messages_request UNIQUE (campaign_id, user_id, request_id) WHERE request_id IS NOT NULL`.

### 2.8 `notes`, `campaign_sessions`, `combat_sessions` — **reconstruídas**

`created_by` passa a **nullable** com `REFERENCES users(id) ON DELETE SET NULL` (conteúdo do mestre fica na mesa com autoria «Conta excluída», ADR-0019 R5). Demais colunas iguais às da 003/004 + `request_id` (010). Índices recriados: `idx_notes_campaign`, `idx_notes_session`, `idx_notes_request UNIQUE (campaign_id, created_by, request_id) WHERE request_id IS NOT NULL`; `idx_campaign_sessions_campaign`, `idx_campaign_sessions_request`; `idx_combat_sessions_campaign`, `idx_combat_sessions_one_active UNIQUE (campaign_id) WHERE status='active'`, `idx_combat_sessions_request`.

> **Por que reconstruir:** SQLite não altera `NOT NULL`/FK de coluna existente; o padrão do projeto é `CREATE *_new` → `INSERT … SELECT` → `DROP` → `RENAME` → recriar índices, com `foreign_keys=OFF` durante a migração (`db.js:19-20`) e `foreign_key_check` no fim (`:48-49`). É o mesmo padrão já usado em `events` (003/004/005/006/009/011/013).

---

## 3 · Migração `014-auth-v2.sql` (SQL canônico)

> O arquivo é criado em `app\server\migrations\014-auth-v2.sql` pelo card U5 (`[D]`). Abaixo o SQL completo, pronto para copiar. **Ordem:** `users` → tabelas novas → `events` → `rolls` → `messages` → `notes`/`campaign_sessions`/`combat_sessions` → `invites`.

```sql
-- 014-auth-v2.sql — Fase B (auth v2: ADR-0016…ADR-0022)
-- 1) users.password_hash nullable (conta só-Google) + users.email_verified_at;
-- 2) user_identities (Google) + auth_tokens (reset 30 min / verify 24 h, só hash);
-- 3) FKs para a exclusão de conta com anonimização (ADR-0019):
--    events.actor_user_id SET NULL, rolls.user_id nullable SET NULL,
--    messages.user_id nullable CASCADE, notes/campaign_sessions/combat_sessions.created_by
--    nullable SET NULL, invites.used_by SET NULL;
-- 4) invites: convite por e-mail (email, note, last_sent_at, resend_available_at,
--    last_email_status) + índice único parcial de pendente por (campanha, e-mail).
-- Nenhum dado é apagado. password_resets (012) fica intacta (legado).
-- O runner (db.js) roda com foreign_keys=OFF e valida foreign_key_check no fim.

-- ---------------------------------------------------------------- 1) users
CREATE TABLE users_new (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT,                 -- NULL = conta só-Google
  email_verified_at TEXT,             -- NULL = cadastro pendente de ativação
  created_at TEXT NOT NULL
);
INSERT INTO users_new (id, email, name, password_hash, email_verified_at, created_at)
SELECT id, email, name, password_hash, created_at, created_at FROM users;
DROP TABLE users;
ALTER TABLE users_new RENAME TO users;
CREATE UNIQUE INDEX idx_users_email ON users(email COLLATE NOCASE);

-- ------------------------------------------------------- 2) tabelas novas
CREATE TABLE user_identities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google')),
  provider_sub TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (provider, provider_sub),
  UNIQUE (user_id, provider)
);
CREATE INDEX idx_user_identities_user ON user_identities(user_id);

CREATE TABLE auth_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('password_reset', 'email_verify')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  revoked_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_auth_tokens_user ON auth_tokens(user_id, purpose);

-- ---------------------------------------------------------------- 3) events
CREATE TABLE events_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'message', 'roll', 'note', 'session', 'combat', 'whisper', 'handout', 'hp', 'death_save'
  )),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'gm', 'whisper')),
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  recipient_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  request_id TEXT
);
INSERT INTO events_new (id, campaign_id, type, visibility, actor_user_id, payload_json, created_at, recipient_user_id, request_id)
SELECT id, campaign_id, type, visibility, actor_user_id, payload_json, created_at, recipient_user_id, request_id
FROM events;
INSERT INTO sqlite_sequence (name, seq)
SELECT 'events_new', seq FROM sqlite_sequence
WHERE name = 'events' AND NOT EXISTS (SELECT 1 FROM sqlite_sequence WHERE name = 'events_new');
UPDATE sqlite_sequence SET seq = (SELECT MAX(seq) FROM sqlite_sequence WHERE name IN ('events_new', 'events'))
WHERE name = 'events_new';
DROP TABLE events;
ALTER TABLE events_new RENAME TO events;
CREATE INDEX idx_events_campaign ON events(campaign_id, id);
CREATE INDEX idx_events_whisper_recipient ON events(campaign_id, recipient_user_id, id)
  WHERE visibility = 'whisper';
CREATE UNIQUE INDEX idx_events_message_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'message' AND request_id IS NOT NULL;
CREATE INDEX idx_events_whisper_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'whisper' AND request_id IS NOT NULL;
CREATE UNIQUE INDEX idx_events_death_save_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'death_save' AND request_id IS NOT NULL;
CREATE UNIQUE INDEX idx_events_hp_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'hp' AND request_id IS NOT NULL;
CREATE UNIQUE INDEX idx_events_combat_skip_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'combat' AND request_id IS NOT NULL AND substr(request_id, 1, 5) = 'skip-';
CREATE INDEX idx_events_death_save_character ON events(campaign_id, id)
  WHERE type = 'death_save';

-- ---------------------------------------------------------------- 4) rolls
CREATE TABLE rolls_new (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  expression TEXT NOT NULL,
  result_json TEXT NOT NULL,
  visibility TEXT NOT NULL CHECK (visibility IN ('public', 'gm')),
  request_id TEXT,
  event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);
INSERT INTO rolls_new (id, campaign_id, user_id, expression, result_json, visibility, request_id, event_id, created_at)
SELECT id, campaign_id, user_id, expression, result_json, visibility, request_id, event_id, created_at FROM rolls;
DROP TABLE rolls;
ALTER TABLE rolls_new RENAME TO rolls;
CREATE UNIQUE INDEX idx_rolls_request ON rolls(campaign_id, user_id, request_id)
  WHERE request_id IS NOT NULL;

-- ------------------------------------------------------------- 5) messages (legado)
CREATE TABLE messages_new (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  request_id TEXT
);
INSERT INTO messages_new (id, campaign_id, user_id, body, event_id, created_at, request_id)
SELECT id, campaign_id, user_id, body, event_id, created_at, request_id FROM messages;
DROP TABLE messages;
ALTER TABLE messages_new RENAME TO messages;
CREATE INDEX idx_messages_campaign ON messages(campaign_id, created_at);
CREATE UNIQUE INDEX idx_messages_request ON messages(campaign_id, user_id, request_id)
  WHERE request_id IS NOT NULL;

-- ------------------------------------------------------------------ 6) notes
CREATE TABLE notes_new (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  session_id TEXT REFERENCES campaign_sessions(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'gm_only' CHECK (visibility IN ('gm_only', 'public')),
  tags_json TEXT NOT NULL DEFAULT '[]',
  position INTEGER NOT NULL DEFAULT 0,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  request_id TEXT
);
INSERT INTO notes_new (id, campaign_id, session_id, title, body, visibility, tags_json, position, created_by, created_at, updated_at, request_id)
SELECT id, campaign_id, session_id, title, body, visibility, tags_json, position, created_by, created_at, updated_at, request_id FROM notes;
DROP TABLE notes;
ALTER TABLE notes_new RENAME TO notes;
CREATE INDEX idx_notes_campaign ON notes(campaign_id, position, created_at);
CREATE INDEX idx_notes_session ON notes(session_id);
CREATE UNIQUE INDEX idx_notes_request ON notes(campaign_id, created_by, request_id)
  WHERE request_id IS NOT NULL;

-- ------------------------------------------------------ 7) campaign_sessions
CREATE TABLE campaign_sessions_new (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  request_id TEXT
);
INSERT INTO campaign_sessions_new (id, campaign_id, title, date, summary, created_by, created_at, updated_at, request_id)
SELECT id, campaign_id, title, date, summary, created_by, created_at, updated_at, request_id FROM campaign_sessions;
DROP TABLE campaign_sessions;
ALTER TABLE campaign_sessions_new RENAME TO campaign_sessions;
CREATE INDEX idx_campaign_sessions_campaign ON campaign_sessions(campaign_id, date);
CREATE UNIQUE INDEX idx_campaign_sessions_request ON campaign_sessions(campaign_id, created_by, request_id)
  WHERE request_id IS NOT NULL;

-- -------------------------------------------------------- 8) combat_sessions
CREATE TABLE combat_sessions_new (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  round INTEGER NOT NULL DEFAULT 1 CHECK (round >= 1),
  current_turn INTEGER NOT NULL DEFAULT 0 CHECK (current_turn >= 0),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  ended_at TEXT,
  request_id TEXT
);
INSERT INTO combat_sessions_new (id, campaign_id, title, status, round, current_turn, created_by, created_at, updated_at, ended_at, request_id)
SELECT id, campaign_id, title, status, round, current_turn, created_by, created_at, updated_at, ended_at, request_id FROM combat_sessions;
DROP TABLE combat_sessions;
ALTER TABLE combat_sessions_new RENAME TO combat_sessions;
CREATE INDEX idx_combat_sessions_campaign ON combat_sessions(campaign_id, created_at);
CREATE UNIQUE INDEX idx_combat_sessions_one_active ON combat_sessions(campaign_id) WHERE status = 'active';
CREATE UNIQUE INDEX idx_combat_sessions_request ON combat_sessions(campaign_id, created_by, request_id)
  WHERE request_id IS NOT NULL;

-- ---------------------------------------------------------------- 9) invites
CREATE TABLE invites_new (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'player' CHECK (role = 'player'),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  used_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL,
  request_id TEXT,
  email TEXT,
  note TEXT,
  last_sent_at TEXT,
  resend_available_at TEXT,
  last_email_status TEXT CHECK (last_email_status IN ('sent', 'failed'))
);
INSERT INTO invites_new (id, campaign_id, created_by, role, token_hash, expires_at, used_at, used_by, revoked_at, created_at, request_id)
SELECT id, campaign_id, created_by, role, token_hash, expires_at, used_at, used_by, revoked_at, created_at, request_id FROM invites;
DROP TABLE invites;
ALTER TABLE invites_new RENAME TO invites;
CREATE INDEX idx_invites_campaign ON invites(campaign_id);
CREATE UNIQUE INDEX idx_invites_request ON invites(campaign_id, created_by, request_id)
  WHERE request_id IS NOT NULL;
CREATE UNIQUE INDEX idx_invites_pending_email ON invites(campaign_id, lower(email))
  WHERE email IS NOT NULL AND used_at IS NULL AND revoked_at IS NULL;
```

Notas de implementação:
- As reconstruções `combat_sessions`/`notes` são consumidas por FKs de `combatants`/`notes` (as FKs apontam pelo **nome** da tabela; FK está OFF durante a migração e o `foreign_key_check` no fim valida as referências — mesmo procedimento já provado com `events`).
- `idx_notes_request`/`idx_campaign_sessions_request`/`idx_combat_sessions_request` têm `created_by` agora nullable; em SQLite NULLs são distintos em índice único → nenhum conflito para linhas antigas (todas têm `created_by` preenchido).
- `invites` migrados ficam com `email = NULL` → `legacy_link_only` (aparecem na lista com o selo «convite por link (anterior)» e sem botão «Reenviar»).
- `password_resets` (012) **não** é tocada; nenhum código a lê (o reset v2 usa `auth_tokens`).

---

## 4 · Exclusão de conta — matriz de destino dos dados (ADR-0019; E1 §0.1)

| Dado | Tabela/coluna | Jogador (R3) | Mestre único (R4) | Mestre que transfere (R5) |
|---|---|---|---|---|
| Conta (nome, e-mail, hash, identidades) | `users`, `user_identities` | apagada | apagada | apagada |
| Sessões | `sessions` | apagadas (CASCADE) | apagadas | apagadas |
| Tokens (reset/verify) | `auth_tokens` | apagados (CASCADE) | apagados | apagados |
| Convites criados | `invites.created_by` | apagados (CASCADE) | apagados | apagados |
| Participação | `memberships` | removida (CASCADE) | removida (mesa apagada) | removida (mesa fica com o novo `gm`) |
| Personagem + ficha + retrato | `characters`, `uploads` | apagados (CASCADE; arquivo após commit) | apagados | apagados (só os do mestre) |
| Biblioteca privada de NPCs | `statblocks`, `statblock_shares` | apagadas (CASCADE) | apagadas | apagadas |
| Mensagens/rolagens do feed | `events` (`actor_user_id`) | **apagadas** (`DELETE … WHERE actor_user_id=?`) | apagadas (mesa) | **ficam**, `actor_user_id = NULL` (SET NULL) → «Conta excluída» |
| Rolagens | `rolls` | apagadas | apagadas (mesa) | **ficam**, `user_id = NULL` |
| Sussurros (enviados/recebidos) | `events` (`visibility='whisper'`) | apagados (dos dois lados) | apagados (mesa) | apagados (dos dois lados) |
| Notas / sessões / combate | `notes`, `campaign_sessions`, `combat_sessions` | n/a (jogador não cria) | apagados (mesa) | **ficam**, `created_by = NULL` |
| Handout (evento) | `events` (`type='handout'`) | n/a | apagado (mesa) | fica, ator anulado |
| Combate (vínculo) | `combatants.character_id` | `SET NULL` (já existia) | apagado (mesa) | `SET NULL` (personagem do mestre) |
| `messages` (legado) | `messages.user_id` | apagadas (CASCADE) | apagadas | apagadas |
| Cópias de segurança | backoff local/Fly | expiram (≤ 90 dias; política) | idem | idem |
| Registros técnicos | log estruturado | **sem PII** | **sem PII** | **sem PII** |

**Algoritmo (contrato §3.15, transação única):** valida credencial → relê memberships → valida `transfers` → transfere/apaga campanhas de `gm` → apaga `events`/`rolls` das campanhas em que é `player` → apaga sussurros em todas → coleta `storage_path` → `DELETE FROM users` (cascatas + SET NULL) → commit → apaga arquivos → envia `account_deleted` (best-effort).

**Ordem importa:** os deletes explícitos (`events`/`rolls` de campanhas onde é `player`, sussurros) vêm **antes** do `DELETE FROM users`; do contrário o `SET NULL` deixaria mensagens órfãs em mesas onde ele era só jogador (violaria R3).

---

## 5 · Índices — inventário consolidado (após 014)

| Tabela | Índices |
|---|---|
| users | `idx_users_email` (UNIQUE, `COLLATE NOCASE`) |
| user_identities | `UNIQUE(provider, provider_sub)`; `UNIQUE(user_id, provider)`; `idx_user_identities_user(user_id)` |
| auth_tokens | `token_hash` UNIQUE; `idx_auth_tokens_user(user_id, purpose)` |
| sessions | `idx_sessions_user`; `token_hash` UNIQUE (inalterado) |
| invites | `idx_invites_campaign`; `token_hash` UNIQUE; `idx_invites_request` (único parcial); **`idx_invites_pending_email` (único parcial, `lower(email)`)** |
| events | os 8 índices da 013 (recriados; ver §2.5) |
| rolls | `idx_rolls_request` (único parcial) |
| messages | `idx_messages_campaign`; `idx_messages_request` (único parcial) |
| notes / campaign_sessions / combat_sessions | os mesmos das 003/004/010 (recriados) |
| password_resets | `idx_password_resets_user`; `token_hash` UNIQUE (legado, inalterado) |
| demais (campaigns, memberships, characters, uploads, statblocks, statblock_shares, combatants, combat_conditions) | inalterados |

---

## 6 · Integridade, concorrência e retenção

- **FKs (após 014):** `CASCADE` — `sessions`, `memberships`, `characters`, `uploads`, `statblocks`, `statblock_shares`, `invites.created_by`, `auth_tokens`, `user_identities`, `messages.user_id`. `SET NULL` — `events.actor_user_id`, `events.recipient_user_id`, `rolls.user_id`, `rolls.event_id`, `invites.used_by`, `notes.created_by`, `notes.session_id`, `campaign_sessions.created_by`, `combat_sessions.created_by`, `characters.portrait_upload_id`, `combatants.character_id`, `uploads.character_id`.
- **Transações `IMMEDIATE`:** `register`/`register/resend`, `verify-email`, `reset-password`, `google` (vínculo/criação), `set-password`, `account/delete`, `invites` POST/resend, `transfer-gm`, `memberships/me`.
- **Unicidade da concorrência:** `UNIQUE(provider, provider_sub)` + `UNIQUE(user_id, provider)` impedem conta duplicada por Google concorrente; `idx_users_email` impede e-mail duplicado; `idx_invites_pending_email` impede dois convites pendentes iguais; `idx_auth_tokens_user` + revogação impedem dois tokens abertos do mesmo purpose.
- **Higiene:** `housekeeping.js` (MEL-21) já expurga sessões revogadas/expiradas (7 d) e sussurros (30 d); **opcional** em U5: apagar `auth_tokens` com `expires_at < agora − 7 d` ou `used_at`/`revoked_at` antigos (não é PII; sem cron novo). `invites` expirados viram `status='expired'` por derivação (não há expurgo).
- **Sem PII em log:** eventos de auth conforme `contrato-auth.md` §1; `auth.account_delete` mantém só `user_id` opaco.

---

## 7 · Backup, restauração e compatibilidade

- Backup/restore inalterados (`npm run backup` / `restore.mjs`; `modelo-dados.md` §7): `users`, `campaigns`, `schema_migrations` continuam sendo as tabelas validadas.
- **Rollback de código não reverte a 014:** a imagem anterior (pré-auth v2) rodaria contra `users` com `password_hash` nullable e `notes.created_by` nullable — o código antigo insere valores preenchidos e continua funcionando, mas `invites` com colunas novas e `POST …/invites` antigo (sem `email`) criariam convites `legacy_link_only` (aceitáveis). Não há garantia de compatibilidade total de UI — registrar no runbook (`docs/operacao/runbook.md` §3 já alerta «rollback não reverte migrações»).
- `schemaVersion` do `/api/health` reporta o **nome da última migração** (`"014-auth-v2.sql"`, lido de `schema_migrations` — formato já existente do health; emenda FIX-B/REV10-07 ao «14» antes escrito aqui).

---

## 8 · Checklist de aceite do modelo (para U5/U6)

- [ ] `014-auth-v2.sql` aplica do zero (001→014) e sobre banco já migrado até 013 **com dados** (usuários, campanhas, eventos, notas, rolagens, convites): ids preservados, `sqlite_sequence` de `events` = máximo histórico, `email_verified_at` das contas antigas = `created_at`, convites antigos com `email NULL`.
- [ ] `PRAGMA foreign_key_check` vazio; `PRAGMA integrity_check` = `ok`; `schema_migrations` registra `014-auth-v2.sql`.
- [ ] `migrations.test.js`: contagem 13 → **14**; `backup-restore.test.js` segue verde (`schema_migrations` reflete 14).
- [ ] CRUD de cada tabela nova/alterada exercido pelos testes de rota (auth, convite, exclusão).
- [ ] Exclusão de conta nos **4 cenários** (jogador; mestre único; mestre com outros; misto) + falha forçada no meio da transação → nada apagado (`GET /api/auth/me` continua `200`, `foreign_key_check` vazio).
- [ ] Depois de excluir: `DELETE FROM users` não bloqueou (nenhuma FK sem `ON DELETE`/`SET NULL` sobrou) e `events.actor_user_id`/`notes.created_by` etc. de mesas que continuam estão `NULL` (renderizam «Conta excluída»).
- [ ] `idx_invites_pending_email`: inserir 2 pendentes iguais → `SQLITE_CONSTRAINT`; expirado + novo → sucesso após `revoked_at` no expirado.
- [ ] `auth_tokens`: só hash no banco; dois tokens abertos do mesmo purpose nunca coexistem; token usado/expirado não reutiliza.
- [ ] `user_identities`: duas contas com o mesmo `sub` → `SQLITE_CONSTRAINT`; mesma conta com dois `provider` iguais → `SQLITE_CONSTRAINT`.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` — regras de cada rota que grava estas tabelas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\arquitetura-auth.md` — C4, GIS, Resend, segurança, checklist do dono.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\modelo-dados.md` — estado 001–013, padrão de reconstrução de `events`, integridade.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\db.js:18-58` — runner (FK off na migração, `foreign_key_check`, `ANALYZE`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md` §0–§0.1 — matriz R1–R7.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\02-api-esquema-e-limites-hoje.md` — estado do convite antes de 014.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0017-recuperacao-senha-email-resend.md` · `ADR-0018-cadastro-ativacao-vinculo.md` · `ADR-0019-exclusao-conta.md` · `ADR-0020-convite-por-email.md`
