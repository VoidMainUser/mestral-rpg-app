/* Web Push no cliente (PU5) — permissão contextual, assinatura, preferências,
   re-sincronização silenciosa do boot e limpeza local. Aqui não há UI:
   o bloco de «Sua conta → Notificações» está em components/Notificacoes.jsx,
   o banner contextual (NP-02) em components/PushBanner.jsx e a faixa de
   reativação (NP-05) em components/PushFaixa.jsx.

   Regras invioláveis (ux\26-push\02 §0):
   - R1: Notification.requestPermission() SÓ em gesto (ativar() é chamado
     direto do onClick — a primeira chamada é requestPermission, na mesma tarefa).
   - R2: suporte antes de tudo (iOS só com o app instalado; iPad com UA de
     computador conta como iOS; !isSecureContext → variante E curta).
   - R3: servidor antes do prompt (configurado + vapidPublicKey do GET /status).
   - R4: estado real derivado a cada abertura de /conta (sem cache de estado).
   - R6: nada muda em erro (o controle volta ao estado anterior).
   - R7: 401 não gera alerta local — o fluxo global de sessão cuida.
   localStorage: só mestral.push.id / .ativou / .dispensado / .visto.PM-x /
   .pendenteRemocao (nunca permissão nem prefs). */

import { get, post, put, del } from './api.js'
import { emModoApp } from './pwa.js'
import { navegar } from './router.js'

export const CH_ID = 'mestral.push.id'
export const CH_ATIVOU = 'mestral.push.ativou'
export const CH_DISPENSADO = 'mestral.push.dispensado'
export const CH_PENDENTE = 'mestral.push.pendenteRemocao'
export const MOMENTOS_CH = ['PM-1', 'PM-2', 'PM-3']
export const CH_VISTO = (momento) => 'mestral.push.visto.' + momento

/* C72 — as 3 linhas de «O que você recebe» (copy de ux\26-push\03 §1). */
export const TIPOS = Object.freeze([
  { id: 'vez', rotulo: '«É sua vez» no combate', curto: 'É sua vez', desc: 'Quando o turno chegar ao seu personagem, se você não estiver com a mesa aberta.' },
  { id: 'sessao', rotulo: 'Sessão marcada pelo mestre', curto: 'Sessão marcada', desc: 'Quando o mestre marcar ou mudar uma sessão da mesa.' },
  { id: 'convites', rotulo: 'Convite aceito', curto: 'Convite aceito', desc: 'Quando alguém que você convidou entrar na mesa.' },
])

/* NP-02 — os 3 momentos (título + 1 frase + tipo salvo). */
export const MOMENTOS = Object.freeze({
  'PM-1': {
    tipo: 'convites',
    aria: 'Avisar quando aceitarem o convite',
    titulo: 'Avisar quando aceitarem o convite?',
    frase: 'Mandamos um aviso neste aparelho quando alguém que você convidou entrar na mesa. Dá para desligar depois em Sua conta.',
  },
  'PM-2': {
    tipo: 'vez',
    aria: 'Avisar quando for sua vez',
    titulo: 'Avisar quando for sua vez?',
    frase: 'Se você sair da mesa, mandamos um aviso quando o turno chegar ao seu personagem. Dá para desligar depois em Sua conta.',
  },
  'PM-3': {
    tipo: 'sessao',
    aria: 'Avisar quando marcarem sessão',
    titulo: 'Avisar quando marcarem sessão?',
    frase: 'Mandamos um aviso quando o mestre marcar ou mudar uma sessão da mesa. Dá para desligar depois em Sua conta.',
  },
})

export const TEXTOS = Object.freeze({
  estadoA: 'Avisos desligados neste aparelho.',
  estadoB: 'Avisos ativos neste aparelho.',
  estadoC: 'Os avisos já estão liberados neste navegador. Ligue para voltar a receber.',
  estadoD: 'Os avisos estão bloqueados neste navegador.',
  ativado: 'Avisos ativados neste aparelho.',
  fechouPrompt: 'Nenhuma mudança. Você pode ativar quando quiser.',
  desativado: 'Avisos desativados neste aparelho.',
  desativadoPendente: 'Avisos desativados neste aparelho. O servidor será avisado quando a conexão voltar.',
  desativadosOutros: 'Avisos desativados nos outros aparelhos.',
  desativadosTodos: 'Avisos desativados em todos os aparelhos.',
  nenhumOutro: 'Não havia outros aparelhos com avisos.',
  prefsFalhou: 'Os avisos foram ativados, mas não consegui salvar o que você quer receber. Tente de novo.',
  ativarFalhou: 'Não consegui ativar os avisos agora. Nada mudou. Tente de novo.',
  ativarOffline: 'Isto precisa de conexão. Nada mudou.',
  salvarFalhou: 'Não consegui salvar. Nada mudou. Tente de novo.',
  outrosFalhou: 'Não consegui desativar nos outros aparelhos. Nada mudou. Tente de novo.',
  religarFalhou: 'Não consegui religar os avisos deste aparelho. Tente de novo.',
  reativarFalhou: 'Não consegui reativar os avisos agora. Tente de novo.',
  reativado: 'Avisos reativados neste aparelho.',
  aindaBloqueado: 'Ainda está bloqueado. No Chrome ou Edge: clique no cadeado ao lado do endereço → Notificações → Permitir. Depois toque em «Já desbloqueei, verificar» de novo.',
  aindaNaoLiberou: 'O navegador ainda não liberou os avisos. Ligue «Receber notificações neste aparelho» e confirme quando o navegador perguntar.',
  semSuporte: 'Este navegador não recebe notificações do Mestral. Tente no Chrome, Edge, Firefox ou Safari atualizados.',
  inseguro: 'Neste navegador não dá para receber avisos do Mestral.',
  iosTitulo: 'No iPhone e iPad, é preciso instalar o app',
  iosDepois: 'Depois de instalar, abra o Mestral pelo ícone e ative aqui.',
  indisponivel: 'As notificações estão indisponíveis no momento.',
  apoio: 'Avisamos neste aparelho quando for sua vez no combate, quando o mestre marcar sessão e quando alguém aceitar o seu convite.',
  tipolegenda: 'Vale para todos os aparelhos.',
  tiposNota: 'Ative as notificações em um aparelho para escolher.',
})

export const taxaMsg = (n) => 'Muitas tentativas. Aguarde ' + (n || 60) + ' s e tente de novo.'

/* --------- armazenamento local (só as chaves de ux\26-push\01 §4.3) --------- */
function ler(chave) {
  try { return localStorage.getItem(chave) } catch { return null }
}
function gravar(chave, valor) {
  try { localStorage.setItem(chave, String(valor)) } catch { /* cota/privado: ignora */ }
}
function apagar(chave) {
  try { localStorage.removeItem(chave) } catch { /* ignora */ }
}
export const lerId = () => ler(CH_ID) || null
export const lerAtivou = () => ler(CH_ATIVOU) === '1'
export const lerDispensado = () => ler(CH_DISPENSADO) === '1'
export const lerVisto = (momento) => ler(CH_VISTO(momento)) === '1'
export const lerPendente = () => ler(CH_PENDENTE) || null
export function gravarId(id) { if (id) gravar(CH_ID, id) }
export function gravarAtivou() { gravar(CH_ATIVOU, '1') }
export function gravarDispensado() { gravar(CH_DISPENSADO, '1') }
export function marcarVisto(momento) { gravar(CH_VISTO(momento), '1') }

/* --------- suporte (R2) --------- */
export function plataformaNotificacao(nav = (typeof navigator !== 'undefined' ? navigator : null), ua) {
  const s = String(ua || (nav && nav.userAgent) || '')
  const toques = Number((nav && nav.maxTouchPoints) || 0)
  const mac = !!(nav && nav.platform === 'MacIntel')
  if (/iphone|ipad|ipod/i.test(s) || (mac && toques > 1)) return 'ios'
  if (/android/i.test(s)) return 'android'
  return 'desktop'
}

export function instrucaoDesbloqueio(nav = (typeof navigator !== 'undefined' ? navigator : null)) {
  const ua = String((nav && nav.userAgent) || '')
  const p = plataformaNotificacao(nav)
  if (p === 'ios') return 'Abra Ajustes → Notificações → Mestral → Permitir. Depois volte ao app e toque em «Já desbloqueei, verificar».'
  if (p === 'android') return 'Toque no cadeado ao lado do endereço → Permissões → Notificações → Permitir. Depois toque em «Já desbloqueei, verificar».'
  if (/firefox/i.test(ua)) return 'Clique no cadeado ao lado do endereço → «Bloqueou notificações» → «Limpar bloqueio». Recarregue a página e permita quando o navegador perguntar.'
  if (/safari/i.test(ua) && !/chrome|chromium|edg/i.test(ua)) return 'No menu Safari → Ajustes → Sites → Notificações → mestral-rpg.com.br → Permitir. Depois toque em «Já desbloqueei, verificar».'
  if (/chrome|chromium|edg|opr|brave/i.test(ua)) return 'Clique no cadeado ao lado do endereço → Notificações → Permitir. Recarregue a página. Depois toque em «Já desbloqueei, verificar».'
  return 'Abra as configurações do site no seu navegador (ícone ao lado do endereço) e permita notificações para mestral-rpg.com.br. Depois toque em «Já desbloqueei, verificar».'
}

/* Variante de suporte: 'ok' | 'ios-sem-pwa' | 'inseguro' | 'sem-suporte'. */
export function detectarSuporte(nav = (typeof navigator !== 'undefined' ? navigator : null), win = (typeof window !== 'undefined' ? window : null)) {
  if (plataformaNotificacao(nav) === 'ios' && !emModoApp()) return 'ios-sem-pwa'
  const seguro = win && typeof win.isSecureContext === 'boolean'
    ? win.isSecureContext
    : (typeof location !== 'undefined' && /^https:$/.test(location.protocol))
  if (!seguro) return 'inseguro'
  const temSw = !!(nav && 'serviceWorker' in nav && nav.serviceWorker)
  const temPush = !!(win && 'PushManager' in win && win.PushManager)
  const temNotif = typeof Notification !== 'undefined'
  return (temSw && temPush && temNotif) ? 'ok' : 'sem-suporte'
}

export function lerPermissao() {
  try { return typeof Notification !== 'undefined' ? Notification.permission : 'default' } catch { return 'default' }
}

/* --------- chave VAPID → Uint8Array (applicationServerKey) --------- */
export function chaveParaBytes(b64url) {
  const s = String(b64url || '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
  if (!s) return new Uint8Array(0)
  const pad = s + '='.repeat((4 - (s.length % 4)) % 4)
  const bin = atob(pad)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/* --------- acesso ao PushManager (só com suporte) --------- */
/* FIX-R3(A): `navigator.serviceWorker.ready` NUNCA resolve quando o SW está
   bloqueado/ausente (contextos `serviceWorkers: 'block'` do e2e, navegador sem
   suporte/registro). O logout esperava por ele e ficava preso em /conta. Aqui:
   1) `getRegistration()` (imediato, devolve undefined quando não há registro);
   2) só sem registro, `ready` com teto curto (ESPERA_SW_MS) — nunca indefinido.
   Sem registro/ PushManager → erro `sem_suporte` (os chamadores tratam como null). */
export const ESPERA_SW_MS = 500
/* Teto do logout: `sair()` aguarda esta limpeza — curto de propósito. */
export const ESPERA_LOGOUT_MS = 200
async function registroServiceWorker(esperaMs = ESPERA_SW_MS) {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker) throw Object.assign(new Error('sem service worker'), { code: 'sem_suporte' })
  const sw = navigator.serviceWorker
  let reg = null
  try { if (typeof sw.getRegistration === 'function') reg = await sw.getRegistration() } catch { reg = null }
  if (!reg) {
    let timer = null
    try {
      reg = await Promise.race([
        Promise.resolve(sw.ready),
        new Promise((_, rej) => {
          timer = setTimeout(() => rej(Object.assign(new Error('sem service worker ativo'), { code: 'sem_suporte' })), Math.max(0, Number(esperaMs) || 0))
        }),
      ])
    } catch { reg = null } finally { if (timer) clearTimeout(timer) }
  }
  if (!reg || !reg.pushManager) throw Object.assign(new Error('sem push manager'), { code: 'sem_suporte' })
  return reg
}

export async function obterAssinatura(esperaMs = ESPERA_SW_MS) {
  try {
    const reg = await registroServiceWorker(esperaMs)
    return (await reg.pushManager.getSubscription()) || null
  } catch { return null }
}

function corpoDaAssinatura(sub) {
  let j = null
  try { j = typeof sub.toJSON === 'function' ? sub.toJSON() : null } catch { j = null }
  const endpoint = (j && j.endpoint) || sub.endpoint
  const keys = (j && j.keys) || sub.keys || {}
  const exp = sub.expirationTime !== undefined ? sub.expirationTime : (j ? j.expirationTime : null)
  return { endpoint, expirationTime: (exp === undefined ? null : exp), keys: { p256dh: keys.p256dh, auth: keys.auth } }
}

async function assinarEm(reg, vapidPublicKey) {
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveParaBytes(vapidPublicKey) })
}

async function enviarAssinatura(sub) {
  const r = await post('/api/push/subscriptions', corpoDaAssinatura(sub))
  return r && r.id ? r.id : null
}

/* Assina (se ainda não houver assinatura local) + POST → devolve o id do servidor. */
async function garantirAssinaturaNoServidor(vapidPublicKey) {
  const reg = await registroServiceWorker()
  let sub = await reg.pushManager.getSubscription()
  if (!sub) sub = await assinarEm(reg, vapidPublicKey)
  const id = await enviarAssinatura(sub)
  if (!id) throw Object.assign(new Error('POST sem id'), { code: 'sem_id' })
  gravarId(id)
  return id
}

function prefsAlvo(tipoDoMomento, prefsAtuais) {
  const base = prefsAtuais
    ? { convites: !!prefsAtuais.convites, vez: !!prefsAtuais.vez, sessao: !!prefsAtuais.sessao }
    : { convites: false, vez: false, sessao: false }
  if (!tipoDoMomento) return { convites: true, vez: true, sessao: true }
  return { ...base, [tipoDoMomento]: true }
}

/* F-01/F-02 · Ativar (A/C → B, ou pelo banner).
   DEVE ser chamado direto de um onClick — Notification.requestPermission()
   é a primeira instrução (mesma tarefa do clique). Devolve
   { resultado: 'ativo'|'negado'|'fechou'|'erro'|'prefs-falhou', ... }. */
export async function ativar({ tipoDoMomento = null, prefsAtuais = null, vapidPublicKey = null, suporte = null } = {}) {
  const sup = suporte || detectarSuporte()
  if (sup !== 'ok') return { resultado: 'sem-suporte', suporte: sup }
  if (!vapidPublicKey) return { resultado: 'indisponivel' }
  let permissao
  if (lerPermissao() === 'granted') {
    permissao = 'granted' /* estado C / já liberado: sem prompt (AC-407, AC-452) */
  } else {
    try {
      permissao = await Notification.requestPermission()
    } catch {
      return { resultado: 'erro', erro: { code: 'sem_permissao' } }
    }
  }
  if (permissao === 'denied') return { resultado: 'negado' }
  if (permissao !== 'granted') return { resultado: 'fechou' }

  let sub = null
  try {
    const reg = await registroServiceWorker()
    sub = await reg.pushManager.getSubscription()
    if (!sub) sub = await assinarEm(reg, vapidPublicKey)
  } catch (e) {
    const st = e && typeof e.status === 'number' ? e.status : null
    return { resultado: 'erro', erro: { code: (e && e.code) || 'subscribe', offline: st === 0, status: st } }
  }

  let id = null
  try {
    id = await enviarAssinatura(sub)
    if (!id) throw Object.assign(new Error('POST sem id'), { code: 'sem_id' })
  } catch (err) {
    /* F-01 3e: não deixa assinatura órfã no navegador */
    try { await sub.unsubscribe() } catch { /* ignora */ }
    const st = err && typeof err.status === 'number' ? err.status : null
    return { resultado: 'erro', erro: { code: (err && err.code) || 'post', offline: st === 0, status: st, retryAfter: (err && err.retryAfter) || null } }
  }

  gravarId(id)
  gravarAtivou()

  const alvo = prefsAlvo(tipoDoMomento, prefsAtuais)
  try {
    const r = await put('/api/push/prefs', alvo)
    return { resultado: 'ativo', id, prefs: (r && r.prefs) || alvo }
  } catch (err) {
    const st = err && typeof err.status === 'number' ? err.status : null
    return { resultado: 'prefs-falhou', id, erro: { code: (err && err.code) || 'prefs', offline: st === 0, status: st, retryAfter: (err && err.retryAfter) || null } }
  }
}

/* Repete SÓ o PUT /prefs (F-01 3f — B com prefs: null). */
export async function salvarPrefs(alvo) {
  const r = await put('/api/push/prefs', { convites: !!alvo.convites, vez: !!alvo.vez, sessao: !!alvo.sessao })
  return (r && r.prefs) || alvo
}

/* F-05 · Desativar este aparelho (B → C). badge LOCAL primeiro: mesmo offline
   para de receber; o DELETE fica pendente para quando a conexão voltar. */
export async function desativarEste() {
  const id = lerId()
  const sub = await obterAssinatura()
  if (sub) { try { await sub.unsubscribe() } catch { /* ignora */ } }
  apagar(CH_ID)
  if (!id) return { resultado: 'ok', pendente: false }
  try {
    await del('/api/push/subscriptions/' + encodeURIComponent(id))
    apagar(CH_PENDENTE)
    return { resultado: 'ok', pendente: false }
  } catch (err) {
    const status = (err && err.status) || 0
    if (status === 404) { apagar(CH_PENDENTE); return { resultado: 'ok', pendente: false } }
    if (status === 401) { gravar(CH_PENDENTE, id); return { resultado: 'expirado', pendente: true } }
    /* REV35-05: o 429 também guarda a pendência — senão o id some de todo lugar
       (nem o logout manda { pushId }) e a linha fica ativa no servidor */
    if (status === 429) { gravar(CH_PENDENTE, id); return { resultado: 'rate', erro: err, pendente: true } }
    gravar(CH_PENDENTE, id)
    return { resultado: 'ok', pendente: true }
  }
}

/* Reenvia a remoção pendente (voltar `online` ou próximo boot). Silencioso. */
export async function processarPendencia() {
  const id = lerPendente()
  if (!id) return false
  try {
    await del('/api/push/subscriptions/' + encodeURIComponent(id))
    apagar(CH_PENDENTE)
    return true
  } catch (err) {
    if (err && err.status === 404) { apagar(CH_PENDENTE); return true }
    return false
  }
}

/* F-06 · Desativar nos outros (keep = id local) ou em todos (keep = null). */
export async function desativarOutros(keep = null) {
  const r = await post('/api/push/subscriptions/revoke-others', { keep: keep || null })
  return { revogadas: Number(r && r.revogadas) || 0 }
}

/* F-08/F-14 · Re-sincronização silenciosa do boot (ux\26-push\09 §5.2.1).
   Só repara com `mestral.push.id` PRESENTE + permissão granted + ativou='1';
   nunca chama requestPermission; nunca mexe em prefs. */
export async function sincronizar() {
  if (detectarSuporte() !== 'ok') return { resultado: 'sem-suporte' }
  if (lerPermissao() !== 'granted') {
    if (lerAtivou() && lerPermissao() === 'denied') return { resultado: 'bloqueado' }
    return { resultado: 'sem-permissao' }
  }
  if (!lerAtivou()) return { resultado: 'nunca-ativou' }
  const id = lerId()
  if (!id) return { resultado: 'sem-id' }

  let st
  try {
    st = await get('/api/push/status')
  } catch (err) {
    if (err && err.status === 401) return { resultado: 'expirado' }
    return { resultado: 'erro', erro: err }
  }
  if (!st || st.configurado === false || !st.vapidPublicKey) return { resultado: 'indisponivel' }

  const itens = (st.aparelhos && st.aparelhos.itens) || []
  const meu = itens.find((x) => x.id === id)
  const sub = await obterAssinatura()

  /* (i) revogado deliberadamente (outro aparelho / teto) — PRECEDÊNCIA: não re-assina */
  if (meu && meu.revogado) {
    if (sub) { try { await sub.unsubscribe() } catch { /* ignora */ } }
    apagar(CH_ID)
    apagar(CH_ATIVOU)
    avisarFaixa(null)
    return { resultado: 'revogado' }
  }

  /* (iii) saudável */
  if (meu && !meu.revogado && sub) { avisarFaixa(null); return { resultado: 'saudavel' } }

  /* (ii) reparo: id ausente de itens (410/404 do serviço) ou assinatura local nula */
  try {
    await garantirAssinaturaNoServidor(st.vapidPublicKey)
    avisarFaixa(null)
    return { resultado: 'reparado' }
  } catch (err) {
    avisarFaixa('parou')
    return { resultado: 'erro', erro: err }
  }
}

/* F: reativar pela faixa NP-05 (sem prompt — a permissão já é granted). */
export async function reativar() {
  if (detectarSuporte() !== 'ok') return { resultado: 'sem-suporte' }
  if (lerPermissao() !== 'granted') return { resultado: lerPermissao() === 'denied' ? 'bloqueado' : 'sem-permissao' }
  try {
    const st = await get('/api/push/status')
    if (!st || st.configurado === false || !st.vapidPublicKey) return { resultado: 'indisponivel' }
    await garantirAssinaturaNoServidor(st.vapidPublicKey)
    gravarAtivou()
    avisarFaixa(null)
    return { resultado: 'reativado' }
  } catch (err) {
    if (err && err.status === 401) return { resultado: 'expirado' }
    return { resultado: 'erro', erro: err }
  }
}

/* F-13 · limpeza local (logout depois do 204, ou exclusão da conta depois do 2xx).
   Não chama /api: o servidor já revogou (logout com { pushId }) ou apagou em cascata. */
export async function limparPushLocal({ desinscrever = true } = {}) {
  /* FIX-R3(A): as chaves locais saem PRIMEIRO — o logout nunca pode depender do
     push/SW. A desinscrição no navegador é best-effort e com teto curto (sem SW
     registrado `obterAssinatura` devolve null em ≤ ESPERA_LOGOUT_MS). */
  apagar(CH_ID)
  apagar(CH_ATIVOU)
  apagar(CH_DISPENSADO)
  apagar(CH_PENDENTE)
  for (const m of MOMENTOS_CH) apagar(CH_VISTO(m))
  avisarFaixa(null)
  /* REV35-16: libera o lock do boot — sair e entrar de novo com a mesma conta
     na mesma aba (sem recarregar) precisa re-sincronizar e re-registrar o listener */
  iniciadoPara = null
  if (desinscrever) {
    const sub = await obterAssinatura(ESPERA_LOGOUT_MS)
    if (sub) { try { await sub.unsubscribe() } catch { /* ignora */ } }
  }
}

/* --------- estado da faixa NP-05 (assinável, como pwa.js) --------- */
const ouvintesFaixa = new Set()
let faixa = null
export function lerFaixaPush() { return faixa }
export function assinarFaixaPush(cb) {
  ouvintesFaixa.add(cb)
  /* valor atual na hora da assinatura: se a faixa já foi ligada antes do efeito
     do componente rodar (corrida no boot), o ouvinte não perde o aviso */
  try { cb(faixa) } catch { /* ignora */ }
  return () => ouvintesFaixa.delete(cb)
}
function avisarFaixa(v) {
  faixa = v
  for (const cb of ouvintesFaixa) { try { cb(faixa) } catch { /* ignora */ } }
}

/* Lock por boot: uma sincronização por usuário (e re-tenta ao voltar `online`). */
let iniciadoPara = null
let listenerOnline = null
let listenerMensagem = null
export function iniciarPush(uid) {
  if (!uid || iniciadoPara === uid) return
  iniciadoPara = uid
  if (typeof navigator !== 'undefined' && navigator.serviceWorker && 'addEventListener' in navigator.serviceWorker && !listenerMensagem) {
    listenerMensagem = (ev) => {
      const d = ev && ev.data
      if (!d) return
      if (d.type === 'PUSH_RESUBSCRITO' && d.id) gravarId(String(d.id))
      /* REV35-01: fallback do notificationclick quando client.navigate() falha
         (aba não controlada pelo SW) — o SW manda { type:'NAVEGAR', url } */
      if (d.type === 'NAVEGAR' && typeof d.url === 'string' && d.url.charAt(0) === '/' && d.url.charAt(1) !== '/') {
        try { navegar(d.url) } catch { try { location.assign(d.url) } catch { /* ignora */ } }
      }
    }
    try { navigator.serviceWorker.addEventListener('message', listenerMensagem) } catch { /* ignora */ }
  }
  if (typeof window !== 'undefined' && !listenerOnline) {
    listenerOnline = () => {
      processarPendencia().catch(() => {})
      iniciadoPara = null
      iniciarPush(uid)
    }
    window.addEventListener('online', listenerOnline)
  }
  processarPendencia().catch(() => {})
  sincronizar().catch(() => {})
}

/* Só para testes: esquece o lock do boot. */
export function _reiniciarParaTestes() {
  iniciadoPara = null
  faixa = null
  if (typeof window !== 'undefined' && listenerOnline) {
    try { window.removeEventListener('online', listenerOnline) } catch { /* ignora */ }
  }
  listenerOnline = null
  listenerMensagem = null
  ouvintesFaixa.clear()
}
