import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api, get, limparCacheLocal, guardarSessaoLocal, lerSessaoLocal, limparSessaoLocal } from '../api.js'
import { limparFila, limparFilaLegada, lerFila } from '../outbox.js'
import { limparAjudaLocal } from '../help.js'
import { limparCachesSW } from '../pwa.js'
import { useToast } from '../components/ui.jsx'

const AuthCtx = createContext(null)
const SEM_PROVEDORES = Object.freeze({ google: false, email: false })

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
  const [estado, setEstado] = useState({ carregando: true, setupRequired: false, user: null, campanhas: [], erro: null, offlineBoot: false, providers: SEM_PROVEDORES })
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
      const data = await get('/api/campaigns')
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
      const st = await get('/api/auth/status', { noAuthRedirect: true })
      let user = null
      let campanhas = []
      if (!st.setupRequired) {
        try {
          const me = await get('/api/auth/me', { noAuthRedirect: true })
          user = me.user
          const cs = await get('/api/campaigns', { noAuthRedirect: true })
          campanhas = cs.campaigns || []
        } catch (err) {
          if (err.status !== 401) throw err
        }
      }
      const providers = provedores(st)
      guardarSessaoLocal({ setupRequired: !!st.setupRequired, user, campanhas })
      setEstado({ carregando: false, setupRequired: !!st.setupRequired, user, campanhas, erro: null, offlineBoot: false, providers })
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
      setEstado((s) => ({ ...s, carregando: false, setupRequired: false, user: null, campanhas: [], erro: err, offlineBoot: false }))
    }
  }, [])

  useEffect(() => { iniciar() }, [iniciar])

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
    setEstado((s) => ({ ...s, setupRequired: false, user, erro: null, offlineBoot: false }))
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
      setEstado((s) => ({ ...s, user: null, campanhas: [] }))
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

  const definirCampanhas = useCallback((campanhas) => {
    const atual = ref.current
    guardarSessaoLocal({ setupRequired: atual.setupRequired, user: atual.user, campanhas })
    setEstado((s) => ({ ...s, campanhas }))
  }, [])

  /* Logout (contrato §4.9): só depois do 204 o cliente limpa sessão/cache/fila. Falha de rede/5xx/429
     lança para a tela mostrar «Nada mudou. Tente de novo.» — nada é limpo. */
  const sair = useCallback(async () => {
    const uid = ref.current.user?.id
    await api('/api/auth/logout', { method: 'POST', noAuthRedirect: true })
    limparLocal(uid)
    try { limparSessaoLocal() } catch { /* ignora */ }
    setEstado((s) => ({ ...s, user: null, campanhas: [], offlineBoot: false }))
  }, [limparLocal])

  /* Exclusão da própria conta: o servidor já limpou o cookie; esquece a sessão local sem chamar logout. */
  const esquecerSessao = useCallback(() => {
    const uid = ref.current.user?.id
    limparLocal(uid)
    try { limparSessaoLocal() } catch { /* ignora */ }
    setEstado((s) => ({ ...s, setupRequired: false, user: null, campanhas: [], erro: null, offlineBoot: false }))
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
