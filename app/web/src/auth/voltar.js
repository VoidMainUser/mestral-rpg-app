/* Regra única do `voltar` seguro (contrato-auth §4.3) — vive num módulo só.
   Caminho interno iniciando em '/', ≤ 512 chars, sem '//', sem esquema,
   fora de /api, /entrar, /criar-conta*, /esqueci-senha*, /redefinir-senha,
   /confirmar-email, /conta/excluida, /setup, /primeiro-acesso e '/'. */

const PROIBIDAS = [
  '/entrar', '/criar-conta', '/esqueci-senha', '/redefinir-senha',
  '/confirmar-email', '/conta/excluida', '/setup', '/primeiro-acesso',
]

export function voltarSeguro(valor) {
  if (typeof valor !== 'string') return null
  if (valor.length === 0 || valor.length > 512) return null
  if (!valor.startsWith('/') || valor.startsWith('//') || valor.startsWith('/\\')) return null
  if (/[\u0000-\u001f\u007f\s]/.test(valor)) return null
  const caminho = valor.split('#')[0].split('?')[0] || '/'
  if (caminho === '/') return null
  if (caminho === '/api' || caminho.startsWith('/api/')) return null
  for (const p of PROIBIDAS) {
    if (caminho === p || caminho.startsWith(p + '/')) return null
  }
  return valor
}

export function destinoPosLogin(voltar) {
  return voltarSeguro(voltar) || '/campanhas'
}

/* `perdidos` (fila offline perdida no 401): inteiro 1–99 → texto; senão null. */
export function textoPerdidos(raw) {
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1 || n > 99) return null
  if (n === 1) return 'Você tinha 1 item ainda não enviado — ele não foi entregue.'
  return 'Você tinha ' + n + ' itens ainda não enviados — eles não foram entregues.'
}

/* `/entrar` aplica `voltar` para convite/rota; rótulo do link de volta. */
export function rotuloVoltar(voltar) {
  const v = voltarSeguro(voltar)
  if (!v) return null
  return v.includes('/convite') ? 'Voltar ao convite' : 'Voltar para onde estava'
}
