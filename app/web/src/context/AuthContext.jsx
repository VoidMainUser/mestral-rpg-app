import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api, get, limparCacheLocal } from '../api.js'
import { limparFila, limparFilaLegada } from '../outbox.js'
import { limparAjudaLocal } from '../help.js'
import { limparCachesSW } from '../pwa.js'
import { useToast } from '../components/ui.jsx'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ carregando: true, setupRequired: true, user: null, campanhas: [], erro: null })
  const ref = useRef(estado)
  ref.current = estado
  const toast = useToast()

  /* Limpeza local de sessão (logout explícito e expiração/401 — S-07/B6):
     cache de leitura do usuário, fila offline, ajuda, fila legada global e caches do SW. */
  const limparLocal = useCallback((uid) => {
    try { limparCacheLocal(uid) } catch { /* ignora */ }
    try { limparFila(uid); limparFilaLegada() } catch { /* ignora */ }
    try { limparAjudaLocal(uid) } catch { /* ignora */ }
    try { limparCachesSW() } catch { /* ignora */ }
  }, [])

  const carregarCampanhas = useCallback(async () => {
    try {
      const data = await get('/api/campaigns')
      setEstado((s) => ({ ...s, campanhas: data.campaigns || [] }))
      return data.campaigns || []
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
      setEstado({ carregando: false, setupRequired: !!st.setupRequired, user, campanhas, erro: null })
    } catch (err) {
      setEstado({ carregando: false, setupRequired: true, user: null, campanhas: [], erro: err })
    }
  }, [])

  useEffect(() => { iniciar() }, [iniciar])

  const entrar = useCallback(async (user) => {
    setEstado((s) => ({ ...s, setupRequired: false, user }))
    // carrega as campanhas antes de navegar: o guard depende do papel em cada campanha
    try {
      const data = await get('/api/campaigns', { noAuthRedirect: true })
      setEstado((s) => ({ ...s, campanhas: data.campaigns || [] }))
    } catch { /* o guard leva para /campanhas */ }
  }, [])

  // sessão expirada (401 em qualquer chamada): limpa o aparelho e volta para /entrar lembrando de onde estava
  useEffect(() => {
    const on401 = () => {
      const u = ref.current.user
      if (!u) return
      limparLocal(u.id)
      const p = window.location.pathname
      setEstado((s) => ({ ...s, user: null, campanhas: [] }))
      toast('Sua sessão expirou.', { tipo: 'info' })
      if (p !== '/entrar') {
        const voltar = p + window.location.search
        window.history.replaceState(null, '', '/entrar?motivo=sessao&voltar=' + encodeURIComponent(voltar))
        window.dispatchEvent(new CustomEvent('mestral:navegar'))
      }
    }
    window.addEventListener('mestral:nao-autorizado', on401)
    return () => window.removeEventListener('mestral:nao-autorizado', on401)
  }, [limparLocal, toast])
  const definirCampanhas = useCallback((campanhas) => setEstado((s) => ({ ...s, campanhas })), [])

  const sair = useCallback(async () => {
    const uid = ref.current.user?.id
    try { await api('/api/auth/logout', { method: 'POST', noAuthRedirect: true }) } catch { /* idempotente */ }
    limparLocal(uid)
    setEstado((s) => ({ ...s, user: null, campanhas: [] }))
  }, [limparLocal])

  const valor = useMemo(() => ({
    ...estado,
    entrar,
    sair,
    definirCampanhas,
    carregarCampanhas,
    recarregar: iniciar,
    definirUsuario: (user) => setEstado((s) => ({ ...s, user })),
  }), [estado, entrar, sair, definirCampanhas, carregarCampanhas, iniciar])

  return <AuthCtx.Provider value={valor}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth fora do AuthProvider')
  return ctx
}
