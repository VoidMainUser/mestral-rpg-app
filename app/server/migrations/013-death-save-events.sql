-- 013-death-save-events.sql — Fase B (ADR-0013)
-- 1) events.type passa a aceitar 'death_save' (teste de morte e marcacao
--    manual do GM — payload publico, visivel a todos: ux\10 §4.6).
-- 2) Idempotencia por request_id para os eventos das rotas novas:
--    death_save (teste), hp (dano/cura via POST /hp) e combat skip-turn.
--    O evento `hp` emitido por PUT /sheet continua com request_id NULL
--    (a idempotencia do save e a do personagem) — nao colide aqui.
-- Reconstroi `events` no padrao das migracoes 003/004/005/006/009,
-- preservando id, sqlite_sequence, recipient_user_id e request_id (011).
-- Nenhuma outra tabela e tocada.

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

-- Busca do estado atual de morte por personagem no historico (marcacao/roleta)
CREATE INDEX idx_events_death_save_character ON events(campaign_id, id)
  WHERE type = 'death_save';
