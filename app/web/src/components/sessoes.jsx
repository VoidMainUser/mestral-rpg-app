/* SES5 · «Onde você está conectado» — bloco C79–C88 de Sua conta (/conta).
   Copy literal de ux\28-sessions\02-analysis\03-copy-pt-br.md (não reescrever);
   forma de ux\29-sessions-ui\css\extensoes-sessoes.css → src/styles/sessoes.css.
   Rotas (SES4, contrato-api §12):
     GET    /api/auth/sessions                 → { sessions: [{ id, atual, aparelho, navegador,
                                                   sistema, rotulo, criadaEm, ultimoUsoEm }], total }
     DELETE /api/auth/sessions/:id             → 204 (idempotente) | 404 | 409 current_session | 429
     POST   /api/auth/sessions/revoke-others   → corpo {} → { revogadas }
   401 no GET (carga/foco/recarga) é tratado LOCALMENTE: o bloco some e o logout global
   NÃO dispara (FIX-R3(B) — só a sessão principal, /api/auth/me, leva a /entrar).
   As ações (DELETE/revoke-others) seguem no fluxo global de 401.
   Estado ocupado = aria-disabled + aria-busy + guarda no clique (NUNCA `disabled`: REV26-02). */
import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui.jsx'
import { AlertaAuth } from './auth.jsx'
import { get, post, del } from '../api.js'

export const TX_01 = 'Onde você está conectado'
export const TX_02 = 'Estes são os aparelhos que entram na sua conta agora. Se você não reconhece um deles, saia dele e troque a sua senha.'
export const TX_03C = 'O último uso é atualizado a cada 5 minutos.'

/* --------- datas (regime único de 03 §2 — fuso do aparelho, nunca UTC) --------- */
const dois = (n) => String(n).padStart(2, '0')
export function horaMinuto(d) { return dois(d.getHours()) + ':' + dois(d.getMinutes()) }
export function dataBR(d) { return dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + '/' + d.getFullYear() }

function diaAnterior(agora) {
  const a = new Date(agora)
  return new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1, 12)
}

export function rotuloUso(iso, agora = Date.now()) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const diff = agora - d.getTime()
  /* relógio adiantado (diff negativa) ou < 60 s → «agora mesmo» (REV36-06: 60 s exatos = «há 1 min») */
  if (diff < 60000) return 'agora mesmo'
  if (diff < 3600000) return 'há ' + Math.floor(diff / 60000) + ' min'
  if (diff < 86400000) { const h = Math.floor(diff / 3600000); return h <= 1 ? 'há 1 h' : 'há ' + h + ' h' }
  const ontem = diaAnterior(agora)
  if (d.getFullYear() === ontem.getFullYear() && d.getMonth() === ontem.getMonth() && d.getDate() === ontem.getDate()) {
    return 'ontem, ' + horaMinuto(d)
  }
  return dataBR(d) + ', ' + horaMinuto(d)
}

export function rotuloEntrou(iso, agora = Date.now()) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const a = new Date(agora)
  if (d.getFullYear() === a.getFullYear() && d.getMonth() === a.getMonth() && d.getDate() === a.getDate()) return 'hoje'
  const ontem = diaAnterior(agora)
  if (d.getFullYear() === ontem.getFullYear() && d.getMonth() === ontem.getMonth() && d.getDate() === ontem.getDate()) return 'ontem'
  return dataBR(d)
}

export function tituloQuando(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return dataBR(d) + ' às ' + horaMinuto(d)
}

function Notas() {
  return (
    <div className="ses-notas">
      <p className="ap-note ses-em-massa__nota">O aparelho onde você está agora só sai pelo botão <b>Sair</b>, logo abaixo.</p>
      <p className="ap-note ses-em-massa__nota ses-em-massa__nota-uso">{TX_03C}</p>
    </div>
  )
}

/* C88 · 429 «Muitas tentativas. Aguarde N s e tente de novo.» — SEM role/aria-live: a contagem
   muda 1×/s (número com aria-hidden) e o anúncio sai UMA vez pela região viva do bloco (REV26-11). */
function AvisoEspera({ segundos }) {
  return (
    <div className="ms-alerta ms-alerta--aviso ses-espera">
      <Icon n="info" s={20} />
      <div className="ms-alerta__corpo">
        <p className="ms-alerta__texto ms-alerta__texto--unico">Muitas tentativas. Aguarde <span aria-hidden="true">{segundos}</span> s e tente de novo.</p>
      </div>
    </div>
  )
}

function Meta({ s }) {
  const temUso = !!s.ultimoUsoEm
  const temEntrou = !!s.criadaEm
  const entrou = temEntrou ? rotuloEntrou(s.criadaEm) : ''
  return (
    <p className="ses-linha__meta">
      {temUso ? <>Último uso <time dateTime={s.ultimoUsoEm} title={tituloQuando(s.ultimoUsoEm)}>{rotuloUso(s.ultimoUsoEm)}</time></> : null}
      {temUso && temEntrou ? ' · ' : null}
      {temEntrou ? (
        (entrou === 'hoje' || entrou === 'ontem')
          ? <>Entrou <time dateTime={s.criadaEm} title={tituloQuando(s.criadaEm)}>{entrou}</time></>
          : <>Entrou em <time dateTime={s.criadaEm} title={tituloQuando(s.criadaEm)}>{entrou}</time></>
      ) : null}
    </p>
  )
}

/* =====================================================================
   C79 · BLOCO «ONDE VOCÊ ESTÁ CONECTADO» (SS-01 A–I · SS-02 A–D)
   ===================================================================== */
export function SecaoSessoes() {
  const [estado, setEstado] = useState('carregando') // carregando (A) | ok (B/C/F/S) | erro (D) | oculto (401)
  const [erroCarga, setErroCarga] = useState(null) // 'offline' | '5xx'
  const [sessoes, setSessoes] = useState([])
  const [saindo, setSaindo] = useState({}) // { [id]: true } — linha revogando (E)
  const [confirmar, setConfirmar] = useState(false) // SS-02 aberto (C85)
  const [revogandoOutros, setRevogandoOutros] = useState(false)
  const [alerta, setAlerta] = useState(null) // { titulo, texto, retry }
  const [espera, setEspera] = useState(0) // 429 — segundos restantes (F)
  const [anuncio, setAnuncio] = useState('') // região viva única (.ms-sr role=status)
  const [tick, setTick] = useState(0)
  const [foco, setFoco] = useState(null) // { k, id, n } — pedido de foco após o re-render

  const sessoesRef = useRef(sessoes); sessoesRef.current = sessoes
  const esperaRef = useRef(espera); esperaRef.current = espera
  const saindoRef = useRef(saindo); saindoRef.current = saindo
  const revogandoRef = useRef(revogandoOutros); revogandoRef.current = revogandoOutros
  const alertaRef = useRef(alerta); alertaRef.current = alerta
  const h2Ref = useRef(null)
  const botoesRef = useRef({})
  const cancelarRef = useRef(null)
  const confirmarRef = useRef(null)
  const gatilhoRef = useRef(null)
  const retryRef = useRef(null)
  const focoN = useRef(0)
  const focarAposCarga = useRef(false)
  const estadoRef = useRef(estado); estadoRef.current = estado
  const totalRef = useRef(null) // último total lido (anúncio de 03 §7 só quando muda — REV36-01)
  const ultimoFocoRef = useRef(0) // throttle de 30 s do GET ao voltar o foco (REV36-01)
  const atualizandoRef = useRef(false)

  function pedirFoco(k, id) { focoN.current += 1; setFoco({ k, id, n: focoN.current }) }

  /* Guarda de clique pelo PRÓPRIO DOM (REV26-02): botão desenhado com aria-disabled="true"
     não dispara nada — vale mesmo quando o navegador chama um onClick de um render
     anterior ao estado atual (fila de eventos). Os refs continuam como 2ª barreira. */
  function bloqueado(ev) {
    const el = ev && ev.currentTarget
    return !!(el && typeof el.getAttribute === 'function' && el.getAttribute('aria-disabled') === 'true')
  }

  /* carga (A) e «Tentar de novo» (D) — refaz SÓ o GET */
  useEffect(() => {
    let vivo = true
    ;(async () => {
      try {
        const r = await get('/api/auth/sessions', { noAuthRedirect: true })
        if (!vivo) return
        const lista = Array.isArray(r?.sessions) ? r.sessions : []
        setSessoes(lista)
        totalRef.current = lista.length
        setErroCarga(null)
        setEstado('ok')
        if (focarAposCarga.current) { focarAposCarga.current = false; pedirFoco('h2') }
      } catch (err) {
        if (!vivo) return
        /* FIX-R3(B): 401 no bloco NÃO dispara o logout global (só a sessão principal,
           /api/auth/me, faz isso). Usuário stubado/inválido → o bloco some. */
        if (err?.status === 401) { setEstado('oculto'); return }
        setErroCarga(err?.status === 0 ? 'offline' : '5xx')
        setEstado('erro')
        /* REV36-02: o foco vai para [Tentar de novo] (ux\28\04 §4 / 03 §8 / 09 §5.3) */
        focarAposCarga.current = false
        pedirFoco('retry')
      }
    })()
    return () => { vivo = false }
  }, [tick])

  /* REV36-01 · ao voltar a aba (`visibilitychange` → visível) ou no foco da janela, refaz
     GET /api/auth/sessions com throttle de 30 s (ux\28\02 §5.7 / F-12 · 09 §5.6), SEM
     esqueleto e sem trocar a tela em erro; se o total mudou, anuncia 03 §7. */
  useEffect(() => {
    let montado = true
    const aoVoltar = async () => {
      try {
        if (estadoRef.current !== 'ok') return
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
        if (atualizandoRef.current) return
        const agora = Date.now()
        if (agora - ultimoFocoRef.current < 30_000) return
        ultimoFocoRef.current = agora
        atualizandoRef.current = true
        try {
          const r = await get('/api/auth/sessions', { noAuthRedirect: true })
          if (!montado || !Array.isArray(r?.sessions)) return
          const lista = r.sessions
          const anterior = totalRef.current
          setSessoes(lista)
          totalRef.current = lista.length
          if (anterior != null && lista.length !== anterior) {
            setAnuncio(lista.length === 1
              ? 'A lista foi atualizada: 1 aparelho conectado.'
              : 'A lista foi atualizada: ' + lista.length + ' aparelhos conectados.')
          }
        } catch (err) {
          /* silencioso: falha no foco não troca a tela; 401 local → bloco some (FIX-R3(B)) */
          if (montado && err?.status === 401) setEstado('oculto')
        }
      } catch { /* best-effort */ } finally { atualizandoRef.current = false }
    }
    const onVisivel = () => { if (document.visibilityState === 'visible') aoVoltar() }
    document.addEventListener('visibilitychange', onVisivel)
    window.addEventListener('focus', aoVoltar)
    return () => {
      montado = false
      document.removeEventListener('visibilitychange', onVisivel)
      window.removeEventListener('focus', aoVoltar)
    }
  }, [])

  /* contagem regressiva do 429 (não-live; 1×/s até zerar) */
  useEffect(() => {
    if (espera <= 0) return undefined
    const t = setTimeout(() => setEspera((s) => (s <= 1 ? 0 : s - 1)), 1000)
    return () => clearTimeout(t)
  }, [espera])

  /* foco depois do commit (a linha pode ter sumido / o grupo pode ter aberto) */
  useEffect(() => {
    if (!foco) return
    let el = null
    if (foco.k === 'h2') el = h2Ref.current
    else if (foco.k === 'cancelar') el = cancelarRef.current
    else if (foco.k === 'confirmar') el = confirmarRef.current
    else if (foco.k === 'gatilho') el = gatilhoRef.current
    else if (foco.k === 'retry') el = retryRef.current
    else if (foco.k === 'linha') el = botoesRef.current[foco.id]
    if (!el) el = h2Ref.current
    if (el && typeof el.focus === 'function') { try { el.focus() } catch { /* ignora */ } }
  }, [foco])

  /* GET silencioso depois de cada revogação (a lista do servidor manda);
     falha aqui não troca a tela — 401 local faz o bloco sumir (FIX-R3(B)). */
  async function recarregarLista() {
    try {
      const r = await get('/api/auth/sessions', { noAuthRedirect: true })
      if (Array.isArray(r?.sessions)) { setSessoes(r.sessions); totalRef.current = r.sessions.length }
    } catch (err) {
      if (err?.status === 401) setEstado('oculto')
    }
  }

  function iniciarEspera(err) {
    const n = Math.max(1, Math.min(600, Math.ceil(Number(err?.retryAfter) || 60)))
    setAlerta(null)
    setEspera(n)
    setAnuncio('Muitas tentativas. Aguarde ' + n + ' s e tente de novo.')
  }

  function concluirRevogacao(s, jaNaoEstava) {
    const restantes = (sessoesRef.current || []).filter((x) => x.id !== s.id)
    setSessoes(restantes)
    const proxima = restantes.find((x) => !x.atual)
    if (proxima) pedirFoco('linha', proxima.id); else pedirFoco('h2')
    /* REV36-03: o servidor devolve «Aparelho desconhecido» para UA ausente/navegador «Outro» —
       esse caso usa o texto de 03 §7 (fallback), não «Você saiu de Aparelho desconhecido.» */
    const semRotulo = !s.rotulo || s.rotulo === 'Aparelho desconhecido'
    setAnuncio(jaNaoEstava
      ? 'Esse aparelho já não estava conectado. A lista foi atualizada.'
      : (semRotulo
        ? 'Você saiu do aparelho que não sabemos qual. Ele vai precisar entrar de novo.'
        : 'Você saiu de ' + s.rotulo + '. Esse aparelho vai precisar entrar de novo.'))
    recarregarLista()
  }

  async function sairDaLinha(s) {
    if (!s || s.atual) return
    if (esperaRef.current > 0 || saindoRef.current[s.id]) return
    setAlerta(null); setAnuncio('')
    setSaindo((m) => ({ ...m, [s.id]: true }))
    try {
      await del('/api/auth/sessions/' + encodeURIComponent(s.id))
      concluirRevogacao(s, false)
    } catch (err) {
      if (err?.status === 401) return
      if (err?.status === 404) { concluirRevogacao(s, true); return }
      if (err?.code === 'current_session') {
        setAlerta({ titulo: 'Esse é o aparelho onde você está', texto: 'Para sair aqui, use Sair.', retry: null })
        recarregarLista()
        return
      }
      if (err?.status === 429 || err?.code === 'too_many_requests') { iniciarEspera(err); return }
      const offline = err?.status === 0
      setAlerta({
        titulo: offline ? 'Sem conexão' : 'Não consegui desconectar o aparelho',
        texto: offline ? 'Nada mudou — os aparelhos continuam conectados.' : 'Nada mudou. Tente de novo.',
        retry: { tipo: 'linha', id: s.id },
      })
      /* REV36-02: o foco vai para [Tentar de novo] do alerta (ux\28\04 §4) */
      pedirFoco('retry')
    } finally {
      setSaindo((m) => { if (!m[s.id]) return m; const nx = { ...m }; delete nx[s.id]; return nx })
    }
  }

  function abrirConfirmar() {
    if (esperaRef.current > 0) return
    setAlerta(null); setAnuncio('')
    setConfirmar(true)
    pedirFoco('cancelar')
  }

  function cancelarOutros() {
    if (revogandoRef.current) return
    setConfirmar(false); setAlerta(null)
    pedirFoco('gatilho')
  }

  function aoTeclarGrupo(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); cancelarOutros() }
  }

  async function revogarOutros() {
    if (revogandoRef.current || esperaRef.current > 0) return
    setAlerta(null); setAnuncio('')
    setRevogandoOutros(true)
    try {
      const r = await post('/api/auth/sessions/revoke-others', {})
      const n = Number(r?.revogadas) || 0
      const restantes = (sessoesRef.current || []).filter((x) => x.atual)
      setSessoes(restantes)
      setConfirmar(false)
      pedirFoco('h2')
      setAnuncio(n === 0
        ? 'Não havia outros aparelhos conectados.'
        : n === 1
          ? 'Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.'
          : 'Você saiu dos ' + n + ' outros aparelhos. Eles vão precisar entrar de novo.')
      recarregarLista()
    } catch (err) {
      if (err?.status === 401) return
      if (err?.status === 429 || err?.code === 'too_many_requests') { iniciarEspera(err); return }
      const offline = err?.status === 0
      setAlerta({
        titulo: offline ? 'Sem conexão' : 'Não consegui desconectar os aparelhos',
        texto: offline ? 'Nada mudou — os aparelhos continuam conectados.' : 'Nada mudou — eles continuam conectados. Tente de novo.',
        retry: { tipo: 'outros' },
      })
      /* REV36-02: mesmo foco em [Tentar de novo] no erro do POST */
      pedirFoco('retry')
    } finally { setRevogandoOutros(false) }
  }

  /* «Tentar de novo» do alerta: repete a MESMA chamada */
  function retentar() {
    const r = alertaRef.current?.retry
    if (!r) return
    setAlerta(null)
    if (r.tipo === 'linha') {
      const s = (sessoesRef.current || []).find((x) => x.id === r.id)
      if (!s) return
      pedirFoco('linha', s.id)
      sairDaLinha(s)
    } else {
      pedirFoco('confirmar')
      revogarOutros()
    }
  }

  function tentarDeNovo() {
    setErroCarga(null)
    setEstado('carregando')
    focarAposCarga.current = true
    setTick((t) => t + 1)
  }

  const outros = sessoes.filter((x) => !x.atual)
  const variante = estado === 'carregando' ? 'A'
    : estado === 'erro' ? 'D'
      : outros.length === 0 ? 'C'
        : confirmar ? 'S' : espera > 0 ? 'F' : 'B'
  const avisoEspera = espera > 0 ? <AvisoEspera segundos={espera} /> : null
  const rotuloDe = (s) => (s.rotulo ? String(s.rotulo) : 'Aparelho desconhecido')

  /* FIX-R3(B): 401 no GET do bloco (usuário stubado/inválido) → o bloco não aparece
     e a sessão principal continua quem decide o logout. */
  if (estado === 'oculto') return null

  return (
    <section className="conta-sec ses-bloco" id="conta-sessoes" aria-labelledby="conta-sessoes-t" data-variante={variante}>
      <h2 className="conta-sec__titulo ses-bloco__titulo" id="conta-sessoes-t" tabIndex={-1} ref={h2Ref}>{TX_01}</h2>
      <p className="ap-p ses-apoio">{TX_02}</p>

      {estado === 'carregando' ? (
        <div className="ses-esqueleto" role="status" aria-busy="true" aria-label="Carregando onde você está conectado">
          <p className="ap-p ses-esqueleto__texto">Carregando onde você está conectado…</p>
          <div className="ses-esqueleto__linhas" aria-hidden="true">
            <div className="ses-esqueleto__linha"><span className="ms-esqueleto ms-esqueleto--titulo"></span><span className="ms-esqueleto ms-esqueleto--texto"></span><span className="ms-esqueleto ms-esqueleto--texto-2"></span></div>
            <div className="ses-esqueleto__linha"><span className="ms-esqueleto ms-esqueleto--titulo"></span><span className="ms-esqueleto ms-esqueleto--texto"></span><span className="ms-esqueleto ms-esqueleto--texto-2"></span></div>
          </div>
        </div>
      ) : null}

      {estado === 'erro' ? (
        <AlertaAuth
          tipo="erro"
          className="ses-erro"
          titulo={erroCarga === 'offline' ? 'Sem conexão' : 'Não consegui ver seus aparelhos'}
          texto={erroCarga === 'offline' ? 'Ver os aparelhos conectados precisa de conexão. Nada mudou.' : 'Nada mudou. Tente de novo em instantes.'}
          foco={false}
        >
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" ref={retryRef} onClick={tentarDeNovo}>Tentar de novo</button>
        </AlertaAuth>
      ) : null}

      {estado === 'ok' ? (
        <>
          <ul className="ses-lista" aria-label="Aparelhos conectados">
            {sessoes.map((s) => (s.atual ? (
              <li key={s.id} className="ses-linha ses-linha--atual">
                <div className="ses-linha__info">
                  <div className="ses-linha__topo">
                    <span className="ses-linha__rotulo">{rotuloDe(s)}</span>
                    <span className="ms-selo ses-selo"><span className="ses-selo__ponto" aria-hidden="true" />{'Este aparelho'}<span className="ms-sr">{' (onde você está agora)'}</span></span>
                  </div>
                  <Meta s={s} />
                  <p className="ap-note ses-linha__nota">Para sair aqui, use <b>Sair</b> logo abaixo.</p>
                </div>
              </li>
            ) : (
              <li key={s.id} className={'ses-linha' + (saindo[s.id] ? ' ses-linha--saindo' : '')}>
                <div className="ses-linha__info">
                  <div className="ses-linha__topo"><span className="ses-linha__rotulo">{rotuloDe(s)}</span></div>
                  <Meta s={s} />
                </div>
                <div className="ses-linha__acao">
                  <button
                    type="button"
                    className="ms-btn ms-btn--secundario ms-btn--48 ses-acao"
                    ref={(el) => { if (el) botoesRef.current[s.id] = el; else delete botoesRef.current[s.id] }}
                    aria-label={'Sair deste aparelho — ' + rotuloDe(s)}
                    aria-disabled={saindo[s.id] || espera > 0 ? 'true' : undefined}
                    aria-busy={saindo[s.id] ? 'true' : undefined}
                    onClick={(ev) => { if (bloqueado(ev)) return; sairDaLinha(s) }}
                  >{saindo[s.id] ? 'Saindo…' : 'Sair deste aparelho'}</button>
                </div>
              </li>
            )))}
          </ul>

          {alerta ? (
            <AlertaAuth tipo="erro" className="ses-erro" titulo={alerta.titulo} texto={alerta.texto} foco={false}>
              {alerta.retry ? <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" ref={retryRef} onClick={retentar}>Tentar de novo</button> : null}
            </AlertaAuth>
          ) : null}

          {outros.length === 0 ? (
            <div className="ses-em-massa">
              <p className="ap-p ses-vazio">Você só está conectado neste aparelho.</p>
              <Notas />
            </div>
          ) : confirmar ? (
            <>
              {avisoEspera}
              <div
                className="ms-confirmar ses-confirmar"
                role="group"
                aria-label="Confirmar saída dos outros aparelhos"
                aria-describedby="ses-conf-corpo"
                onKeyDown={aoTeclarGrupo}
              >
                <p className="ses-confirmar__titulo">Sair dos outros aparelhos?</p>
                <p className="ap-p" id="ses-conf-corpo">
                  {outros.length === 1
                    ? 'Você continua conectado neste aparelho. O outro aparelho (' + rotuloDe(outros[0]) + ') vai precisar entrar de novo.'
                    : 'Você continua conectado neste aparelho. Os ' + outros.length + ' outros aparelhos vão precisar entrar de novo.'}
                </p>
                {outros.length >= 2 ? <p className="ap-note ses-confirmar__nota">Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.</p> : null}
                <div className="ms-confirmar__acoes">
                  <button
                    type="button"
                    className="ms-btn ms-btn--secundario ms-btn--48"
                    ref={cancelarRef}
                    aria-disabled={revogandoOutros ? 'true' : undefined}
                    onClick={(ev) => { if (bloqueado(ev)) return; cancelarOutros() }}
                  >Cancelar</button>
                  <button
                    type="button"
                    className="ms-btn ms-btn--secundario ms-btn--48"
                    ref={confirmarRef}
                    aria-disabled={revogandoOutros || espera > 0 ? 'true' : undefined}
                    aria-busy={revogandoOutros ? 'true' : undefined}
                    onClick={(ev) => { if (bloqueado(ev)) return; revogarOutros() }}
                  >{revogandoOutros ? 'Saindo…' : (outros.length === 1 ? 'Sair do aparelho' : 'Sair dos outros aparelhos (' + outros.length + ')')}</button>
                </div>
              </div>
              <Notas />
            </>
          ) : (
            <div className="ses-em-massa">
              <button
                type="button"
                className="ms-btn ms-btn--secundario ms-btn--48 ses-em-massa__btn"
                ref={gatilhoRef}
                aria-disabled={espera > 0 ? 'true' : undefined}
                onClick={(ev) => { if (bloqueado(ev)) return; abrirConfirmar() }}
              >{(espera > 0 || outros.length === 1) ? 'Sair dos outros aparelhos' : 'Sair dos outros aparelhos (' + outros.length + ')'}</button>
              {avisoEspera}
              <Notas />
            </div>
          )}
        </>
      ) : null}

      {estado !== 'ok' ? <Notas /> : null}

      <div className="ms-sr" role="status" aria-live="polite" aria-atomic="true">{anuncio}</div>
    </section>
  )
}

export default SecaoSessoes
