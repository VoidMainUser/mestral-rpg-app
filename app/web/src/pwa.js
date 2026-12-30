/* PWA: registro do service worker (só em produção), banner de nova versão e oferta de instalação. */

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

export function lerEstadoPWA() { return { ...estado, temInstalacao: !!eventoInstalar } }
export function assinarPWA(cb) { ouvintes.add(cb); return () => ouvintes.delete(cb) }
function avisar() { for (const cb of ouvintes) { try { cb(lerEstadoPWA()) } catch { /* ignora */ } } }
function mudar(patch) { Object.assign(estado, patch); avisar() }

export function dispensarInstalacao() {
  try { localStorage.setItem('mestral.instalacao', 'dispensada') } catch { /* ignora */ }
  mudar({ instalacaoDispensada: true })
}

export async function instalarApp() {
  if (!eventoInstalar) return false
  eventoInstalar.prompt()
  try { await eventoInstalar.userChoice } catch { /* ignora */ }
  eventoInstalar = null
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
  try { if (localStorage.getItem('mestral.instalacao') === 'dispensada') estado.instalacaoDispensada = true } catch { /* ignora */ }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    eventoInstalar = e
    mudar({ instalavel: true })
  })
  window.addEventListener('appinstalled', () => { eventoInstalar = null; mudar({ instalavel: false, instalado: true }) })
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  if (!(import.meta && import.meta.env && import.meta.env.PROD)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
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
