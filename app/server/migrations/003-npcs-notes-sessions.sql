CREATE TABLE events_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('message', 'roll', 'note', 'session')),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'gm')),
  actor_user_id TEXT REFERENCES users(id),
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
INSERT INTO events_new (id, campaign_id, type, visibility, actor_user_id, payload_json, created_at)
SELECT id, campaign_id, type, visibility, actor_user_id, payload_json, created_at FROM events;
INSERT INTO sqlite_sequence (name, seq)
SELECT 'events_new', seq FROM sqlite_sequence
WHERE name = 'events' AND NOT EXISTS (SELECT 1 FROM sqlite_sequence WHERE name = 'events_new');
UPDATE sqlite_sequence SET seq = (SELECT MAX(seq) FROM sqlite_sequence WHERE name IN ('events_new', 'events'))
WHERE name = 'events_new';
DROP TABLE events;
-- As duas instruções em sqlite_sequence preservam a sequência histórica (inclusive maior id já excluído) antes do DROP; o RENAME renomeia a linha de events_new para events.
ALTER TABLE events_new RENAME TO events;
CREATE INDEX idx_events_campaign ON events(campaign_id, id);

CREATE TABLE statblocks (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_statblocks_owner ON statblocks(owner_user_id);

CREATE TABLE statblock_shares (
  statblock_id TEXT NOT NULL REFERENCES statblocks(id) ON DELETE CASCADE,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  fields_json TEXT NOT NULL,
  shared_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  shared_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (statblock_id, campaign_id)
);
CREATE INDEX idx_statblock_shares_campaign ON statblock_shares(campaign_id);

CREATE TABLE campaign_sessions (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_campaign_sessions_campaign ON campaign_sessions(campaign_id, date);

CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  session_id TEXT REFERENCES campaign_sessions(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'gm_only' CHECK (visibility IN ('gm_only', 'public')),
  tags_json TEXT NOT NULL DEFAULT '[]',
  position INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_notes_campaign ON notes(campaign_id, position, created_at);
CREATE INDEX idx_notes_session ON notes(session_id);
