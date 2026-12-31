import { requireAuth } from '../auth.js'
import { requireGm } from '../access.js'
import { resolveRequestId, scopedRequestId } from '../request-id.js'
import {
  CAMPAIGN_IMPORT_BODY_LIMIT,
  TransferError,
  buildCampaignExport,
  exportFileName,
  importCampaignExport,
  parseCampaignImport,
} from '../campaign-transfer.js'
import {
  campaignImportKeys,
  findImportedCampaign,
  promoteLegacyImportKey,
} from '../transfer/import.js'

export default async function transferRoutes(app, { ctx }) {
  const { db, config } = ctx
  const auth = requireAuth(db)

  app.get(
    '/api/campaigns/:campaignId/export',
    { preHandler: [auth, requireGm(db)] },
    async (request, reply) => {
      const { campaignId } = request.params
      const now = new Date()
      let exported
      try {
        exported = buildCampaignExport(db, campaignId, { now })
      } catch (error) {
        if (error instanceof TransferError && error.code === 'CAMPAIGN_NOT_FOUND') {
          return reply.code(404).send({ error: 'campaign_not_found' })
        }
        // BE-02: o próprio export respeita o mesmo teto do import (8 MiB e
        // tetos por coleção) e recusa com 413 em vez de emitir arquivo que o
        // import rejeitaria.
        if (error instanceof TransferError && error.code === 'EXPORT_TOO_LARGE') {
          return reply.code(413).send({ error: 'export_too_large' })
        }
        throw error
      }
      const fileName = exportFileName(exported.campaign.name, now)
      reply.header('Content-Type', 'application/json; charset=utf-8')
      reply.header('Content-Disposition', `attachment; filename="${fileName}"`)
      reply.header('Cache-Control', 'no-store')
      return reply.send(exported)
    },
  )

  app.post(
    '/api/campaigns/import',
    { preHandler: auth, bodyLimit: CAMPAIGN_IMPORT_BODY_LIMIT },
    async (request, reply) => {
      // MEL-24/BE-11: idempotência por CONTEÚDO (+ importador). O `requestId`
      // do cliente (MEL-19/FE-11) continua sendo aceito como retry explícito,
      // mas o mesmo arquivo importado de novo — com ou sem id, ou com id novo
      // — devolve a campanha já criada (200 `{ campaignId, deduped: true }`)
      // em vez de duplicar a mesa inteira. Precisa acontecer ANTES da cota de
      // importação: retry do mesmo arquivo não pode virar 429.
      // FIX-RT (BETA-RT-02): a chave ignora o `exportedAt` do envelope, então
      // o mesmo export reexportado (carimbo novo) também cai no dedup.
      const requestId = resolveRequestId(request)
      // REV14-03 (R13): valida o envelope ANTES do dedup. A chave de conteúdo
      // ignora o `exportedAt`; sem esta checagem, um export já importado mas
      // sem `exportedAt` (ou com o envelope inválido) casaria a chave e
      // devolveria `200 deduped` em vez de `400 invalid_input`. `parseCampaignImport`
      // é pura (sem escrita); o dedup continua antes do limiter.
      try {
        parseCampaignImport(request.body)
      } catch (error) {
        if (error instanceof TransferError) {
          return reply.code(400).send({ error: 'invalid_input' })
        }
        throw error
      }
      const importKeys = campaignImportKeys(request.user.id, request.body)
      if (requestId) {
        // S-03/BF: idempotência escopada pelo dono (membership do chamador).
        // O requestId só casa com chave gravada para este usuário; o id de
        // outra conta nunca é devolvido.
        const scoped = scopedRequestId('campaign', request.user.id, requestId)
        const existing = db
          .prepare(
            `SELECT c.id FROM campaigns c
             JOIN memberships m ON m.campaign_id = c.id AND m.user_id = ?
             WHERE c.request_id = ? OR c.request_id = ?`,
          )
          .get(request.user.id, scoped, requestId)
        if (existing) {
          return reply.code(200).send({ campaignId: existing.id, deduped: true })
        }
      }
      const existingByContent = findImportedCampaign(db, importKeys, request.user.id)
      if (existingByContent) {
        // REV14-01: acerto pela chave legada promove a linha para a canônica
        // (transação própria; o índice único protege a corrida).
        db.transaction(() =>
          promoteLegacyImportKey(db, { campaignId: existingByContent.campaignId, importKeys }),
        ).immediate()
        return reply.code(200).send(existingByContent)
      }

      // SEC B-04 (MEL-24): teto de importação (janela longa, por usuário e
      // por IP). Consumido só para import novo (o dedupe acima não gasta
      // cota). 429 com Retry-After, como as demais escritas.
      const limiter = request.server?.writeLimiter
      if (limiter) {
        const verdict = limiter.checkImport({ ip: request.ip, userId: request.user.id })
        if (!verdict.allowed) {
          reply.header('retry-after', String(verdict.retryAfterSec))
          return reply.code(429).send({ error: 'too_many_requests' })
        }
      }

      try {
        const result = importCampaignExport(db, {
          userId: request.user.id,
          payload: request.body,
          now: new Date(),
          config,
          requestId,
          importKeys,
        })
        if (result.deduped) return reply.code(200).send(result)
        return reply.code(201).send(result)
      } catch (error) {
        if (error instanceof TransferError) {
          return reply.code(400).send({ error: 'invalid_input' })
        }
        throw error
      }
    },
  )
}
