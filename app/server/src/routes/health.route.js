import { readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// MEL-22/BE-07/ARQ-11: health que olha o que realmente quebra a mesa:
// - leitura do SQLite (`SELECT 1`) + escrita possível (transação BEGIN IMMEDIATE
//   desfeita em seguida e um byte em DATA_DIR) — volume cheio ou montado RO
//   deixa de responder 200 enquanto as escritas falham;
// - `readonly` da conexão (better-sqlite3 expõe `db.readonly`);
// - pressão de estado: `wsClients` do hub, tamanho do banco e do WAL, última
//   migração aplicada e instante do último backup `mestral-*.db.gz` (se houver).
// Nada de segredo, caminho de arquivo, mensagem do SQLite ou dado de usuário no
// corpo; os números são os mesmos que `ops/prometheus-alerts.yml` e o runbook
// de `docs/observabilidade.md` já mandam olhar.

function fileSizeBytes(path) {
  try {
    return statSync(path).size
  } catch {
    return 0
  }
}

function probeDataDirWritable(dataDir) {
  if (typeof dataDir !== 'string' || dataDir === '') return false
  const probePath = join(dataDir, `.health-write-probe-${process.pid}`)
  try {
    writeFileSync(probePath, '1')
    unlinkSync(probePath)
    return true
  } catch {
    try {
      unlinkSync(probePath)
    } catch {
      // nada a limpar
    }
    return false
  }
}

function probeDbWritable(db) {
  try {
    db.exec('BEGIN IMMEDIATE')
    db.exec('ROLLBACK')
    return true
  } catch {
    try {
      db.exec('ROLLBACK')
    } catch {
      // transação já desfeita/inexistente
    }
    return false
  }
}

function readDbState(db) {
  let ok = false
  let readonly = false
  let writable = false
  let schemaVersion = null
  try {
    db.prepare('SELECT 1 AS ok').get()
    ok = true
  } catch {
    return { ok, readonly, writable, schemaVersion }
  }
  try {
    readonly = db.readonly === true || db.pragma('query_only', { simple: true }) === 1
  } catch {
    readonly = false
  }
  writable = probeDbWritable(db)
  try {
    const row = db
      .prepare('SELECT name FROM schema_migrations ORDER BY name DESC LIMIT 1')
      .get()
    schemaVersion = typeof row?.name === 'string' ? row.name : null
  } catch {
    schemaVersion = null
  }
  return { ok, readonly, writable, schemaVersion }
}

function readLastBackupAt(config) {
  try {
    let latestMs = 0
    for (const name of readdirSync(config.backupsDir)) {
      if (!/^mestral-\d{14}\.db\.gz$/.test(name)) continue
      try {
        const mtimeMs = statSync(join(config.backupsDir, name)).mtimeMs
        if (mtimeMs > latestMs) latestMs = mtimeMs
      } catch {
        // arquivo removido durante a varredura (retenção)
      }
    }
    return latestMs > 0 ? new Date(latestMs).toISOString() : null
  } catch {
    return null
  }
}

function hubClientCount(hub) {
  try {
    if (typeof hub?.clientCount === 'function') return hub.clientCount()
    if (typeof hub?.stats === 'function') return Number(hub.stats().clients) || 0
  } catch {
    // hub indisponível não muda o health
  }
  return 0
}

function hubStats(hub) {
  try {
    return hub?.stats?.() ?? {}
  } catch {
    return {}
  }
}

export function computeHealth({ db, config, hub }) {
  const rssBytes = process.memoryUsage().rss
  const rssMb = Math.round(rssBytes / 1048576)
  const dbState = readDbState(db, config)
  const dataDirWritable = probeDataDirWritable(config?.dataDir)
  const dbBytes = fileSizeBytes(config?.dbPath)
  const walBytes = config?.dbPath ? fileSizeBytes(`${config.dbPath}-wal`) : 0
  const wsClients = hubClientCount(hub)
  const lastBackupAt = readLastBackupAt(config)
  const healthy =
    dbState.ok && !dbState.readonly && dbState.writable && dataDirWritable
  return {
    statusCode: healthy ? 200 : 503,
    meta: {
      rssBytes,
      wsClients,
      dbBytes,
      walBytes,
      schemaVersion: dbState.schemaVersion,
      lastBackupAt,
      dataDirWritable,
    },
    body: {
      status: healthy ? 'ok' : 'error',
      rssMb,
      wsClients,
      db: {
        ok: dbState.ok,
        readonly: dbState.readonly,
        writable: dbState.writable,
      },
      dbBytes,
      walBytes,
      schemaVersion: dbState.schemaVersion,
      lastBackupAt,
    },
  }
}

function escapeLabelValue(value) {
  return String(value).replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('\n', '\\n')
}

function metricLine(name, value, labels) {
  if (!labels) return `${name} ${value}`
  const rendered = Object.entries(labels)
    .map(([key, labelValue]) => `${key}="${escapeLabelValue(labelValue)}"`)
    .join(',')
  return `${name}{${rendered}} ${value}`
}

function metricBlock(lines, name, help, type, samples) {
  lines.push(`# HELP ${name} ${help}`)
  lines.push(`# TYPE ${name} ${type}`)
  for (const sample of samples) lines.push(sample)
}

// Texto Prometheus (version 0.0.4). Exposição: pública, como `/api/health` —
// ver docs/observabilidade.md ("Métricas em /api/metrics") para o risco
// aceito: só agregados operacionais, sem ids, e-mails, rotas ou conteúdo.
export function renderPrometheus(health, { metrics, hub } = {}) {
  const lines = []
  const body = health.body
  const meta = health.meta
  const snapshot =
    typeof metrics?.snapshot === 'function'
      ? metrics.snapshot()
      : {
          uptimeSeconds: 0,
          requests: {
            total: 0,
            status4xx: 0,
            status5xx: 0,
            durationMsSum: 0,
            durationMsCount: 0,
            byStatus: [],
            errorCodes: [],
          },
        }
  const stats = hubStats(hub)
  const finite = (value) => (Number.isFinite(value) ? value : 0)

  metricBlock(lines, 'mestral_up', '1 se o health está ok (DB legível/gravável e DATA_DIR gravável).', 'gauge', [
    `mestral_up ${health.statusCode === 200 ? 1 : 0}`,
  ])
  metricBlock(lines, 'mestral_uptime_seconds', 'Tempo desde a criação do processo.', 'gauge', [
    `mestral_uptime_seconds ${finite(snapshot.uptimeSeconds).toFixed(3)}`,
  ])
  metricBlock(lines, 'mestral_rss_bytes', 'Memória residente (RSS) do processo em bytes.', 'gauge', [
    `mestral_rss_bytes ${finite(meta.rssBytes)}`,
  ])
  metricBlock(lines, 'mestral_db_bytes', 'Tamanho do arquivo SQLite em bytes.', 'gauge', [
    `mestral_db_bytes ${finite(meta.dbBytes)}`,
  ])
  metricBlock(lines, 'mestral_db_wal_bytes', 'Tamanho do arquivo -wal do SQLite em bytes.', 'gauge', [
    `mestral_db_wal_bytes ${finite(meta.walBytes)}`,
  ])
  metricBlock(lines, 'mestral_db_writable', '1 se o health conseguiu iniciar/desfazer uma transação de escrita.', 'gauge', [
    `mestral_db_writable ${body.db?.writable ? 1 : 0}`,
  ])
  metricBlock(lines, 'mestral_data_dir_writable', '1 se o health conseguiu gravar/apagar um arquivo de sonda em DATA_DIR.', 'gauge', [
    `mestral_data_dir_writable ${meta.dataDirWritable ? 1 : 0}`,
  ])
  metricBlock(lines, 'mestral_schema_migration_info', 'Última migração aplicada (label latest).', 'gauge', [
    metricLine('mestral_schema_migration_info', 1, { latest: body.schemaVersion ?? 'unknown' }),
  ])
  metricBlock(lines, 'mestral_last_backup_timestamp_seconds', 'mtime do backup mestral-*.db.gz mais recente, ou 0 se não houver.', 'gauge', [
    `mestral_last_backup_timestamp_seconds ${body.lastBackupAt ? Math.floor(Date.parse(body.lastBackupAt) / 1000) : 0}`,
  ])
  metricBlock(lines, 'mestral_ws_clients', 'Sockets WebSocket autenticados abertos no hub.', 'gauge', [
    `mestral_ws_clients ${finite(meta.wsClients)}`,
  ])
  metricBlock(lines, 'mestral_ws_rooms', 'Salas (campanhas) com pelo menos um socket no hub.', 'gauge', [
    `mestral_ws_rooms ${finite(Number(stats.rooms) || 0)}`,
  ])
  metricBlock(lines, 'mestral_ws_frames_dropped_total', 'Frames descartados por backpressure no WebSocket.', 'counter', [
    `mestral_ws_frames_dropped_total ${finite(Number(stats.droppedFrames) || 0)}`,
  ])
  metricBlock(lines, 'mestral_ws_clients_slow_closed_total', 'Sockets fechados por backpressure (1013) no WebSocket.', 'counter', [
    `mestral_ws_clients_slow_closed_total ${finite(Number(stats.slowClosed) || 0)}`,
  ])
  metricBlock(lines, 'mestral_ws_heartbeat_timeouts_total', 'Sockets derrubados por falta de pong no heartbeat.', 'counter', [
    `mestral_ws_heartbeat_timeouts_total ${finite(Number(stats.heartbeatTimeouts) || 0)}`,
  ])
  metricBlock(lines, 'mestral_ws_publish_access_queries_total', 'Consultas de revalidação de acesso por publish no WebSocket.', 'counter', [
    `mestral_ws_publish_access_queries_total ${finite(Number(stats.publishQueries) || 0)}`,
  ])
  metricBlock(lines, 'mestral_http_requests_total', 'Requisições HTTP concluídas (onResponse).', 'counter', [
    `mestral_http_requests_total ${finite(snapshot.requests.total)}`,
  ])
  metricBlock(lines, 'mestral_http_responses_4xx_total', 'Respostas HTTP 4xx.', 'counter', [
    `mestral_http_responses_4xx_total ${finite(snapshot.requests.status4xx)}`,
  ])
  metricBlock(lines, 'mestral_http_responses_5xx_total', 'Respostas HTTP 5xx.', 'counter', [
    `mestral_http_responses_5xx_total ${finite(snapshot.requests.status5xx)}`,
  ])
  metricBlock(
    lines,
    'mestral_http_request_duration_ms_sum',
    'Soma das durações das requisições HTTP em milissegundos.',
    'counter',
    [`mestral_http_request_duration_ms_sum ${finite(snapshot.requests.durationMsSum).toFixed(3)}`],
  )
  metricBlock(
    lines,
    'mestral_http_request_duration_ms_count',
    'Número de requisições HTTP com duração registrada.',
    'counter',
    [`mestral_http_request_duration_ms_count ${finite(snapshot.requests.durationMsCount)}`],
  )
  metricBlock(
    lines,
    'mestral_http_responses_total',
    'Respostas HTTP por código de status.',
    'counter',
    snapshot.requests.byStatus.length > 0
      ? snapshot.requests.byStatus.map(([status, count]) =>
          metricLine('mestral_http_responses_total', finite(count), { status }),
        )
      : [metricLine('mestral_http_responses_total', 0, { status: 'none' })],
  )
  metricBlock(
    lines,
    'mestral_http_error_responses_total',
    'Respostas HTTP 4xx/5xx por status e code de erro do corpo JSON.',
    'counter',
    snapshot.requests.errorCodes.length > 0
      ? snapshot.requests.errorCodes.map((entry) =>
          metricLine('mestral_http_error_responses_total', finite(entry.count), {
            status: entry.status,
            code: entry.code,
          }),
        )
      : [metricLine('mestral_http_error_responses_total', 0, { status: 'none', code: 'none' })],
  )
  return `${lines.join('\n')}\n`
}

export default async function healthRoutes(app, { ctx } = {}) {
  // S-05/BF: cacheia o resultado do health (probe de escrita + BEGIN IMMEDIATE
  // é caro e o endpoint é público). O cache é por instância/app.
  const cacheMs = ctx?.config?.healthCacheMs ?? 5000
  let cached = null
  const currentHealth = () => {
    const now = Date.now()
    if (cacheMs > 0 && cached && now - cached.at < cacheMs) return cached.value
    const value = computeHealth({ db: ctx.db, config: ctx.config, hub: app.hub })
    cached = { at: now, value }
    return value
  }

  app.get('/api/health', async (request, reply) => {
    const health = currentHealth()
    return reply.code(health.statusCode).send(health.body)
  })

  // MEL-22/BE-07/ARQ-11: métricas de runtime em texto Prometheus. Sem login,
  // como `/api/health`; ver o risco de informação documentado em
  // docs/observabilidade.md. `cache-control: no-store` já vem do hook de /api.
  app.get('/api/metrics', async (request, reply) => {
    const health = currentHealth()
    const body = renderPrometheus(health, { metrics: app.metrics, hub: app.hub })
    return reply.type('text/plain; version=0.0.4; charset=utf-8').send(body)
  })
}
