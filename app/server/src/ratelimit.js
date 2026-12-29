const DEFAULT_IP_WINDOW_MS = 60000
const DEFAULT_IP_MAX = 30

function ipFromKey(key) {
  const separator = key.lastIndexOf(':')
  return separator >= 0 ? key.slice(0, separator) : key
}

// MEL-24/SEC B-04: `consume` devolve também o tempo restante até a janela
// reabrir (`retryAfterMs`) para a rota responder 429 com `Retry-After`
// (RFC 9110 §10.2.3) em vez de um 429 sem prazo. `check` continua sendo o
// contrato booleano usado pelo login e pelos testes existentes.
export function createFixedWindowLimiter({
  windowMs = 60000,
  max = 5,
  ipWindowMs = DEFAULT_IP_WINDOW_MS,
  ipMax = DEFAULT_IP_MAX,
  now = () => Date.now(),
} = {}) {
  const windows = new Map()
  const ipWindows = new Map()
  const sweepIntervalMs = Math.min(windowMs, ipWindowMs)
  let lastSweepAt = null

  function pruneExpired(map, currentTime) {
    for (const [key, entry] of map) {
      if (currentTime >= entry.resetAt) map.delete(key)
    }
  }

  function maybePrune(currentTime) {
    if (lastSweepAt !== null && currentTime - lastSweepAt < sweepIntervalMs) return
    const shouldPrune = lastSweepAt !== null
    lastSweepAt = currentTime
    if (!shouldPrune) return
    pruneExpired(windows, currentTime)
    pruneExpired(ipWindows, currentTime)
  }

  function blockedFor(map, key, limit, currentTime) {
    const current = map.get(key)
    if (!current || currentTime >= current.resetAt || current.count < limit) return 0
    return current.resetAt - currentTime
  }

  function record(map, key, durationMs, currentTime) {
    const current = map.get(key)
    if (!current || currentTime >= current.resetAt) {
      map.set(key, { count: 1, resetAt: currentTime + durationMs })
      return
    }
    current.count += 1
  }

  function consume(key) {
    const currentTime = now()
    maybePrune(currentTime)
    const ipKey = ipFromKey(key)
    const blockedByKey = blockedFor(windows, key, max, currentTime)
    const blockedByIp = blockedFor(ipWindows, ipKey, ipMax, currentTime)
    if (blockedByKey > 0 || blockedByIp > 0) {
      // Só libera quando AS DUAS janelas que bloquearam reabrirem.
      return { allowed: false, retryAfterMs: Math.max(blockedByKey, blockedByIp) }
    }
    record(windows, key, windowMs, currentTime)
    record(ipWindows, ipKey, ipWindowMs, currentTime)
    return { allowed: true, retryAfterMs: 0 }
  }

  return {
    consume,
    check(key) {
      return consume(key).allowed
    },
    size() {
      return windows.size
    },
    ipSize() {
      return ipWindows.size
    },
  }
}
