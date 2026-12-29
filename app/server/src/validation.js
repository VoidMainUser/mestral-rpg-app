export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {})
  return result.success ? result.data : null
}
