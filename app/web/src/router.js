/* Router próprio (History API) — rotas do protótipo aprovado (ux\07-prototipo) + auth v2
   (ux\13…ux\21: landing, criar conta, esqueci, confirmar e-mail, sua conta, setup aposentado).
   Sem biblioteca de roteamento (ADR-0010). */

import { voltarSeguro } from './auth/voltar.js'

export const ROTAS = [
  '/', '/entrar', '/criar-conta', '/criar-conta/enviado', '/esqueci-senha', '/esqueci-senha/enviado',
  '/confirmar-email', '/redefinir-senha', '/trocar-senha',
  '/conta', '/conta/definir-senha', '/conta/excluir', '/conta/excluida',
  '/convite/:token', '/convite/:token/aceitar',
  '/setup', '/primeiro-acesso',
  '/licenca', '/privacidade', '/termos', '/documentos',
  '/campanhas', '/campanhas/importar',
  '/c/:id/mesa', '/c/:id/ficha', '/c/:id/ficha/novo', '/c/:id/ficha/:fid',
  '/c/:id/ficha/:fid/editar', '/c/:id/combate', '/c/:id/combate/iniciar',
  '/c/:id/caderno', '/c/:id/caderno/notas/nova', '/c/:id/caderno/notas/:nid/editar',
  '/c/:id/caderno/notas/:nid', '/c/:id/caderno/sessoes', '/c/:id/caderno/sessoes/nova',
  '/c/:id/caderno/sessoes/:sid/editar', '/c/:id/caderno/sessoes/:sid',
  '/c/:id/biblioteca', '/c/:id/biblioteca/catalogo/:tipo/:slug',
  '/c/:id/biblioteca/npcs-da-mesa', '/c/:id/biblioteca/npcs-da-mesa/:nid',
  '/c/:id/biblioteca/minha', '/c/:id/biblioteca/minha/novo',
  '/c/:id/biblioteca/minha/:nid/editar', '/c/:id/biblioteca/minha/:nid',
  '/c/:id/campanha', '/c/:id/campanha/convites', '/c/:id/campanha/ajustes',
  '/c/:id/ajuda',
]

const ABAS = ['mesa', 'ficha', 'combate', 'caderno', 'biblioteca', 'campanha', 'ajuda']

/* Rotas de entrada que só fazem sentido deslogadas (com sessão → /campanhas ou voltar). */
const SO_ANONIMO = ['entrar', 'criar-conta', 'criar-conta-enviado', 'esqueci-senha', 'esqueci-senha-enviado', 'redefinir-senha', 'confirmar-email']

/* Rotas públicas (alcance sem sessão). */
const PUBLICAS = [
  'raiz', 'entrar', 'criar-conta', 'criar-conta-enviado', 'esqueci-senha', 'esqueci-senha-enviado',
  'confirmar-email', 'redefinir-senha', 'convite', 'convite-aceitar', 'licenca', 'privacidade',
  'termos', 'documentos', 'conta-excluida', 'nao-encontrada',
]

function decodificar(s) {
  try { return decodeURIComponent(s) } catch { return s }
}

/* Devolve a rota normalizada: { nome, path, query, cid, aba, sub, sub2, sub3, params } */
export function casarRota(pathname, search = '') {
  const query = {}
  const qs = String(search || '').replace(/^\?/, '')
  if (qs) {
    for (const kv of qs.split('&')) {
      const i = kv.indexOf('=')
      const k = decodificar(i >= 0 ? kv.slice(0, i) : kv)
      if (k) query[k] = decodificar(i >= 0 ? kv.slice(i + 1) : '')
    }
  }
  const limpo = String(pathname || '/').split('?')[0].split('#')[0]
  const seg = limpo.split('/').filter(Boolean).map(decodificar)
  const r = { nome: 'nao-encontrada', path: '/' + seg.join('/'), query, seg, cid: null, aba: null, sub: '', sub2: '', sub3: '', params: {} }
  if (!seg.length) { r.nome = 'raiz'; r.path = '/'; return r }
  if (seg[0] === 'c') {
    if (seg.length < 3 || !ABAS.includes(seg[2])) return r
    r.cid = seg[1]
    r.aba = seg[2]
    r.sub = seg[3] || ''
    r.sub2 = seg[4] || ''
    r.sub3 = seg[5] || ''
    r.params = { id: seg[1] }
    r.nome = 'campanha-shell'
    return r
  }
  const t = seg[0]
  if (seg.length === 1) {
    if (t === 'entrar') { r.nome = 'entrar'; return r }
    if (t === 'redefinir-senha') { r.nome = 'redefinir-senha'; return r }
    if (t === 'trocar-senha') { r.nome = 'trocar-senha'; return r }
    if (t === 'confirmar-email') { r.nome = 'confirmar-email'; return r }
    if (t === 'conta') { r.nome = 'conta'; return r }
    if (t === 'setup') { r.nome = 'setup'; return r }
    if (t === 'primeiro-acesso') { r.nome = 'primeiro-acesso'; return r }
    if (t === 'licenca') { r.nome = 'licenca'; return r }
    if (t === 'privacidade') { r.nome = 'privacidade'; return r }
    if (t === 'termos') { r.nome = 'termos'; return r }
    if (t === 'documentos') { r.nome = 'documentos'; return r }
    if (t === 'campanhas') { r.nome = 'campanhas'; return r }
  }
  if (seg.length === 2) {
    if (t === 'criar-conta' && seg[1] === 'enviado') { r.nome = 'criar-conta-enviado'; return r }
    if (t === 'esqueci-senha' && seg[1] === 'enviado') { r.nome = 'esqueci-senha-enviado'; return r }
    if (t === 'conta' && seg[1] === 'definir-senha') { r.nome = 'conta-definir-senha'; return r }
    if (t === 'conta' && seg[1] === 'excluir') { r.nome = 'conta-excluir'; return r }
    if (t === 'conta' && seg[1] === 'excluida') { r.nome = 'conta-excluida'; return r }
    if (t === 'campanhas' && seg[1] === 'importar') { r.nome = 'importar'; return r }
  }
  if (t === 'criar-conta' && seg.length === 1) { r.nome = 'criar-conta'; return r }
  if (t === 'esqueci-senha' && seg.length === 1) { r.nome = 'esqueci-senha'; return r }
  if (t === 'convite' && seg.length >= 2 && seg.length <= 3 && (seg.length === 2 || seg[2] === 'aceitar')) {
    r.nome = seg[2] === 'aceitar' ? 'convite-aceitar' : 'convite'
    r.params = { token: seg[1] }
    return r
  }
  return r
}

/* Navegação SPA. */
export function navegar(to, { substituir = false } = {}) {
  const url = String(to || '/')
  if (substituir) window.history.replaceState(null, '', url)
  else window.history.pushState(null, '', url)
  window.dispatchEvent(new CustomEvent('mestral:navegar', { detail: { url } }))
}

export function rotaAtualPath() {
  return window.location.pathname + window.location.search
}

/* `/` logado: exatamente 1 campanha ativa → Mesa dela; 0 ou ≥2 → /campanhas (contrato-auth §3.26). */
export function destinoRaizLogado(campanhas) {
  const ativas = (campanhas || []).filter((c) => c && c.status !== 'archived')
  if (ativas.length === 1) return '/c/' + ativas[0].id + '/mesa'
  return '/campanhas'
}

/* Redirects de acesso (puro — testável). ctx: {setupRequired, user, campanhas}
   campanhas: [{id, role, status}] (role = 'gm' | 'player'; status('archived')).
   Devolve {para, aviso} ou null. */
export function checarAcesso(r, ctx) {
  const { setupRequired, user, campanhas = [] } = ctx || {}
  const caminho = r.path + (Object.keys(r.query || {}).length ? '?' + new URLSearchParams(r.query).toString() : '')

  /* Setup aposentado (H1 §5): /setup e /primeiro-acesso só redirecionam. */
  if (r.nome === 'setup' || r.nome === 'primeiro-acesso') {
    return { para: setupRequired ? '/criar-conta' : '/entrar' }
  }

  if (r.nome === 'raiz') {
    if (!user) return null
    return { para: destinoRaizLogado(campanhas) }
  }

  /* Rotas só-anônimas: com sessão vão embora (exceto `/entrar?voltar=` válido). */
  if (SO_ANONIMO.includes(r.nome)) {
    if (!user) return null
    if (r.nome === 'entrar') {
      const v = voltarSeguro(r.query.voltar)
      if (v) return { para: v }
    }
    /* FIX-SUI/SA3-01: o aceite de convite por e-mail já abre sessão numa conta
       PENDENTE — o link de confirmação precisa abrir mesmo com a sessão ativa
       (antes caía em /campanhas e o token nunca era consumido). */
    if (r.nome === 'confirmar-email' && typeof r.query?.token === 'string' && r.query.token.length > 0) return null
    return { para: '/campanhas' }
  }

  if (PUBLICAS.includes(r.nome)) return null

  if (!user) {
    /* U7-A3: sessão expirada detectada no boot (havia sessão guardada e o /me deu 401)
       leva o mesmo caminho do 401 — motivo=sessao + voltar sanitizado. Visitante sem
       sessão nenhuma segue sem motivo (contrato §4.5). */
    const seguro = voltarSeguro(caminho) || '/campanhas'
    const motivo = ctx.sessaoExpirada ? 'motivo=sessao&' : ''
    return { para: '/entrar?' + motivo + 'voltar=' + encodeURIComponent(seguro) }
  }
  if (r.nome === 'campanhas' || r.nome === 'importar') return null
  if (r.nome === 'conta' || r.nome === 'conta-definir-senha' || r.nome === 'conta-excluir' || r.nome === 'trocar-senha') return null
  if (r.nome === 'campanha-shell') {
    const c = campanhas.find((x) => x.id === r.cid)
    if (!c) return { para: '/campanhas', aviso: { titulo: 'Campanha não encontrada.', texto: 'Ela pode ter sido excluída, ou você não é membro.', tipo: 'erro' } }
    const gm = c.role === 'gm'
    /* Membros (`/c/:id/campanha`) agora é de qualquer membro (CM-04: jogador vê Membros e Sair da campanha). */
    const rotaGm = (r.aba === 'campanha' && !!r.sub)
      || (r.aba === 'biblioteca' && r.sub === 'minha')
      || (r.aba === 'caderno' && r.sub === 'notas' && r.sub2 === 'nova')
      || (r.aba === 'caderno' && r.sub === 'sessoes' && r.sub2 === 'nova')
      || (r.aba === 'caderno' && r.sub === 'sessoes' && r.sub3 === 'editar')
      || (r.aba === 'combate' && r.sub === 'iniciar')
    if (!gm && rotaGm) return { para: '/c/' + r.cid + '/mesa', aviso: { titulo: 'Só o mestre da mesa faz isso.', texto: 'Peça ao mestre da sua mesa.', tipo: 'aviso' } }
    return null
  }
  return null
}

/* Filtra o que o papel pode ver no feed (mesma regra do servidor; o servidor é a autoridade). */
export function eventosVisiveis(events, { user, role }) {
  return (events || []).filter((ev) => {
    if (ev.visibility === 'gm') return role === 'gm'
    if (ev.type === 'whisper') {
      if (role === 'gm' && ev.actor?.id === user?.id) return true
      const de = ev.actor?.id
      const para = ev.payload?.recipientUserId
      return de === user?.id || para === user?.id
    }
    return true
  })
}
