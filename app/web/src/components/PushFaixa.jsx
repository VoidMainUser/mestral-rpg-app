import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui.jsx'
import * as P from '../push.js'

/* devolve o foco ao conteúdo quando a faixa some (REV35-04 — nunca o body) */
function focarInicioDoConteudo() {
  try {
    const h1 = document.querySelector('.app-col h1, main h1, h1')
    if (!h1) return
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
    h1.focus({ preventScroll: true })
  } catch { /* ignora */ }
}

/* =====================================================================
   C75 · NP-05 — faixa «Este aparelho parou de receber avisos.» (na campanha)
   Aparece em qualquer /c/:id/* quando ativou='1' e a re-sincronização do boot
   falhou (faixa 'parou'), ou na variante bloqueada quando ativou='1' e a
   permissão virou denied (sem [Reativar] — [Como desbloquear] + [Entendi]).
   role="status" (não interrompe); [×] dispensa só nesta sessão.
   ===================================================================== */

export function PushFaixa() {
  const [faixa, setFaixa] = useState(() => P.lerFaixaPush())
  const [ativou, setAtivou] = useState(() => P.lerAtivou())
  const [permissao, setPermissao] = useState(() => P.lerPermissao())
  const [fechada, setFechada] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [aberto, setAberto] = useState(false)
  const [alerta, setAlerta] = useState('')
  const [reativado, setReativado] = useState(false)
  const btnDesbloqRef = useRef(null)

  useEffect(() => P.assinarFaixaPush(setFaixa), [])

  useEffect(() => {
    const aoMudar = () => {
      if (typeof document !== 'undefined' && document.visibilityState && document.visibilityState !== 'visible') return
      setAtivou(P.lerAtivou())
      setPermissao(P.lerPermissao())
    }
    document.addEventListener('visibilitychange', aoMudar)
    window.addEventListener('online', aoMudar)
    return () => {
      document.removeEventListener('visibilitychange', aoMudar)
      window.removeEventListener('online', aoMudar)
    }
  }, [])

  useEffect(() => {
    if (!aberto) return undefined
    const onKey = (ev) => {
      if (ev.key !== 'Escape') return
      setAberto(false)
      try { btnDesbloqRef.current?.focus?.() } catch { /* ignora */ }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [aberto])

  /* o estado do módulo também vale: no boot a faixa pode ligar antes do efeito
     deste componente rodar (corrida entre a sincronização e o primeiro render) */
  const faixaEfetiva = faixa || P.lerFaixaPush()
  const bloqueado = ativou && permissao === 'denied'
  const parou = ativou && faixaEfetiva === 'parou'
  const visivel = !fechada && (bloqueado || parou)
  if (!visivel) {
    return reativado ? (
      <div className="app-banner ms-banner ms-banner--sucesso push-faixa" role="status" data-banner="push-reativado">
        <Icon n="check" s={18} />
        <div className="ms-banner__corpo">{P.TEXTOS.reativado}</div>
      </div>
    ) : null
  }

  async function reativar() {
    if (ocupado) return
    setOcupado(true); setAlerta('')
    const r = await P.reativar()
    setOcupado(false)
    if (r.resultado === 'reativado') {
      setReativado(true)
      setAlerta('')
      /* REV35-04: o [Reativar] focado é desmontado com a faixa — foco ao conteúdo */
      setTimeout(focarInicioDoConteudo, 0)
      return
    }
    if (r.resultado === 'bloqueado') { setPermissao('denied'); return }
    if (r.resultado === 'expirado') return
    if (r.erro && (r.erro.offline || r.erro.status === 0)) { setAlerta(P.TEXTOS.ativarOffline); return }
    setAlerta(P.TEXTOS.reativarFalhou)
  }

  /* variante bloqueada: [Já desbloqueei, verificar] relê a permissão (sem pedir de novo) */
  async function verificarDesbloqueio() {
    if (ocupado) return
    const p = P.lerPermissao()
    setPermissao(p)
    if (p === 'granted') { await reativar(); return }
    if (p === 'denied') { setAlerta(P.TEXTOS.aindaBloqueado); return }
    setAlerta(P.TEXTOS.aindaNaoLiberou)
  }

  function fechar() {
    setFechada(true)
    setAberto(false)
    setAlerta('')
    /* REV35-04: quem fechou (× / Entendi) perde o foco junto com a faixa */
    setTimeout(focarInicioDoConteudo, 0)
  }

  if (bloqueado) {
    return (
      <div className="app-banner ms-banner ms-banner--aviso push-faixa push-faixa--bloqueada" role="status" data-banner="push-bloqueado">
        <Icon n="alerta" s={18} />
        <div className="ms-banner__corpo">{P.TEXTOS.estadoD}</div>
        <div className="ms-banner__acoes">
          <button
            type="button"
            className="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn"
            id="push-faixa-desbloq"
            ref={btnDesbloqRef}
            aria-expanded={aberto ? 'true' : 'false'}
            aria-controls="push-faixa-painel"
            onClick={() => setAberto((a) => !a)}
          >
            Como desbloquear<span className="push-seta" aria-hidden="true"><Icon n="seta-baixo" s={18} /></span>
          </button>
          <button type="button" className="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso" onClick={fechar}><Icon n="x" s={20} /></button>
        </div>
        <div className="push-desbloq__painel" id="push-faixa-painel" role="region" aria-labelledby="push-faixa-desbloq" hidden={!aberto}>
          <p className="ap-p">{P.instrucaoDesbloqueio()}</p>
          {alerta ? <p className="ap-nota push-faixa__erro" role="alert">{alerta}</p> : null}
          <div className="push-desbloq__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={verificarDesbloqueio} disabled={ocupado}>Já desbloqueei, verificar</button>
            <button type="button" className="ms-btn ms-btn--terciario" onClick={fechar}>Entendi</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-banner ms-banner ms-banner--aviso push-faixa" role="status" data-banner="push-reativar">
      <Icon n="alerta" s={18} />
      <div className="ms-banner__corpo">
        Este aparelho parou de receber avisos.
        {alerta ? <span className="ap-nota push-faixa__erro" role="alert"> {alerta}</span> : null}
      </div>
      <div className="ms-banner__acoes">
        <button
          type="button"
          className="ms-btn ms-btn--secundario push-faixa__reativar"
          aria-label="Reativar avisos neste aparelho"
          aria-busy={ocupado || undefined}
          aria-disabled={ocupado ? 'true' : undefined}
          onClick={reativar}
        >
          Reativar
        </button>
        <button type="button" className="ms-btn ms-btn--icone ms-btn--terciario push-faixa__fechar" aria-label="Fechar aviso" onClick={fechar}><Icon n="x" s={20} /></button>
      </div>
    </div>
  )
}

export default PushFaixa
