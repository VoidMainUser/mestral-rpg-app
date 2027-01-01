# Modelo de dados — Fase B (Mestral RPG)

- **Card:** B1 · **Data:** 2026-12-29 · **Base:** migrações `001…012` do original (`server\migrations\`, lidas — `[V]`) + **1 migração nova** (`013-death-save-events.sql`, ADR-0013).
- **Atualização (31/12/2026):** o auth v2 acrescentou a migração **`014-auth-v2.sql`** (2 tabelas novas `user_identities` e `auth_tokens`, 8 tabelas reconstruídas; schema em produção `014-auth-v2.sql`; 20 tabelas + `schema_migrations`). O schema atual está em **`auth-v2\modelo-auth.md`** §2–§3; este documento permanece como o modelo 001–013 da Fase B.
- **Banco:** SQLite (arquivo `DATA_DIR/mestral.db`), WAL, `busy_timeout 5000`, `foreign_keys=ON`, runner próprio (`db.js:18-58`). **18 tabelas + `schema_migrations`.**
- **Convenção:** `arquivo:linha` = original `C:\Users\jonna\Documents\mestral-rpg-app\`; `[V]` = lido diretamente no SQL; `[D]` = decisão/novo desta Fase B.

---

## 1 · Visão geral

```mermaid
erDiagram
  users ||--o{ sessions : "tem"
  users ||--o{ memberships : "participa"
  campaigns ||--o{ memberships : "tem"
  campaigns ||--o{ invites : "gera"
  campaigns ||--o{ characters : "abriga"
  users ||--o{ characters : "possui"
  characters ||--o| uploads : "retrato (portrait_upload_id)"
  campaigns ||--o{ uploads : "guarda"
  campaigns ||--o{ events : "feed único (AUTOINCREMENT)"
  events ||--o| rolls : "roll.event_id"
  users ||--o{ rolls : "rola"
  campaigns ||--o{ statblocks : "não (biblioteca é do GM)"
  users ||--o{ statblocks : "GM dono"
  statblocks ||--o{ statblock_shares : "compartilha por campos"
  campaigns ||--o{ statblock_shares : "recebe"
  campaigns ||--o{ campaign_sessions : "sessões"
  campaigns ||--o{ notes : "notas"
  campaign_sessions ||--o{ notes : "session_id (SET NULL)"
  campaigns ||--o| combat_sessions : "1 ativo (índice único parcial)"
  combat_sessions ||--o{ combatants : "ordem"
  characters ||--o{ combatants : "character_id (SET NULL)"
  combatants ||--o{ combat_conditions : "condições do tracker"
  users ||--o{ password_resets : "alvo/gera"
  campaigns ||--o{ password_resets : "autoriza"
```

- **`events` é a fonte única do histórico** (mensagens, sussurros, rolagens, notas, sessões, combate, handout, hp, **death_save**): tudo no `payload_json` + colunas derivadas (`recipient_user_id`, `request_id`). `messages` existe por legado e **não tem escritor** (`events.route.js:89-93`).
- **`characters.sheet_json`** é o documento da ficha (Zod estrito; `hp.deathSaves` já faz parte do schema — `sheet-schema.js:132-146`); `deathState` **não** é coluna: é derivado (`sheet-calc-combat.js:102-106`).
- **`combatants.character_id`** (migração 007) é o **único** vínculo persistido combatente↔ficha; PV/CA/condições/**morte** derivam da ficha a cada leitura (`combat.js:40-76`).

---

## 2 · Tabelas herdadas (001–012) — colunas e regras

### 2.1 `001-init.sql` — `[V]` `001-init.sql:1-110`

| Tabela | Colunas (tipo/restrição) | Notas |
|---|---|---|
| `users` | `id TEXT PK`, `email TEXT NOT NULL`, `name TEXT NOT NULL`, `password_hash TEXT NOT NULL`, `created_at TEXT NOT NULL` | índice único `idx_users_email ON users(email COLLATE NOCASE)` |
| `sessions` | `id TEXT PK`, `user_id TEXT NOT NULL REFERENCES users ON DELETE CASCADE`, `token_hash TEXT NOT NULL UNIQUE`, `created_at TEXT NOT NULL`, `expires_at TEXT NOT NULL`, `last_seen_at TEXT NOT NULL`, `revoked_at TEXT` | índice `idx_sessions_user(user_id)`; só hash SHA-256 do token |
| `campaigns` | `id TEXT PK`, `name TEXT NOT NULL`, `system TEXT NOT NULL DEFAULT 'dnd5e-2024'`, `status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived'))`, `created_at`, `updated_at` | `request_id` + índice único parcial (010) |
| `memberships` | `campaign_id TEXT NOT NULL REFERENCES campaigns ON DELETE CASCADE`, `user_id TEXT NOT NULL REFERENCES users ON DELETE CASCADE`, `role TEXT NOT NULL CHECK (role IN ('gm','player'))`, `joined_at TEXT NOT NULL`, `PK(campaign_id,user_id)` | índice `idx_memberships_user` |
| `invites` | `id TEXT PK`, `campaign_id … CASCADE`, `created_by … CASCADE`, `role TEXT NOT NULL DEFAULT 'player' CHECK (role='player')`, `token_hash TEXT NOT NULL UNIQUE`, `expires_at TEXT NOT NULL`, `used_at TEXT`, `used_by TEXT REFERENCES users(id)`, `revoked_at TEXT`, `created_at TEXT NOT NULL` | índice `idx_invites_campaign`; `request_id` + único parcial (010) |
| `characters` | `id TEXT PK`, `campaign_id … CASCADE`, `owner_user_id … CASCADE`, `name TEXT NOT NULL`, `portrait_upload_id TEXT REFERENCES uploads(id) ON DELETE SET NULL`, `created_at`, `updated_at` | índice `idx_characters_campaign`; `request_id` + único parcial (010); `sheet_json` (002) |
| `uploads` | `id TEXT PK`, `campaign_id … CASCADE`, `character_id TEXT REFERENCES characters(id) ON DELETE SET NULL`, `filename TEXT NOT NULL`, `mime TEXT NOT NULL`, `size INTEGER NOT NULL`, `sha256 TEXT NOT NULL`, `storage_path TEXT NOT NULL`, `created_by … CASCADE`, `created_at TEXT NOT NULL` | índice `idx_uploads_character` |
| `events` | `id INTEGER PRIMARY KEY AUTOINCREMENT`, `campaign_id … CASCADE`, `type TEXT NOT NULL CHECK(…)`, `visibility TEXT NOT NULL DEFAULT 'public' CHECK(…)`, `actor_user_id TEXT REFERENCES users(id)`, `payload_json TEXT NOT NULL`, `created_at TEXT NOT NULL` | ver estado final em §2.7/§4 |
| `rolls` | `id TEXT PK`, `campaign_id … CASCADE`, `user_id … NOT NULL`, `expression TEXT NOT NULL`, `result_json TEXT NOT NULL`, `visibility TEXT NOT NULL CHECK (visibility IN ('public','gm'))`, `request_id TEXT`, `event_id INTEGER REFERENCES events(id) ON DELETE SET NULL`, `created_at TEXT NOT NULL` — **+ `label TEXT NULL`** (migração `015-roll-label.sql`, RL1) | único parcial `idx_rolls_request(campaign_id, user_id, request_id) WHERE request_id IS NOT NULL` |
| `messages` (legado) | `id TEXT PK`, `campaign_id … CASCADE`, `user_id … NOT NULL`, `body TEXT NOT NULL`, `event_id INTEGER REFERENCES events(id) ON DELETE SET NULL`, `created_at TEXT NOT NULL` | índice `idx_messages_campaign`; `request_id` (010); **sem leitor/escritor ativo** |

### 2.2 `002-character-sheet.sql`

- `ALTER TABLE characters ADD COLUMN sheet_json TEXT NOT NULL DEFAULT '{}'` (`002-character-sheet.sql:1`). Documento Zod `schemaVersion:1` (`sheet-schema.js:329-348`); `'{}'`/JSON inválido → `defaultSheet()` (PV 8, nível 1, d8) (`sheet-schema.js:366-434`); valores já gravados (inclusive `hp.current = 0`) são preservados (`docs/fichas.md:7`; `ux\00:357`).

### 2.3 `003-npcs-notes-sessions.sql` — `[V]` `003-npcs-notes-sessions.sql:1-69`

| Tabela | Colunas | Notas |
|---|---|---|
| `statblocks` | `id TEXT PK`, `owner_user_id … CASCADE`, `name TEXT NOT NULL`, `data_json TEXT NOT NULL`, `created_at`, `updated_at` | índice `idx_statblocks_owner`; `request_id` + único `(owner_user_id, request_id)` (010) |
| `statblock_shares` | `statblock_id … CASCADE`, `campaign_id … CASCADE`, `fields_json TEXT NOT NULL`, `shared_by … CASCADE`, `shared_at`, `updated_at`, `PK(statblock_id, campaign_id)` | índice `idx_statblock_shares_campaign` |
| `campaign_sessions` | `id TEXT PK`, `campaign_id … CASCADE`, `title TEXT NOT NULL`, `date TEXT NOT NULL`, `summary TEXT NOT NULL DEFAULT ''`, `created_by … CASCADE`, `created_at`, `updated_at` | índice `idx_campaign_sessions_campaign(campaign_id, date)`; `request_id` (010) |
| `notes` | `id TEXT PK`, `campaign_id … CASCADE`, `session_id TEXT REFERENCES campaign_sessions(id) ON DELETE SET NULL`, `title TEXT NOT NULL`, `body TEXT NOT NULL DEFAULT ''`, `visibility TEXT NOT NULL DEFAULT 'gm_only' CHECK (visibility IN ('gm_only','public'))`, `tags_json TEXT NOT NULL DEFAULT '[]'`, `position INTEGER NOT NULL DEFAULT 0`, `created_by … CASCADE`, `created_at`, `updated_at` | índices `idx_notes_campaign(campaign_id, position, created_at)` e `idx_notes_session(session_id)`; `request_id` (010) |

`events` reconstruída com `type` incluindo `note`, `session` (`003:1-20`).

### 2.4 `004-combat.sql` — `[V]` `004-combat.sql:1-46`

| Tabela | Colunas | Notas |
|---|---|---|
| `combat_sessions` | `id TEXT PK`, `campaign_id … CASCADE`, `title TEXT NOT NULL`, `status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','ended'))`, `round INTEGER NOT NULL DEFAULT 1 CHECK (round >= 1)`, `current_turn INTEGER NOT NULL DEFAULT 0 CHECK (current_turn >= 0)`, `created_by … CASCADE`, `created_at`, `updated_at`, `ended_at TEXT` | índice `idx_combat_sessions_campaign(campaign_id, created_at)`; **único parcial** `idx_combat_sessions_one_active(campaign_id) WHERE status='active'` (garante 1 combate ativo por campanha); `request_id` + único parcial (010) |
| `combatants` | `id TEXT PK`, `combat_session_id … CASCADE`, `name TEXT NOT NULL`, `initiative INTEGER NOT NULL CHECK (initiative BETWEEN -99 AND 999)`, `position INTEGER NOT NULL`, `created_at`, `updated_at` | índice `idx_combatants_combat(combat_session_id, position)`; `request_id` + único parcial (010) |

`events` reconstruída com `type` incluindo `combat` (`004:1-20`).

### 2.5 `005-whisper.sql` / `006-handout.sql` / `009-hp-events.sql`

- `005`: `events` reconstruída — `type` inclui `whisper`, `visibility` inclui `whisper` (`005-whisper.sql:1-25`).
- `006`: `events` reconstruída — `type` inclui `handout` (`006-handout.sql:1-25` — mesmo padrão da 005).
- `009`: `events` reconstruída — `type` final do original: `('message','roll','note','session','combat','whisper','handout','hp')`; `visibility`: `('public','gm','whisper')` (`009-hp-events.sql:7-25`).

**Padrão de reconstrução de `events` (obrigatório manter em qualquer migração futura):** criar `events_new` com o novo CHECK; `INSERT … SELECT` preservando `id`; copiar `sqlite_sequence` (`events` → `events_new`, e `MAX` se ambos existirem); `DROP TABLE events`; `ALTER TABLE events_new RENAME TO events`; recriar `idx_events_campaign(campaign_id, id)` (`003:10-20`; `004:10-20`; `009:16-25`).

### 2.6 `007` / `008`

| Migração | Mudança | Evidência |
|---|---|---|
| `007-combat-character-link.sql` | `ALTER TABLE combatants ADD COLUMN character_id TEXT REFERENCES characters(id) ON DELETE SET NULL`; índice `idx_combatants_character` | `007:8-10` |
| `008-combat-conditions.sql` | `combat_conditions(combatant_id … CASCADE, condition_id TEXT NOT NULL, label TEXT NOT NULL, summary TEXT NOT NULL, level INTEGER CHECK (level IS NULL OR level BETWEEN 1 AND 6), duration TEXT CHECK (duration IS NULL OR length 1–40), created_at, updated_at, PK(combatant_id, condition_id))`; índice `idx_combat_conditions_combatant(combatant_id, created_at, condition_id)` | `008:13-24` |

### 2.7 Estado final de `events` após 011 — `[V]` `011-events-recipient-request.sql:18-56`

Colunas: `id INTEGER PK AUTOINCREMENT`, `campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE`, `type TEXT NOT NULL CHECK (type IN ('message','roll','note','session','combat','whisper','handout','hp'))`, `visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public','gm','whisper'))`, `actor_user_id TEXT REFERENCES users(id)`, `payload_json TEXT NOT NULL`, `created_at TEXT NOT NULL`, **`recipient_user_id TEXT REFERENCES users(id) ON DELETE SET NULL`**, **`request_id TEXT`**.

Índices após 011:
- `idx_events_campaign(campaign_id, id)` (009/011)
- `idx_events_whisper_recipient(campaign_id, recipient_user_id, id) WHERE visibility='whisper'` (011:46-48)
- `idx_events_message_request UNIQUE (campaign_id, actor_user_id, request_id) WHERE type='message' AND request_id IS NOT NULL` (011:50-52)
- `idx_events_whisper_request(campaign_id, actor_user_id, request_id) WHERE type='whisper' AND request_id IS NOT NULL` (não único; 011:54-56)

### 2.8 `010-request-idempotency.sql` — `[V]` `010:8-33`

`request_id TEXT` + índice único parcial em: `campaigns(request_id)`, `messages(campaign_id, user_id, request_id)`, `characters(campaign_id, owner_user_id, request_id)`, `notes(campaign_id, created_by, request_id)`, `campaign_sessions(campaign_id, created_by, request_id)`, `statblocks(owner_user_id, request_id)`, `combat_sessions(campaign_id, created_by, request_id)`, `combatants(combat_session_id, request_id)`, `invites(campaign_id, created_by, request_id)`.

### 2.9 `012-password-resets.sql` — `[V]` `012:9-20`

`password_resets(id TEXT PK, user_id … CASCADE, campaign_id … CASCADE, created_by … CASCADE, token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, used_at TEXT, revoked_at TEXT, created_at TEXT NOT NULL)`; índice `idx_password_resets_user(user_id)`.

---

## 3 · Índices — inventário consolidado (após 012)

| Tabela | Índices |
|---|---|
| users | `idx_users_email` (UNIQUE, `COLLATE NOCASE`) |
| sessions | `idx_sessions_user`; `token_hash` UNIQUE (coluna) |
| memberships | PK `(campaign_id, user_id)`; `idx_memberships_user` |
| invites | `idx_invites_campaign`; `token_hash` UNIQUE; `idx_invites_request` (parcial) |
| characters | `idx_characters_campaign`; `idx_characters_request` (parcial) |
| uploads | `idx_uploads_character` |
| events | `idx_events_campaign`; `idx_events_whisper_recipient`; `idx_events_message_request` (UNIQUE); `idx_events_whisper_request` (+ novos da 013) |
| rolls | `idx_rolls_request` (UNIQUE parcial) |
| messages | `idx_messages_campaign`; `idx_messages_request` (UNIQUE parcial) |
| campaigns | `idx_campaigns_request` (UNIQUE parcial) |
| statblocks | `idx_statblocks_owner`; `idx_statblocks_request` (UNIQUE parcial) |
| statblock_shares | PK `(statblock_id, campaign_id)`; `idx_statblock_shares_campaign` |
| campaign_sessions | `idx_campaign_sessions_campaign`; `idx_campaign_sessions_request` (UNIQUE parcial) |
| notes | `idx_notes_campaign`; `idx_notes_session`; `idx_notes_request` (UNIQUE parcial) |
| combat_sessions | `idx_combat_sessions_campaign`; `idx_combat_sessions_one_active` (UNIQUE parcial); `idx_combat_sessions_request` (UNIQUE parcial) |
| combatants | `idx_combatants_combat`; `idx_combatants_character`; `idx_combatants_request` (UNIQUE parcial) |
| combat_conditions | PK `(combatant_id, condition_id)`; `idx_combat_conditions_combatant` |
| password_resets | `idx_password_resets_user`; `token_hash` UNIQUE |

---

## 4 · Migração nova — `013-death-save-events.sql` (ADR-0013)

**O que muda:** (a) `events.type` ganha `death_save` (evento público do teste de morte/marcação manual); (b) índices únicos parciais de idempotência para `death_save` e `hp` (rotas novas) e para `combat` quando `request_id` tem prefixo `skip-` (rota `skip-turn`). **Nenhuma tabela nova; nenhuma coluna nova; nenhum dado de morte em `combatants`** (o estado vive em `characters.sheet_json.hp.deathSaves` e deriva em `deathState`).

```sql
-- 013-death-save-events.sql — Fase B (ADR-0013)
-- 1) events.type passa a aceitar 'death_save' (teste de morte e marcação
--    manual do GM — payload público, visível a todos: ux\10 §4.6).
-- 2) Idempotência por request_id para os eventos das rotas novas:
--    death_save (teste), hp (dano/cura via POST /hp) e combat skip-turn.
--    O evento `hp` emitido por PUT /sheet continua com request_id NULL
--    (a idempotência do save é a do personagem) — não colide aqui.
-- Reconstrói `events` no padrão das migrações 003/004/005/006/009,
-- preservando id, sqlite_sequence, recipient_user_id e request_id (011).
-- Nenhuma outra tabela é tocada.

CREATE TABLE events_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'message', 'roll', 'note', 'session', 'combat', 'whisper', 'handout', 'hp', 'death_save'
  )),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'gm', 'whisper')),
  actor_user_id TEXT REFERENCES users(id),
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

-- Novos (Fase B)
CREATE UNIQUE INDEX idx_events_death_save_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'death_save' AND request_id IS NOT NULL;
CREATE UNIQUE INDEX idx_events_hp_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'hp' AND request_id IS NOT NULL;
CREATE UNIQUE INDEX idx_events_combat_skip_request ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'combat' AND request_id IS NOT NULL AND substr(request_id, 1, 5) = 'skip-';

-- Busca do estado atual de morte por personagem no histórico (marcação/roleta)
CREATE INDEX idx_events_death_save_character ON events(campaign_id, id)
  WHERE type = 'death_save';
```

Notas de implementação:
- `substr(request_id,1,5) = 'skip-'` (e não `LIKE`) por ser determinístico em índice parcial; a rota `skip-turn` valida `requestId` com prefixo `skip-` (`contrato-api.md` §3.5).
- Por que não há coluna nova: `hp.deathSaves` já existe no JSON da ficha (validado 0–3, `sheet-schema.js:132-146`) e `deathState` já é derivado (`sheet-calc-combat.js:102-106`). A ficha continua sendo a única fonte do estado de morte; o DTO de combate só passa a **expor** `deathState`/`deathSaves` (`contrato-api.md` §4.3).
- `rolls.event_id` aponta para o evento `death_save` quando houve rolagem (auditoria do d20 em `rolls.result_json`), sem alterar o schema de `rolls`.
- `messages` permanece legado e intocado.

---

## 5 · Payloads persistidos novos (sem mudança de schema)

| Onde | Formato | Exemplo |
|---|---|---|
| `events` (`type='death_save'`) | JSON do payload (`contrato-api.md` §3.3/§3.4) | `{"characterId":"…","characterName":"Lira","combatantId":"…","rollId":"…","d20":12,"outcome":"success","successes":2,"failures":1,"deathState":"dying","manual":false,"requestId":"…"}` |
| `events` (`type='hp'`, estendido) | payload acima + `deathSaves:{successes,failures}` e `cause` | `{"action":"hp_changed","characterId":"…","characterName":"Lira","before":3,"after":0,"max":12,"deathState":"dying","deathSaves":{"successes":0,"failures":0},"cause":"damage"}` |
| `events` (`type='combat'`, `action='turn_skipped'`) | `{ combatId, skippedCombatantId, skippedName, round, currentTurn, currentCombatantId }` | — |
| `rolls` (teste de morte) | `expression='1d20'`, `result_json` no formato de `dice.js:132-168` (com `kept:true`), `visibility='public'`, `event_id` = id do `death_save` | — |

**`PUT /sheet`** emite `hp` com `request_id NULL` (comportamento original preservado — `sheets.route.js:96-123` não grava `request_id` no evento).

---

## 6 · Integridade, concorrência e retenção

- **FKs:** `foreign_keys=ON`; durante migração o runner desliga, roda `foreign_key_check` ao final (`db.js:18-58`). `ON DELETE CASCADE` em campanha → membros, convites, personagens, uploads, eventos, rolls, notas, sessões, combates, NPC shares, resets; `ON DELETE SET NULL` em `characters.portrait_upload_id`, `combatants.character_id`, `notes.session_id`, `events.recipient_user_id`, `rolls.event_id`.
- **Um combate ativo por campanha:** índice único parcial `idx_combat_sessions_one_active` (`004:35`) — `409 combat_active` (`combat.js:222-243`).
- **Concorrência:** `better-sqlite3` síncrono + transações `IMMEDIATE` onde há corrida (setup, aceite/join, idempotência, combate, morte). Concorrência otimista `updated_at`/ETag (`concurrency.js:27-116`; `characters.updated_at`, `combat_sessions.updated_at`, `notes.updated_at`).
- **Idempotência:** índices únicos parciais por `(escopo, dono, request_id)` (010/011 + 013). Retry devolve o registro existente com `200`.
- **Higiene (`housekeeping.js`):** sessões expiradas/revogadas expurgadas após `SESSION_RETENTION_DAYS` (7); sussurros após `WHISPER_RETENTION_DAYS` (30; 0 desliga); poda opcional de `events` por idade/teto (`EVENT_RETENTION_DAYS=0`, `EVENT_RETENTION_MAX_PER_CAMPAIGN=0` = desligado) (`config.js:39-50`; `housekeeping.js:107-133`).
- **`death_save`/`hp` e retenção:** sujeitos à mesma poda opcional de `events` (padrão: histórico infinito); o estado atual continua em `characters.sheet_json`.

---

## 7 · Backup, restauração e volume

- `npm run backup` → `VACUUM INTO` + `PRAGMA integrity_check` + gzip em `BACKUPS_DIR/mestral-AAAAMMDDHHMMSS.db.gz`; retenção **7 diários + 4 semanais (ISO UTC) + 12 mensais (UTC)** (`scripts/backup.mjs`; `README.md:34`, `:121`).
- `npm run restore -- <backup> <dir> [--force]` valida `integrity_check` + tabelas `schema_migrations`, `users`, `campaigns`, escreve via temporário atômico (`scripts/restore.mjs`; `README.md:35`).
- Uploads são arquivos fora do DB (`DATA_DIR/uploads/`): o backup externo do GitHub inclui `.uploads.tar.gz` + `.manifest.json` com `sha256` (`.github\workflows\backup.yml`).
- Volume Fly: `mestral_data` em `/data` (1 GB no original; crescer quando > 70%). **Fase B:** novo `DB_PATH` em subpasta (`/data/fase-b/mestral.db`, `/data/fase-b/uploads`, `/data/fase-b/backups`) para **não** sobrescrever `/data/mestral.db` do original — decisão do card BFly; `<NV>` `docs/operacao.md` não lido.

---

## 8 · Migrações a criar / checklist de aceite do modelo

- [x] **001–012:** cópia idêntica do original para `app\server\migrations\`.
- [x] **013-death-save-events.sql:** criada nesta card (`app\server\migrations\013-death-save-events.sql` — o arquivo é criado pelo card B2; o SQL canônico está em §4).
- [ ] **Nenhuma outra migração** é necessária para ADR-0012 (join usa `invites.used_at`/`used_by` + `memberships`), ADR-0014 (V/D é expressão), ADR-0009 (tema do dispositivo), retrato (`DELETE` usa `characters.portrait_upload_id` + `uploads`).
- [ ] Aplicar do zero (001→013) e aplicar sobre um banco já migrado até 012 com eventos antigos: `events.id` preservados, `sqlite_sequence` igual ao máximo histórico, `recipient_user_id`/`request_id` preservados, `foreign_key_check` vazio.
- [ ] `PRAGMA integrity_check` = `ok`; `schema_migrations` registra 013.

> **Nota do card U4 (auth v2, 30/12/2026):** a **migração 014** (`014-auth-v2.sql`) é definida em **`auth-v2\modelo-auth.md` §3** — não neste doc. Ela reconstrói `users` (`password_hash` nullable, `email_verified_at`), cria `user_identities` e `auth_tokens`, reconstrói `events`/`rolls`/`messages`/`notes`/`campaign_sessions`/`combat_sessions` (FKs da exclusão de conta) e `invites` (convite por e-mail). `password_resets` (012) continua legada. Este documento descreve o estado **até a 013**; o estado após a 014 está em `auth-v2\modelo-auth.md` §2 e §5.

> **Nota do card RL1 (rótulo da rolagem, 31/12/2026):** a **migração 015** (`app\server\migrations\015-roll-label.sql`) é só `ALTER TABLE rolls ADD COLUMN label TEXT NULL;` — aditiva, sem reconstrução nem backfill (rolagens antigas ficam `NULL`). O evento `roll` leva `label` no `payload_json` quando presente (como o `dc`). Contrato em `contrato-api.md` §2.8; evidência em `evidencia\pos-fase-b\rl1-roll-label.md`.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` — payloads, rotas que gravam cada tabela e evento (§3–§5).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` — armazenamento, backup, limites, PWA.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\migrations\` — `001-init.sql` … `012-password-resets.sql` (lidos linha a linha; base de §2).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\sheet-schema.js:132-146`, `:329-348` — `hp.deathSaves` e o documento `sheet_json`.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\sheet-calc-combat.js:71-115` — `deathState` derivado.
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\combat.js:40-76` — `linkedSheetSummary` (PV/CA/condições derivados; base para expor `deathState`).
- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\db.js:18-58` — runner de migrações (WAL, `foreign_keys`, `busy_timeout`).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` §4 — resumo conferido das 12 migrações e 18 tabelas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0013-testes-de-morte-fase-b.md` — decisão que justifica a 013.
