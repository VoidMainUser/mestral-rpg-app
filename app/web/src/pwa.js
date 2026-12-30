/* PWA: registro do service worker (só em produção), cartão de instalação (com prompt ou
   instrução por plataforma) e aviso de nova versão.

   Ciclo de atualização (PU):
   - O SW novo instala e FICA EM ESPERA (o install não faz skipWaiting): a aba aberta não é
     recarregada debaixo do usuário enquanto ele digita ou tem itens na fila offline.
   - O aviso «nova versão» aparece (banner da campanha ou aviso discreto nas telas públicas);
     ao tocar em «Atualizar», este módulo manda SKIP_WAITING → o SW ativa, apaga caches
     antigos, faz clients.claim() → `controllerchange` → a página recarrega UMA vez.
   - Se a atualização foi aplicada em OUTRA aba/janela (controllerchange sem clique aqui),
     esta aba só passa a oferecer o reload — a página em memória ainda roda os assets antigos.
   - `reg.update()` é chamado ao voltar para a aba (visibilitychange), ao voltar a conexão
     (`online`) e a cada 30 min: o PWA instalado deixado aberto descobre o deploy sem precisar
     ser fechado; o próximo carregamento também verifica (o navegador revalida o /sw.js na
     navegação, e o servidor o serve com `Cache-Control: no-cache`).
   - Caches/estáticos hashed continuam em cache; navegação/HTML é network-first no SW. */

const CHAVE_DISPENSA = 'mestral.instalacao'
const INTERVALO_VERIFICACAO = 30 * 60 * 1000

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
let registro = null
let controladoAntes = false
let temporizador = null
let recarregou = false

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

function recarregarPagina() {
  /* uma recarga só por ciclo: dois controllerchange seguidos não disparam dois reloads */
  if (recarregou) return
  recarregou = true
  try { window.location.reload() } catch { /* ignora */ }
}

/* Pede ao navegador uma checagem do /sw.js agora (sem esperar a próxima navegação).
   Chamado ao voltar para a aba, ao voltar a conexão e periodicamente. */
export function verificarAtualizacao() {
  if (!registro || typeof registro.update !== 'function') return Promise.resolve(false)
  try {
    return Promise.resolve(registro.update()).then(() => true).catch(() => false)
  } catch { return Promise.resolve(false) }
}

export async function aplicarAtualizacao() {
  if (waitingWorker) {
    mudar({ atualizando: true })
    waitingWorker.postMessage({ type: 'SKIP_WAITING' })
    return true
  }
  if (estado.podeAtualizar) {
    /* o SW novo já ativou (outra aba aplicou a atualização): basta recarregar esta página */
    mudar({ atualizando: true })
    recarregarPagina()
    return true
  }
  return false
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

function registrarServiceWorker() {
  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((reg) => {
    registro = reg
    /* a página já estava sob um SW antigo? então um controllerchange é atualização. */
    controladoAntes = !!navigator.serviceWorker.controller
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
    verificarAtualizacao()
  }).catch((err) => { estado.registrarErro = err; mudar({}) })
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
  /* registra já se o load passou; senão espera o load (não atrasa o primeiro paint). */
  const iniciar = () => registrarServiceWorker()
  if (typeof document !== 'undefined' && document.readyState === 'complete') iniciar()
  else window.addEventListener('load', iniciar, { once: true })
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') verificarAtualizacao()
    })
  }
  window.addEventListener('online', () => verificarAtualizacao())
  if (!temporizador) temporizador = setInterval(() => verificarAtualizacao(), INTERVALO_VERIFICACAO)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    enviarEscopo()
    if (estado.atualizando) { recarregarPagina(); return }
    if (controladoAntes) {
      /* outra aba/janela aplicou a atualização: esta página só passa a oferecer o reload. */
      waitingWorker = null
      mudar({ podeAtualizar: true })
    }
  })
}
