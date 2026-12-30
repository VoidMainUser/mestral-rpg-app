import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)))
const BODY_LIMIT = 16384
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024

function numberOr(value, fallback) {
  if (value === undefined || value === '') return fallback
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

// Contadores/TTLs de higiene (MEL-21/BE-06): aceitam 0 ou positivo; valor
// negativo ou não numérico cai no padrão (nunca liga poda por engano).
function nonNegativeOr(value, fallback) {
  const parsed = numberOr(value, fallback)
  return parsed >= 0 ? parsed : fallback
}

// MEL-24/SEC B-04: limites positivos (0/negativo inválido cai no padrão —
// nunca desliga o limitador por engano de digitação).
function positiveOr(value, fallback) {
  const parsed = numberOr(value, fallback)
  return parsed >= 1 ? parsed : fallback
}

export function loadConfig(env = process.env) {
  const port = numberOr(env.PORT, 3000)
  const host = env.HOST || '0.0.0.0'
  const nodeEnv = env.NODE_ENV || 'development'
  const dataDir = resolve(env.DATA_DIR || './data')
  const dbPath = env.DB_PATH ? resolve(env.DB_PATH) : join(dataDir, 'mestral.db')
  const uploadsDir = env.UPLOADS_DIR ? resolve(env.UPLOADS_DIR) : join(dataDir, 'uploads')
  const backupsDir = env.BACKUPS_DIR ? resolve(env.BACKUPS_DIR) : join(dataDir, 'backups')
  const staticDir = env.STATIC_DIR ? resolve(env.STATIC_DIR) : join(REPO_ROOT, 'web', 'dist')
  const secureCookies = env.COOKIE_SECURE === 'true' || nodeEnv === 'production'
  const sessionTtlDays = numberOr(env.SESSION_TTL_DAYS, 30)
  // BE-06 (MEL-21): retenção/limpeza configurável (ver server/src/housekeeping.js).
  // - sessionRetentionDays: dias que uma sessão revogada/expirada fica no banco antes do expurgo (0 = expurgo imediato).
  // - eventRetentionDays: poda de `events` mais antigos que N dias (0 = desligada; histórico infinito, padrão seguro).
  // - eventRetentionMaxPerCampaign: teto de eventos por campanha, mais antigos podados (0 = desligado).
  // - housekeepingIntervalMinutes: intervalo do agendador interno (0 = desliga o timer; o boot ainda roda uma vez).
  const sessionRetentionDays = nonNegativeOr(env.SESSION_RETENTION_DAYS, 7)
  const eventRetentionDays = nonNegativeOr(env.EVENT_RETENTION_DAYS, 0)
  const eventRetentionMaxPerCampaign = nonNegativeOr(env.EVENT_RETENTION_MAX_PER_CAMPAIGN, 0)
  const housekeepingIntervalMinutes = nonNegativeOr(env.HOUSEKEEPING_INTERVAL_MINUTES, 60)
  // SEC B-03 (MEL-24): retenção própria do sussurro (dias). Padrão 30 dias
  // (ligado por padrão — é dado sensível); 0 desliga o expurgo do sussurro.
  const whisperRetentionDays = nonNegativeOr(env.WHISPER_RETENTION_DAYS, 30)
  // SEC B-04 (MEL-24): rate limit de escritas HTTP. Balde generoso por
  // usuário/sessão e por IP para não atrapalhar mesa normal; cota menor por
  // família sensível (sussurro/mensagem/rolagem/handout) e janela longa para
  // importação de campanha.
  const writeRateLimitWindowMs = positiveOr(env.WRITE_RATE_LIMIT_WINDOW_MS, 60000)
  const writeRateLimitPerUser = positiveOr(env.WRITE_RATE_LIMIT_PER_USER, 300)
  const writeRateLimitPerIp = positiveOr(env.WRITE_RATE_LIMIT_PER_IP, 600)
  const sensitiveWriteRateLimitPerUser = positiveOr(env.SENSITIVE_WRITE_RATE_LIMIT_PER_USER, 120)
  const importRateLimitWindowMs = positiveOr(env.IMPORT_RATE_LIMIT_WINDOW_MS, 600000)
  const importRateLimitPerUser = positiveOr(env.IMPORT_RATE_LIMIT_PER_USER, 20)
  const importRateLimitPerIp = positiveOr(env.IMPORT_RATE_LIMIT_PER_IP, 40)
  // S-05/BF: health/metrics são públicos e o health faz probe de escrita +
  // BEGIN IMMEDIATE; resultado cacheado por alguns segundos e limitador por IP
  // também nesses GETs de sonda.
  const healthCacheMs = nonNegativeOr(env.HEALTH_CACHE_MS, 5000)
  const probeRateLimitWindowMs = positiveOr(env.PROBE_RATE_LIMIT_WINDOW_MS, 60000)
  const probeRateLimitPerIp = positiveOr(env.PROBE_RATE_LIMIT_PER_IP, 120)
  // Q1/BETA-J1-03: teto de sockets WS por usuário/IP configurável por env.
  // Padrão 12 por usuário (2 abas + celular + tablet + PWA/reloads) e 50 por
  // IP real do cliente atrás do proxy (X-Forwarded-For).
  const wsMaxSocketsPerUser = positiveOr(env.WS_MAX_SOCKETS_PER_USER, 12)
  const wsMaxSocketsPerIp = positiveOr(env.WS_MAX_SOCKETS_PER_IP, 50)
  const logLevel = env.LOG_LEVEL || 'info'
  // D1 (dominio proprio mestral-rpg.com.br): origem canonica. Vazia = desligado
  // (comportamento anterior). Quando definida, GET/HEAD no host `www.<apex>`
  // sao redirecionados 301 para a origem canonica; /api e /ws nunca sao
  // redirecionados. Valor invalido nao derruba o boot: o recurso fica off.
  let canonicalOrigin = ''
  let canonicalHost = ''
  if (env.CANONICAL_ORIGIN) {
    try {
      const parsed = new URL(env.CANONICAL_ORIGIN)
      canonicalOrigin = parsed.origin
      canonicalHost = parsed.hostname.toLowerCase()
    } catch {
      canonicalOrigin = ''
      canonicalHost = ''
    }
  }

  return Object.freeze({
    port,
    host,
    nodeEnv,
    dataDir,
    dbPath,
    uploadsDir,
    backupsDir,
    staticDir,
    secureCookies,
    sessionTtlDays,
    sessionRetentionDays,
    eventRetentionDays,
    eventRetentionMaxPerCampaign,
    housekeepingIntervalMinutes,
    whisperRetentionDays,
    writeRateLimitWindowMs,
    writeRateLimitPerUser,
    writeRateLimitPerIp,
    sensitiveWriteRateLimitPerUser,
    importRateLimitWindowMs,
    importRateLimitPerUser,
    importRateLimitPerIp,
    healthCacheMs,
    probeRateLimitWindowMs,
    probeRateLimitPerIp,
    wsMaxSocketsPerUser,
    wsMaxSocketsPerIp,
    logLevel,
    canonicalOrigin,
    canonicalHost,
    bodyLimit: BODY_LIMIT,
    maxUploadBytes: MAX_UPLOAD_BYTES,
  })
}
