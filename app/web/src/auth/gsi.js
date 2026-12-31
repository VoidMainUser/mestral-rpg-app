/* GIS oficial do Google — carregado SOB DEMANDA e só nas telas de entrada
   (ADR-0016; CSP do servidor permite https://accounts.google.com/gsi/client).
   O client_id NÃO é hardcode no bundle: vem do config em runtime
   (`/config.json` em web/public, copiado para dist — ou window.__MESTRAL_CONFIG__). */

export const GIS_SRC = 'https://accounts.google.com/gsi/client'

let promessa = null

export function gisDisponivel() {
  return typeof window !== 'undefined' && !!window.google?.accounts?.id
}

export async function carregarGis({ timeoutMs = 8000 } = {}) {
  if (gisDisponivel()) return window.google.accounts.id
  if (typeof document === 'undefined') throw new Error('gis_indisponivel')
  if (!promessa) {
    promessa = new Promise((resolve, reject) => {
      let resolvido = false
      const falhar = () => {
        if (resolvido) return
        resolvido = true
        promessa = null
        reject(new Error('gis_indisponivel'))
      }
      const script = document.createElement('script')
      script.src = GIS_SRC
      script.async = true
      script.defer = true
      script.onload = () => {
        if (resolvido) return
        const id = window.google?.accounts?.id
        if (!id) { falhar(); return }
        resolvido = true
        resolve(id)
      }
      script.onerror = falhar
      setTimeout(() => { if (!gisDisponivel()) falhar() }, timeoutMs)
      document.head.appendChild(script)
    })
  }
  return promessa
}

export async function obterClientIdGoogle() {
  if (typeof window !== 'undefined') {
    const injetado = window.__MESTRAL_CONFIG__ && window.__MESTRAL_CONFIG__.googleClientId
    if (typeof injetado === 'string' && injetado.trim()) return injetado.trim()
  }
  try {
    const res = await fetch('/config.json', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    if (!res || !res.ok) return ''
    const json = await res.json()
    const id = json && typeof json.googleClientId === 'string' ? json.googleClientId.trim() : ''
    return id
  } catch {
    return ''
  }
}

/* Lê o tipo da notificação de `prompt` do GIS (`{ moment: { type } }`, ou `{ type }` em stubs). */
export function tipoNotificacaoGoogle(notificacao) {
  if (!notificacao || typeof notificacao !== 'object') return ''
  const momento = notificacao.moment && typeof notificacao.moment === 'object' ? notificacao.moment : notificacao
  return typeof momento.type === 'string' ? momento.type : ''
}

/* FIX-SUI/SA-04: nonce aleatório por tentativa (16..256 chars, o mesmo
   intervalo do schema do servidor). Vai em `initialize({ nonce })` — o GIS
   embute o valor no ID token — e precisa ser reenviado no corpo de
   POST /api/auth/google (o servidor compara `token.nonce === body.nonce` e
   rejeita com 401 google_token_invalid quando diverge ou falta). */
export function novoNonce() {
  try {
    const bytes = new Uint8Array(24)
    crypto.getRandomValues(bytes)
    let bin = ''
    for (const b of bytes) bin += String.fromCharCode(b)
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  } catch {
    return 'n-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
  }
}

/* Fluxo completo: carrega o GIS, inicializa com o client_id e abre o prompt.
   `onCredential(credential, nonce)` recebe o ID token (JWT) e o nonce desta
   tentativa para POST /api/auth/google (ou para a reautenticação da conta).
   `onCancel(tipo)` avisa dispensa/cancelamento (ex.: `cancel`) para destravar o botão.
   Cada chamada gera um nonce novo → a credencial pedida ao GIS é nova a cada
   ação sensível (login, definir senha, excluir conta). */
export async function iniciarGoogle({ onCredential, onCancel, nonce }) {
  const clientId = await obterClientIdGoogle()
  if (!clientId) throw new Error('gis_sem_client_id')
  const id = await carregarGis()
  const n = typeof nonce === 'string' && nonce.length >= 16 ? nonce : novoNonce()
  id.initialize({
    client_id: clientId,
    auto_select: false,
    cancel_on_tap_outside: true,
    ux_mode: 'popup',
    nonce: n,
    callback: (resposta) => {
      const credencial = resposta && resposta.credential
      if (typeof credencial === 'string' && credencial.length > 0) onCredential(credencial, n)
    },
  })
  id.prompt((notificacao) => {
    const tipo = tipoNotificacaoGoogle(notificacao)
    if (!tipo) return
    if (typeof onCancel === 'function') onCancel(tipo)
  })
}
