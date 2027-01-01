import { randomUUID } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { createTestContext, seedUser } from './helpers.js'
import { SESSION_COOKIE, createSession, createUser, sha256Hex } from '../src/auth.js'
import { UA_MAX_LENGTH } from '../src/session-label.js'

// SES4 · API/integracao — sessoes ativas do proprio usuario
// (GET /api/auth/sessions, DELETE /api/auth/sessions/:id,
// POST /api/auth/sessions/revoke-others). Cobre SES-32…SES-42 do SES1:
// contrato/ordem, posse/IDOR, idempotencia, 409 current_session, limite de
// escrita, Origin em producao, UA truncado e sessao revogada sem autenticar.

const UA_CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
const UA_FIREFOX_WINDOWS =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0'

const CHAVES_SESSAO = ['id', 'atual', 'aparelho', 'navegador', 'sistema', 'rotulo', 'criadaEm', 'ultimoUsoEm']

async function novoCtx(env = {}) {
  return createTestContext({ env: { AUTH_RATE_LIMIT_PER_IP: '1000', ...env } })
}

function novaSessao(db, userId, { ua = null, ttlDays = 30 } = {}) {
  const { token } = createSession(db, userId, { ttlDays, ua })
  const id = db.prepare('SELECT id FROM sessions WHERE token_hash = ?').get(sha256Hex(token)).id
  return { token, id, cookie: `${SESSION_COOKIE}=${token}` }
}

function inject(ctx, { method, url, cookie = null, payload, headers = {} }) {
  return ctx.app.inject({
    method,
    url,
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(payload !== undefined ? { 'content-type': 'application/json' } : {}),
      ...headers,
    },
    ...(payload !== undefined ? { payload } : {}),
  })
}

const getSessions = (ctx, cookie) => inject(ctx, { method: 'GET', url: '/api/auth/sessions', cookie })
const delSession = (ctx, cookie, id) => inject(ctx, { method: 'DELETE', url: `/api/auth/sessions/${id}`, cookie })
const postRevokeOthers = (ctx, cookie, payload) =>
  inject(ctx, {
    method: 'POST',
    url: '/api/auth/sessions/revoke-others',
    cookie,
    ...(payload !== undefined ? { payload } : {}),
  })
const me = (ctx, cookie) => inject(ctx, { method: 'GET', url: '/api/auth/me', cookie })

describe('SES4 · GET /api/auth/sessions — contrato, ordem e privacidade', () => {
  it('lista só as sessões ativas do próprio usuário, marca a atual, deriva rótulos e não vaza campos proibidos (SES-33/34/38/42)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db, { name: 'Ana' })
      const b = seedUser(ctx.db, { name: 'Bruno' })
      const agora = Date.now()
      const iso = (minAtras) => new Date(agora - minAtras * 60000).toISOString()

      // A: atual (Chrome/Android) + outra ativa (Firefox/Windows) + revogada + expirada
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })
      const revogada = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })
      const expirada = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })
      // a atual tem last_seen mais antigo que a outra: ainda assim vem primeiro
      ctx.db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').run(iso(30), atual.id)
      ctx.db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').run(iso(5), outra.id)
      ctx.db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(iso(1), revogada.id)
      ctx.db.prepare("UPDATE sessions SET expires_at = '2020-01-01T00:00:00.000Z' WHERE id = ?").run(expirada.id)
      // B: uma sessão própria (nunca pode aparecer para A)
      const deB = novaSessao(ctx.db, b.id, { ua: UA_CHROME_ANDROID })

      const res = await getSessions(ctx, atual.cookie)
      expect(res.statusCode).toBe(200)
      const body = res.json()
      expect(body.total).toBe(2)
      expect(body.sessions).toHaveLength(2)
      expect(body.sessions.map((s) => s.id)).toEqual([atual.id, outra.id])

      // exatamente uma linha atual:true
      expect(body.sessions.filter((s) => s.atual === true)).toHaveLength(1)
      expect(body.sessions[0]).toMatchObject({
        id: atual.id,
        atual: true,
        aparelho: 'celular',
        navegador: 'Chrome',
        sistema: 'Android',
        rotulo: 'Chrome · Android',
      })
      expect(body.sessions[1]).toMatchObject({
        id: outra.id,
        atual: false,
        aparelho: 'computador',
        navegador: 'Firefox',
        sistema: 'Windows',
        rotulo: 'Firefox · Windows',
      })
      // datas ISO iguais às da linha
      const linha = ctx.db
        .prepare('SELECT created_at AS c, last_seen_at AS l FROM sessions WHERE id = ?')
        .get(outra.id)
      expect(body.sessions[1].criadaEm).toBe(linha.c)
      expect(body.sessions[1].ultimoUsoEm).toBe(linha.l)

      // contrato fechado: só as 8 chaves por item, envelope { sessions, total }
      expect(Object.keys(body).sort()).toEqual(['sessions', 'total'])
      for (const s of body.sessions) {
        expect(Object.keys(s).sort()).toEqual([...CHAVES_SESSAO].sort())
      }
      // nada proibido no corpo inteiro (SES-33): token_hash, UA bruto, ip, user_id, expires_at
      const texto = JSON.stringify(body)
      for (const proibido of ['Mozilla/5.0', 'AppleWebKit', 'token', 'tokenHash', 'user_agent', 'userAgent', 'expiresAt', 'expires_at', 'ip', 'userId', 'user_id']) {
        expect(texto).not.toContain(proibido)
      }
      expect(body.sessions.map((s) => s.id)).not.toContain(revogada.id)
      expect(body.sessions.map((s) => s.id)).not.toContain(expirada.id)
      expect(body.sessions.map((s) => s.id)).not.toContain(deB.id)

      // a sessão revogada/expirada não autentica em rota nenhuma
      expect((await me(ctx, revogada.cookie)).statusCode).toBe(401)
      expect((await me(ctx, expirada.cookie)).statusCode).toBe(401)
      // e a de B continua válida (A não a tocou)
      expect((await me(ctx, deB.cookie)).statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })

  it('sessão com user_agent NULL (anterior à migração) -> Aparelho desconhecido e continua revogável (SES-34)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const legada = novaSessao(ctx.db, a.id, { ua: null })
      expect(ctx.db.prepare('SELECT user_agent AS ua FROM sessions WHERE id = ?').get(legada.id).ua).toBeNull()

      const body = (await getSessions(ctx, atual.cookie)).json()
      const item = body.sessions.find((s) => s.id === legada.id)
      expect(item).toEqual({
        id: legada.id,
        atual: false,
        aparelho: 'desconhecido',
        navegador: null,
        sistema: null,
        rotulo: 'Aparelho desconhecido',
        criadaEm: item.criadaEm,
        ultimoUsoEm: item.ultimoUsoEm,
      })
      expect(body.total).toBe(2)

      // continua revogável
      expect((await delSession(ctx, atual.cookie, legada.id)).statusCode).toBe(204)
      expect((await me(ctx, legada.cookie)).statusCode).toBe(401)
    } finally {
      await ctx.cleanup()
    }
  })

  it('total nunca é 0 (só a atual -> total:1) e o GET não toca last_seen_at (REV26-03)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })
      const antigo = new Date(Date.now() - 2 * 3600000).toISOString()
      ctx.db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').run(antigo, outra.id)

      const body = (await getSessions(ctx, atual.cookie)).json()
      expect(body.total).toBe(2)
      // a leitura NÃO escreve last_seen_at (histerese de 5 min segue só no uso)
      expect(ctx.db.prepare('SELECT last_seen_at AS l FROM sessions WHERE id = ?').get(outra.id).l).toBe(antigo)

      // revoga a outra: sobra só a atual -> total 1 (nunca 0)
      expect((await delSession(ctx, atual.cookie, outra.id)).statusCode).toBe(204)
      const so = (await getSessions(ctx, atual.cookie)).json()
      expect(so.total).toBe(1)
      expect(so.sessions).toHaveLength(1)
      expect(so.sessions[0].id).toBe(atual.id)
      expect(so.sessions[0].atual).toBe(true)
      expect(so.sessions[0].ultimoUsoEm).toBe(
        ctx.db.prepare('SELECT last_seen_at AS l FROM sessions WHERE id = ?').get(atual.id).l,
      )
    } finally {
      await ctx.cleanup()
    }
  })

  it('GET sem sessão -> 401; GET não passa pelo limitador de escrita (SES-41)', async () => {
    const ctx = await novoCtx({ WRITE_RATE_LIMIT_PER_USER: '2' })
    try {
      expect((await getSessions(ctx, null)).statusCode).toBe(401)
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      for (let i = 0; i < 6; i += 1) {
        expect((await getSessions(ctx, atual.cookie)).statusCode).toBe(200)
      }
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('SES4 · DELETE /api/auth/sessions/:id — revogar uma só (posse, idempotência, 409)', () => {
  it('revoga só aquela sessão (204 vazio), derruba o cookie dela e mantém a atual', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })

      const res = await delSession(ctx, atual.cookie, outra.id)
      expect(res.statusCode).toBe(204)
      expect(res.body).toBe('')

      // a revogada não autentica em nenhuma rota
      expect((await me(ctx, outra.cookie)).statusCode).toBe(401)
      expect((await getSessions(ctx, outra.cookie)).statusCode).toBe(401)
      expect((await inject(ctx, { method: 'GET', url: '/api/campaigns', cookie: outra.cookie })).statusCode).toBe(401)
      // a atual continua
      expect((await me(ctx, atual.cookie)).statusCode).toBe(200)
      const body = (await getSessions(ctx, atual.cookie)).json()
      expect(body.total).toBe(1)
      expect(body.sessions[0].id).toBe(atual.id)
      // revoked_at preenchido no banco
      expect(ctx.db.prepare('SELECT revoked_at AS r FROM sessions WHERE id = ?').get(outra.id).r).not.toBeNull()
    } finally {
      await ctx.cleanup()
    }
  })

  it('é idempotente: já revogada -> 204; expirada do próprio usuário -> 204 (SES-39)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const revogada = novaSessao(ctx.db, a.id)
      const expirada = novaSessao(ctx.db, a.id)
      ctx.db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(new Date().toISOString(), revogada.id)
      ctx.db.prepare("UPDATE sessions SET expires_at = '2020-01-01T00:00:00.000Z' WHERE id = ?").run(expirada.id)

      expect((await delSession(ctx, atual.cookie, revogada.id)).statusCode).toBe(204)
      expect((await delSession(ctx, atual.cookie, revogada.id)).statusCode).toBe(204)
      expect((await delSession(ctx, atual.cookie, expirada.id)).statusCode).toBe(204)
      // revoked_at da já revogada não é reescrito
      expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE id = ? AND revoked_at IS NOT NULL').get(revogada.id).n).toBe(1)
    } finally {
      await ctx.cleanup()
    }
  })

  it('DELETE do id da sessão atual -> 409 current_session e nada é revogado (SES-37)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })

      const res = await delSession(ctx, atual.cookie, atual.id)
      expect(res.statusCode).toBe(409)
      expect(res.json()).toEqual({ error: 'current_session' })
      expect((await me(ctx, atual.cookie)).statusCode).toBe(200)
      expect(ctx.db.prepare('SELECT revoked_at AS r FROM sessions WHERE id = ?').get(atual.id).r).toBeNull()
      // a outra não foi tocada
      expect((await me(ctx, outra.cookie)).statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })

  it('id que não é uuid -> 400 invalid_input; id inexistente -> 404 not_found (SES-39)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })

      for (const id of ['nao-e-uuid', '123', 'x'.repeat(40), '00000000-0000-0000-0000-00000000000z']) {
        const res = await delSession(ctx, atual.cookie, id)
        expect(res.statusCode).toBe(400)
        expect(res.json()).toEqual({ error: 'invalid_input' })
      }
      const inexistente = await delSession(ctx, atual.cookie, randomUUID())
      expect(inexistente.statusCode).toBe(404)
      expect(inexistente.json()).toEqual({ error: 'not_found' })
      // sem sessão -> 401 antes de qualquer validação
      expect((await delSession(ctx, null, randomUUID())).statusCode).toBe(401)
    } finally {
      await ctx.cleanup()
    }
  })

  it('IDOR/posse: A não revoga sessão de B -> 404 (idêntico a inexistente) e a sessão de B segue válida (SES-36)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db, { name: 'Ana' })
      const b = seedUser(ctx.db, { name: 'Bruno' })
      const atualA = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const deB = novaSessao(ctx.db, b.id, { ua: UA_FIREFOX_WINDOWS })

      const res = await delSession(ctx, atualA.cookie, deB.id)
      expect(res.statusCode).toBe(404)
      expect(res.json()).toEqual({ error: 'not_found' })
      // mesmo corpo/status que um id inexistente (sem oráculo)
      const inexistente = await delSession(ctx, atualA.cookie, randomUUID())
      expect(inexistente.statusCode).toBe(res.statusCode)
      expect(inexistente.json()).toEqual(res.json())

      // B continua autenticando e a linha de B não tem revoked_at
      expect((await me(ctx, deB.cookie)).statusCode).toBe(200)
      expect(ctx.db.prepare('SELECT revoked_at AS r FROM sessions WHERE id = ?').get(deB.id).r).toBeNull()
      // e a lista de B só tem a dele; a de A só tem a dela
      expect((await getSessions(ctx, deB.cookie)).json().sessions.map((s) => s.id)).toEqual([deB.id])
      expect((await getSessions(ctx, atualA.cookie)).json().sessions.map((s) => s.id)).toEqual([atualA.id])
    } finally {
      await ctx.cleanup()
    }
  })

  it('logout (POST /api/auth/logout) revoga só a sessão do cookie; as demais seguem válidas (SES-32)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })

      const out = await inject(ctx, { method: 'POST', url: '/api/auth/logout', cookie: atual.cookie })
      expect(out.statusCode).toBe(204)
      expect((await me(ctx, atual.cookie)).statusCode).toBe(401)
      expect((await me(ctx, outra.cookie)).statusCode).toBe(200)
      const body = (await getSessions(ctx, outra.cookie)).json()
      expect(body.total).toBe(1)
      expect(body.sessions[0].id).toBe(outra.id)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('SES4 · POST /api/auth/sessions/revoke-others — revoga as outras e preserva a atual', () => {
  it('mantém a atual, revoga as demais ativas do usuário, conta certo e não toca outro usuário (SES-37/SES-36)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db, { name: 'Ana' })
      const b = seedUser(ctx.db, { name: 'Bruno' })
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra1 = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })
      const outra2 = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const jaRevogada = novaSessao(ctx.db, a.id)
      const expirada = novaSessao(ctx.db, a.id)
      ctx.db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(new Date().toISOString(), jaRevogada.id)
      ctx.db.prepare("UPDATE sessions SET expires_at = '2020-01-01T00:00:00.000Z' WHERE id = ?").run(expirada.id)
      const deB = novaSessao(ctx.db, b.id, { ua: UA_CHROME_ANDROID })
      const deB2 = novaSessao(ctx.db, b.id, { ua: UA_FIREFOX_WINDOWS })

      const res = await postRevokeOthers(ctx, atual.cookie, {})
      expect(res.statusCode).toBe(200)
      // só as 2 outras ATIVAS de A (a já revogada e a expirada não contam)
      expect(res.json()).toEqual({ revogadas: 2 })

      // a atual segue viva; as duas viraram 401
      expect((await me(ctx, atual.cookie)).statusCode).toBe(200)
      expect((await me(ctx, outra1.cookie)).statusCode).toBe(401)
      expect((await me(ctx, outra2.cookie)).statusCode).toBe(401)
      expect((await getSessions(ctx, outra1.cookie)).statusCode).toBe(401)

      // a lista de A agora tem só a atual; total 1
      const lista = (await getSessions(ctx, atual.cookie)).json()
      expect(lista.total).toBe(1)
      expect(lista.sessions[0].id).toBe(atual.id)
      expect(ctx.db.prepare('SELECT revoked_at AS r FROM sessions WHERE id = ?').get(atual.id).r).toBeNull()

      // B intacto: as 2 sessões de B continuam válidas
      expect((await me(ctx, deB.cookie)).statusCode).toBe(200)
      expect((await me(ctx, deB2.cookie)).statusCode).toBe(200)
      expect((await getSessions(ctx, deB.cookie)).json().total).toBe(2)

      // repetir: nada mais a revogar -> { revogadas: 0 }
      const denovo = await postRevokeOthers(ctx, atual.cookie, {})
      expect(denovo.statusCode).toBe(200)
      expect(denovo.json()).toEqual({ revogadas: 0 })
    } finally {
      await ctx.cleanup()
    }
  })

  it('corpo estrito: campo extra -> 400 invalid_input; corpo ausente equivale a {} (SES-40)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })

      for (const payload of [{ keep: atual.id }, { foo: 1 }, { revogadas: 0 }, { a: null }]) {
        const res = await postRevokeOthers(ctx, atual.cookie, payload)
        expect(res.statusCode).toBe(400)
        expect(res.json()).toEqual({ error: 'invalid_input' })
      }
      // os 400 não revogaram nada
      expect((await me(ctx, outra.cookie)).statusCode).toBe(200)

      // corpo ausente = {} (o contrato do cliente é `{}`; ausência é aceita)
      const semCorpo = await postRevokeOthers(ctx, atual.cookie)
      expect(semCorpo.statusCode).toBe(200)
      expect(semCorpo.json()).toEqual({ revogadas: 1 })
      expect((await me(ctx, atual.cookie)).statusCode).toBe(200)
      expect((await me(ctx, outra.cookie)).statusCode).toBe(401)
    } finally {
      await ctx.cleanup()
    }
  })

  it('sem sessão -> 401 (nenhuma linha é tocada)', async () => {
    const ctx = await novoCtx()
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })
      const res = await postRevokeOthers(ctx, null, {})
      expect(res.statusCode).toBe(401)
      expect(res.json()).toEqual({ error: 'unauthorized' })
      expect((await me(ctx, outra.cookie)).statusCode).toBe(200)
      expect((await me(ctx, atual.cookie)).statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })
})

describe('SES4 · rate limit de escrita (SES-41) e Origin em produção (SES-39)', () => {
  it('DELETE e POST gastam o balde geral de escrita (300/min/usuário); estourado -> 429 + Retry-After; GET não é bloqueado', async () => {
    const ctx = await novoCtx({ WRITE_RATE_LIMIT_PER_USER: '3' })
    try {
      const a = seedUser(ctx.db)
      const atual = novaSessao(ctx.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })
      const alvo = novaSessao(ctx.db, a.id, { ua: UA_FIREFOX_WINDOWS })

      // 3 escritas cabem no balde (DELETE idempotente do mesmo id)
      for (let i = 0; i < 3; i += 1) {
        expect((await delSession(ctx, atual.cookie, alvo.id)).statusCode).toBe(204)
      }
      // 4ª escrita -> 429 com Retry-After >= 1
      const bloqueado = await delSession(ctx, atual.cookie, alvo.id)
      expect(bloqueado.statusCode).toBe(429)
      expect(bloqueado.json()).toEqual({ error: 'too_many_requests' })
      expect(Number(bloqueado.headers['retry-after'])).toBeGreaterThanOrEqual(1)

      const postBloqueado = await postRevokeOthers(ctx, atual.cookie, {})
      expect(postBloqueado.statusCode).toBe(429)
      expect(postBloqueado.json()).toEqual({ error: 'too_many_requests' })
      expect(Number(postBloqueado.headers['retry-after'])).toBeGreaterThanOrEqual(1)

      // GET continua respondendo (leitura não passa por checkWrite)
      const leitura = await getSessions(ctx, atual.cookie)
      expect(leitura.statusCode).toBe(200)
      expect(leitura.json().total).toBe(2)
      // e a escrita bloqueada não revogou a outra
      expect((await me(ctx, outra.cookie)).statusCode).toBe(200)
    } finally {
      await ctx.cleanup()
    }
  })

  it('em produção, escrita sem Origin compatível -> 403 forbidden (hook global); com Origin -> 204/200', async () => {
    const prod = await createTestContext({ env: { NODE_ENV: 'production', AUTH_RATE_LIMIT_PER_IP: '1000' } })
    try {
      const a = seedUser(prod.db)
      const atual = novaSessao(prod.db, a.id, { ua: UA_CHROME_ANDROID })
      const outra = novaSessao(prod.db, a.id, { ua: UA_FIREFOX_WINDOWS })

      const semOrigin = await inject(prod, {
        method: 'DELETE',
        url: `/api/auth/sessions/${outra.id}`,
        cookie: atual.cookie,
      })
      expect(semOrigin.statusCode).toBe(403)
      expect(semOrigin.json()).toEqual({ error: 'forbidden' })

      const originErrado = await inject(prod, {
        method: 'POST',
        url: '/api/auth/sessions/revoke-others',
        cookie: atual.cookie,
        payload: {},
        headers: { origin: 'https://atacante.example', host: 'mesa.example' },
      })
      expect(originErrado.statusCode).toBe(403)

      // nada foi revogado pelas tentativas 403
      expect((await me(prod, outra.cookie)).statusCode).toBe(200)

      const ok = await inject(prod, {
        method: 'DELETE',
        url: `/api/auth/sessions/${outra.id}`,
        cookie: atual.cookie,
        headers: { origin: 'http://localhost:80', host: 'localhost' },
      })
      expect(ok.statusCode).toBe(204)
      expect((await me(prod, outra.cookie)).statusCode).toBe(401)
    } finally {
      await prod.cleanup()
    }
  })
})

describe('SES4 · a origem da sessão grava o user_agent truncado em ≤ 256 (DS-01, SES-34)', () => {
  it('login grava o UA da requisição (e a API só devolve o rótulo derivado)', async () => {
    const ctx = await novoCtx({ AUTH_LOGIN_RATE_LIMIT_PER_KEY: '20' })
    try {
      await createUser(ctx.db, {
        email: 'ana@exemplo.com',
        name: 'Ana',
        password: 'senha-forte-123',
      })
      const login = await ctx.app.inject({
        method: 'POST',
        url: '/api/auth/login',
        headers: { 'content-type': 'application/json', 'user-agent': UA_CHROME_ANDROID },
        payload: { email: 'ana@exemplo.com', password: 'senha-forte-123' },
      })
      expect(login.statusCode).toBe(200)
      const cookie = login.headers['set-cookie'].split(';')[0]

      const row = ctx.db.prepare('SELECT id, user_agent AS ua, user_id AS u FROM sessions').get()
      expect(row.ua).toBe(UA_CHROME_ANDROID)
      expect(row.ua.length).toBeLessThanOrEqual(256)

      const body = (await getSessions(ctx, cookie)).json()
      expect(body.total).toBe(1)
      expect(body.sessions[0]).toMatchObject({
        id: row.id,
        atual: true,
        aparelho: 'celular',
        navegador: 'Chrome',
        sistema: 'Android',
        rotulo: 'Chrome · Android',
      })
      // o UA bruto não sai da API; /api/auth/me não ganha sessionId
      expect(JSON.stringify(body)).not.toContain('Mozilla/5.0')
      const conta = (await me(ctx, cookie)).json()
      expect(Object.keys(conta.user).sort()).toEqual(['email', 'hasGoogle', 'hasPassword', 'id', 'name'])
    } finally {
      await ctx.cleanup()
    }
  })

  it('UA gigante é truncado em 256 e controles são removidos antes de gravar', async () => {
    const ctx = await novoCtx({ AUTH_LOGIN_RATE_LIMIT_PER_KEY: '20' })
    try {
      await createUser(ctx.db, {
        email: 'bia@exemplo.com',
        name: 'Bia',
        password: 'senha-forte-123',
      })
      const gigante = `Mozilla/5.0 ${'Z'.repeat(600)}`
      const login = await ctx.app.inject({
        method: 'POST',
        url: '/api/auth/login',
        headers: { 'content-type': 'application/json', 'user-agent': gigante },
        payload: { email: 'bia@exemplo.com', password: 'senha-forte-123' },
      })
      expect(login.statusCode).toBe(200)
      const ua = ctx.db.prepare('SELECT user_agent AS ua FROM sessions').get().ua
      expect(ua.length).toBe(UA_MAX_LENGTH)
      expect(ua.startsWith('Mozilla/5.0 ZZZ')).toBe(true)

      const login2 = await ctx.app.inject({
        method: 'POST',
        url: '/api/auth/login',
        headers: { 'content-type': 'application/json', 'user-agent': '  Mozilla/5.0\n\t(X11; Linux)\u200b  ' },
        payload: { email: 'bia@exemplo.com', password: 'senha-forte-123' },
      })
      expect(login2.statusCode).toBe(200)
      const uas = ctx.db
        .prepare('SELECT user_agent AS ua FROM sessions ORDER BY created_at DESC')
        .all()
        .map((r) => r.ua)
      expect(uas).toContain('Mozilla/5.0 (X11; Linux)')
    } finally {
      await ctx.cleanup()
    }
  })
})
