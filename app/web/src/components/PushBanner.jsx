import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from './ui.jsx'
import { get } from '../api.js'
import * as P from '../push.js'

/* =====================================================================
   C73 · NP-02 — banner contextual de ativação (3 momentos)
     PM-1 Convites (após convite enviado) · PM-2 Combate (sua vez possível)
     PM-3 Caderno → Sessões (≥1 sessão marcada)
   role="region" + aria-labelledby; exatamente 2 botões; nada recebe foco na
   aparição e o banner não tem aria-live. Aparece uma vez por aparelho
   (grava mestral.push.visto.<momento>='1' na 1ª exibição) e nunca com
   permissão negada, ativou='1' ou configurado:false.
   ===================================================================== */

function focarInicioDoConteudo() {
  try {
    const h1 = document.querySelector('.app-col h1, main h1')
    if (!h1) return
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
    h1.focus({ preventScroll: true })
  } catch { /* ignora */ }
}

export function PushBanner({ momento, ativo = true, onAtivado }) {
  const def = P.MOMENTOS[momento] || P.MOMENTOS['PM-2']
  const [estado, setEstado] = useState('oculto') /* oculto | visivel | bloqueado */
  const [dados, setDados] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [aberto, setAberto] = useState(false)
  const [alerta, setAlerta] = useState(null) /* { texto, retry? } */
  const [espera, setEspera] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [alertaPrefs, setAlertaPrefs] = useState(null) /* avisos ativos, PUT /prefs falhou (só o PUT) */
  const btnDesbloqRef = useRef(null)
  const querFocoBloqueado = useRef(false)

  useEffect(() => {
    if (!ativo || !momento) return undefined
    if (estado !== 'oculto') return undefined
    if (P.lerAtivou() || P.lerDispensado() || P.lerVisto(momento)) return undefined
    if (P.detectarSuporte() !== 'ok') return undefined
    if (P.lerPermissao() === 'denied') return undefined
    let vivo = true
    get('/api/push/status')
      .then((st) => {
        if (!vivo || !st || st.configurado !== true || !st.vapidPublicKey) return
        P.marcarVisto(momento)
        setDados(st)
        setEstado('visivel')
      })
      .catch(() => { /* sem status: não aparece */ })
    return () => { vivo = false }
  }, [ativo, momento, estado])

  useEffect(() => {
    if (estado !== 'bloqueado' || !querFocoBloqueado.current) return
    querFocoBloqueado.current = false
    try { btnDesbloqRef.current?.focus?.() } catch { /* ignora */ }
  }, [estado])

  useEffect(() => {
    if (espera <= 0) return undefined
    const t = setTimeout(() => setEspera((s) => (s <= 1 ? 0 : s - 1)), 1000)
    return () => clearTimeout(t)
  }, [espera])

  const tratarErro = useCallback((erro, retry, alvo) => {
    if (erro && (erro.code === 'too_many_requests' || erro.status === 429)) {
      const n = erro.retryAfter || 60
      setEspera(n)
      setAlerta({ texto: P.taxaMsg(n), retry: null })
    } else if (erro && (erro.offline || erro.status === 0)) {
      setAlerta({ texto: P.TEXTOS.ativarOffline, retry: null })
    } else if (alvo) {
      setAlerta({ texto: P.TEXTOS.prefsFalhou, alvo, retry })
    } else {
      setAlerta({ texto: P.TEXTOS.ativarFalhou, retry })
    }
  }, [])

  async function tentarSalvarPrefs(alvo) {
    if (ocupado || espera > 0) return
    setOcupado(true); setAlerta(null)
    try {
      await P.salvarPrefs(alvo)
      P.gravarAtivou()
      setAlertaPrefs(null) /* REV35-06: o alerta de prefs-falhou sai quando o PUT finalmente salva */
      setEstado('oculto')
      setFeedback(P.TEXTOS.ativado)
      focarInicioDoConteudo()
      try { onAtivado?.() } catch { /* ignora */ }
    } catch (err) {
      tratarErro(err, () => tentarSalvarPrefs(alvo), alvo)
    } finally { setOcupado(false) }
  }

  /* [Ativar avisos] — requestPermission() é a 1ª instrução de P.ativar (mesma tarefa do clique) */
  async function ativarPeloBanner() {
    if (ocupado || espera > 0) return
    setOcupado(true); setAlerta(null); setFeedback('')
    const prefsAtuais = (dados && dados.prefs) || null
    const r = await P.ativar({
      tipoDoMomento: def.tipo,
      prefsAtuais,
      vapidPublicKey: (dados && dados.vapidPublicKey) || null,
      suporte: P.detectarSuporte(),
    })
    setOcupado(false)
    if (r.resultado === 'ativo') {
      P.gravarAtivou()
      setEstado('oculto')
      setAberto(false)
      setFeedback(P.TEXTOS.ativado)
      focarInicioDoConteudo()
      try { onAtivado?.() } catch { /* ignora */ }
    } else if (r.resultado === 'negado') {
      querFocoBloqueado.current = true
      setEstado('bloqueado')
    } else if (r.resultado === 'fechou') {
      /* fechou o prompt sem escolher: o banner continua nesta visita, nada muda */
    } else if (r.resultado === 'prefs-falhou') {
      const alvo = { convites: false, vez: false, sessao: false, [def.tipo]: true, ...(prefsAtuais || {}) }
      alvo[def.tipo] = true
      P.gravarAtivou()
      setEstado('oculto')
      setFeedback(P.TEXTOS.ativado)
      // O banner sai (avisos ativos) mas o PUT falhou: o alerta aparece no lugar com [Tentar de novo]
      setEstadoAlertaPrefs(alvo)
      /* REV35-03: o botão focado foi desmontado com o banner — devolve o foco ao conteúdo */
      focarInicioDoConteudo()
    } else if (r.resultado === 'indisponivel') {
      /* REV35-17: clique sem feedback quando falta vapidPublicKey no status */
      setAlerta({ texto: P.TEXTOS.indisponivel, retry: null })
    } else if (r.resultado === 'sem-suporte') {
      /* REV35-17: suporte sumiu entre o status e o clique */
      setAlerta({ texto: P.TEXTOS.semSuporte, retry: null })
    } else if (r.resultado === 'erro') {
      tratarErro(r.erro, ativarPeloBanner)
    }
  }

  /* avisos ativos (banner saiu) mas prefs não salvaram (PUT só) */
  function setEstadoAlertaPrefs(alvo) {
    setAlertaPrefs({ alvo })
    setFeedback('')
  }

  function agoraNao() {
    P.gravarDispensado()
    setEstado('oculto')
    setAlerta(null)
    setAberto(false)
    /* o botão focado é desmontado com o banner: foco vai ao conteúdo, nunca ao body */
    focarInicioDoConteudo()
  }

  function entendi() {
    P.gravarDispensado()
    setEstado('oculto')
    setAlerta(null)
    setAberto(false)
    focarInicioDoConteudo()
  }

  async function verificarDesbloqueio() {
    if (ocupado) return
    const p = P.lerPermissao()
    if (p === 'granted') {
      setAberto(false)
      await ativarPeloBanner()
    } else if (p === 'denied') {
      setAlerta({ texto: P.TEXTOS.aindaBloqueado, retry: null })
    } else {
      setAlerta({ texto: P.TEXTOS.aindaNaoLiberou, retry: null })
    }
  }

  function aoTeclar(ev) {
    if (ev.key === 'Escape' && aberto) {
      ev.preventDefault()
      setAberto(false)
      try { btnDesbloqRef.current?.focus?.() } catch { /* ignora */ }
    }
  }

  const ocupadoGeral = ocupado || espera > 0

  return (
    <>
      {alertaPrefs ? (
        <div className="ms-alerta ms-alerta--auth ms-alerta--status push-alerta push-banner-erro" role="alert" aria-atomic="true">
          <Icon n="alerta" s={20} />
          <div className="ms-alerta__corpo">
            <p className="ms-alerta__texto ms-alerta__texto--unico">{P.TEXTOS.prefsFalhou}</p>
            <div className="ms-alerta__acao">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => tentarSalvarPrefs(alertaPrefs.alvo)} disabled={ocupadoGeral}>Tentar de novo</button>
            </div>
          </div>
        </div>
      ) : null}

      {estado === 'visivel' ? (
        <section className="push-banner" role="region" aria-labelledby="push-pm-t" data-pm={momento}>
          <div className="push-banner__corpo">
            <h2 className="push-banner__titulo" id="push-pm-t">{def.titulo}</h2>
            <p className="push-banner__texto">{def.frase}</p>
          </div>
          <div className="push-banner__acoes">
            <button
              type="button"
              className="ms-btn ms-btn--primario ms-btn--48 push-banner__primario"
              aria-label="Ativar avisos neste aparelho"
              aria-busy={ocupado || undefined}
              onClick={ativarPeloBanner}
              disabled={ocupadoGeral}
            >
              {alerta && alerta.retry ? 'Tentar de novo' : 'Ativar avisos'}
            </button>
            <button
              type="button"
              className="ms-btn ms-btn--terciario push-banner__secundario"
              aria-label="Agora, não — não perguntar de novo neste aparelho"
              onClick={agoraNao}
            >
              Agora não
            </button>
          </div>
          {alerta ? (
            <div className="ms-alerta ms-alerta--auth ms-alerta--status push-alerta push-banner-erro" role="alert" aria-atomic="true">
              <Icon n="alerta" s={20} />
              <div className="ms-alerta__corpo">
                <p className="ms-alerta__texto ms-alerta__texto--unico">{alerta.texto}</p>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {estado === 'bloqueado' ? (
        <div className="push-banner push-banner--bloqueado" role="alert" aria-labelledby="push-pm-t" data-pm={momento}>
          <div className="push-banner__corpo">
            <p className="push-banner__titulo" id="push-pm-t">{P.TEXTOS.estadoD}</p>
          </div>
          <div className="push-banner__acoes">
            <button
              type="button"
              className="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn"
              id="push-desbloq-b"
              ref={btnDesbloqRef}
              aria-expanded={aberto ? 'true' : 'false'}
              aria-controls="push-desbloq-p"
              onClick={() => setAberto((a) => !a)}
            >
              Como desbloquear<span className="push-seta" aria-hidden="true"><Icon n="seta-baixo" s={18} /></span>
            </button>
          </div>
          {alerta ? <p className="ap-nota push-banner-erro" aria-live="off">{alerta.texto}</p> : null}
          <div className="push-desbloq__painel" id="push-desbloq-p" role="region" aria-labelledby="push-desbloq-b" hidden={!aberto} onKeyDown={aoTeclar}>
            <p className="ap-p">{P.instrucaoDesbloqueio()}</p>
            <div className="push-desbloq__acoes">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={verificarDesbloqueio} disabled={ocupadoGeral}>Já desbloqueei, verificar</button>
              <button type="button" className="ms-btn ms-btn--terciario" onClick={entendi}>Entendi</button>
            </div>
          </div>
        </div>
      ) : null}

      <p className="push-feedback push-banner-feedback" role="status" aria-live="polite" aria-atomic="true">{feedback}</p>
    </>
  )
}

export default PushBanner
