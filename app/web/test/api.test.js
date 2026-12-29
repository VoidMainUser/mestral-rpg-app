import { describe, it, expect, vi, afterEach } from 'vitest'
import { api, ApiError, mensagemErro, novoRequestId, guardarCache, lerCache, limparCacheLocal } from '../src/api.js'

function resposta(status, body, headers = {}) {
  const h = { 'content-type': 'application/json', ...headers }
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => h[k.toLowerCase()] ?? null },
    json: async () => body,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  }
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('api — cliente HTTP do contrato', () => {
  it('GET devolve o JSON e manda cookie (credentials same-origin)', async () => {
    const fetchMock = vi.fn(async () => resposta(200, { campaigns: [] }))
    vi.stubGlobal('fetch', fetchMock)
    const data = await api('/api/campaigns')
    expect(data.data).toEqual({ campaigns: [] })
    expect(fetchMock.mock.calls[0][1].credentials).toBe('same-origin')
    expect(fetchMock.mock.calls[0][1].method).toBe('GET')
  })
  it('POST manda JSON + x-request-id', async () => {
    const fetchMock = vi.fn(async () => resposta(201, { message: { id: 'm1' }, event: { id: 1 } }))
    vi.stubGlobal('fetch', fetchMock)
    const id = novoRequestId()
    await api('/api/campaigns/c1/messages', { method: 'POST', body: { body: 'oi' }, requestId: id })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/campaigns/c1/messages')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.headers['x-request-id']).toBe(id)
    expect(JSON.parse(init.body)).toEqual({ body: 'oi' })
  })
  it('novoRequestId respeita [A-Za-z0-9._-]{1,64} e aceita prefixo skip-', () => {
    const id = novoRequestId()
    expect(id).toMatch(/^[A-Za-z0-9._-]{1,64}$/)
    const skip = novoRequestId('skip')
    expect(skip.startsWith('skip-')).toBe(true)
    expect(skip.length).toBeLessThanOrEqual(64)
    expect(novoRequestId()).not.toBe(id)
  })
  it('400 invalid_input vira ApiError com code, status e issues', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => resposta(400, { error: 'invalid_input', issues: [{ path: ['title'], message: 'obrigatório' }] })))
    await expect(api('/api/campaigns/c1/notes', { method: 'POST', body: {} })).rejects.toMatchObject({ status: 400, code: 'invalid_input', issues: [{ message: 'obrigatório' }] })
  })
  it('400 invalid_notation tem mensagem com exemplos (AC-066)', () => {
    const err = new ApiError(400, 'invalid_notation', 'x')
    expect(mensagemErro(err)).toContain('2d6+3')
  })
  it('401 dispara mestral:nao-autorizado (e não dispara com noAuthRedirect)', async () => {
    const ouvinte = vi.fn()
    window.addEventListener('mestral:nao-autorizado', ouvinte)
    vi.stubGlobal('fetch', vi.fn(async () => resposta(401, { error: 'unauthorized' })))
    await expect(api('/api/campaigns')).rejects.toMatchObject({ status: 401, code: 'unauthorized' })
    expect(ouvinte).toHaveBeenCalledTimes(1)
    ouvinte.mockClear()
    await expect(api('/api/auth/me', { noAuthRedirect: true })).rejects.toMatchObject({ status: 401 })
    expect(ouvinte).not.toHaveBeenCalled()
    window.removeEventListener('mestral:nao-autorizado', ouvinte)
  })
  it('falha de rede vira ApiError status 0 code offline', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    const err = await api('/api/campaigns').catch((e) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect(err.status).toBe(0)
    expect(err.code).toBe('offline')
    expect(err.offline).toBe(true)
  })
  it('429 preserva Retry-After', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => resposta(429, { error: 'too_many_requests' }, { 'retry-after': '42' })))
    const err = await api('/api/auth/login', { method: 'POST', body: {} }).catch((e) => e)
    expect(err.status).toBe(429)
    expect(err.retryAfter).toBe(42)
    expect(mensagemErro(err)).toContain('Espere')
  })
  it('204 e 304 devolvem data null', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => resposta(204, null)))
    expect((await api('/api/campaigns/c1/invites/i1', { method: 'DELETE' })).data).toBeNull()
    vi.stubGlobal('fetch', vi.fn(async () => resposta(304, null)))
    expect((await api('/api/characters/c1/sheet')).data).toBeNull()
  })
  it('FormData não recebe Content-Type manual (multipart do retrato)', async () => {
    const fetchMock = vi.fn(async () => resposta(201, { portraitUploadId: 'u1' }))
    vi.stubGlobal('fetch', fetchMock)
    const fd = new FormData()
    fd.append('image', new Blob(['x'], { type: 'image/png' }), 'a.png')
    await api('/api/campaigns/c1/characters/f1/portrait', { method: 'POST', body: fd })
    expect(fetchMock.mock.calls[0][1].headers['Content-Type']).toBeUndefined()
    expect(fetchMock.mock.calls[0][1].body).toBe(fd)
  })
})

describe('cache local de leitura (último estado guardado no aparelho)', () => {
  it('guarda, lê e limpa por usuário', () => {
    guardarCache('u1', 'events:c1', { events: [{ id: 1 }] })
    expect(lerCache('u1', 'events:c1').data.events).toHaveLength(1)
    expect(lerCache('u1', 'events:c1').em).toBeTruthy()
    expect(lerCache('u2', 'events:c1')).toBeNull()
    guardarCache('u2', 'chars:c1', { characters: [] })
    limparCacheLocal('u1')
    expect(lerCache('u1', 'events:c1')).toBeNull()
    expect(lerCache('u2', 'chars:c1')).not.toBeNull()
    limparCacheLocal()
    expect(lerCache('u2', 'chars:c1')).toBeNull()
  })
  it('não quebra com JSON corrompido', () => {
    localStorage.setItem('mestral.cache.v1.u1', '{corrompido')
    expect(lerCache('u1', 'x')).toBeNull()
  })
})
