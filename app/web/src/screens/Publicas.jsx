import { useEffect, useRef, useState } from 'react'
import { PublicShell } from '../components/Shells.jsx'
import { Avatar, Aviso, BlocoErro, Campo, Dialogo, EsqueletoCartoes, EsqueletoLinhas, Icon, Selo, Vazio, useRecurso, useToast, Link } from '../components/ui.jsx'
import { BotaoEnviar, CampoSenha, CampoTexto, AlertaAuth, mensagemRede, mensagem429, errosDeCampoEmail } from '../components/auth.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { navegar } from '../router.js'
import { api, get, post, mensagemErro, novoRequestId, ehOffline } from '../api.js'
import { useGoogle, LinhaGoogle } from './Auth.jsx'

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
      <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/">Ir para o início</Link>
    </PublicShell>
  )
}

/* =====================================================================
   Convite por e-mail — IV-03 (prévia), IV-05 (com sessão), IV-06 (não vale mais)
   ===================================================================== */
export function ConviteInvalido({ logado, semToken }) {
  return (
    <PublicShell>
      <p className="ap-kicker">Convite</p>
      <h1 className="ap-h1" tabIndex={-1}>{semToken ? 'Link de convite incompleto' : 'Este convite não vale mais'}</h1>
      {semToken ? (
        <p className="ap-meta">Abra o e-mail de novo. Se o botão não funcionar, copie o endereço inteiro do e-mail e cole no navegador.</p>
      ) : (
        <>
          <div className="ms-cartao ms-cartao--erro">
            <p className="ms-cartao__titulo"><Icon n="alerta" s={20} /> Convite inválido</p>
            <p className="ms-cartao__meta">Ele pode ter expirado, sido revogado pelo mestre ou já ter sido usado.</p>
          </div>
          <p className="ap-meta">Peça a quem te convidou um novo convite pelo e-mail.</p>
        </>
      )}
      <div className="acoes-col">
        {logado
          ? <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/campanhas">Ir para Minhas campanhas</Link>
          : (
            <>
              <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Já tenho conta — entrar</Link>
              <Link className="ms-btn ms-btn--terciario ms-btn--44" to="/">Ir para o início</Link>
            </>
          )}
      </div>
    </PublicShell>
  )
}

export function Convite({ token }) {
  const auth = useAuth()
  const toast = useToast()
  const [convite, setConvite] = useState(null)
  const [erro, setErro] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [tick, setTick] = useState(0)
  const [ocupado, setOcupado] = useState(false)
  const [erroAcao, setErroAcao] = useState(null)
  /* FIX-SUI/SA3-02: `join` de convite com e-mail exige sessão do e-mail
     convidado → 403 `invite_email_mismatch`. O GET só avisava; agora o erro
     também marca o destinatário diferente e explica como entrar. */
  const [mismatch, setMismatch] = useState(false)
  useEffect(() => {
    let vivo = true
    setCarregando(true); setErro(null)
    get('/api/invites/' + encodeURIComponent(token), { noAuthRedirect: true }).then((r) => { if (vivo) { setConvite(r); setCarregando(false) } })
      .catch((err) => { if (vivo) { setErro(err); setCarregando(false) } })
    return () => { vivo = false }
  }, [token, tick, auth.user?.id])

  async function entrarNestaMesa() {
    setOcupado(true); setErroAcao(null)
    try {
      const r = await post('/api/invites/' + encodeURIComponent(token) + '/join', {})
      toast(r.alreadyMember ? 'Você já é membro desta mesa.' : 'Você entrou em «' + r.campaignName + '».', { tipo: 'sucesso' })
      await auth.carregarCampanhas().catch(() => {})
      navegar('/c/' + r.campaignId + '/mesa')
    } catch (err) {
      if (err.code === 'invite_invalid') { setConvite(null); setErro(Object.assign(new Error('invite'), { status: 404 })) }
      else if (err.code === 'invite_email_mismatch') {
        setMismatch(true)
        setErroAcao('Este convite foi enviado para outro e-mail. Saia e entre com a conta do e-mail convidado para entrar nesta mesa.')
      }
      else if (err.code === 'too_many_requests') setErroAcao('Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else if (err.offline) setErroAcao('Entrar nesta mesa precisa de conexão. O convite continua valendo.')
      else if (err.status >= 500) setErroAcao('Não consegui entrar nesta mesa agora. O convite continua valendo — tente de novo.')
      else setErroAcao(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  async function sairUsarOutra() {
    setOcupado(true); setErroAcao(null)
    try {
      await auth.sair()
      setTick((t) => t + 1)
    } catch {
      setErroAcao('Não consegui sair agora. Nada mudou. Tente de novo.')
    } finally { setOcupado(false) }
  }

  if (!token) return <ConviteInvalido logado={!!auth.user} semToken />
  if (carregando) return <PublicShell><p className="ap-kicker">Convite</p><h1 className="ap-h1">Convite</h1><EsqueletoLinhas n={5} rotulo="Conferindo o convite…" /></PublicShell>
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
    return <PublicShell><p className="ap-kicker">Convite</p><h1 className="ap-h1">Convite</h1><BlocoErro titulo="Não consegui conferir o convite agora" texto="Tente de novo em instantes." onTentar={() => setTick((t) => t + 1)} /></PublicShell>
  }
  if (!convite || erro?.status === 404) return <ConviteInvalido logado={!!auth.user} />

  const sess = auth.user
  const jaMembro = !!(sess && convite.alreadyMember)
  const outroEmail = !!(sess && (convite.sessionEmailMatches === false || mismatch))

  if (jaMembro) {
    const minha = (auth.campanhas || []).find((c) => c.id === convite.campaignId)
    const papel = minha?.role === 'gm' ? 'Mestre' : 'Jogador'
    return (
      <PublicShell>
        <p className="ap-kicker">Convite</p>
        <h1 className="ap-h1" tabIndex={-1}>Você já está nesta mesa</h1>
        <p className="ap-meta">Sua conta já participa de «{convite.campaignName}» como {papel}.</p>
        <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to={'/c/' + convite.campaignId + '/mesa'}>Ir para a mesa</Link>
        <p className="ap-nota">Se você abriu o convite por engano, pode fechar esta página.</p>
      </PublicShell>
    )
  }

  return (
    <PublicShell>
      <p className="ap-kicker">Convite</p>
      <h1 className="ap-h1" tabIndex={-1}>Você foi convidado para «{convite.campaignName}»</h1>
      <p className="ap-meta">{convite.inviterName ? convite.inviterName + ' convidou você pelo e-mail.' : 'Veja a mesa e o seu papel antes de aceitar.'}</p>
      <div className="ms-cartao convite-card">
        <div className="conv-linha"><span className="ap-up">Mesa</span><b>{convite.campaignName}</b></div>
        <div className="conv-linha"><span className="ap-up">Seu papel</span><span><Selo tipo="ms-selo--info">Jogador</Selo></span></div>
        {convite.emailMasked ? <div className="conv-linha"><span className="ap-up">Para</span><span>{convite.emailMasked}</span></div> : null}
        <div className="conv-linha"><span className="ap-up">Validade</span><span>até {dataHoraBR(convite.expiresAt)}</span></div>
      </div>

      {erroAcao ? <AlertaAuth tipo="erro" texto={erroAcao} foco={false} /> : null}

      {sess ? (
        <>
          {outroEmail ? (
            <Aviso titulo={'Este convite foi enviado para ' + (convite.emailMasked || 'outro e-mail') + '.'} texto={'Você está conectado como ' + sess.name + ' (' + sess.email + '). «Entrar nesta mesa» usa a sua conta atual.'} tipo="aviso" />
          ) : (
            <Aviso titulo={'Você está conectado como ' + sess.name + ' (' + sess.email + ').'} texto="«Entrar nesta mesa» usa a sua conta atual — sem criar conta nova." tipo="info" />
          )}
          <button type="button" className={'ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco' + (ocupado ? ' is-carregando' : '')} onClick={entrarNestaMesa} disabled={ocupado} aria-busy={ocupado ? 'true' : undefined}>{ocupado ? 'Entrando…' : 'Entrar nesta mesa'}</button>
          {outroEmail ? (
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" onClick={sairUsarOutra} disabled={ocupado}>Sair e usar outra conta</button>
          ) : (
            <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/campanhas">Ir para Minhas campanhas</Link>
          )}
          <p className="ap-nota">{outroEmail ? 'Ao sair, você volta para esta mesma página.' : 'Prefere usar outra conta? Saia em Minhas campanhas e abra o link de novo.'}</p>
        </>
      ) : (
        <>
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to={'/convite/' + encodeURIComponent(token) + '/aceitar'}>Aceitar convite</Link>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to={'/entrar?voltar=' + encodeURIComponent('/convite/' + token)}>Já tenho conta — entrar</Link>
          <p className="ap-nota">O convite cria sua conta e leva você direto para a Mesa. Se o seu e-mail já tem conta no Mestral, use «Já tenho conta» — o convite é aceito com a sua conta.</p>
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
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState(null)
  const [emailTaken, setEmailTaken] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  /* FIX-SUI/SA3-01: convite com e-mail cria conta PENDENTE — depois do aceite
     a pessoa vê «Confirme seu e-mail» em vez de cair direto na Mesa. */
  const [pendente, setPendente] = useState(null)
  const pendenteRef = useRef(false)
  const refs = { nome: useRef(null), email: useRef(null), senha: useRef(null) }
  const google = useGoogle({ destino: '/convite/' + encodeURIComponent(token || '') })

  useEffect(() => {
    let vivo = true
    setCarregando(true); setErroConvite(null)
    get('/api/invites/' + encodeURIComponent(token), { noAuthRedirect: true }).then((r) => { if (vivo) { setConvite(r); setCarregando(false) } })
      .catch((err) => { if (vivo) { setErroConvite(err); setCarregando(false) } })
    return () => { vivo = false }
  }, [token, tick])

  /* Com sessão o aceite não se aplica: quem já entrou volta para a prévia (com «Entrar nesta mesa»).
     Exceto logo depois do aceite em conta pendente (FIX-SUI/SA3-01): a vez é da tela «Confirme seu e-mail». */
  useEffect(() => {
    if (pendente || pendenteRef.current) return
    if (auth.user && token) {
      const alvo = '/convite/' + encodeURIComponent(token)
      if (window.location.pathname !== alvo) navegar(alvo, { substituir: true })
    }
  }, [auth.user, token, pendente])

  async function aceitar(ev) {
    ev.preventDefault()
    setGeral(null); setEmailTaken(false)
    const e = {}
    const nome = f.nome.trim()
    if (!nome) e.nome = 'Digite como você quer aparecer na mesa.'
    else if (nome.length < 2) e.nome = 'O nome precisa ter pelo menos 2 letras.'
    e.email = errosDeCampoEmail(f.email)
    if (!f.senha) e.senha = 'Digite uma senha.'
    else if (f.senha.length < 10) e.senha = 'A senha precisa de pelo menos 10 caracteres.'
    setErros(e)
    const primeiro = ['nome', 'email', 'senha'].find((k) => e[k])
    if (primeiro) { (refs[primeiro].current || {}).focus?.(); return }
    setOcupado(true)
    try {
      const r = await post('/api/invites/' + encodeURIComponent(token) + '/accept', { name: nome, email: f.email.trim(), password: f.senha }, { noAuthRedirect: true })
      const precisaConfirmar = !!(convite && convite.legacyLinkOnly === false)
      if (precisaConfirmar) { pendenteRef.current = true; setPendente({ email: f.email.trim() }) }
      await auth.entrar(r.user)
      await auth.carregarCampanhas().catch(() => {})
      if (precisaConfirmar) return
      toast('Bem-vindo à mesa, ' + r.user.name + '!', { tipo: 'sucesso' })
      navegar('/c/' + r.campaignId + '/mesa')
    } catch (err) {
      if (err.code === 'email_taken') setEmailTaken(true)
      else if (err.code === 'invite_invalid') { setConvite(null); setErroConvite(Object.assign(new Error('invite'), { status: 404 })) }
      else if (err.code === 'invite_email_mismatch') setGeral({ titulo: 'Este convite foi enviado para outro e-mail', texto: 'Para aceitar, use o e-mail ' + (convite?.emailMasked || 'do convite') + '. Se você já tem conta no Mestral, entre com ela e toque em «Entrar nesta mesa».' })
      else if (err.code === 'too_many_requests') setGeral({ titulo: '', texto: mensagem429(err) })
      else if (err.offline) setGeral({ titulo: 'Não consegui aceitar agora', texto: 'O aceite precisa de conexão. Nada foi criado.' })
      else if (err.status >= 500) setGeral({ titulo: 'Não consegui aceitar agora', texto: 'Nada foi criado. Tente de novo em instantes.' })
      else if (err.code === 'invalid_input') setGeral({ titulo: 'Confira os campos', texto: 'Confira os campos destacados e tente de novo.' })
      else setGeral({ titulo: 'Não consegui aceitar agora', texto: mensagemErro(err) })
    } finally { setOcupado(false) }
  }

  if (carregando) return <PublicShell><p className="ap-kicker">Convite</p><h1 className="ap-h1">Aceitar convite</h1><EsqueletoLinhas n={4} rotulo="Carregando" /></PublicShell>
  if (erroConvite?.offline) {
    return <PublicShell><h1 className="ap-h1" tabIndex={-1}>Aceitar convite</h1><Vazio icone="info" titulo="O aceite precisa de conexão" texto="Nada foi criado. Conecte-se e tente de novo."><button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setTick((t) => t + 1)}>Tentar de novo</button></Vazio></PublicShell>
  }
  if (erroConvite && erroConvite.status !== 404) {
    return <PublicShell><p className="ap-kicker">Convite</p><h1 className="ap-h1">Aceitar convite</h1><BlocoErro titulo="Não consegui falar com o servidor." texto="Nada foi criado. Tente de novo." onTentar={() => setTick((t) => t + 1)} /></PublicShell>
  }
  if (!convite || erroConvite?.status === 404) return <ConviteInvalido logado={!!auth.user} />
  if (pendente) {
    return (
      <PublicShell>
        <p className="ap-kicker">Convite</p>
        <h1 className="ap-h1" tabIndex={-1}>Confirme seu e-mail</h1>
        <div className="ms-cartao">
          <p className="ms-cartao__titulo"><Icon n="check" s={20} /> Você entrou em «{convite.campaignName}»</p>
          <p className="ms-cartao__meta">Mandamos um link de confirmação para <b>{pendente.email}</b>. Sua conta fica pendente até você confirmar o e-mail.</p>
        </div>
        <p className="ap-meta">Abra o link da mensagem para ativar a conta. Depois de confirmar, entre no Mestral e defina a sua senha em «Sua conta» → «Definir senha» (/conta/definir-senha).</p>
        <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/campanhas">Ir para Minhas campanhas</Link>
        <Link className="ap-nota" to="/conta">Abrir Sua conta</Link>
      </PublicShell>
    )
  }
  if (auth.user) {
    return (
      <PublicShell>
        <p className="ap-kicker">Convite</p>
        <h1 className="ap-h1" tabIndex={-1}>Você já está na sua conta</h1>
        <p className="ap-meta">Voltando para a prévia do convite…</p>
        <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to={'/convite/' + encodeURIComponent(token)}>Abrir a prévia do convite</Link>
      </PublicShell>
    )
  }

  return (
    <PublicShell>
      <p className="ap-kicker">Passo 2 de 2</p>
      <h1 className="ap-h1" tabIndex={-1}>Entrar em «{convite.campaignName}»</h1>
      <p className="ap-meta">Você entra como Jogador e cai direto na Mesa. A Ficha vazia ensina a criar o personagem depois.</p>

      {emailTaken ? (
        <>
          <div className="ms-cartao ms-cartao--erro">
            <p className="ms-cartao__titulo"><Icon n="alerta" s={20} /> Este e-mail já tem conta no Mestral</p>
            <p className="ms-cartao__meta">Seu convite continua valendo — entre com a sua conta e toque em «Entrar nesta mesa».</p>
          </div>
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to={'/entrar?voltar=' + encodeURIComponent('/convite/' + token)}>Entrar</Link>
          <Link className="ap-nota" to={'/convite/' + encodeURIComponent(token)}>Voltar à prévia do convite</Link>
        </>
      ) : (
        <>
          {geral ? <AlertaAuth tipo="erro" titulo={geral.titulo} texto={geral.texto} /> : null}
          <LinhaGoogle google={google} />
          <p className="ms-auth-divisor"><span>ou crie sua conta com e-mail e senha</span></p>
          <form className="ms-auth__form" onSubmit={aceitar} noValidate>
            <CampoTexto rotulo="Seu nome" erro={erros.nome}>
              {(p) => (
                <input {...p} ref={refs.nome} className="ms-campo__entrada" name="nome" autoComplete="name" maxLength={80} required disabled={ocupado} value={f.nome} onChange={(e) => setF((x) => ({ ...x, nome: e.target.value }))} />
              )}
            </CampoTexto>
            <CampoTexto rotulo="E-mail" erro={erros.email}>
              {(p) => (
                <input {...p} ref={refs.email} className="ms-campo__entrada" name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="voce@exemplo.com" required disabled={ocupado} value={f.email} onChange={(e) => setF((x) => ({ ...x, email: e.target.value }))} />
              )}
            </CampoTexto>
            <CampoSenha rotulo="Senha" name="senha" value={f.senha} onChange={(e) => setF((x) => ({ ...x, senha: e.target.value }))} autoComplete="new-password" minLength={10} maxLength={200} enterKeyHint="send" erro={erros.senha} disabled={ocupado} required requisitos entradaRef={refs.senha} />
            <BotaoEnviar ocupado={ocupado} rotulo="Aceitar convite e entrar" textoOcupado="Entrando…" />
          </form>
          <p className="ms-auth__linha"><span>Já tem conta?</span> <Link className="ms-btn-link" to={'/entrar?voltar=' + encodeURIComponent('/convite/' + token)}>Entrar</Link></p>
          <Link className="ap-nota" to={'/convite/' + encodeURIComponent(token)}>Voltar à prévia do convite</Link>
        </>
      )}
    </PublicShell>
  )
}

export function Licenca() {
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/catalog/license', { noAuthRedirect: true }), [])
  /* FIX-PT-B / REV15-02 — a página exibe o texto de `modifications` que a API
     publica (fonte de verdade da CC BY 4.0); o cartão próprio abaixo é só o
     fallback quando o campo vier vazio/ausente. */
  const modificacoes = typeof dados?.modifications === 'string' ? dados.modifications.trim() : ''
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
                <p className="ap-nota">Licença: <b>{dados?.license || 'CC BY 4.0'}</b> · <a href={dados?.licenseUrl || 'https://creativecommons.org/licenses/by/4.0/'} target="_blank" rel="noopener noreferrer">{dados?.licenseUrl || 'https://creativecommons.org/licenses/by/4.0/'}</a> · <a href={dados?.licenseLegalUrl || 'https://creativecommons.org/licenses/by/4.0/legalcode'} target="_blank" rel="noopener noreferrer">{dados?.licenseLegalUrl || 'https://creativecommons.org/licenses/by/4.0/legalcode'}</a></p>
              </section>
              <section className="ms-cartao">
                <h2 className="ms-cartao__titulo">Alterações ao SRD (CC BY 4.0)</h2>
                {modificacoes ? (
                  <p className="ap-p" data-modificacoes>{modificacoes}</p>
                ) : (
                  <>
                    <p className="ap-p">A licença CC BY 4.0 exige indicar se o material foi alterado. <b>As descrições e os resumos do catálogo podem aparecer traduzidos e adaptados para português do Brasil (PT-BR) como apoio de leitura</b>, feitos a partir do inglês do SRD 5.2.1.</p>
                    <p className="ap-p">Os nomes canônicos e todos os campos mecânicos (dados, CD/CA, alcances, propriedades) permanecem em inglês, e o arquivo original do SRD é mantido intacto ao lado do arquivo de tradução. Onde ainda não há tradução, o texto aparece só em inglês.</p>
                  </>
                )}
                <p className="ap-nota">Texto da licença: <a href={dados?.licenseUrl || 'https://creativecommons.org/licenses/by/4.0/'} target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · <a href={dados?.licenseLegalUrl || 'https://creativecommons.org/licenses/by/4.0/legalcode'} target="_blank" rel="noopener noreferrer">texto integral (legalcode)</a>.</p>
              </section>
              <section className="ms-cartao">
                <h2 className="ms-cartao__titulo">Marcas e afiliação</h2>
                <p className="ap-p">Mestral não é afiliado, patrocinado nem endossado pela Wizards of the Coast. «Dungeons &amp; Dragons» e «D&amp;D» são marcas registradas da Wizards of the Coast LLC.</p>
                <p className="ap-p">O texto original do SRD aparece em inglês; partes das descrições podem aparecer traduzidas para português do Brasil como apoio de leitura, com a indicação de alteração acima. Rótulos de interface, perícias e condições do app estão em PT-BR.</p>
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
            <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/">Voltar para o início</Link>
          </>
        )}
    </PublicShell>
  )
}

/* Extrai o caminho `/convite/<código>` de um link colado (L-03 · H1 §3). */
export function extrairConvite(valor) {
  const v = String(valor || '').trim()
  if (!v) return { erro: 'Cole o link que veio no seu e-mail.' }
  const erroFormato = 'Esse link não parece um convite. Ele deve terminar em /convite/ seguido do código.'
  let caminho = ''
  if (v.startsWith('/convite/')) caminho = v
  else if (/^https?:\/\//i.test(v)) {
    let u
    try { u = new URL(v) } catch { return { erro: erroFormato } }
    const hosts = ['mestral-rpg.com.br', 'www.mestral-rpg.com.br']
    const mesmoHost = typeof window !== 'undefined' && window.location && u.host === window.location.host
    const dev = typeof window !== 'undefined' && window.location && /^localhost(:\d+)?$/.test(u.host)
    if (!hosts.includes(u.hostname) && !mesmoHost && !dev) return { erro: erroFormato }
    caminho = u.pathname
  } else return { erro: erroFormato }
  const limpo = caminho.split('?')[0].split('#')[0].replace(/\/+$/, '')
  const m = /^\/convite\/([A-Za-z0-9_-]{10,200})$/.exec(limpo)
  if (!m) return { erro: erroFormato }
  return { caminho: '/convite/' + m[1] }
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
  const [erroSair, setErroSair] = useState('')
  const [colarAberto, setColarAberto] = useState(false)
  const [linkColado, setLinkColado] = useState('')
  const [erroLink, setErroLink] = useState('')
  const colarRef = useRef(null)
  const abrirRef = useRef(null)
  const contaRef = useRef(null)
  const u = auth.user

  async function carregar() {
    setCarregando(true); setErro(null)
    try { await auth.carregarCampanhas() } catch (err) { setErro(err) } finally { setCarregando(false) }
  }
  useEffect(() => { carregar() /* eslint-disable-next-line */ }, [])

  useEffect(() => {
    if (colarAberto) { const t = setTimeout(() => { (colarRef.current || {}).focus?.() }, 0); return () => clearTimeout(t) }
    return undefined
  }, [colarAberto])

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
    } catch (err) {
      if (err.status >= 500) setErroForm('Não foi possível criar agora. Tente de novo em instantes.')
      else setErroForm(mensagemErro(err))
    } finally { setOcupado(false) }
  }
  async function sair() {
    setErroSair('')
    try {
      await auth.sair()
      navegar('/entrar?motivo=saiu')
    } catch (err) {
      if (err && err.code === 'too_many_requests') setErroSair('Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else setErroSair('Não foi possível sair agora. Nada mudou. Tente de novo.')
    }
  }

  function abrirConvite(ev) {
    ev?.preventDefault()
    setErroLink('')
    const r = extrairConvite(linkColado)
    if (r.erro) { setErroLink(r.erro); return }
    navegar(r.caminho)
  }

  function aoTeclaColar(ev) {
    if (ev.key === 'Escape') {
      ev.preventDefault()
      setColarAberto(false)
      setErroLink('')
      ;(abrirRef.current || {}).focus?.()
    }
  }

  const minhas = auth.campanhas || []
  const offline = auth.online === false || !!erro?.offline
  const temGm = minhas.some((c) => c.role === 'gm')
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
        <div className="ms-cartao ln-caminhos">
          <h2 className="ap-h2-tela">Nenhuma campanha ainda</h2>
          <p className="ap-p">Você ainda não está em nenhuma mesa. Peça um convite ao seu mestre ou crie a sua.</p>
          <div className="ln-caminho">
            <h3 className="ap-h3">Criar a sua mesa</h3>
            <ol className="ficha-lista-txt">
              <li>Dê um nome à campanha.</li>
              <li>Convide os jogadores pelo e-mail.</li>
              <li>Abra a Mesa e role o primeiro d20.</li>
            </ol>
            <p className="ap-nota">Você vira mestre da campanha que criar — e continua podendo jogar em outras.</p>
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={() => { setErroForm(''); setDlg(true) }}>Criar minha primeira campanha</button>
          </div>
          <div className="ln-caminho">
            <h3 className="ap-h3">Entrar por convite</h3>
            <p className="ap-p">O convite chega no seu e-mail, com um link para a mesa.</p>
            <button type="button" ref={abrirRef} className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" aria-expanded={colarAberto ? 'true' : 'false'} aria-controls="convite-colar" onClick={() => { setColarAberto((v) => !v); setErroLink('') }}>Tenho um convite</button>
            {colarAberto ? (
              <form id="convite-colar" className="ln-colar" onSubmit={abrirConvite} onKeyDown={aoTeclaColar} noValidate>
                <CampoTexto rotulo="Cole o link do convite" erro={erroLink} dica="Pode colar o endereço inteiro ou só a parte que começa em /convite/.">
                  {(p) => (
                    <input
                      {...p}
                      ref={colarRef}
                      className="ms-campo__entrada"
                      name="linkConvite"
                      type="url"
                      inputMode="url"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={500}
                      placeholder="https://mestral-rpg.com.br/convite/…"
                      value={linkColado}
                      onChange={(e) => setLinkColado(e.target.value)}
                    />
                  )}
                </CampoTexto>
                <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco">Abrir convite</button>
                <p className="ap-note">Ainda não recebeu? Peça a quem te convidou para reenviar o convite.</p>
              </form>
            ) : null}
          </div>
          <p className="ap-nota">Já tem um arquivo do Mestral? <Link to="/campanhas/importar">Importar campanha</Link></p>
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
        {!temGm ? (
          <div className="ms-cartao ln-caminho">
            <h2 className="ap-h3">Nenhuma campanha sua ainda</h2>
            <p className="ap-p">Peça um convite ao seu mestre ou crie a sua.</p>
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setErroForm(''); setDlg(true) }}>Criar campanha</button>
          </div>
        ) : null}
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
          <div className="conta-card__acoes">
            <Link className="ms-btn ms-btn--secundario" to="/conta" aria-label="Sua conta">Sua conta</Link>
            <button type="button" className="ms-btn ms-btn--secundario" onClick={sair}><Icon n="sair" s={18} />Sair</button>
          </div>
        </div>
      ) : null}
      {erroSair ? <AlertaAuth tipo="erro" titulo="Não foi possível sair" texto={erroSair} foco={false} /> : null}
      <p className="ap-nota">Sua conta e seus dados ficam em <Link to="/conta">Sua conta</Link>. <Link to="/licenca">Licença e créditos</Link>.</p>

      <Dialogo aberto={dlg} titulo="Criar campanha" onFechar={() => setDlg(false)}>
        <form className="form-col" onSubmit={criar} noValidate>
          <p className="ms-dialogo__texto">Só o nome basta. A campanha nasce D&amp;D 5e 2024, ativa, com você como <b>mestre dela</b>.</p>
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
