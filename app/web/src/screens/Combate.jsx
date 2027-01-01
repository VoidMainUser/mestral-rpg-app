import { useEffect, useMemo, useState } from 'react'
import { CampaignShell, Apontamento, VoltarLink } from '../components/Shells.jsx'
import { PushBanner } from '../components/PushBanner.jsx'
import { BlocoErro, Caixa, Campo, Contador3x3, Dialogo, EsqueletoLinhas, Icon, Selo, Vazio, useToast } from '../components/ui.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { navegar } from '../router.js'
import { CONDICOES, estadoMorteTexto, seloEstadoMorte, sinal, pvTexto, exprD20 } from '../ficha/dados.js'
import { buscarFichaResumo } from '../ficha/api.js'
import { get, post, patch, del, mensagemErro, novoRequestId } from '../api.js'
import { Link } from '../components/ui.jsx'

/* J3-05: o snapshot do combate só tem o total; a auditoria (d20 + modificador) está no
   evento `combat`/`combatant_updated` do feed (público), que o cliente já carrega. */
function auditoriaIniciativa(eventos, cbt) {
  const evs = eventos || []
  for (let i = evs.length - 1; i >= 0; i--) {
    const ev = evs[i]
    const p = ev?.payload
    if (ev?.type !== 'combat' || p?.action !== 'combatant_updated' || p?.combatantId !== cbt.id) continue
    if (p.die == null || p.modifier == null || p.initiative !== cbt.initiative) continue
    return '(d20 ' + p.die + ' ' + sinal(p.modifier) + ')'
  }
  return ''
}

export function Combate() {
  const camp = useCampanha()
  const toast = useToast()
  const [dlg, setDlg] = useState(null) // acoes | combatente | encerrar | pv
  const [cidSel, setCidSel] = useState(null)
  const [pvFid, setPvFid] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [erroAcao, setErroAcao] = useState('')

  const cb = camp.combate
  const combatentes = cb?.combatants || []
  const total = combatentes.length
  const idxAtual = cb ? Math.max(0, Math.min(cb.currentTurn ?? 0, Math.max(0, total - 1))) : 0
  const atual = combatentes[idxAtual] || null
  const prox = total ? combatentes[(idxAtual + 1) % total] : null
  const linkedAtual = atual?.linked || null
  const atualMorrendo = !!(linkedAtual && linkedAtual.hp.current <= 0 && linkedAtual.deathState === 'dying')
  const atualMinha = !!(linkedAtual && linkedAtual.ownerUserId === camp.uid)

  async function executar(fn, sucesso) {
    if (!camp.onlineParaEscrita) { toast('Esta ação do combate precisa de conexão.', { tipo: 'erro' }); return null }
    setOcupado(true); setErroAcao('')
    try {
      const r = await fn()
      if (r?.event) camp.anexarEvento(r.event)
      await camp.recarregarCombate()
      if (r?.events) for (const e of r.events) camp.anexarEvento(e)
      camp.recarregarPersonagens()
      if (sucesso) toast(sucesso, { tipo: 'sucesso' })
      return r
    } catch (err) {
      if (err.code === 'combat_not_found') { toast('Nenhum combate ativo.', { tipo: 'aviso' }); camp.recarregarCombate() }
      else if (err.code === 'no_combatants') toast('O combate não tem combatentes.', { tipo: 'aviso' })
      else if (err.code === 'combat_active') toast('Já existe um combate ativo.', { tipo: 'aviso' })
      else toast(mensagemErro(err), { tipo: 'erro' })
      setErroAcao(mensagemErro(err))
      return null
    } finally { setOcupado(false) }
  }

  const avancar = (direction) => executar(() => post('/api/campaigns/' + camp.cid + '/combat/advance', { direction }))
  const pularCaido = () => executar(() => post('/api/campaigns/' + camp.cid + '/combat/skip-turn', { requestId: novoRequestId('skip') }), 'Turno do caído pulado.')
  const rolarTestePor = (fid, combatantId) => executar(() => post('/api/campaigns/' + camp.cid + '/characters/' + fid + '/death-save', { requestId: novoRequestId(), combatantId }), 'Teste de morte rolado.')

  function fechar() { setDlg(null); setCidSel(null); setPvFid(null); setErroAcao('') }

  if (camp.carregando && !camp.campanha) {
    return <CampaignShell aba="combate"><p className="ap-kicker">Combate</p><h1 className="ap-h1">Combate</h1><EsqueletoLinhas n={6} rotulo="Carregando o combate" /></CampaignShell>
  }

  if (!cb) {
    return (
      <CampaignShell aba="combate">
        <p className="ap-kicker">Combate</p>
        <h1 className="ap-h1" tabIndex={-1}>Combate</h1>
        <Apontamento aba="combate" />
        <div className="ms-cartao">
          {camp.gm ? (
            <Vazio icone="combate" titulo="Nenhum combate ativo" texto="Quando o combate começar, a ordem de iniciativa, as condições e de quem é a vez ficam aqui — iguais para todos.">
              <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/combate/iniciar'}>Iniciar combate</Link>
            </Vazio>
          ) : (
            <Vazio icone="combate" titulo="Nenhum combate ativo" texto="Quando o mestre iniciar, a ordem da iniciativa e de quem é a vez aparecem aqui." />
          )}
        </div>
        {camp.gm ? <p className="ap-nota">Iniciar combate é segundo nível: título (opcional) e todas as fichas já marcadas — o servidor rola as iniciativas.</p> : null}
      </CampaignShell>
    )
  }

  const estadoTxt = 'Rodada ' + cb.round + ' · Turno ' + (idxAtual + 1) + '/' + total + ' · ' + (idxAtual === total - 1 ? 'último turno (depois nova rodada)' : 'Próximo: ' + (prox?.name || '—'))
  const primeira = cb.round === 1 && idxAtual === 0

  let barra = null
  if (camp.gm) {
    if (atualMorrendo && linkedAtual) {
      barra = (
        <>
          <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => rolarTestePor(linkedAtual.characterId, atual.id)} disabled={ocupado}>
            <Icon n="dado" s={18} />Rolar por {linkedAtual.characterName} (1d20)
          </button>
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={pularCaido} disabled={ocupado}>Pular turno do caído</button>
        </>
      )
    } else {
      barra = (
        <>
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => avancar('previous')} disabled={primeira || ocupado}><Icon n="seta-esquerda" s={18} />Anterior</button>
          <button type="button" className="ms-btn ms-btn--primario ms-btn--48 cb-proximo" onClick={() => avancar('next')} disabled={ocupado}>Próximo turno<Icon n="seta-direita" s={18} /></button>
        </>
      )
    }
  } else if (atualMorrendo && atualMinha && linkedAtual) {
    barra = (
      <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => rolarTestePor(linkedAtual.characterId, atual.id)} disabled={ocupado}>
        <Icon n="dado" s={18} />Rolar teste de morte (1d20)
      </button>
    )
  } else if (atualMinha) {
    barra = (
      <><span className="cb-barra__sua"><b>Sua vez.</b> Descreva a ação na Mesa.</span><Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/mesa'}>Abrir a Mesa</Link></>
    )
  }

  const rodape = barra ? <div className="cb-barra app-barra"><div className="cb-barra__in">{barra}</div></div> : null

  /* NP-02 PM-2 (FIX-PU1/REV24-13): jogador elegível = combate ativo E personagem do
     jogador vinculado a um combatente (combatants[].characterId → ownerUserId === uid). */
  const elegivelVez = !camp.gm && !!cb && combatentes.some((c) => c.characterId && camp.personagens.some((p) => p.id === c.characterId && p.ownerUserId === camp.uid))

  return (
    <CampaignShell aba="combate" rodape={rodape}>
      <Apontamento aba="combate" />
      <div className="cab-tela">
        <div>
          <p className="ap-kicker">Combate ativo</p>
          <h1 className="ap-h1" tabIndex={-1}>{cb.title}</h1>
          <p className="ap-meta cb-estado" aria-live="polite">{estadoTxt}</p>
        </div>
        {camp.gm ? (
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--icone" onClick={() => setDlg('acoes')} aria-haspopup="dialog" aria-label="Ações do combate">
            <Icon n="pontos" s={20} />
          </button>
        ) : null}
      </div>
      <PushBanner momento="PM-2" ativo={elegivelVez} />
      {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: última leitura guardada no aparelho. {camp.gm ? 'Os botões do mestre precisam de conexão.' : 'Você continua lendo ordem e turno.'}</p> : null}
      {atualMorrendo && linkedAtual ? (
        <div className="ms-banner cb-banner-dying" role="status" aria-live="polite">
          <Icon n="alerta" s={18} />
          <div className="ms-banner__corpo">
            <b>{atualMinha && !camp.gm ? 'Sua vez — Teste de morte' : 'Turno de ' + atual.name + ' — Teste de morte'}</b>
            <span>role 1d20 · CD 10 · {linkedAtual.deathSaves?.successes ?? 0} de 3 sucessos · {linkedAtual.deathSaves?.failures ?? 0} de 3 falhas</span>
          </div>
        </div>
      ) : null}

      <ul className="ms-lista cb-lista" aria-label="Ordem de iniciativa">
        {combatentes.map((cbt, i) => {
          const f = cbt.linked
          const minha = !!(f && f.ownerUserId === camp.uid)
          const ehAtual = i === idxAtual
          const selos = []
          if (ehAtual) selos.push(<Selo key="atual" tipo="ms-selo--atencao">{minha && !camp.gm ? 'Sua vez' : 'Turno atual'}</Selo>)
          if (f && f.deathState && f.deathState !== 'conscious') selos.push(<Selo key="estado" tipo={seloEstadoMorte(f.deathState)}>{estadoMorteTexto(f.deathState)}</Selo>)
          const condTracker = (cbt.conditions || []).length ? (
            <span className="cb-conds">
              {cbt.conditions.map((cd) => {
                const txt = (cd.label || cd.conditionId) + (cd.conditionId === 'exhaustion' && cd.level ? ' ' + cd.level : '') + (cd.duration ? ' · ' + cd.duration + ' rodada' + (cd.duration === '1' ? '' : 's') : '')
                return (
                  <span key={cd.conditionId} className="ficha-chip ficha-chip--tracker">
                    {txt}
                    {camp.gm ? (
                      <button type="button" aria-label={'Remover condição ' + (cd.label || cd.conditionId) + ' de ' + cbt.name} onClick={() => executar(() => del('/api/campaigns/' + camp.cid + '/combat/combatants/' + cbt.id + '/conditions/' + cd.conditionId))}>
                        <Icon n="x" s={16} />
                      </button>
                    ) : null}
                  </span>
                )
              })}
            </span>
          ) : null
          const condFicha = f?.conditions?.length ? (
            <span className="cb-conds cb-conds--ficha"><span className="ap-note">Da ficha:</span> {f.conditions.map((cn) => <span key={cn.id} className="ficha-chip ficha-chip--magia">{cn.label}</span>)}</span>
          ) : null
          const caido = !!(f && f.hp.current <= 0)
          const auditoria = auditoriaIniciativa(camp.eventos, cbt)
          const nome = camp.gm ? (
            <button type="button" className="cb-nome" onClick={() => { setCidSel(cbt.id); setDlg('combatente') }} aria-label={'Abrir combatente ' + cbt.name}>{cbt.name}</button>
          ) : <span className="cb-nome cb-nome--txt">{cbt.name}</span>
          return (
            <li key={cbt.id} className={'ms-lista__linha cb-linha' + (ehAtual ? ' is-atual' : '') + (caido ? ' is-caido' : '')}>
              <span className="ap-cb__pos">{i + 1}</span>
              <span className="ms-lista__principal cb-principal">
                <span className="cb-linha1">
                  {nome}
                  {f ? <span className="ap-note"> · de {f.ownerUserId === camp.uid ? 'Você' : (camp.membros.find((m) => m.userId === f.ownerUserId)?.name || 'Alguém')}</span> : null}
                  {selos}
                </span>
                <span className="cb-sub">Iniciativa <b>{cbt.initiative}</b>{auditoria ? ' ' + auditoria : ''}{f ? ' · CA ' + f.ac : ''}</span>
                {condTracker || condFicha ? <span className="cb-conds-linha">{condTracker}{condFicha}</span> : null}
                {f && f.hp.current <= 0 ? (
                  <span className="cb-sub cb-sub--morte">
                    <Contador3x3 sucessos={f.deathSaves?.successes ?? 0} falhas={f.deathSaves?.failures ?? 0} />{' '}
                    <span className="ap-note">testes de morte: {f.deathSaves?.successes ?? 0} de 3 sucessos · {f.deathSaves?.failures ?? 0} de 3 falhas</span>
                  </span>
                ) : null}
              </span>
              <span className="ms-lista__fim">
                {f ? (camp.gm ? (
                  <button type="button" className="ms-btn ms-btn--secundario cb-pv-btn" onClick={() => { setPvFid(f.characterId); setDlg('pv') }} aria-label={'PV de ' + f.characterName + ': ' + pvTexto({ hp: f.hp }) + '; abrir dano e cura'}>
                    PV <b>{f.hp.current + '/' + f.hp.max}</b>
                  </button>
                ) : <span className="cb-pv-txt">PV <b>{f.hp.current + '/' + f.hp.max}</b></span>) : <span className="ap-note">sem ficha vinculada</span>}
                {camp.gm ? <Icon n="seta-direita" s={20} /> : null}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="ap-nota">O PV de cada combatente vinculado vem da ficha (dano e cura na folha <b>Cuidar · PV</b> — toque no PV). Condições do tracker são deste combate; as da ficha aparecem separadas como “Da ficha”.{camp.gm ? ' Toque no nome para editar, vincular ou marcar morte.' : ' O mestre avança o turno; todos veem igual.'}</p>

      <Dialogo aberto={dlg === 'acoes'} titulo="Ações do combate" onFechar={fechar} folha>
        <AcoesCombate camp={camp} cb={cb} atualMorrendo={atualMorrendo} onFechar={fechar} onAbrir={(d) => setDlg(d)} executar={executar} avancar={avancar} pularCaido={pularCaido} ocupado={ocupado} />
      </Dialogo>

      <Dialogo aberto={dlg === 'encerrar'} titulo={'Encerrar o combate “' + cb.title + '”?'} onFechar={fechar} folha>
        <p className="ms-dialogo__texto">O combate <b>{cb.title}</b> termina para todos. Encerrar é do mestre.</p>
        <p className="ms-dialogo__consequencia">O histórico deste combate não fica guardado à parte — o que fica é o registro no feed.</p>
        <div className="ms-dialogo__acoes">
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={fechar}>Cancelar</button>
          <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" disabled={ocupado} onClick={async () => { const r = await executar(() => post('/api/campaigns/' + camp.cid + '/combat/end', { requestId: novoRequestId() }), 'Combate encerrado.'); if (r) fechar() }}>Encerrar combate</button>
        </div>
      </Dialogo>

      <Dialogo aberto={dlg === 'combatente'} titulo="Combatente" onFechar={fechar} folha>
        {cidSel ? <FichaCombatente camp={camp} cid={cidSel} executar={executar} ocupado={ocupado} onAbrirPv={(fid) => { setPvFid(fid); setDlg('pv') }} onFechar={fechar} /> : null}
      </Dialogo>

      <Dialogo aberto={dlg === 'pv'} titulo="Cuidar · PV" onFechar={fechar} folha>
        {pvFid ? <PvCombate camp={camp} fid={pvFid} onFechar={fechar} /> : null}
      </Dialogo>
    </CampaignShell>
  )
}

function AcoesCombate({ camp, cb, atualMorrendo, onFechar, onAbrir, executar, avancar, pularCaido, ocupado }) {
  const [mostraAvulso, setMostraAvulso] = useState(false)
  const [nome, setNome] = useState('')
  const [inic, setInic] = useState('10')
  return (
    <div className="acoes-col">
      <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" onClick={() => setMostraAvulso((v) => !v)}><Icon n="mais" s={18} />Adicionar combatente avulso</button>
      {mostraAvulso ? (
        <div className="cb-avulso" id="cb-avulso">
          <Campo rotulo="Nome do combatente"><input className="ms-campo__entrada" id="cb-avulso-nome" maxLength={80} placeholder="Ex.: Goblin C" value={nome} onChange={(e) => setNome(e.target.value)} /></Campo>
          <Campo rotulo="Iniciativa (−99 a 999)"><input className="ms-campo__entrada" id="cb-avulso-inic" type="number" min="-99" max="999" value={inic} onChange={(e) => setInic(e.target.value)} inputMode="numeric" /></Campo>
          <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado || !nome.trim()} onClick={async () => {
            const r = await executar(() => post('/api/campaigns/' + camp.cid + '/combat/combatants', { name: nome.trim(), initiative: Math.max(-99, Math.min(999, Math.round(Number(inic) || 0))), requestId: novoRequestId() }), 'Combatente adicionado.')
            if (r) { setNome(''); setMostraAvulso(false) }
          }}>Adicionar à ordem</button>
          <p className="ap-nota">Combatente avulso não tem PV nem barra: no modelo não existe PV de avulso. Para ter PV, vincule uma ficha.</p>
        </div>
      ) : null}
      <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" disabled={ocupado} onClick={async () => { const r = await executar(() => post('/api/campaigns/' + camp.cid + '/combat/roll-initiatives', { requestId: novoRequestId() }), 'Iniciativas dos vinculados roladas.'); if (r) onFechar() }}>
        <Icon n="dado" s={18} />Rolar iniciativas dos vinculados
      </button>
      {atualMorrendo ? <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" disabled={ocupado} onClick={async () => { await pularCaido(); onFechar() }}>Pular turno do caído</button> : null}
      <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" disabled={ocupado || (cb.round === 1 && (cb.currentTurn ?? 0) === 0)} onClick={async () => { await avancar('previous'); onFechar() }}><Icon n="seta-esquerda" s={18} />Turno anterior</button>
      <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" disabled={ocupado} onClick={async () => { await avancar('next'); onFechar() }}>Próximo turno <Icon n="seta-direita" s={18} /></button>
      <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48 ms-btn--bloco" onClick={() => onAbrir('encerrar')}>Encerrar combate</button>
      <p className="ap-nota">«Encerrar» pede confirmação: o histórico do combate não fica guardado à parte — o que fica é o registro no feed.</p>
    </div>
  )
}

function FichaCombatente({ camp, cid, executar, ocupado, onAbrirPv, onFechar }) {
  const toast = useToast()
  const cbt = (camp.combate?.combatants || []).find((x) => x.id === cid)
  const [nome, setNome] = useState(cbt?.name || '')
  const [inic, setInic] = useState(String(cbt?.initiative ?? 10))
  const [fichaId, setFichaId] = useState(cbt?.characterId || '')
  const [cond, setCond] = useState('poisoned')
  const [dur, setDur] = useState('2')
  const [niv, setNiv] = useState('1')
  useEffect(() => { if (cbt) { setNome(cbt.name); setInic(String(cbt.initiative)); setFichaId(cbt.characterId || '') } }, [cbt?.id, cbt?.updatedAt])
  if (!cbt) return <p className="ap-nota">Combatente não encontrado.</p>
  const f = cbt.linked
  const idx = (camp.combate.combatants || []).findIndex((x) => x.id === cid)
  return (
    <div className="cb-combatente">
      <div className="form-grade2">
        <Campo rotulo="Nome"><input className="ms-campo__entrada" id="cb-nome" maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} /></Campo>
        <Campo rotulo="Iniciativa (−99 a 999)"><input className="ms-campo__entrada" id="cb-inic" type="number" min="-99" max="999" value={inic} onChange={(e) => setInic(e.target.value)} inputMode="numeric" /></Campo>
      </div>
      <Campo rotulo="Vincular a uma ficha">
        <select className="ms-selecao" id="cb-ficha" value={fichaId} onChange={(e) => setFichaId(e.target.value)}>
          <option value="">Sem ficha vinculada (sem PV)</option>
          {camp.personagens.map((x) => <option key={x.id} value={x.id}>{x.name} · de {x.ownerUserId === camp.uid ? 'Você' : x.ownerName}</option>)}
        </select>
      </Campo>
      <p className="ap-nota">PV e CA vêm da ficha vinculada. A iniciativa é sua — o vínculo só traz PV, CA, condições da ficha e estado de morte.</p>
      <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado || !nome.trim()} onClick={() => executar(() => patch('/api/campaigns/' + camp.cid + '/combat/combatants/' + cbt.id, { name: nome.trim(), initiative: Math.max(-99, Math.min(999, Math.round(Number(inic) || 0))), characterId: fichaId || null, requestId: novoRequestId() }), 'Combatente salvo.')}>Salvar combatente</button>
      <hr className="cb-hr" />
      <h3 className="ap-h3">Condições do tracker</h3>
      {(cbt.conditions || []).length ? (
        <div className="ficha-chips">
          {cbt.conditions.map((cd) => (
            <span key={cd.conditionId} className="ficha-chip ficha-chip--tracker">
              {(cd.label || cd.conditionId) + (cd.conditionId === 'exhaustion' && cd.level ? ' ' + cd.level : '') + (cd.duration ? ' · ' + cd.duration + ' rod.' : '')}
              <button type="button" aria-label={'Remover condição ' + (cd.label || cd.conditionId)} disabled={ocupado} onClick={() => executar(() => del('/api/campaigns/' + camp.cid + '/combat/combatants/' + cbt.id + '/conditions/' + cd.conditionId))}><Icon n="x" s={16} /></button>
            </span>
          ))}
        </div>
      ) : <p className="ap-nota">Nenhuma condição do tracker em {cbt.name}.</p>}
      <div className="form-grade3 cb-cond-add">
        <Campo rotulo="Condição">
          <select className="ms-selecao" id="cb-cond" value={cond} onChange={(e) => setCond(e.target.value)}>
            {CONDICOES.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
          </select>
        </Campo>
        <Campo rotulo="Duração (rodadas)"><input className="ms-campo__entrada" id="cb-rod" type="number" min="1" max="40" value={dur} onChange={(e) => setDur(e.target.value)} inputMode="numeric" /></Campo>
        <Campo rotulo="Nível" opc="(Exaustão)"><input className="ms-campo__entrada" id="cb-niv" type="number" min="1" max="6" value={niv} onChange={(e) => setNiv(e.target.value)} inputMode="numeric" /></Campo>
      </div>
      <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" disabled={ocupado} onClick={() => {
        const body = { conditionId: cond, duration: String(Math.max(1, Math.min(40, Math.round(Number(dur) || 1)))), requestId: novoRequestId() }
        if (cond === 'exhaustion') body.level = Math.max(1, Math.min(6, Math.round(Number(niv) || 1)))
        executar(() => post('/api/campaigns/' + camp.cid + '/combat/combatants/' + cbt.id + '/conditions', body), 'Condição aplicada.')
      }}><Icon n="mais" s={18} />Adicionar condição</button>

      {f ? (
        <>
          <hr className="cb-hr" />
          <h3 className="ap-h3">Ficha vinculada · {f.characterName}</h3>
          <p className="ap-p">PV <b>{f.hp.current + '/' + f.hp.max}{f.hp.temp ? ' (+' + f.hp.temp + ' temp.)' : ''}</b> · CA <b>{f.ac}</b> {f.deathState && f.deathState !== 'conscious' ? <Selo tipo={seloEstadoMorte(f.deathState)}>{estadoMorteTexto(f.deathState)}</Selo> : null}</p>
          {f.conditions?.length ? <p className="ap-note">Da ficha: {f.conditions.map((x) => x.label).join(', ')} (mudam na Ficha, não aqui).</p> : null}
          {f.hp.current <= 0 && f.deathState !== 'conscious' ? (
            <div className="cb-morte-box">
              <Contador3x3 sucessos={f.deathSaves?.successes ?? 0} falhas={f.deathSaves?.failures ?? 0} />
              <p className="ap-nota">{f.deathState === 'dead' ? 'Morta (3 falhas). O mestre pode reverter à mão ou curar.' : f.deathState === 'stable' ? 'Estável (3 sucessos). Para de testar.' : 'Caída — no turno dela o banner vira «Teste de morte».'}</p>
              <div className="ficha-pv__botoes">
                {[['success', '✓ Sucesso'], ['failure', '✗ Falha'], ['stable', 'Estável'], ['dead', 'Morta'], ['dying', 'Voltar a Caída']].map(([mark, rot]) => (
                  <button key={mark} type="button" className={'ms-btn ' + (mark === 'dead' ? 'ms-btn--destrutivo' : 'ms-btn--secundario')} disabled={ocupado} onClick={() => executar(() => post('/api/campaigns/' + camp.cid + '/characters/' + f.characterId + '/death-state', { mark, requestId: novoRequestId() }))}>{rot}</button>
                ))}
              </div>
            </div>
          ) : null}
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" onClick={() => onAbrirPv(f.characterId)}><Icon n="coracao" s={18} />Abrir dano e cura (PV)</button>
        </>
      ) : null}
      <hr className="cb-hr" />
      <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48 ms-btn--bloco" disabled={ocupado} onClick={async () => { const r = await executar(() => del('/api/campaigns/' + camp.cid + '/combat/combatants/' + cbt.id)); if (r !== null) { onFechar() } }}>Remover do combate</button>
    </div>
  )
}

function PvCombate({ camp, fid, onFechar }) {
  const toast = useToast()
  const [ficha, setFicha] = useState(null)
  const [valor, setValor] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [confirmar, setConfirmar] = useState(null)
  useEffect(() => {
    let vivo = true
    get('/api/characters/' + fid + '/sheet').then((d) => { if (vivo) setFicha(d) }).catch((err) => { if (vivo) setErro(mensagemErro(err)) })
    return () => { vivo = false }
  }, [fid])
  if (!ficha) return <p className="ap-nota">{erro || 'Carregando…'}</p>
  const hp = ficha.derived.hp
  const estado = hp.deathState
  async function executar(op, n) {
    setOcupado(true); setErro('')
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/characters/' + fid + '/hp', { op, amount: n, requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      await camp.recarregarCombate(); camp.recarregarPersonagens()
      toast('PV: ' + r.event?.payload?.before + ' → ' + r.event?.payload?.after, { tipo: 'sucesso' })
      onFechar()
    } catch (err) { setErro(mensagemErro(err)) } finally { setOcupado(false) }
  }
  function aplicar(op) {
    const n = Math.round(Number(valor))
    if (!Number.isFinite(n) || n < 0 || n > 999 || ((op !== 'temp' && n === 0) || (op === 'temp' && n < 0))) { setErro('Informe um número válido.'); return }
    if (!camp.onlineParaEscrita) { setErro('Dano, cura e PV temporários precisam de conexão.'); return }
    /* J3-04: curar uma ficha Morta/Estável/Caída traz de volta — confirmação explícita */
    if (op === 'heal' && estado !== 'conscious') { setConfirmar(n); return }
    executar(op, n)
  }
  return (
    <div className="ficha-pv">
      <div className="ficha-pv__estado"><b>{ficha.character.name}</b> · PV <b className="mono">{hp.current + '/' + hp.max.value}</b>{hp.temp > 0 ? ' (+' + hp.temp + ' temp.)' : ''} {estado !== 'conscious' ? <Selo tipo={seloEstadoMorte(estado)}>{estadoMorteTexto(estado)}</Selo> : null}</div>
      {estado !== 'conscious' ? <div className="ms-cartao ficha-morte"><Contador3x3 sucessos={ficha.sheet.hp.deathSaves.successes} falhas={ficha.sheet.hp.deathSaves.failures} /><p className="ap-nota">{estadoMorteTexto(estado)} · use «Rolar por …» na barra do combate no turno do caído.</p></div> : null}
      <Campo rotulo="Quanto? (dano, cura ou PV temporário)" erro={erro}>
        <input className="ms-campo__entrada" type="number" inputMode="numeric" min="0" max="999" value={valor} onChange={(e) => setValor(e.target.value)} autoFocus />
      </Campo>
      {confirmar != null ? (
        <div className="ms-alerta ms-alerta--aviso" role="alert" data-confirm="heal">
          <Icon n="alerta" s={20} />
          <div className="ms-alerta__corpo">
            <p className="ms-alerta__titulo">Trazer de volta com cura?</p>
            <p className="ms-alerta__texto"><b>{ficha.character.name}</b> está <b>{estadoMorteTexto(estado)}</b> (PV 0). Curar {confirmar} PV zera os testes de morte e devolve a consciência na hora.</p>
            <div className="ms-alerta__acao">
              <button type="button" className="ms-btn ms-btn--secundario" onClick={() => setConfirmar(null)}>Cancelar</button>
              <button type="button" className="ms-btn ms-btn--primario" disabled={ocupado} onClick={() => { const n = confirmar; setConfirmar(null); executar('heal', n) }}>Curar e trazer de volta</button>
            </div>
          </div>
        </div>
      ) : null}
      <div className="ficha-pv__botoes">
        <button type="button" className="ms-btn ms-btn--primario" onClick={() => aplicar('damage')} disabled={ocupado}>Aplicar dano</button>
        <button type="button" className="ms-btn ms-btn--secundario" onClick={() => aplicar('heal')} disabled={ocupado}>Curar</button>
        <button type="button" className="ms-btn ms-btn--secundario" onClick={() => aplicar('temp')} disabled={ocupado}>PV temporários</button>
      </div>
      <p className="ap-nota">O servidor aplica as regras 5e 2024: excedente ≥ PV máximo → morte; dano em caída = falha; cura &gt; 0 zera contadores.</p>
    </div>
  )
}

export function CombateIniciar() {
  const camp = useCampanha()
  const toast = useToast()
  const [titulo, setTitulo] = useState('Combate de hoje')
  const [selecionados, setSelecionados] = useState({})
  const [resumos, setResumos] = useState({})
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  useEffect(() => {
    setSelecionados(Object.fromEntries(camp.personagens.map((p) => [p.id, true])))
    let vivo = true
    for (const p of camp.personagens) buscarFichaResumo(p.id, camp.uid).then((r) => { if (vivo && r) setResumos((m) => ({ ...m, [p.id]: r })) })
    return () => { vivo = false }
  }, [camp.personagens, camp.uid])

  if (camp.combate) {
    return (
      <CampaignShell aba="combate">
        <VoltarLink to={'/c/' + camp.cid + '/combate'}>Combate</VoltarLink>
        <p className="ap-kicker">Combate ativo</p>
        <h1 className="ap-h1" tabIndex={-1}>Já existe um combate ativo</h1>
        <div className="ms-alerta ms-alerta--info" role="status"><Icon n="info" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Combate em andamento: {camp.combate.title}</p><p className="ms-alerta__texto">Só existe um combate ativo por campanha. Encerre o atual para começar outro.</p></div></div>
        <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to={'/c/' + camp.cid + '/combate'}>Abrir o combate</Link>
      </CampaignShell>
    )
  }
  if (!camp.personagens.length) {
    return (
      <CampaignShell aba="combate">
        <VoltarLink to={'/c/' + camp.cid + '/combate'}>Combate</VoltarLink>
        <p className="ap-kicker">Iniciar combate</p>
        <h1 className="ap-h1" tabIndex={-1}>Iniciar combate</h1>
        <div className="ms-cartao">
          <Vazio icone="ficha" titulo="A mesa ainda não tem fichas" texto="Crie a primeira ficha e volte para iniciar o combate — as iniciativas são roladas das fichas.">
            <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/ficha/novo'}>Criar personagem</Link>
          </Vazio>
        </div>
      </CampaignShell>
    )
  }
  const marcados = Object.entries(selecionados).filter(([, v]) => v).map(([k]) => k)

  async function iniciar(ev) {
    ev.preventDefault()
    setErro('')
    if (!marcados.length) { setErro('Marque ao menos uma ficha.'); return }
    if (!camp.onlineParaEscrita) { setErro('Iniciar combate precisa de conexão — as iniciativas são roladas no servidor; nada é enfileirado.'); return }
    setOcupado(true)
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/combat/from-sheets', { title: (titulo.trim() || 'Combate de hoje').slice(0, 80), characterIds: marcados, requestId: novoRequestId() })
      for (const e of r.events || []) camp.anexarEvento(e)
      if (r.event) camp.anexarEvento(r.event)
      await camp.recarregarCombate()
      toast('Combate iniciado: ' + r.combat.title, { tipo: 'sucesso' })
      navegar('/c/' + camp.cid + '/combate')
    } catch (err) {
      if (err.code === 'combat_active') { await camp.recarregarCombate(); setErro('Já existe um combate ativo — abrindo o ativo.') }
      else setErro(mensagemErro(err))
    } finally { setOcupado(false) }
  }

  return (
    <CampaignShell aba="combate">
      <VoltarLink to={'/c/' + camp.cid + '/combate'}>Combate</VoltarLink>
      <p className="ap-kicker">Segundo nível · das fichas</p>
      <h1 className="ap-h1" tabIndex={-1}>Iniciar combate</h1>
      <p className="ap-meta">Todas as fichas já vêm marcadas. O servidor rola as iniciativas (d20 + modificador de DES) e monta a ordem — desmarque quem não entra no combate.</p>
      {!camp.onlineParaEscrita ? <div className="ms-alerta ms-alerta--aviso" role="status"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Iniciar combate precisa de conexão</p><p className="ms-alerta__texto">As iniciativas são roladas no servidor; nada é enfileirado.</p></div></div> : null}
      {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível iniciar</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
      <form className="form-col" onSubmit={iniciar} noValidate>
        <Campo rotulo="Título do combate" opc="(opcional)">
          <input className="ms-campo__entrada" name="titulo" maxLength={80} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Combate de hoje" />
        </Campo>
        <div className="ms-campo">
          <span className="ms-campo__rotulo">Quem entra? <span className="ms-campo__opc">· todas marcadas</span></span>
          <div className="tpl-skills">
            {camp.personagens.map((f) => {
              const r = resumos[f.id]
              return (
                <Caixa
                  key={f.id}
                  name={'ficha_' + f.id}
                  rotulo={f.name}
                  sub={(r?.sheet ? r.sheet.identity.classes[0]?.name || '' : '') + ' · de ' + (f.ownerUserId === camp.uid ? 'Você' : f.ownerName) + (r ? ' · iniciativa ' + sinal(r.derived.initiative.value) + ' · PV ' + pvTexto(r.derived) : '')}
                  checked={!!selecionados[f.id]}
                  onChange={(v) => setSelecionados((s) => ({ ...s, [f.id]: v }))}
                />
              )
            })}
          </div>
        </div>
        <p className="ap-nota">Avançar turno, condições e encerrar ficam depois na aba Combate. Um combatente avulso (sem ficha) pode ser adicionado por «⋯ Ações do combate».</p>
        <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={ocupado || !camp.onlineParaEscrita}>{ocupado ? 'Rolando iniciativas…' : 'Rolar iniciativas e começar'}</button>
        <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to={'/c/' + camp.cid + '/combate'}>Cancelar</Link>
      </form>
    </CampaignShell>
  )
}