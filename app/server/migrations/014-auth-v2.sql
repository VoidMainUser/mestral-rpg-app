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
