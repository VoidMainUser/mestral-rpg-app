import { generateKeyPairSync, sign } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { createGoogleVerifier } from '../src/google-auth.js'

const CLIENT_ID = 'test-client-id.apps.googleusercontent.com'

function makeKey(kid = 'kid-1') {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const jwk = publicKey.export({ format: 'jwk' })
  return { kid, publicKey, privateKey, jwk: { ...jwk, kid, alg: 'RS256', use: 'sig' } }
}

function b64url(value) {
  return Buffer.from(typeof value === 'string' ? value : JSON.stringify(value))
    .toString('base64url')
}

function signJwt(key, payload, { headerOverrides = {} } = {}) {
  const header = { alg: 'RS256', kid: key.kid, typ: 'JWT', ...headerOverrides }
  const signingInput = `${b64url(header)}.${b64url(payload)}`
  const signature = sign('RSA-SHA256', Buffer.from(signingInput), key.privateKey).toString(
    'base64url',
  )
  return `${signingInput}.${signature}`
}

function payload(overrides = {}) {
  const now = Math.floor(Date.now() / 1000)
  return {
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    sub: 'sub-123',
    email: 'ana@exemplo.com',
    email_verified: true,
    name: 'Ana',
    iat: now - 10,
    exp: now + 3600,
    ...overrides,
  }
}

function fakeJwks(keys, { cacheControl = 'public, max-age=3600', fail = false } = {}) {
  let calls = 0
  const impl = async () => {
    calls += 1
    if (fail) throw new Error('network_down')
    return {
      ok: true,
      status: 200,
      headers: { get: (name) => (name.toLowerCase() === 'cache-control' ? cacheControl : null) },
      json: async () => ({ keys }),
    }
  }
  impl.calls = () => calls
  return impl
}

describe('google-auth (ADR-0016): validação do ID token do GIS via JWKS', () => {
  it('aceita token válido (iss https e accounts.google.com) e cacheia o JWKS', async () => {
    const key = makeKey()
    const fetchImpl = fakeJwks([key.jwk])
    const verifier = createGoogleVerifier({ clientId: CLIENT_ID, fetchImpl, now: () => Date.now() })
    const first = await verifier.verify(signJwt(key, payload()))
    expect(first.ok).toBe(true)
    expect(first.payload.sub).toBe('sub-123')
    expect(first.payload.email).toBe('ana@exemplo.com')
    const second = await verifier.verify(
      signJwt(key, payload({ iss: 'accounts.google.com', sub: 'sub-456' })),
    )
    expect(second.ok).toBe(true)
    expect(fetchImpl.calls()).toBe(1)
  })

  it('rejeita aud errado, azp divergente, iss inválido, expirado e iat no futuro', async () => {
    const key = makeKey()
    const fetchImpl = fakeJwks([key.jwk])
    const verifier = createGoogleVerifier({ clientId: CLIENT_ID, fetchImpl })
    const now = Math.floor(Date.now() / 1000)
    const bad = [
      payload({ aud: 'outro-client-id' }),
      payload({ azp: 'outro-client-id' }),
      payload({ iss: 'https://evil.example' }),
      payload({ exp: now - 5 }),
      payload({ iat: now + 3600 }),
      payload({ sub: '' }),
      payload({ email: '' }),
    ]
    for (const p of bad) {
      const res = await verifier.verify(signJwt(key, p))
      expect(res, JSON.stringify(p)).toEqual({ ok: false, error: 'google_token_invalid' })
    }
  })

  it('rejeita alg diferente de RS256, assinatura de outra chave, token malformado e kid desconhecido', async () => {
    const key = makeKey('kid-1')
    const other = makeKey('kid-1')
    const fetchImpl = fakeJwks([key.jwk])
    const verifier = createGoogleVerifier({ clientId: CLIENT_ID, fetchImpl })

    const header = b64url({ alg: 'HS256', kid: key.kid })
    const hs = `${header}.${b64url(payload())}.c2ln`
    expect(await verifier.verify(hs)).toEqual({ ok: false, error: 'google_token_invalid' })

    const wrongKey = signJwt(other, payload())
    expect(await verifier.verify(wrongKey)).toEqual({ ok: false, error: 'google_token_invalid' })

    expect(await verifier.verify('nao-e-jwt')).toEqual({ ok: false, error: 'google_token_invalid' })

    const unknownKid = signJwt({ ...key, kid: 'kid-2' }, payload())
    const before = fetchImpl.calls()
    expect(await verifier.verify(unknownKid)).toEqual({ ok: false, error: 'google_token_invalid' })
    // refetch throttled (1×/min): na mesma janela do fetch anterior não vai à rede
    expect(fetchImpl.calls()).toBe(before)
  })

  it('re-busca o JWKS quando o kid desconhecido aparece depois (rotação de chave)', async () => {
    const keyA = makeKey('kid-A')
    const keyB = makeKey('kid-B')
    let served = [keyA.jwk]
    let calls = 0
    const fetchImpl = async () => {
      calls += 1
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'public, max-age=60' },
        json: async () => ({ keys: served }),
      }
    }
    let current = Date.now()
    const verifier = createGoogleVerifier({
      clientId: CLIENT_ID,
      fetchImpl,
      now: () => current,
      refetchMinIntervalMs: 60000,
    })
    expect((await verifier.verify(signJwt(keyA, payload()))).ok).toBe(true)
    served = [keyA.jwk, keyB.jwk]
    current += 61000 // passou o throttle e o cache (60 s com piso de 5 min → ainda fresco p/ kidA)
    const res = await verifier.verify(signJwt(keyB, payload()))
    expect(res.ok).toBe(true)
    expect(calls).toBe(2)
  })

  it('JWKS fora do ar → google_unavailable (fail-closed) e sem client id → google_unavailable', async () => {
    const key = makeKey()
    const down = fakeJwks([key.jwk], { fail: true })
    const verifier = createGoogleVerifier({ clientId: CLIENT_ID, fetchImpl: down })
    expect(await verifier.verify(signJwt(key, payload()))).toEqual({
      ok: false,
      error: 'google_unavailable',
    })

    const noClient = createGoogleVerifier({ clientId: '', fetchImpl: fakeJwks([key.jwk]) })
    expect(await noClient.verify(signJwt(key, payload()))).toEqual({
      ok: false,
      error: 'google_unavailable',
    })
  })

  it('email_verified=false é devolvido no payload (a rota decide o 403)', async () => {
    const key = makeKey()
    const verifier = createGoogleVerifier({
      clientId: CLIENT_ID,
      fetchImpl: fakeJwks([key.jwk]),
    })
    const res = await verifier.verify(signJwt(key, payload({ email_verified: false })))
    expect(res.ok).toBe(true)
    expect(res.payload.email_verified).toBe(false)
  })
})
