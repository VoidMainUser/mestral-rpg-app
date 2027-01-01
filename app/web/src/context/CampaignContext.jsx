import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { get, post, ApiError, guardarCache, lerCache, novoRequestId } from '../api.js'
import { conectarWS } from '../ws.js'
import { lerFila, enfileirar, drenarFila, OUTBOX_MAX } from '../outbox.js'
import { eventosVisiveis } from '../router.js'
import { useAuth } from './AuthContext.jsx'
import { useToast } from '../components/ui.jsx'

const CampCtx = createContext(null)

const CHAVE_PROX = (uid, cid) => 'mestral.proximo.v1.' + uid + '.' + cid

/* RL2: rótulo opcional da rolagem (event.payload.label, RL1). Espelha o servidor:
   remove [\r\n\t\0], trim, vazio → null; corta em 60 para nunca virar 400.
   REV22-03 (RL3): o conjunto de invisíveis é o MESMO do servidor (rolls.route.js):
   controle C0 (\u0000–\u001f), DEL (\u007f), U+0085, separadores U+2028/U+2029,
   zero-width U+200B–U+200F e controles bidi U+202A–U+202E / U+2066–U+2069 —
   sem eles U+202E invertia a exibição do rótulo num feed compartilhado (spoofing). */
export const ROTULO_INVISIVEIS = /[\u0000-\u001f\u007f\u0085\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g
export const ROTULO_MAX = 60
export function labelRolagem(valor) {
  if (typeof valor !== 'string') return null
  const limpo = valor.replace(ROTULO_INVISIVEIS, '').trim()
  if (!limpo) return null
  let cortado = limpo.slice(0, ROTULO_MAX)
  /* REV22-04 (RL3): o corte é em unidades UTF-16 — pode partir um par substituto e
     deixar um high surrogate solto no fim (vira U+FFFD no SQLite). Descarta o órfão
     antes do trim; ≤60 comportamento preservado (nunca chega a cortar). */
  if (/[\uD800-\uDBFF]$/.test(cortado)) cortado = cortado.slice(0, -1)
  return cortado.trim()
}

export function lerProximoDispensado(uid, cid) {
  try { return localStorage.getItem(CHAVE_PROX(uid, cid)) === '1' } catch { return false }
}
export function dispensarProximo(uid, cid) {
  try { localStorage.setItem(CHAVE_PROX(uid, cid), '1') } catch { /* ignora */ }
}
export function religarProximo(uid, cid) {
  try { localStorage.removeItem(CHAVE_PROX(uid, cid)) } catch { /* ignora */ }
}

function removerDuplicados(lista) {
  const vistos = new Set()
  const out = []
  for (const ev of lista) {
    if (!ev || ev.id == null) continue
    if (vistos.has(ev.id)) continue
    vistos.add(ev.id)
    out.push(ev)
  }
  return out.sort((a, b) => a.id - b.id)
}

export function CampaignProvider({ cid, children }) {
  const auth = useAuth()
  const toast = useToast()
  const uid = auth.user?.id
  const [estado, setEstado] = useState({
    carregando: true, erro: null, campanha: null, membros: [], personagens: [], combate: null,
    eventos: [], lastSeq: 0, hasMore: false, presenca: [], ws: 'conectando', cachedAt: null,
    fila: lerFila(uid), reconectadoAte: 0, carregandoAnteriores: false,
    /* BETA-J5-01/J2-02/J4-03: «online» é a rede do navegador (fonte da verdade para escrever);
       o WS é só o canal ao vivo («aoVivo»/«ws») e nunca bloqueia escrita nem vira «Sem conexão». */
    navOnline: typeof navigator === 'undefined' || navigator.onLine !== false,
    wsAviso: null,
  })
  const ref = useRef(estado)
  ref.current = estado
  const wsRef = useRef(null)
  const wsJaOnline = useRef(false)
  const drenandoRef = useRef(false)
  const recarregarCombateTimer = useRef(null)
  const recarregarPersonagensTimer = useRef(null)

  const papel = useMemo(() => {
    const m = estado.membros.find((x) => x.userId === uid)
    return m?.role || null
  }, [estado.membros, uid])
  const gm = papel === 'gm'

  const leitura = useCallback(async (path, chave) => {
    try {
      const data = await get(path)
      if (chave) guardarCache(uid, chave, data)
      return { data, cachedAt: null }
    } catch (err) {
      if (err.offline && chave) {
        const c = lerCache(uid, chave)
        if (c) return { data: c.data, cachedAt: c.em }
      }
      throw err
    }
  }, [uid])

  const carregar = useCallback(async () => {
    if (!cid || !uid) return
    setEstado((s) => ({ ...s, carregando: true, erro: null }))
    try {
      const [camp, chars, comb, evs] = await Promise.all([
        leitura('/api/campaigns/' + cid, 'camp:' + cid),
        leitura('/api/campaigns/' + cid + '/characters', 'chars:' + cid),
        leitura('/api/campaigns/' + cid + '/combat', 'combat:' + cid),
        leitura('/api/campaigns/' + cid + '/events?tail=1&limit=100', 'events:' + cid),
      ])
      let cachedAt = camp.cachedAt || chars.cachedAt || comb.cachedAt || evs.cachedAt || null
      if (chars.data?.characters?.length) {
        for (const ch of chars.data.characters) {
          try { const sh = await get('/api/characters/' + ch.id + '/sheet'); guardarCache(uid, 'sheet:' + ch.id, sh) } catch { /* lista segue */ }
        }
      }
      const eventos = removerDuplicados(evs.data.events || [])
      setEstado((s) => ({
        ...s, carregando: false, erro: null,
        campanha: camp.data.campaign, membros: camp.data.members || [],
        personagens: chars.data.characters || [],
        combate: comb.data.combat || null,
        eventos, lastSeq: evs.data.lastSeq ?? (eventos[eventos.length - 1]?.id || 0),
        hasMore: !!evs.data.hasMore, cachedAt,
      }))
    } catch (err) {
      if (err.status === 404) {
        toast('Campanha não encontrada.', { tipo: 'erro' })
        await auth.carregarCampanhas().catch(() => {})
        window.history.replaceState(null, '', '/campanhas')
        window.dispatchEvent(new CustomEvent('mestral:navegar', { detail: { url: '/campanhas' } }))
        return
      }
      setEstado((s) => ({ ...s, carregando: false, erro: err }))
    }
  }, [cid, uid, leitura, toast, auth])

  useEffect(() => { carregar(); return () => { /* limpa timers */ } }, [carregar])

  const anexarEvento = useCallback((ev) => {
    if (!ev || ev.id == null) return
    setEstado((s) => {
      if (s.eventos.some((x) => x.id === ev.id)) return s
      if (ev.payload?.requestId && s.eventos.some((x) => x.payload?.requestId === ev.payload.requestId && x.type === ev.type)) {
        return { ...s, lastSeq: Math.max(s.lastSeq, ev.id) }
      }
      return { ...s, eventos: removerDuplicados([...s.eventos, ev]), lastSeq: Math.max(s.lastSeq, ev.id) }
    })
  }, [])

  const recarregarCombate = useCallback(async () => {
    try {
      const data = await get('/api/campaigns/' + cid + '/combat')
      guardarCache(uid, 'combat:' + cid, data)
      setEstado((s) => ({ ...s, combate: data.combat || null }))
    } catch (err) { if (err.status === 404) setEstado((s) => ({ ...s, combate: null })) }
  }, [cid, uid])

  const recarregarPersonagens = useCallback(async () => {
    try {
      const data = await get('/api/campaigns/' + cid + '/characters')
      guardarCache(uid, 'chars:' + cid, data)
      setEstado((s) => ({ ...s, personagens: data.characters || [] }))
    } catch { /* mantém lista atual */ }
  }, [cid, uid])

  const recarregarCampanha = useCallback(async () => {
    try {
      const data = await get('/api/campaigns/' + cid)
      guardarCache(uid, 'camp:' + cid, data)
      setEstado((s) => ({ ...s, campanha: data.campaign, membros: data.members || [] }))
      await auth.carregarCampanhas().catch(() => {})
    } catch { /* mantém atual */ }
  }, [cid, uid, auth])

  const agendarRecarga = useCallback((ev) => {
    if (['combat', 'hp', 'death_save'].includes(ev.type)) {
      clearTimeout(recarregarCombateTimer.current)
      recarregarCombateTimer.current = setTimeout(() => { recarregarCombate() }, 60)
    }
    if (['death_save'].includes(ev.type) || (ev.type === 'combat' && ['combatant_added', 'combatant_updated', 'combatant_removed'].includes(ev.payload?.action))) {
      clearTimeout(recarregarPersonagensTimer.current)
      recarregarPersonagensTimer.current = setTimeout(() => { recarregarPersonagens() }, 120)
    }
  }, [recarregarCombate, recarregarPersonagens])

  const sincronizarAposSubscribed = useCallback(async () => {
    try {
      const after = ref.current.lastSeq || 0
      const data = await get('/api/campaigns/' + cid + '/events?after=' + after + '&limit=200')
      for (const ev of data.events || []) anexarEvento(ev)
      if (data.lastSeq != null) setEstado((s) => ({ ...s, lastSeq: Math.max(s.lastSeq, data.lastSeq) }))
    } catch { /* offline: fica com o que tem */ }
    recarregarCombate()
  }, [cid, anexarEvento, recarregarCombate])

  /* WebSocket: subscribe + retomada por sequência + presença */
  useEffect(() => {
    if (!cid || !uid) return undefined
    const conn = conectarWS({
      campaignId: cid,
      onEvent: (ev) => { anexarEvento(ev); agendarRecarga(ev) },
      onPresence: (frame) => {
        const online = frame.online || []
        const desconhecido = online.some((p) => !(ref.current.membros || []).some((m) => m.userId === p.userId))
        setEstado((s) => ({ ...s, presenca: online }))
        if (desconhecido) setTimeout(() => { recarregarCampanha() }, 30)
      },
      onStatus: (status) => {
        setEstado((s) => {
          const reconectou = status === 'online' && wsJaOnline.current
          if (status === 'online') wsJaOnline.current = true
          const wsAviso = status === 'online' ? null : s.wsAviso
          return { ...s, ws: status, wsAviso, ...(reconectou ? { reconectadoAte: Date.now() + 6000 } : {}) }
        })
      },
      onError: (frame) => {
        setEstado((s) => ({
          ...s,
          wsAviso: frame && frame.code ? { code: frame.code, scope: frame.scope || null, limit: frame.limit ?? null } : { code: 'erro_ws' },
        }))
      },
      onSubscribed: () => { sincronizarAposSubscribed() },
      onUnauthorized: () => { window.dispatchEvent(new CustomEvent('mestral:nao-autorizado')) },
    })
    wsRef.current = conn
    return () => { conn.fechar(); wsRef.current = null }
  }, [cid, uid, anexarEvento, agendarRecarga, sincronizarAposSubscribed])

  /* reconexão de rede do navegador */
  useEffect(() => {
    function online() {
      setEstado((s) => ({ ...s, navOnline: true, wsAviso: null, reconectadoAte: Date.now() + 6000 }))
      try { wsRef.current?.reconectar?.() } catch { /* ignora */ }
      sincronizarAposSubscribed()
    }
    function offline() { setEstado((s) => ({ ...s, navOnline: false, ws: 'sem-rede' })) }
    window.addEventListener('online', online)
    window.addEventListener('offline', offline)
    return () => { window.removeEventListener('online', online); window.removeEventListener('offline', offline) }
  }, [sincronizarAposSubscribed])

  /* Escrita depende da rede do navegador, não do canal ao vivo (BETA-J5-01): servidor ok =
     ação liberada; se o POST falhar por rede, a rolagem/mensagem cai na fila e o resto avisa. */
  const onlineParaEscrita = estado.navOnline

  /* «Tentar reconectar» do banner (BETA-J5-05): força o WS, relê a mesa e ressincroniza. */
  const reconectar = useCallback(() => {
    setEstado((s) => ({ ...s, wsAviso: null, navOnline: typeof navigator === 'undefined' || navigator.onLine !== false }))
    try { wsRef.current?.reconectar?.() } catch { /* ignora */ }
    carregar()
    sincronizarAposSubscribed()
  }, [carregar, sincronizarAposSubscribed])

  /* drenar fila quando a conexão volta — só a fila da conta conectada (S-02/B6) */
  const drenar = useCallback(async () => {
    if (drenandoRef.current) return
    if (!uid || lerFila(uid).length === 0) return
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return
    drenandoRef.current = true
    try {
      const res = await drenarFila(async (item) => {
        if (item.autorId !== uid) throw new ApiError(0, 'offline', 'outra conta')
        if (item.campaignId !== cid) throw new ApiError(0, 'offline', 'outra campanha')
        if (item.tipo === 'mensagem') {
          const r = await post('/api/campaigns/' + cid + '/messages', { body: item.payload.body, requestId: item.id })
          anexarEvento(r.event); return r
        }
        if (item.tipo === 'sussurro') {
          const r = await post('/api/campaigns/' + cid + '/whispers', { body: item.payload.body, recipientUserId: item.payload.recipientUserId, requestId: item.id })
          anexarEvento(r.event); return r
        }
        if (item.tipo === 'rolagem') {
          const rotulo = labelRolagem(item.payload.label)
          const r = await post('/api/campaigns/' + cid + '/rolls', { expression: item.payload.expression, dc: item.payload.dc ?? null, visibility: item.payload.visibility || 'public', requestId: item.id, ...(rotulo ? { label: rotulo } : {}) })
          anexarEvento(r.event); return r
        }
        return null
      }, uid)
      setEstado((s) => ({ ...s, fila: lerFila(uid) }))
      if (res.enviados.length) {
        toast(res.enviados.length + (res.enviados.length === 1 ? ' item da fila subiu.' : ' itens da fila subiram.'), { tipo: 'sucesso', titulo: 'Conexão restabelecida.' })
      }
      for (const rej of res.rejeitados) {
        toast('Não enviada: ' + (rej.erro?.code === 'invalid_notation' ? 'expressão inválida.' : 'o servidor recusou.'), { tipo: 'erro', titulo: 'Item da fila recusado' })
      }
    } finally {
      drenandoRef.current = false
    }
  }, [cid, uid, anexarEvento, toast])

  useEffect(() => {
    if (estado.ws === 'online' && estado.fila.length > 0) drenar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado.ws, estado.fila.length])

  useEffect(() => {
    function online() { drenar() }
    window.addEventListener('online', online)
    return () => window.removeEventListener('online', online)
  }, [drenar])

  const enfileirarItem = useCallback((item) => {
    const r = enfileirar({ ...item, autorId: item.autorId || uid })
    if (!r.ok && r.cheia) {
      toast('A fila offline está cheia (50). Conecte-se para esvaziar.', { tipo: 'erro' })
      return { ok: false }
    }
    setEstado((s) => ({ ...s, fila: r.fila }))
    return { ok: true, item: r.item }
  }, [toast, uid])

  const enviarMensagem = useCallback(async (body, destino) => {
    const texto = String(body || '').trim()
    if (!texto) return null
    const id = novoRequestId()
    const condition = operacaoRede()
    if (destino && destino !== 'mesa') {
      if (!condition) {
        if (enfileirarItem({ id, campaignId: cid, tipo: 'sussurro', payload: { body: texto, recipientUserId: destino }, autorId: uid, autorNome: auth.user?.name, hora: horaAgora() }).ok) return { queued: true }
        throw new ApiError(0, 'offline', 'fila cheia')
      }
      try {
        const r = await post('/api/campaigns/' + cid + '/whispers', { body: texto, recipientUserId: destino, requestId: id })
        anexarEvento(r.event)
        return { event: r.event }
      } catch (err) {
        if (err.offline) {
          if (enfileirarItem({ id, campaignId: cid, tipo: 'sussurro', payload: { body: texto, recipientUserId: destino }, autorId: uid, autorNome: auth.user?.name, hora: horaAgora() }).ok) return { queued: true }
        }
        throw err
      }
    }
    if (!condition) {
      if (enfileirarItem({ id, campaignId: cid, tipo: 'mensagem', payload: { body: texto }, autorId: uid, autorNome: auth.user?.name, hora: horaAgora() }).ok) return { queued: true }
      throw new ApiError(0, 'offline', 'fila cheia')
    }
    try {
      const r = await post('/api/campaigns/' + cid + '/messages', { body: texto, requestId: id })
      anexarEvento(r.event)
      return { event: r.event }
    } catch (err) {
      if (err.offline) {
        if (enfileirarItem({ id, campaignId: cid, tipo: 'mensagem', payload: { body: texto }, autorId: uid, autorNome: auth.user?.name, hora: horaAgora() }).ok) return { queued: true }
      }
      throw err
    }
  }, [cid, uid, auth.user, estado.ws, anexarEvento, enfileirarItem])

  const rolar = useCallback(async ({ expression, dc = null, visibility = 'public', label = null }) => {
    const id = novoRequestId()
    const condition = operacaoRede()
    const rotulo = labelRolagem(label)
    /* sem rótulo → corpo idêntico ao de antes (a chave `label` nem existe) */
    const base = { expression, dc, visibility, ...(rotulo ? { label: rotulo } : {}) }
    if (!condition) {
      if (enfileirarItem({ id, campaignId: cid, tipo: 'rolagem', payload: base, autorId: uid, autorNome: auth.user?.name, hora: horaAgora() }).ok) return { queued: true }
      throw new ApiError(0, 'offline', 'fila cheia')
    }
    try {
      const r = await post('/api/campaigns/' + cid + '/rolls', { ...base, requestId: id })
      anexarEvento(r.event)
      return r
    } catch (err) {
      if (err.offline) {
        if (enfileirarItem({ id, campaignId: cid, tipo: 'rolagem', payload: base, autorId: uid, autorNome: auth.user?.name, hora: horaAgora() }).ok) return { queued: true }
      }
      throw err
    }
  }, [cid, uid, auth.user, estado.ws, anexarEvento, enfileirarItem])

  const carregarAnteriores = useCallback(async () => {
    if (estado.carregandoAnteriores) return
    setEstado((s) => ({ ...s, carregandoAnteriores: true }))
    try {
      const atual = ref.current.eventos
      const maisAntigo = atual.length ? atual[0].id : Infinity
      let after = 0
      const acumulados = []
      for (let i = 0; i < 5; i++) {
        const data = await get('/api/campaigns/' + cid + '/events?after=' + after + '&limit=200')
        const evs = data.events || []
        if (!evs.length) break
        for (const ev of evs) if (ev.id < maisAntigo) acumulados.push(ev)
        const ultimo = evs[evs.length - 1].id
        if (ultimo >= maisAntigo || evs.length < 200) break
        after = ultimo
      }
      setEstado((s) => {
        const merged = removerDuplicados([...acumulados, ...s.eventos])
        return { ...s, eventos: merged, hasMore: acumulados.length > 0, carregandoAnteriores: false }
      })
    } catch {
      setEstado((s) => ({ ...s, carregandoAnteriores: false }))
    }
  }, [cid, estado.carregandoAnteriores])

  const valor = useMemo(() => ({
    ...estado, cid, uid, usuario: auth.user, papel, gm,
    online: estado.navOnline,
    aoVivo: estado.ws === 'online',
    onlineParaEscrita,
    eventosVisiveis: eventosVisiveis(estado.eventos, { user: auth.user, role: papel }),
    anexarEvento, recarregarCombate, recarregarPersonagens, recarregarCampanha, recarregar: carregar,
    enviarMensagem, rolar, carregarAnteriores, drenar, reconectar,
    maxFila: OUTBOX_MAX,
  }), [estado, cid, uid, auth.user, papel, gm, onlineParaEscrita, anexarEvento, recarregarCombate, recarregarPersonagens, recarregarCampanha, carregar, enviarMensagem, rolar, carregarAnteriores, drenar, reconectar])

  return <CampCtx.Provider value={valor}>{children}</CampCtx.Provider>
}

/* BETA-J2-02: mensagem/rolagem tentam o POST sempre que o navegador diz haver rede —
   o WS «reconectando» não transforma envio online em fila; só falha de rede enfileira. */
function operacaoRede() {
  return typeof navigator === 'undefined' || navigator.onLine !== false
}

export function horaAgora() {
  const d = new Date()
  const dois = (n) => String(n).padStart(2, '0')
  return dois(d.getHours()) + ':' + dois(d.getMinutes())
}

export function useCampanha() {
  const ctx = useContext(CampCtx)
  if (!ctx) throw new Error('useCampanha fora do CampaignProvider')
  return ctx
}