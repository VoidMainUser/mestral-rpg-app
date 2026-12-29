-- MEL-19/FE-11 · Idempotência das escritas: `request_id` nas tabelas de
-- criação (espelho do padrão de `rolls`, migração 001). O cliente gera um
-- id por GESTO e o reutiliza na MESMA tentativa (retry após timeout/
-- offline); o servidor deduplica por (dono, escopo, request_id) e devolve
-- o registro existente sem duplicar campanha/mensagem/combatente.
-- Índices parciais ÚNICOS (request_id IS NOT NULL) — linhas antigas sem id
-- nunca colidem. Nenhuma tabela nova; nenhuma coluna de negócio muda.
ALTER TABLE campaigns ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_campaigns_request ON campaigns(request_id) WHERE request_id IS NOT NULL;

ALTER TABLE messages ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_messages_request ON messages(campaign_id, user_id, request_id) WHERE request_id IS NOT NULL;

ALTER TABLE characters ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_characters_request ON characters(campaign_id, owner_user_id, request_id) WHERE request_id IS NOT NULL;

ALTER TABLE notes ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_notes_request ON notes(campaign_id, created_by, request_id) WHERE request_id IS NOT NULL;

ALTER TABLE campaign_sessions ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_campaign_sessions_request ON campaign_sessions(campaign_id, created_by, request_id) WHERE request_id IS NOT NULL;

ALTER TABLE statblocks ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_statblocks_request ON statblocks(owner_user_id, request_id) WHERE request_id IS NOT NULL;

ALTER TABLE combat_sessions ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_combat_sessions_request ON combat_sessions(campaign_id, created_by, request_id) WHERE request_id IS NOT NULL;

ALTER TABLE combatants ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_combatants_request ON combatants(combat_session_id, request_id) WHERE request_id IS NOT NULL;

ALTER TABLE invites ADD COLUMN request_id TEXT;
CREATE UNIQUE INDEX idx_invites_request ON invites(campaign_id, created_by, request_id) WHERE request_id IS NOT NULL;
