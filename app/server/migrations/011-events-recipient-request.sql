-- MEL-21 (ARQ-04/BE-12/BE-14) · Higiene do modelo de eventos:
-- 1. `recipient_user_id`: destinatário do sussurro em coluna própria (era
--    `json_extract(payload_json,'$.recipientUserId')` no WHERE de todo
--    listEvents) + índice parcial para as linhas `visibility='whisper'`.
--    `canReadEvent` segue a fonte única da regra; o payload continua sendo
--    a fonte do DTO (a coluna é derivada e re-escrita pelo appendEvent).
-- 2. `request_id`: id da tentativa (idempotência MEL-19) em coluna própria,
--    em vez de viver só no payload (`json_extract` na busca de retry) ou
--    só na tabela `messages`. Permite a rota de mensagem deduplicar com
--    `events` como fonte única, sem gravar a cópia morta em `messages`.
-- Backfill: colunas derivadas dos dados existentes (sussurro/destinatário,
-- requestId de payload e de `messages.request_id` para mensagens legadas).
-- Índices parciais: o único de mensagem reproduz a unicidade que o índice
-- parcial de `messages` garantia; sussurro fica não-único (linhas legadas
-- poderiam ter duplicata pré-MEL-19). Sem reconstrução de tabela e sem
-- mudança nos CHECKs de tipo/visibilidade (ARQ-04 backlog: payloadVersion e
-- enum em tabela de referência ficam para card próprio).
ALTER TABLE events ADD COLUMN recipient_user_id TEXT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE events ADD COLUMN request_id TEXT;

UPDATE events
   SET recipient_user_id = json_extract(payload_json, '$.recipientUserId')
 WHERE visibility = 'whisper'
   AND json_valid(payload_json)
   AND typeof(json_extract(payload_json, '$.recipientUserId')) = 'text'
   AND json_extract(payload_json, '$.recipientUserId') IN (SELECT id FROM users);

UPDATE events
   SET request_id = json_extract(payload_json, '$.requestId')
 WHERE type IN ('message', 'whisper')
   AND json_valid(payload_json)
   AND typeof(json_extract(payload_json, '$.requestId')) = 'text';

UPDATE events
   SET request_id = (
     SELECT m.request_id FROM messages m
      WHERE m.event_id = events.id AND m.request_id IS NOT NULL
      LIMIT 1
   )
 WHERE type = 'message'
   AND request_id IS NULL
   AND EXISTS (
     SELECT 1 FROM messages m WHERE m.event_id = events.id AND m.request_id IS NOT NULL
   );

CREATE INDEX idx_events_whisper_recipient
  ON events(campaign_id, recipient_user_id, id)
  WHERE visibility = 'whisper';

CREATE UNIQUE INDEX idx_events_message_request
  ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'message' AND request_id IS NOT NULL;

CREATE INDEX idx_events_whisper_request
  ON events(campaign_id, actor_user_id, request_id)
  WHERE type = 'whisper' AND request_id IS NOT NULL;
