import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api, get, limparCacheLocal } from '../api.js'
import { limparFila } from '../outbox.js'
import { limparAjudaLocal } from '../help.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [estado, setEstado] = useState({ carregando: true, setupRequired: true, user: null, campanhas: [], erro: null })
  const ref = useRef(estado)
  ref.current = estado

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

  // sessão expirada (401 em qualquer chamada): volta para /entrar lembrando de onde estava
  useEffect(() => {
    const on401 = () => {
      if (!ref.current.user) return
      const p = window.location.pathname
      setEstado((s) => ({ ...s, user: null, campanhas: [] }))
      if (p !== '/entrar') {
        const voltar = p + window.location.search
        window.history.replaceState(null, '', '/entrar?motivo=sessao&voltar=' + encodeURIComponent(voltar))
        window.dispatchEvent(new CustomEvent('mestral:navegar'))
      }
    }
    window.addEventListener('mestral:nao-autorizado', on401)
    return () => window.removeEventListener('mestral:nao-autorizado', on401)
  }, [])
  const definirCampanhas = useCallback((campanhas) => setEstado((s) => ({ ...s, campanhas })), [])

  const sair = useCallback(async () => {
    const uid = ref.current.user?.id
    try { await api('/api/auth/logout', { method: 'POST', noAuthRedirect: true }) } catch { /* idempotente */ }
    limparCacheLocal(uid)
    limparFila()
    limparAjudaLocal(uid)
    try { window.postMessage ? null : null } catch { /* ignora */ }
    try { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHES' }) } catch { /* ignora */ }
    setEstado((s) => ({ ...s, user: null, campanhas: [] }))
  }, [])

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
