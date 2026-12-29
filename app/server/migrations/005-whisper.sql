-- AR-8/B2 · Sussurro de texto do GM (parecer UX #7): evento privado entre
-- o GM e UM jogador. Novo tipo `whisper` e nova visibilidade `whisper` em
-- events — o destinatário vai no payload (recipientUserId), nunca em coluna
-- consultável por terceiros. A entrega/listagem filtra no servidor por
-- actor/destinatário, e o export exclui sussurros (ver docs/sussurro-ar8.md).
CREATE TABLE events_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('message', 'roll', 'note', 'session', 'combat', 'whisper')),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'gm', 'whisper')),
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
