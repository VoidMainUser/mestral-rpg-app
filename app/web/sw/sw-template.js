/* Service worker do Mestral (escrito à mão — arquitetura §4.3/§9).
   - install: precache do app shell (nunca /api, /ws, sw.js) buscado SEM cache HTTP (`reload`);
     NÃO faz skipWaiting (a nova versão espera → aviso «nova versão» / botão «Atualizar»).
   - message SKIP_WAITING: quando o usuário confirma, ativa a versão nova (skipWaiting()).
   - activate: apaga caches antigos, clients.claim(); a página recarrega uma vez no controllerchange.
   - navegação/HTML: network-first (pega o index.html do deploy novo na hora; fallback ao shell
     guardado quando a rede falha ou responde 5xx) — o shell velho nunca prende a aba num
     index.html que aponta para assets já substituídos.
   - estáticos hashed (/assets/, /icons/, manifest, precache): cache-first (continuam no cache).
   - leituras GET /api/campaigns e /api/campaigns/{id}/… (exceto invites/export/password-reset/catalog/statblocks):
     network-first com fallback ao cache de leitura escopado por usuário (mestral-api-<escopo>-<versão>),
     marcado com x-mestral-cached: 1. 4xx/5xx passam direto.
   - /ws, non-GET e cross-origin passam direto. Cache API nunca é usada para escrita (outbox é localStorage). */

const VERSION = '__VERSION__'
const PRECACHE = __PRECACHE__
const SHELL = 'mestral-shell-' + VERSION
const API_PREFIX = 'mestral-api-'
const META_CACHE = 'mestral-meta'
const META_ESCOPO = '/__escopo__'
/* Escopo do cache de leitura (S-07/B6): persistido em Cache Storage para sobreviver ao
   reinício do worker; enquanto for desconhecido/'anon' nenhuma resposta de /api é lida ou gravada. */
let escopo = null
let cacheApiAtual = null
let carregandoEscopo = null

function garantirEscopo() {
  if (escopo !== null) return Promise.resolve(escopo)
  if (!carregandoEscopo) {
    carregandoEscopo = caches.open(META_CACHE)
      .then((c) => c.match(META_ESCOPO))
      .then(async (r) => {
        const salvo = r ? (await r.text()) : ''
        escopo = salvo || 'anon'
        cacheApiAtual = API_PREFIX + escopo + '-' + VERSION
        return escopo
      })
      .catch(() => { escopo = 'anon'; cacheApiAtual = API_PREFIX + 'anon-' + VERSION; return escopo })
  }
  return carregandoEscopo
}

async function definirEscopo(novo) {
  escopo = novo || 'anon'
  cacheApiAtual = API_PREFIX + escopo + '-' + VERSION
  const meta = await caches.open(META_CACHE)
  await meta.put(META_ESCOPO, new Response(escopo))
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    /* `cache: 'reload'` ignora o cache HTTP: o precache da versão nova é sempre o do deploy novo
       (index.html e sw.js chegam com no-cache; assets têm hash no nome). */
    caches.open(SHELL).then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))).then(() => {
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
    event.waitUntil((async () => {
      const atual = await garantirEscopo()
      if (novo !== atual) {
        await definirEscopo(novo)
        /* troca de usuário: descarta caches de leitura de outros escopos */
        const keys = await caches.keys()
        await Promise.all(keys.filter((k) => k.startsWith(API_PREFIX) && k !== cacheApiAtual).map((k) => caches.delete(k)))
      }
    })())
  } else if (data.type === 'CLEAR_CACHES') {
    event.waitUntil((async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k.startsWith(API_PREFIX)).map((k) => caches.delete(k)))
      escopo = 'anon'
      cacheApiAtual = API_PREFIX + 'anon-' + VERSION
      carregandoEscopo = Promise.resolve('anon')
      const meta = await caches.open(META_CACHE)
      await meta.put(META_ESCOPO, new Response('anon'))
    })())
  }
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SHELL && k !== META_CACHE && !k.startsWith(API_PREFIX)).map((k) => caches.delete(k))),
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
  const esc = await garantirEscopo()
  if (esc === 'anon') return fetch(req)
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

async function shellGuardado() {
  const cache = await caches.open(SHELL)
  return (await cache.match('/index.html')) || (await cache.match('/'))
}

async function navegacao(req) {
  let resp = null
  try {
    resp = await fetch(req)
    if (resp && resp.ok) {
      /* guarda o HTML do deploy atual como fallback offline, sem segurar a resposta */
      const copia = resp.clone()
      caches.open(SHELL).then((cache) => cache.put('/index.html', copia)).catch(() => {})
      return resp
    }
  } catch (err) {
    resp = null
  }
  /* rede fora (offline) ou 5xx no meio de um deploy: serve o último shell guardado */
  const shell = await shellGuardado()
  if (shell) return shell
  if (resp) return resp
  return new Response('Sem conexão e sem app shell guardado.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } })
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
  if (url.pathname === '/sw.js') return
  /* BETA-J5-02: /tema.js está no precache e é servido do cache — offline a splash
     precisa dele para sair (antes este caminho ia direto à rede e prendia o splash). */
  if (req.mode === 'navigate') {
    event.respondWith(navegacao(req))
    return
  }
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/') || url.pathname === '/manifest.webmanifest' || PRECACHE.includes(url.pathname)) {
    event.respondWith(cacheFirst(req))
  }
})
