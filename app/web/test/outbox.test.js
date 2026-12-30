import { describe, it, expect, beforeEach } from 'vitest'
import { OUTBOX_MAX, outboxKey, lerFila, salvarFila, enfileirar, removerDaFila, limparFila, limparFilaLegada, drenarFila } from '../src/outbox.js'
import { ApiError } from '../src/api.js'

const U1 = 'u1'
const U2 = 'u2'

function item(n, extra = {}) {
  return { id: 'req-' + n, campaignId: 'c1', tipo: 'mensagem', payload: { body: 'msg ' + n }, autorId: U1, autorNome: 'Rafa', hora: '21:0' + (n % 10), ...extra }
}

describe('outbox (fila offline) — por conta, teto 50, mesmo requestId no replay', () => {
  beforeEach(() => { localStorage.clear(); limparFilaLegada() })

  it('enfileira mensagens, sussurros e rolagens em ordem na chave da conta', () => {
    expect(enfileirar(item(1)).ok).toBe(true)
    expect(enfileirar(item(2, { tipo: 'rolagem', payload: { expression: '1d20', dc: 15, visibility: 'public' } })).ok).toBe(true)
    expect(enfileirar(item(3, { tipo: 'sussurro', payload: { body: 'psiu', recipientUserId: 'u-gm' } })).ok).toBe(true)
    const fila = lerFila(U1)
    expect(fila.map((x) => x.id)).toEqual(['req-1', 'req-2', 'req-3'])
    expect(JSON.parse(localStorage.getItem(outboxKey(U1)))).toHaveLength(3)
  })

  it('S-02/B6: fila é escopada por usuário — a de A não aparece para B nem é drenada com o cookie de B', async () => {
    enfileirar(item(1, { autorId: U1, payload: { body: 'segredo de A' } }))
    expect(lerFila(U1)).toHaveLength(1)
    expect(lerFila(U2)).toEqual([])
    expect(outboxKey(U1)).not.toBe(outboxKey(U2))
    const enviadosB = []
    const r = await drenarFila(async (it) => { enviadosB.push(it.id); return { ok: true } }, U2)
    expect(enviadosB).toEqual([])
    expect(r.enviados).toHaveLength(0)
    expect(lerFila(U1)).toHaveLength(1) // item de A intacto, esperando A voltar
    const enviadosA = []
    const rA = await drenarFila(async (it) => { enviadosA.push(it.id); return { ok: true } }, U1)
    expect(enviadosA).toEqual(['req-1'])
    expect(rA.enviados).toHaveLength(1)
    expect(lerFila(U1)).toHaveLength(0)
  })

  it('S-02/B6: item com autorId diferente na chave do usuário é descartado e nunca é enviado', async () => {
    localStorage.setItem(outboxKey(U1), JSON.stringify([item(1, { autorId: U2 }), item(2, { autorId: U1 })]))
    expect(lerFila(U1).map((x) => x.id)).toEqual(['req-2'])
    localStorage.setItem(outboxKey(U1), JSON.stringify([item(1, { autorId: U2 }), item(2, { autorId: U1 })]))
    const enviados = []
    const r = await drenarFila(async (it) => { enviados.push(it.id); return { ok: true } }, U1)
    expect(enviados).toEqual(['req-2'])
    expect(r.enviados.map((x) => x.item.id)).toEqual(['req-2'])
    expect(lerFila(U1)).toHaveLength(0)
  })

  it('enfileirar sem autorId é recusado (não cria fila global)', () => {
    const r = enfileirar({ id: 'x', campaignId: 'c1', tipo: 'mensagem', payload: { body: 'oi' } })
    expect(r.ok).toBe(false)
    expect(localStorage.getItem('mestral:outbox:v1')).toBeNull()
  })

  it('não duplica o mesmo requestId', () => {
    enfileirar(item(1)); enfileirar(item(1))
    expect(lerFila(U1)).toHaveLength(1)
  })

  it('recusa o 51º item (teto 50)', () => {
    for (let i = 1; i <= OUTBOX_MAX; i++) expect(enfileirar(item(i)).ok).toBe(true)
    const r = enfileirar(item(51))
    expect(r.ok).toBe(false)
    expect(r.cheia).toBe(true)
    expect(lerFila(U1)).toHaveLength(50)
  })

  it('remove por id', () => {
    enfileirar(item(1)); enfileirar(item(2))
    const resto = removerDaFila('req-1', U1)
    expect(resto.map((x) => x.id)).toEqual(['req-2'])
  })

  it('limparFila(userId) apaga só a fila daquela conta; limparFila() apaga todas', () => {
    enfileirar(item(1, { autorId: U1 }))
    enfileirar(item(2, { autorId: U2 }))
    limparFila(U1)
    expect(lerFila(U1)).toHaveLength(0)
    expect(lerFila(U2)).toHaveLength(1)
    limparFila()
    expect(lerFila(U2)).toHaveLength(0)
  })

  it('limparFilaLegada apaga a chave global antiga sem tocar nas por conta', () => {
    localStorage.setItem('mestral:outbox:v1', JSON.stringify([item(1)]))
    enfileirar(item(2, { autorId: U1 }))
    limparFilaLegada()
    expect(localStorage.getItem('mestral:outbox:v1')).toBeNull()
    expect(lerFila(U1)).toHaveLength(1)
  })

  it('drena em ordem reutilizando o mesmo requestId', async () => {
    enfileirar(item(1)); enfileirar(item(2))
    const vistos = []
    const r = await drenarFila(async (it) => { vistos.push(it.id); return { event: { id: 10 + vistos.length } } }, U1)
    expect(vistos).toEqual(['req-1', 'req-2'])
    expect(r.enviados).toHaveLength(2)
    expect(r.restantes).toBe(0)
    expect(lerFila(U1)).toHaveLength(0)
  })

  it('erro de rede para e mantém o item e os seguintes', async () => {
    enfileirar(item(1)); enfileirar(item(2)); enfileirar(item(3))
    let chamadas = 0
    const r = await drenarFila(async () => {
      chamadas++
      if (chamadas === 2) throw new ApiError(0, 'offline', 'sem conexão')
      return { ok: true }
    }, U1)
    expect(r.enviados).toHaveLength(1)
    expect(r.restantes).toBe(2)
    expect(lerFila(U1).map((x) => x.id)).toEqual(['req-2', 'req-3'])
  })

  it('4xx descarta o item e registra rejeitada; 429 mantém', async () => {
    enfileirar(item(1, { tipo: 'rolagem', payload: { expression: '1d21' } }))
    enfileirar(item(2))
    const r = await drenarFila(async (it) => {
      if (it.id === 'req-1') throw new ApiError(400, 'invalid_notation', 'expr inválida')
      throw new ApiError(429, 'too_many_requests', 'devagar')
    }, U1)
    expect(r.rejeitados).toHaveLength(1)
    expect(r.rejeitados[0].erro.code).toBe('invalid_notation')
    expect(r.restantes).toBe(1)
    expect(lerFila(U1).map((x) => x.id)).toEqual(['req-2'])
  })

  it('salvarFila respeita o teto e só grava itens do dono', () => {
    salvarFila([...Array.from({ length: 80 }, (_, i) => item(i + 1)), item(99, { autorId: U2 })], U1)
    const fila = lerFila(U1)
    expect(fila).toHaveLength(50)
    expect(fila.every((x) => x.autorId === U1)).toBe(true)
  })
})
