import { useEffect, useMemo, useRef, useState } from 'react'
import { CampaignShell, Apontamento, usePWA } from '../components/Shells.jsx'
import { Dialogo, Vazio, BlocoErro, EsqueletoCartoes, Icon, Selo, Avatar, corDe, useToast, Caixa, Campo } from '../components/ui.jsx'
import { Compositor } from '../components/Compositor.jsx'
import { EventoCard, PendenteCard, RejeitadaCard, FILTROS_FEED, filtrarFeed } from '../components/feed.jsx'
import { useCampanha, horaAgora, lerProximoDispensado, dispensarProximo } from '../context/CampaignContext.jsx'
import { mensagemErro } from '../api.js'
import { lerEstadoPWA, instalarApp, dispensarInstalacao, instrucoesInstalacao } from '../pwa.js'
import { Link } from '../components/ui.jsx'

const OPCOES_EXPR = ['1d20', '2d4', '1d4', '1d6', '1d8', '1d10', '1d12', '1d100', '2d6+3', '2d20kh1', '2d20kl1']

function ProximoPasso({ camp }) {
  const [dispensado, setDispensado] = useState(() => lerProximoDispensado(camp.uid, camp.cid))
  const passo = useMemo(() => {
    const convite = camp.membros.some((m) => m.role === 'player')
    const ficha = camp.personagens.length > 0
    const rolagem = camp.eventos.some((e) => e.type === 'roll')
    return { convite, ficha, rolagem, todas: convite && ficha && rolagem }
  }, [camp.membros, camp.personagens.length, camp.eventos])
  if (!camp.gm || dispensado || passo.todas) return null
  const atual = !passo.convite ? 0 : !passo.ficha ? 1 : 2
  const passos = [
    { t: 'Convide seus jogadores', d: 'Gere o link de convite e mande no grupo — ele aparece uma só vez.', feito: passo.convite },
    { t: 'Crie a primeira ficha', d: 'Nome, classe, espécie e antecedente — o resto vem preenchido e editável.', feito: passo.ficha },
    { t: 'Role o primeiro d20', d: 'Um toque em Rolar já rola 1d20 — o resultado vai para o feed de todos.', feito: passo.rolagem },
  ]
  return (
    <section className="ms-proximo-passo" aria-labelledby="pp-t">
      <div className="ms-proximo-passo__topo">
        <p className="ms-proximo-passo__kicker">Próximo passo · {atual + 1} de 3</p>
        <button type="button" className="ms-btn ms-btn--terciario" onClick={() => { dispensarProximo(camp.uid, camp.cid); setDispensado(true) }}>
          Dispensar
        </button>
      </div>
      <ol className="ms-passos">
        {passos.map((p, i) => (
          <li key={p.t} className={p.feito ? 'is-feito' : i === atual ? 'is-atual' : ''}>
            <Icon n={p.feito ? 'check' : 'info'} s={16} /><span>{p.t}</span>
          </li>
        ))}
      </ol>
      <h2 className="ms-proximo-passo__titulo" id="pp-t">{passos[atual].t}</h2>
      <p className="ms-proximo-passo__texto">{passos[atual].d}</p>
      <div className="ms-proximo-passo__acoes">
        {atual === 0 ? <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/campanha/convites'}>Gerar link de convite</Link> : null}
        {atual === 1 ? <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/ficha/novo'}>Criar personagem</Link> : null}
        {atual === 2 ? <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => camp.rolar({ expression: '1d20', dc: null, visibility: 'public' }).catch(() => {})}>Rolar 1d20</button> : null}
      </div>
    </section>
  )
}

function CartaoInstalar() {
  const pwa = usePWA()
  if (pwa.instalado || pwa.instalacaoDispensada) return null
  const texto = pwa.instalavel
    ? 'Funciona offline: o que já foi carregado continua legível. Instale para abrir o Mestral numa janela própria, com ícone na tela inicial.'
    : instrucoesInstalacao()
  return (
    <section className="ms-cartao mesa-instalar" aria-labelledby="inst-t">
      <div className="mesa-instalar__topo">
        <h2 className="ms-cartao__titulo" id="inst-t"><Icon n="seta-baixo" s={20} /> Instalar o Mestral como app</h2>
        <button type="button" className="ms-btn ms-btn--terciario ms-btn--icone" onClick={() => dispensarInstalacao()} aria-label="Agora não">
          <Icon n="x" s={20} />
        </button>
      </div>
      <p className="ms-cartao__meta">{texto}</p>
      <div className="ms-proximo-passo__acoes">
        {pwa.instalavel ? <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => instalarApp()}>Instalar app</button> : null}
        <button type="button" className="ms-btn ms-btn--terciario ms-btn--48" onClick={() => dispensarInstalacao()}>Agora não</button>
      </div>
    </section>
  )
}

export function Mesa() {
  const camp = useCampanha()
  const toast = useToast()
  const [texto, setTexto] = useState('')
  const [dest, setDest] = useState('mesa')
  const [expr, setExpr] = useState('1d20')
  const [cd, setCd] = useState(null)
  const [privada, setPrivada] = useState(false)
  const [filtro, setFiltro] = useState('tudo')
  const [dialogo, setDialogo] = useState(null)
  const [rejeitadas, setRejeitadas] = useState([])
  const [novas, setNovas] = useState(0)
  const [exprRascunho, setExprRascunho] = useState('1d20')
  const [cdRascunho, setCdRascunho] = useState('')
  const feedRef = useRef(null)
  const ultimoCount = useRef(0)

  const destinos = useMemo(() => {
    const ops = [{ id: 'mesa', nome: 'a mesa' }]
    if (camp.gm) {
      for (const m of camp.membros) if (m.role === 'player') ops.push({ id: m.userId, nome: m.name })
    } else {
      const gm = camp.membros.find((m) => m.role === 'gm')
      if (gm) ops.push({ id: gm.userId, nome: 'o mestre' })
    }
    return ops
  }, [camp.membros, camp.gm])

  useEffect(() => { if (!destinos.some((d) => d.id === dest)) { setDest('mesa'); setPrivada(false) } }, [destinos, dest])
  useEffect(() => { if (!camp.gm) setPrivada(false) }, [camp.gm])

  const visiveis = camp.eventosVisiveis
  const filtrados = useMemo(() => filtrarFeed(visiveis, filtro), [visiveis, filtro])
  const pendentes = camp.fila.filter((f) => f.campaignId === camp.cid && f.autorId === camp.uid)
  const totalItens = filtrados.length + pendentes.length + rejeitadas.length

  useEffect(() => {
    const el = feedRef.current
    if (!el) return
    const perto = el.scrollHeight - el.scrollTop - el.clientHeight < 160
    if (totalItens > ultimoCount.current && perto) {
      el.scrollTop = el.scrollHeight
      setNovas(0)
    } else if (totalItens > ultimoCount.current) {
      setNovas((n) => n + (totalItens - ultimoCount.current))
    }
    ultimoCount.current = totalItens
  }, [totalItens])

  async function enviar() {
    const t = texto.trim()
    if (!t) return
    try {
      const r = await camp.enviarMensagem(t, dest)
      setTexto('')
      if (r?.queued) toast('Sem conexão: mensagem guardada na fila.', { tipo: 'aviso' })
    } catch (err) {
      toast(mensagemErro(err), { tipo: 'erro' })
    }
  }

  async function rolar(expression = expr, dcAlvo = cd, comoPrivada = privada) {
    const e = String(expression || '1d20').trim()
    const alvoCd = dcAlvo === '' || dcAlvo == null ? null : Number(dcAlvo)
    try {
      const r = await camp.rolar({ expression: e, dc: alvoCd, visibility: comoPrivada && camp.gm ? 'gm' : 'public' })
      if (r?.queued) toast('Sem conexão: rolagem guardada na fila — o total vem do servidor.', { tipo: 'aviso' })
      setRejeitadas([])
    } catch (err) {
      if (err.code === 'invalid_notation' || err.code === 'invalid_input') {
        setRejeitadas((l) => [{ hora: horaAgora(), corpo: e + (alvoCd != null ? ' · CD ' + alvoCd : '') + (comoPrivada ? ' · Privada' : ''), erro: mensagemErro(err) }, ...l.slice(0, 2)])
      } else {
        toast(mensagemErro(err), { tipo: 'erro' })
      }
    }
  }

  const filtroNome = (FILTROS_FEED.find((f) => f[0] === filtro) || [])[1] || 'Tudo'
  const presencaOnline = camp.ws === 'online' && camp.presenca.length ? camp.presenca.length : (camp.online ? (camp.membros.length || 1) : 0)
  const emSilencio = !filtrados.length && !pendentes.length && filtro === 'tudo'

  const sub = (
    <div className="mesa-sub">
      {camp.carregando ? (
        <span className="ap-sub__l"><span className="ms-girando" aria-hidden="true"></span> conectando…</span>
      ) : camp.erro && !camp.campanha ? (
        <span className="ap-sub__l"><Icon n="alerta" s={16} /> sem conexão com o histórico</span>
      ) : (
        <>
          <button type="button" className="mesa-sub__pres" onClick={() => setDialogo('presenca')} aria-haspopup="dialog" aria-live="polite">
            {camp.ws === 'online' ? (
              <><span className="ms-presenca-dot" aria-hidden="true"></span> {presencaOnline} na mesa · ao vivo</>
            ) : (
              <><span className="ms-presenca-dot ms-presenca-dot--off" aria-hidden="true"></span> ao vivo pausado</>
            )}
            {camp.cachedAt ? (
              <span className="mesa-sub__cache">
                <Selo tipo="ms-selo--cache" icone="cadeado">guardado no aparelho · {horaDe(camp.cachedAt)}</Selo>
              </span>
            ) : null}
          </button>
          <button type="button" className={'ms-chip' + (filtro !== 'tudo' ? ' ms-chip--ligado' : '')} onClick={() => setDialogo('filtro')} aria-haspopup="dialog">
            <Icon n="filtro" s={16} />Filtrar{filtro !== 'tudo' ? ': ' + filtroNome : ''}
          </button>
        </>
      )}
    </div>
  )

  let feed
  if (camp.carregando) {
    feed = <EsqueletoCartoes n={3} rotulo="Carregando a mesa" />
  } else if (camp.erro && !camp.campanha) {
    feed = (
      <>
        <BlocoErro titulo="Não consegui abrir a mesa agora." texto="O compositor continua ativo; o histórico volta com «Tentar de novo»." onTentar={camp.recarregar} />
        <div className="ms-cartao mesa-feed-erro">
          <p className="ap-nota">Sem conexão e sem leitura guardada deste aparelho. Quando a rede voltar, a mesa aparece aqui.</p>
        </div>
      </>
    )
  } else if (emSilencio && !camp.eventos.length) {
    feed = (
      <>
        <ProximoPasso camp={camp} />
        <Apontamento aba="mesa" />
        <CartaoInstalar />
        <div className="ms-cartao">
          <Vazio icone="mesa" titulo="A mesa ainda está em silêncio" texto="Diga oi ou role um d20 — os controles já estão aqui embaixo." />
        </div>
      </>
    )
  } else {
    feed = (
      <>
        <ProximoPasso camp={camp} />
        <Apontamento aba="mesa" />
        <CartaoInstalar />
        {camp.hasMore ? (
          <button type="button" className="ms-btn ms-btn--terciario carregar-mais" onClick={() => camp.carregarAnteriores()} disabled={camp.carregandoAnteriores}>
            <Icon n="seta-cima" s={18} />{camp.carregandoAnteriores ? 'Carregando…' : 'Carregar eventos anteriores'}
          </button>
        ) : null}
        {filtro !== 'tudo' && !filtrados.length ? (
          <div className="ms-cartao">
            <Vazio icone="filtro" titulo="Nada com esse filtro" texto="Nenhum evento deste tipo ainda. Limpe o filtro para ver a mesa inteira.">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setFiltro('tudo')}>Limpar filtro</button>
            </Vazio>
          </div>
        ) : null}
        {filtro === 'tudo' && !filtrados.length && !pendentes.length && camp.eventos.length > 0 ? (
          <div className="ms-cartao">
            <Vazio icone="mesa" titulo="A mesa ainda está em silêncio" texto="Diga oi ou role um d20 — os controles já estão aqui embaixo." />
          </div>
        ) : null}
        {filtrados.map((ev) => <EventoCard key={ev.id} ev={ev} camp={camp} />)}
        {pendentes.map((p) => <PendenteCard key={p.id} item={p} />)}
        {rejeitadas.map((r, i) => <RejeitadaCard key={i} {...r} />)}
        <div id="fim-feed"></div>
      </>
    )
  }

  const dialogoAtivo = dialogo
  function fecharDialogo() { setDialogo(null) }

  const erroFila = pendentes.length > 0

  return (
    <CampaignShell aba="mesa" classeCorpo="mesa-corpo" classeCol="mesa-col">
      {/* A11Y-03: a Mesa é a única tela sem título de página — h1 só para leitor
          (a Mesa não tem título visível que duplique esta linha). */}
      <h1 className="ap-h1 ms-sr">Mesa</h1>
      {sub}
      <div className="mesa-feed" id="feed-mesa" role="log" aria-label="Feed da mesa" ref={feedRef}>
        {feed}
        {novas > 0 ? (
          <button
            type="button"
            className="ms-chip mesa-novas"
            onClick={() => { const el = feedRef.current; if (el) el.scrollTop = el.scrollHeight; setNovas(0) }}
          >
            {novas} nova{novas > 1 ? 's' : ''} ↓
          </button>
        ) : null}
      </div>
      <Compositor
        gm={camp.gm}
        destinos={destinos}
        dest={dest}
        onAbrirDest={() => setDialogo('dest')}
        texto={texto}
        onTexto={setTexto}
        onEnviar={enviar}
        expr={expr}
        onAbrirExpr={() => { setExprRascunho(expr); setDialogo('expr') }}
        cd={cd}
        onAbrirCd={() => { setCdRascunho(cd != null ? String(cd) : ''); setDialogo('cd') }}
        privada={privada}
        onTogglePrivada={() => setPrivada((v) => !v)}
        onRolar={() => rolar()}
        filaCount={pendentes.length}
      />

      <Dialogo aberto={dialogoAtivo === 'dest'} titulo="Abrir destino" onFechar={fecharDialogo} folha>
        <div className="acoes-col">
          {destinos.map((d) => (
            <button
              key={d.id}
              type="button"
              className={'ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco' + (d.id === dest ? ' is-ativo' : '')}
              aria-pressed={d.id === dest ? 'true' : 'false'}
              onClick={() => { setDest(d.id); setDialogo(null) }}
            >
              {d.id === 'mesa' ? 'Para: a mesa' : 'Sussurro para ' + d.nome}
            </button>
          ))}
          <p className="ap-nota">Sussurro é só entre você e o mestre (ou o mestre e um jogador). Expira em ~30 dias e não vai para o backup.</p>
        </div>
      </Dialogo>

      <Dialogo aberto={dialogoAtivo === 'expr'} titulo="Dado" onFechar={fecharDialogo} folha>
        <div className="form-col">
          <Campo rotulo="Expressão" dica="Ex.: 1d20, 2d6+3, 2d20kh1 (vantagem), 2d20kl1 (desvantagem), 1d100.">
            <input className="ms-campo__entrada" name="expr" value={exprRascunho} onChange={(e) => setExprRascunho(e.target.value)} maxLength={200} autoFocus />
          </Campo>
          <div className="ficha-chips">
            {OPCOES_EXPR.map((o) => (
              <button key={o} type="button" className={'ms-chip ms-chip--mono' + (exprRascunho === o ? ' ms-chip--ligado' : '')} onClick={() => setExprRascunho(o)}>{o}</button>
            ))}
          </div>
          <div className="ms-dialogo__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={fecharDialogo}>Cancelar</button>
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => { setExpr(exprRascunho.trim() || '1d20'); setDialogo(null) }}>Usar</button>
          </div>
        </div>
      </Dialogo>

      <Dialogo aberto={dialogoAtivo === 'cd'} titulo="Classe de Dificuldade (CD)" onFechar={fecharDialogo} folha>
        <div className="form-col">
          <Campo rotulo="CD (0–100)" dica="Sem CD não há veredito: o cartão mostra só o total.">
            <input className="ms-campo__entrada" name="cd" type="number" inputMode="numeric" min="0" max="100" value={cdRascunho} onChange={(e) => setCdRascunho(e.target.value)} autoFocus />
          </Campo>
          <div className="ms-dialogo__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => { setCd(null); setDialogo(null) }}>Sem CD</button>
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => {
              const v = cdRascunho === '' ? null : Math.max(0, Math.min(100, Math.round(Number(cdRascunho))))
              setCd(v == null || Number.isNaN(v) ? null : v); setDialogo(null)
            }}>Usar</button>
          </div>
        </div>
      </Dialogo>

      <Dialogo aberto={dialogoAtivo === 'filtro'} titulo="Filtrar o feed" onFechar={fecharDialogo} folha>
        <div className="ficha-chips">
          {FILTROS_FEED.map(([id, nome]) => (
            <button
              key={id}
              type="button"
              className={'ms-chip' + (filtro === id ? ' ms-chip--ligado' : '')}
              aria-pressed={filtro === id ? 'true' : 'false'}
              onClick={() => { setFiltro(id); setDialogo(null) }}
            >
              {nome}
            </button>
          ))}
        </div>
        <p className="ap-nota">O filtro vale só para a sua tela.</p>
      </Dialogo>

      <Dialogo aberto={dialogoAtivo === 'presenca'} titulo="Quem está na mesa" onFechar={fecharDialogo} folha>
        <ul className="ms-lista">
          {camp.membros.map((m) => {
            const on = camp.ws === 'online' && (camp.presenca.length ? camp.presenca.some((p) => p.userId === m.userId) : true)
            return (
              <li key={m.userId} className="ms-lista__linha">
                <Avatar nome={m.name} cor={corDe(m.userId)} />
                <span className="ms-lista__principal">
                  <span className="ms-lista__titulo">{m.name}{(m.userId === camp.uid) ? ' (você)' : ''}</span>
                  <span className="ms-lista__meta">{m.role === 'gm' ? 'Mestre' : 'Jogador'} · {on ? 'ao vivo' : 'fora'}</span>
                </span>
                <span className="ms-lista__fim">
                  <span className={'ms-presenca-dot' + (on ? '' : ' ms-presenca-dot--off')} aria-hidden="true"></span>
                </span>
              </li>
            )
          })}
        </ul>
      </Dialogo>
    </CampaignShell>
  )
}

function horaDe(iso) {
  if (!iso) return horaAgora()
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return horaAgora()
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}
