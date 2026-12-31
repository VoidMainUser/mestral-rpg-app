import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '../components/ui.jsx'
import { useAuth, comTeto, TETO_BOOT_MS } from '../context/AuthContext.jsx'
import { useToast } from '../components/ui.jsx'
import { api, get, post, mensagemErro } from '../api.js'
import { navegar } from '../router.js'
import { destinoPosLogin, rotuloVoltar, voltarSeguro, textoPerdidos } from '../auth/voltar.js'
import { iniciarGoogle } from '../auth/gsi.js'
import {
  AuthShell, AlertaAuth, StatusBanner, BotaoGoogle, CampoSenha, BotaoEnviar, CampoTexto,
  useEspera, errosDeCampoEmail, mensagemRede, mensagem429,
} from '../components/auth.jsx'

/* E-mail digitado nas telas de «link enviado» — só em memória (some no F5, como a UX pede). */
let emailEmMemoria = ''
export function obterEmailEmMemoria() { return emailEmMemoria }
export function limparEmailEmMemoria() { emailEmMemoria = '' }

const MOTIVOS = {
  sessao: { t: 'Sua sessão expirou.', x: 'Entre de novo para continuar.', tipo: 'info' },
  senha: { t: 'Senha alterada.', x: 'Entre com a nova senha.', tipo: 'sucesso' },
  saiu: { t: 'Você saiu.', x: 'Até a próxima noite de jogo.', tipo: 'info' },
  configurada: { t: 'A mesa já está configurada.', x: 'Entre com a sua conta.', tipo: 'info' },
  confirmado: { t: 'E-mail confirmado.', x: 'Entre para continuar.', tipo: 'info' },
}

const ERROS_GOOGLE = {
  google_cancelado: 'Você cancelou o acesso pelo Google. Tente de novo ou entre com e-mail e senha.',
  google_falhou: 'Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.',
  google_nao_verificado: 'Sua conta do Google não tem e-mail verificado. Verifique no Google e tente de novo, ou entre com e-mail e senha.',
  google_sem_email: 'O Google não devolveu seu e-mail. Entre com e-mail e senha.',
  google_indisponivel: 'O acesso pelo Google está indisponível agora. Entre com e-mail e senha.',
}

function erroGoogle(err) {
  if (err.status === 0) return 'Continuar com o Google precisa de conexão.'
  if (err.code === 'google_email_unverified') return ERROS_GOOGLE.google_nao_verificado
  if (err.code === 'google_unavailable') return ERROS_GOOGLE.google_indisponivel
  if (err.code === 'too_many_requests') return mensagem429(err)
  if (err.code === 'google_token_invalid') return ERROS_GOOGLE.google_falhou
  if (err.status >= 500) return ERROS_GOOGLE.google_indisponivel
  return ERROS_GOOGLE.google_falhou
}

/* Google GIS por tela: carrega o script sob demanda e troca a credencial por sessão. */
export function useGoogle({ voltar, destino, aoEntrar }) {
  const auth = useAuth()
  const toast = useToast()
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const disponivel = auth.providers?.google !== false

  async function clicar() {
    setErro('')
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setErro('Continuar com o Google precisa de conexão.')
      return
    }
    if (!disponivel) { setErro(ERROS_GOOGLE.google_indisponivel); return }
    setOcupado(true)
    let encerrado = false
    const destravar = () => { if (!encerrado) { encerrado = true; setOcupado(false) } }
    try {
      await iniciarGoogle({
        onCredential: async (credential, nonce) => {
          setErro('')
          try {
            const r = await post('/api/auth/google', { credential, nonce }, { noAuthRedirect: true })
            await auth.entrar(r.user)
            if (aoEntrar) { aoEntrar(r.user); return }
            toast('Bem-vindo, ' + r.user.name + '!', { tipo: 'sucesso' })
            navegar(destino || destinoPosLogin(voltar))
          } catch (err) {
            setErro(erroGoogle(err))
          } finally {
            destravar()
          }
        },
        /* REV11-06: o callback do prompt do GIS é assíncrono à promessa do clique.
           Cancelamento explícito → literal google_cancelado; dispensa silenciosa
           (One Tap ignorado, «skipped») → só destrava o botão. */
        onCancel: (tipo) => {
          if (tipo === 'cancel') setErro(ERROS_GOOGLE.google_cancelado)
          destravar()
        },
      })
    } catch {
      setErro('Não consegui abrir o acesso pelo Google agora. Tente de novo ou entre com e-mail e senha.')
      destravar()
    }
  }
  return { clicar, ocupado, erro, disponivel }
}

export function LinhaGoogle({ google }) {
  if (!google.disponivel) {
    return (
      <>
        <BotaoGoogle disabled onClick={undefined} />
        <p className="ms-auth__apoio" role="status">{ERROS_GOOGLE.google_indisponivel}</p>
      </>
    )
  }
  return (
    <>
      {google.erro ? <StatusBanner tipo="erro" texto={google.erro} compacto /> : null}
      <BotaoGoogle onClick={google.clicar} ocupado={google.ocupado} />
    </>
  )
}

/* =====================================================================
   AV-01 · /entrar — Entrar na mesa
   ===================================================================== */
export function Entrar({ query }) {
  const auth = useAuth()
  const toast = useToast()
  const [f, setF] = useState({ email: '', senha: '' })
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState(null)
  const [naoVerificado, setNaoVerificado] = useState(null)
  const [reenvio, setReenvio] = useState({ ocupado: false, msg: '', erro: '' })
  const [ocupado, setOcupado] = useState(false)
  const [espera, iniciarEspera] = useEspera()
  const emailRef = useRef(null)
  const senhaRef = useRef(null)
  const voltar = voltarSeguro(query?.voltar)
  /* Contrato §4.4: o anúncio de motivo/perdidos é lido uma vez (snapshot) e some da URL
     por replaceState; F5 não repete o aviso. `voltar` e `erro` continuam na URL. */
  const inicialRef = useRef(null)
  if (inicialRef.current === null) {
    inicialRef.current = {
      motivoCodigo: query?.motivo || '',
      motivo: MOTIVOS[query?.motivo] || null,
      perdao: textoPerdidos(query?.perdidos),
    }
  }
  const motivo = inicialRef.current.motivo
  const motivoCodigo = inicialRef.current.motivoCodigo
  const perdao = inicialRef.current.perdao
  const erroGoogleUrl = ERROS_GOOGLE[query?.erro] || null
  const google = useGoogle({ voltar })

  useEffect(() => {
    if (!query) return
    if (!('motivo' in query) && !('perdidos' in query)) return
    if (window.location.pathname !== '/entrar') return
    try {
      const params = new URLSearchParams(window.location.search)
      params.delete('motivo')
      params.delete('perdidos')
      const qs = params.toString()
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash)
    } catch { /* ignora */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const esperando = espera > 0

  async function enviar(ev) {
    ev.preventDefault()
    if (esperando || ocupado) return
    setGeral(null); setNaoVerificado(null)
    const e = {}
    e.email = errosDeCampoEmail(f.email)
    if (!f.senha) e.senha = 'Digite sua senha.'
    setErros(e)
    if (e.email || e.senha) {
      if (e.email) (emailRef.current || {}).focus?.()
      else (senhaRef.current || {}).focus?.()
      return
    }
    setOcupado(true)
    try {
      const r = await post('/api/auth/login', { email: f.email.trim(), password: f.senha }, { noAuthRedirect: true })
      await auth.entrar(r.user)
      toast('Bem-vindo, ' + r.user.name + '!', { tipo: 'sucesso' })
      navegar(destinoPosLogin(voltar))
    } catch (err) {
      if (err.code === 'invalid_credentials') {
        setGeral({ titulo: 'Não foi possível entrar', texto: 'E-mail ou senha não conferem. Confira e tente de novo.' })
      } else if (err.code === 'email_not_verified') {
        setNaoVerificado({ email: f.email.trim(), msg: '', erro: '' })
      } else if (err.code === 'too_many_requests') {
        const n = err.retryAfter || 60
        iniciarEspera(n)
        setGeral({ titulo: '', texto: 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' })
      } else if (err.status === 0) {
        setGeral({ titulo: '', texto: 'Entrar precisa de conexão. Tente de novo quando o sinal voltar.' })
      } else {
        setGeral({ titulo: 'Não foi possível entrar', texto: mensagemRede('entrar') })
      }
    } finally { setOcupado(false) }
  }

  async function reenviarAtivacao() {
    if (!naoVerificado) return
    setNaoVerificado((x) => ({ ...x, erro: '', msg: '' }))
    setReenvio((r) => ({ ...r, ocupado: true }))
    try {
      await post('/api/auth/register/resend', { email: naoVerificado.email }, { noAuthRedirect: true })
      setNaoVerificado((x) => ({ ...x, msg: 'Link enviado de novo. Confira sua caixa de entrada.' }))
    } catch (err) {
      let msg
      if (err.status === 0) msg = 'Reenviar link precisa de conexão.'
      else if (err.code === 'too_many_requests') msg = 'Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.'
      else if (err.code === 'mail_unavailable') msg = 'Não consigo enviar e-mail agora. Tente mais tarde.'
      else msg = 'Não consegui reenviar o link agora. Tente de novo em instantes.'
      setNaoVerificado((x) => ({ ...x, erro: msg }))
    } finally { setReenvio((r) => ({ ...r, ocupado: false })) }
  }

  return (
    <AuthShell
      kicker="Mestral · D&D 5e 2024"
      titulo="Entrar na mesa"
      depois={rotuloVoltar(voltar) ? null : null}
    >
      {motivo ? (
        <StatusBanner tipo={motivo.tipo} titulo={motivo.t} texto={motivo.x}>
          {motivoCodigo === 'sessao' && voltar ? <p className="ap-nota">Depois de entrar, você volta para onde estava.</p> : null}
          {motivoCodigo === 'sessao' && perdao ? <p className="ap-nota">{perdao}</p> : null}
        </StatusBanner>
      ) : null}
      {erroGoogleUrl ? <StatusBanner tipo="erro" texto={erroGoogleUrl} compacto /> : null}
      {auth.erro?.offline && !auth.user ? (
        <AlertaAuth tipo="aviso" titulo="Sem conexão" foco={false} texto="Não consegui confirmar sua sessão agora. Se você já estava conectado, abra a mesa de novo quando a rede voltar — nada foi perdido.">
          <button type="button" className="ms-btn ms-btn--secundario" onClick={() => auth.recarregar()}>Tentar de novo</button>
        </AlertaAuth>
      ) : null}
      {geral ? <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto} /> : null}
      {naoVerificado ? (
        <AlertaAuth tipo="aviso" tom="aviso" titulo="Falta confirmar seu e-mail" texto={'Enviamos um link para ' + naoVerificado.email + '. Abra o link para ativar a conta, ou peça outro. Depois de confirmar, você define a sua senha.'}>
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={reenviarAtivacao} disabled={reenvio.ocupado} aria-busy={reenvio.ocupado ? 'true' : undefined}>
            {reenvio.ocupado ? 'Reenviando…' : 'Reenviar link de ativação'}
          </button>
        </AlertaAuth>
      ) : null}
      {naoVerificado?.msg ? <StatusBanner tipo="sucesso" texto={naoVerificado.msg} compacto /> : null}
      {naoVerificado?.erro ? <AlertaAuth tipo="erro" texto={naoVerificado.erro} /> : null}

      <LinhaGoogle google={google} />
      <p className="ms-auth-divisor"><span>ou entre com e-mail e senha</span></p>

      <form className="ms-auth__form" onSubmit={enviar} noValidate>
        <CampoTexto rotulo="E-mail" erro={erros.email}>
          {(p) => (
            <input
              {...p}
              ref={emailRef}
              className="ms-campo__entrada"
              name="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="voce@exemplo.com"
              required
              disabled={ocupado}
              value={f.email}
              onChange={(e) => setF((x) => ({ ...x, email: e.target.value }))}
            />
          )}
        </CampoTexto>
        <CampoSenha
          rotulo="Senha"
          name="senha"
          value={f.senha}
          onChange={(e) => setF((x) => ({ ...x, senha: e.target.value }))}
          autoComplete="current-password"
          enterKeyHint="send"
          erro={erros.senha}
          disabled={ocupado}
          required
          entradaRef={senhaRef}
        />
        <BotaoEnviar ocupado={ocupado} rotulo="Entrar" textoOcupado="Entrando…" disabled={esperando} />
        {esperando ? <p className="ap-nota" role="status">Aguarde {espera} s para tentar de novo.</p> : null}
      </form>

      <div className="ms-auth__links">
        <Link className="ms-btn-link" to="/esqueci-senha">Esqueci minha senha</Link>
        <Link className="ms-btn-link" to="/criar-conta">Criar conta</Link>
        {voltar ? <Link className="ms-btn-link" to={voltar}>{rotuloVoltar(voltar)}</Link> : null}
      </div>
    </AuthShell>
  )
}

/* =====================================================================
   AV-02 · /criar-conta — Criar conta
   ===================================================================== */
export function CriarConta() {
  const auth = useAuth()
  const [f, setF] = useState({ nome: '', email: '', senha: '' })
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [espera, iniciarEspera] = useEspera()
  const refs = { nome: useRef(null), email: useRef(null), senha: useRef(null) }
  const google = useGoogle({})

  async function enviar(ev) {
    ev.preventDefault()
    if (espera > 0 || ocupado) return
    setGeral(null)
    const e = {}
    const nome = f.nome.trim()
    if (!nome) e.nome = 'Digite seu nome.'
    else if (nome.length < 2) e.nome = 'O nome precisa de pelo menos 2 caracteres.'
    else if (nome.length > 80) e.nome = 'O nome pode ter até 80 caracteres.'
    e.email = errosDeCampoEmail(f.email)
    if (!f.senha) e.senha = 'Digite uma senha.'
    else if (f.senha.length < 10) e.senha = 'A senha precisa de pelo menos 10 caracteres.'
    setErros(e)
    const primeiro = ['nome', 'email', 'senha'].find((k) => e[k])
    if (primeiro) { (refs[primeiro].current || {}).focus?.(); return }
    setOcupado(true)
    try {
      await post('/api/auth/register', { name: nome, email: f.email.trim(), password: f.senha }, { noAuthRedirect: true })
      emailEmMemoria = f.email.trim()
      navegar('/criar-conta/enviado')
    } catch (err) {
      if (err.status === 0) setGeral({ titulo: 'Não foi possível criar sua conta', texto: 'Criar conta precisa de conexão. Tente de novo quando o sinal voltar.' })
      else if (err.code === 'too_many_requests') { const n = err.retryAfter || 60; iniciarEspera(n); setGeral({ titulo: '', texto: 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' }) }
      else if (err.code === 'mail_unavailable') setGeral({ titulo: 'Não foi possível criar sua conta', texto: 'Não consigo enviar e-mail agora. Tente mais tarde.' })
      else if (err.code === 'invalid_input') setGeral({ titulo: 'Não foi possível criar sua conta', texto: 'Confira os campos e tente de novo.' })
      else setGeral({ titulo: 'Não foi possível criar sua conta', texto: mensagemRede('criar') })
    } finally { setOcupado(false) }
  }

  return (
    <AuthShell titulo="Criar conta" apoio="Sua conta serve para todas as mesas que você jogar ou mestrar.">
      {geral ? <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto} /> : null}
      <form className="ms-auth__form" onSubmit={enviar} noValidate>
        <CampoTexto rotulo="Seu nome" erro={erros.nome}>
          {(p) => (
            <input {...p} ref={refs.nome} className="ms-campo__entrada" name="nome" autoComplete="name" autoCapitalize="words" enterKeyHint="next" maxLength={80} required disabled={ocupado} value={f.nome} onChange={(e) => setF((x) => ({ ...x, nome: e.target.value }))} />
          )}
        </CampoTexto>
        <CampoTexto rotulo="E-mail" erro={erros.email}>
          {(p) => (
            <input {...p} ref={refs.email} className="ms-campo__entrada" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} enterKeyHint="next" placeholder="voce@exemplo.com" required disabled={ocupado} value={f.email} onChange={(e) => setF((x) => ({ ...x, email: e.target.value }))} />
          )}
        </CampoTexto>
        <CampoSenha
          rotulo="Senha"
          name="senha"
          value={f.senha}
          onChange={(e) => setF((x) => ({ ...x, senha: e.target.value }))}
          autoComplete="new-password"
          minLength={10}
          maxLength={200}
          enterKeyHint="send"
          erro={erros.senha}
          disabled={ocupado}
          required
          requisitos
          entradaRef={refs.senha}
        />
        <BotaoEnviar ocupado={ocupado} rotulo="Criar conta" textoOcupado="Criando conta…" disabled={espera > 0} />
        {espera > 0 ? <p className="ap-nota" role="status">Aguarde {espera} s para tentar de novo.</p> : null}
      </form>
      <p className="ms-auth-divisor"><span>ou</span></p>
      <LinhaGoogle google={google} />
      <div className="ms-auth__links">
        <p className="ms-auth__linha"><span>Já tem conta?</span> <Link className="ms-btn-link" to="/entrar">Entrar</Link></p>
      </div>
    </AuthShell>
  )
}

/* =====================================================================
   AV-03 / AV-05 · link enviado (mesmo componente, copy diferente)
   ===================================================================== */
function LinkEnviado({ variante }) {
  const [email, setEmail] = useState(() => emailEmMemoria)
  const [ocupado, setOcupado] = useState(false)
  const [msg, setMsg] = useState('')
  const [erro, setErro] = useState('')
  const [espera, iniciarEspera] = useEspera()
  const [cooldown, setCooldown] = useState(0)
  const cadastro = variante === 'cadastro'
  const titulo = 'Verifique seu e-mail'

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const t = setTimeout(() => setCooldown((s) => (s <= 1 ? 0 : s - 1)), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const corpo = cadastro
    ? (email
      ? <>Mandamos um link para <b>{email}</b>. Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha. O link vale por 24 horas e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.</>
      : <>Mandamos um link para o e-mail que você digitou. Se ele já tem conta no Mestral, o link serve para entrar e criar uma nova senha. O link vale por 24 horas e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.</>)
    : (email
      ? <>Se existir uma conta com <b>{email}</b>, enviamos um link para criar uma nova senha. O link vale por 30 minutos e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.</>
      : <>Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha. O link vale por 30 minutos e serve uma vez só. Não achou? Olhe em Spam ou Lixo eletrônico.</>)

  async function reenviar() {
    if (cooldown > 0 || espera > 0 || ocupado) return
    setMsg(''); setErro('')
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { setErro('Reenviar link precisa de conexão.'); return }
    if (!email) { setErro('Volte e digite o e-mail de novo para pedir outro link.'); return }
    setOcupado(true)
    try {
      if (cadastro) await post('/api/auth/register/resend', { email }, { noAuthRedirect: true })
      else await post('/api/auth/forgot-password', { email }, { noAuthRedirect: true })
      setMsg(cadastro ? 'Link enviado de novo. Confira sua caixa de entrada.' : 'Se a conta existir, o link foi enviado de novo.')
      setCooldown(60)
    } catch (err) {
      if (err.status === 0) setErro('Reenviar link precisa de conexão.')
      else if (err.code === 'too_many_requests') { const n = err.retryAfter || 60; iniciarEspera(n); setErro((cadastro ? 'Espere ' : 'Muitas tentativas. Aguarde ') + n + ' s para pedir outro link.') }
      else if (err.code === 'mail_unavailable') setErro('Não consigo enviar e-mail agora. Tente mais tarde.')
      else setErro('Não consegui reenviar o link agora. Tente de novo em instantes.')
    } finally { setOcupado(false) }
  }

  const bloqueado = ocupado || cooldown > 0 || espera > 0
  const rotulo = ocupado ? 'Reenviando…' : cooldown > 0 ? 'Reenviar em ' + cooldown + ' s' : 'Reenviar link'

  return (
    <AuthShell titulo={titulo}>
      <p className="ms-auth__apoio">{corpo}</p>
      {msg ? <StatusBanner tipo="sucesso" texto={msg} compacto /> : null}
      {erro ? <AlertaAuth tipo="erro" texto={erro} /> : null}
      <button type="button" className={'ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco' + (ocupado ? ' is-carregando' : '')} onClick={reenviar} disabled={bloqueado} aria-busy={ocupado ? 'true' : undefined}>
        {ocupado ? <span className="ms-auth__enviando"><span className="ms-girando" aria-hidden="true"></span>Reenviando…</span> : rotulo}
      </button>
      {cooldown > 0 ? <p className="ap-nota" role="status">Reenviar em {cooldown} s</p> : null}
      {espera > 0 ? <p className="ap-nota" role="status">Aguarde {espera} s para pedir outro link.</p> : null}
      <div className="ms-auth__links">
        {cadastro
          ? <Link className="ms-btn-link" to="/criar-conta">Trocar e-mail</Link>
          : <Link className="ms-btn-link" to="/esqueci-senha">Usei outro e-mail</Link>}
        {cadastro
          ? <Link className="ms-btn-link" to="/entrar">Já tenho conta — entrar</Link>
          : <Link className="ms-btn-link" to="/entrar">Voltar a entrar</Link>}
      </div>
      {cadastro && email ? <p className="ap-nota">O e-mail digitado foi {email}. Se não foi você, ignore a mensagem — o link expira sozinho.</p> : null}
    </AuthShell>
  )
}

export function CriarContaEnviado() { return <LinkEnviado variante="cadastro" /> }
export function EsqueciSenhaEnviado() { return <LinkEnviado variante="redefinicao" /> }

/* =====================================================================
   AV-04 · /esqueci-senha — Esqueci minha senha
   ===================================================================== */
export function EsqueciSenha() {
  const [email, setEmail] = useState('')
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [espera, iniciarEspera] = useEspera()
  const emailRef = useRef(null)

  async function enviar(ev) {
    ev.preventDefault()
    if (ocupado || espera > 0) return
    setGeral(null)
    const e = {}
    e.email = errosDeCampoEmail(email, { vazio: 'Digite o e-mail da sua conta.' })
    setErros(e)
    if (e.email) { (emailRef.current || {}).focus?.(); return }
    setOcupado(true)
    try {
      await post('/api/auth/forgot-password', { email: email.trim() }, { noAuthRedirect: true })
      emailEmMemoria = email.trim()
      navegar('/esqueci-senha/enviado')
    } catch (err) {
      if (err.status === 0) setGeral({ titulo: '', texto: 'Enviar o link precisa de conexão.' })
      else if (err.code === 'too_many_requests') { const n = err.retryAfter || 60; iniciarEspera(n); setGeral({ titulo: '', texto: 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' }) }
      else if (err.code === 'mail_unavailable') setGeral({ titulo: 'Não foi possível enviar o link', texto: 'Não consigo enviar e-mail agora. Tente mais tarde.' })
      else setGeral({ titulo: 'Não foi possível enviar o link', texto: mensagemRede('enviar') })
    } finally { setOcupado(false) }
  }

  return (
    <AuthShell titulo="Esqueci minha senha" apoio="Digite o e-mail da sua conta. Mandamos um link para você criar uma nova senha.">
      {geral ? <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto} /> : null}
      <form className="ms-auth__form" onSubmit={enviar} noValidate>
        <CampoTexto rotulo="E-mail" erro={erros.email}>
          {(p) => (
            <input {...p} ref={emailRef} className="ms-campo__entrada" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} enterKeyHint="send" placeholder="voce@exemplo.com" required disabled={ocupado} value={email} onChange={(e) => setEmail(e.target.value)} />
          )}
        </CampoTexto>
        <BotaoEnviar ocupado={ocupado} rotulo="Enviar link" textoOcupado="Enviando…" disabled={espera > 0} />
        {espera > 0 ? <p className="ap-nota" role="status">Aguarde {espera} s para tentar de novo.</p> : null}
      </form>
      <div className="ms-auth__links">
        <Link className="ms-btn-link" to="/entrar">Voltar a entrar</Link>
      </div>
    </AuthShell>
  )
}

/* =====================================================================
   AV-06 · /confirmar-email?token=… — Confirmar e-mail
   ===================================================================== */
export function ConfirmarEmail({ query }) {
  const auth = useAuth()
  const token = typeof query?.token === 'string' ? query.token : ''
  const voltar = voltarSeguro(query?.voltar)
  const [estado, setEstado] = useState({ fase: token ? 'confirmando' : 'sem-token', erro: null, user: null })
  const [espera, iniciarEspera] = useEspera()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!token) { setEstado({ fase: 'sem-token', erro: null, user: null }); return undefined }
    let vivo = true
    setEstado({ fase: 'confirmando', erro: null, user: null })
    post('/api/auth/verify-email', { token }, { noAuthRedirect: true })
      .then((r) => {
        /* A sessão (cookie) já foi aberta pelo servidor. A UI segura o usuário em memória
           até [Continuar]: enquanto não entra no AuthContext, a rota /confirmar-email não
           redireciona e a tela «E-mail confirmado» aparece (AV-06). */
        if (!vivo) return
        setEstado({ fase: 'ok', erro: null, user: r.user })
      })
      .catch((err) => {
        if (!vivo) return
        if (err.code === 'too_many_requests') iniciarEspera(err.retryAfter || 60)
        setEstado({ fase: 'erro', erro: err, user: null })
      })
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, tick])

  async function continuar() {
    if (estado.user) await auth.entrar(estado.user)
    navegar(destinoPosLogin(voltar))
  }

  async function definirSenha() {
    if (estado.user) await auth.entrar(estado.user)
    navegar('/conta/definir-senha')
  }

  if (estado.fase === 'confirmando') {
    return (
      <AuthShell titulo="Confirmar e-mail">
        <div className="ms-auth__esqueleto" role="status" aria-busy="true" aria-label="Confirmando seu e-mail">
          <p className="ms-auth__apoio">Confirmando seu e-mail…</p>
          <span className="ms-esqueleto ms-esqueleto--campo"></span>
          <span className="ms-esqueleto ms-esqueleto--botao"></span>
        </div>
      </AuthShell>
    )
  }

  if (estado.fase === 'sem-token') {
    return (
      <AuthShell titulo="Link incompleto" apoio="Abra o link do e-mail de novo.">
        <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/entrar">Ir para Entrar</Link>
      </AuthShell>
    )
  }

  if (estado.fase === 'ok') {
    /* FIX-SUI/SA-01: confirmar uma conta pendente zera a senha escolhida antes
       da verificação — a UI orienta a definir a senha antes de seguir. */
    if (estado.user?.hasPassword === false) {
      return (
        <AuthShell titulo="E-mail confirmado" apoio="Sua conta está confirmada. Agora defina a sua senha para entrar com e-mail e senha.">
          <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={definirSenha}>Definir senha</button>
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" onClick={continuar}>Continuar para o Mestral</button>
        </AuthShell>
      )
    }
    return (
      <AuthShell titulo="E-mail confirmado" apoio="Sua conta está pronta. Boas sessões de jogo.">
        <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={continuar}>Continuar</button>
      </AuthShell>
    )
  }

  const err = estado.erro
  if (err && err.code === 'link_invalid') {
    return (
      <AuthShell titulo="Não deu para confirmar este e-mail" apoio="Este link expirou ou já foi usado. Entre com a sua conta; se ainda não ativou, peça outro link ao entrar.">
        <div className="ms-auth__acoes">
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/entrar">Ir para Entrar</Link>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/criar-conta">Criar conta de novo</Link>
        </div>
      </AuthShell>
    )
  }
  const offline = err && err.status === 0
  const txt = offline
    ? 'Confirmar e-mail precisa de conexão. Abra o link de novo quando a internet voltar.'
    : err && err.code === 'too_many_requests'
      ? 'Muitas tentativas. Aguarde ' + (err.retryAfter || espera || 60) + ' s e tente de novo.'
      : 'Não consegui confirmar seu e-mail agora.'
  return (
    <AuthShell titulo="Confirmar e-mail">
      <AlertaAuth tipo="erro" texto={txt} foco={false} />
      <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={() => setTick((t) => t + 1)} disabled={espera > 0}>Tentar de novo</button>
      <div className="ms-auth__links"><Link className="ms-btn-link" to="/entrar">Ir para Entrar</Link></div>
    </AuthShell>
  )
}

/* =====================================================================
   AV-07 · /redefinir-senha?token=… — Redefinir senha
   ===================================================================== */
/* FIX-W2 (U7-A1 / AX-29): base64url de 32 bytes = 43 chars — o mesmo formato do
   servidor (isWellFormedAuthToken, contrato §3.12.1). Lixo é rejeitado aqui, antes
   de qualquer chamada. */
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/

/* O link é conferido NA MONTAGEM pelo GET sem consumo do FIX-W1 (contrato §3.12.1):
   sempre 200 { valido: true } ou { valido: false, motivo }, nunca consome o token.
   Cobre também o token expirado/usado em OUTRO aparelho — fecha o U7-A1. O atalho
   localStorage['mestral.reset.usados'] do FIX-U6 foi removido (o GET o torna
   redundante e ninguém guarda token em claro no aparelho). */
function urlVerificarToken(token) {
  return '/api/auth/reset-password/' + encodeURIComponent(token) + '/verify'
}

export function RedefinirSenha({ query }) {
  const token = typeof query?.token === 'string' ? query.token : ''
  const formatoOk = TOKEN_RE.test(token)
  /* fase: sem-token | conferindo | invalido | form | erro */
  const [fase, setFase] = useState(() => (!token ? 'sem-token' : formatoOk ? 'conferindo' : 'invalido'))
  const [nova, setNova] = useState('')
  const [erro, setErro] = useState('')
  const [geral, setGeral] = useState(null)
  const [conferirErro, setConferirErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const [ocupado, setOcupado] = useState(false)
  const [espera, iniciarEspera] = useEspera()
  const novaRef = useRef(null)

  useEffect(() => {
    if (!token || !formatoOk) return undefined
    let vivo = true
    setConferirErro(null)
    setFase('conferindo')
    comTeto(TETO_BOOT_MS, (signal) => get(urlVerificarToken(token), { signal, noAuthRedirect: true }))
      .then((r) => {
        if (!vivo) return
        if (r && r.valido === true) { setFase('form'); return }
        setFase('invalido')
      })
      .catch((err) => {
        if (!vivo) return
        if (err && err.code === 'too_many_requests') iniciarEspera(err.retryAfter || 60)
        setConferirErro(err || { code: 'erro' })
        setFase('erro')
      })
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, formatoOk, tentativa])

  async function enviar(ev) {
    ev.preventDefault()
    if (ocupado || espera > 0) return
    setGeral(null); setErro('')
    if (!nova) { setErro('Digite uma senha.'); (novaRef.current || {}).focus?.(); return }
    if (nova.length < 10) { setErro('A senha precisa de pelo menos 10 caracteres.'); (novaRef.current || {}).focus?.(); return }
    setOcupado(true)
    try {
      await post('/api/auth/reset-password', { token, newPassword: nova }, { noAuthRedirect: true })
      navegar('/entrar?motivo=senha')
    } catch (err) {
      if (err.code === 'link_invalid') setFase('invalido')
      else if (err.code === 'too_many_requests') { const n = err.retryAfter || 60; iniciarEspera(n); setGeral({ titulo: '', texto: 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' }) }
      else if (err.status === 0) setGeral({ titulo: '', texto: 'Redefinir senha precisa de conexão.' })
      else if (err.code === 'invalid_input') setErro('A senha precisa de pelo menos 10 caracteres.')
      else setGeral({ titulo: 'Não foi possível salvar a nova senha', texto: mensagemRede('salvar') })
    } finally { setOcupado(false) }
  }

  if (fase === 'sem-token') {
    return (
      <AuthShell titulo="Link incompleto" apoio="Abra o link do e-mail de novo, ou peça um novo.">
        <div className="ms-auth__acoes">
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/esqueci-senha">Pedir novo link</Link>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Voltar a entrar</Link>
        </div>
      </AuthShell>
    )
  }

  if (fase === 'invalido') {
    return (
      <AuthShell titulo="Este link não vale mais" apoio="Ele expirou ou já foi usado. Peça um novo link para criar a sua senha.">
        <div className="ms-auth__acoes">
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/esqueci-senha">Pedir novo link</Link>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Voltar a entrar</Link>
        </div>
      </AuthShell>
    )
  }

  if (fase === 'conferindo') {
    return (
      <AuthShell titulo="Redefinir senha">
        <div className="ms-auth__esqueleto" role="status" aria-busy="true" aria-live="polite" aria-label="Conferindo o link">
          <p className="ms-auth__apoio">Conferindo o link…</p>
          <span className="ms-esqueleto ms-esqueleto--campo"></span>
          <span className="ms-esqueleto ms-esqueleto--botao"></span>
        </div>
      </AuthShell>
    )
  }

  if (fase === 'erro') {
    const err = conferirErro || {}
    const txt = err.status === 0
      ? 'Redefinir senha precisa de conexão.'
      : err.code === 'tempo_esgotado'
        ? 'O servidor demorou para responder. Tente de novo em instantes.'
        : err.code === 'too_many_requests'
          ? 'Muitas tentativas. Aguarde ' + (err.retryAfter || espera || 60) + ' s e tente de novo.'
          : 'Não consegui conferir o link agora. Tente de novo em instantes.'
    return (
      <AuthShell titulo="Redefinir senha">
        <AlertaAuth tipo="erro" texto={txt} foco={false} />
        <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={() => setTentativa((t) => t + 1)} disabled={espera > 0}>Tentar de novo</button>
        {espera > 0 ? <p className="ap-nota" role="status">Aguarde {espera} s para tentar de novo.</p> : null}
        <div className="ms-auth__links">
          <Link className="ms-btn-link" to="/esqueci-senha">Pedir novo link</Link>
          <Link className="ms-btn-link" to="/entrar">Voltar a entrar</Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell titulo="Redefinir senha" apoio="Crie uma nova senha para a sua conta. Ao salvar, as outras sessões desta conta serão encerradas.">
      {geral ? <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto} /> : null}
      <form className="ms-auth__form" onSubmit={enviar} noValidate>
        <CampoSenha
          rotulo="Nova senha"
          name="novaSenha"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          autoComplete="new-password"
          minLength={10}
          maxLength={200}
          enterKeyHint="send"
          erro={erro}
          disabled={ocupado}
          required
          requisitos
          entradaRef={novaRef}
        />
        <BotaoEnviar ocupado={ocupado} rotulo="Salvar nova senha" textoOcupado="Salvando…" disabled={espera > 0} />
        {espera > 0 ? <p className="ap-nota" role="status">Aguarde {espera} s para tentar de novo.</p> : null}
      </form>
      <div className="ms-auth__links">
        <Link className="ms-btn-link" to="/esqueci-senha">Pedir novo link</Link>
        <Link className="ms-btn-link" to="/entrar">Voltar a entrar</Link>
      </div>
    </AuthShell>
  )
}

/* =====================================================================
   AV-10 · /trocar-senha — Trocar senha (conta autenticada)
   ===================================================================== */
export function TrocarSenha() {
  const auth = useAuth()
  const toast = useToast()
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState(null)
  const [soGoogle, setSoGoogle] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [espera, iniciarEspera] = useEspera()
  const atualRef = useRef(null)
  const novaRef = useRef(null)

  if (soGoogle || auth.user?.hasPassword === false) {
    return (
      <AuthShell kicker={'Sua conta · ' + (auth.user?.name || '')} titulo="Trocar senha">
        <p className="ms-auth__apoio">Sua conta entra pelo Google e ainda não tem senha. Para criar uma, use «Esqueci minha senha» — mandamos um link no seu e-mail.</p>
        <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/esqueci-senha">Ir para Esqueci minha senha</Link>
        <div className="ms-auth__links"><Link className="ms-btn-link" to="/conta">Voltar para Sua conta</Link></div>
      </AuthShell>
    )
  }

  async function enviar(ev) {
    ev.preventDefault()
    if (ocupado || espera > 0) return
    setGeral(null)
    const e = {}
    if (!atual) e.atual = 'Digite a senha atual.'
    if (!nova) e.nova = 'Digite uma senha.'
    else if (nova.length < 10) e.nova = 'A senha precisa de pelo menos 10 caracteres.'
    setErros(e)
    if (e.atual) { (atualRef.current || {}).focus?.(); return }
    if (e.nova) { (novaRef.current || {}).focus?.(); return }
    setOcupado(true)
    try {
      const r = await post('/api/auth/change-password', { currentPassword: atual, newPassword: nova }, { noAuthRedirect: true })
      if (r?.user) auth.definirUsuario(r.user)
      setAtual(''); setNova('')
      toast('Senha alterada. As outras sessões desta conta foram encerradas.', { tipo: 'sucesso' })
      navegar('/conta')
    } catch (err) {
      if (err.code === 'invalid_credentials') setErros({ atual: 'Senha atual incorreta.' })
      else if (err.code === 'password_not_set') setSoGoogle(true)
      else if (err.code === 'too_many_requests') { const n = err.retryAfter || 60; iniciarEspera(n); setGeral({ titulo: '', texto: 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.' }) }
      else if (err.status === 0) setGeral({ titulo: '', texto: 'Trocar senha precisa de conexão.' })
      else setGeral({ titulo: 'Não foi possível trocar a senha', texto: mensagemRede('salvar') })
    } finally { setOcupado(false) }
  }

  return (
    <AuthShell kicker={'Sua conta · ' + (auth.user?.name || '')} titulo="Trocar senha" apoio="Confirme a senha atual e escolha a nova. Ao salvar, as outras sessões desta conta serão encerradas.">
      {geral ? <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto} /> : null}
      <form className="ms-auth__form" onSubmit={enviar} noValidate>
        <CampoSenha rotulo="Senha atual" name="senhaAtual" value={atual} onChange={(e) => setAtual(e.target.value)} autoComplete="current-password" erro={erros.atual} disabled={ocupado} required entradaRef={atualRef} />
        <CampoSenha rotulo="Nova senha" name="novaSenha" value={nova} onChange={(e) => setNova(e.target.value)} autoComplete="new-password" minLength={10} maxLength={200} enterKeyHint="send" erro={erros.nova} disabled={ocupado} required requisitos entradaRef={novaRef} />
        <BotaoEnviar ocupado={ocupado} rotulo="Trocar senha" textoOcupado="Salvando…" disabled={espera > 0} />
      </form>
      <div className="ms-auth__links">
        <Link className="ms-btn-link" to="/conta">Voltar para Sua conta</Link>
        <Link className="ms-btn-link" to="/campanhas">Minhas campanhas</Link>
      </div>
    </AuthShell>
  )
}
