-- ARQ-09 (MEL-25): recuperação de senha sem e-mail.
-- O GM de uma mesa gera um código de uso único para um jogador da própria
-- campanha definir uma nova senha (o app não envia e-mail). O banco guarda
-- só o hash SHA-256 do token — o valor em claro só existe na resposta da
-- geração — com expiração, uso único (`used_at`) e revogação
-- (`revoked_at`, ao gerar um código novo ou ao consumir).
-- `campaign_id` refere a mesa que autorizou o código: apagar a campanha
-- invalida o código pendente.
CREATE TABLE password_resets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  revoked_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_password_resets_user ON password_resets(user_id);
