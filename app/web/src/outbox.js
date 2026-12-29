/* Fila offline (outbox): só mensagens, sussurros e rolagens; teto 50; mesmo requestId no replay.
   Chave local `mestral:outbox:v1` (arquitetura §4/§9; docs/pwa.md). */
import { ApiError } from './api.js'

export const OUTBOX_KEY = 'mestral:outbox:v1'
export const OUTBOX_MAX = 50

function storage() {
  try { return globalThis.localStorage } catch { return null }
}

export function lerFila() {
  const s = storage()
  if (!s) return []
  try {
    const arr = JSON.parse(s.getItem(OUTBOX_KEY) || '[]')
    return Array.isArray(arr) ? arr : []
  } catch { return [] }
}

export function salvarFila(fila) {
  const s = storage()
  if (!s) return
  try { s.setItem(OUTBOX_KEY, JSON.stringify(fila.slice(-OUTBOX_MAX))) } catch { /* ignora */ }
}

export function contarFila(fila) { return (fila || lerFila()).length }

/* item: { id (requestId), campaignId, tipo:'mensagem'|'sussurro'|'rolagem', payload, autorId, autorNome, hora } */
export function enfileirar(item) {
  const fila = lerFila()
  if (fila.length >= OUTBOX_MAX) return { ok: false, cheia: true, fila }
  if (fila.some((x) => x.id === item.id)) return { ok: true, fila }
  const entrada = { ...item, criadoEm: item.criadoEm || new Date().toISOString() }
  fila.push(entrada)
  salvarFila(fila)
  return { ok: true, fila, item: entrada }
}

export function removerDaFila(id) {
  const fila = lerFila().filter((x) => x.id !== id)
  salvarFila(fila)
  return fila
}

export function limparFila() {
  const s = storage()
  try { s && s.removeItem(OUTBOX_KEY) } catch { /* ignora */ }
}

/* Drena em ordem. executar(item) deve lançar ApiError em falha.
   - erro de rede (status 0): para e mantém o item (e os seguintes);
   - 4xx (exceto 429): descarta o item e registra rejeitada;
   - 429: para e mantém.
   Devolve {enviados:[{item, resultado}], rejeitados:[{item, erro}], restantes} */
export async function drenarFila(executar) {
  const enviados = []
  const rejeitados = []
  let fila = lerFila()
  for (const item of fila.slice()) {
    try {
      const resultado = await executar(item)
      fila = removerDaFila(item.id)
      enviados.push({ item, resultado })
    } catch (err) {
      const status = err instanceof ApiError ? err.status : (err && err.status) || 0
      if (status === 0 || status === 429 || status >= 500) break
      fila = removerDaFila(item.id)
      rejeitados.push({ item, erro: err })
    }
  }
  return { enviados, rejeitados, restantes: fila.length }
}
