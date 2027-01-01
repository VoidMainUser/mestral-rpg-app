import { Icon, Selo, Contador3x3 } from './ui.jsx'
import { Link } from './ui.jsx'
import { analisarResultado } from '../ficha/rolagem.js'
import { estadoMorteTexto, seloEstadoMorte } from '../ficha/dados.js'
import { horaAgora } from '../context/CampaignContext.jsx'

export const FILTROS_FEED = [
  ['tudo', 'Tudo'], ['message', 'Mensagens'], ['roll', 'Rolagens'], ['whisper', 'Sussurros'],
  ['handout', 'Handouts'], ['note', 'Notas'], ['session', 'Sessões'], ['combat', 'Combate'], ['pv', 'PV'],
]

export function filtrarFeed(eventos, filtro) {
  if (!filtro || filtro === 'tudo') return eventos
  if (filtro === 'pv') return eventos.filter((e) => e.type === 'hp' || e.type === 'death_save')
  return eventos.filter((e) => e.type === filtro)
}

export function horaDe(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

export function dataBR(iso) {
  if (!iso) return ''
  const p = String(iso).slice(0, 10).split('-')
  return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(iso)
}
export function dataHoraBR(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const dois = (n) => String(n).padStart(2, '0')
  return dois(d.getDate()) + '/' + dois(d.getMonth() + 1) + ' ' + dois(d.getHours()) + ':' + dois(d.getMinutes())
}

function nomeDePessoa(id, { uid, membros, usuario }) {
  if (id === uid) return 'Você'
  const m = (membros || []).find((x) => x.userId === id)
  return m?.name || (usuario && usuario.id === id ? usuario.name : 'Alguém')
}

export function rotuloMembro(camp, id) {
  return nomeDePessoa(id, { uid: camp.uid, membros: camp.membros, usuario: camp.usuario })
}

function EqRolagem({ r }) {
  return (
    <div className="ms-rolagem__equacao">
      <span className="ms-rolagem__expr">{r.expr}</span>
      {r.modo && r.descartado != null ? <span className="ms-rolagem__descartado" aria-label={r.descartado + ' descartado'}>{r.descartado} (descartado)</span> : null}
      {r.modo && r.mantido != null ? <span className="ms-rolagem__dado">{r.mantido}</span> : null}
      {!r.modo && r.dados.length
        ? r.dados.map((d, i) => <span key={i} className="ms-rolagem__dado">{d}</span>)
        : null}
      {r.mod != null && r.mod !== 0 ? (
        <>
          <span className="ms-rolagem__sinal">{r.mod > 0 ? '+' : '−'}</span>
          <span className="ms-rolagem__dado">{Math.abs(r.mod)}</span>
        </>
      ) : null}
      <span className="ms-rolagem__sinal">=</span>
      <span className={'ms-rolagem__total' + (r.critico ? ' ms-rolagem__total--critico' : '')}>{r.total}</span>
    </div>
  )
}

function descreverCombate(p) {
  const titulo = p.title || ''
  switch (p.action) {
    case 'created': return { titulo: 'Combate iniciado', texto: 'Combate' + (titulo ? ' «' + titulo + '»' : '') + (p.fromSheets ? ' — ' + (p.combatantCount || 0) + ' combatentes das fichas, iniciativas roladas.' : ' aberto.') };
    case 'combatant_added': return { titulo: 'Combatente entrou na ordem', texto: (p.name || 'Combatente') + ' · iniciativa ' + p.initiative };
    case 'combatant_updated': return { titulo: 'Combatente atualizado', texto: (p.name || 'Combatente') + ' · iniciativa ' + p.initiative };
    case 'combatant_removed': return { titulo: 'Combatente removido', texto: 'Saiu da ordem do combate.' };
    case 'condition_added': return { titulo: 'Condição aplicada', texto: (p.name || 'Combatente') + ' · ' + (p.label || p.conditionId) + (p.duration ? ' · ' + p.duration + ' rodada(s)' : '') + (p.level ? ' · nível ' + p.level : '') };
    case 'condition_removed': return { titulo: 'Condição removida', texto: (p.name || 'Combatente') + ' · ' + (p.label || p.conditionId) };
    case 'turn_advanced': return { titulo: 'Turno avançou', texto: 'Rodada ' + p.round + ' · turno ' + ((p.currentTurn ?? 0) + 1) };
    case 'turn_retreated': return { titulo: 'Turno voltou', texto: 'Rodada ' + p.round + ' · turno ' + ((p.currentTurn ?? 0) + 1) };
    case 'turn_skipped': return { titulo: 'Turno pulado', texto: 'Turno de ' + (p.skippedName || 'combatente caído') + ' pulado pelo mestre · rodada ' + p.round };
    case 'ended': return { titulo: 'Combate encerrado', texto: 'Combate' + (titulo ? ' «' + titulo + '»' : '') + ' terminou.' };
    default: return { titulo: 'Combate', texto: 'Atualização do combate.' };
  }
}

function descreverNota(p) {
  const rot = { published: 'publicada', updated: 'atualizada', unpublished: 'deixou de ser pública', deleted: 'excluída' }[p.action] || p.action
  return { titulo: p.title || 'Nota', nota: 'Nota ' + rot + ' — só o título aparece no feed, nunca o texto.' }
}

export function EventoCard({ ev, camp }) {
  const uid = camp.uid
  const gm = camp.gm
  const hora = horaDe(ev.createdAt)
  const p = ev.payload || {}
  if (ev.type === 'message') {
    const pcor = corEvento(ev.actor?.id)
    return (
      <article className={'ms-evento ms-evento--p' + pcor + ' ms-evento--mensagem'}>
        <div className="ms-evento__cabecalho">
          <span className="ms-evento__autor">{rotuloMembro(camp, ev.actor?.id)}</span>
          <span className="ms-evento__hora">{hora}</span>
        </div>
        <p className="ms-evento__corpo">{p.body}</p>
      </article>
    )
  }
  if (ev.type === 'whisper') {
    const eu = ev.actor?.id === uid
    const para = nomeDePessoa(p.recipientUserId, camp)
    const dir = eu ? 'Você → ' + para : rotuloMembro(camp, ev.actor?.id) + ' → você'
    const outro = eu ? para : rotuloMembro(camp, ev.actor?.id)
    return (
      <article className="ms-evento ms-evento--sussurro">
        <div className="ms-evento__cabecalho">
          <span className="ms-selo ms-selo--info"><Icon n="cadeado" s={13} />Sussurro</span>
          <span className="ms-evento__autor ms-evento__autor--sussurro">{dir}</span>
          <span className="ms-evento__hora">{hora}</span>
        </div>
        <p className="ms-evento__corpo">{p.body}</p>
        <p className="ms-evento__nota">Só você e {outro} veem · expira em ~30 dias e não vai para o backup</p>
      </article>
    )
  }
  if (ev.type === 'roll') {
    const r = analisarResultado(p.expression, p.result)
    const privada = ev.visibility === 'gm' || p.visibility === 'gm'
    const dc = p.dc != null ? p.dc : null
    const passou = dc != null ? r.total >= dc : null
    const pcor = corEvento(ev.actor?.id)
    /* RL2: rótulo opcional (event.payload.label, RL1) — texto do usuário em pt-BR,
       exibido como título; ausente → cartão idêntico ao de antes. */
    const rotulo = typeof p.label === 'string' && p.label.trim() ? p.label : null
    return (
      <article className={'ms-evento ms-evento--p' + pcor + ' ms-evento--rolagem' + (privada ? ' ms-evento--privada' : '')}>
        <div className="ms-evento__cabecalho">
          <span className="ms-evento__autor">{rotuloMembro(camp, ev.actor?.id)}</span>
          <span className="ms-evento__hora">{hora}</span>
          {r.modo === 'vantagem' ? <span className="ms-selo ms-selo--neutro">Vantagem</span> : null}
          {r.modo === 'desvantagem' ? <span className="ms-selo ms-selo--neutro">Desvantagem</span> : null}
          {privada ? <span className="ms-selo ms-selo--privado"><Icon n="cadeado" s={13} />Privada</span> : null}
          {r.critico ? <span className="ms-selo ms-selo--atencao">Crítico</span> : null}
          {r.falhaCritica ? <span className="ms-selo ms-selo--erro">Falha crítica</span> : null}
        </div>
        {rotulo ? <p className="ms-evento__titulo ms-rolagem__rotulo" lang="pt-BR">{rotulo}</p> : null}
        <EqRolagem r={r} />
        <div className="ms-rolagem__veredito">
          {dc != null
            ? <Selo tipo={passou ? 'ms-selo--sucesso' : 'ms-selo--erro'}>{(passou ? 'Passou' : 'Falhou') + ' · CD ' + dc}</Selo>
            : <span className="ms-selo ms-selo--neutro">Sem CD · Total {r.total}</span>}
        </div>
        {privada ? <p className="ms-rolagem__detalhe">Privada — só o mestre vê no feed.</p> : null}
      </article>
    )
  }
  if (ev.type === 'death_save') {
    const rotulos = {
      success: 'Sucesso', failure: 'Falha', critical_success: 'Sucesso crítico — volta com 1 PV',
      critical_failure: 'Falha crítica — 2 falhas', stable: 'Estável', dead: 'Morta', manual: 'Marcação do mestre (' + (p.mark || '') + ')',
    }
    return (
      <article className="ms-evento ms-evento--rolagem ms-evento--morte" aria-live="polite">
        <div className="ms-evento__cabecalho">
          <span className="ms-evento__autor">{p.characterName || 'Personagem'}</span>
          <span className="ms-evento__hora">{hora}</span>
          <span className="ms-selo ms-selo--aviso">Teste de morte</span>
        </div>
        <div className="ms-rolagem__equacao">
          <span className="ms-rolagem__expr">1d20</span>
          {p.d20 != null ? <span className="ms-rolagem__dado">{p.d20}</span> : null}
          <span className="ms-rolagem__sinal">·</span>
          <span className="ms-rolagem__total">{p.d20 != null ? p.d20 : '—'}</span>
        </div>
        <div className="ms-rolagem__veredito">
          <Selo tipo={['success', 'critical_success', 'stable'].includes(p.outcome) ? 'ms-selo--sucesso' : 'ms-selo--erro'}>{rotulos[p.outcome] || p.outcome}</Selo>
          <Contador3x3 sucessos={p.successes} falhas={p.failures} />
          {p.deathState && p.deathState !== 'dying' && p.deathState !== 'conscious' ? (
            <Selo tipo={seloEstadoMorte(p.deathState)}>{estadoMorteTexto(p.deathState)}</Selo>
          ) : null}
        </div>
        <p className="ms-rolagem__detalhe">{p.successes} de 3 sucessos · {p.failures} de 3 falhas · CD 10</p>
      </article>
    )
  }
  if (ev.type === 'handout') {
    const mostraTrecho = !!p.excerpt
    return (
      <article className="ms-evento ms-evento--handout">
        <div className="ms-evento__cabecalho">
          <Icon n="handout" s={16} />
          <span className="ms-selo ms-selo--aviso">Handout</span>
          <span className="ms-evento__hora">{hora}</span>
        </div>
        <p className="ms-evento__titulo">{p.title}</p>
        {mostraTrecho ? <p className="ms-evento__corpo">{p.excerpt}</p> : null}
        <p className="ms-evento__nota">{p.noteVisibility === 'public' ? 'Publicado do Caderno · nota pública' : (gm ? 'Nota Só mestre — os jogadores veem só o título.' : 'O mestre publicou uma nota Só mestre — os jogadores veem só o título.')}</p>
        {p.noteVisibility === 'public' && p.noteId ? (
          <div className="ms-evento__acao">
            <Link className="ms-evento__link" to={'/c/' + camp.cid + '/caderno/notas/' + p.noteId}><Icon n="handout" s={18} />Abrir nota</Link>
          </div>
        ) : null}
      </article>
    )
  }
  if (ev.type === 'note') {
    const d = descreverNota(p)
    return (
      <article className="ms-evento ms-evento--nota">
        <div className="ms-evento__cabecalho">
          <span className="ms-selo ms-selo--info">Caderno</span>
          <span className="ms-evento__hora">{hora}</span>
        </div>
        <p className="ms-evento__titulo">{d.titulo}</p>
        <p className="ms-evento__nota">{d.nota}</p>
        {gm && p.action !== 'deleted' && p.noteId ? (
          <div className="ms-evento__acao">
            <Link className="ms-evento__link" to={'/c/' + camp.cid + '/caderno/notas/' + p.noteId}><Icon n="caderno" s={18} />Abrir nota</Link>
          </div>
        ) : null}
      </article>
    )
  }
  if (ev.type === 'session') {
    return (
      <article className="ms-evento ms-evento--sessao">
        <div className="ms-evento__cabecalho">
          <span className="ms-selo ms-selo--info">Sessão</span>
          <span className="ms-evento__hora">{hora}</span>
        </div>
        <p className="ms-evento__titulo">{p.title}</p>
        <p className="ms-evento__nota">{p.date ? 'Sessão de ' + dataBR(p.date) : ''}{p.action === 'deleted' ? ' · removida' : p.action === 'updated' ? ' · atualizada' : ''}</p>
        {p.sessionId && p.action !== 'deleted' ? (
          <div className="ms-evento__acao">
            <Link className="ms-evento__link" to={'/c/' + camp.cid + '/caderno/sessoes/' + p.sessionId}><Icon n="caderno" s={18} />Ver sessão</Link>
          </div>
        ) : null}
      </article>
    )
  }
  if (ev.type === 'combat') {
    const d = descreverCombate(p)
    return (
      <article className="ms-evento ms-evento--combate">
        <div className="ms-evento__cabecalho">
          <span className="ms-selo ms-selo--aviso">Combate</span>
          <span className="ms-evento__hora">{hora}</span>
        </div>
        <p className="ms-evento__corpo"><b>{d.titulo}.</b> {d.texto}</p>
        {camp.combate && p.action !== 'ended' ? (
          <div className="ms-evento__acao">
            <Link className="ms-evento__link" to={'/c/' + camp.cid + '/combate'}><Icon n="combate" s={18} />Ver combate</Link>
          </div>
        ) : null}
      </article>
    )
  }
  if (ev.type === 'hp') {
    return (
      <article className="ms-evento ms-evento--hp">
        <div className="ms-evento__cabecalho">
          <span className="ms-selo ms-selo--sucesso">PV</span>
          <span className="ms-evento__hora">{hora}</span>
        </div>
        <p className="ms-evento__corpo">
          <b>{p.characterName}:</b> {p.before} → {p.after} de {p.max}
          {p.deathState && p.deathState !== 'conscious' ? ' · ' + estadoMorteTexto(p.deathState) : ''}
          {p.deathState && p.deathState !== 'conscious' && p.deathSaves ? ' · ' + p.deathSaves.successes + '✓ ' + p.deathSaves.failures + '✗' : ''}
        </p>
        {p.note ? <p className="ms-evento__nota">{p.note}</p> : null}
      </article>
    )
  }
  return null
}

export function corEvento(id) {
  let h = 0
  for (const ch of String(id || '')) h = (h * 31 + ch.charCodeAt(0)) % 997
  return (h % 5) + 1
}

export function PendenteCard({ item }) {
  if (item.tipo === 'rolagem') {
    return (
      <article className="ms-evento ms-evento--pendente">
        <div className="ms-evento__cabecalho">
          <span className="ms-selo ms-selo--pendente">guardada · aguardando conexão</span>
          <span className="ms-evento__hora">{item.hora || horaAgora()}</span>
        </div>
        <p className="ms-evento__corpo">
          {item.payload.label ? <><b lang="pt-BR">{item.payload.label}</b> · </> : null}
          Rolagem <b>{item.payload.expression}</b>
          {item.payload.dc != null ? ' · CD ' + item.payload.dc : ''}
          {item.payload.visibility === 'gm' ? ' · Privada' : ''}
        </p>
        <p className="ms-evento__nota">Nenhum total antes do servidor responder — vai ao reconectar.</p>
      </article>
    )
  }
  if (item.tipo === 'sussurro') {
    return (
      <article className="ms-evento ms-evento--pendente">
        <div className="ms-evento__cabecalho">
          <span className="ms-selo ms-selo--pendente">guardada · aguardando conexão</span>
          <span className="ms-evento__hora">{item.hora || horaAgora()}</span>
        </div>
        <p className="ms-evento__corpo">Sussurro: {item.payload.body}</p>
        <p className="ms-evento__nota">Sai quando a conexão voltar.</p>
      </article>
    )
  }
  return (
    <article className="ms-evento ms-evento--pendente">
      <div className="ms-evento__cabecalho">
        <span className="ms-selo ms-selo--pendente">guardada · aguardando conexão</span>
        <span className="ms-evento__hora">{item.hora || horaAgora()}</span>
      </div>
      <p className="ms-evento__corpo">{item.payload.body}</p>
      <p className="ms-evento__nota">Sai quando a conexão voltar.</p>
    </article>
  )
}

export function RejeitadaCard({ hora, corpo, erro }) {
  return (
    <article className="ms-evento ms-evento--rejeitada" role="alert">
      <div className="ms-evento__cabecalho">
        <span className="ms-selo ms-selo--erro">Não enviada</span>
        <span className="ms-evento__hora">{hora}</span>
      </div>
      <p className="ms-evento__corpo">{corpo}</p>
      <p className="ms-evento__nota ms-evento__erro">{erro}</p>
    </article>
  )
}
