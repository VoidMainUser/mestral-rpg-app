-- AR-12/C3 (backlog B4, parecer UI T6 / UX #3): condições do tracker de
-- combate por combatente. Tabela N:N própria (não coluna JSON): cada linha
-- é UMA condição do catálogo fixo do sistema (`condition_id` em
-- server/src/srd2024.js — as 15 condições 5e/2024, incl. exaustão), para a
-- qual o domínio grava também o rótulo/sumo do catálogo no momento da
-- aplicação (snapshot legível mesmo se o catálogo mudar depois) e os
-- metadados opcionais da aplicação: `level` (1–6, uso típico: nível de
-- exaustão) e `duration` (texto curto livre, ex.: "1 rodada", "1 min").
-- A unicidade (combatente, condição) é garantida pela PK composta —
-- reaplicar a mesma condição substitui nível/duração (upsert), nunca
-- duplica. FK CASCADE: remover o combatente (DELETE /combatants/:id) ou
-- encerrar/apagar o combate apaga as condições junto, sem órfãs.
CREATE TABLE combat_conditions (
  combatant_id TEXT NOT NULL REFERENCES combatants(id) ON DELETE CASCADE,
  condition_id TEXT NOT NULL,
  label TEXT NOT NULL,
  summary TEXT NOT NULL,
  level INTEGER CHECK (level IS NULL OR level BETWEEN 1 AND 6),
  duration TEXT CHECK (duration IS NULL OR (length(duration) >= 1 AND length(duration) <= 40)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (combatant_id, condition_id)
);
CREATE INDEX idx_combat_conditions_combatant ON combat_conditions(combatant_id, created_at, condition_id);
