/* PWA: registro do service worker (só em produção), cartão de instalação (com prompt ou
   instrução por plataforma) e banner de nova versão. */

const CHAVE_DISPENSA = 'mestral.instalacao'

const ouvintes = new Set()
const estado = {
  podeAtualizar: false,
  atualizando: false,
  instalavel: false,
  instalado: false,
  instalacaoDispensada: false,
  registrarErro: null,
}
let waitingWorker = null
let eventoInstalar = null
let registrado = false

/* Em modo app (janela própria do PWA instalado) o cartão de instalação não faz sentido:
   o Chrome não expõe `appinstalled` de novo a cada abertura. */
export function emModoApp() {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      if (window.matchMedia('(display-mode: standalone)').matches) return true
      if (window.matchMedia('(display-mode: window-controls-overlay)').matches) return true
      if (window.matchMedia('(display-mode: minimal-ui)').matches) return true
    }
  } catch { /* ignora */ }
  try {
    if (typeof navigator !== 'undefined' && navigator.standalone === true) return true
  } catch { /* ignora */ }
  return false
}

export function plataformaInstalacao(ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '')) {
  const s = String(ua || '')
  if (/iphone|ipad|ipod/i.test(s)) return 'ios'
  if (/android/i.test(s)) return 'android'
  return 'desktop'
}

/* Instrução curta de como instalar quando não há prompt automático (iOS, ou navegador
   que não dispara `beforeinstallprompt`). */
export function instrucoesInstalacao(ua) {
  const p = plataformaInstalacao(ua)
  if (p === 'ios') return 'No iPhone/iPad (Safari): toque em Compartilhar → «Adicionar à Tela de Início».'
  if (p === 'android') return 'No Chrome do Android: menu ⋮ → «Instalar app» (ou «Adicionar à tela inicial»).'
  return 'No Chrome ou Edge do computador: ícone de instalar na barra de endereço → «Instalar».'
}

export function lerEstadoPWA() { return { ...estado, temInstalacao: !!eventoInstalar } }
export function assinarPWA(cb) { ouvintes.add(cb); return () => ouvintes.delete(cb) }
function avisar() { for (const cb of ouvintes) { try { cb(lerEstadoPWA()) } catch { /* ignora */ } } }
function mudar(patch) { Object.assign(estado, patch); avisar() }

export function dispensarInstalacao() {
  try { localStorage.setItem(CHAVE_DISPENSA, 'dispensada') } catch { /* ignora */ }
  eventoInstalar = null
  mudar({ instalacaoDispensada: true, instalavel: false })
}

/* Ajuda → Este dispositivo: volta a mostrar o convite de instalação depois de dispensado. */
export function religarInstalacao() {
  try { localStorage.removeItem(CHAVE_DISPENSA) } catch { /* ignora */ }
  mudar({ instalacaoDispensada: false })
}

export async function instalarApp() {
  if (!eventoInstalar) return false
  const evento = eventoInstalar
  eventoInstalar = null
  try { evento.prompt() } catch { /* ignora */ }
  try { await evento.userChoice } catch { /* ignora */ }
  mudar({ instalavel: false })
  return true
}

export async function aplicarAtualizacao() {
  if (!waitingWorker) return false
  mudar({ atualizando: true })
  waitingWorker.postMessage({ type: 'SKIP_WAITING' })
  return true
}

let ultimoEscopo = null

function enviarEscopo() {
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller && ultimoEscopo !== null) {
      navigator.serviceWorker.controller.postMessage({ type: 'SET_SCOPE', userId: ultimoEscopo || '' })
    }
  } catch { /* ignora */ }
}

export function informarEscopo(userId) {
  ultimoEscopo = userId || ''
  enviarEscopo()
}

export function limparCachesSW() {
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHES' })
    }
  } catch { /* ignora */ }
}

export function registrarPWA() {
  if (registrado) return
  registrado = true
  estado.instalado = emModoApp()
  try { if (localStorage.getItem(CHAVE_DISPENSA) === 'dispensada') estado.instalacaoDispensada = true } catch { /* ignora */ }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    eventoInstalar = e
    mudar({ instalavel: true, instalado: false })
  })
  window.addEventListener('appinstalled', () => { eventoInstalar = null; mudar({ instalavel: false, instalado: true }) })
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  if (!(import.meta && import.meta.env && import.meta.env.PROD)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then((reg) => {
      if (reg.waiting) { waitingWorker = reg.waiting; mudar({ podeAtualizar: true }) }
      reg.addEventListener('updatefound', () => {
        const novo = reg.installing
        if (!novo) return
        novo.addEventListener('statechange', () => {
          if (novo.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker = novo
            mudar({ podeAtualizar: true })
          }
        })
      })
    }).catch((err) => { estado.registrarErro = err; mudar({}) })
  })
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    enviarEscopo()
    if (estado.atualizando) window.location.reload()
  })
}
