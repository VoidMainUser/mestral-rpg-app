import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api, get, limparCacheLocal, guardarSessaoLocal, lerSessaoLocal, limparSessaoLocal } from '../api.js'
import { limparFila, limparFilaLegada, lerFila } from '../outbox.js'
import { limparAjudaLocal } from '../help.js'
import { limparCachesSW } from '../pwa.js'
import { iniciarPush, limparPushLocal, lerId as lerPushId } from '../push.js'
import { useToast } from '../components/ui.jsx'

const AuthCtx = createContext(null)
const SEM_PROVEDORES = Object.freeze({ google: false, email: false })

/* LA-15/AX-14: teto de 10 s no boot (e na recarga de campanhas) — nunca spinner infinito. */
export const TETO_BOOT_MS = 10_000

function erroTempoEsgotado() {
  const e = new Error('O servidor demorou para responder. Tente de novo em instantes.')
  e.name = 'TimeoutError'
  e.code = 'tempo_esgotado'
  return e
}

function normalizarErroDeTempo(err) {
  return err && err.name === 'AbortError' ? erroTempoEsgotado() : err
}

/* Executa `fn(signal)` com AbortController + timer de 10 s; ao estourar, aborta e rejeita
   com erro `tempo_esgotado` (tratado como erro de boot / falha da ação). */
export function comTeto(ms, fn) {
  const ctrl = new AbortController()
  let timer = null
  const prazo = new Promise((_, reject) => {
    timer = setTimeout(() => {
      try { ctrl.abort() } catch { /* ignora */ }
      reject(erroTempoEsgotado())
    }, ms)
  })
  return Promise.race([
    Promise.resolve().then(() => fn(ctrl.signal)),
    prazo,
  ]).catch((err) => { throw normalizarErroDeTempo(err) }).finally(() => clearTimeout(timer))
}

function navOnline() {
  return typeof navigator === 'undefined' || navigator.onLine !== false
}

function provedores(st) {
  const p = st && st.providers
  return {
    google: !!(p && p.google),
    email: !!(p && p.email),
  }
}

export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ carregando: true, setupRequired: false, user: null, campanhas: [], erro: null, offlineBoot: false, providers: SEM_PROVEDORES, sessaoExpirada: false })
  const [online, setOnline] = useState(navOnline)
  const ref = useRef(estado)
  ref.current = estado

  /* Limpeza local de sessão (logout explícito, exclusão da própria conta e expiração/401 — S-07/B6):
     cache de leitura do usuário, snapshot de sessão, fila offline, ajuda, fila legada global e caches do SW. */
  const limparLocal = useCallback((uid) => {
    try { limparCacheLocal(uid) } catch { /* ignora */ }
    try { limparSessaoLocal() } catch { /* ignora */ }
    try { limparFila(uid); limparFilaLegada() } catch { /* ignora */ }
    try { limparAjudaLocal(uid) } catch { /* ignora */ }
    try { limparCachesSW() } catch { /* ignora */ }
  }, [])

  const carregarCampanhas = useCallback(async () => {
    try {
      const data = await comTeto(TETO_BOOT_MS, (signal) => get('/api/campaigns', { signal }))
      const campanhas = data.campaigns || []
      const atual = ref.current
      guardarSessaoLocal({ setupRequired: atual.setupRequired, user: atual.user, campanhas })
      setEstado((s) => ({ ...s, campanhas }))
      return campanhas
    } catch (err) {
      if (err.status === 401) return []
      throw err
    }
  }, [])

  const iniciar = useCallback(async () => {
    try {
      /* U7-A3: se este aparelho tinha sessão guardada e o /me responde 401, a sessão EXPIROU
         (não é visitante anônimo) — o guard de rota deve levar motivo=sessao. */
      const salvoAntes = lerSessaoLocal()
      let expirada = false
      await comTeto(TETO_BOOT_MS, async (signal) => {
        const st = await get('/api/auth/status', { noAuthRedirect: true, signal })
        let user = null
        let campanhas = []
        if (!st.setupRequired) {
          try {
            const me = await get('/api/auth/me', { noAuthRedirect: true, signal })
            user = me.user
            const cs = await get('/api/campaigns', { noAuthRedirect: true, signal })
            campanhas = cs.campaigns || []
          } catch (err) {
            if (err.status !== 401) throw err
            if (salvoAntes && salvoAntes.user) expirada = true
          }
        }
        const providers = provedores(st)
        guardarSessaoLocal({ setupRequired: !!st.setupRequired, user, campanhas })
        setEstado({ carregando: false, setupRequired: !!st.setupRequired, user, campanhas, erro: null, offlineBoot: false, providers, sessaoExpirada: expirada })
      })
    } catch (err) {
      /* BETA-J5-02: erro de rede no boot NÃO é «mesa não configurada». Sem rede, reabre a
         última sessão conhecida deste aparelho (a mesa lê o cache e avisa que está offline). */
      if (err && err.offline) {
        const salvo = lerSessaoLocal()
        if (salvo) {
          setEstado((s) => ({ ...s, carregando: false, setupRequired: !salvo.user && !!salvo.setupRequired, user: salvo.user || null, campanhas: salvo.campanhas || [], erro: err, offlineBoot: true }))
          return
        }
        setEstado((s) => ({ ...s, carregando: false, setupRequired: false, user: null, campanhas: [], erro: err, offlineBoot: true }))
        return
      }
      setEstado((s) => ({ ...s, carregando: false, setupRequired: false, user: null, campanhas: [], erro: err, offlineBoot: false, sessaoExpirada: false }))
    }
  }, [])

  useEffect(() => { iniciar() }, [iniciar])

  /* PU5 · re-sincronização silenciosa do Web Push: 1× por boot depois do login
     (repara só com mestral.push.id presente + granted + ativou='1'; nunca pede
     permissão; retenta ao voltar `online`). Em rota pública não roda. */
  useEffect(() => {
    if (estado.user && estado.user.id) { try { iniciarPush(estado.user.id) } catch { /* ignora */ } }
  }, [estado.user])

  /* rede do navegador: expõe o estado real e revalida a sessão quando volta ao ar */
  useEffect(() => {
    const onOnline = () => {
      setOnline(true)
      if (ref.current.offlineBoot || ref.current.erro) iniciar()
    }
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline) }
  }, [iniciar])

  const entrar = useCallback(async (user) => {
    setEstado((s) => ({ ...s, setupRequired: false, user, erro: null, offlineBoot: false, sessaoExpirada: false }))
    // carrega as campanhas antes de navegar: o guard depende do papel em cada campanha
    try {
      const data = await get('/api/campaigns', { noAuthRedirect: true })
      const campanhas = data.campaigns || []
      guardarSessaoLocal({ setupRequired: false, user, campanhas })
      setEstado((s) => ({ ...s, campanhas }))
      return campanhas
    } catch { return [] }
  }, [])

  /* Sessão expirada (401 em qualquer chamada — contrato-auth §4): sem toast; conta a fila antes de
     limpar o aparelho; volta para /entrar?motivo=sessao&voltar=…&perdidos=N (N 1–99). */
  useEffect(() => {
    const on401 = () => {
      const u = ref.current.user
      if (!u) return
      let perdidos = 0
      try { perdidos = lerFila(u.id).length } catch { perdidos = 0 }
      limparLocal(u.id)
      const p = window.location.pathname
      setEstado((s) => ({ ...s, user: null, campanhas: [], sessaoExpirada: true }))
      if (p !== '/entrar') {
        const voltar = p + window.location.search
        let destino = '/entrar?motivo=sessao&voltar=' + encodeURIComponent(voltar)
        if (perdidos >= 1 && perdidos <= 99) destino += '&perdidos=' + perdidos
        window.history.replaceState(null, '', destino)
        window.dispatchEvent(new CustomEvent('mestral:navegar'))
      }
    }
    window.addEventListener('mestral:nao-autorizado', on401)
    return () => window.removeEventListener('mestral:nao-autorizado', on401)
  }, [limparLocal])

  /* SES-29 / AC-372: ao voltar para a aba (`visibilitychange` → visível) ou foco da
     janela, com usuário logado, revalida a sessão com `GET /api/auth/me`
     (`noAuthRedirect: true`) no máximo 1× a cada 30 s. 401 → fluxo global (`on401`);
     200 → nada visível muda. Sem `setInterval`; aba oculta não dispara. */
  useEffect(() => {
    let ultimo = 0
    const revalidar = () => {
      try {
        if (!ref.current.user) return
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
        if (!navOnline()) return
        const agora = Date.now()
        if (agora - ultimo < 30_000) return
        ultimo = agora
        get('/api/auth/me', { noAuthRedirect: true }).catch((err) => {
          if (err && err.status === 401) {
            try { window.dispatchEvent(new CustomEvent('mestral:nao-autorizado')) } catch { /* ignora */ }
          }
        })
      } catch { /* revalidação é best-effort */ }
    }
    const onVisivel = () => { if (typeof document !== 'undefined' && document.visibilityState === 'visible') revalidar() }
    document.addEventListener('visibilitychange', onVisivel)
    window.addEventListener('focus', revalidar)
    return () => {
      document.removeEventListener('visibilitychange', onVisivel)
      window.removeEventListener('focus', revalidar)
    }
  }, [])

  const definirCampanhas = useCallback((campanhas) => {
    const atual = ref.current
    guardarSessaoLocal({ setupRequired: atual.setupRequired, user: atual.user, campanhas })
    setEstado((s) => ({ ...s, campanhas }))
  }, [])

  /* Logout (contrato §4.9): só depois do 204 o cliente limpa sessão/cache/fila. Falha de rede/5xx/429
     lança para a tela mostrar «Nada mudou. Tente de novo.» — nada é limpo. */
  const sair = useCallback(async () => {
    const uid = ref.current.user?.id
    /* F-13/PU-60: com mestral.push.id presente, o logout leva { pushId } e o servidor
       revoga ESTA assinatura na mesma requisição (sempre 204). Se o logout falhar
       (rede/5xx/429), nada muda — nem a assinatura nem as chaves locais. */
    const pushId = lerPushId()
    await api('/api/auth/logout', { method: 'POST', body: pushId ? { pushId } : undefined, noAuthRedirect: true })
    limparLocal(uid)
    /* depois do 204: desassina localmente (best-effort) e apaga as chaves mestral.push.* */
    try { await limparPushLocal({ desinscrever: true }) } catch { /* ignora */ }
    try { limparSessaoLocal() } catch { /* ignora */ }
    setEstado((s) => ({ ...s, user: null, campanhas: [], offlineBoot: false, sessaoExpirada: false }))
  }, [limparLocal])

  /* Exclusão da própria conta: o servidor já limpou o cookie; esquece a sessão local sem chamar logout. */
  const esquecerSessao = useCallback(() => {
    const uid = ref.current.user?.id
    limparLocal(uid)
    /* excluir a conta: cleanup local do push depois do 2xx (cascata no servidor) */
    try { limparPushLocal({ desinscrever: true }) } catch { /* ignora */ }
    try { limparSessaoLocal() } catch { /* ignora */ }
    setEstado((s) => ({ ...s, setupRequired: false, user: null, campanhas: [], erro: null, offlineBoot: false, sessaoExpirada: false }))
  }, [limparLocal])

  const valor = useMemo(() => ({
    ...estado,
    online,
    entrar,
    sair,
    esquecerSessao,
    definirCampanhas,
    carregarCampanhas,
    recarregar: iniciar,
    definirUsuario: (user) => setEstado((s) => ({ ...s, user })),
  }), [estado, online, entrar, sair, esquecerSessao, definirCampanhas, carregarCampanhas, iniciar])

  return <AuthCtx.Provider value={valor}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth fora do AuthProvider')
  return ctx
}
