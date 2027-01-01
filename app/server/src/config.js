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

// PU4 (Web Push): enderecos de servico de push aceitos por padrao na
// assinatura (defesa de SSRF: o servidor faz POST para o endpoint guardado).
// Lista separada por virgula em PUSH_ALLOWED_HOSTS; `*` desliga a restricao.
const DEFAULT_PUSH_ALLOWED_HOSTS = [
  'fcm.googleapis.com',
  'push.apple.com',
  'push.services.mozilla.com',
  'notify.windows.com',
]

function base64UrlBytes(value, expected, prefixByte = null) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) return false
  const buffer = Buffer.from(value, 'base64url')
  if (buffer.length !== expected) return false
  if (prefixByte !== null && buffer[0] !== prefixByte) return false
  return true
}

// VAPID: chave publica = ponto nao comprimido P-256 (65 bytes, 0x04);
// privada = 32 bytes; subject = mailto: ou https://. Nunca logar os valores.
function vapidProblem({ publicKey, privateKey, subject }) {
  if (publicKey === '' || privateKey === '' || subject === '') return 'missing'
  if (!base64UrlBytes(publicKey, 65, 4)) return 'invalid_public_key'
  if (!base64UrlBytes(privateKey, 32)) return 'invalid_private_key'
  if (subject.startsWith('mailto:')) {
    return subject.slice(7).includes('@') ? null : 'invalid_subject'
  }
  try {
    const url = new URL(subject)
    return url.protocol === 'https:' ? null : 'invalid_subject'
  } catch {
    return 'invalid_subject'
  }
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

  // Auth v2 (ADRs 0016–0023): Google GIS (ID token, sem client_secret),
  // e-mail transacional (Resend em produção / stub em dev+teste) e link base
  // canônico dos e-mails. Nada disso derruba o boot: valor ausente/inválido
  // desliga o recurso (providers.google/email = false) e loga no uso.
  const googleClientId = typeof env.GOOGLE_CLIENT_ID === 'string' ? env.GOOGLE_CLIENT_ID.trim() : ''
  const googleJwksUrl =
    (typeof env.GOOGLE_JWKS_URL === 'string' && env.GOOGLE_JWKS_URL.trim()) ||
    'https://www.googleapis.com/oauth2/v3/certs'
  const resendApiKey = typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.trim() : ''
  const resendApiUrl =
    (typeof env.RESEND_API_URL === 'string' && env.RESEND_API_URL.trim()) ||
    'https://api.resend.com/emails'
  const mailFrom = typeof env.MAIL_FROM === 'string' ? env.MAIL_FROM.trim() : ''
  // Transporte: produção = Resend **sempre** (REV10-02: stub `memory`/`file`
  // é só de teste/e2e — uma env copiada de `.env` de e2e não pode engolir
  // e-mails em produção); fora de produção = MAIL_TRANSPORT força
  // 'resend' | 'memory' (padrão) | 'file'.
  const rawTransport = typeof env.MAIL_TRANSPORT === 'string' ? env.MAIL_TRANSPORT.trim().toLowerCase() : ''
  const mailTransport =
    nodeEnv === 'production'
      ? 'resend'
      : ['resend', 'memory', 'file'].includes(rawTransport)
        ? rawTransport
        : 'memory'
  const mailStubFile = typeof env.MAIL_STUB_FILE === 'string' && env.MAIL_STUB_FILE.trim()
    ? resolve(env.MAIL_STUB_FILE)
    : ''
  const rawLinkBase =
    (typeof env.MAIL_LINK_BASE === 'string' && env.MAIL_LINK_BASE.trim()) ||
    canonicalOrigin ||
    'http://localhost:3000'
  let mailLinkBase = 'http://localhost:3000'
  try {
    mailLinkBase = new URL(rawLinkBase).origin
  } catch {
    mailLinkBase = 'http://localhost:3000'
  }
  // FIX-S/SA-09: em produção, cair em localhost (sem MAIL_LINK_BASE nem
  // CANONICAL_ORIGIN) mandaria links quebrados nos e-mails. Sinaliza a
  // configuração inválida, desliga o provedor (503 mail_unavailable em vez
  // de mandar link errado) e o boot loga `config_warning`.
  let mailLinkBaseMisconfigured = false
  if (nodeEnv === 'production') {
    try {
      const linkHost = new URL(mailLinkBase).hostname
      if (linkHost === 'localhost' || linkHost === '127.0.0.1' || linkHost === '::1' || linkHost === '[::1]') {
        mailLinkBaseMisconfigured = true
      }
    } catch {
      mailLinkBaseMisconfigured = true
    }
  }
  const googleEnabled = googleClientId !== ''
  const emailEnabled =
    !mailLinkBaseMisconfigured && mailFrom !== '' && (mailTransport !== 'resend' || resendApiKey !== '')
  // Auth v2: bucket próprio de auth pública (login/register/forgot/reset/google…)
  // 30/min por IP (contrato-auth §1.1). Configurável para os testes de rota.
  const authRateLimitPerIp = positiveOr(env.AUTH_RATE_LIMIT_PER_IP, 30)
  const authRateLimitWindowMs = positiveOr(env.AUTH_RATE_LIMIT_WINDOW_MS, 60000)
  // FIX-S/SA-02 (login): 5 tentativas/min por ip+e-mail. Configurável SÓ para
  // o harness e2e (faz muito mais logins por minuto que um humano); em
  // produção fica o padrão 5.
  const authLoginRateLimitPerKey = positiveOr(env.AUTH_LOGIN_RATE_LIMIT_PER_KEY, 5)

  // PU4 · Web Push: VAPID por env/secret. Nada derruba o boot — ausente ou
  // invalido desliga o recurso (pushEnabled=false: /api/push/status diz
  // configurado:false, o boot loga `config_warning` sem jamais imprimir as
  // chaves). `pushVezDedupeSeconds` = janela de dedupe do aviso "e sua vez"
  // por (combate, rodada, combatente).
  const vapidPublicKey = typeof env.VAPID_PUBLIC_KEY === 'string' ? env.VAPID_PUBLIC_KEY.trim() : ''
  const vapidPrivateKey = typeof env.VAPID_PRIVATE_KEY === 'string' ? env.VAPID_PRIVATE_KEY.trim() : ''
  const vapidSubject = typeof env.VAPID_SUBJECT === 'string' ? env.VAPID_SUBJECT.trim() : ''
  const vapidIssue = vapidProblem({
    publicKey: vapidPublicKey,
    privateKey: vapidPrivateKey,
    subject: vapidSubject,
  })
  const pushEnabled = vapidIssue === null
  // `missing` (nada configurado) e o estado normal de "desligado"; qualquer
  // outro problema com configuracao presente e avisado no boot.
  const pushConfigWarning = vapidIssue !== null && vapidIssue !== 'missing'
  const pushConfigIssue = vapidIssue === null ? null : vapidIssue
  const pushMaxPerUserPerMinute = positiveOr(env.PUSH_MAX_PER_USER_PER_MINUTE, 20)
  const pushVezDedupeSeconds = nonNegativeOr(env.PUSH_VEZ_DEDUPE_SECONDS, 30)
  const pushTtlSeconds = positiveOr(env.PUSH_TTL_SECONDS, 600)
  // REV30-04 (FIX-PU4): teto de assinaturas ATIVAS por usuario (default 10).
  // Acima do teto a ativa mais antiga vira `revogado:true`; `itens` do /status
  // fica limitado a `2 x teto`.
  const pushMaxSubscriptionsPerUser = positiveOr(env.PUSH_MAX_SUBSCRIPTIONS_PER_USER, 10)
  // Retencao da assinatura revogada (dias): aparece como `revogado:true` no
  // status ate ser expurgada (vira "ausente"); 0 = expurgo imediato.
  const pushRetentionDays = nonNegativeOr(env.PUSH_RETENTION_DAYS, 7)
  const rawPushAllowedHosts =
    typeof env.PUSH_ALLOWED_HOSTS === 'string' ? env.PUSH_ALLOWED_HOSTS.trim() : ''
  const pushAllowedHostSuffixes = (
    rawPushAllowedHosts === '' ? DEFAULT_PUSH_ALLOWED_HOSTS : rawPushAllowedHosts.split(',')
  )
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value !== '')
  const logLevel = env.LOG_LEVEL || 'info'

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
    googleClientId,
    googleJwksUrl,
    googleEnabled,
    resendApiKey,
    resendApiUrl,
    mailFrom,
    mailTransport,
    mailStubFile,
    mailLinkBase,
    mailLinkBaseMisconfigured,
    emailEnabled,
    authRateLimitPerIp,
    authRateLimitWindowMs,
    authLoginRateLimitPerKey,
    vapidPublicKey,
    vapidPrivateKey,
    vapidSubject,
    pushEnabled,
    pushConfigWarning,
    pushConfigIssue,
    pushMaxPerUserPerMinute,
    pushVezDedupeSeconds,
    pushTtlSeconds,
    pushMaxSubscriptionsPerUser,
    pushRetentionDays,
    pushAllowedHostSuffixes,
    bodyLimit: BODY_LIMIT,
    maxUploadBytes: MAX_UPLOAD_BYTES,
  })
}
