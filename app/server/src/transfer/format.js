// Contrato do arquivo de transferência de campanha (`mestral-campaign`).
// O formato é público e versionado: a versão corrente exportada é
// `CAMPAIGN_EXPORT_VERSION` (2) e a importação aceita também a v1 histórica
// (`CAMPAIGN_EXPORT_SUPPORTED_VERSIONS`). Nunca mude campos de uma versão
// publicada — crie a próxima versão e mantenha o leitor antigo.

export const CAMPAIGN_EXPORT_FORMAT = 'mestral-campaign'
// v2 (BE-02/ARQ-13): completo o round-trip com `portrait` (referência opaca
// ao upload), `tags`/`position` de nota e `conditions` do tracker por
// combatente. A v1 continua aceita na importação com defaults vazios.
export const CAMPAIGN_EXPORT_VERSION = 2
export const CAMPAIGN_EXPORT_SUPPORTED_VERSIONS = Object.freeze([1, 2])

// SEC B-04 (MEL-24) continua sendo o rate limit de escrita por HTTP; aqui o
// teto é de UM corpo de importação (8 MiB, 4× o antigo 2 MiB) e o mesmo
// limite simétrico vale para o JSON produzido pelo export. 9000 eventos
// (~2,35 MB) passam; campanhas maiores são recusadas nos dois lados com
// 413, em vez de gerar um arquivo que o próprio import rejeita.
export const CAMPAIGN_IMPORT_BODY_LIMIT = 8 * 1024 * 1024
export const CAMPAIGN_TRANSFER_MAX_BYTES = CAMPAIGN_IMPORT_BODY_LIMIT

// Tetos estruturais (além dos bytes) para limitar o custo de parse/insert de
// um único import e simétricos no export (que recusa com EXPORT_TOO_LARGE).
export const CAMPAIGN_TRANSFER_LIMITS = Object.freeze({
  members: 500,
  characters: 500,
  notes: 5000,
  sessions: 1000,
  combats: 2000,
  combatantsPerCombat: 200,
  conditionsPerCombatant: 32,
  statblocks: 2000,
  events: 50000,
})

export class TransferError extends Error {
  constructor(code, detail = null) {
    super(detail ? `${code}: ${detail}` : code)
    this.name = 'TransferError'
    this.code = code
    this.detail = detail
  }
}

export function toDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value)
    if (!Number.isNaN(parsed.getTime())) return parsed
  }
  return new Date()
}

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function parseJson(raw, fallback) {
  if (typeof raw !== 'string') return fallback
  try {
    const parsed = JSON.parse(raw)
    return parsed === null || parsed === undefined ? fallback : parsed
  } catch {
    return fallback
  }
}

export function parseObject(raw) {
  const parsed = parseJson(raw, {})
  return isPlainObject(parsed) ? parsed : {}
}

export function parseStringArray(raw) {
  const parsed = parseJson(raw, [])
  return Array.isArray(parsed) ? parsed : []
}
