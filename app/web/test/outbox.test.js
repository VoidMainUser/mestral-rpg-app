import { describe, it, expect, beforeEach } from 'vitest'
import { OUTBOX_KEY, OUTBOX_MAX, lerFila, salvarFila, enfileirar, removerDaFila, limparFila, drenarFila } from '../src/outbox.js'
import { ApiError } from '../src/api.js'

function item(n, extra = {}) {
  return { id: 'req-' + n, campaignId: 'c1', tipo: 'mensagem', payload: { body: 'msg ' + n }, autorId: 'u1', autorNome: 'Rafa', hora: '21:0' + (n % 10), ...extra }
}

describe('outbox (fila offline) — teto 50, mesmo requestId no replay', () => {
  beforeEach(() => limparFila())

  it('enfileira mensagens, sussurros e rolagens em ordem', () => {
    expect(enfileirar(item(1)).ok).toBe(true)
    expect(enfileirar(item(2, { tipo: 'rolagem', payload: { expression: '1d20', dc: 15, visibility: 'public' } })).ok).toBe(true)
    expect(enfileirar(item(3, { tipo: 'sussurro', payload: { body: 'psiu', recipientUserId: 'u-gm' } })).ok).toBe(true)
    const fila = lerFila()
    expect(fila.map((x) => x.id)).toEqual(['req-1', 'req-2', 'req-3'])
    expect(JSON.parse(localStorage.getItem(OUTBOX_KEY))).toHaveLength(3)
  })

  it('não duplica o mesmo requestId', () => {
    enfileirar(item(1)); enfileirar(item(1))
    expect(lerFila()).toHaveLength(1)
  })

  it('recusa o 51º item (teto 50)', () => {
    for (let i = 1; i <= OUTBOX_MAX; i++) expect(enfileirar(item(i)).ok).toBe(true)
    const r = enfileirar(item(51))
    expect(r.ok).toBe(false)
    expect(r.cheia).toBe(true)
    expect(lerFila()).toHaveLength(50)
  })

  it('remove por id', () => {
    enfileirar(item(1)); enfileirar(item(2))
    const resto = removerDaFila('req-1')
    expect(resto.map((x) => x.id)).toEqual(['req-2'])
  })

  it('drena em ordem reutilizando o mesmo requestId', async () => {
    enfileirar(item(1)); enfileirar(item(2))
    const vistos = []
    const r = await drenarFila(async (it) => { vistos.push(it.id); return { event: { id: 10 + vistos.length } } })
    expect(vistos).toEqual(['req-1', 'req-2'])
    expect(r.enviados).toHaveLength(2)
    expect(r.restantes).toBe(0)
    expect(lerFila()).toHaveLength(0)
  })

  it('erro de rede para e mantém o item e os seguintes', async () => {
    enfileirar(item(1)); enfileirar(item(2)); enfileirar(item(3))
    let chamadas = 0
    const r = await drenarFila(async () => {
      chamadas++
      if (chamadas === 2) throw new ApiError(0, 'offline', 'sem conexão')
      return { ok: true }
    })
    expect(r.enviados).toHaveLength(1)
    expect(r.restantes).toBe(2)
    expect(lerFila().map((x) => x.id)).toEqual(['req-2', 'req-3'])
  })

  it('4xx descarta o item e registra rejeitada; 429 mantém', async () => {
    enfileirar(item(1, { tipo: 'rolagem', payload: { expression: '1d21' } }))
    enfileirar(item(2))
    const r = await drenarFila(async (it) => {
      if (it.id === 'req-1') throw new ApiError(400, 'invalid_notation', 'expr inválida')
      throw new ApiError(429, 'too_many_requests', 'devagar')
    })
    expect(r.rejeitados).toHaveLength(1)
    expect(r.rejeitados[0].erro.code).toBe('invalid_notation')
    expect(r.restantes).toBe(1)
    expect(lerFila().map((x) => x.id)).toEqual(['req-2'])
  })

  it('salvarFila respeita o teto', () => {
    salvarFila(Array.from({ length: 80 }, (_, i) => item(i + 1)))
    expect(lerFila()).toHaveLength(50)
  })
})
