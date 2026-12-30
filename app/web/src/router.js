/* Router próprio (History API) — 36 rotas + 404 do protótipo aprovado (ux\07-prototipo).
   Sem biblioteca de roteamento (ADR-0010). */

export const ROTAS = [
  '/', '/primeiro-acesso', '/entrar', '/redefinir-senha', '/convite/:token',
  '/convite/:token/aceitar', '/licenca', '/privacidade', '/termos', '/documentos',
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
  if (t === 'primeiro-acesso' && seg.length === 1) { r.nome = 'primeiro-acesso'; return r }
  if (t === 'entrar' && seg.length === 1) { r.nome = 'entrar'; return r }
  if (t === 'redefinir-senha' && seg.length === 1) { r.nome = 'redefinir-senha'; return r }
  if (t === 'licenca' && seg.length === 1) { r.nome = 'licenca'; return r }
  if (t === 'privacidade' && seg.length === 1) { r.nome = 'privacidade'; return r }
  if (t === 'termos' && seg.length === 1) { r.nome = 'termos'; return r }
  if (t === 'documentos' && seg.length === 1) { r.nome = 'documentos'; return r }
  if (t === 'convite' && seg.length >= 2 && seg.length <= 3 && (seg.length === 2 || seg[2] === 'aceitar')) {
    r.nome = seg[2] === 'aceitar' ? 'convite-aceitar' : 'convite'
    r.params = { token: seg[1] }
    return r
  }
  if (t === 'campanhas' && seg.length === 1) { r.nome = 'campanhas'; return r }
  if (t === 'campanhas' && seg.length === 2 && seg[1] === 'importar') { r.nome = 'importar'; return r }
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

/* Redirects de acesso (puro — testável). ctx: {setupRequired, user, campanhas}
   campanhas: [{id, role}] (role = 'gm' | 'player'). Devolve {para, aviso} ou null. */
export function checarAcesso(r, ctx) {
  const { setupRequired, user, campanhas = [] } = ctx || {}
  const caminho = r.path + (Object.keys(r.query || {}).length ? '?' + new URLSearchParams(r.query).toString() : '')
  if (r.nome === 'raiz') {
    if (setupRequired) return { para: '/primeiro-acesso' }
    if (!user) return { para: '/entrar' }
    return { para: '/campanhas' }
  }
  if (r.nome === 'primeiro-acesso') {
    if (!setupRequired) return { para: '/entrar?motivo=configurada', aviso: { titulo: 'A mesa já está configurada.', texto: 'Entre com a sua conta.', tipo: 'info' } }
    return null
  }
  const publicas = ['entrar', 'redefinir-senha', 'convite', 'convite-aceitar', 'licenca', 'privacidade', 'termos', 'documentos', 'nao-encontrada']
  if (publicas.includes(r.nome)) return null
  if (!user) return { para: '/entrar?voltar=' + encodeURIComponent(caminho || '/') }
  if (r.nome === 'campanhas' || r.nome === 'importar') return null
  if (r.nome === 'campanha-shell') {
    const c = campanhas.find((x) => x.id === r.cid)
    if (!c) return { para: '/campanhas', aviso: { titulo: 'Campanha não encontrada.', texto: 'Ela pode ter sido excluída, ou você não é membro.', tipo: 'erro' } }
    const gm = c.role === 'gm'
    const rotaGm = r.aba === 'campanha'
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
