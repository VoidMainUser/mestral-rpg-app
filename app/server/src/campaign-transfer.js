// Fronteira pública da transferência de campanha (export/import JSON).
// ARQ-13: a implementação foi separada por responsabilidade em `./transfer/`:
// - `format.js`  — constantes do contrato, limites e TransferError;
// - `schema.js`  — validação estrita do formato (v1 histórica + v2 corrente);
// - `export.js`  — leitura/exportação e guarda de tamanho/tetos;
// - `import.js`  — validação, remapeamento e gravação transacional.
// Este módulo mantém os nomes públicos usados pela rota e pelos testes.

export {
  CAMPAIGN_EXPORT_FORMAT,
  CAMPAIGN_EXPORT_SUPPORTED_VERSIONS,
  CAMPAIGN_EXPORT_VERSION,
  CAMPAIGN_IMPORT_BODY_LIMIT,
  CAMPAIGN_TRANSFER_LIMITS,
  CAMPAIGN_TRANSFER_MAX_BYTES,
  TransferError,
} from './transfer/format.js'
export {
  assertCampaignExportWithinLimits,
  buildCampaignExport,
  exportFileName,
} from './transfer/export.js'
export { importCampaignExport } from './transfer/import.js'
export { parseCampaignImport } from './transfer/schema.js'
