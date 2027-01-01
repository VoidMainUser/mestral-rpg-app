import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Icon, Link } from './ui.jsx'
import { get, put } from '../api.js'
import { instrucoesInstalacao } from '../pwa.js'
import * as P from '../push.js'

/* =====================================================================
   C77 · NP-01 — bloco «Notificações» em Sua conta (entre «Senha» e «Sair»)
   Estados A–I (ux\26-push\02 §2 e ux\27-push-ui\02 §2.1):
     A  permissão default, sem este aparelho  → interruptor pede a permissão
     B  granted + este aparelho ativo          → interruptor ligado, tipos = prefs
     C  granted sem este aparelho              → «Ligue para voltar a receber.»
     D  permissão denied                       → bloqueado + [Como desbloquear]
     E  sem suporte / contexto inseguro        → informativo curto
     F  iPhone/iPad sem o app instalado        → informativo com instrução
     G  configurado:false (sem VAPID)          → indisponível
     H  carregando o /api/push/status          → esqueleto + role=status
     I  erro/offline/429 na carga              → alerta + [Tentar de novo]
   Regras: UMA região role=status (feedback transitório, esvazia em ~8 s) e
   UMA linha persistente NÃO-live (#conta-notif-estado, aria-describedby do
   interruptor). O interruptor-mestre é o ÚNICO controle em A — não existe
   botão «Ativar notificações neste aparelho». ===================================================================== */

const MSG_CARREGANDO = 'Carregando notificações'

export function Notificacoes() {
  const [fase, setFase] = useState('carregando')
  const [dados, setDados] = useState(null)
  const [erroCarga, setErroCarga] = useState(null)
  const [permissao, setPermissao] = useState(() => P.lerPermissao())
  const [suporte, setSuporte] = useState(() => P.detectarSuporte())
  const [ocupado, setOcupado] = useState(false)
  const [salvando, setSalvando] = useState(null)
  const [feedback, setFeedback] = useState({ texto: '', n: 0 })
  const [alerta, setAlerta] = useState(null) // { texto, retry?, alvo?, veioDeNegacao? }
  const [aberto, setAberto] = useState(false)
  const [espera, setEspera] = useState(0)
  const [veioDeNegacao, setVeioDeNegacao] = useState(false)
  const [faixaPush, setFaixaPush] = useState(() => P.lerFaixaPush())
  const btnDesbloqRef = useRef(null)
  const mestreRef = useRef(null)
  const tituloRef = useRef(null)

  const fb = useCallback((texto) => setFeedback((f) => ({ texto, n: f.n + 1 })), [])

  const carregar = useCallback(async (silencioso = false) => {
    if (!silencioso) { setFase('carregando'); setErroCarga(null) }
    try {
      /* FIX-R3(B): 401 no GET do bloco é LOCAL — não dispara o logout global
         (só a sessão principal, /api/auth/me, faz isso). Usuário stubado/inválido:
         o bloco some (fase 'oculto'). */
      const st = await get('/api/push/status', { noAuthRedirect: true })
      setDados(st && typeof st === 'object' ? st : null)
      setFase('pronto')
      setErroCarga(null)
      return st
    } catch (err) {
      if (err && err.status === 401) { setFase('oculto'); return null }
      if (silencioso) return null
      if (err && err.code === 'too_many_requests') { setEspera(err.retryAfter || 60); setErroCarga('rate') }
      else if (err && (err.offline || err.status === 0)) setErroCarga('offline')
      else setErroCarga('http')
      setFase('erro')
      return null
    }
  }, [])

  useEffect(() => { carregar() }, [carregar])

  /* REV35-07: a faixa NP-05 é proibida em /conta (AC-448), então o bloco
     observa o estado do módulo: variante C + faixa 'parou' → alerta com
     TEXTOS.religarFalhou + [Tentar de novo] (handoff §5.2.1 passo 6). */
  useEffect(() => P.assinarFaixaPush((v) => setFaixaPush(v)), [])

  /* AC-452 (F-09): desbloqueou no navegador fora do app → ao voltar para a aba
     relê a permissão e troca D → C/A sem recarregar e SEM pedir de novo. */
  useEffect(() => {
    const aoVoltar = () => {
      if (typeof document === 'undefined' || document.visibilityState !== 'visible') return
      const p = P.lerPermissao()
      setPermissao((ant) => (ant !== p ? p : ant))
      setSuporte((ant) => {
        const agora = P.detectarSuporte()
        return ant !== agora ? agora : ant
      })
    }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => document.removeEventListener('visibilitychange', aoVoltar)
  }, [])

  /* feedback transitório esvazia em ~8 s */
  useEffect(() => {
    if (!feedback.texto) return undefined
    const t = setTimeout(() => setFeedback((f) => ({ ...f, texto: '' })), 8000)
    return () => clearTimeout(t)
  }, [feedback])

  /* contagem do 429 */
  useEffect(() => {
    if (espera <= 0) return undefined
    const t = setTimeout(() => setEspera((s) => (s <= 1 ? 0 : s - 1)), 1000)
    return () => clearTimeout(t)
  }, [espera])

  const configurado = !!(dados && dados.configurado === true)
  const total = (dados && dados.aparelhos && Number(dados.aparelhos.total)) || 0
  const itens = (dados && dados.aparelhos && dados.aparelhos.itens) || []
  const prefs = (dados && dados.prefs) || null
  const idLocal = P.lerId()
  const meuItem = idLocal ? itens.find((i) => i.id === idLocal) : null
  const esteAparelho = !!(meuItem && !meuItem.revogado)

  const variante = useMemo(() => {
    if (suporte === 'ios-sem-pwa') return 'F'
    if (suporte !== 'ok') return 'E'
    if (fase === 'carregando') return 'H'
    if (fase === 'erro') return 'I'
    if (!configurado) return 'G'
    if (permissao === 'denied') return 'D'
    if (permissao === 'granted' && esteAparelho) return 'B'
    if (permissao === 'granted') return 'C'
    return 'A'
  }, [suporte, fase, configurado, permissao, esteAparelho])

  const bloqueado = variante === 'D'
  const vive = variante === 'A' || variante === 'B' || variante === 'C' || variante === 'D'
  const tiposHabilitados = vive && !bloqueado && prefs !== null && total > 0
  const notaTipos = vive && !bloqueado && total === 0
  /* REV35-06: B com prefs:null é ESTADO (não só transição) — reabrir /conta
     precisa mostrar o alerta de AC-414 + [Tentar de novo] derivado do estado */
  const prefsSemSalvar = variante === 'B' && prefs === null
  /* REV35-07: reparo do boot falhou (faixa 'parou') e o usuário está em /conta */
  const religarFalhou = variante === 'C' && faixaPush === 'parou'

  /* ---------- ações ---------- */
  function tratarErroAtivar(erro, retry) {
    if (erro && (erro.code === 'too_many_requests' || erro.status === 429)) {
      const n = erro.retryAfter || 60
      setEspera(n)
      setAlerta({ texto: P.taxaMsg(n), retry: null })
    } else if (erro && (erro.offline || erro.code === 'offline' || erro.status === 0)) {
      setAlerta({ texto: P.TEXTOS.ativarOffline, retry: null })
    } else {
      setAlerta({ texto: P.TEXTOS.ativarFalhou, retry })
    }
  }

  /* Ativar (A/C → B). Chamado direto do onClick — requestPermission fica na
     mesma tarefa do clique (P.ativar começa por ela quando a permissão é default). */
  async function ativarAgora() {
    if (ocupado || espera > 0) return
    setOcupado(true); setAlerta(null); setVeioDeNegacao(false); fb('')
    const r = await P.ativar({
      tipoDoMomento: null,
      prefsAtuais: prefs,
      vapidPublicKey: (dados && dados.vapidPublicKey) || null,
      suporte,
    })
    setOcupado(false)
    if (r.resultado === 'ativo') {
      setPermissao('granted')
      await carregar(true)
      fb(P.TEXTOS.ativado)
    } else if (r.resultado === 'negado') {
      setPermissao('denied')
      setVeioDeNegacao(true)
      setAlerta(null)
    } else if (r.resultado === 'fechou') {
      fb(P.TEXTOS.fechouPrompt)
    } else if (r.resultado === 'prefs-falhou') {
      setPermissao('granted')
      await carregar(true)
      setAlerta({ texto: P.TEXTOS.prefsFalhou, alvo: { convites: true, vez: true, sessao: true }, retry: () => tentarSalvarPrefs({ convites: true, vez: true, sessao: true }) })
    } else if (r.resultado === 'indisponivel') {
      /* REV35-17: sem vapidPublicKey o clique não pode ficar mudo (AC-401) */
      setAlerta({ texto: P.TEXTOS.indisponivel, retry: null })
    } else if (r.resultado === 'sem-suporte') {
      /* REV35-17: o suporte mudou entre abrir e clicar → o bloco vira E/F */
      setSuporte(r.suporte || P.detectarSuporte())
    } else if (r.resultado === 'erro') {
      tratarErroAtivar(r.erro, ativarAgora)
    }
  }

  async function tentarSalvarPrefs(alvo) {
    if (ocupado || espera > 0) return
    setOcupado(true); setAlerta(null)
    try {
      const novo = await P.salvarPrefs(alvo)
      await carregar(true)
      setDados((d) => (d ? { ...d, prefs: novo } : d))
      fb(P.TEXTOS.ativado)
    } catch (err) {
      if (err && (err.code === 'too_many_requests' || err.status === 429)) {
        const n = err.retryAfter || 60
        setEspera(n)
        setAlerta({ texto: P.taxaMsg(n), alvo, retry: () => tentarSalvarPrefs(alvo) })
      } else if (err && err.status === 401) {
        /* global */
      } else {
        setAlerta({ texto: P.TEXTOS.prefsFalhou, alvo, retry: () => tentarSalvarPrefs(alvo) })
      }
    } finally { setOcupado(false) }
  }

  /* REV35-07 · religa o aparelho pela própria conta (o reparo do boot falhou;
     a faixa NP-05 não vive em /conta) — sem prompt: a permissão já é granted */
  async function religar() {
    if (ocupado || espera > 0) return
    setOcupado(true); setAlerta(null)
    try {
      const r = await P.reativar()
      if (r.resultado === 'reativado') {
        await carregar(true)
        fb(P.TEXTOS.reativado)
      } else if (r.resultado === 'bloqueado') {
        setPermissao('denied')
      } else if (r.resultado === 'expirado') {
        /* 401: fluxo global */
      } else if (r.resultado === 'indisponivel') {
        setAlerta({ texto: P.TEXTOS.indisponivel })
      } else if (r.erro && (r.erro.code === 'too_many_requests' || r.erro.status === 429)) {
        const n = r.erro.retryAfter || 60
        setEspera(n)
        setAlerta({ texto: P.taxaMsg(n), retry: null })
      } else if (r.erro && (r.erro.offline || r.erro.status === 0)) {
        setAlerta({ texto: P.TEXTOS.ativarOffline, retry: religar })
      } else {
        setAlerta({ texto: P.TEXTOS.religarFalhou, retry: religar })
      }
    } catch (err) {
      setAlerta({ texto: P.TEXTOS.religarFalhou, retry: religar })
    } finally { setOcupado(false) }
  }

  async function desativarAqui() {
    if (ocupado || espera > 0) return
    setOcupado(true); setAlerta(null); fb('')
    const r = await P.desativarEste()
    setOcupado(false)
    if (r.resultado === 'rate') {
      const n = (r.erro && r.erro.retryAfter) || 60
      setEspera(n)
      setAlerta({ texto: P.taxaMsg(n), retry: null })
      await carregar(true)
      return
    }
    if (r.resultado === 'expirado') return /* 401: fluxo global */
    fb(r.pendente ? P.TEXTOS.desativadoPendente : P.TEXTOS.desativado)
    await carregar(true)
  }

  async function alternarAqui() {
    if (bloqueado || ocupado || espera > 0) return
    if (variante === 'B') { await desativarAqui(); return }
    if (variante === 'A' || variante === 'C') await ativarAgora()
  }

  async function alternarTipo(id) {
    if (!tiposHabilitados || salvando || ocupado || espera > 0) return
    const alvo = {
      convites: !!(prefs && prefs.convites),
      vez: !!(prefs && prefs.vez),
      sessao: !!(prefs && prefs.sessao),
      [id]: !(prefs && prefs[id]),
    }
    setSalvando(id); setAlerta(null)
    try {
      const r = await put('/api/push/prefs', alvo)
      setDados((d) => (d ? { ...d, prefs: (r && r.prefs) || alvo } : d))
      const curto = (P.TIPOS.find((t) => t.id === id) || {}).curto || id
      fb('«' + curto + '» ' + (alvo[id] ? 'ligado.' : 'desligado.'))
    } catch (err) {
      if (err && (err.code === 'too_many_requests' || err.status === 429)) {
        const n = err.retryAfter || 60
        setEspera(n)
        setAlerta({ texto: P.taxaMsg(n), retry: null })
      } else if (err && err.status === 401) {
        /* global */
      } else {
        setAlerta({ texto: P.TEXTOS.salvarFalhou, retry: null })
      }
    } finally { setSalvando(null) }
  }

  async function desativarOutrosAqui() {
    if (ocupado || espera > 0) return
    const keep = esteAparelho ? idLocal : null
    setOcupado(true); setAlerta(null); fb('')
    try {
      const r = await P.desativarOutros(keep)
      if (r.revogadas === 0) fb(P.TEXTOS.nenhumOutro)
      else fb(keep ? P.TEXTOS.desativadosOutros : P.TEXTOS.desativadosTodos)
      await carregar(true)
      /* REV35-02: a linha C78 some e leva junto o botão focado → o foco fica no bloco */
      focarSePerdido()
    } catch (err) {
      if (err && (err.code === 'too_many_requests' || err.status === 429)) {
        const n = err.retryAfter || 60
        setEspera(n)
        setAlerta({ texto: P.taxaMsg(n), retry: null })
      } else if (err && err.status === 401) {
        /* global */
      } else {
        setAlerta({ texto: P.TEXTOS.outrosFalhou, retry: null })
      }
    } finally { setOcupado(false) }
  }

  function alternarPainel() { setAberto((a) => !a) }

  async function verificarDesbloqueio() {
    if (ocupado) return
    const p = P.lerPermissao()
    setPermissao(p)
    if (p === 'granted') {
      setAberto(false)
      setVeioDeNegacao(false)
      await ativarAgora()
    } else if (p === 'denied') {
      setVeioDeNegacao(true)
      setAlerta({ texto: P.TEXTOS.aindaBloqueado })
    } else {
      setAlerta({ texto: P.TEXTOS.aindaNaoLiberou, retry: null })
    }
  }

  function aoTeclarPainel(ev) {
    if (ev.key === 'Escape' && aberto) {
      ev.preventDefault()
      setAberto(false)
      try { btnDesbloqRef.current?.focus?.() } catch { /* ignora */ }
    }
  }

  /* REV35-02: quando o controle focado é desmontado o navegador joga o foco no
     body — aqui ele volta para o switch mestre (ou para o h2 do bloco). */
  function focarSePerdido() {
    setTimeout(() => {
      try {
        const ativo = document.activeElement
        if (ativo && ativo !== document.body && document.body.contains(ativo)) return
        const destino = (mestreRef.current && document.body.contains(mestreRef.current))
          ? mestreRef.current
          : tituloRef.current
        if (destino) destino.focus({ preventScroll: true })
      } catch { /* ignora */ }
    }, 0)
  }

  const linhaEstado = variante === 'A' ? P.TEXTOS.estadoA
    : variante === 'B' ? P.TEXTOS.estadoB
      : variante === 'C' ? P.TEXTOS.estadoC
        : P.TEXTOS.estadoD

  const outrosQtd = esteAparelho ? Math.max(0, total - 1) : total
  const mostrarOutros = esteAparelho ? total > 1 : total > 0
  const textoOutros = esteAparelho
    ? (outrosQtd === 1 ? 'Você também recebe avisos em 1 outro aparelho.' : 'Você também recebe avisos em ' + outrosQtd + ' outros aparelhos.')
    : (outrosQtd === 1 ? 'Você recebe avisos em 1 aparelho.' : 'Você recebe avisos em ' + outrosQtd + ' aparelhos.')

  const ocupadoGeral = ocupado || espera > 0
  /* REV35-06: B com prefs:null — alerta + [Tentar de novo] derivados do estado
     (o alerta explícito da transição, quando existe, tem precedência) */
  const alertaPrefs = variante === 'B'
    ? ((alerta && alerta.alvo && alerta.retry)
      ? alerta
      : (prefsSemSalvar ? { texto: P.TEXTOS.prefsFalhou, retry: () => tentarSalvarPrefs({ convites: true, vez: true, sessao: true }) } : null))
    : null
  /* REV35-07: C com faixa 'parou' e sem outro alerta na memória */
  const alertaReligar = religarFalhou && !alerta ? { texto: P.TEXTOS.religarFalhou, retry: religar } : null
  const alertaGeral = (alerta && !alerta.alvo) ? alerta : alertaReligar

  /* FIX-R3(B): 401 no GET /api/push/status → o bloco não aparece (sem alerta próprio
     e sem disparar o logout global da sessão). */
  if (fase === 'oculto') return null

  return (
    <section className="conta-sec push-bloco" id="conta-notificacoes" aria-labelledby="conta-notif-t" data-variante={variante} data-testid="notificacoes">
      <h2 className="conta-sec__titulo" id="conta-notif-t" ref={tituloRef} tabIndex={-1}>Notificações</h2>

      {(variante === 'A' || variante === 'B' || variante === 'C' || variante === 'D' || variante === 'H') ? (
        <p className="ap-p push-apoio">{P.TEXTOS.apoio}</p>
      ) : null}

      {variante === 'H' ? (
        <div className="push-esqueleto" role="status" aria-busy="true" aria-label={MSG_CARREGANDO}>
          <p className="ap-p push-carregando">{MSG_CARREGANDO}</p>
          <span className="ms-esqueleto ms-esqueleto--texto" aria-hidden="true"></span>
          <span className="ms-esqueleto ms-esqueleto--texto-2" aria-hidden="true"></span>
        </div>
      ) : null}

      {variante === 'I' ? (
        <div className="ms-alerta ms-alerta--status push-alerta" role="alert" aria-atomic="true">
          <Icon n="alerta" s={20} />
          <div className="ms-alerta__corpo">
            <p className="ms-alerta__titulo">{erroCarga === 'offline' ? 'Sem conexão' : erroCarga === 'rate' ? 'Muitas tentativas' : 'Não consegui abrir suas notificações'}</p>
            <p className="ms-alerta__texto">
              {erroCarga === 'offline' ? 'Abrir as notificações precisa de conexão.'
                : erroCarga === 'rate' ? P.taxaMsg(espera || 60)
                  : 'Tente de novo em instantes.'}
            </p>
            <div className="ms-alerta__acao">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => carregar()} disabled={espera > 0}>
                {espera > 0 ? 'Aguarde ' + espera + ' s' : 'Tentar de novo'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {variante === 'E' ? (
        <div className="push-info">
          <p className="ap-p">{suporte === 'inseguro' ? P.TEXTOS.inseguro : P.TEXTOS.semSuporte}</p>
        </div>
      ) : null}

      {variante === 'F' ? (
        <div className="push-info">
          <p className="push-info__titulo">{P.TEXTOS.iosTitulo}</p>
          <p className="ap-p">As notificações só funcionam com o Mestral instalado na Tela de Início. {instrucoesInstalacao()} {P.TEXTOS.iosDepois}</p>
        </div>
      ) : null}

      {variante === 'G' ? (
        <div className="push-info">
          <p className="ap-p">{P.TEXTOS.indisponivel}</p>
        </div>
      ) : null}

      {vive ? (
        <>
          <div className="push-mestre">
            <button
              type="button"
              className="push-switch"
              id="conta-notif-mestre"
              ref={mestreRef}
              role="switch"
              aria-checked={variante === 'B' ? 'true' : 'false'}
              aria-describedby="conta-notif-estado"
              aria-busy={ocupado || undefined}
              aria-disabled={!bloqueado && ocupadoGeral ? 'true' : undefined}
              disabled={bloqueado}
              onClick={alternarAqui}
            >
              <span className="push-switch__rotulo">Receber notificações neste aparelho</span>
              <span className="ms-switch" aria-hidden="true"><span className="ms-switch__polegar"></span></span>
            </button>
            {!bloqueado ? <p className="push-este" id="conta-notif-estado">{linhaEstado}</p> : null}
          </div>

          {bloqueado ? (
            <>
              <div className={'ms-alerta ms-alerta--aviso ms-alerta--status push-alerta'} role={veioDeNegacao ? 'alert' : undefined} aria-atomic="true">
                <Icon n="alerta" s={20} />
                <div className="ms-alerta__corpo">
                  <p className="ms-alerta__texto ms-alerta__texto--unico push-este" id="conta-notif-estado">{P.TEXTOS.estadoD}</p>
                  <div className="ms-alerta__acao">
                    <button
                      type="button"
                      className="ms-btn ms-btn--secundario ms-btn--48 push-desbloq__btn"
                      id="push-desbloq-b"
                      ref={btnDesbloqRef}
                      aria-expanded={aberto ? 'true' : 'false'}
                      aria-controls="push-desbloq-p"
                      onClick={alternarPainel}
                    >
                      Como desbloquear<span className="push-seta" aria-hidden="true"><Icon n="seta-baixo" s={18} /></span>
                    </button>
                  </div>
                </div>
              </div>
              <div
                className="push-desbloq__painel"
                id="push-desbloq-p"
                role="region"
                aria-labelledby="push-desbloq-b"
                hidden={!aberto}
                onKeyDown={aoTeclarPainel}
              >
                <p className="ap-p">{P.instrucaoDesbloqueio()}</p>
                <div className="push-desbloq__acoes">
                  <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={verificarDesbloqueio} disabled={ocupado}>Já desbloqueei, verificar</button>
                </div>
              </div>
            </>
          ) : null}

          {/* B com prefs: null (POST ok + PUT falhou — PU-23): alerta + [Tentar de novo] (repete SÓ o PUT).
              Derivado do estado desde REV35-06: reabrir /conta em B com prefs:null também mostra. */}
          {alertaPrefs ? (
            <div className="ms-alerta ms-alerta--auth ms-alerta--status push-alerta" role="alert" aria-atomic="true">
              <Icon n="alerta" s={20} />
              <div className="ms-alerta__corpo">
                <p className="ms-alerta__texto ms-alerta__texto--unico">{alertaPrefs.texto}</p>
                <div className="ms-alerta__acao">
                  <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={alertaPrefs.retry} disabled={ocupado || espera > 0}>Tentar de novo</button>
                </div>
              </div>
            </div>
          ) : null}

          {/* erro das demais ações do bloco + reparo falho em C (REV35-07): role=alert, sem roubar o foco do controle */}
          {alertaGeral ? (
            <div className="ms-alerta ms-alerta--auth ms-alerta--status push-alerta" role="alert" aria-atomic="true">
              <Icon n="alerta" s={20} />
              <div className="ms-alerta__corpo">
                <p className="ms-alerta__texto ms-alerta__texto--unico">{alertaGeral.texto}</p>
                {alertaGeral.retry ? (
                  <div className="ms-alerta__acao">
                    <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={alertaGeral.retry} disabled={ocupado || espera > 0}>Tentar de novo</button>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="push-tipos" role="group" aria-labelledby="conta-notif-tipos" aria-describedby="conta-notif-legenda">
            <h3 className="push-tipos__titulo" id="conta-notif-tipos">O que você recebe</h3>
            <p className="push-tipos__legenda" id="conta-notif-legenda">{P.TEXTOS.tipolegenda}</p>
            {P.TIPOS.map((t) => {
              const marcado = tiposHabilitados && !!(prefs && prefs[t.id])
              const emCurso = salvando === t.id
              const outroEmCurso = !!salvando && salvando !== t.id
              return (
                <div className="push-tipo" key={t.id}>
                  <button
                    type="button"
                    className="push-tipo__btn"
                    role="switch"
                    aria-checked={marcado ? 'true' : 'false'}
                    aria-describedby={'conta-notif-' + t.id + '-d'}
                    aria-busy={emCurso || undefined}
                    aria-disabled={(emCurso && tiposHabilitados) || espera > 0 ? 'true' : undefined}
                    disabled={!tiposHabilitados || outroEmCurso || espera > 0}
                    onClick={() => alternarTipo(t.id)}
                  >
                    <span className="push-tipo__rotulo">{t.rotulo}</span>
                    <span className="ms-switch" aria-hidden="true"><span className="ms-switch__polegar"></span></span>
                  </button>
                  <p className="push-tipo__desc" id={'conta-notif-' + t.id + '-d'}>{t.desc}</p>
                </div>
              )
            })}
            {notaTipos ? <p className="push-tipos__nota">{P.TEXTOS.tiposNota}</p> : null}
          </div>

          {/* UMA região live por bloco — SEMPRE montada (vazia em repouso); só o texto muda */}
          <p className="push-feedback" id="conta-notif-feedback" role="status" aria-live="polite" aria-atomic="true" data-n={feedback.n}>{feedback.texto}</p>

          {mostrarOutros ? (
            <div className="push-outros">
              <p className="ap-p push-outros__texto">{textoOutros}</p>
              <button
                type="button"
                className="ms-btn ms-btn--secundario ms-btn--48 push-outros__btn"
                aria-label={esteAparelho ? 'Desativar avisos nos outros aparelhos' : 'Desativar avisos em todos os aparelhos'}
                aria-busy={ocupado || undefined}
                aria-disabled={ocupadoGeral ? 'true' : undefined}
                onClick={desativarOutrosAqui}
              >
                {esteAparelho ? 'Desativar nos outros aparelhos' : 'Desativar em todos os aparelhos'}
              </button>
            </div>
          ) : null}

          <p className="ap-note push-nota">
            Os avisos usam o serviço de notificações do seu navegador. Você pode desligar a qualquer momento — sem afetar a sua conta nem a mesa. Detalhes na <Link to="/privacidade">Política de Privacidade</Link>
          </p>
        </>
      ) : null}

    </section>
  )
}

export default Notificacoes
