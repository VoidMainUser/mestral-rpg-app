/* Cliente HTTP do app: cookie de sessão (same-origin), JSON, erros do contrato,
   x-request-id por gesto, cache local de leitura (último estado guardado no aparelho). */

export class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message || code || 'Erro')
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.issues = extra.issues || null
    this.retryAfter = extra.retryAfter || null
    this.data = extra.data || null
  }
  get offline() { return this.status === 0 }
}

export function novoRequestId(prefixo = '') {
  let id
  try { id = crypto.randomUUID() } catch { id = 'r-' + Math.random().toString(36).slice(2) + Date.now().toString(36) }
  const limpo = String(id).replace(/[^A-Za-z0-9._-]/g, '-')
  return (prefixo ? prefixo + '-' : '') + limpo.slice(0, 64 - (prefixo ? prefixo.length + 1 : 0))
}

const MENSAGENS = {
  invalid_input: 'Confira os campos e tente de novo.',
  invalid_notation: 'Não entendi essa expressão de dado.',
  unauthorized: 'Sua sessão expirou. Entre de novo.',
  forbidden: 'Você não tem permissão para isso.',
  campaign_not_found: 'Campanha não encontrada.',
  not_found: 'Não encontrado.',
  invite_invalid: 'Este convite não vale mais.',
  character_not_found: 'Ficha não encontrada.',
  combat_not_found: 'Nenhum combate ativo.',
  condition_not_found: 'Condição não encontrada.',
  setup_closed: 'A mesa já está configurada — entre com sua conta.',
  email_taken: 'Este e-mail já tem conta no Mestral.',
  combat_active: 'Já existe um combate ativo.',
  no_characters: 'A mesa ainda não tem fichas.',
  no_combatants: 'O combate não tem combatentes.',
  no_linked_combatants: 'Nenhum combatente com ficha vinculada.',
  conflict: 'Alguém salvou antes de você. Recarregue e tente de novo.',
  not_dying: 'A ficha não está caída (PV 0).',
  payload_too_large: 'Arquivo ou conteúdo grande demais.',
  export_too_large: 'A campanha é grande demais para exportar.',
  too_many_requests: 'Muitas tentativas. Espere um pouco e tente de novo.',
  internal_error: 'Erro inesperado no servidor. Tente de novo.',
  catalog_unavailable: 'Não consegui carregar o catálogo agora.',
  invalid_credentials: 'E-mail ou senha não conferem. Confira e tente de novo.',
  tempo_esgotado: 'O servidor demorou para responder. Tente de novo em instantes.',
  offline: 'Sem conexão com o servidor.',
  email_not_verified: 'Falta confirmar seu e-mail.',
  link_invalid: 'Este link não vale mais. Peça um novo link.',
  reauth_required: 'Confirme que é você para continuar.',
  invite_email_mismatch: 'Este convite foi enviado para outro e-mail.',
  google_token_invalid: 'Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.',
  google_email_unverified: 'Sua conta do Google não tem e-mail verificado. Verifique no Google e tente de novo, ou entre com e-mail e senha.',
  google_unavailable: 'O acesso pelo Google está indisponível agora. Entre com e-mail e senha.',
  mail_unavailable: 'Não consigo enviar e-mail agora. Tente mais tarde.',
  email_mismatch: 'O e-mail não confere com esta conta.',
  password_set: 'Esta conta já tem senha.',
  password_not_set: 'Sua conta entra pelo Google e ainda não tem senha.',
  gm_must_transfer: 'Só é possível sair transferindo o papel de mestre.',
  invite_not_pending: 'Este convite já não está pendente. A lista foi atualizada.',
  invite_limit: 'Esta mesa já tem convites pendentes demais. Use ou revogue algum antes de convidar de novo.',
  transfer_required: 'Escolha quem passa a ser mestre em cada mesa.',
  transfer_invalid: 'A pessoa escolhida não é mais jogador desta mesa. Confira de novo.',
  membership_changed: 'A mesa mudou desde que você abriu esta página. Nada foi apagado.',
  invite_invalid: 'Este convite não vale mais.',
}

export function mensagemErro(err) {
  if (!err) return 'Algo deu errado.'
  if (err.code === 'invalid_notation') return 'Não entendi essa expressão. Use d4, d6, d8, d10, d12, d20 ou d100 (ex.: 2d6+3).'
  return MENSAGENS[err.code] || err.message || 'Algo deu errado.'
}

/* --------- cache local de leitura (último estado guardado no aparelho) --------- */
function chaveCache(userId) { return 'mestral.cache.v1.' + (userId || 'anon') }
function lerMapa(userId) {
  try { return JSON.parse(localStorage.getItem(chaveCache(userId)) || '{}') || {} } catch { return {} }
}
function gravarMapa(userId, mapa) {
  try { localStorage.setItem(chaveCache(userId), JSON.stringify(mapa)) } catch { /* cota cheia: ignora */ }
}
export function guardarCache(userId, path, data) {
  if (!userId) return
  const mapa = lerMapa(userId)
  mapa[path] = { data, em: new Date().toISOString() }
  gravarMapa(userId, mapa)
}
export function lerCache(userId, path) {
  const item = lerMapa(userId)[path]
  return item ? { data: item.data, em: item.em } : null
}
export function limparCacheLocal(userId) {
  try {
    if (userId) localStorage.removeItem(chaveCache(userId))
    else for (const k of Object.keys(localStorage)) if (k.startsWith('mestral.cache.v1.')) localStorage.removeItem(k)
  } catch { /* ignora */ }
}

/* Snapshot de sessão (BETA-J5-02): último usuário/campanhas vistos neste aparelho para o
   boot offline reabrir a mesa sem rede. Não guarda senha nem token — só o mesmo retrato
   que o cache de leitura já mantém; é apagado no logout e no 401 como o resto. */
const CHAVE_SESSAO = 'mestral.sessao.v1'
export function guardarSessaoLocal(s) {
  if (!s) return
  try { localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ setupRequired: !!s.setupRequired, user: s.user || null, campanhas: s.campanhas || [], em: new Date().toISOString() })) } catch { /* ignora */ }
}
export function lerSessaoLocal() {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || 'null')
    return v && typeof v === 'object' ? v : null
  } catch { return null }
}
export function limparSessaoLocal() {
  try { localStorage.removeItem(CHAVE_SESSAO) } catch { /* ignora */ }
}

/* --------- fetch JSON --------- */
export async function api(path, { method = 'GET', body, headers = {}, signal, requestId, noAuthRedirect = false } = {}) {
  const h = { Accept: 'application/json', ...headers }
  const init = { method, credentials: 'same-origin', headers: h, signal }
  if (body !== undefined) {
    if (body instanceof FormData) init.body = body
    else { h['Content-Type'] = 'application/json'; init.body = JSON.stringify(body) }
  }
  if (requestId) h['x-request-id'] = requestId
  let res
  try {
    res = await fetch(path, init)
  } catch (e) {
    if (e && e.name === 'AbortError') throw e
    throw new ApiError(0, 'offline', MENSAGENS.offline)
  }
  let data = null
  const tipo = res.headers.get('content-type') || ''
  if (res.status !== 204 && res.status !== 304) {
    try { data = tipo.includes('json') ? await res.json() : await res.text() } catch { data = null }
  }
  if (res.status === 304) return { data: null, status: 304, headers: res.headers }
  if (!res.ok) {
    const code = (data && typeof data === 'object' && data.error) || 'http_' + res.status
    const err = new ApiError(res.status, code, (data && data.message) || MENSAGENS[code], {
      issues: data && Array.isArray(data.issues) ? data.issues : null,
      retryAfter: Number(res.headers.get('retry-after')) || null,
      data,
    })
    if (res.status === 401 && !noAuthRedirect) {
      try { window.dispatchEvent(new CustomEvent('mestral:nao-autorizado')) } catch { /* ssr */ }
    }
    throw err
  }
  return { data, status: res.status, headers: res.headers }
}

export const get = (path, opts) => api(path, { ...opts, method: 'GET' }).then((r) => r.data)
export const post = (path, body, opts) => api(path, { ...opts, method: 'POST', body }).then((r) => r.data)
export const put = (path, body, opts) => api(path, { ...opts, method: 'PUT', body }).then((r) => r.data)
export const patch = (path, body, opts) => api(path, { ...opts, method: 'PATCH', body }).then((r) => r.data)
export const del = (path, opts) => api(path, { ...opts, method: 'DELETE' }).then((r) => r.data)

/* Detecta erro de rede em qualquer camada. */
export function ehOffline(err) {
  return (err && err.offline) || (typeof navigator !== 'undefined' && navigator.onLine === false)
}
