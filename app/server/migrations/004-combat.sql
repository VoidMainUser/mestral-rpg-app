CREATE TABLE events_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('message', 'roll', 'note', 'session', 'combat')),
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

CREATE TABLE combat_sessions (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  round INTEGER NOT NULL DEFAULT 1 CHECK (round >= 1),
  current_turn INTEGER NOT NULL DEFAULT 0 CHECK (current_turn >= 0),
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  ended_at TEXT
);
CREATE INDEX idx_combat_sessions_campaign ON combat_sessions(campaign_id, created_at);
CREATE UNIQUE INDEX idx_combat_sessions_one_active ON combat_sessions(campaign_id) WHERE status = 'active';

CREATE TABLE combatants (
  id TEXT PRIMARY KEY,
  combat_session_id TEXT NOT NULL REFERENCES combat_sessions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  initiative INTEGER NOT NULL CHECK (initiative BETWEEN -99 AND 999),
  position INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_combatants_combat ON combatants(combat_session_id, position);
