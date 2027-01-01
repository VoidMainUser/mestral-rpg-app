import { useEffect, useMemo, useState } from 'react'
import { CampaignShell, Apontamento, VoltarLink } from '../components/Shells.jsx'
import { Avatar, BlocoErro, Campo, Contador3x3, Dialogo, EsqueletoLinhas, Icon, Selo, Vazio, corDe, useRecurso, useToast } from '../components/ui.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { navegar } from '../router.js'
import { buscarFicha, buscarFichaResumo } from '../ficha/api.js'
import { ATTRS, ATTR_ABBR, ATTR_NOME, PERICIAS, CONDICAO_POR_ID, classeTexto, especieTexto, antecedenteTexto, estadoMorteTexto, seloEstadoMorte, sinal, exprDeAtaque, textoModoDado, modoDado, pvTexto } from '../ficha/dados.js'
import { mensagemErro, novoRequestId, post } from '../api.js'
import { Link } from '../components/ui.jsx'

export function FichaLista() {
  const camp = useCampanha()
  const [resumos, setResumos] = useState({})
  useEffect(() => {
    let vivo = true
    for (const c of camp.personagens) {
      if (resumos[c.id]) continue
      buscarFichaResumo(c.id, camp.uid).then((r) => { if (vivo && r) setResumos((m) => ({ ...m, [c.id]: r })) })
    }
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camp.personagens, camp.uid])

  const meus = camp.personagens.filter((f) => f.ownerUserId === camp.uid)
  useEffect(() => {
    if (!camp.gm && meus.length === 1) navegar('/c/' + camp.cid + '/ficha/' + meus[0].id, { substituir: true })
  }, [camp.gm, meus, camp.cid])

  function Linha({ f, mostrarDono }) {
    const r = resumos[f.id]
    const d = r?.derived
    const estado = d?.hp?.deathState
    const nomeDono = f.ownerUserId === camp.uid ? 'você' : (camp.membros.find((m) => m.userId === f.ownerUserId)?.name || f.ownerName)
    return (
      <li>
        <Link className="ms-lista__linha" to={'/c/' + camp.cid + '/ficha/' + f.id}>
          <span className={'ms-participante ms-participante--' + corDe(f.ownerUserId)}>
            <Avatar nome={f.name} cor={corDe(f.ownerUserId)} retrato={f.portraitUploadId ? '/api/uploads/' + f.portraitUploadId : null} />
          </span>
          <span className="ms-lista__principal">
            <span className="ms-lista__titulo">{f.name}</span>
            <span className="ms-lista__meta">
              {r?.sheet ? classeTexto(r.sheet) + ' · ' + especieTexto(r.sheet) : 'Ficha'} {mostrarDono ? ' · de ' + nomeDono : ''}
            </span>
          </span>
          <span className="ms-lista__fim">
            <span className="ficha-lista__pv">PV {d ? pvTexto(d) : '—'}</span>
            {estado && estado !== 'conscious' ? <Selo tipo={seloEstadoMorte(estado)}>{estadoMorteTexto(estado)}</Selo> : null}
            <Icon n="seta-direita" s={20} />
          </span>
        </Link>
      </li>
    )
  }

  let corpo
  if (camp.carregando) {
    corpo = <><VoltarLink to={'/c/' + camp.cid + '/mesa'}>Voltar para a Mesa</VoltarLink><h1 className="ap-h1">Ficha</h1><EsqueletoLinhas n={5} rotulo="Carregando as fichas" /></>
  } else if (camp.erro && !camp.campanha) {
    corpo = <><VoltarLink to={'/c/' + camp.cid + '/mesa'}>Voltar para a Mesa</VoltarLink><h1 className="ap-h1">Ficha</h1><BlocoErro titulo="Não consegui carregar as fichas." texto="Tente de novo em instantes." onTentar={camp.recarregar} /></>
  } else if (camp.gm) {
    const minhas = camp.personagens.filter((f) => f.ownerUserId === camp.uid)
    corpo = (
      <>
        <VoltarLink to={'/c/' + camp.cid + '/mesa'}>Voltar para a Mesa</VoltarLink>
        <Apontamento aba="ficha" />
        <h1 className="ap-h1" tabIndex={-1}>Ficha</h1>
        {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: lista guardada no aparelho.</p> : null}
        <p className="ap-meta">Fichas da mesa · <b>{camp.personagens.length}</b> {camp.personagens.length === 1 ? 'personagem' : 'personagens'}. O mestre vê e edita todas.</p>
        <section className="ficha-sec">
          <div className="ficha-sec__cab"><h2 className="ap-h3">Minha ficha</h2></div>
          {!minhas.length ? (
            <p className="ap-nota">Você não tem personagem nesta mesa. <Link className="ms-btn ms-btn--terciario" to={'/c/' + camp.cid + '/ficha/novo'}>Criar personagem</Link></p>
          ) : <ul className="ms-lista ficha-lista">{minhas.map((f) => <Linha key={f.id} f={f} />)}</ul>}
        </section>
        <section className="ficha-sec">
          <div className="ficha-sec__cab">
            <h2 className="ap-h3">Fichas da mesa</h2>
            <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/ficha/novo'}><Icon n="mais" s={18} />Criar personagem</Link>
          </div>
          {!camp.personagens.length ? (
            <div className="ms-cartao">
              <Vazio icone="ficha" titulo="A mesa ainda não tem fichas" texto="Crie a primeira por template: nome, classe, espécie, antecedente e perícias — o resto já vem preenchido.">
                <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/ficha/novo'}>Criar personagem</Link>
              </Vazio>
            </div>
          ) : <ul className="ms-lista ficha-lista">{camp.personagens.map((f) => <Linha key={f.id} f={f} mostrarDono />)}</ul>}
        </section>
      </>
    )
  } else {
    corpo = (
      <>
        <VoltarLink to={'/c/' + camp.cid + '/mesa'}>Voltar para a Mesa</VoltarLink>
        <Apontamento aba="ficha" />
        <h1 className="ap-h1" tabIndex={-1}>Ficha</h1>
        {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: lista guardada no aparelho.</p> : null}
        {!meus.length ? (
          <div className="ms-cartao">
            <Vazio icone="ficha" titulo="Você ainda não tem personagem nesta mesa" texto="O jeito rápido é o template: escolha nome, classe, espécie, antecedente e as perícias — atributos, equipamento, magias e PV já vêm preenchidos e editáveis.">
              <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/ficha/novo'}>Criar personagem</Link>
            </Vazio>
          </div>
        ) : (
          <>
            <p className="ap-meta">Suas fichas</p>
            <ul className="ms-lista ficha-lista">{meus.map((f) => <Linha key={f.id} f={f} />)}</ul>
            {meus.length > 1 ? <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to={'/c/' + camp.cid + '/ficha/novo'}><Icon n="mais" s={18} />Criar personagem</Link> : null}
          </>
        )}
      </>
    )
  }
  return <CampaignShell aba="ficha">{corpo}</CampaignShell>
}

function LinhaRolagem({ attrAbbr, nome, bonus, rotulo, modo, onRolar, rotuloExtra }) {
  const expr = exprD20Local(bonus, modo)
  return (
    <button
      type="button"
      className="ap-skill ficha-skill"
      onClick={() => onRolar(expr, rotulo)}
      aria-label={'Rolar ' + rotulo + ' (' + expr + ')' + (rotuloExtra || '') + textoModoDado(modo)}
    >
      <span className="ap-at">{attrAbbr}</span>
      <span className="ap-skill__nome">{nome}</span>
      <span className="ap-skill__val">{sinal(bonus)}</span>
      <Icon n="dado" s={18} />
    </button>
  )
}
function exprD20Local(bonus, modo) {
  const base = modo === 'vantagem' ? '2d20kh1' : modo === 'desvantagem' ? '2d20kl1' : '1d20'
  return base + (bonus ? sinal(bonus) : '')
}

export function FichaFolha({ fid }) {
  const camp = useCampanha()
  const toast = useToast()
  const { dados, carregando, erro, recarregar, atualizar } = useRecurso(() => buscarFicha(fid, camp.uid), [fid, camp.uid])
  /* J3-01: Vantagem e Desvantagem são alternáveis de forma independente; as duas marcadas
     se cancelam (rolagem normal 1d20) e o cancelamento é anunciado (AC-076 / ADR-0008). */
  const [vd, setVd] = useState({ v: false, d: false })
  const [cd, setCd] = useState(null)
  const [dlgPv, setDlgPv] = useState(false)
  const [confirmarCura, setConfirmarCura] = useState(null)
  const [dlgCd, setDlgCd] = useState(false)
  const [cdRasc, setCdRasc] = useState('')
  const [valorPv, setValorPv] = useState('')
  const [erroPv, setErroPv] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const character = dados?.character
  const sheet = dados?.sheet
  const derived = dados?.derived
  const editavel = !!(character && (camp.gm || character.ownerUserId === camp.uid))
  const alheia = !!(character && !camp.gm && character.ownerUserId !== camp.uid)

  if (carregando && !dados) {
    return (
      <CampaignShell aba="ficha">
        <VoltarLink to={'/c/' + camp.cid + '/ficha'}>Fichas</VoltarLink>
        <h1 className="ap-h1">Ficha</h1>
        <EsqueletoLinhas n={6} rotulo="Carregando a ficha" />
      </CampaignShell>
    )
  }
  if ((erro && !dados) || alheia) {
    const naoAchou = alheia || erro?.status === 404
    return (
      <CampaignShell aba="ficha">
        <VoltarLink to={'/c/' + camp.cid + '/ficha'}>Fichas</VoltarLink>
        <h1 className="ap-h1">Ficha</h1>
        {naoAchou ? (
          <div className="ms-cartao">
            <Vazio icone="ficha" titulo="Esta ficha não está aqui" texto="Ela pode ter sido removida, ou ela é de outro jogador — cada jogador vê só a própria ficha.">
              <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/ficha'}>Voltar às fichas</Link>
            </Vazio>
          </div>
        ) : (
          <BlocoErro titulo="Não consegui carregar a ficha." texto={erro?.offline ? 'Sem conexão e sem leitura guardada desta ficha.' : 'O resto da mesa continua funcionando. Tente de novo em instantes.'} onTentar={recarregar} />
        )}
      </CampaignShell>
    )
  }
  if (!sheet || !derived) return null

  async function rolar(expression, rotulo) {
    try {
      const r = await camp.rolar({ expression, dc: cd, visibility: 'public', label: rotulo })
      if (r?.queued) toast('Sem conexão: rolagem guardada na fila — o total vem do servidor.', { tipo: 'aviso' })
      else if (r?.event) {
        const total = r.roll?.result?.total
        toast((rotulo || expression) + ': ' + total + (cd != null ? (total >= cd ? ' · Passou · CD ' + cd : ' · Falhou · CD ' + cd) : ''), { tipo: 'sucesso' })
      }
    } catch (err) {
      toast(mensagemErro(err), { tipo: 'erro' })
    }
  }

  async function rolarTesteMorte() {
    if (!camp.onlineParaEscrita) { toast('O teste de morte precisa de conexão (não entra na fila).', { tipo: 'erro' }); return }
    setOcupado(true)
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/characters/' + fid + '/death-save', { requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      if (r.hpEvent) camp.anexarEvento(r.hpEvent)
      atualizar((s) => ({ ...s, dados: { character: r.character, sheet: r.sheet, derived: r.derived, cachedAt: null } }))
      camp.recarregarCombate(); camp.recarregarPersonagens()
      const rot = { success: 'Sucesso', failure: 'Falha', critical_success: 'Sucesso crítico — volta com 1 PV', critical_failure: 'Falha crítica — 2 falhas', stable: 'Estável', dead: 'Morta' }
      toast('Teste de morte: ' + (r.event?.payload?.d20 ?? '?') + ' → ' + (rot[r.event?.payload?.outcome] || r.event?.payload?.outcome || ''), { tipo: 'info' })
    } catch (err) {
      if (err.code === 'not_dying') { toast('A ficha não está mais caída. Recarregando…', { tipo: 'aviso' }); recarregar() }
      else toast(mensagemErro(err), { tipo: 'erro' })
    } finally { setOcupado(false) }
  }

  async function marcarMorte(mark) {
    if (!camp.onlineParaEscrita) { toast('Marcar estado de morte precisa de conexão.', { tipo: 'erro' }); return }
    setOcupado(true)
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/characters/' + fid + '/death-state', { mark, requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      atualizar((s) => ({ ...s, dados: { character: r.character, sheet: r.sheet, derived: r.derived, cachedAt: null } }))
      camp.recarregarCombate(); camp.recarregarPersonagens()
    } catch (err) {
      if (err.code === 'not_dying') { toast('A ficha não está caída (PV 0).', { tipo: 'aviso' }); recarregar() }
      else toast(mensagemErro(err), { tipo: 'erro' })
    } finally { setOcupado(false) }
  }

  function validarPv(op) {
    const n = Math.round(Number(valorPv))
    if (!Number.isFinite(n) || n < 0 || n > 999 || (op !== 'temp' && n === 0) || (op === 'temp' && n < 0)) {
      setErroPv(op === 'temp' ? 'Informe 0–999.' : 'Informe um número de 1 a 999.')
      return null
    }
    return n
  }

  /* J3-04: curar (ou descansar) uma ficha Morta/Estável/Caída a traz de volta à consciência
     — é um ato pesado e pede confirmação explícita antes de apagar o estado de morte. */
  function aplicarPv(op) {
    const n = validarPv(op)
    if (n == null) return
    if (!camp.onlineParaEscrita) { setErroPv('Dano, cura e PV temporários precisam de conexão (não entram na fila).'); return }
    if (op === 'heal' && estado !== 'conscious') { setConfirmarCura({ op: 'heal', n }); return }
    executarPv(op, n)
  }

  async function executarPv(op, n) {
    setOcupado(true); setErroPv('')
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/characters/' + fid + '/hp', { op, amount: n, requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      atualizar((s) => ({ ...s, dados: { character: r.character, sheet: r.sheet, derived: r.derived, cachedAt: null } }))
      camp.recarregarCombate(); camp.recarregarPersonagens()
      setValorPv('')
      setDlgPv(false)
      toast(op === 'damage' ? 'Dano aplicado: ' + r.event?.payload?.before + ' → ' + r.event?.payload?.after : op === 'heal' ? 'Cura aplicada: ' + r.event?.payload?.before + ' → ' + r.event?.payload?.after : 'PV temporários: ' + r.event?.payload?.after, { tipo: 'sucesso' })
    } catch (err) {
      setErroPv(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  async function descontarDescanso() {
    if (!camp.onlineParaEscrita) { toast('Descanso precisa de conexão.', { tipo: 'erro' }); return }
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/characters/' + fid + '/hp', { op: 'heal', amount: 999, requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      atualizar((s) => ({ ...s, dados: { character: r.character, sheet: r.sheet, derived: r.derived, cachedAt: null } }))
      camp.recarregarCombate(); camp.recarregarPersonagens()
      setDlgPv(false)
      toast('Descanso longo: PV cheios.', { tipo: 'sucesso' })
    } catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) }
  }

  function descansoLongo() {
    if (!camp.onlineParaEscrita) { toast('Descanso precisa de conexão.', { tipo: 'erro' }); return }
    if (estado !== 'conscious') { setConfirmarCura({ op: 'descanso', n: 999 }); return }
    descontarDescanso()
  }

  const hp = derived.hp
  const estado = hp.deathState
  const { modo, cancelado: canceladoVd } = modoDado(vd)
  const voltarPara = camp.gm ? '/c/' + camp.cid + '/ficha' : (camp.personagens.filter((f) => f.ownerUserId === camp.uid).length > 1 ? '/c/' + camp.cid + '/ficha' : '/c/' + camp.cid + '/mesa')
  const voltarTxt = camp.gm ? 'Fichas da mesa' : (camp.personagens.filter((f) => f.ownerUserId === camp.uid).length > 1 ? 'Minhas fichas' : 'Mesa')
  const attrs = derived.abilities || {}
  const ataques = derived.attacks || []
  const conds = (derived.conditions || []).map((c) => c.label || CONDICAO_POR_ID[c.id]?.nome || c.id)
  const dadoSugestao = sheet.conditions?.includes('poisoned') ? 'Envenenado' : null
  const foto = character.portraitUploadId ? '/api/uploads/' + character.portraitUploadId : null

  return (
    <CampaignShell aba="ficha">
      <VoltarLink to={voltarPara}>{voltarTxt}</VoltarLink>
      <Apontamento aba="ficha" />
      <div className="ficha-cab">
        <div className="ficha-cab__quem">
          <span className={'ms-participante ms-participante--' + corDe(character.ownerUserId)}>
            <Avatar nome={character.name} cor={corDe(character.ownerUserId)} retrato={foto} />
          </span>
          <div>
            <h1 className="ap-h1" tabIndex={-1}>{character.name}</h1>
            <p className="ap-meta">
              {classeTexto(sheet)} · {especieTexto(sheet)}{antecedenteTexto(sheet) ? ' · ' + antecedenteTexto(sheet) : ''}{camp.gm ? ' · de ' + (character.ownerUserId === camp.uid ? 'Você' : character.ownerName) : ''}
            </p>
          </div>
        </div>
        <div className="ficha-cab__acoes">
          {editavel ? (
            <>
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setValorPv(''); setErroPv(''); setDlgPv(true) }}>
                <Icon n="coracao" s={18} />Cuidar · PV
              </button>
              <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/ficha/' + fid + '/editar'}><Icon n="lapis" s={18} />Editar</Link>
            </>
          ) : null}
        </div>
      </div>
      {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: leitura guardada no aparelho. Salvar e editar dizem «precisa de conexão»; rolagens enfileiram.</p> : null}
      {dados?.cachedAt && camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Leitura guardada no aparelho · {horaDe(dados.cachedAt)}</p> : null}

      {estado !== 'conscious' ? (
        <section className="ms-cartao ficha-morte" aria-label="Estado do personagem">
          <div className="ficha-morte__topo">
            <Selo tipo={seloEstadoMorte(estado)}>{estadoMorteTexto(estado)}</Selo>
            <span className="ap-p"><b>PV 0/{hp.max.value}</b> · {estado === 'dead' ? 'Morta (3 falhas) — o mestre pode reverter à mão ou curar.' : estado === 'stable' ? 'Estável (3 sucessos) — para de testar até ser curada ou levada a dano.' : 'Caída — role o teste de morte quando a mesa pedir.'}</span>
          </div>
          <Contador3x3 sucessos={sheet.hp.deathSaves.successes} falhas={sheet.hp.deathSaves.failures} />
          <p className="ap-nota">Fora de combate não há cobrança automática: o botão é a ação explícita. No combate, o teste é cobrado no turno do caído.</p>
          {editavel ? (
            <div className="ms-proximo-passo__acoes">
              {estado === 'dying' ? (
                <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={rolarTesteMorte} disabled={ocupado}>
                  <Icon n="dado" s={18} />Rolar teste de morte (1d20)
                </button>
              ) : null}
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setValorPv(''); setErroPv(''); setDlgPv(true) }}>Abrir dano/cura</button>
            </div>
          ) : null}
          {camp.gm && estado !== 'conscious' ? (
            <div className="ficha-pv__manual" role="group" aria-label="Marcar estado de morte à mão">
              <p className="ms-campo__rotulo">Marcar à mão (mestre)</p>
              <div className="ficha-pv__botoes">
                <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('success')} disabled={ocupado}>✓ Sucesso</button>
                <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('failure')} disabled={ocupado}>✗ Falha</button>
                <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('stable')} disabled={ocupado}>Estável</button>
                <button type="button" className="ms-btn ms-btn--destrutivo" onClick={() => marcarMorte('dead')} disabled={ocupado}>Morta</button>
                {estado !== 'dying' ? <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('dying')} disabled={ocupado}>Voltar a Caída</button> : null}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="ficha-resumo">
        <div className="ap-kpis ficha-kpis">
          <button type="button" className="ap-kpi ap-kpi--pv ap-kpi--btn" onClick={() => { if (editavel) { setValorPv(''); setErroPv(''); setDlgPv(true) } }} aria-label={'PV ' + pvTexto(derived) + (editavel ? '; abrir dano e cura' : '')}>
            <small>PV</small><b>{hp.current + '/' + hp.max.value}</b>{hp.temp > 0 ? <em>+{hp.temp} temp.</em> : null}
          </button>
          <span className="ap-kpi"><small>CA</small><b>{derived.ac.value}</b>{derived.ac.origin === 'manual' ? <em>ajustada</em> : null}</span>
          <span className="ap-kpi"><small>Iniciativa</small><b>{sinal(derived.initiative.value)}</b></span>
        </div>
        <p className="ap-nota ficha-selos">
          <Selo tipo="ms-selo--neutro">Calculado</Selo> derivados pelo servidor
          {derived.ac.origin === 'manual' ? <> · <Selo tipo="ms-selo--neutro">Manual</Selo> CA ajustada à mão</> : null}
        </p>
      </div>
      <div className="ap-kpis ficha-kpis ficha-kpis--extra">
        <span className="ap-kpi"><small>Percepção passiva</small><b>{derived.passivePerception.value}</b></span>
        <span className="ap-kpi"><small>Deslocamento</small><b>{derived.speed.value}</b><em>pés</em></span>
        <span className="ap-kpi"><small>Proficiência</small><b>{sinal(derived.proficiencyBonus.value)}</b></span>
      </div>

      <section className="ficha-dado-sec" aria-label="Dado das rolagens da ficha">
        <div className="ms-tema ap-seg ficha-dado" role="group" aria-label={'Dado para ataques, perícias e salvaguardas' + (modo === 'normal' ? '' : ' (' + modo + ')')}>
          <button type="button" className="ms-tema__opcao" data-vd="normal" onClick={() => setVd({ v: false, d: false })} aria-pressed={!vd.v && !vd.d ? 'true' : 'false'}>Normal</button>
          <button type="button" className="ms-tema__opcao" data-vd="vantagem" onClick={() => setVd((x) => ({ ...x, v: !x.v }))} aria-pressed={vd.v ? 'true' : 'false'}>Vantagem</button>
          <button type="button" className="ms-tema__opcao" data-vd="desvantagem" onClick={() => setVd((x) => ({ ...x, d: !x.d }))} aria-pressed={vd.d ? 'true' : 'false'}>Desvantagem</button>
        </div>
        {canceladoVd ? (
          <p className="ap-nota" role="status" data-vd-status="cancelado">
            <Selo tipo="ms-selo--aviso">Cancelado</Selo> Vantagem + Desvantagem se cancelam: a rolagem sai normal (1d20). Toque em «Normal» para limpar as duas.
          </p>
        ) : null}
        <p className="ap-nota">
          Vale para ataques, perícias e salvaguardas (dano não tem V/D). Toque numa linha para rolar no feed da Mesa.{' '}
          <button type="button" className={'ms-chip' + (cd != null ? ' ms-chip--ligado' : '')} onClick={() => { setCdRasc(cd != null ? String(cd) : ''); setDlgCd(true) }}>CD {cd != null ? cd : '—'}</button>
          {dadoSugestao ? <> Pista da ficha: <b>{dadoSugestao}</b> sugere desvantagem — condições não mudam o dado sozinhas; quem escolhe é você.</> : null}
        </p>
      </section>

      <div className="ficha-grade">
        <div className="ficha-col">
          <section className="ficha-sec">
            <h2 className="ap-h3">Atributos</h2>
            <div className="ap-attrs">
              {ATTRS.map(([k, nome, abbr]) => (
                <span key={k} className="ap-attr" title={nome}>
                  <span className="ap-at">{abbr}</span><b>{sheet.abilities[k]}</b><em>({sinal(attrs[k]?.modifier?.value ?? 0)})</em>
                </span>
              ))}
            </div>
          </section>
          <section className="ficha-sec">
            <h2 className="ap-h3">Salvaguardas <small>toque para rolar</small></h2>
            <div className="ap-skills ms-lista ficha-skills">
              {ATTRS.map(([k, nome, abbr]) => (
                <LinhaRolagem key={k} attrAbbr={abbr} nome={nome} bonus={derived.saves[k]?.bonus?.value ?? 0} rotulo={'Salvaguarda de ' + nome} modo={modo} onRolar={rolar} rotuloExtra={derived.saves[k]?.proficient ? ' (proficiente)' : ''} />
              ))}
            </div>
          </section>
          <section className="ficha-sec">
            <h2 className="ap-h3">Perícias <small>18 · • = proficiência</small></h2>
            <div className="ap-skills ms-lista ficha-skills">
              {PERICIAS.map((p) => {
                const sk = derived.skills[p.id]
                const nivelProf = sheet.proficiencies.skills[p.id]
                const proficiente = nivelProf === 'proficient' || nivelProf === 'expertise'
                return (
                  <LinhaRolagem key={p.id} attrAbbr={ATTR_ABBR[p.attr]} nome={p.nome + (nivelProf === 'expertise' ? ' ••' : proficiente ? ' •' : '')} bonus={sk?.bonus?.value ?? 0} rotulo={p.nome} modo={modo} onRolar={rolar} rotuloExtra={nivelProf === 'expertise' ? ' (especialista)' : proficiente ? ' (proficiente)' : ''} />
                )
              })}
            </div>
          </section>
        </div>
        <div className="ficha-col">
          <section className="ficha-sec">
            <h2 className="ap-h3">Ataques <small>Acerto e Dano · crítico dobra os dados</small></h2>
            {ataques.length ? ataques.map((a) => {
              const exprAcerto = exprDeAtaque(a.attackExpression, modo)
              return (
                <div key={a.id} className="ap-atk ficha-atk">
                  <div className="ficha-atk__info">
                    <b>{a.name}</b>
                    <span className="ap-note">{a.mastery ? 'maestria ' + a.mastery : ''}</span>
                  </div>
                  <div className="ficha-atk__botoes">
                    <button type="button" className="ms-btn ms-btn--secundario" onClick={() => rolar(exprAcerto, 'Acerto · ' + a.name)} aria-label={'Rolar Acerto de ' + a.name + ' (' + exprAcerto + ')' + textoModoDado(modo)}>
                      <Icon n="dado" s={18} />Acerto <code>{exprAcerto}</code>
                    </button>
                    <button type="button" className="ms-btn ms-btn--secundario" onClick={() => rolar(a.damageExpression, 'Dano · ' + a.name)} aria-label={'Rolar Dano de ' + a.name + ' (' + a.damageExpression + ')'}>
                      <Icon n="dado" s={18} />Dano <code>{a.damageExpression}</code>
                    </button>
                  </div>
                </div>
              )
            }) : <p className="ap-nota">Sem ataques — adicione em <b>Editar</b>.</p>}
            {ataques.length ? <p className="ap-nota">Dano crítico: {ataques.map((a) => a.name + ' ' + a.criticalExpression).join(' · ')}</p> : null}
          </section>

          {conds.length ? (
            <section className="ficha-sec">
              <h2 className="ap-h3">Condições da ficha</h2>
              <div className="ficha-chips">{conds.map((c) => <span key={c} className="ficha-chip">{c}</span>)}</div>
              <p className="ap-nota">Estas são as condições <b>da ficha</b> (aparecem como “Da ficha” no Combate). As do tracker ficam na aba Combate.</p>
            </section>
          ) : null}

          {sheet.spellcasting.spells.length || sheet.spellcasting.ability !== 'none' ? (
            <section className="ficha-sec">
              <h2 className="ap-h3">Magias · {sheet.spellcasting.ability === 'none' ? '—' : ATTR_NOME[sheet.spellcasting.ability]}</h2>
              <p className="ap-p"><b>Truques:</b> {sheet.spellcasting.spells.filter((s) => s.level === 0).map((s) => <span key={s.id} className="ficha-chip ficha-chip--magia">{s.name}</span>).join(' ') || '—'}</p>
              <p className="ap-p"><b>Preparadas:</b> {sheet.spellcasting.spells.filter((s) => s.level > 0 && s.prepared).map((s) => <span key={s.id} className="ficha-chip ficha-chip--magia">{s.name}</span>).join(' ') || '—'}</p>
              {derived.spellcasting?.slots ? (
                <p className="ap-nota">
                  Espaços de nível 1: <b>{derived.spellcasting.slots[0]?.remaining ?? 0}/{derived.spellcasting.slots[0]?.max ?? 0}</b> · recupera no descanso longo.
                  {derived.spellcasting.prepared?.limit ? ' · preparadas ' + derived.spellcasting.prepared.count + ' de ' + derived.spellcasting.prepared.limit.value : ''}
                </p>
              ) : null}
            </section>
          ) : null}

          <section className="ficha-sec">
            <h2 className="ap-h3">Traços</h2>
            <ul className="ficha-lista-txt">
              {sheet.features.length ? sheet.features.map((f) => <li key={f.id}><b>{f.name}</b>{f.description ? ' — ' + f.description : ''}</li>) : <li>—</li>}
            </ul>
          </section>
          <section className="ficha-sec">
            <h2 className="ap-h3">Equipamento</h2>
            <p className="ap-p">{sheet.inventory.length ? sheet.inventory.map((i) => i.name + (i.quantity > 1 ? ' ×' + i.quantity : '')).join(' · ') : '—'}</p>
            {sheet.concentration?.active ? <p className="ap-p"><b>Concentração:</b> {sheet.concentration.spell}</p> : null}
            {sheet.notes ? <p className="ap-p"><b>Notas:</b> {sheet.notes}</p> : null}
          </section>
        </div>
      </div>
      <p className="ap-nota">Selos: <b>Calculado</b> = PV, CA, iniciativa, perícias e salvaguardas derivados pelo servidor a partir dos atributos e da proficiência; <b>Manual</b> = valor ajustado à mão em Editar (ex.: CA com escudo do mestre) — prevalece sobre o cálculo.</p>

      <Dialogo aberto={dlgPv} titulo={'Cuidar de ' + character.name} onFechar={() => setDlgPv(false)} folha>
        <div className="ficha-pv">
          <div className="ficha-pv__estado">
            <b>{character.name}</b> · PV <b className="mono">{hp.current + '/' + hp.max.value}</b>{hp.temp > 0 ? ' (+' + hp.temp + ' temp.)' : ''} {estado !== 'conscious' ? <Selo tipo={seloEstadoMorte(estado)}>{estadoMorteTexto(estado)}</Selo> : null}
          </div>
          {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: dano, cura e descanso precisam de conexão para salvar (não enfileiram).</p> : null}
          {estado !== 'conscious' ? (
            <div className="ms-cartao ficha-morte">
              <p className="ap-p"><b>{estadoMorteTexto(estado)}.</b> {estado === 'dying' ? (camp.combate ? 'No combate, o teste é cobrado no turno do caído.' : 'Fora de combate não há cobrança automática: role quando a mesa pedir.') : estado === 'stable' ? 'Para de testar. Cura > 0 ou dano voltam a Caída.' : 'Estado final até o mestre reverter ou alguém curar.'}</p>
              <Contador3x3 sucessos={sheet.hp.deathSaves.successes} falhas={sheet.hp.deathSaves.failures} />
              {editavel && estado === 'dying' ? (
                <div className="ms-proximo-passo__acoes">
                  <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={rolarTesteMorte} disabled={ocupado}><Icon n="dado" s={18} />Rolar teste de morte (1d20)</button>
                </div>
              ) : null}
              {camp.gm ? (
                <div className="ficha-pv__manual" role="group" aria-label="Marcar estado de morte à mão">
                  <p className="ms-campo__rotulo">Marcar à mão (mestre)</p>
                  <div className="ficha-pv__botoes">
                    <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('success')} disabled={ocupado}>✓ Sucesso</button>
                    <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('failure')} disabled={ocupado}>✗ Falha</button>
                    <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('stable')} disabled={ocupado}>Estável</button>
                    <button type="button" className="ms-btn ms-btn--destrutivo" onClick={() => marcarMorte('dead')} disabled={ocupado}>Morta</button>
                    {estado !== 'dying' ? <button type="button" className="ms-btn ms-btn--secundario" onClick={() => marcarMorte('dying')} disabled={ocupado}>Voltar a Caída</button> : null}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          <Campo rotulo="Quanto? (dano, cura ou PV temporário)" erro={erroPv}>
            <input className="ms-campo__entrada" id="pv-valor" name="valor" type="number" inputMode="numeric" min="0" max="999" step="1" value={valorPv} onChange={(e) => setValorPv(e.target.value)} autoFocus />
          </Campo>
          {confirmarCura ? (
            <div className="ms-alerta ms-alerta--aviso" role="alert" data-confirm={confirmarCura.op}>
              <Icon n="alerta" s={20} />
              <div className="ms-alerta__corpo">
                <p className="ms-alerta__titulo">{confirmarCura.op === 'descanso' ? 'Descanso longo traz de volta?' : 'Trazer de volta com cura?'}</p>
                <p className="ms-alerta__texto">
                  {confirmarCura.op === 'descanso'
                    ? 'O descanso longo dá PV cheios e devolve a consciência na hora — os testes de morte são zerados e o estado de morte se perde.'
                    : 'Curar ' + confirmarCura.n + ' PV zera os testes de morte e devolve a consciência na hora — o estado de morte se perde.'}
                </p>
                <div className="ms-alerta__acao">
                  <button type="button" className="ms-btn ms-btn--secundario" onClick={() => setConfirmarCura(null)}>Cancelar</button>
                  <button type="button" className="ms-btn ms-btn--primario" disabled={ocupado} onClick={() => {
                    const c = confirmarCura
                    setConfirmarCura(null)
                    if (!c) return
                    if (c.op === 'descanso') descontarDescanso()
                    else executarPv('heal', c.n)
                  }}>{confirmarCura.op === 'descanso' ? 'Descansar e trazer de volta' : 'Curar e trazer de volta'}</button>
                </div>
              </div>
            </div>
          ) : null}
          <div className="ficha-pv__botoes">
            <button type="button" className="ms-btn ms-btn--primario" onClick={() => aplicarPv('damage')} disabled={ocupado}>Aplicar dano</button>
            <button type="button" className="ms-btn ms-btn--secundario" onClick={() => aplicarPv('heal')} disabled={ocupado}>Curar</button>
            <button type="button" className="ms-btn ms-btn--secundario" onClick={() => aplicarPv('temp')} disabled={ocupado}>PV temporários</button>
          </div>
          <div className="ficha-pv__descanso">
            <p className="ms-campo__rotulo">Descanso</p>
            <div className="ficha-pv__botoes">
              <button type="button" className="ms-btn ms-btn--secundario" onClick={descansoLongo} disabled={ocupado}>Descanso longo <small>PV cheios</small></button>
            </div>
          </div>
          <p className="ap-nota">Dano e cura mudam o PV da ficha vinculada; o Combate lê o mesmo valor. A concentração é anotada em Editar. No excedente ≥ PV máximo a ficha morre direto (regra 5e 2024 no servidor).</p>
        </div>
      </Dialogo>

      <Dialogo aberto={dlgCd} titulo="Classe de Dificuldade (CD)" onFechar={() => setDlgCd(false)} folha>
        <div className="form-col">
          <Campo rotulo="CD das rolagens da ficha (0–100)" dica="Sem CD não há veredito: o cartão mostra só o total.">
            <input className="ms-campo__entrada" name="cd-ficha" type="number" inputMode="numeric" min="0" max="100" value={cdRasc} onChange={(e) => setCdRasc(e.target.value)} autoFocus />
          </Campo>
          <div className="ms-dialogo__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setCd(null); setDlgCd(false) }}>Sem CD</button>
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => {
              const v = cdRasc === '' ? null : Math.round(Number(cdRasc))
              setCd(v == null || Number.isNaN(v) ? null : Math.max(0, Math.min(100, v))); setDlgCd(false)
            }}>Usar</button>
          </div>
        </div>
      </Dialogo>
    </CampaignShell>
  )
}

function horaDe(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const dois = (n) => String(n).padStart(2, '0')
  return dois(d.getHours()) + ':' + dois(d.getMinutes())
}

export function FichaRota({ fid, sub }) {
  if (sub === 'novo') return null
  return <FichaFolha fid={fid} />
}