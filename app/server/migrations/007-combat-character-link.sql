-- AR-10/C1 (backlog B2, parecer UI T6 / UX #3): combatente do tracker
-- vinculado a um personagem/ficha da campanha. `character_id` é opcional
-- (NULL = combatente manual, comportamento atual) e é a ÚNICA fonte do
-- vínculo persistido; PV/CA NÃO são copiados para a tabela — derivam da
-- ficha (`characters.sheet_json`) a cada leitura (ver docs/combat-link-ar10.md).
-- FK com SET NULL: apagar o personagem nunca apaga o combatente; o vínculo
-- cai para manual. Índice cobre a busca inversa (personagem -> linhas).
ALTER TABLE combatants ADD COLUMN character_id TEXT
  REFERENCES characters(id) ON DELETE SET NULL;
CREATE INDEX idx_combatants_character ON combatants(character_id);
