/* RL2 · rótulo da rolagem (event.payload.label, RL1) — lado do cliente:
   - labelRolagem espelha a sanitização do servidor (C0/DEL/U+0085/separadores/zero-width/bidi
     fora — REV22-03 do RL3; trim; vazio → null; corte em 60 sem high surrogate solto — REV22-04);
   - camp.rolar({ label }) manda `label` no POST …/rolls; sem rótulo o corpo NÃO tem a chave;
   - offline: o rótulo fica no item da fila e sobe no replay (drenar). */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import { ToastProvider } from '../src/components/ui.jsx'
import { AuthProvider } from '../src/context/AuthContext.jsx'
import { CampaignProvider, useCampanha, labelRolagem, ROTULO_MAX } from '../src/context/CampaignContext.jsx'
import { lerFila } from '../src/outbox.js'

function resposta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

class FakeWS {
  constructor(url) { this.url = url; this.readyState = 0; this.send = vi.fn(); this.close = vi.fn() }
}

const posts = []

function fetchDeRolagem(extra) {
  posts.length = 0
  return vi.fn(async (url, init = {}) => {
    const u = String(url)
    if (init.method === 'POST' && u === '/api/campaigns/c1/rolls') {
      const body = JSON.parse(init.body)
      posts.push(body)
      if (extra?.falha) throw new TypeError('Failed to fetch')
      return resposta(201, {
        roll: { id: 'roll-1', expression: body.expression, result: { total: 17 }, label: body.label },
        event: { id: 100, type: 'roll', visibility: 'public', payload: { expression: body.expression, result: { total: 17 }, ...(body.label ? { label: body.label } : {}) } },
      })
    }
    if (u.startsWith('/api/auth/status')) return resposta(200, { setupRequired: false })
    if (u.startsWith('/api/auth/me')) return resposta(200, { user: { id: 'u1', name: 'Rafa' } })
    if (u === '/api/campaigns') return resposta(200, { campaigns: [{ id: 'c1', role: 'player' }] })
    if (u === '/api/campaigns/c1') return resposta(200, { campaign: { id: 'c1', name: 'Mesa' }, members: [{ userId: 'u1', role: 'player' }] })
    if (u === '/api/campaigns/c1/characters') return resposta(200, { characters: [] })
    if (u === '/api/campaigns/c1/combat') return resposta(200, { combat: null })
    if (u.startsWith('/api/campaigns/c1/events')) return resposta(200, { events: [], lastSeq: 0 })
    return resposta(404, { error: 'not_found' })
  })
}

let ultimoResultado = null
function Sonda() {
  const c = useCampanha()
  return (
    <div>
      <button type="button" onClick={async () => { ultimoResultado = await c.rolar({ expression: '1d20+5', dc: 12, visibility: 'public', label: 'Furtividade' }) }}>rolar-com-rotulo</button>
      <button type="button" onClick={async () => { ultimoResultado = await c.rolar({ expression: '1d20+5', dc: 12, visibility: 'public' }) }}>rolar-sem-rotulo</button>
      <button type="button" onClick={async () => { ultimoResultado = await c.rolar({ expression: '1d20+5', label: ' \t\r\n ' }) }}>rolar-rotulo-vazio</button>
    </div>
  )
}

function montar() {
  return render(
    <ToastProvider>
      <AuthProvider>
        <CampaignProvider cid="c1"><Sonda /></CampaignProvider>
      </AuthProvider>
    </ToastProvider>
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  ultimoResultado = null
  try { Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => true }) } catch { /* ignora */ }
})

describe('RL2 · labelRolagem (sanitização no cliente)', () => {
  it('espelha o servidor: remove [\\r\\n\\t\\0], apara e vazio → null', () => {
    expect(labelRolagem('  Furtividade  ')).toBe('Furtividade')
    expect(labelRolagem('\t Furti\r\nvidade\0')).toBe('Furtividade')
    expect(labelRolagem('')).toBeNull()
    expect(labelRolagem('   \r\n\t ')).toBeNull()
    expect(labelRolagem(null)).toBeNull()
    expect(labelRolagem(undefined)).toBeNull()
    expect(labelRolagem(123)).toBeNull()
  })
  it('corta em 60 (nunca vira 400 invalid_input por tamanho)', () => {
    const longo = 'R'.repeat(120)
    expect(labelRolagem(longo)).toHaveLength(ROTULO_MAX)
    expect(labelRolagem('a'.repeat(60))).toHaveLength(60)
    expect(labelRolagem('  ' + 'b'.repeat(59) + '  ')).toHaveLength(59)
  })
  it('REV22-03 · remove C0, DEL, U+0085, separadores, zero-width e bidi (mesmo conjunto do servidor)', () => {
    // sonda do RL3: U+2028, U+202E, U+000B, U+007F e U+0085 saem do rótulo
    expect(labelRolagem('Furti\u2028vidade\u202ebidi\u000bvt\u007fdel\u0085nel')).toBe('Furtividadebidivtdelnel')
    // todo o conjunto pedido no RL3 — nenhum invisível sobrevive ao labelRolagem
    const invisiveis = [
      '\u0000', '\u0001', '\u0009', '\u000b', '\u000c', '\u001f', '\u007f', '\u0085',
      '\u2028', '\u2029',
      '\u200b', '\u200c', '\u200d', '\u200e', '\u200f',
      '\u202a', '\u202b', '\u202c', '\u202d', '\u202e',
      '\u2066', '\u2067', '\u2068', '\u2069',
    ]
    for (const c of invisiveis) {
      const r = labelRolagem(`Furti${c}vidade`)
      expect(r).toBe('Furtividade')
      expect(r).not.toContain(c)
    }
    // rótulo só com invisíveis/espaços → ausente (não vira título vazio no feed)
    expect(labelRolagem('\u202e\u200b\u000b\u2066 \u2029')).toBeNull()
    // o que não é invisível segue intacto (acentos, pontuação, emoji)
    expect(labelRolagem('Percepção · 🎲 1d20')).toBe('Percepção · 🎲 1d20')
  })
  it('REV22-04 · corte em 60 não parte par substituto (emoji inteiro, sem high surrogate solto)', () => {
    // 'a' + 31 😀 = 63 unidades UTF-16; o slice(0, 60) cairia no meio do 30º 😀 (U+D83D órfão)
    const r = labelRolagem('a' + '😀'.repeat(31))
    expect(r).toBe('a' + '😀'.repeat(29))
    expect(r).toHaveLength(59) // 1 + 29×2 — o high surrogate solto no fim foi descartado
    expect(r.codePointAt(r.length - 1)).toBe(0xde00) // último code unit é o low surrogate do 😀
    expect(/[\uD800-\uDBFF]$/.test(r)).toBe(false) // nada de U+D83D isolado no fim
    expect(r).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/) // nenhum high surrogate órfão
    // o valor enviado não vira U+FFFD no SQLite (não há surrogate solto para o driver substituir)
    expect(r).not.toContain('\uFFFD')
    // dentro do limite: o mesmo emoji, inteiro, não é tocado
    expect(labelRolagem('a' + '😀'.repeat(29))).toBe('a' + '😀'.repeat(29))
  })
  it('não corta rótulo normal com 60 exatos (segue inteiro, sem descartar o último caractere)', () => {
    const nome60 = 'Percepção Arcana no Salão do Conselho da Guilda do Porto Sul'
    expect(nome60).toHaveLength(60)
    expect(labelRolagem(nome60)).toBe(nome60)
    expect(labelRolagem('  ' + nome60 + '  ')).toBe(nome60)
    expect(labelRolagem('a'.repeat(60))).toBe('a'.repeat(60)) // não termina em surrogate → nada é descartado
    expect(labelRolagem(nome60 + 'X')).toBe(nome60) // 61 → corta no 60º, que não é surrogate
  })
})

describe('RL2 · envio do rótulo em POST …/rolls', () => {
  it('com rótulo: o corpo leva label = nome da perícia e a rolagem segue normal', async () => {
    vi.stubGlobal('fetch', fetchDeRolagem())
    vi.stubGlobal('WebSocket', FakeWS)
    montar()
    await screen.findByText('rolar-com-rotulo')
    await act(async () => { screen.getByText('rolar-com-rotulo').click() })
    await waitFor(() => expect(posts).toHaveLength(1))
    expect(posts[0]).toMatchObject({ expression: '1d20+5', dc: 12, visibility: 'public', label: 'Furtividade' })
    expect(typeof posts[0].requestId).toBe('string')
    await waitFor(() => expect(ultimoResultado?.roll?.result?.total).toBe(17))
  })
  it('sem rótulo: o corpo não ganha a chave label (idêntico ao de antes)', async () => {
    vi.stubGlobal('fetch', fetchDeRolagem())
    vi.stubGlobal('WebSocket', FakeWS)
    montar()
    await screen.findByText('rolar-sem-rotulo')
    await act(async () => { screen.getByText('rolar-sem-rotulo').click() })
    await waitFor(() => expect(posts).toHaveLength(1))
    expect(posts[0]).not.toHaveProperty('label')
    expect(Object.keys(posts[0]).sort()).toEqual(['dc', 'expression', 'requestId', 'visibility'])
  })
  it('rótulo só com espaços/controle é tratado como ausente', async () => {
    vi.stubGlobal('fetch', fetchDeRolagem())
    vi.stubGlobal('WebSocket', FakeWS)
    montar()
    await screen.findByText('rolar-rotulo-vazio')
    await act(async () => { screen.getByText('rolar-rotulo-vazio').click() })
    await waitFor(() => expect(posts).toHaveLength(1))
    expect(posts[0]).not.toHaveProperty('label')
  })
  it('offline: o rótulo fica guardado na fila e sobe no replay quando a conexão volta', async () => {
    const fetchMock = fetchDeRolagem({ falha: true })
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('WebSocket', FakeWS)
    Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => false })
    montar()
    await screen.findByText('rolar-com-rotulo')
    await act(async () => { screen.getByText('rolar-com-rotulo').click() })
    await waitFor(() => expect(ultimoResultado?.queued).toBe(true))
    const fila = lerFila('u1')
    expect(fila).toHaveLength(1)
    expect(fila[0]).toMatchObject({ tipo: 'rolagem', payload: { expression: '1d20+5', dc: 12, visibility: 'public', label: 'Furtividade' } })
    // conexão volta: o replay manda o mesmo requestId e o label da fila
    fetchMock.mockImplementation(fetchDeRolagem())
    Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => true })
    await act(async () => { window.dispatchEvent(new Event('online')) })
    await waitFor(() => expect(posts).toHaveLength(1))
    expect(posts[0]).toMatchObject({ expression: '1d20+5', dc: 12, visibility: 'public', label: 'Furtividade', requestId: fila[0].id })
  })
})
