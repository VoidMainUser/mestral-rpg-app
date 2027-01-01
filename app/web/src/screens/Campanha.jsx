import { useEffect, useRef, useState } from 'react'
import { CampaignShell, VoltarLink } from '../components/Shells.jsx'
import { Avatar, BlocoErro, Campo, Dialogo, EsqueletoLinhas, Icon, Selo, SubAbas, Vazio, corDe, useRecurso, useToast } from '../components/ui.jsx'
import { AlertaAuth, StatusBanner, CampoTexto, BotaoEnviar } from '../components/auth.jsx'
import { PushBanner } from '../components/PushBanner.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { navegar } from '../router.js'
import { get, post, patch, del, mensagemErro, novoRequestId, guardarCache, lerCache } from '../api.js'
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
function dataPorExtenso(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const dois = (n) => String(n).padStart(2, '0')
  return dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + '/' + d.getFullYear() + ', ' + dois(d.getHours()) + ':' + dois(d.getMinutes())
}
function relogio(seg) {
  const s = Math.max(0, Math.ceil(seg))
  const m = Math.floor(s / 60)
  return m + ':' + String(s % 60).padStart(2, '0')
}
function emailValido(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim()) }

/* C69 (ux\25): «< Mesa» — primeiro item do conteúdo das configurações (Membros,
   Convites, Ajustes), acima das sub-abas (mestre) e do kicker (jogador). Não é
   sticky; volta para a mesa da campanha aberta. */
function MesaVoltar() {
  const camp = useCampanha()
  return (
    <VoltarLink className="voltar-mesa" to={'/c/' + camp.cid + '/mesa'} ariaLabel="Voltar para a Mesa">Mesa</VoltarLink>
  )
}

function SubCampanha({ ativo }) {
  const camp = useCampanha()
  return (
    <SubAbas grupo="Campanha" ativo={ativo} itens={[
      { id: 'membros', nome: 'Membros', href: '/c/' + camp.cid + '/campanha' },
      { id: 'convites', nome: 'Convites', href: '/c/' + camp.cid + '/campanha/convites' },
      { id: 'ajustes', nome: 'Ajustes', href: '/c/' + camp.cid + '/campanha/ajustes' },
    ]} />
  )
}

function nomesPersonagens(lista) {
  return (lista || []).map((f) => f.name)
}
function textoPersonagens(nomes) {
  if (!nomes.length) return null
  if (nomes.length === 1) return 'O personagem ' + nomes[0] + ' fica na mesa: você continua vendo a ficha e pode apagá-la em Ficha.'
  if (nomes.length === 2) return 'Os personagens ' + nomes[0] + ' e ' + nomes[1] + ' ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.'
  return 'Os personagens ' + nomes[0] + ', ' + nomes[1] + ' e mais ' + (nomes.length - 2) + ' ficam na mesa: você continua vendo as fichas e pode apagá-las em Ficha.'
}
/* ux\21 §4 — frases completas por cardinalidade (nunca placeholders literais em tela). */
export function textoMeusPersonagens(nomes) {
  const n = nomes || []
  if (!n.length) return null
  if (n.length === 1) return 'Seu personagem ' + n[0] + ' fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la.'
  if (n.length === 2) return 'Seus personagens ' + n[0] + ' e ' + n[1] + ' ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.'
  return 'Seus personagens ' + n[0] + ', ' + n[1] + ' e mais ' + (n.length - 2) + ' ficam na mesa — você não vai poder editá-los; o mestre continua vendo as fichas e pode apagá-las.'
}

/* Texto completo do bloco «Sair da campanha» do jogador (ux\21 03-copy §4). */
export function textoJogadorSaindo(nomes) {
  const meio = textoMeusPersonagens(nomes)
  return 'Você deixa de ver esta mesa e de receber as mensagens dela. ' + (meio ? meio + ' ' : '') +
    'As mensagens e rolagens que você já mandou ficam no feed. ' +
    (meio ? 'Se voltar com um convite novo, usando a mesma conta, seus personagens voltam a ser seus.' : 'Para voltar, precisa de um convite novo.')
}

/* =====================================================================
   CM-03 / CM-04 · /c/:id/campanha — Membros (mestre e jogador)
   ===================================================================== */
export function Membros() {
  const camp = useCampanha()
  const auth = useAuth()
  const toast = useToast()
  const [conf, setConf] = useState(null) // { tipo:'remover'|'transferir'|'sair', alvo }
  const [erro, setErro] = useState('')
  const [status, setStatus] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [sairDepois, setSairDepois] = useState(false)
  const h1Ref = useRef(null)
  const gatilhoRef = useRef(null)
  const btnSairRef = useRef(null)
  const focoPendenteRef = useRef(false)
  const players = camp.membros.filter((m) => m.role === 'player')
  const c = camp.campanha
  const gm = camp.gm
  const arquivada = c && c.status === 'archived'
  const semRede = !camp.onlineParaEscrita

  useEffect(() => {
    if (!status) return undefined
    try { h1Ref.current?.focus?.({ preventScroll: true }) } catch { /* ignora */ }
    const t = setTimeout(() => setStatus(''), 6000)
    return () => clearTimeout(t)
  }, [status])

  function abrir(tipo, alvo, ev) {
    gatilhoRef.current = ev && ev.currentTarget ? ev.currentTarget : null
    focoPendenteRef.current = false
    setErro(''); setStatus(''); setSairDepois(false)
    setConf({ tipo, alvo })
  }

  /* ux\21 decisão 5: Esc cancela a confirmação inline e devolve o foco ao botão que a abriu. */
  function fecharConf() {
    focoPendenteRef.current = true
    setConf(null); setErro('')
  }

  function fecharSemFoco() {
    focoPendenteRef.current = false
    gatilhoRef.current = null
    setConf(null)
  }

  useEffect(() => {
    if (!conf) {
      if (focoPendenteRef.current) {
        focoPendenteRef.current = false
        const el = gatilhoRef.current && document.contains(gatilhoRef.current) ? gatilhoRef.current : btnSairRef.current
        gatilhoRef.current = null
        try { el?.focus?.({ preventScroll: true }) } catch { /* ignora */ }
      }
      return undefined
    }
    const onKey = (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fecharConf() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [conf])

  async function confirmarRemover() {
    if (!conf || conf.tipo !== 'remover' || !conf.alvo) return
    if (semRede) { setErro('Remover precisa de conexão. Nada mudou.'); return }
    const alvo = conf.alvo
    const nomes = nomesPersonagens(camp.personagens.filter((f) => f.ownerUserId === alvo.userId))
    setOcupado(true); setErro('')
    try {
      await del('/api/campaigns/' + camp.cid + '/members/' + alvo.userId)
      fecharSemFoco()
      await camp.recarregarCampanha()
      setStatus(alvo.name + ' não está mais na mesa.' + (nomes.length === 1 ? ' O personagem fica na mesa.' : nomes.length >= 2 ? ' Os personagens ficam na mesa.' : ''))
    } catch (err) {
      if (err.status === 404) { setErro('Essa pessoa já não está na mesa. A lista foi atualizada.'); await camp.recarregarCampanha() }
      else if (err.status === 403) setErro('Só o mestre da mesa faz isso.')
      else if (err.code === 'too_many_requests') setErro('Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else if (err.offline) setErro('Remover precisa de conexão. Nada mudou.')
      else setErro('Não consegui remover ' + alvo.name + ' agora. Nada mudou. Tente de novo.')
    } finally { setOcupado(false) }
  }

  async function confirmarTransferir() {
    if (!conf || conf.tipo !== 'transferir' || !conf.alvo) return
    if (semRede) { setErro('Transferir precisa de conexão. Nada mudou.'); return }
    const alvo = conf.alvo
    setOcupado(true); setErro('')
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/transfer-gm', { toUserId: alvo.userId, leave: sairDepois })
      fecharSemFoco()
      await auth.carregarCampanhas().catch(() => {})
      if (sairDepois) {
        toast('Você transferiu a mesa para ' + alvo.name + ' e saiu.', { tipo: 'sucesso' })
        navegar('/campanhas')
        return
      }
      await camp.recarregarCampanha()
      setStatus('Agora ' + alvo.name + ' é o mestre desta mesa. Você passou a jogador.')
      try { h1Ref.current?.focus?.({ preventScroll: true }) } catch { /* ignora */ }
    } catch (err) {
      if (err.status === 404 && err.code === 'campaign_not_found') { setErro('Você não é mais o mestre desta mesa.'); await camp.recarregarCampanha() }
      else if (err.status === 404) { setErro('Essa pessoa já não está na mesa. A lista foi atualizada.'); await camp.recarregarCampanha() }
      else if (err.status === 403) setErro('Você não é mais o mestre desta mesa.')
      else if (err.code === 'too_many_requests') setErro('Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else if (err.offline) setErro('Transferir precisa de conexão. Nada mudou.')
      else setErro('Não consegui transferir agora. Nada mudou. Tente de novo.')
    } finally { setOcupado(false) }
  }

  async function confirmarSair() {
    if (semRede) { setErro('Sair precisa de conexão. Nada mudou.'); return }
    setOcupado(true); setErro('')
    try {
      await del('/api/campaigns/' + camp.cid + '/memberships/me')
      fecharSemFoco()
      await auth.carregarCampanhas().catch(() => {})
      toast('Você saiu de «' + (c?.name || '') + '».', { tipo: 'info' })
      navegar('/campanhas', { substituir: true })
    } catch (err) {
      if (err.code === 'gm_must_transfer') {
        fecharSemFoco()
        await camp.recarregarCampanha()
        setErro('Agora você é o mestre desta mesa. Para sair, transfira o papel de mestre para outra pessoa.')
      } else if (err.status === 404) {
        fecharSemFoco()
        await auth.carregarCampanhas().catch(() => {})
        toast('Você já não está nesta mesa.', { tipo: 'info' })
        navegar('/campanhas', { substituir: true })
      } else if (err.code === 'too_many_requests') setErro('Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else if (err.offline) setErro('Sair precisa de conexão. Nada mudou.')
      else setErro('Não consegui sair agora. Nada mudou. Tente de novo.')
    } finally { setOcupado(false) }
  }

  if (camp.carregando && !c) return <CampaignShell aba="campanha"><MesaVoltar /><SubCampanha ativo="membros" /><h1 className="ap-h1">Campanha · Membros</h1><EsqueletoLinhas n={5} rotulo="Carregando os membros" /></CampaignShell>
  if (camp.erro && !c) {
    return (
      <CampaignShell aba="campanha">
        <MesaVoltar />
        <SubCampanha ativo="membros" />
        <p className="ap-kicker">Campanha · Membros</p>
        <h1 className="ap-h1" tabIndex={-1}>Membros</h1>
        <BlocoErro titulo="Não consegui carregar os membros." texto={camp.erro.offline ? 'Sem conexão e sem lista guardada neste aparelho.' : 'Tente de novo em instantes.'} onTentar={() => camp.recarregar()} />
      </CampaignShell>
    )
  }

  const meusNomes = nomesPersonagens(camp.personagens.filter((f) => f.ownerUserId === camp.uid))
  const textoJogador = textoJogadorSaindo(meusNomes)

  return (
    <CampaignShell aba="campanha">
      <MesaVoltar />
      {gm ? <SubCampanha ativo="membros" /> : null}
      <div className="cab-tela">
        <div>
          <p className="ap-kicker">Campanha · Membros</p>
          <h1 className="ap-h1" ref={h1Ref} tabIndex={-1}>Membros</h1>
          <p className="ap-meta">{camp.membros.length} {camp.membros.length === 1 ? 'membro' : 'membros'} · 1 mestre · {players.length} {players.length === 1 ? 'jogador' : 'jogadores'}{arquivada ? ' · ' : ''}{arquivada ? <Selo tipo="ms-selo--neutro">Arquivada</Selo> : null}</p>
        </div>
        {gm ? <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/campanha/convites'}>Ir para Convites</Link> : null}
      </div>
      {semRede ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: esta é a última lista guardada no aparelho. Remover, transferir e sair precisam de conexão.</p> : null}
      {status ? <StatusBanner tipo="sucesso" texto={status} compacto /> : null}
      {erro ? <AlertaAuth tipo="erro" texto={erro} foco={false} /> : null}

      {gm && !players.length ? (
        <div className="ms-cartao">
          <Vazio icone="ficha" titulo="Convide seus jogadores para a mesa" texto="O convite chega por e-mail e vale 7 dias. Quem aceita entra como Jogador.">
            <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/campanha/convites'}>Ir para Convites</Link>
          </Vazio>
        </div>
      ) : null}

      <ul className="ms-lista membros-lista" aria-label="Membros da mesa">
        {camp.membros.map((m) => {
          const eu = m.userId === camp.uid
          const ehgm = m.role === 'gm'
          const personagens = nomesPersonagens(camp.personagens.filter((f) => f.ownerUserId === m.userId))
          return (
            <li key={m.userId} className="ms-lista__linha membro-linha">
              <Avatar nome={m.name} cor={corDe(m.userId)} />
              <span className="ms-lista__principal">
                <span className="ms-lista__titulo">{m.name}{eu ? ' (você)' : ''}{arquivada ? <Selo tipo="ms-selo--neutro">Arquivada</Selo> : null}</span>
                <span className="ms-lista__meta">{ehgm ? 'Mestre' : 'Jogador'} · desde {dataBR(m.joinedAt)}{personagens.length ? ' · ' + (personagens.length === 1 ? 'Personagem: ' : 'Personagens: ') + personagens.join(', ') : ''}</span>
              </span>
              <span className="ms-lista__fim membro-acoes">
                {ehgm ? <Selo tipo="ms-selo--neutro">Mestre</Selo> : null}
                {gm && !ehgm ? (
                  <>
                    <button type="button" className="ms-btn ms-btn--secundario" aria-label={'Transferir mestre para ' + m.name} onClick={(e) => abrir('transferir', m, e)} disabled={ocupado || semRede}>Transferir mestre</button>
                    <button type="button" className="ms-btn ms-btn--destrutivo" aria-label={'Remover ' + m.name + ' da mesa'} onClick={(e) => abrir('remover', m, e)} disabled={ocupado || semRede}>Remover</button>
                  </>
                ) : null}
              </span>
            </li>
          )
        })}
      </ul>

      {gm && conf?.tipo === 'remover' && conf.alvo ? (
        <div className="ms-confirmar ms-cartao" role="group" aria-label={'Remover ' + conf.alvo.name + ' da mesa'}>
          <p className="ap-p"><b>Remover {conf.alvo.name} da mesa?</b>{arquivada ? ' Mesa arquivada.' : ''}</p>
          <p className="ap-p">{conf.alvo.name} perde o acesso a esta mesa agora.</p>
          {textoPersonagens(nomesPersonagens(camp.personagens.filter((f) => f.ownerUserId === conf.alvo.userId))) ? <p className="ap-p">{textoPersonagens(nomesPersonagens(camp.personagens.filter((f) => f.ownerUserId === conf.alvo.userId)))}</p> : null}
          <p className="ap-p">As mensagens e rolagens que {conf.alvo.name} já mandou ficam no feed.</p>
          <p className="ap-p">Para voltar, só com um convite novo.</p>
          {erro ? <AlertaAuth tipo="erro" texto={erro} foco={false} /> : null}
          <div className="ms-confirmar__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" autoFocus onClick={fecharConf}>Cancelar</button>
            <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={confirmarRemover} disabled={ocupado || semRede}>{ocupado ? 'Removendo…' : 'Remover da mesa'}</button>
          </div>
        </div>
      ) : null}

      {gm && conf?.tipo === 'transferir' && conf.alvo ? (
        <div className="ms-confirmar ms-cartao" role="group" aria-label={'Transferir mestre para ' + conf.alvo.name}>
          <p className="ap-p"><b>Transferir mestre para {conf.alvo.name}?</b>{arquivada ? ' Mesa arquivada.' : ''}</p>
          <p className="ap-p">{conf.alvo.name} passa a ser o mestre desta mesa e ganha as ações de mestre: convidar, remover e ajustes.</p>
          <p className="ap-p">Você passa a ser jogador e continua na mesa. Seus personagens continuam seus.</p>
          <label className="ms-caixa">
            <input type="checkbox" className="ms-caixa__entrada" checked={sairDepois} onChange={(e) => setSairDepois(e.target.checked)} />
            <span className="ms-caixa__marca" aria-hidden="true"></span>
            <span className="ms-caixa__texto"><b>Sair da mesa depois de transferir</b><small>Seus personagens e as suas mensagens ficam na mesa.</small></span>
          </label>
          {erro ? <AlertaAuth tipo="erro" texto={erro} foco={false} /> : null}
          <div className="ms-confirmar__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" autoFocus onClick={fecharConf}>Cancelar</button>
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={confirmarTransferir} disabled={ocupado || semRede}>{ocupado ? 'Transferindo…' : 'Transferir mestre'}</button>
          </div>
        </div>
      ) : null}

      {gm ? (
        <section className="ms-cartao ajuste-sec" aria-labelledby="sair-mesa-gm">
          <h2 className="ap-h3" id="sair-mesa-gm">Sair da mesa</h2>
          {players.length === 0 ? (
            <>
              <p className="ap-p">Você é o único membro desta mesa. Enquanto for assim, não dá para sair: transfira o papel de mestre — precisa de outra pessoa na mesa — ou exclua a campanha.</p>
              <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/campanha/ajustes'}>Abrir Ajustes</Link>
            </>
          ) : (
            <p className="ap-p">Você é o mestre desta mesa. Para sair, primeiro transfira o papel de mestre — toque em «Transferir mestre» ao lado do nome de quem fica no seu lugar.</p>
          )}
        </section>
      ) : (
        <section className="ms-cartao ajuste-sec ajuste-perigo" aria-labelledby="sair-campanha">
          <h2 className="ap-h3" id="sair-campanha">Sair da campanha</h2>
          <p className="ap-p">{textoJogador}</p>
          <p className="ap-nota">Você continua com a sua conta — isto só sai desta mesa.</p>
          {erro ? <AlertaAuth tipo="erro" texto={erro} foco={false} /> : null}
          {conf?.tipo === 'sair' ? (
            <div className="ms-confirmar" role="group" aria-label={'Sair de «' + (c?.name || '') + '»'}>
              <p className="ap-p"><b>Sair de «{c?.name || ''}»?</b></p>
              <p className="ap-p">Você perde o acesso agora.</p>
              <p className="ap-p">{textoJogador}</p>
              <p className="ap-p">Para voltar, precisa de um convite novo — se voltar com a mesma conta, seus personagens voltam a ser seus.</p>
              <div className="ms-confirmar__acoes">
                <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" autoFocus onClick={fecharConf}>Cancelar</button>
                <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={confirmarSair} disabled={ocupado || semRede}>{ocupado ? 'Saindo…' : 'Sair da campanha'}</button>
              </div>
            </div>
          ) : (
            <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" ref={btnSairRef} onClick={(e) => abrir('sair', null, e)} disabled={ocupado || semRede}>Sair da campanha</button>
          )}
        </section>
      )}
    </CampaignShell>
  )
}

/* =====================================================================
   IV-01/IV-02 · /c/:id/campanha/convites — Convites (por e-mail)
   ===================================================================== */
const DIAS = [{ v: 1, t: '1 dia' }, { v: 3, t: '3 dias' }, { v: 7, t: '7 dias (padrão)' }]

export function Convites() {
  const camp = useCampanha()
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [dias, setDias] = useState(7)
  const [erros, setErros] = useState({})
  const [erroForm, setErroForm] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [enviado, setEnviado] = useState(null)
  const [avisoLista, setAvisoLista] = useState(null)
  const [erroAcao, setErroAcao] = useState(null)
  const [açãoOcupada, setAcaoOcupada] = useState(null)
  const [confirmarRevogar, setConfirmarRevogar] = useState(null)
  const [agora, setAgora] = useState(() => Date.now())
  const emailRef = useRef(null)
  const linhaRefs = useRef({})
  const revogarRef = useRef(null)
  const focoRevogarRef = useRef(false)
  const { dados, carregando, erro: erroLista, recarregar } = useRecurso(async () => {
    try {
      const d = await get('/api/campaigns/' + camp.cid + '/invites')
      guardarCache(camp.uid, 'invites:' + camp.cid, d)
      return d
    } catch (err) {
      if (err.offline) {
        const c = lerCache(camp.uid, 'invites:' + camp.cid)
        if (c) return c.data
      }
      throw err
    }
  }, [camp.cid, camp.uid])
  const lista = dados?.invites || []

  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!avisoLista) return undefined
    const t = setTimeout(() => setAvisoLista(null), 8000)
    return () => clearTimeout(t)
  }, [avisoLista])

  /* ux\21 decisão 5 / ux\17: Esc cancela a confirmação inline de revogar e devolve o foco ao botão. */
  useEffect(() => {
    if (!confirmarRevogar) {
      if (focoRevogarRef.current) {
        focoRevogarRef.current = false
        const el = revogarRef.current
        revogarRef.current = null
        if (el && document.contains(el)) { try { el.focus?.({ preventScroll: true }) } catch { /* ignora */ } }
      }
      return undefined
    }
    const onKey = (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault(); ev.stopPropagation()
        focoRevogarRef.current = true
        setConfirmarRevogar(null)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [confirmarRevogar])

  function limparAvisos() { setErroForm(null); setErroAcao(null); setAvisoLista(null) }

  async function enviar(ev) {
    ev.preventDefault()
    limparAvisos()
    setEnviado(null)
    const e = {}
    if (!email.trim()) e.email = 'Digite o e-mail do jogador.'
    else if (!emailValido(email)) e.email = 'Use um e-mail como nome@exemplo.com.'
    if (note.trim().length > 40) e.note = 'O apelido pode ter até 40 caracteres.'
    setErros(e)
    if (e.email) { (emailRef.current || {}).focus?.(); return }
    if (e.note) return
    if (!camp.onlineParaEscrita) { setErroForm({ titulo: 'Enviar convite precisa de conexão', texto: 'Nada foi enviado. Tente de novo quando o sinal voltar.' }); return }
    setOcupado(true)
    try {
      const corpo = { email: email.trim(), expiresInDays: dias, requestId: novoRequestId() }
      if (note.trim()) corpo.note = note.trim()
      const r = await post('/api/campaigns/' + camp.cid + '/invites', corpo)
      const conv = r.invite || {}
      if (r.duplicate) {
        setAvisoLista('Este e-mail já tem um convite pendente — ele está na lista abaixo.')
        setEmail(''); setNote('')
        recarregar()
        setTimeout(() => { linhaRefs.current[conv.id]?.focus?.() }, 60)
      } else if (conv.emailSent === false) {
        setErroForm({ titulo: 'Convite criado, mas o e-mail não saiu', texto: 'O convite está na lista. Toque em «Reenviar» para tentar de novo.' })
        setEnviado({ email: email.trim(), expiresAt: conv.expiresAt })
        setEmail(''); setNote('')
        recarregar()
      } else {
        setEnviado({ email: email.trim(), expiresAt: conv.expiresAt })
        setEmail(''); setNote('')
        recarregar()
      }
    } catch (err) {
      if (err.code === 'too_many_requests') setErroForm({ titulo: 'Muitos convites seguidos', texto: 'Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.' })
      else if (err.code === 'mail_unavailable') setErroForm({ titulo: 'Não consegui enviar o convite', texto: 'Não consigo enviar e-mail agora. Tente mais tarde.' })
      else if (err.code === 'invite_limit') setErroForm({ titulo: 'Convites pendentes demais', texto: mensagemErro(err) })
      else if (err.offline) setErroForm({ titulo: 'Enviar convite precisa de conexão', texto: 'Nada foi enviado. Tente de novo quando o sinal voltar.' })
      else if (err.status >= 500) setErroForm({ titulo: 'Não consegui enviar o convite', texto: 'Não foi possível enviar o convite agora. Nenhum convite foi criado — tente de novo em instantes.' })
      else setErroForm({ titulo: 'Não consegui enviar o convite', texto: mensagemErro(err) })
    } finally { setOcupado(false) }
  }

  async function reenviar(inv) {
    limparAvisos()
    if (!camp.onlineParaEscrita) { setErroAcao('Reenviar precisa de conexão.'); return }
    setAcaoOcupada('reenviar:' + inv.id)
    try {
      await post('/api/campaigns/' + camp.cid + '/invites/' + inv.id + '/resend', {})
      setAvisoLista('Convite reenviado para ' + inv.email + '.')
      recarregar()
    } catch (err) {
      if (err.code === 'too_many_requests') setErroAcao('Muitos reenvios seguidos. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else if (err.offline) setErroAcao('Reenviar precisa de conexão.')
      else if (err.code === 'invite_not_pending') { setErroAcao(mensagemErro(err)); recarregar() }
      else setErroAcao('Não consegui reenviar para ' + inv.email + '. Tente de novo.')
    } finally { setAcaoOcupada(null) }
  }

  function abrirRevogar(inv, ev) {
    limparAvisos()
    revogarRef.current = ev && ev.currentTarget ? ev.currentTarget : null
    focoRevogarRef.current = false
    setConfirmarRevogar(inv)
  }

  function fecharRevogar() {
    focoRevogarRef.current = true
    setConfirmarRevogar(null)
  }

  async function revogar(inv) {
    limparAvisos()
    if (!camp.onlineParaEscrita) { setErroAcao('Revogar precisa de conexão. O convite continua valendo.'); return }
    setAcaoOcupada('revogar:' + inv.id)
    try {
      await del('/api/campaigns/' + camp.cid + '/invites/' + inv.id)
      focoRevogarRef.current = false
      revogarRef.current = null
      setConfirmarRevogar(null)
      setAvisoLista('Convite revogado.')
      recarregar()
    } catch (err) {
      if (err.offline) setErroAcao('Revogar precisa de conexão. O convite continua valendo.')
      else if (err.code === 'invite_not_pending') { setErroAcao(mensagemErro(err)); recarregar() }
      else setErroAcao('Não consegui revogar o convite. Ele continua valendo — tente de novo.')
    } finally { setAcaoOcupada(null) }
  }

  function convidarDeNovo(inv) {
    setEmail(inv.email || '')
    setNote(inv.note || '')
    setEnviado(null)
    limparAvisos()
    ;(emailRef.current || {}).focus?.()
  }

  function seloDe(inv) {
    if (inv.status === 'accepted') return <Selo tipo="ms-selo--sucesso">Aceito</Selo>
    if (inv.status === 'revoked') return <Selo tipo="ms-selo--erro">Revogado</Selo>
    if (inv.status === 'expired') return <Selo tipo="ms-selo--aviso">Expirado</Selo>
    return <Selo tipo="ms-selo--info">Pendente</Selo>
  }

  function metaDe(inv) {
    if (inv.status === 'accepted') return 'aceito em ' + dataHoraBR(inv.acceptedAt) + (inv.acceptedByName ? ' · por ' + inv.acceptedByName : '')
    if (inv.status === 'revoked') return 'revogado em ' + dataHoraBR(inv.revokedAt || inv.lastSentAt)
    if (inv.status === 'expired') return 'expirou em ' + dataHoraBR(inv.expiresAt)
    if (inv.status === 'legacy_link_only') return 'criado ' + dataHoraBR(inv.createdAt) + ' · expira ' + dataHoraBR(inv.expiresAt)
    return (inv.emailSentLast === false ? 'criado ' : 'enviado ') + dataHoraBR(inv.lastSentAt || inv.createdAt) + ' · vale até ' + dataHoraBR(inv.expiresAt)
  }

  function cooldownDe(inv) {
    if (inv.status !== 'pending' || !inv.resendAvailableAt) return 0
    const alvo = new Date(inv.resendAvailableAt).getTime()
    if (!Number.isFinite(alvo)) return 0
    return Math.max(0, Math.ceil((alvo - agora) / 1000))
  }

  if (camp.carregando && !camp.campanha) return <CampaignShell aba="campanha"><MesaVoltar /><SubCampanha ativo="convites" /><h1 className="ap-h1">Convites</h1><EsqueletoLinhas n={4} rotulo="Carregando os convites" /></CampaignShell>

  return (
    <CampaignShell aba="campanha">
      <MesaVoltar />
      <SubCampanha ativo="convites" />
      <div className="cab-tela">
        <div>
          <p className="ap-kicker">Campanha · só mestre</p>
          <h1 className="ap-h1" tabIndex={-1}>Convites</h1>
          <p className="ap-meta">Convide um jogador pelo e-mail. Ele recebe um e-mail com o link para entrar na mesa como Jogador.</p>
        </div>
      </div>
      {!camp.onlineParaEscrita ? <p className="ap-nota off-nota" data-offline="convites"><Icon n="info" s={14} /> Sem conexão: esta é a última lista guardada no aparelho. Ler funciona; convidar, reenviar e revogar precisam de conexão.</p> : null}

      {enviado ? (
        <StatusBanner tipo="sucesso" titulo={'Convite enviado para ' + enviado.email} texto={'A pessoa recebe um e-mail com o link para entrar na mesa. O convite vale até ' + dataPorExtenso(enviado.expiresAt) + '.'}>
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setEnviado(null); (emailRef.current || {}).focus?.() }}>Enviar outro convite</button>
        </StatusBanner>
      ) : null}
      {/* NP-02 PM-1: só depois do envio bem-sucedido de um convite (nunca ao abrir a tela) */}
      <PushBanner momento="PM-1" ativo={!!enviado && !enviado.erro} />
      {avisoLista ? <StatusBanner tipo="info" texto={avisoLista} compacto /> : null}
      {erroForm ? <AlertaAuth tipo="erro" titulo={erroForm.titulo} texto={erroForm.texto} /> : null}
      {erroAcao ? <AlertaAuth tipo="erro" texto={erroAcao} foco={false} /> : null}

      <section className="ms-cartao convite-gerar" aria-labelledby="conv-form-t">
        <h2 className="ap-h3" id="conv-form-t">Convidar por e-mail</h2>
        <form className="ms-auth__form" onSubmit={enviar} noValidate>
          <CampoTexto rotulo="E-mail do jogador" erro={erros.email} dica="É para este endereço que o convite vai.">
            {(p) => (
              <input
                {...p}
                ref={emailRef}
                className="ms-campo__entrada"
                name="emailJogador"
                type="email"
                autoComplete="off"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={254}
                disabled={ocupado}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErros((x) => ({ ...x, email: '' })) }}
              />
            )}
          </CampoTexto>
          <CampoTexto rotulo="Nome ou apelido (opcional)" erro={erros.note} dica="Só você vê na lista — ajuda a lembrar de quem é o e-mail.">
            {(p) => (
              <input {...p} className="ms-campo__entrada" name="noteJogador" maxLength={40} disabled={ocupado} value={note} onChange={(e) => { setNote(e.target.value); setErros((x) => ({ ...x, note: '' })) }} />
            )}
          </CampoTexto>
          <details className="form-avancado">
            <summary>Mais opções <small>vale por {dias === 1 ? '1 dia' : dias === 3 ? '3 dias' : '7 dias'}</small></summary>
            <div className="ms-campo">
              <label className="ms-campo__rotulo" htmlFor="conv-dias">Validade do convite</label>
              <select className="ms-selecao" id="conv-dias" value={dias} onChange={(e) => setDias(Number(e.target.value))} disabled={ocupado}>
                {DIAS.map((d) => <option key={d.v} value={d.v}>{d.t}</option>)}
              </select>
              <span className="ms-campo__dica">Depois disso o link do e-mail para de funcionar.</span>
            </div>
          </details>
          <BotaoEnviar ocupado={ocupado} rotulo="Enviar convite" textoOcupado="Enviando…" disabled={!camp.onlineParaEscrita} />
          <p className="ap-note">O convite vai só para o e-mail acima — não aparece nenhum link aqui para copiar.</p>
        </form>
      </section>

      <div className="cab-tela">
        <h2 className="ap-h3" id="conv-lista-t">Convites desta mesa</h2>
        <button type="button" className="ms-btn ms-btn--secundario" onClick={recarregar} disabled={carregando}>{carregando ? 'Atualizando…' : 'Atualizar'}</button>
      </div>

      {carregando && !dados ? <EsqueletoLinhas n={4} rotulo="Carregando os convites" />
        : erroLista && !dados && erroLista.offline ? (
          <div className="ms-cartao"><Vazio icone="info" titulo="Convites precisam de conexão" texto="O convite só existe no servidor — não fica guardado no aparelho; não dá para convidar, reenviar nem revogar offline." /></div>
        )
          : erroLista && !dados ? <BlocoErro titulo="Não consegui carregar os convites" texto="Tente de novo em instantes." onTentar={recarregar} />
          : !lista.length ? (
            <div className="ms-cartao"><Vazio icone="info" titulo="Nenhum convite ainda" texto="Convide um jogador pelo e-mail no formulário acima. O convite vale 7 dias e ele entra como Jogador." /></div>
          ) : (
            <ul className="ms-lista" aria-labelledby="conv-lista-t">
              {lista.map((inv) => {
                const st = inv.status || 'pending'
                const pendente = st === 'pending'
                const cd = cooldownDe(inv)
                const busyResend = açãoOcupada === 'reenviar:' + inv.id
                const busyRevoke = açãoOcupada === 'revogar:' + inv.id
                return (
                  <li key={inv.id} className="ms-lista__linha convite-linha">
                    <span className="ms-lista__principal">
                      <span className="ms-lista__titulo"><Icon n="convite" s={16} /> <span>{inv.email || 'Convite por link (anterior)'}</span></span>
                      {inv.note ? <span className="ms-lista__meta">«{inv.note}»</span> : null}
                      {inv.status === 'legacy_link_only' ? <span className="ms-lista__meta">convite por link (anterior)</span> : null}
                      {pendente && inv.emailSentLast === false ? <span className="ms-lista__meta">o e-mail não saiu — toque em Reenviar</span> : null}
                      <span className="ms-lista__meta">{metaDe(inv)}</span>
                    </span>
                    <span className="ms-lista__fim">
                      {seloDe(inv)}
                      {pendente && inv.email ? (
                        <>
                          <button
                            type="button"
                            ref={(el) => { linhaRefs.current[inv.id] = el }}
                            className="ms-btn ms-btn--secundario"
                            aria-label={'Reenviar convite para ' + inv.email}
                            onClick={() => reenviar(inv)}
                            disabled={cd > 0 || busyResend || !camp.onlineParaEscrita}
                          >
                            {busyResend ? 'Reenviando…' : cd > 0 ? 'Reenviar em ' + relogio(cd) : 'Reenviar'}
                          </button>
                          <button type="button" className="ms-btn ms-btn--destrutivo" aria-label={'Revogar convite para ' + inv.email} onClick={(e) => abrirRevogar(inv, e)} disabled={busyRevoke || !camp.onlineParaEscrita}>Revogar</button>
                        </>
                      ) : null}
                      {!pendente && st !== 'legacy_link_only' && inv.email ? (
                        <button type="button" className="ms-btn ms-btn--secundario" aria-label={'Convidar de novo ' + inv.email} onClick={() => convidarDeNovo(inv)} disabled={!camp.onlineParaEscrita}>Convidar de novo</button>
                      ) : null}
                    </span>
                    {confirmarRevogar?.id === inv.id ? (
                      <div className="ms-confirmar ms-confirmar--linha" role="group" aria-label="Revogar convite">
                        <p className="ap-p">Revogar este convite? O link enviado por e-mail deixa de funcionar.</p>
                        <div className="ms-confirmar__acoes">
                          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" autoFocus onClick={fecharRevogar}>Cancelar</button>
                          <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={() => revogar(inv)} disabled={busyRevoke}>{busyRevoke ? 'Revogando…' : 'Revogar convite'}</button>
                        </div>
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
      <p className="ap-nota">O convite é enviado só para o e-mail informado. «Reenviar» manda um link novo — o anterior deixa de funcionar. Convites aceitos ficam no histórico.</p>
    </CampaignShell>
  )
}

export function Ajustes() {
  const camp = useCampanha()
  const auth = useAuth()
  const toast = useToast()
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [dlgExcluir, setDlgExcluir] = useState(false)
  const [confirmacao, setConfirmacao] = useState('')
  const c = camp.campanha
  useEffect(() => { if (c) setNome(c.name) }, [c?.name])

  if (!camp.onlineParaEscrita) {
    return (
      <CampaignShell aba="campanha">
        <MesaVoltar />
        <SubCampanha ativo="ajustes" />
        <p className="ap-kicker">Campanha · só mestre</p>
        <h1 className="ap-h1" tabIndex={-1}>Ajustes</h1>
        <div className="ms-cartao"><Vazio icone="info" titulo="Ajustes precisam de conexão" texto="Renomear, arquivar, exportar e excluir são escrita no servidor — o export não fica guardado no aparelho. Nada é enfileirado." /></div>
      </CampaignShell>
    )
  }
  if (!c) return <CampaignShell aba="campanha"><MesaVoltar /><SubCampanha ativo="ajustes" /><h1 className="ap-h1">Campanha · Ajustes</h1><EsqueletoLinhas n={5} rotulo="Carregando os ajustes" /></CampaignShell>

  async function renomear(ev) {
    ev.preventDefault()
    if (!nome.trim()) { setErro('O nome não pode ficar vazio.'); return }
    setOcupado(true); setErro('')
    try { await patch('/api/campaigns/' + camp.cid, { name: nome.trim() }); await camp.recarregarCampanha(); toast('Nome salvo.', { tipo: 'sucesso' }) }
    catch (err) { setErro(mensagemErro(err)) } finally { setOcupado(false) }
  }
  async function arquivar() {
    setOcupado(true); setErro('')
    try { await patch('/api/campaigns/' + camp.cid, { status: c.status === 'archived' ? 'active' : 'archived' }); await camp.recarregarCampanha(); toast(c.status === 'archived' ? 'Campanha reaberta.' : 'Campanha arquivada.', { tipo: 'sucesso' }) }
    catch (err) { setErro(mensagemErro(err)) } finally { setOcupado(false) }
  }
  async function exportar() {
    setOcupado(true); setErro('')
    try {
      const res = await fetch('/api/campaigns/' + camp.cid + '/export', { credentials: 'same-origin' })
      if (!res.ok) {
        let code = 'http_' + res.status
        try { const d = await res.json(); code = d.error || code } catch { /* ignora */ }
        throw new Error(code)
      }
      const blob = await res.blob()
      const dispo = res.headers.get('content-disposition') || ''
      const m = /filename="?([^";]+)"?/.exec(dispo)
      const nomeArq = m ? m[1] : 'mestral-campanha-' + camp.cid + '.json'
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = nomeArq; document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      toast('Exportado: ' + nomeArq, { tipo: 'sucesso' })
    } catch (e) { setErro(e.message === 'export_too_large' ? 'A campanha é grande demais para exportar.' : 'Não consegui exportar agora. Tente de novo.') } finally { setOcupado(false) }
  }
  async function excluir() {
    if (confirmacao.trim() !== c.name) { setErro('Digite o nome exato da campanha para confirmar.'); return }
    setOcupado(true); setErro('')
    try {
      await del('/api/campaigns/' + camp.cid)
      setDlgExcluir(false)
      await auth.carregarCampanhas()
      toast('Campanha excluída.', { tipo: 'info' })
      navegar('/campanhas')
    } catch (err) { setErro(mensagemErro(err)); setDlgExcluir(false) } finally { setOcupado(false) }
  }

  return (
    <CampaignShell aba="campanha">
      <MesaVoltar />
      <SubCampanha ativo="ajustes" />
      <p className="ap-kicker">Campanha · só mestre</p>
      <h1 className="ap-h1" tabIndex={-1}>Ajustes</h1>
      <p className="ap-meta">{c.name} · {c.system} · criada em {dataBR(c.createdAt)}{c.status === 'archived' ? ' · ' : ''}{c.status === 'archived' ? <Selo tipo="ms-selo--neutro">Arquivada</Selo> : null}</p>
      {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
      <section className="ms-cartao ajuste-sec">
        <h2 className="ap-h3">Nome da campanha</h2>
        <form className="form-col" onSubmit={renomear} noValidate>
          <Campo rotulo="Nome"><input className="ms-campo__entrada" name="nome" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} required /></Campo>
          <div className="ms-proximo-passo__acoes"><button type="submit" className="ms-btn ms-btn--secundario ms-btn--48" disabled={ocupado}>Salvar nome</button></div>
        </form>
      </section>
      <section className="ms-cartao ajuste-sec">
        <h2 className="ap-h3">Arquivar</h2>
        <p className="ap-p">{c.status === 'archived' ? 'A campanha está arquivada e continua na sua lista com o selo «Arquivada». Reabrir devolve tudo como estava.' : 'Arquivar tira a campanha do caminho sem apagar nada: ela continua na lista, com o selo «Arquivada».'}</p>
        <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={arquivar} disabled={ocupado}>{c.status === 'archived' ? 'Reabrir campanha' : 'Arquivar campanha'}</button>
      </section>
      <section className="ms-cartao ajuste-sec">
        <h2 className="ap-h3">Exportar dados (JSON)</h2>
        <p className="ap-p">Baixa um arquivo <code>mestral-campaign</code> v2 com a campanha inteira para guardar ou importar em outra mesa.</p>
        <p className="ap-nota"><b>Vai:</b> campanha, membros (sem senhas), fichas, notas (inclusive <b>Só mestre</b>), sessões, NPCs com os compartilhamentos e eventos do feed. <b>Não vai:</b> sussurros, convites, códigos e senhas.</p>
        <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={exportar} disabled={ocupado}><Icon n="seta-baixo" s={18} />Exportar dados (JSON)</button>
      </section>
      <section className="ms-cartao ajuste-sec ajuste-perigo">
        <h2 className="ap-h3">Excluir campanha</h2>
        <p className="ap-p">Apaga a campanha inteira — fichas, notas, sessões, combates, convites e NPCs compartilhados. <b>Não tem volta</b> e não vai para o backup automático.</p>
        <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={() => { setConfirmacao(''); setDlgExcluir(true) }}><Icon n="lixo" s={18} />Excluir campanha</button>
      </section>
      <p className="ap-nota">Tema não é ajuste de campanha: a aparência (Escuro | Claro) é do dispositivo e vive em <Link to={'/c/' + camp.cid + '/ajuda'}>Ajuda → Este dispositivo</Link> ou no botão de tema do topo.</p>

      <Dialogo aberto={dlgExcluir} titulo="Excluir a campanha?" onFechar={() => setDlgExcluir(false)} folha>
        <p className="ms-dialogo__texto">Isso apaga <b>{c.name}</b> — fichas, notas, sessões, combates, convites e NPCs compartilhados.</p>
        <p className="ms-dialogo__consequencia">Não tem volta e não vai para o backup automático. Para confirmar, digite o nome exato da campanha.</p>
        <Campo rotulo={'Digite «' + c.name + '»'}>
          <input className="ms-campo__entrada" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} autoFocus />
        </Campo>
        <div className="ms-dialogo__acoes">
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setDlgExcluir(false)}>Cancelar</button>
          <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={excluir} disabled={ocupado || confirmacao.trim() !== c.name}>Excluir campanha</button>
        </div>
      </Dialogo>
    </CampaignShell>
  )
}