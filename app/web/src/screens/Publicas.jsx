import { useEffect, useMemo, useRef, useState } from 'react'
import { PublicShell } from '../components/Shells.jsx'
import { Avatar, Aviso, BlocoErro, Campo, Dialogo, EsqueletoCartoes, EsqueletoLinhas, Icon, Selo, Vazio, useRecurso, useToast } from '../components/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { navegar } from '../router.js'
import { api, get, post, mensagemErro, novoRequestId, ehOffline } from '../api.js'
import { Link } from '../components/ui.jsx'

function dataBR(iso) {
  if (!iso) return ''
  const p = String(iso).slice(0, 10).split('-')
  return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(iso)
}
function dataHoraBR(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const dois = (n) => String(n).padStart(2, '0')
  return dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + ' ' + dois(d.getHours()) + ':' + dois(d.getMinutes())
}
function emailValido(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim()) }

export function NaoEncontrada() {
  return (
    <PublicShell>
      <h1 className="ap-h1">Página não encontrada</h1>
      <p className="ap-meta">Essa tela não existe no Mestral.</p>
      <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/campanhas">Ir para Minhas campanhas</Link>
    </PublicShell>
  )
}

export function PrimeiroAcesso() {
  const auth = useAuth()
  const toast = useToast()
  const [f, setF] = useState({ nome: '', email: '', senha: '' })
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function enviar(ev) {
    ev.preventDefault()
    setGeral('')
    const e = {}
    if (f.nome.trim().length < 2) e.nome = 'Informe seu nome (2–80).'
    if (!emailValido(f.email)) e.email = 'Informe um e-mail válido.'
    if (f.senha.length < 10) e.senha = 'A senha precisa de pelo menos 10 caracteres.'
    setErros(e)
    if (Object.keys(e).length) { setGeral('Confira os campos destacados.'); return }
    setOcupado(true)
    try {
      const r = await post('/api/auth/setup', { name: f.nome.trim(), email: f.email.trim(), password: f.senha }, { noAuthRedirect: true })
      await auth.entrar(r.user)
      toast('Mesa configurada. Bem-vindo, ' + r.user.name + '!', { tipo: 'sucesso' })
      navegar('/campanhas')
    } catch (err) {
      if (err.code === 'setup_closed') { toast('A mesa já está configurada — entre com sua conta.', { tipo: 'aviso' }); navegar('/entrar?motivo=configurada') }
      else if (err.code === 'invalid_input' && err.issues?.length) {
        const mapa = {}
        for (const i of err.issues) { const k = Array.isArray(i.path) ? i.path[0] : null; if (k) mapa[k === 'password' ? 'senha' : k === 'name' ? 'nome' : k] = i.message }
        setErros(mapa); setGeral('O servidor recusou os dados: ' + err.issues.map((i) => i.message).join(' · '))
      } else setGeral(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  return (
    <PublicShell>
      <p className="ap-kicker">Primeiro acesso · 0 usuários</p>
      <h1 className="ap-h1" tabIndex={-1}>Sua mesa começa aqui</h1>
      <p className="ap-meta">Você é o primeiro a chegar: crie a <b>conta de mestre</b>. Depois a mesa guia convite → ficha → primeira rolagem.</p>
      <form className="form-col" onSubmit={enviar} noValidate>
        {geral ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Confira os campos</p><p className="ms-alerta__texto">{geral}</p></div></div> : null}
        <Campo rotulo="Seu nome" erro={erros.nome}>
          <input className="ms-campo__entrada" name="nome" autoComplete="name" maxLength={80} required value={f.nome} onChange={(e) => setF((x) => ({ ...x, nome: e.target.value }))} autoFocus />
        </Campo>
        <Campo rotulo="E-mail" erro={erros.email}>
          <input className="ms-campo__entrada" name="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@exemplo.com" required value={f.email} onChange={(e) => setF((x) => ({ ...x, email: e.target.value }))} />
        </Campo>
        <Campo rotulo="Senha" dica="Pelo menos 10 caracteres." erro={erros.senha}>
          <input className="ms-campo__entrada" name="senha" type="password" autoComplete="new-password" minLength={10} required value={f.senha} onChange={(e) => setF((x) => ({ ...x, senha: e.target.value }))} />
        </Campo>
        <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado}>{ocupado ? 'Criando…' : 'Criar conta de mestre'}</button>
        <p className="ap-nota">Já tem uma mesa configurada? <Link to="/entrar">Entrar</Link>.</p>
      </form>
    </PublicShell>
  )
}

export function Entrar({ query }) {
  const auth = useAuth()
  const toast = useToast()
  const [f, setF] = useState({ email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const motivo = query?.motivo
  const msg = motivo === 'configurada' ? { t: 'A mesa já está configurada.', x: 'Entre com a sua conta.', tipo: 'info' }
    : motivo === 'sessao' ? { t: 'Sua sessão expirou.', x: 'Entre de novo para continuar.', tipo: 'info' }
      : motivo === 'senha' ? { t: 'Senha alterada.', x: 'Entre com a nova senha.', tipo: 'sucesso' }
        : motivo === 'saiu' ? { t: 'Você saiu.', x: 'Até a próxima noite de jogo.', tipo: 'info' } : null
  const voltar = typeof query?.voltar === 'string' && query.voltar.startsWith('/') && !query.voltar.startsWith('//') ? query.voltar : null

  async function enviar(ev) {
    ev.preventDefault()
    setErro('')
    if (!emailValido(f.email) || !f.senha) { setErro('Informe e-mail e senha.'); return }
    setOcupado(true)
    try {
      const r = await post('/api/auth/login', { email: f.email.trim(), password: f.senha }, { noAuthRedirect: true })
      await auth.entrar(r.user)
      toast('Bem-vindo, ' + r.user.name + '!', { tipo: 'sucesso' })
      navegar(voltar || '/campanhas')
    } catch (err) {
      if (err.code === 'invalid_credentials') setErro('E-mail ou senha incorretos.')
      else if (err.code === 'too_many_requests') setErro('Muitas tentativas. Espere ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else setErro(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  return (
    <PublicShell>
      <p className="ap-kicker">Mestral · D&amp;D 5e 2024</p>
      <h1 className="ap-h1" tabIndex={-1}>Entrar na mesa</h1>
      {msg ? <Aviso titulo={msg.t} texto={msg.x} tipo={msg.tipo} /> : null}
      {auth.erro?.offline && !auth.user ? (
        <div className="ms-alerta ms-alerta--aviso" role="status" data-boot="offline">
          <Icon n="alerta" s={20} />
          <div className="ms-alerta__corpo">
            <p className="ms-alerta__titulo">Sem conexão</p>
            <p className="ms-alerta__texto">Não consegui confirmar sua sessão agora. Se você já estava conectado, abra a mesa de novo quando a rede voltar — nada foi perdido.</p>
            <div className="ms-alerta__acao"><button type="button" className="ms-btn ms-btn--secundario" onClick={() => auth.recarregar()}>Tentar de novo</button></div>
          </div>
        </div>
      ) : null}
      <form className="form-col" onSubmit={enviar} noValidate>
        {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível entrar</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
        <Campo rotulo="E-mail">
          <input className="ms-campo__entrada" name="email" type="email" autoComplete="username" inputMode="email" placeholder="voce@exemplo.com" required value={f.email} onChange={(e) => setF((x) => ({ ...x, email: e.target.value }))} autoFocus />
        </Campo>
        <Campo rotulo="Senha">
          <input className="ms-campo__entrada" name="senha" type="password" autoComplete="current-password" required value={f.senha} onChange={(e) => setF((x) => ({ ...x, senha: e.target.value }))} />
        </Campo>
        <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <div className="entrar-links">
        <Link to="/redefinir-senha">Trocar senha</Link>
        {voltar && voltar.includes('convite') ? <Link to={voltar}>Voltar ao convite</Link> : null}
        <Link to="/licenca">Licença e créditos</Link>
        <Link to="/privacidade">Política de Privacidade</Link>
        <Link to="/termos">Termos de Serviço</Link>
      </div>
      <p className="ap-nota">A senha só é trocada pelo próprio usuário conectado (em «Trocar senha»). O Mestral não envia e-mail nem gera código de redefinição pelo mestre.</p>
      {auth.setupRequired && !auth.erro ? <p className="ap-meta">A mesa ainda não foi configurada. <Link to="/primeiro-acesso">Criar a conta de mestre</Link>.</p> : null}
    </PublicShell>
  )
}

/* FF/S-01: o reset delegado (código gerado pelo mestre) foi removido no BF. A senha só é
   trocada pelo próprio usuário autenticado, informando a senha atual (POST /api/auth/change-password). */
export function TrocarSenha() {
  const auth = useAuth()
  const toast = useToast()
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function enviar(ev) {
    ev.preventDefault()
    setErro('')
    if (!atual) { setErro('Informe a senha atual.'); return }
    if (nova.length < 10) { setErro('A nova senha precisa de pelo menos 10 caracteres.'); return }
    setOcupado(true)
    try {
      // noAuthRedirect: senha atual errada devolve 401 invalid_credentials e não deve derrubar a sessão
      await post('/api/auth/change-password', { currentPassword: atual, newPassword: nova }, { noAuthRedirect: true })
      setAtual(''); setNova('')
      toast('Senha alterada. As outras sessões desta conta foram encerradas.', { tipo: 'sucesso' })
      navegar('/campanhas')
    } catch (err) {
      if (err.code === 'invalid_credentials') setErro('Senha atual incorreta.')
      else if (err.code === 'too_many_requests') setErro('Muitas tentativas. Espere ' + (err.retryAfter || 60) + ' s.')
      else setErro(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  if (!auth.user) {
    return (
      <PublicShell>
        <p className="ap-kicker">Sua conta</p>
        <h1 className="ap-h1" tabIndex={-1}>Trocar senha</h1>
        <p className="ap-meta">Entre com a sua conta para trocar a senha. Por segurança, a senha só é trocada pelo próprio usuário conectado — o mestre não gera código nem redefine a senha de ninguém.</p>
        <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/entrar?voltar=%2Fredefinir-senha">Entrar para trocar a senha</Link>
      </PublicShell>
    )
  }

  return (
    <PublicShell>
      <p className="ap-kicker">Sua conta · {auth.user.name}</p>
      <h1 className="ap-h1" tabIndex={-1}>Trocar senha</h1>
      <p className="ap-meta">Confirme a senha atual e escolha a nova. Ao salvar, as outras sessões desta conta são encerradas.</p>
      <form className="form-col" onSubmit={enviar} noValidate>
        {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível trocar a senha</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
        <Campo rotulo="Senha atual">
          <input className="ms-campo__entrada" name="senhaAtual" type="password" autoComplete="current-password" required value={atual} onChange={(e) => setAtual(e.target.value)} autoFocus />
        </Campo>
        <Campo rotulo="Nova senha" dica="Pelo menos 10 caracteres.">
          <input className="ms-campo__entrada" name="novaSenha" type="password" autoComplete="new-password" minLength={10} required value={nova} onChange={(e) => setNova(e.target.value)} />
        </Campo>
        <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado}>{ocupado ? 'Salvando…' : 'Trocar senha'}</button>
        <p className="ap-nota"><Link to="/campanhas">Voltar para Minhas campanhas</Link></p>
      </form>
    </PublicShell>
  )
}

function mensagemConviteMestre(nomeCampanha, email) {
  return 'Oi! Meu convite para a mesa «' + (nomeCampanha || '') + '» não entra porque o e-mail ' + (email || '') + ' já tem conta no Mestral — o aceite de convite só cria conta nova. Pode me orientar ou mandar um convite para outro e-mail?'
}

function usarConvite() {
  const [estado, setEstado] = useState({ carregando: true, convite: null, erro: null })
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let vivo = true
    setEstado({ carregando: true, convite: null, erro: null })
    return () => { vivo = false }
  }, [tick])
  return { ...estado, setEstado, recarregar: () => setTick((t) => t + 1) }
}

export function Convite({ token }) {
  const auth = useAuth()
  const toast = useToast()
  const [convite, setConvite] = useState(null)
  const [erro, setErro] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [tick, setTick] = useState(0)
  const [ocupado, setOcupado] = useState(false)
  useEffect(() => {
    let vivo = true
    setCarregando(true); setErro(null)
    get('/api/invites/' + encodeURIComponent(token), { noAuthRedirect: true }).then((r) => { if (vivo) { setConvite(r); setCarregando(false) } })
      .catch((err) => { if (vivo) { setErro(err); setCarregando(false) } })
    return () => { vivo = false }
  }, [token, tick])

  async function entrarNestaMesa() {
    setOcupado(true)
    try {
      const r = await post('/api/invites/' + encodeURIComponent(token) + '/join', {})
      toast(r.alreadyMember ? 'Você já é membro desta mesa.' : 'Você entrou em «' + r.campaignName + '».', { tipo: 'sucesso' })
      await auth.carregarCampanhas().catch(() => {})
      navegar('/c/' + r.campaignId + '/mesa')
    } catch (err) {
      if (err.code === 'invite_invalid') { setConvite(null); setErro(err) }
      else toast(mensagemErro(err), { tipo: 'erro' })
    } finally { setOcupado(false) }
  }

  if (carregando) return <PublicShell><h1 className="ap-h1">Convite</h1><EsqueletoLinhas n={5} rotulo="Conferindo o convite" /></PublicShell>
  if (erro?.offline) {
    return (
      <PublicShell>
        <h1 className="ap-h1" tabIndex={-1}>Convite</h1>
        <Vazio icone="info" titulo="O convite precisa de conexão para ser conferido" texto="O convite não fica guardado no aparelho. Conecte-se e abra o link de novo.">
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setTick((t) => t + 1)}>Tentar de novo</button>
        </Vazio>
      </PublicShell>
    )
  }
  if (erro && erro.status !== 404) {
    return <PublicShell><h1 className="ap-h1">Convite</h1><BlocoErro titulo="Não consegui conferir o convite agora." texto="Tente de novo em instantes." onTentar={() => setTick((t) => t + 1)} /></PublicShell>
  }
  if (!convite || erro?.status === 404) {
    return (
      <PublicShell>
        <p className="ap-kicker">Convite</p>
        <h1 className="ap-h1" tabIndex={-1}>Este convite não vale mais</h1>
        <div className="ms-cartao ms-cartao--erro">
          <p className="ms-cartao__titulo"><Icon n="alerta" s={20} /> Convite inválido</p>
          <p className="ms-cartao__meta">Ele expirou, já foi usado ou foi revogado. Peça um novo link ao mestre.</p>
        </div>
        <div className="acoes-col">
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Já tenho conta — entrar</Link>
          <Link className="ms-btn ms-btn--terciario" to="/licenca">Licença e créditos</Link>
        </div>
      </PublicShell>
    )
  }

  const sess = auth.user
  return (
    <PublicShell>
      <p className="ap-kicker">Convite · prévia pública</p>
      <h1 className="ap-h1" tabIndex={-1}>Você foi convidado para «{convite.campaignName}»</h1>
      <p className="ap-meta">Esta prévia não pede cadastro: veja a mesa, o papel e a validade antes de aceitar.</p>
      <div className="ms-cartao convite-card">
        <div className="conv-linha"><span className="ap-up">Mesa</span><b>{convite.campaignName}</b></div>
        <div className="conv-linha"><span className="ap-up">Sistema</span><span>D&amp;D 5e 2024 · SRD 5.2.1</span></div>
        <div className="conv-linha"><span className="ap-up">Seu papel</span><span><Selo tipo="ms-selo--info">Jogador</Selo></span></div>
        <div className="conv-linha"><span className="ap-up">Validade</span><span>até {dataHoraBR(convite.expiresAt)}</span></div>
      </div>
      {sess ? (
        <>
          <Aviso titulo="Você já está na sua conta" texto={'Conectado como ' + sess.name + ' (' + sess.email + '). «Entrar nesta mesa» aceita o convite com a sua conta atual — sem criar conta nova.'} tipo="info" />
          <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={entrarNestaMesa} disabled={ocupado}>Entrar nesta mesa</button>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/campanhas">Ir para Minhas campanhas</Link>
          <p className="ap-nota">Prefere usar outra conta? Saia em Minhas campanhas e abra o link de novo.</p>
        </>
      ) : (
        <>
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to={'/convite/' + encodeURIComponent(token) + '/aceitar'}>Aceitar convite</Link>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to={'/entrar?voltar=' + encodeURIComponent('/convite/' + token)}>Já tenho conta — entrar</Link>
          <p className="ap-nota">Aceitar cria sua conta nova nesta mesa e leva você direto para a Mesa. Se o seu e-mail já tem conta, use «Já tenho conta» — o convite é aceito com a sua conta.</p>
        </>
      )}
    </PublicShell>
  )
}

export function ConviteAceitar({ token }) {
  const auth = useAuth()
  const toast = useToast()
  const [convite, setConvite] = useState(null)
  const [erroConvite, setErroConvite] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [tick, setTick] = useState(0)
  const [f, setF] = useState({ nome: '', email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [emailTaken, setEmailTaken] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const msgRef = useRef(null)

  useEffect(() => {
    let vivo = true
    setCarregando(true); setErroConvite(null)
    get('/api/invites/' + encodeURIComponent(token), { noAuthRedirect: true }).then((r) => { if (vivo) { setConvite(r); setCarregando(false) } })
      .catch((err) => { if (vivo) { setErroConvite(err); setCarregando(false) } })
    return () => { vivo = false }
  }, [token, tick])

  async function aceitar(ev) {
    ev.preventDefault()
    setErro(''); setEmailTaken(false)
    if (f.nome.trim().length < 2) { setErro('Informe seu nome (2–80).'); return }
    if (!emailValido(f.email)) { setErro('Informe um e-mail válido.'); return }
    if (f.senha.length < 10) { setErro('A senha precisa de pelo menos 10 caracteres.'); return }
    setOcupado(true)
    try {
      const r = await post('/api/invites/' + encodeURIComponent(token) + '/accept', { name: f.nome.trim(), email: f.email.trim(), password: f.senha }, { noAuthRedirect: true })
      await auth.entrar(r.user)
      await auth.carregarCampanhas().catch(() => {})
      toast('Bem-vindo à mesa, ' + r.user.name + '!', { tipo: 'sucesso' })
      navegar('/c/' + r.campaignId + '/mesa')
    } catch (err) {
      if (err.code === 'email_taken') setEmailTaken(true)
      else if (err.code === 'invite_invalid') { setErro('Este convite não vale mais (expirou, foi usado ou revogado). Peça outro ao mestre.'); setConvite(null) }
      else if (err.code === 'invalid_input' && err.issues?.length) setErro('Confira os campos: ' + err.issues.map((i) => i.message).join(' · '))
      else setErro(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  async function entrarNestaMesa() {
    setOcupado(true); setErro('')
    try {
      const r = await post('/api/invites/' + encodeURIComponent(token) + '/join', {})
      await auth.carregarCampanhas().catch(() => {})
      toast(r.alreadyMember ? 'Você já é membro desta mesa.' : 'Você entrou em «' + r.campaignName + '».', { tipo: 'sucesso' })
      navegar('/c/' + r.campaignId + '/mesa')
    } catch (err) {
      if (err.code === 'invite_invalid') { setConvite(null) } else setErro(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  if (carregando) return <PublicShell><h1 className="ap-h1">Aceitar convite</h1><EsqueletoLinhas n={4} rotulo="Carregando" /></PublicShell>
  if (erroConvite?.offline) {
    return <PublicShell><h1 className="ap-h1" tabIndex={-1}>Aceitar convite</h1><Vazio icone="info" titulo="O aceite precisa de conexão" texto="Nada foi criado. Conecte-se e tente de novo."><button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setTick((t) => t + 1)}>Tentar de novo</button></Vazio></PublicShell>
  }
  if (erroConvite && erroConvite.status !== 404) {
    return <PublicShell><h1 className="ap-h1">Aceitar convite</h1><BlocoErro titulo="Não consegui falar com o servidor." texto="Nada foi criado. Tente de novo." onTentar={() => setTick((t) => t + 1)} /></PublicShell>
  }
  if (!convite || erroConvite?.status === 404) {
    return (
      <PublicShell>
        <p className="ap-kicker">Convite</p>
        <h1 className="ap-h1" tabIndex={-1}>Este convite não vale mais</h1>
        <p className="ap-meta">Ele expirou, foi usado ou foi revogado. Peça um novo link ao mestre.</p>
        <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Já tenho conta — entrar</Link>
      </PublicShell>
    )
  }

  if (auth.user) {
    const msg = mensagemConviteMestre(convite.campaignName, auth.user.email)
    return (
      <PublicShell>
        <p className="ap-kicker">Convite</p>
        <h1 className="ap-h1" tabIndex={-1}>Você já está na sua conta</h1>
        <div className="ms-cartao">
          <p className="ms-cartao__titulo"><Icon n="info" s={20} /> Convite para «{convite.campaignName}»</p>
          <p className="ms-cartao__meta">Conectado como <b>{auth.user.name}</b> ({auth.user.email}). «Entrar nesta mesa» aceita o convite com a sua conta atual e leva você direto para a Mesa — sem criar conta nova.</p>
        </div>
        <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={entrarNestaMesa} disabled={ocupado}>Entrar nesta mesa</button>
        <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/campanhas">Ir para Minhas campanhas</Link>
        <p className="ap-nota">Se o convite é para outra pessoa, saia da conta e abra o link de novo. Problema? Copie a mensagem para o mestre:</p>
        <Campo rotulo="Mensagem pronta para o mestre">
          <textarea className="ms-campo__entrada ms-area" id="convite-msg" readOnly rows={3} value={msg} onFocus={(e) => e.target.select()} />
        </Campo>
        <Link className="ap-nota" to={'/convite/' + encodeURIComponent(token)}>Voltar à prévia do convite</Link>
      </PublicShell>
    )
  }

  return (
    <PublicShell>
      <p className="ap-kicker">Passo 2 de 2</p>
      <h1 className="ap-h1" tabIndex={-1}>Entrar em «{convite.campaignName}»</h1>
      <p className="ap-meta">O aceite <b>cria uma conta nova</b> nesta mesa (papel Jogador). Depois do cadastro você cai direto na Mesa; a Ficha vazia ensina a criar o personagem.</p>
      {emailTaken ? (
        <>
          <div className="ms-cartao ms-cartao--erro">
            <p className="ms-cartao__titulo"><Icon n="alerta" s={20} /> E-mail já tem conta no Mestral</p>
            <p className="ms-cartao__meta">O aceite de convite só cria conta nova. Entre com a sua conta e use o mesmo link — o convite é aceito com a conta que existe.</p>
          </div>
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to={'/entrar?voltar=' + encodeURIComponent('/convite/' + token)}>Já tenho conta — entrar</Link>
          <Campo rotulo="Mensagem pronta para o mestre">
            <textarea className="ms-campo__entrada ms-area" id="convite-msg" readOnly rows={3} value={mensagemConviteMestre(convite.campaignName, f.email)} onFocus={(e) => e.target.select()} />
          </Campo>
          <Link className="ap-nota" to={'/convite/' + encodeURIComponent(token)}>Voltar à prévia do convite</Link>
        </>
      ) : (
        <form className="form-col" onSubmit={aceitar} noValidate>
          {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível aceitar</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
          <Campo rotulo="Seu nome">
            <input className="ms-campo__entrada" name="nome" autoComplete="name" maxLength={80} required value={f.nome} onChange={(e) => setF((x) => ({ ...x, nome: e.target.value }))} autoFocus />
          </Campo>
          <Campo rotulo="E-mail">
            <input className="ms-campo__entrada" name="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@exemplo.com" required value={f.email} onChange={(e) => setF((x) => ({ ...x, email: e.target.value }))} />
          </Campo>
          <Campo rotulo="Senha" dica="Pelo menos 10 caracteres.">
            <input className="ms-campo__entrada" name="senha" type="password" autoComplete="new-password" minLength={10} required value={f.senha} onChange={(e) => setF((x) => ({ ...x, senha: e.target.value }))} />
          </Campo>
          <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado}>{ocupado ? 'Entrando…' : 'Aceitar convite e entrar'}</button>
          <p className="ap-nota"><Link to={'/convite/' + encodeURIComponent(token)}>Voltar à prévia do convite</Link></p>
        </form>
      )}
    </PublicShell>
  )
}

export function Licenca() {
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/catalog/license', { noAuthRedirect: true }), [])
  return (
    <PublicShell>
      <p className="ap-kicker">Público · sem login</p>
      <h1 className="ap-h1" tabIndex={-1}>Licença e créditos</h1>
      {carregando ? <EsqueletoLinhas n={5} rotulo="Carregando a licença" />
        : erro ? (
          erro.offline ? <Vazio icone="info" titulo="Licença e créditos precisa de conexão" texto="Esta página não fica guardada no aparelho. Conecte-se e abra de novo."><button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={recarregar}>Tentar de novo</button></Vazio>
            : <BlocoErro titulo="Não consegui carregar a licença agora." texto="Tente de novo em instantes." onTentar={recarregar} />
        ) : (
          <>
            <div className="licenca-texto">
              <section className="ms-cartao">
                <h2 className="ms-cartao__titulo">System Reference Document 5.2.1</h2>
                <p className="ap-p">O catálogo de regras do Mestral usa o <b>System Reference Document 5.2.1</b> (SRD 5.2.1), © Wizards of the Coast LLC, disponibilizado sob a licença <b>Creative Commons Attribution 4.0 International (CC BY 4.0)</b>.</p>
                <p className="ap-p">{dados?.attribution || 'This work includes material from the System Reference Document 5.2 by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD is licensed under the Creative Commons Attribution 4.0 International License.'}</p>
                {dados?.licenseUrl ? <p className="ap-nota">Licença: {dados.license} · {dados.licenseUrl}</p> : null}
              </section>
              <section className="ms-cartao">
                <h2 className="ms-cartao__titulo">Marcas e afiliação</h2>
                <p className="ap-p">Mestral não é afiliado, patrocinado nem endossado pela Wizards of the Coast. «Dungeons &amp; Dragons» e «D&amp;D» são marcas registradas da Wizards of the Coast LLC.</p>
                <p className="ap-p">O texto do SRD aparece no catálogo no idioma original (inglês); rótulos de interface, perícias e condições foram traduzidos para português do Brasil.</p>
              </section>
              <section className="ms-cartao">
                <h2 className="ms-cartao__titulo">O que é do Mestral</h2>
                <p className="ap-p">A interface, a direção visual «Vela e tinta», os textos de ajuda e os dados do app são deste projeto. As bibliotecas de NPCs criadas pela mesa são privadas de quem as escreveu.</p>
              </section>
            </div>
            <div className="entrar-links">
              <Link to="/privacidade">Política de Privacidade</Link>
              <Link to="/termos">Termos de Serviço</Link>
              <Link to="/documentos">Documentos</Link>
            </div>
            <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Voltar para Entrar</Link>
          </>
        )}
    </PublicShell>
  )
}

export function Campanhas() {
  const auth = useAuth()
  const toast = useToast()
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [dlg, setDlg] = useState(false)
  const [nome, setNome] = useState('')
  const [erroForm, setErroForm] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const contaRef = useRef(null)
  const u = auth.user

  async function carregar() {
    setCarregando(true); setErro(null)
    try { await auth.carregarCampanhas() } catch (err) { setErro(err) } finally { setCarregando(false) }
  }
  useEffect(() => { carregar() /* eslint-disable-next-line */ }, [])

  async function criar(ev) {
    ev?.preventDefault()
    setErroForm('')
    if (!nome.trim()) { setErroForm('Dê um nome à campanha.'); return }
    if (auth.online === false) { setErroForm('Criar campanha precisa de conexão.'); return }
    setOcupado(true)
    try {
      const r = await post('/api/campaigns', { name: nome.trim().slice(0, 120), requestId: novoRequestId() })
      await auth.carregarCampanhas().catch(() => {})
      setDlg(false); setNome('')
      toast('Campanha criada: ' + r.campaign.name, { tipo: 'sucesso' })
      navegar('/c/' + r.campaign.id + '/mesa')
    } catch (err) { setErroForm(mensagemErro(err)) } finally { setOcupado(false) }
  }
  async function sair() {
    await auth.sair()
    navegar('/entrar?motivo=saiu')
  }

  const minhas = auth.campanhas || []
  const offline = auth.online === false || !!erro?.offline
  const direita = u ? (
    <button type="button" className="pub-cab__conta" onClick={() => contaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} aria-label={'Sua conta: ' + u.name}>
      <Avatar nome={u.name} cor={5} />
    </button>
  ) : null

  let corpo
  if (carregando) corpo = <><h1 className="ap-h1">Minhas campanhas</h1><EsqueletoCartoes n={3} rotulo="Carregando suas campanhas" /></>
  else if (erro && !minhas.length) corpo = <><h1 className="ap-h1">Minhas campanhas</h1><BlocoErro titulo="Não consegui carregar suas campanhas." texto={erro.offline ? 'Sem conexão e sem lista guardada neste aparelho.' : 'Você continua na sua conta. Tente de novo em instantes.'} onTentar={carregar} /></>
  else if (!minhas.length) {
    corpo = (
      <>
        <h1 className="ap-h1" tabIndex={-1}>Minhas campanhas</h1>
        <div className="ms-cartao">
          <Vazio icone="dado" titulo="Sua mesa ainda não tem campanhas" texto="Crie a primeira campanha — só o nome basta. O resto já vem posto: D&D 5e 2024, ativo, você como mestre.">
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => { setErroForm(''); setDlg(true) }}>Criar campanha</button>
            <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/campanhas/importar">Importar campanha</Link>
          </Vazio>
        </div>
      </>
    )
  } else {
    corpo = (
      <>
        <div className="cab-tela">
          <h1 className="ap-h1" tabIndex={-1}>Minhas campanhas</h1>
          <div className="cab-tela__acoes">
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => { setErroForm(''); setDlg(true) }}><Icon n="mais" s={18} />Criar campanha</button>
            <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/campanhas/importar">Importar campanha</Link>
          </div>
        </div>
        {offline ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: esta é a última lista guardada. «Criar» e «Importar» precisam de conexão; abrir uma mesa ainda funciona pelo cache.</p> : null}
        <ul className="campanhas-lista">
          {minhas.map((c) => (
            <li key={c.id}>
              <Link className="ms-cartao ms-cartao--clicavel campanha-card" to={'/c/' + c.id + '/mesa'}>
                <div className="campanha-card__topo">
                  <p className="ms-cartao__titulo">{c.name}</p>
                  {c.status === 'archived' ? <Selo tipo="ms-selo--neutro">Arquivada</Selo> : null}
                </div>
                <p className="ms-cartao__meta">{c.role === 'gm' ? 'Mestre' : 'Jogador'} · {c.system || 'D&D 5e 2024 · SRD 5.2.1'} · criada em {dataBR(c.createdAt)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <PublicShell largo direita={direita}>
      {corpo}
      {u ? (
        <div className="conta-card ms-cartao" ref={contaRef}>
          <div className="conta-card__dados">
            <Avatar nome={u.name} cor={5} />
            <div><b>{u.name}</b><span>{u.email}</span></div>
          </div>
          <button type="button" className="ms-btn ms-btn--secundario" onClick={sair}><Icon n="sair" s={18} />Sair</button>
        </div>
      ) : null}
      <p className="ap-nota">Sair é o único lugar de sair da conta. <Link to="/licenca">Licença e créditos</Link>.</p>

      <Dialogo aberto={dlg} titulo="Criar campanha" onFechar={() => setDlg(false)}>
        <form className="form-col" onSubmit={criar} noValidate>
          <p className="ms-dialogo__texto">Só o nome basta. A campanha nasce D&amp;D 5e 2024, ativa, com você como <b>mestre</b>.</p>
          {erroForm ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível criar</p><p className="ms-alerta__texto">{erroForm}</p></div></div> : null}
          <Campo rotulo="Nome da campanha">
            <input className="ms-campo__entrada" name="nome" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} required autoFocus />
          </Campo>
          <div className="ms-dialogo__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setDlg(false)}>Cancelar</button>
            <button type="submit" className="ms-btn ms-btn--primario ms-btn--48" disabled={ocupado}>{ocupado ? 'Criando…' : 'Criar campanha'}</button>
          </div>
        </form>
      </Dialogo>
    </PublicShell>
  )
}

export function Importar() {
  const auth = useAuth()
  const toast = useToast()
  const [arquivo, setArquivo] = useState(null)
  const [erro, setErro] = useState('')
  const [resultado, setResultado] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const offline = auth.online === false || (typeof navigator !== 'undefined' && navigator.onLine === false)

  async function importar(ev) {
    ev.preventDefault()
    setErro(''); setResultado(null)
    if (!arquivo) { setErro('Escolha um arquivo .json exportado pelo Mestral.'); return }
    if (arquivo.size > 8 * 1024 * 1024) { setErro('Arquivo acima de 8 MiB. Escolha um menor.'); return }
    setOcupado(true)
    try {
      const texto = await arquivo.text()
      let json
      try { json = JSON.parse(texto) } catch { throw new Error('invalid_json') }
      const r = await api('/api/campaigns/import', { method: 'POST', body: json, requestId: novoRequestId() })
      const d = r.data
      if (d.deduped) {
        toast('Este arquivo já foi importado — abrindo a campanha existente.', { tipo: 'info' })
        await auth.carregarCampanhas().catch(() => {})
        navegar('/c/' + d.campaignId + '/mesa')
        return
      }
      await auth.carregarCampanhas().catch(() => {})
      const s = d.summary || {}
      setResultado({
        id: d.campaign.id, nome: d.campaign.name,
        resumo: (s.characters || 0) + ' fichas · ' + (s.notes || 0) + ' notas · ' + (s.sessions || 0) + ' sessões · ' + (s.statblocks || 0) + ' NPCs · ' + (s.events || 0) + ' eventos do feed',
      })
    } catch (err) {
      if (err.message === 'invalid_json') setErro('O arquivo não é um JSON válido.')
      else if (err.code === 'invalid_input') setErro('Arquivo inválido: esperado um export mestral-campaign v1 ou v2.')
      else if (err.code === 'payload_too_large') setErro('Arquivo acima de 8 MiB.')
      else if (err.code === 'too_many_requests') setErro('Limite de importações atingido. Espere ' + (err.retryAfter || 600) + ' s.')
      else setErro(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  return (
    <PublicShell largo>
      {offline ? (
        <><h1 className="ap-h1" tabIndex={-1}>Importar campanha</h1><Vazio icone="info" titulo="Importar precisa de conexão" texto="O arquivo é validado no servidor e a campanha nasce lá. Conecte-se e tente de novo." /></>
      ) : resultado ? (
        <>
          <h1 className="ap-h1" tabIndex={-1}>Campanha importada</h1>
          <div className="ms-cartao">
            <p className="ms-cartao__titulo">{resultado.nome}</p>
            <p className="ms-cartao__meta">{resultado.resumo}</p>
          </div>
          <div className="acoes-col">
            <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to={'/c/' + resultado.id + '/mesa'}>Abrir campanha</Link>
            <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/campanhas">Voltar para Minhas campanhas</Link>
          </div>
        </>
      ) : (
        <>
          <p className="ap-kicker">Backup em JSON</p>
          <h1 className="ap-h1" tabIndex={-1}>Importar campanha</h1>
          <div className="ms-cartao">
            <p className="ap-p"><b>O que acontece:</b> vira uma <b>campanha nova</b> e você fica como <b>mestre</b>; membros sem conta nesta mesa são ignorados; o mesmo arquivo importado duas vezes não duplica (abre a campanha existente).</p>
            <p className="ap-nota">Formato esperado: <code>mestral-campaign</code> v1 ou v2 · até 8 MiB. Sussurros não existem no arquivo exportado.</p>
          </div>
          <form className="form-col" onSubmit={importar} noValidate>
            {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível importar</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
            <Campo rotulo="Arquivo da campanha (.json)" dica="Escolha um arquivo exportado pelo Mestral.">
              <input className="ms-campo__entrada" type="file" name="arquivo" accept="application/json,.json" onChange={(e) => setArquivo(e.target.files?.[0] || null)} />
            </Campo>
            <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado}>{ocupado ? 'Importando…' : 'Importar campanha'}</button>
            <p className="ap-nota">Para gerar um arquivo real: Campanha → Ajustes → Exportar dados (JSON). <Link to="/campanhas">Voltar para Minhas campanhas</Link></p>
          </form>
        </>
      )}
    </PublicShell>
  )
}