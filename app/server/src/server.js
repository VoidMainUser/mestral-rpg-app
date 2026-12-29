import { pathToFileURL } from 'node:url'
import { loadConfig } from './config.js'
import { openDb } from './db.js'
import { buildApp } from './app.js'
import { createJsonLogger } from './logger.js'
import { startHousekeeping } from './housekeeping.js'

// MEL-20/BE-10: teto do fechamento gracioso. Se o `app.close()` não terminar
// dentro disso (socket preso, hook lento), o close registra `shutdown_timeout`,
// fecha o banco e devolve `ok:false`; o handler de processo sai com 1 e o
// timer de segurança garante que o processo nunca fica pendurado no sinal.
export const DEFAULT_SHUTDOWN_TIMEOUT_MS = 10000

function positiveNumberOr(value, fallback) {
  if (value === undefined || value === '') return fallback
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback
  return parsed
}

function errorInfo(error) {
  if (error instanceof Error) return { name: error.name, message: error.message }
  if (error && typeof error === 'object') {
    return { name: String(error.name ?? 'Error'), message: String(error.message ?? error) }
  }
  return { name: 'Error', message: String(error) }
}

export async function startServer(env = process.env) {
  const config = loadConfig(env)
  const shutdownTimeoutMs = positiveNumberOr(env?.SHUTDOWN_TIMEOUT_MS, DEFAULT_SHUTDOWN_TIMEOUT_MS)
  const db = openDb(config.dbPath)
  const logger =
    config.nodeEnv === 'test'
      ? false
      : createJsonLogger({ level: config.logLevel, stdout: process.stdout })

  let app
  try {
    app = await buildApp({ db, config, logger })
  } catch (error) {
    // Falha no boot não pode vazar o handle do banco.
    try {
      if (db.open) db.close()
    } catch {
      // já fechado
    }
    throw error
  }

  let url
  try {
    url = await app.listen({ port: config.port, host: config.host })
  } catch (error) {
    try {
      await app.close()
    } catch {
      // ignore
    }
    try {
      if (db.open) db.close()
    } catch {
      // já fechado
    }
    throw error
  }
  logger?.info?.({ url, port: config.port, host: config.host }, 'server_started')
  const meta = { url, port: config.port, host: config.host }

  // BE-06 (MEL-21): higiene de dados (sessões vencidas + poda opt-in de
  // events) uma vez no boot e depois no intervalo configurado. O timer é
  // unref'd e para junto com o servidor no close.
  const housekeeping = startHousekeeping(db, config, { logger })

  let closed = false

  async function close({ timeoutMs = shutdownTimeoutMs } = {}) {
    if (closed) return { ok: true, timedOut: false, alreadyClosed: true }
    closed = true
    housekeeping.stop()

    let timer = null
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve('timeout'), timeoutMs)
      timer.unref?.()
    })

    const closing = (async () => {
      await app.close()
      if (db.open) db.close()
      return 'closed'
    })()
    // Se o close travar e perder a corrida do timeout, a promessa pendente
    // não pode virar unhandledRejection depois que o handler já saiu.
    closing.catch(() => {})

    try {
      const outcome = await Promise.race([closing, timeout])
      if (outcome === 'timeout') {
        logger?.error?.({ ...meta, timeout_ms: timeoutMs }, 'shutdown_timeout')
        try {
          app.server?.closeAllConnections?.()
        } catch {
          // servidor já encerrado
        }
        try {
          if (db.open) db.close()
        } catch {
          // já fechado
        }
        return { ok: false, timedOut: true, alreadyClosed: false }
      }
      logger?.info?.({ ...meta }, 'server_stopped')
      return { ok: true, timedOut: false, alreadyClosed: false }
    } catch (error) {
      logger?.error?.({ ...meta, err: errorInfo(error) }, 'shutdown_error')
      try {
        if (db.open) db.close()
      } catch {
        // já fechado
      }
      return { ok: false, timedOut: false, alreadyClosed: false, error: errorInfo(error) }
    } finally {
      if (timer) clearTimeout(timer)
    }
  }

  return { app, db, config, url, logger, shutdownTimeoutMs, housekeeping, close }
}

// MEL-20/BE-10: handlers de processo com log estruturado e exit coerente.
// - SIGINT/SIGTERM: fechamento gracioso com teto → exit 0 se fechou, 1 se
//   estourou o teto ou falhou; sinal repetido durante o fechamento é ignorado.
// - unhandledRejection/uncaughtException: loga e tenta fechamento gracioso
//   com o mesmo teto → exit 1 sempre.
// Um timer de segurança independente do close garante exit(1) mesmo que o
// `shutdown()` nunca resolva.
export function installProcessHandlers({
  shutdown,
  logger = null,
  timeoutMs = DEFAULT_SHUTDOWN_TIMEOUT_MS,
  processImpl = process,
  timers = { setTimeout, clearTimeout },
  exit = (code) => processImpl.exit(code),
} = {}) {
  let running = false
  let finished = false

  function safeExit(code) {
    if (finished) return
    finished = true
    try {
      exit(code)
    } catch {
      try {
        processImpl.exitCode = code
      } catch {
        // nada mais a fazer
      }
    }
  }

  function log(level, payload, message) {
    try {
      logger?.[level]?.(payload, message)
    } catch {
      // log nunca derruba o handler
    }
  }

  function runShutdown({ code, reason, err }) {
    if (running) {
      log('warn', { reason }, 'shutdown_already_running')
      return
    }
    running = true
    if (err) {
      log('error', { reason, err }, reason === 'unhandledRejection' ? 'unhandled_rejection' : 'uncaught_exception')
    } else {
      log('info', { reason }, 'shutdown_started')
    }

    const safety = timers.setTimeout(() => {
      log('error', { reason, timeout_ms: timeoutMs }, 'shutdown_forced_exit')
      safeExit(1)
    }, timeoutMs)
    safety?.unref?.()

    Promise.resolve()
      .then(() => shutdown())
      .then((result) => {
        timers.clearTimeout(safety)
        if (!result || result.ok === false || result.timedOut) {
          log(
            'error',
            { reason, timed_out: Boolean(result?.timedOut), err: result?.error ?? null },
            'shutdown_incomplete',
          )
          safeExit(1)
          return
        }
        log('info', { reason, ok: true }, 'shutdown_complete')
        safeExit(code)
      })
      .catch((error) => {
        timers.clearTimeout(safety)
        log('error', { reason, err: errorInfo(error) }, 'shutdown_failed')
        safeExit(1)
      })
  }

  const onSigint = () => runShutdown({ code: 0, reason: 'SIGINT' })
  const onSigterm = () => runShutdown({ code: 0, reason: 'SIGTERM' })
  const onUnhandledRejection = (reason) =>
    runShutdown({ code: 1, reason: 'unhandledRejection', err: errorInfo(reason) })
  const onUncaughtException = (error) =>
    runShutdown({ code: 1, reason: 'uncaughtException', err: errorInfo(error) })

  processImpl.on('SIGINT', onSigint)
  processImpl.on('SIGTERM', onSigterm)
  processImpl.on('unhandledRejection', onUnhandledRejection)
  processImpl.on('uncaughtException', onUncaughtException)

  return function uninstall() {
    processImpl.removeListener('SIGINT', onSigint)
    processImpl.removeListener('SIGTERM', onSigterm)
    processImpl.removeListener('unhandledRejection', onUnhandledRejection)
    processImpl.removeListener('uncaughtException', onUncaughtException)
  }
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href

if (isMain) {
  let started
  try {
    started = await startServer()
  } catch (error) {
    console.error(JSON.stringify({ level: 'error', msg: 'startup_failed', err: errorInfo(error) }))
    process.exit(1)
  }
  installProcessHandlers({
    shutdown: () => started.close(),
    logger: started.logger,
    timeoutMs: started.shutdownTimeoutMs,
  })
}
