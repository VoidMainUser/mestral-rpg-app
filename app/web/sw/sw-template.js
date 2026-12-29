/* Service worker do Mestral (escrito à mão — arquitetura §4.3/§9).
   - install: precache do app shell (nunca /api, /ws, sw.js); NÃO faz skipWaiting (nova versão espera → banner «Atualizar»).
   - activate: apaga caches antigos, clients.claim().
   - navegação: network-first com fallback index.html.
   - estáticos: cache-first.
   - leituras GET /api/campaigns e /api/campaigns/{id}/… (exceto invites/export/password-reset/catalog/statblocks):
     network-first com fallback ao cache de leitura escopado por usuário (mestral-api-<escopo>-<versão>),
     marcado com x-mestral-cached: 1. 4xx/5xx passam direto.
   - /ws, non-GET e cross-origin passam direto. Cache API nunca é usada para escrita (outbox é localStorage). */

const VERSION = '__VERSION__'
const PRECACHE = __PRECACHE__
const SHELL = 'mestral-shell-' + VERSION
const API_PREFIX = 'mestral-api-'
let escopo = 'anon'
let cacheApiAtual = API_PREFIX + escopo + '-' + VERSION

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL).then((cache) => cache.addAll(PRECACHE)).then(() => {
      /* sem pular a espera no install: a nova versão fica em waiting até o usuário tocar «Atualizar» */
    }),
  )
})

self.addEventListener('message', (event) => {
  const data = event.data || {}
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  } else if (data.type === 'SET_SCOPE') {
    const novo = String(data.userId || 'anon')
    if (novo !== escopo) {
      escopo = novo
      cacheApiAtual = API_PREFIX + escopo + '-' + VERSION
      /* troca de usuário: descarta caches de leitura de outros escopos */
      event.waitUntil(
        caches.keys().then((keys) =>
          Promise.all(keys.filter((k) => k.startsWith(API_PREFIX) && k !== cacheApiAtual).map((k) => caches.delete(k))),
        ),
      )
    }
  } else if (data.type === 'CLEAR_CACHES') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(API_PREFIX)).map((k) => caches.delete(k)))),
    )
  }
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SHELL && !k.startsWith(API_PREFIX)).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  )
})

function apiCacheavel(pathname) {
  if (!(pathname === '/api/campaigns' || pathname.startsWith('/api/campaigns/'))) return false
  if (pathname.includes('/invites')) return false
  if (pathname.endsWith('/export')) return false
  if (pathname.includes('/password-reset')) return false
  if (pathname.includes('/catalog')) return false
  if (pathname.includes('/statblocks')) return false
  return true
}

async function redeApi(req) {
  try {
    const resp = await fetch(req)
    if (resp && resp.ok) {
      const cache = await caches.open(cacheApiAtual)
      cache.put(req, resp.clone()).catch(() => {})
      return resp
    }
    return resp
  } catch (err) {
    const cache = await caches.open(cacheApiAtual)
    const guardada = await cache.match(req)
    if (guardada) {
      const headers = new Headers(guardada.headers)
      headers.set('x-mestral-cached', '1')
      const corpo = await guardada.arrayBuffer()
      return new Response(corpo, { status: guardada.status, statusText: guardada.statusText, headers })
    }
    return new Response(JSON.stringify({ error: 'offline' }), { status: 503, headers: { 'content-type': 'application/json' } })
  }
}

async function navegacao(req) {
  try {
    const resp = await fetch(req)
    if (resp && resp.ok) {
      const cache = await caches.open(SHELL)
      cache.put('/index.html', resp.clone()).catch(() => {})
    }
    return resp
  } catch (err) {
    const cache = await caches.open(SHELL)
    const shell = (await cache.match('/index.html')) || (await cache.match('/'))
    if (shell) return shell
    return new Response('Sem conexão e sem app shell guardado.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(SHELL)
  const guardada = await cache.match(req, { ignoreSearch: false })
  if (guardada) return guardada
  const resp = await fetch(req)
  if (resp && resp.ok && resp.type === 'basic') cache.put(req, resp.clone()).catch(() => {})
  return resp
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  let url
  try { url = new URL(req.url) } catch (e) { return }
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/ws' || url.pathname.startsWith('/ws')) return
  if (url.pathname.startsWith('/api/')) {
    if (apiCacheavel(url.pathname)) event.respondWith(redeApi(req))
    return
  }
  if (url.pathname === '/sw.js' || url.pathname === '/tema.js') return
  if (req.mode === 'navigate') {
    event.respondWith(navegacao(req))
    return
  }
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/') || url.pathname === '/manifest.webmanifest' || PRECACHE.includes(url.pathname)) {
    event.respondWith(cacheFirst(req))
  }
})
