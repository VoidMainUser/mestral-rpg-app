import { useEffect, useRef, useState } from 'react'
import { Link } from '../components/ui.jsx'
import { Avatar, Icon, useToast } from '../components/ui.jsx'
import { AuthShell, AlertaAuth, StatusBanner, CampoSenha, BotaoEnviar, CampoTexto, BotaoGoogle, useEspera, mensagemRede } from '../components/auth.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { iniciarGoogle } from '../auth/gsi.js'
import { get, post, del, mensagemErro } from '../api.js'
import { Notificacoes } from '../components/Notificacoes.jsx'
import { SecaoSessoes } from '../components/sessoes.jsx'
import { lerFila, contarFila } from '../outbox.js'
import { navegar } from '../router.js'

const CHAVE_AVISO_CONTA = 'mestral.conta.aviso'
const CHAVE_CONTA_EXCLUIDA = 'mestral.conta.excluida'

function comoEntra(u) {
  if (!u) return ''
  if (u.hasPassword && u.hasGoogle) return 'Você entra com e-mail e senha e com o Google.'
  if (u.hasPassword) return 'Você entra com e-mail e senha.'
  if (u.hasGoogle) return 'Você entra com o Google.'
  return 'Você entra com e-mail e senha.'
}

function BackLink({ to, children }) {
  return <Link className="voltar-link" to={to}><Icon n="seta-esquerda" s={18} />{children}</Link>
}

/* =====================================================================
   CM-01 · /conta — Sua conta
   ===================================================================== */
export function Conta() {
  const auth = useAuth()
  const toast = useToast()
  const u = auth.user
  const [aviso, setAviso] = useState('')
  const [sairEstado, setSairEstado] = useState({ confirmar: false, ocupado: false, erro: '', espera: 0 })
  const [tick, setTick] = useState(0)
  const fila = u ? contarFila(lerFila(u.id)) : 0

  useEffect(() => {
    try {
      const a = sessionStorage.getItem(CHAVE_AVISO_CONTA)
      if (a) { sessionStorage.removeItem(CHAVE_AVISO_CONTA); setAviso(a) }
    } catch { /* ignora */ }
  }, [])

  useEffect(() => {
    if (sairEstado.espera <= 0) return undefined
    const t = setTimeout(() => setSairEstado((s) => ({ ...s, espera: s.espera <= 1 ? 0 : s.espera - 1 })), 1000)
    return () => clearTimeout(t)
  }, [sairEstado.espera])

  async function sairAgora() {
    if (!u) return
    if (auth.online === false) { setSairEstado((s) => ({ ...s, erro: 'Sair precisa de conexão. Nada mudou.' })); return }
    setSairEstado((s) => ({ ...s, ocupado: true, erro: '' }))
    try {
      await auth.sair()
      navegar('/entrar?motivo=saiu', { substituir: true })
    } catch (err) {
      let msg = 'Não foi possível sair agora. Nada mudou. Tente de novo.'
      if (err && err.code === 'too_many_requests') msg = 'Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.'
      setSairEstado({ confirmar: false, ocupado: false, erro: msg, espera: err?.retryAfter || 0 })
    }
  }

  function clicarSair() {
    if (fila > 0) { setSairEstado((s) => ({ ...s, confirmar: true, erro: '' })); return }
    sairAgora()
  }

  if (!u) return null

  return (
    <AuthShell largo titulo="Sua conta" kicker="Sua conta" antes={<BackLink to="/campanhas">Minhas campanhas</BackLink>} rodape={false}>
      {aviso ? <StatusBanner tipo="sucesso" texto={aviso} /> : null}
      <div className="conta-id">
        <Avatar nome={u.name} cor={5} tamanho={56} />
        <b className="conta-id__nome">{u.name}</b>
      </div>

      <section className="conta-sec">
        <h2 className="conta-sec__titulo">Seu e-mail</h2>
        <p className="conta-sec__valor" data-readonly="true">{u.email}</p>
        <p className="ap-note">Ainda não dá para trocar o e-mail aqui.</p>
      </section>

      <section className="conta-sec">
        <h2 className="conta-sec__titulo">Como você entra</h2>
        <p className="ap-p">{comoEntra(u)}</p>
      </section>

      <section className="conta-sec">
        <h2 className="conta-sec__titulo">Senha</h2>
        {u.hasPassword ? (
          <>
            <p className="ap-p">Para trocar a sua senha, confirme a atual e escolha a nova.</p>
            <div className="conta-acoes"><Link className="ms-btn ms-btn--secundario ms-btn--48" to="/trocar-senha">Trocar senha</Link></div>
          </>
        ) : u.hasGoogle ? (
          <>
            <p className="ap-p">Sua conta entra pelo Google e ainda não tem senha. Você pode criar uma para entrar também com e-mail e senha.</p>
            <div className="conta-acoes"><Link className="ms-btn ms-btn--secundario ms-btn--48" to="/conta/definir-senha">Definir senha</Link></div>
          </>
        ) : (
          <>
            <p className="ap-p">Sua conta ainda não tem senha. Você pode criar uma pelo link que mandamos no seu e-mail.</p>
            <div className="conta-acoes"><Link className="ms-btn ms-btn--secundario ms-btn--48" to="/conta/definir-senha">Definir senha</Link></div>
          </>
        )}
      </section>

      <Notificacoes />

      <SecaoSessoes />

      <section className="conta-sec">
        <h2 className="conta-sec__titulo">Sair</h2>
        <p className="ap-p">Você sai neste aparelho. O que estava guardado para ler offline é apagado.</p>
        {sairEstado.erro ? (
          <AlertaAuth tipo="erro" titulo="Não foi possível sair" texto={sairEstado.erro} foco={false}>
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setTick((t) => t + 1); sairAgora() }} disabled={sairEstado.ocupado || sairEstado.espera > 0}>Tentar de novo</button>
          </AlertaAuth>
        ) : null}
        {sairEstado.confirmar ? (
          <div className="ms-confirmar" role="group" aria-label="Confirmar saída">
            <p className="ap-p"><b>Confirmar saída</b></p>
            <p className="ap-p">{fila === 1 ? 'Você tem 1 item ainda não enviado. Ele será perdido ao sair.' : 'Você tem ' + fila + ' itens ainda não enviados. Eles serão perdidos ao sair.'}</p>
            <div className="ms-confirmar__acoes">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" autoFocus onClick={() => setSairEstado((s) => ({ ...s, confirmar: false }))}>Cancelar</button>
              <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={sairAgora} disabled={sairEstado.ocupado}>{sairEstado.ocupado ? 'Saindo…' : 'Sair mesmo assim'}</button>
            </div>
          </div>
        ) : (
          <div className="conta-acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={clicarSair} disabled={sairEstado.ocupado || sairEstado.espera > 0}><Icon n="sair" s={18} />Sair</button>
            {sairEstado.espera > 0 ? <p className="ap-nota" role="status">Aguarde {sairEstado.espera} s para tentar de novo.</p> : null}
          </div>
        )}
      </section>

      <section className="conta-perigo" aria-labelledby="conta-perigo-t">
        <h2 className="conta-perigo__titulo" id="conta-perigo-t"><Icon n="alerta" s={18} />Excluir minha conta</h2>
        <p className="ap-p">Apaga sua conta, seus personagens e o que você escreveu nas mesas. <b>Não tem volta.</b></p>
        <div className="conta-acoes"><Link className="ms-btn ms-btn--destrutivo ms-btn--48" to="/conta/excluir">Excluir minha conta</Link></div>
        <p className="ap-note">Antes de confirmar, mostramos exatamente o que é apagado e o que fica.</p>
      </section>

      <p className="ap-note conta-rodape">Privacidade: <Link to="/privacidade">Política de Privacidade</Link> · <Link to="/termos">Termos de Serviço</Link></p>
      <div className="ms-auth__links"><BackLink to="/campanhas">Minhas campanhas</BackLink></div>
      <span className="ms-sr" data-tick={tick}></span>
    </AuthShell>
  )
}

/* =====================================================================
   CM-02 · /conta/definir-senha — Definir senha (conta só-Google / sem senha)
   ===================================================================== */
export function DefinirSenha() {
  const auth = useAuth()
  const u = auth.user
  const [nova, setNova] = useState('')
  const [erro, setErro] = useState('')
  const [geral, setGeral] = useState(null)
  const [jaTem, setJaTem] = useState(u?.hasPassword === true)
  const [ocupado, setOcupado] = useState(false)
  const [espera, iniciarEspera] = useEspera()
  /* FIX-SUI/SM-01: `POST /api/auth/set-password` agora exige reautenticação
     (401 `reauth_required`). Conta com Google → ID token fresco do GIS
     (`credential`, com nonce por tentativa, uso único). Conta sem Google
     (ex.: convite por e-mail depois de confirmar o e-mail) → link de
     confirmação por e-mail (o mesmo de «Esqueci minha senha»). */
  const [credential, setCredential] = useState(null)
  const [confirmando, setConfirmando] = useState(false)
  const [erroGoogle, setErroGoogle] = useState('')
  const [link, setLink] = useState({ ocupado: false, enviado: false, erro: '' })
  const ref = useRef(null)

  useEffect(() => { if (u?.hasPassword) setJaTem(true) }, [u?.hasPassword])

  async function confirmarComGoogle() {
    if (confirmando) return
    setErroGoogle(''); setConfirmando(true)
    let encerrado = false
    const destravar = () => { if (!encerrado) { encerrado = true; setConfirmando(false) } }
    try {
      await iniciarGoogle({
        onCredential: (cred) => { setCredential(cred); setGeral(null); setErroGoogle(''); destravar() },
        onCancel: (tipo) => {
          if (tipo === 'cancel') setErroGoogle('Você cancelou a confirmação pelo Google. Tente de novo.')
          destravar()
        },
      })
    } catch {
      setErroGoogle('Não consegui abrir a confirmação pelo Google agora. Tente de novo.')
      destravar()
    }
  }

  async function enviarLink() {
    if (link.ocupado || espera > 0) return
    setLink({ ocupado: true, enviado: false, erro: '' })
    try {
      await post('/api/auth/forgot-password', { email: u.email }, { noAuthRedirect: true })
      setLink({ ocupado: false, enviado: true, erro: '' })
    } catch (err) {
      let msg
      if (err.status === 0) msg = 'Enviar o link precisa de conexão.'
      else if (err.code === 'too_many_requests') { const n = err.retryAfter || 60; iniciarEspera(n); msg = 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' }
      else if (err.code === 'mail_unavailable') msg = 'Não consigo enviar e-mail agora. Tente mais tarde.'
      else msg = 'Não consegui enviar o link agora. Tente de novo em instantes.'
      setLink({ ocupado: false, enviado: false, erro: msg })
    }
  }

  async function enviar(ev) {
    ev.preventDefault()
    if (ocupado || espera > 0) return
    setGeral(null); setErro('')
    if (!credential) { setGeral({ titulo: '', texto: 'Confirme com o Google antes de salvar a senha.' }); return }
    if (!nova) { setErro('Digite uma senha.'); (ref.current || {}).focus?.(); return }
    if (nova.length < 10) { setErro('A senha precisa de pelo menos 10 caracteres.'); (ref.current || {}).focus?.(); return }
    setOcupado(true)
    try {
      const r = await post('/api/auth/set-password', { newPassword: nova, credential }, { noAuthRedirect: true })
      if (r?.user) auth.definirUsuario(r.user)
      try { sessionStorage.setItem(CHAVE_AVISO_CONTA, 'Senha criada. Agora você também entra com e-mail e senha.') } catch { /* ignora */ }
      navegar('/conta', { substituir: true })
    } catch (err) {
      if (err.code === 'password_set') setJaTem(true)
      else if (err.code === 'reauth_required' || err.code === 'google_token_invalid') {
        setCredential(null)
        setGeral({ titulo: 'Confirme de novo com o Google', texto: 'Sua confirmação não vale mais (cada uma serve uma vez só). Nada mudou — confirme de novo para salvar a senha.' })
      } else if (err.code === 'invalid_input') {
        setErro('A senha precisa de pelo menos 10 caracteres.')
      } else if (err.code === 'too_many_requests') {
        const n = err.retryAfter || 60; iniciarEspera(n); setGeral({ titulo: '', texto: 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' })
      } else if (err.status === 0) {
        setGeral({ titulo: '', texto: 'Definir senha precisa de conexão.' })
      } else {
        setCredential(null)
        setGeral({ titulo: 'Não foi possível salvar a senha', texto: 'Não consegui salvar a senha agora. Nada mudou. Tente de novo.' })
      }
    } finally { setOcupado(false) }
  }

  if (jaTem) {
    return (
      <AuthShell kicker={'Sua conta · ' + (u?.name || '')} titulo="Definir senha" antes={<BackLink to="/conta">Sua conta</BackLink>}>
        <p className="ms-auth__apoio">Esta conta já tem senha. Para trocar, use «Trocar senha».</p>
        <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/trocar-senha">Ir para Trocar senha</Link>
      </AuthShell>
    )
  }

  if (u?.hasGoogle !== true) {
    return (
      <AuthShell kicker={'Sua conta · ' + (u?.name || '')} titulo="Definir senha" antes={<BackLink to="/conta">Sua conta</BackLink>}
        apoio="Sua conta ainda não tem senha. Para criar uma, mandamos um link de confirmação para o seu e-mail — é no link que você define a senha.">
        {link.enviado ? (
          <StatusBanner tipo="sucesso" compacto texto={'Mandamos um link para ' + u.email + '. Abra o link para criar a sua senha. O link vale por 30 minutos e serve uma vez só.'} />
        ) : (
          <button type="button" className={'ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco' + (link.ocupado ? ' is-carregando' : '')} onClick={enviarLink} disabled={link.ocupado || espera > 0} aria-busy={link.ocupado ? 'true' : undefined}>
            {link.ocupado ? 'Enviando…' : 'Enviar link para criar a senha'}
          </button>
        )}
        {link.erro ? <AlertaAuth tipo="erro" texto={link.erro} foco={false} /> : null}
        {espera > 0 ? <p className="ap-nota" role="status">Aguarde {espera} s para tentar de novo.</p> : null}
        <div className="ms-auth__links"><BackLink to="/conta">Sua conta</BackLink></div>
      </AuthShell>
    )
  }

  const googleOk = auth.providers?.google !== false

  return (
    <AuthShell kicker={'Sua conta · ' + (u?.name || '')} titulo="Definir senha" antes={<BackLink to="/conta">Sua conta</BackLink>}
      apoio="Sua conta entra pelo Google. Confirme com o Google e crie uma senha para entrar também com e-mail e senha. O Google continua funcionando.">
      {geral ? <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto} /> : null}
      {!credential ? (
        <>
          {erroGoogle ? <AlertaAuth tipo="erro" texto={erroGoogle} foco={false} /> : null}
          <p className="ms-auth__apoio">Primeiro confirme que é você usando o Google de novo. Cada confirmação vale para uma tentativa.</p>
          {googleOk ? (
            <BotaoGoogle rotulo="Confirmar com o Google" onClick={confirmarComGoogle} ocupado={confirmando} />
          ) : (
            <AlertaAuth tipo="aviso" titulo="Confirmação pelo Google indisponível" texto="O Google está indisponível agora. Tente de novo quando voltar." foco={false} />
          )}
        </>
      ) : (
        <>
          <StatusBanner tipo="sucesso" compacto texto="Confirmado com o Google. Escolha a nova senha." />
          <form className="ms-auth__form" onSubmit={enviar} noValidate>
            <CampoSenha rotulo="Nova senha" name="novaSenha" value={nova} onChange={(e) => setNova(e.target.value)} autoComplete="new-password" minLength={10} maxLength={200} enterKeyHint="send" erro={erro} disabled={ocupado} required requisitos entradaRef={ref} />
            <BotaoEnviar ocupado={ocupado} rotulo="Salvar senha" textoOcupado="Salvando…" disabled={espera > 0} />
          </form>
          {espera > 0 ? <p className="ap-nota" role="status">Aguarde {espera} s para tentar de novo.</p> : null}
        </>
      )}
      <div className="ms-auth__links"><BackLink to="/conta">Sua conta</BackLink></div>
    </AuthShell>
  )
}

/* =====================================================================
   SC-02 · /conta/excluir — Excluir minha conta
   ===================================================================== */
function ordenarMembros(lista) {
  const peso = (m) => (m.role === 'gm' ? 0 : 1)
  return (lista || []).slice().sort((a, b) => peso(a) - peso(b) || String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'))
}

function BaixarExport({ campaignId, nome, onErro, onOk }) {
  const [ocupado, setOcupado] = useState(false)
  async function baixar() {
    setOcupado(true); onErro('')
    try {
      const res = await fetch('/api/campaigns/' + campaignId + '/export', { credentials: 'same-origin' })
      if (!res.ok) {
        let code = ''
        try { const d = await res.json(); code = d.error || '' } catch { /* ignora */ }
        if (res.status === 429) throw Object.assign(new Error('rate'), { retryAfter: Number(res.headers.get('retry-after')) || 60 })
        throw new Error(code || 'falha')
      }
      const blob = await res.blob()
      const m = /filename="?([^";]+)"?/.exec(res.headers.get('content-disposition') || '')
      const nomeArq = m ? m[1] : 'mestral-campanha-' + campaignId + '.json'
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = nomeArq; document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      onOk && onOk(nomeArq)
    } catch (e) {
      if (e.message === 'rate') onErro('Muitas tentativas. Aguarde ' + (e.retryAfter || 60) + ' s e tente de novo.')
      else if (typeof navigator !== 'undefined' && navigator.onLine === false) onErro('Exportar precisa de conexão.')
      else onErro('Não consegui exportar «' + nome + '» agora. Tente de novo.')
    } finally { setOcupado(false) }
  }
  return (
    <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={baixar} disabled={ocupado}>
      {ocupado ? 'Exportando…' : 'Exportar «' + nome + '» (JSON)'}
    </button>
  )
}

export function ExcluirConta() {
  const auth = useAuth()
  const u = auth.user
  const [impact, setImpact] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(null)
  const [tick, setTick] = useState(0)
  const [senha, setSenha] = useState('')
  const [credential, setCredential] = useState(null)
  const [confirmandoG, setConfirmandoG] = useState(false)
  const [erroGoogle, setErroGoogle] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [transfers, setTransfers] = useState({})
  const [erros, setErros] = useState({})
  const [erroTransfer, setErroTransfer] = useState({})
  const [geral, setGeral] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [espera, iniciarEspera] = useEspera()
  const [exportErro, setExportErro] = useState('')
  const senhaRef = useRef(null)
  const confirmarRef = useRef(null)
  const selectRefs = useRef({})

  useEffect(() => {
    let vivo = true
    setCarregando(true); setErroCarga(null)
    get('/api/auth/account/impact', { noAuthRedirect: true })
      .then((r) => { if (vivo) { setImpact(r); setCarregando(false) } })
      .catch((err) => { if (vivo) { setErroCarga(err); setCarregando(false) } })
    return () => { vivo = false }
  }, [tick])

  /* FIX-SUI/SA2-01: conta só-Google não se confirma digitando o e-mail visível
     na tela — `POST /api/auth/account/delete` exige ID token fresco do Google
     (`credential`, uso único) ou token de confirmação por e-mail. Aqui pedimos
     a credencial nova via GIS (nonce por tentativa) e tratamos 401
     `reauth_required` voltando ao passo de confirmação. */
  async function confirmarComGoogle() {
    if (confirmandoG) return
    setErroGoogle(''); setConfirmandoG(true)
    let encerrado = false
    const destravar = () => { if (!encerrado) { encerrado = true; setConfirmandoG(false) } }
    try {
      await iniciarGoogle({
        onCredential: (cred) => { setCredential(cred); setErroGoogle(''); destravar() },
        onCancel: (tipo) => {
          if (tipo === 'cancel') setErroGoogle('Você cancelou a confirmação pelo Google. Tente de novo.')
          destravar()
        },
      })
    } catch {
      setErroGoogle('Não consegui abrir a confirmação pelo Google agora. Tente de novo.')
      destravar()
    }
  }

  function conferirDeNovo() {
    setTransfers({}); setErros({}); setErroTransfer({}); setGeral(null)
    setTick((t) => t + 1)
  }

  if (carregando) {
    return (
      <AuthShell largo kicker={'Sua conta · ' + (u?.name || '')} titulo="Excluir minha conta" antes={<BackLink to="/conta">Sua conta</BackLink>} rodape={false}>
        <div className="ms-auth__esqueleto" role="status" aria-busy="true" aria-label="Conferindo o que será apagado">
          <p className="ms-auth__apoio">Conferindo o que será apagado…</p>
          <span className="ms-esqueleto ms-esqueleto--texto"></span>
          <span className="ms-esqueleto ms-esqueleto--texto-2"></span>
          <span className="ms-esqueleto ms-esqueleto--campo"></span>
        </div>
      </AuthShell>
    )
  }

  if (erroCarga || !impact) {
    const offline = erroCarga && erroCarga.status === 0
    return (
      <AuthShell largo kicker={'Sua conta · ' + (u?.name || '')} titulo="Excluir minha conta" antes={<BackLink to="/conta">Sua conta</BackLink>} rodape={false}>
        <AlertaAuth
          tipo="erro"
          titulo={offline ? 'Sem conexão' : 'Não consegui conferir o que será apagado'}
          texto={offline ? 'Conferir o que será apagado precisa de conexão. Nada foi apagado.' : 'Nada foi apagado. Tente de novo em instantes.'}
          foco={false}
        >
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setTick((t) => t + 1)}>Tentar de novo</button>
        </AlertaAuth>
      </AuthShell>
    )
  }

  const eu = impact.user
  const hasPassword = !!eu.hasPassword
  const temGoogle = !!eu.hasGoogle
  const membros = ordenarMembros(impact.memberships)
  const deGM = membros.filter((m) => m.role === 'gm')
  const deJogador = membros.filter((m) => m.role === 'player')
  const comOutros = deGM.filter((m) => m.willDeleteCampaign === false && m.memberCount > 1)
  const soUnico = deGM.filter((m) => m.willDeleteCampaign === true)

  const faltas = []
  if (hasPassword) { if (!senha) faltas.push('digitar a senha atual') }
  else if (!temGoogle) faltas.push('definir uma senha primeiro')
  else if (!credential) faltas.push('confirmar com o Google')
  if (confirmar.trim() !== 'EXCLUIR') faltas.push('digitar EXCLUIR')
  for (const m of comOutros) {
    if (!transfers[m.campaignId]) faltas.push('escolher quem passa a ser mestre em «' + m.name + '»')
  }
  const podeEnviar = faltas.length === 0 && !ocupado && espera <= 0

  async function enviar(ev) {
    ev.preventDefault()
    if (ocupado || espera > 0) return
    setGeral(null)
    const e = {}
    if ((hasPassword && !senha) || (!hasPassword && !credential)) e.credencial = 'true'
    if (confirmar.trim() !== 'EXCLUIR') e.confirmar = 'Confira a palavra EXCLUIR e tente de novo.'
    const faltaT = {}
    for (const m of comOutros) if (!transfers[m.campaignId]) faltaT[m.campaignId] = 'Escolha uma pessoa.'
    const primeiro = Object.keys(faltaT)[0]
    if (primeiro) (selectRefs.current[primeiro] || {}).focus?.()
    else if (!senha && hasPassword) (senhaRef.current || {}).focus?.()
    else if (e.confirmar) (confirmarRef.current || {}).focus?.()
    setErroTransfer(faltaT)
    setErros(e)
    if (faltas.length) return
    setOcupado(true)
    const corpo = { confirm: 'EXCLUIR' }
    if (hasPassword) corpo.password = senha
    else corpo.credential = credential
    if (Object.keys(transfers).filter((k) => transfers[k]).length) corpo.transfers = Object.fromEntries(Object.entries(transfers).filter(([, v]) => v))
    try {
      const r = await post('/api/auth/account/delete', corpo, { noAuthRedirect: true })
      try {
        sessionStorage.setItem(CHAVE_CONTA_EXCLUIDA, JSON.stringify({ emailSent: !!r?.emailSent, onlyUser: !!impact.onlyUser, email: eu.email }))
      } catch { /* ignora */ }
      auth.esquecerSessao()
      navegar('/conta/excluida', { substituir: true })
    } catch (err) {
      if (err.code === 'invalid_credentials') setErros((x) => ({ ...x, senha: 'Senha atual incorreta.' }))
      else if (err.code === 'email_mismatch') setErros((x) => ({ ...x, email: 'O e-mail não confere com esta conta.' }))
      else if (err.code === 'reauth_required' || err.code === 'google_token_invalid') {
        setCredential(null)
        setGeral({ titulo: 'Confirme de novo com o Google', texto: 'Sua confirmação não vale mais (cada uma serve uma vez só). Nada foi apagado — confirme de novo para excluir.' })
      } else if (err.code === 'transfer_required' || err.code === 'transfer_invalid' || err.code === 'membership_changed') {
        /* a credencial do Google foi consumida na tentativa: pede outra */
        setCredential(null)
        setGeral({
          titulo: err.code === 'transfer_invalid' ? 'A mesa mudou' : 'A mesa mudou',
          texto: err.code === 'transfer_invalid'
            ? 'A pessoa escolhida não é mais jogador desta mesa. Nada foi apagado. Confira de novo o que vai acontecer.'
            : 'A mesa mudou desde que você abriu esta página. Nada foi apagado. Confira de novo o que vai acontecer.',
          acao: 'conferir',
        })
      } else if (err.code === 'too_many_requests') {
        const n = err.retryAfter || 60
        iniciarEspera(n)
        setGeral({ titulo: '', texto: 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' })
      } else if (err.status === 0) {
        setGeral({ titulo: 'Não foi possível excluir', texto: 'Excluir sua conta precisa de conexão. Nada foi apagado.' })
      } else {
        if (!hasPassword) setCredential(null)
        setGeral({ titulo: 'Não foi possível excluir', texto: 'Não consegui excluir sua conta agora. Nada foi apagado. Tente de novo em instantes.' })
      }
    } finally { setOcupado(false) }
  }

  return (
    <AuthShell largo kicker={'Sua conta · ' + (eu.name || '')} titulo="Excluir minha conta" antes={<BackLink to="/conta">Sua conta</BackLink>} rodape={false}>
      <p className="ms-auth__apoio">Apaga a sua conta e o que é seu. <b>Não tem volta.</b> Veja com calma o que acontece antes de confirmar.</p>

      {geral ? (
        <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto}>
          {geral.acao === 'conferir' ? <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={conferirDeNovo}>Conferir de novo</button> : null}
        </AlertaAuth>
      ) : null}
      {impact.onlyUser ? (
        <StatusBanner tipo="info" texto="Você é a única conta do Mestral. Depois de excluir, o app volta ao primeiro acesso — você pode criar outra conta quando quiser." />
      ) : null}

      <section className="conta-bloco" aria-labelledby="cx-apagado">
        <h2 className="conta-sec__titulo" id="cx-apagado">O que é apagado</h2>
        <ul className="ficha-lista-txt">
          <li><b>Sua conta:</b> seu nome, seu e-mail, sua senha e o acesso pelo Google.</li>
          <li><b>Todos os aparelhos:</b> você sai de onde estiver conectado.</li>
          <li><b>Seus personagens e fichas</b>, com os retratos.</li>
          <li><b>Sua biblioteca de NPCs</b> e os convites que você criou.</li>
          <li><b>Suas mensagens, sussurros e rolagens</b> nas mesas em que você é jogador.</li>
          <li>Os sussurros com você são apagados dos dois lados — eles já expiravam em 30 dias.</li>
        </ul>
      </section>

      <section className="conta-bloco" aria-labelledby="cx-mesas">
        <h2 className="conta-sec__titulo" id="cx-mesas">Suas mesas</h2>
        {!membros.length ? <p className="ap-p">Você não está em nenhuma mesa. Só a sua conta e seus personagens serão apagados.</p> : null}
        {membros.map((m) => {
          const nomes = (m.myCharacters || []).map((c) => c.name)
          const cid = m.campaignId
          if (m.role === 'player') {
            return (
              <div className="ms-cartao conta-mesa" key={cid}>
                <p className="ap-p">Em «{m.name}» você é <b>jogador</b>. {nomes.length
                  ? <>Você sai da mesa; seu personagem <b>{nomes[0]}</b> sai das fichas; suas mensagens e rolagens saem do feed. A mesa continua com o mestre e os outros jogadores.</>
                  : <>Você sai da mesa e suas mensagens e rolagens saem do feed. A mesa continua com o mestre e os outros jogadores.</>}</p>
                {m.status === 'archived' ? <p className="ap-note">Mesa arquivada.</p> : null}
              </div>
            )
          }
          if (m.willDeleteCampaign || m.memberCount === 1) {
            return (
              <div className="ms-cartao conta-mesa" key={cid}>
                <p className="ap-p">Em «{m.name}» você é o <b>único membro</b>. A mesa inteira é apagada: fichas, notas, sessões, combate, convites e o feed.</p>
                {nomes.length ? <p className="ap-p">Seu personagem <b>{nomes[0]}</b> sai das fichas.</p> : null}
              </div>
            )
          }
          const outros = Math.max(0, m.memberCount - 1)
          const sid = 'cx-mestre-' + cid
          return (
            <div className="ms-cartao conta-mesa" key={cid}>
              <p className="ap-p">Em «{m.name}» você é <b>mestre</b> e há {outros} {outros === 1 ? 'outra pessoa' : 'outras pessoas'}. A mesa continua — fichas, notas, sessões, handouts e o feed ficam como estão — e o seu nome nesses lugares vira <b>«Conta excluída»</b>. Escolha quem passa a ser o mestre:</p>
              {nomes.length ? <p className="ap-p">Seu personagem <b>{nomes[0]}</b> sai das fichas.</p> : null}
              <div className={'ms-campo' + (erroTransfer[cid] ? ' ms-campo--erro' : '')}>
                <label className="ms-campo__rotulo" htmlFor={sid}>Quem passa a ser mestre em «{m.name}»</label>
                <select
                  id={sid}
                  ref={(el) => { selectRefs.current[cid] = el }}
                  className="ms-selecao"
                  value={transfers[cid] || ''}
                  aria-invalid={erroTransfer[cid] ? 'true' : undefined}
                  onChange={(e) => { setTransfers((t) => ({ ...t, [cid]: e.target.value })); setErroTransfer((x) => ({ ...x, [cid]: '' })) }}
                  disabled={ocupado}
                >
                  <option value="">— Escolha —</option>
                  {(m.transferCandidates || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {erroTransfer[cid] ? <span className="ms-campo__erro" role="alert"><Icon n="alerta" s={16} />{erroTransfer[cid]}</span> : null}
              </div>
            </div>
          )
        })}
      </section>

      <section className="conta-bloco" aria-labelledby="cx-nao-apagado">
        <h2 className="conta-sec__titulo" id="cx-nao-apagado">O que não é apagado</h2>
        <ul className="ficha-lista-txt">
          <li>Os dados das outras pessoas nas mesas que continuam: as fichas delas, as mensagens, as notas e as sessões.</li>
          <li>As cópias de segurança do servidor: elas expiram sozinhas em até 90 dias e não servem para trazer sua conta de volta.</li>
          <li>Não guardamos seu nome nem seu e-mail depois de excluir. Sobram só registros técnicos de funcionamento e segurança, sem os seus dados.</li>
          <li>Detalhes na <Link to="/privacidade">Política de Privacidade</Link>.</li>
        </ul>
      </section>

      <section className="conta-bloco" aria-labelledby="cx-copia">
        <h2 className="conta-sec__titulo" id="cx-copia">Quer guardar uma cópia antes?</h2>
        {exportErro ? <p className="ap-nota" role="alert">{exportErro}</p> : null}
        {deGM.map((m) => (
          <div className="conta-copia" key={m.campaignId}>
            <p className="ap-p">Em «{m.name}», você pode baixar a mesa inteira em JSON, como em Ajustes.</p>
            <BaixarExport campaignId={m.campaignId} nome={m.name} onErro={setExportErro} />
          </div>
        ))}
        {deGM.length ? <p className="ap-note">Não vão: sussurros, convites, senhas e códigos.</p> : null}
        {!deGM.length && deJogador.length ? <p className="ap-p">Suas mensagens e a sua ficha não têm download. Se quiser guardar algo, copie da Mesa ou da Ficha antes de excluir.</p> : null}
        {deGM.length && deJogador.length ? <p className="ap-p">Nas mesas em que você é jogador, suas mensagens e sua ficha não têm download — copie da Mesa ou da Ficha antes de excluir, se quiser guardar.</p> : null}
        {membros.length ? <p className="ap-note">Baixar a cópia não exclui nada — a exclusão é só no botão lá embaixo.</p> : null}
      </section>

      <section className="conta-bloco conta-confirmar" aria-labelledby="cx-confirmar">
        <h2 className="conta-sec__titulo" id="cx-confirmar">Confirmar a exclusão</h2>
        <p className="ap-p"><b>Não tem volta.</b> Para liberar o botão, confirme que é você e digite <b>EXCLUIR</b>.</p>
        <form className="ms-auth__form" onSubmit={enviar} noValidate>
          {hasPassword ? (
            <CampoSenha
              rotulo="Senha atual"
              name="senhaExclusao"
              value={senha}
              onChange={(e) => { setSenha(e.target.value); setErros((x) => ({ ...x, senha: '' })) }}
              autoComplete="current-password"
              ajudaSenha="Sua senha atual."
              erro={erros.senha}
              disabled={ocupado}
              entradaRef={senhaRef}
            />
          ) : (
            <div className="ms-campo">
              {temGoogle ? (
                <>
                  <p className="ap-p"><b>Confirme que é você.</b> Sua conta entra pelo Google: use o Google de novo para liberar o botão. Cada confirmação vale para uma tentativa.</p>
                  {credential ? (
                    <StatusBanner tipo="sucesso" compacto texto="Confirmado com o Google. Digite EXCLUIR para liberar o botão." />
                  ) : auth.providers?.google !== false ? (
                    <BotaoGoogle rotulo="Confirmar com o Google" onClick={confirmarComGoogle} ocupado={confirmandoG} />
                  ) : (
                    <AlertaAuth tipo="aviso" texto="A confirmação pelo Google está indisponível agora. Tente de novo mais tarde — nada foi apagado." foco={false} />
                  )}
                  {erroGoogle ? <AlertaAuth tipo="erro" texto={erroGoogle} foco={false} /> : null}
                </>
              ) : (
                <>
                  <p className="ap-p"><b>Sua conta ainda não tem senha.</b> Para excluir, primeiro crie uma senha com o link que mandamos no seu e-mail e volte aqui.</p>
                  <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/conta/definir-senha">Definir senha</Link>
                </>
              )}
            </div>
          )}
          <CampoTexto rotulo="Digite EXCLUIR" erro={erros.confirmar} dica="A palavra EXCLUIR, para você não excluir por engano.">
            {(p) => (
              <input
                {...p}
                ref={confirmarRef}
                className="ms-campo__entrada"
                name="confirmarExclusao"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={ocupado}
                value={confirmar}
                onChange={(e) => { setConfirmar(e.target.value); setErros((x) => ({ ...x, confirmar: '' })) }}
              />
            )}
          </CampoTexto>
          <p className="ms-falta" role="status" aria-live="polite">{faltas.length ? 'Falta: ' + faltas.join(' · ') + '.' : ''}</p>
          <div className="ms-confirmar__acoes ms-confirmar__acoes--excluir">
            <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/conta">Cancelar</Link>
            <button type="submit" className={'ms-btn ms-btn--destrutivo ms-btn--48' + (ocupado ? ' is-carregando' : '')} disabled={!podeEnviar} aria-busy={ocupado ? 'true' : undefined}>
              {ocupado ? 'Excluindo…' : 'Excluir minha conta'}
            </button>
          </div>
        </form>
      </section>
    </AuthShell>
  )
}

/* =====================================================================
   SC-03 · /conta/excluida — Conta excluída (pública, conteúdo em memória)
   ===================================================================== */
let infoExcluida = null
export function ContaExcluida() {
  const [info, setInfo] = useState(infoExcluida)
  useEffect(() => {
    if (info) return
    try {
      const raw = sessionStorage.getItem(CHAVE_CONTA_EXCLUIDA)
      if (raw) { const j = JSON.parse(raw); setInfo(j); infoExcluida = j; sessionStorage.removeItem(CHAVE_CONTA_EXCLUIDA) }
    } catch { /* ignora */ }
  }, [info])
  return (
    <AuthShell kicker="Mestral" titulo="Sua conta foi excluída" rodape={false}
      depois={<div className="ms-auth__links"><Link className="ms-btn-link" to="/licenca">Licença e créditos</Link></div>}>
      <p className="ms-auth__apoio">Apagamos sua conta e o que era seu. Você saiu de todas as mesas e de todos os aparelhos.</p>
      {info?.emailSent && info?.email ? <StatusBanner tipo="info" compacto texto={'Se você ainda usa o e-mail ' + info.email + ', mandamos uma confirmação para lá.'} /> : null}
      {info?.onlyUser ? <StatusBanner tipo="info" compacto texto="Como esta era a única conta do Mestral, daqui em diante o app vai pedir o primeiro acesso." /> : null}
      <p className="ms-auth__apoio">Não guardamos cópia para recuperar depois. Se quiser voltar, crie uma conta nova — ela começa vazia.</p>
      <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/entrar">Entrar</Link>
      <div className="ms-auth__links"><Link className="ms-btn-link" to="/criar-conta">Quero criar outra conta</Link></div>
    </AuthShell>
  )
}
