-- 016-push.sql — PU4 (Web Push: notificacoes no aparelho).
-- 1) push_subscriptions: uma linha por assinatura de navegador (PushManager.
--    subscribe). `endpoint` e UNICO (o mesmo navegador re-assina -> mesma
--    linha, mesmo id); `p256dh`/`auth` sao as chaves de criptografia da
--    assinatura. Sem `user_agent` no v1 (DP-09 da UX). `revoked_at` marca
--    desativada (a linha e mantida; 404/410 do servico de push apaga).
--    FK ON DELETE CASCADE: excluir a conta leva as assinaturas junto
--    (ADR-0019).
-- 2) notification_prefs: preferencias por usuario e tipo (convites | vez |
--    sessao). REV24-01 (FIX-PU1): DEFAULT 0 — sem linha (e linha criada sem
--    as colunas) = NENHUM tipo ligado; as prefs nascem do PUT /api/push/prefs
--    ou das `prefs` iniciais do POST /api/push/subscriptions.
--    Vale para todos os aparelhos do usuario.
-- Nada mais e tocado (eventos/feed/rotas herdadas ficam iguais).
-- Idempotencia: o runner (db.js) registra esta migracao em
-- `schema_migrations` e nao reaplica.
CREATE TABLE push_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT,
  revoked_at TEXT
);
CREATE INDEX idx_push_subscriptions_user ON push_subscriptions(user_id);

CREATE TABLE notification_prefs (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  convites INTEGER NOT NULL DEFAULT 0 CHECK (convites IN (0, 1)),
  vez INTEGER NOT NULL DEFAULT 0 CHECK (vez IN (0, 1)),
  sessao INTEGER NOT NULL DEFAULT 0 CHECK (sessao IN (0, 1)),
  updated_at TEXT NOT NULL
);
