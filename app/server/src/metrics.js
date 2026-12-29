// MEL-22/BE-07/ARQ-11: contadores de runtime em memória, por processo.
// Nada aqui persiste nem identifica usuário/campanha: só agregados por status
// HTTP e por `code` de erro, além de latência acumulada — o material bruto do
// endpoint `/api/metrics` (texto Prometheus) e do detalhamento do `/api/health`.
export function createMetrics({ now = () => Date.now() } = {}) {
  const startedAtMs = now()
  const statusCounts = new Map()
  const errorCodes = new Map()
  let requestsTotal = 0
  let requests4xx = 0
  let requests5xx = 0
  let durationMsSum = 0
  let durationMsCount = 0

  function observeRequest({ status, durationMs, code } = {}) {
    requestsTotal += 1
    const numericStatus = Number(status)
    if (Number.isFinite(numericStatus)) {
      statusCounts.set(numericStatus, (statusCounts.get(numericStatus) ?? 0) + 1)
      if (numericStatus >= 400 && numericStatus < 500) requests4xx += 1
      if (numericStatus >= 500) requests5xx += 1
      if (numericStatus >= 400) {
        const safeCode =
          typeof code === 'string' && /^[a-z0-9_]{1,40}$/.test(code) ? code : 'unknown'
        const key = `${numericStatus}:${safeCode}`
        errorCodes.set(key, (errorCodes.get(key) ?? 0) + 1)
      }
    }
    const ms = Number(durationMs)
    if (Number.isFinite(ms) && ms >= 0) {
      durationMsSum += ms
      durationMsCount += 1
    }
  }

  function snapshot() {
    return {
      startedAt: new Date(startedAtMs).toISOString(),
      uptimeSeconds: Math.max(0, (now() - startedAtMs) / 1000),
      requests: {
        total: requestsTotal,
        status4xx: requests4xx,
        status5xx: requests5xx,
        durationMsSum,
        durationMsCount,
        byStatus: [...statusCounts.entries()].sort((a, b) => a[0] - b[0]),
        errorCodes: [...errorCodes.entries()]
          .map(([key, count]) => {
            const separator = key.indexOf(':')
            return { status: Number(key.slice(0, separator)), code: key.slice(separator + 1), count }
          })
          .sort((a, b) => a.status - b.status || a.code.localeCompare(b.code)),
      },
    }
  }

  return { observeRequest, snapshot }
}
