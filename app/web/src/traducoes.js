/* FIX-PT-B / REV15-04 — preferência local «exibir traduções» (proposta §4/§10,
   item 3): padrão LIGADO, guardada NESTE aparelho como o tema (theme.js).
   Quem lê se inscreve aqui e quem troca chama definirTraducoes — lista do
   catálogo e ficha atualizam juntas, com o mesmo valor em localStorage. */

export const TRADUCOES_KEY = 'mestral.traducoes'

/* Padrão ligado: ausente, ilegível ou 'on' → mostra «EN (PT)» como hoje;
   só 'off' desliga. */
export function lerTraducoes() {
  try { return localStorage.getItem(TRADUCOES_KEY) !== 'off' } catch { return true }
}

const assinantes = new Set()

export function assinarTraducoes(fn) {
  assinantes.add(fn)
  try { fn(lerTraducoes()) } catch { /* assinante com falha não derruba os demais */ }
  return () => { assinantes.delete(fn) }
}

function notificar(valor) {
  for (const fn of assinantes) {
    try { fn(valor) } catch { /* ignora */ }
  }
}

export function definirTraducoes(v) {
  const valor = v !== false
  try { localStorage.setItem(TRADUCOES_KEY, valor ? 'on' : 'off') } catch { /* ignora */ }
  notificar(valor)
  return valor
}

/* Outra aba do mesmo aparelho trocou a preferência → acompanha sem recarregar. */
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (e) => {
    if (!e || e.key === TRADUCOES_KEY) notificar(lerTraducoes())
  })
}
