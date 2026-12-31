// Fase B / Auth v2 — rota de teste do mailer stub (SOMENTE em NODE_ENV=test
// ou 'e2e'; nunca registrada em produção/desenvolvimento normal). Expõe o
// outbox em memória do transporte `memory`/`file` para o e2e ler o link com o
// token (contrato: "mailer stub no teste / rota só em NODE_ENV=test/E2E").
import { isOriginAllowed } from '../auth.js'

export function isTestOutboxEnabled(config) {
  if (!config) return false
  if (config.mailTransport !== 'memory' && config.mailTransport !== 'file') return false
  const env = String(config.nodeEnv ?? '').toLowerCase()
  return env === 'test' || env === 'e2e'
}

export default async function testSupportRoutes(app, { ctx }) {
  const { config, mailer } = ctx
  if (!isTestOutboxEnabled(config)) return

  app.get('/api/test/mail-outbox', async () => ({
    messages: mailer.outbox().map((message) => ({
      id: message.id,
      at: message.at,
      to: message.to,
      template: message.template,
      subject: message.subject,
      text: message.text,
      html: message.html,
    })),
  }))

  app.delete('/api/test/mail-outbox', async (request, reply) => {
    if (!isOriginAllowed(request, config)) return reply.code(403).send({ error: 'forbidden' })
    mailer.clearOutbox()
    return reply.code(204).send()
  })
}
