import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { createMailer } from '../src/mailer.js'
import { loadConfig } from '../src/config.js'

const tempDirs = []
afterEach(() => {
  while (tempDirs.length > 0) rmSync(tempDirs.pop(), { recursive: true, force: true })
})

function baseConfig(overrides = {}) {
  return {
    mailTransport: 'memory',
    emailEnabled: true,
    mailFrom: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
    resendApiKey: '',
    resendApiUrl: 'https://api.resend.com/emails',
    mailStubFile: '',
    ...overrides,
  }
}

const MESSAGE = {
  to: 'ana@exemplo.com',
  template: 'password_reset',
  subject: 'Crie uma nova senha no Mestral',
  text: 'link: https://mestral-rpg.com.br/redefinir-senha?token=segredo',
  html: '<p>link</p>',
}

describe('mailer (ADR-0017): transporte Resend | memory | file', () => {
  it('resend: POST /emails com Bearer da chave, from MAIL_FROM, to/subject/text/html', async () => {
    const calls = []
    const fetchImpl = async (url, init) => {
      calls.push({ url, init })
      return { ok: true, status: 200 }
    }
    const mailer = createMailer({
      config: baseConfig({
        mailTransport: 'resend',
        resendApiKey: 're_chave_secreta',
      }),
      fetchImpl,
    })
    const result = await mailer.send(MESSAGE)
    expect(result).toMatchObject({ ok: true, status: 200 })
    expect(mailer.enabled).toBe(true)
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('https://api.resend.com/emails')
    expect(calls[0].init.method).toBe('POST')
    expect(calls[0].init.headers.authorization).toBe('Bearer re_chave_secreta')
    const body = JSON.parse(calls[0].init.body)
    expect(body.from).toBe('Mestral RPG <nao-responda@mestral-rpg.com.br>')
    expect(body.to).toEqual(['ana@exemplo.com'])
    expect(body.subject).toBe(MESSAGE.subject)
    expect(body.text).toBe(MESSAGE.text)
    expect(body.html).toBe(MESSAGE.html)
  })

  it('resend: nunca lança — status 500 e exceção viram ok:false + log mail.failed sem destinatário/chave', async () => {
    const logged = []
    const logger = {
      info: (fields, msg) => logged.push({ level: 'info', fields, msg }),
      warn: (fields, msg) => logged.push({ level: 'warn', fields, msg }),
      error: (fields, msg) => logged.push({ level: 'error', fields, msg }),
    }
    const config = baseConfig({ mailTransport: 'resend', resendApiKey: 're_SEGREDO' })
    const failing = createMailer({
      config,
      logger,
      fetchImpl: async () => ({ ok: false, status: 500 }),
    })
    expect(await failing.send(MESSAGE)).toMatchObject({ ok: false, status: 500 })

    const throwing = createMailer({
      config,
      logger,
      fetchImpl: async () => {
        throw new Error('timeout')
      },
    })
    expect(await throwing.send(MESSAGE)).toMatchObject({ ok: false, status: 0 })
    const serialized = JSON.stringify(logged)
    expect(serialized).not.toContain('ana@exemplo.com')
    expect(serialized).not.toContain('re_SEGREDO')
    expect(serialized).not.toContain('segredo')
    expect(logged.every((entry) => entry.msg === 'mail.failed')).toBe(true)
  })

  it('desligado (sem provedor): ok:false + mail.provider_missing e nada enviado', async () => {
    const config = loadConfig({ NODE_ENV: 'test' })
    expect(config.emailEnabled).toBe(false)
    const logged = []
    const mailer = createMailer({
      config: { ...config, mailTransport: 'resend', emailEnabled: false },
      logger: {
        info: (f, m) => logged.push({ f, m }),
        warn: (f, m) => logged.push({ f, m }),
        error: (f, m) => logged.push({ f, m }),
      },
      fetchImpl: async () => {
        throw new Error('não deveria chamar fetch')
      },
    })
    const res = await mailer.send(MESSAGE)
    expect(res).toMatchObject({ ok: false, stub: false, error: 'mail_unavailable' })
    expect(logged[0].m).toBe('mail.provider_missing')
  })

  it('memory: guarda no outbox e limpa; nunca toca a rede', async () => {
    let network = 0
    const mailer = createMailer({
      config: baseConfig(),
      fetchImpl: async () => {
        network += 1
        return { ok: true, status: 200 }
      },
    })
    const res = await mailer.send(MESSAGE)
    expect(res).toMatchObject({ ok: true, stub: true })
    expect(mailer.outbox()).toHaveLength(1)
    expect(mailer.outbox()[0]).toMatchObject({
      to: 'ana@exemplo.com',
      template: 'password_reset',
      subject: MESSAGE.subject,
    })
    mailer.clearOutbox()
    expect(mailer.outbox()).toHaveLength(0)
    expect(network).toBe(0)
  })

  it('file: grava JSONL em MAIL_STUB_FILE (e mantém no outbox)', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mestral-mail-'))
    tempDirs.push(dir)
    const file = join(dir, 'outbox.jsonl')
    const mailer = createMailer({ config: baseConfig({ mailTransport: 'file', mailStubFile: file }) })
    await mailer.send(MESSAGE)
    await mailer.send({ ...MESSAGE, to: 'bruno@exemplo.com' })
    expect(existsSync(file)).toBe(true)
    const lines = readFileSync(file, 'utf8').trim().split('\n').map((line) => JSON.parse(line))
    expect(lines).toHaveLength(2)
    expect(lines[0].to).toBe('ana@exemplo.com')
    expect(lines[1].to).toBe('bruno@exemplo.com')
    expect(mailer.outbox()).toHaveLength(2)
  })

  it('config: provedor de e-mail = MAIL_FROM + (Resend com chave OU stub fora de produção)', () => {
    expect(loadConfig({ NODE_ENV: 'production' }).emailEnabled).toBe(false)
    expect(
      loadConfig({
        NODE_ENV: 'production',
        MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
      }).emailEnabled,
    ).toBe(false)
    expect(
      loadConfig({
        NODE_ENV: 'production',
        MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
        RESEND_API_KEY: 're_x',
        CANONICAL_ORIGIN: 'https://mestral-rpg.com.br',
      }).emailEnabled,
    ).toBe(true)
    // FIX-S/SA-09: em produção SEM CANONICAL_ORIGIN/MAIL_LINK_BASE o link
    // cairia em localhost → provider desligado (nunca manda link quebrado).
    const prodNoBase = loadConfig({
      NODE_ENV: 'production',
      MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
      RESEND_API_KEY: 're_x',
    })
    expect(prodNoBase.emailEnabled).toBe(false)
    expect(prodNoBase.mailLinkBaseMisconfigured).toBe(true)
    expect(prodNoBase.mailLinkBase).toBe('http://localhost:3000')
    const prodWithBase = loadConfig({
      NODE_ENV: 'production',
      MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
      RESEND_API_KEY: 're_x',
      CANONICAL_ORIGIN: 'https://mestral-rpg.com.br',
    })
    expect(prodWithBase.mailLinkBaseMisconfigured).toBe(false)
    expect(prodWithBase.mailLinkBase).toBe('https://mestral-rpg.com.br')
    expect(
      loadConfig({
        NODE_ENV: 'test',
        MAIL_FROM: 'Mestral RPG <nao-responda@mestral-rpg.com.br>',
      }).emailEnabled,
    ).toBe(true)
    expect(loadConfig({ NODE_ENV: 'test' }).emailEnabled).toBe(false)
  })

  it('REV10-02: em produção o stub memory/file é IGNORADO (força resend); sem chave → emailEnabled=false', () => {
    const from = 'Mestral RPG <nao-responda@mestral-rpg.com.br>'
    const prodMemory = loadConfig({
      NODE_ENV: 'production',
      MAIL_TRANSPORT: 'memory',
      MAIL_FROM: from,
      RESEND_API_KEY: 're_123',
      CANONICAL_ORIGIN: 'https://mestral-rpg.com.br',
    })
    expect(prodMemory.mailTransport).toBe('resend')
    expect(prodMemory.emailEnabled).toBe(true)

    const prodMemoryNoKey = loadConfig({
      NODE_ENV: 'production',
      MAIL_TRANSPORT: 'memory',
      MAIL_FROM: from,
    })
    expect(prodMemoryNoKey.mailTransport).toBe('resend')
    expect(prodMemoryNoKey.emailEnabled).toBe(false)

    const prodFile = loadConfig({
      NODE_ENV: 'production',
      MAIL_TRANSPORT: 'file',
      MAIL_FROM: from,
      MAIL_STUB_FILE: 'C:/temp/outbox.jsonl',
      RESEND_API_KEY: 're_123',
      CANONICAL_ORIGIN: 'https://mestral-rpg.com.br',
    })
    expect(prodFile.mailTransport).toBe('resend')
    expect(prodFile.emailEnabled).toBe(true)

    // fora de produção o stub continua valendo (teste/e2e)
    const e2eFile = loadConfig({ NODE_ENV: 'e2e', MAIL_TRANSPORT: 'file', MAIL_FROM: from })
    expect(e2eFile.mailTransport).toBe('file')
    expect(e2eFile.emailEnabled).toBe(true)
    expect(loadConfig({ NODE_ENV: 'test', MAIL_TRANSPORT: 'memory', MAIL_FROM: from }).mailTransport).toBe(
      'memory',
    )
  })
})
