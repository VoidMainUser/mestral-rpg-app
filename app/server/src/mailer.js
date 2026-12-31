// Fase B / Auth v2 (ADR-0017) · Camada de e-mail transacional.
//
// Transporte escolhido por env (`MAIL_TRANSPORT`; ver config.js):
// - `resend`: POST https://api.resend.com/emails (Authorization: Bearer
//   $RESEND_API_KEY; from: MAIL_FROM; to [array]; subject; text; html),
//   timeout 5 s, sem retry. Produção.
// - `memory`: stub de teste — guarda as mensagens em memória (`outbox()`),
//   expostas pela rota `/api/test/mail-outbox` só em NODE_ENV=test/e2e.
// - `file`: stub que grava JSONL em `MAIL_STUB_FILE` (e também em memória).
//
// Contrato: `send()` NUNCA lança (erro → `{ ok:false }` + log `mail.failed`);
// a chave e o destinatário NUNCA aparecem em log (`template`/`status` só).
import { appendFileSync, mkdirSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { dirname } from 'node:path'
import { sanitizeHeaderValue } from './mail-templates.js'

function toResendPayload({ from, to, subject, text, html }) {
  return { from, to: [to], subject, text, html }
}

export function createMailer({ config, logger = null, fetchImpl = globalThis.fetch, now = () => new Date() }) {
  const transport = config.mailTransport ?? 'memory'
  const enabled = config.emailEnabled === true
  const outbox = []
  const resendTimeoutMs = 5000

  function audit(fields, event) {
    try {
      logger?.[fields.level ?? 'info']?.(fields, event)
    } catch {
      // log nunca derruba o envio
    }
  }

  function record(message) {
    outbox.push(message)
    if (config.mailStubFile) {
      try {
        mkdirSync(dirname(config.mailStubFile), { recursive: true })
        appendFileSync(config.mailStubFile, `${JSON.stringify(message)}\n`)
      } catch {
        // stub em disco é opcional: falha não quebra o fluxo
      }
    }
  }

  async function sendResend(message) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), resendTimeoutMs)
    timer.unref?.()
    try {
      const res = await fetchImpl(config.resendApiUrl, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${config.resendApiKey}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify(
          toResendPayload({
            from: config.mailFrom,
            to: message.to,
            subject: message.subject,
            text: message.text,
            html: message.html,
          }),
        ),
        signal: controller.signal,
      })
      const status = typeof res?.status === 'number' ? res.status : 0
      const ok = res?.ok === true
      if (ok) {
        audit({ template: message.template, provider: 'resend', status }, 'mail.sent')
      } else {
        audit({ level: 'warn', template: message.template, provider: 'resend', status }, 'mail.failed')
      }
      return { ok, status, template: message.template }
    } catch (error) {
      audit(
        { level: 'warn', template: message.template, provider: 'resend', err: error?.name ?? 'Error' },
        'mail.failed',
      )
      return { ok: false, status: 0, template: message.template }
    } finally {
      clearTimeout(timer)
    }
  }

  async function send({ to, template, subject, text, html }) {
    if (!enabled) {
      audit({ level: 'warn', template, outcome: 'provider_missing' }, 'mail.provider_missing')
      return { ok: false, status: 0, stub: false, error: 'mail_unavailable', template }
    }
    if (typeof to !== 'string' || to.trim() === '') {
      return { ok: false, status: 0, stub: false, template }
    }
    // FIX-S/SA3-04: assunto é cabeçalho — remove CR/LF/controle no último
    // ponto antes de qualquer provedor (defesa em profundidade).
    const safeSubject = sanitizeHeaderValue(subject)
    const message = {
      id: randomUUID(),
      at: now().toISOString(),
      to,
      template,
      subject: safeSubject,
      text,
      html,
    }
    if (transport === 'resend') {
      return sendResend(message)
    }
    // memory / file: stub de teste (nunca envia e-mail de verdade).
    record(message)
    audit({ template, provider: transport, outcome: 'stub' }, 'mail.stub')
    return { ok: true, status: 0, stub: true, template }
  }

  return {
    enabled,
    transport,
    send,
    outbox() {
      return outbox.slice()
    },
    clearOutbox() {
      outbox.length = 0
    },
  }
}
