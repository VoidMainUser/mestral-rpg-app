export const LOG_LEVELS = Object.freeze({
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
})

function normalizeLevelName(level) {
  if (typeof level === 'string') {
    const candidate = level.trim().toLowerCase()
    if (Object.prototype.hasOwnProperty.call(LOG_LEVELS, candidate)) return candidate
  }
  return 'info'
}

function normalizeError(value) {
  if (value instanceof Error) {
    return { name: value.name, message: value.message }
  }
  if (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof value.name === 'string' &&
    typeof value.message === 'string'
  ) {
    return { name: value.name, message: value.message }
  }
  return value
}

function normalizeArgs(args) {
  const fields = {}
  let msg = ''
  for (const arg of args) {
    if (typeof arg === 'string') {
      if (msg === '') msg = arg
    } else if (arg instanceof Error) {
      fields.err = normalizeError(arg)
    } else if (arg !== null && typeof arg === 'object' && !Array.isArray(arg)) {
      for (const [key, value] of Object.entries(arg)) {
        fields[key] = key === 'err' ? normalizeError(value) : value
      }
    } else if (msg === '' && arg !== undefined && arg !== null) {
      msg = String(arg)
    }
  }
  return { fields, msg }
}

function buildLogger({ levelName, stdout, now, bindings }) {
  const threshold = LOG_LEVELS[levelName]

  function write(levelKey, args) {
    if (LOG_LEVELS[levelKey] < threshold) return false
    try {
      const { fields, msg } = normalizeArgs(args)
      const record = {
        ts: now().toISOString(),
        level: levelKey,
        ...bindings,
        ...fields,
        msg,
      }
      stdout.write(`${JSON.stringify(record)}\n`)
      return true
    } catch {
      return false
    }
  }

  return {
    level: levelName,
    debug: (...args) => write('debug', args),
    info: (...args) => write('info', args),
    warn: (...args) => write('warn', args),
    error: (...args) => write('error', args),
    child(extraBindings = {}) {
      const extra =
        extraBindings !== null && typeof extraBindings === 'object' ? extraBindings : {}
      return buildLogger({
        levelName,
        stdout,
        now,
        bindings: { ...bindings, ...extra },
      })
    },
  }
}

export function createJsonLogger({
  level = 'info',
  stdout = process.stdout,
  now = () => new Date(),
} = {}) {
  return buildLogger({
    levelName: normalizeLevelName(level),
    stdout,
    now: typeof now === 'function' ? now : () => new Date(),
    bindings: {},
  })
}
