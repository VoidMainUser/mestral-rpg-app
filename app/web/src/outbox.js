/* Fila offline (outbox): só mensagens, sussurros e rolagens; teto 50; mesmo requestId no replay.
   Escopada por conta (S-02/B6): chave `mestral:outbox:v1.<userId>` e todo item carrega `autorId`.
   Item de outra conta nunca é lido, enfileirado nem drenado com o cookie de quem está conectado. */
import { ApiError } from './api.js'

export const OUTBOX_PREFIX = 'mestral:outbox:v1'
export const OUTBOX_MAX = 50

export function outboxKey(userId) {
  return userId ? OUTBOX_PREFIX + '.' + userId : null
}

function storage() {
  try { return globalThis.localStorage } catch { return null }
}

/* Fila da conta: devolve só itens com autorId === userId (e limpa resíduo de outra conta). */
export function lerFila(userId) {
  const s = storage()
  const chave = outboxKey(userId)
  if (!s || !chave) return []
  try {
    const arr = JSON.parse(s.getItem(chave) || '[]')
    if (!Array.isArray(arr)) return []
    const meus = arr.filter((x) => x && x.autorId === userId)
    if (meus.length !== arr.length) s.setItem(chave, JSON.stringify(meus.slice(-OUTBOX_MAX)))
    return meus
  } catch { return [] }
}

export function salvarFila(fila, userId) {
  const s = storage()
  const chave = outboxKey(userId)
  if (!s || !chave) return
  try {
    const meus = (Array.isArray(fila) ? fila : []).filter((x) => x && x.autorId === userId)
    s.setItem(chave, JSON.stringify(meus.slice(-OUTBOX_MAX)))
  } catch { /* ignora */ }
}

export function contarFila(fila) { return (fila || []).length }

/* item: { id (requestId), campaignId, tipo:'mensagem'|'sussurro'|'rolagem', payload, autorId, autorNome, hora } */
export function enfileirar(item) {
  const userId = item && item.autorId
  if (!userId) return { ok: false, semAutor: true, fila: [] }
  const fila = lerFila(userId)
  if (fila.length >= OUTBOX_MAX) return { ok: false, cheia: true, fila }
  if (fila.some((x) => x.id === item.id)) return { ok: true, fila }
  const entrada = { ...item, criadoEm: item.criadoEm || new Date().toISOString() }
  fila.push(entrada)
  salvarFila(fila, userId)
  return { ok: true, fila, item: entrada }
}

export function removerDaFila(id, userId) {
  const fila = lerFila(userId).filter((x) => x.id !== id)
  salvarFila(fila, userId)
  return fila
}

export function limparFila(userId) {
  const s = storage()
  if (!s) return
  try {
    if (userId) { s.removeItem(outboxKey(userId)); return }
    const chaves = []
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i)
      if (k && (k === OUTBOX_PREFIX || k.startsWith(OUTBOX_PREFIX + '.'))) chaves.push(k)
    }
    for (const k of chaves) s.removeItem(k)
  } catch { /* ignora */ }
}

/* Fila legada global (sem dono) não pode ser atribuída a uma conta — descarta. */
export function limparFilaLegada() {
  const s = storage()
  try { s && s.removeItem(OUTBOX_PREFIX) } catch { /* ignora */ }
}

/* Drena em ordem a fila de `userId`. Item de outro autorId é descartado sem enviar.
   executar(item) deve lançar ApiError em falha.
   - erro de rede (status 0): para e mantém o item (e os seguintes);
   - 4xx (exceto 429): descarta o item e registra rejeitada;
   - 429: para e mantém.
   Devolve {enviados:[{item, resultado}], rejeitados:[{item, erro}], descartados, restantes} */
export async function drenarFila(executar, userId) {
  const enviados = []
  const rejeitados = []
  const descartados = []
  if (!userId) return { enviados, rejeitados, descartados, restantes: 0 }
  let fila = lerFila(userId)
  for (const item of fila.slice()) {
    if (!item || item.autorId !== userId) {
      fila = removerDaFila(item.id, userId)
      descartados.push(item)
      continue
    }
    try {
      const resultado = await executar(item)
      fila = removerDaFila(item.id, userId)
      enviados.push({ item, resultado })
    } catch (err) {
      const status = err instanceof ApiError ? err.status : (err && err.status) || 0
      if (status === 0 || status === 429 || status >= 500) break
      fila = removerDaFila(item.id, userId)
      rejeitados.push({ item, erro: err })
    }
  }
  return { enviados, rejeitados, descartados, restantes: fila.length }
}
