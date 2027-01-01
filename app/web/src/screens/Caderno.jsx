import { useEffect, useMemo, useState } from 'react'
import { CampaignShell, Apontamento, VoltarLink } from '../components/Shells.jsx'
import { PushBanner } from '../components/PushBanner.jsx'
import { BlocoErro, Campo, Dialogo, EsqueletoLinhas, Icon, Selo, SubAbas, Vazio, useRecurso, useToast } from '../components/ui.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { navegar } from '../router.js'
import { get, post, patch, del, mensagemErro, novoRequestId } from '../api.js'
import { Link } from '../components/ui.jsx'

function hojeISO() {
  const d = new Date()
  const dois = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate())
}
function dataBR(iso) {
  if (!iso) return ''
  const p = String(iso).slice(0, 10).split('-')
  return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(iso)
}
function resumoCurto(txt, n) {
  const t = String(txt || '').replace(/\s+/g, ' ').trim()
  return t.length > n ? t.slice(0, n - 1) + '…' : t
}
function SubCaderno({ ativo }) {
  const camp = useCampanha()
  return (
    <SubAbas
      grupo="Caderno"
      ativo={ativo}
      itens={[
        { id: 'notas', nome: 'Notas', href: '/c/' + camp.cid + '/caderno' },
        { id: 'sessoes', nome: 'Sessões', href: '/c/' + camp.cid + '/caderno/sessoes' },
      ]}
    />
  )
}

/* ------------------------------------------------------------------ Notas */
export function NotasLista() {
  const camp = useCampanha()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/campaigns/' + camp.cid + '/notes'), [camp.cid])
  const notas = dados?.notes || []
  const publicas = notas.filter((n) => n.visibility === 'public').length
  const meta = camp.gm
    ? notas.length + (notas.length === 1 ? ' nota' : ' notas') + ' · ' + publicas + (publicas === 1 ? ' pública' : ' públicas')
    : publicas + (publicas === 1 ? ' nota pública' : ' notas públicas')
  return (
    <CampaignShell aba="caderno">
      <SubCaderno ativo="notas" />
      {camp.onlineParaEscrita ? null : <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: lista guardada no aparelho. {camp.gm ? 'Editar e publicar precisam de conexão.' : ''}</p>}
      {carregando ? (
        <><h1 className="ap-h1">Caderno · Notas</h1><EsqueletoLinhas n={5} rotulo="Carregando as notas" /></>
      ) : erro && !dados ? (
        <><h1 className="ap-h1">Caderno · Notas</h1><BlocoErro titulo="Não consegui carregar as notas." texto="Tente de novo em instantes." onTentar={recarregar} /></>
      ) : (
        <>
          <Apontamento aba="caderno" />
          <div className="cab-tela">
            <div>
              <p className="ap-kicker">Caderno</p>
              <h1 className="ap-h1" tabIndex={-1}>Notas</h1>
              <p className="ap-meta">{meta}</p>
            </div>
            {camp.gm ? <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/caderno/notas/nova'}><Icon n="mais" s={18} />Nova nota</Link> : null}
          </div>
          {!notas.length ? (
            <div className="ms-cartao">
              {camp.gm ? (
                <Vazio icone="caderno" titulo="Nenhuma nota ainda" texto="Escreva a primeira nota da mesa — Só mestre por padrão. Pública aparece no feed só pelo título; o texto fica aqui.">
                  <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/caderno/notas/nova'}>Nova nota</Link>
                </Vazio>
              ) : (
                <Vazio icone="caderno" titulo="O mestre ainda não publicou notas" texto="Quando ele publicar uma nota como Pública, ela aparece aqui — e só o título dela aparece no feed." />
              )}
            </div>
          ) : (
            <>
              <ul className="ms-lista notas-lista">
                {notas.map((n) => (
                  <li key={n.id}>
                    <Link className="ms-lista__linha notas-linha" to={'/c/' + camp.cid + '/caderno/notas/' + n.id}>
                      <span className="ms-lista__principal">
                        <span className="ms-lista__titulo">{n.title}</span>
                        <span className="ms-lista__meta">{resumoCurto(n.body, 90)}</span>
                        {n.tags?.length ? <span className="ms-lista__meta">{n.tags.map((t) => '#' + t).join(' ')}</span> : null}
                      </span>
                      <span className="ms-lista__fim">
                        {n.visibility === 'public' ? <Selo tipo="ms-selo--info" icone="olho">Pública</Selo> : <Selo tipo="ms-selo--privado" icone="cadeado">Só mestre</Selo>}
                        <Icon n="seta-direita" s={20} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {camp.gm ? <p className="ap-nota">A nota <b>Só mestre</b> não aparece para jogadores nem no feed. Publicar como <b>handout</b> manda o trecho (até 280 caracteres) para a mesa.</p> : null}
            </>
          )}
        </>
      )}
    </CampaignShell>
  )
}

export function NotaEditor({ nid }) {
  const camp = useCampanha()
  const toast = useToast()
  const notaRes = useRecurso(() => (nid ? get('/api/campaigns/' + camp.cid + '/notes/' + nid).then((r) => r.note) : Promise.resolve(null)), [camp.cid, nid])
  const sessRes = useRecurso(() => get('/api/campaigns/' + camp.cid + '/sessions'), [camp.cid])
  const [form, setForm] = useState(null)
  const [erro, setErro] = useState('')
  const [geral, setGeral] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [dlgExcluir, setDlgExcluir] = useState(false)
  const [dlgHandout, setDlgHandout] = useState(false)

  useEffect(() => {
    if (form) return
    if (nid && !notaRes.dados) return
    const n = notaRes.dados
    setForm({
      titulo: n?.title || '', texto: n?.body || '', publica: n?.visibility === 'public' ? '1' : '0',
      sessaoId: n?.sessionId || '', etiquetas: (n?.tags || []).join(', '), ordem: n?.position != null ? String(n.position) : '',
      updatedAt: n?.updatedAt || null,
    })
  }, [notaRes.dados, nid, form])

  if (nid && !notaRes.carregando && notaRes.erro) {
    return (
      <CampaignShell aba="caderno">
        <VoltarLink to={'/c/' + camp.cid + '/caderno'}>Caderno · Notas</VoltarLink>
        <h1 className="ap-h1">Nota</h1>
        <div className="ms-cartao"><Vazio icone="caderno" titulo="Esta nota não está aqui" texto="Ela foi excluída ou nunca existiu."><Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/caderno'}>Voltar às notas</Link></Vazio></div>
      </CampaignShell>
    )
  }
  if (!form) {
    return <CampaignShell aba="caderno"><VoltarLink to={'/c/' + camp.cid + '/caderno'}>Caderno · Notas</VoltarLink><h1 className="ap-h1">{nid ? 'Nota' : 'Nova nota'}</h1><EsqueletoLinhas n={5} rotulo="Carregando a nota" /></CampaignShell>
  }
  const n = notaRes.dados
  const pub = form.publica === '1'
  function validar() {
    const e = {}
    if (!form.titulo.trim() || form.titulo.trim().length > 120) e.titulo = 'Título obrigatório (1–120).'
    if (form.texto.length > 20000) e.texto = 'Texto até 20.000 caracteres.'
    const tags = form.etiquetas.split(',').map((t) => t.trim()).filter(Boolean)
    if (tags.length > 10) e.etiquetas = 'Até 10 etiquetas.'
    if (tags.some((t) => t.length > 30)) e.etiquetas = 'Cada etiqueta até 30 caracteres.'
    if (form.ordem !== '' && (!Number.isInteger(Number(form.ordem)) || Number(form.ordem) < 0 || Number(form.ordem) > 9999)) e.ordem = 'Ordem: 0–9999.'
    setErro(e)
    return Object.keys(e).length === 0
  }
  async function salvar(ev, visibilidadeForcada) {
    ev?.preventDefault?.()
    setGeral('')
    if (!validar()) { setGeral('Confira os campos destacados.'); return }
    if (!camp.onlineParaEscrita) { setGeral('Editar nota precisa de conexão — o rascunho fica nesta tela; nada é enfileirado.'); return }
    setOcupado(true)
    try {
      const vis = visibilidadeForcada || (pub ? 'public' : 'gm_only')
      const payload = {
        title: form.titulo.trim(),
        body: form.texto,
        visibility: vis,
        tags: form.etiquetas.split(',').map((t) => t.trim()).filter(Boolean),
        sessionId: form.sessaoId || null,
        position: form.ordem === '' ? 0 : Number(form.ordem),
      }
      let r
      if (nid) {
        r = await patch('/api/campaigns/' + camp.cid + '/notes/' + nid, { ...payload, expectedUpdatedAt: form.updatedAt || undefined })
      } else r = await post('/api/campaigns/' + camp.cid + '/notes', { ...payload, requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      if (!nid) { toast('Nota criada.', { tipo: 'sucesso' }); navegar('/c/' + camp.cid + '/caderno/notas/' + r.note.id) }
      else {
        setForm((f) => ({ ...f, updatedAt: r.note.updatedAt, publica: vis === 'public' ? '1' : '0' }))
        toast('Nota salva.', { tipo: 'sucesso' })
      }
      return r
    } catch (err) {
      if (err.code === 'conflict') { setGeral('Alguém salvou esta nota antes de você. Recarregue a página para ver a versão atual.'); }
      else if (err.code === 'invalid_input' && err.issues?.length) setGeral('O servidor recusou: ' + err.issues.map((i) => (Array.isArray(i.path) ? i.path.join('.') + ': ' : '') + i.message).join(' · '))
      else setGeral(mensagemErro(err))
    } finally { setOcupado(false) }
  }
  async function publHandout() {
    if (!camp.onlineParaEscrita) { setGeral('Publicar handout precisa de conexão.'); return }
    setOcupado(true); setGeral('')
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/handouts', { noteId: nid, requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      setDlgHandout(false)
      toast(pub ? 'Handout publicado no feed.' : 'Handout publicado no feed — os jogadores veem só o título.', { tipo: 'sucesso' })
    } catch (err) { setGeral(mensagemErro(err)) } finally { setOcupado(false) }
  }
  async function tornarPublicaEPublicar() {
    if (!camp.onlineParaEscrita) { setGeral('Publicar handout precisa de conexão.'); return }
    setOcupado(true); setGeral('')
    try {
      const r = await patch('/api/campaigns/' + camp.cid + '/notes/' + nid, { visibility: 'public', expectedUpdatedAt: form.updatedAt || undefined })
      if (r.event) camp.anexarEvento(r.event)
      setForm((f) => ({ ...f, publica: '1', updatedAt: r.note.updatedAt }))
      const h = await post('/api/campaigns/' + camp.cid + '/handouts', { noteId: nid, requestId: novoRequestId() })
      if (h.event) camp.anexarEvento(h.event)
      setDlgHandout(false)
      toast('Nota pública e handout publicado no feed (título + trecho).', { tipo: 'sucesso' })
    } catch (err) { setGeral(mensagemErro(err)) } finally { setOcupado(false) }
  }
  async function excluir() {
    if (!camp.onlineParaEscrita) { setGeral('Excluir nota precisa de conexão.'); return }
    setOcupado(true)
    try {
      await del('/api/campaigns/' + camp.cid + '/notes/' + nid)
      setDlgExcluir(false)
      toast('Nota excluída.', { tipo: 'info' })
      navegar('/c/' + camp.cid + '/caderno')
    } catch (err) { setGeral(mensagemErro(err)); setDlgExcluir(false) } finally { setOcupado(false) }
  }

  return (
    <CampaignShell aba="caderno">
      <VoltarLink to={'/c/' + camp.cid + '/caderno'}>Caderno · Notas</VoltarLink>
      <p className="ap-kicker">{n ? 'Nota · ' + (pub ? 'Pública' : 'Só mestre') : 'Nova nota · Só mestre por padrão'}</p>
      <h1 className="ap-h1" tabIndex={-1}>{n ? n.title : 'Nova nota'}</h1>
      {!camp.onlineParaEscrita ? <div className="ms-alerta ms-alerta--aviso" role="status"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Editar nota precisa de conexão</p><p className="ms-alerta__texto">O rascunho fica nesta tela enquanto você não sair; nada é enfileirado.</p></div></div> : null}
      {geral ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Confira os campos</p><p className="ms-alerta__texto">{geral}</p></div></div> : null}
      <form className="form-col" onSubmit={salvar} noValidate>
        <Campo rotulo="Título" opc="(1–120)" erro={erro.titulo}>
          <input className="ms-campo__entrada" name="titulo" maxLength={120} value={form.titulo} onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))} required />
        </Campo>
        <Campo rotulo="Texto" opc="(texto puro, sem markdown; quebras preservadas)" dica={form.texto.length + ' / 20.000'} erro={erro.texto}>
          <textarea className="ms-campo__entrada ms-area ms-area--alta" name="texto" rows={10} maxLength={20000} value={form.texto} onChange={(e) => setForm((f) => ({ ...f, texto: e.target.value }))} />
        </Campo>
        <Campo rotulo="Quem vê" dica={pub ? 'Pública: os jogadores leem no Caderno; no feed aparece só o título quando você publicar ou salvar.' : 'Nota Só mestre não aparece para jogadores nem no feed.'}>
          <select className="ms-selecao" name="publica" value={form.publica} onChange={(e) => setForm((f) => ({ ...f, publica: e.target.value }))}>
            <option value="0">Só mestre (padrão)</option>
            <option value="1">Pública</option>
          </select>
        </Campo>
        <details className="form-avancado">
          <summary>Mais opções <small>sessão, etiquetas, ordem</small></summary>
          <Campo rotulo="Sessão">
            <select className="ms-selecao" name="sessaoId" value={form.sessaoId} onChange={(e) => setForm((f) => ({ ...f, sessaoId: e.target.value }))}>
              <option value="">Sem sessão</option>
              {(sessRes.dados?.sessions || []).map((s) => <option key={s.id} value={s.id}>{s.title + ' · ' + dataBR(s.date)}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Etiquetas" opc="(até 10, separadas por vírgula)" erro={erro.etiquetas}>
            <input className="ms-campo__entrada" name="etiquetas" value={form.etiquetas} onChange={(e) => setForm((f) => ({ ...f, etiquetas: e.target.value }))} placeholder="valen, porta" />
          </Campo>
          <Campo rotulo="Ordem" opc="(0–9999)" erro={erro.ordem}>
            <input className="ms-campo__entrada" name="ordem" type="number" min="0" max="9999" value={form.ordem} onChange={(e) => setForm((f) => ({ ...f, ordem: e.target.value }))} />
          </Campo>
        </details>
        <div className="form-acoes">
          <button type="submit" className="ms-btn ms-btn--primario ms-btn--48" disabled={ocupado || !camp.onlineParaEscrita}>Salvar</button>
          {n ? (
            <>
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setDlgHandout(true)} disabled={ocupado || !camp.onlineParaEscrita}><Icon n="handout" s={18} />Publicar no feed (handout)</button>
              <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={() => setDlgExcluir(true)} disabled={ocupado}>Excluir</button>
            </>
          ) : null}
          <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/caderno'}>Cancelar</Link>
        </div>
        {n ? <p className="ap-nota">{pub ? 'Nota pública: os jogadores leem o texto no Caderno. Salvar mudanças emite «atualizada» no feed (só o título).' : 'Nota Só mestre: ao publicar como handout, os jogadores veem só o título — para o texto aparecer, torne a nota Pública.'}</p> : null}
      </form>

      <Dialogo aberto={dlgHandout} titulo="Publicar no feed (handout)" onFechar={() => setDlgHandout(false)} folha>
        <p className="ms-dialogo__texto">Publicar <b>{n?.title}</b> como handout no feed?</p>
        {pub ? (
          <p className="ms-dialogo__texto">A nota é Pública: o cartão mostra o título e um trecho de até 280 caracteres.</p>
        ) : (
          <>
            <p className="ms-dialogo__consequencia">A nota é <b>Só mestre</b>: os jogadores veem só o título (o texto não vaza). Para mandar o trecho, torne a nota Pública.</p>
            <div className="ms-dialogo__acoes">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setDlgHandout(false)}>Cancelar</button>
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={publHandout} disabled={ocupado}>Publicar só o título</button>
              <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={tornarPublicaEPublicar} disabled={ocupado}>Tornar pública e publicar</button>
            </div>
          </>
        )}
        {pub ? (
          <div className="ms-dialogo__acoes">
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setDlgHandout(false)}>Cancelar</button>
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={publHandout} disabled={ocupado}>Publicar handout</button>
          </div>
        ) : null}
      </Dialogo>

      <Dialogo aberto={dlgExcluir} titulo="Excluir esta nota?" onFechar={() => setDlgExcluir(false)} folha>
        <p className="ms-dialogo__texto">A nota <b>{n?.title}</b> sai do Caderno e do feed (se era pública, o feed registra «excluída»).</p>
        <p className="ms-dialogo__consequencia">Excluir não tem volta. Se a nota está ligada a uma sessão, a sessão continua.</p>
        <div className="ms-dialogo__acoes">
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setDlgExcluir(false)}>Cancelar</button>
          <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={excluir} disabled={ocupado}>Excluir nota</button>
        </div>
      </Dialogo>
    </CampaignShell>
  )
}

export function NotaLeitura({ nid }) {
  const camp = useCampanha()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/campaigns/' + camp.cid + '/notes/' + nid).then((r) => r.note), [camp.cid, nid])
  const sessRes = useRecurso(() => get('/api/campaigns/' + camp.cid + '/sessions'), [camp.cid])
  const n = dados
  const s = n?.sessionId ? (sessRes.dados?.sessions || []).find((x) => x.id === n.sessionId) : null
  return (
    <CampaignShell aba="caderno">
      <VoltarLink to={'/c/' + camp.cid + '/caderno'}>Caderno · Notas</VoltarLink>
      {carregando ? <><h1 className="ap-h1">Nota</h1><EsqueletoLinhas n={5} rotulo="Carregando a nota" /></>
        : erro ? (
          erro.status === 404 ? (
            <><h1 className="ap-h1">Nota</h1><div className="ms-cartao"><Vazio icone="caderno" titulo="Esta nota não está aqui" texto="Ela é Só mestre ou foi removida — o servidor responde «não encontrada» para notas privadas."><Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/caderno'}>Voltar às notas</Link></Vazio></div></>
          ) : <><h1 className="ap-h1">Nota</h1><BlocoErro titulo="Não consegui carregar a nota." texto="Tente de novo em instantes." onTentar={recarregar} /></>
        ) : (
          <>
            <p className="ap-kicker">Caderno · Nota pública</p>
            <h1 className="ap-h1" tabIndex={-1}>{n.title}</h1>
            <p className="ap-meta">
              {s ? <>Sessão: <Link to={'/c/' + camp.cid + '/caderno/sessoes/' + s.id}>{s.title}</Link> · </> : null}
              {(n.tags || []).map((t) => '#' + t).join(' ')}
            </p>
            <div className="ms-cartao nota-texto"><p className="ap-p nota-pre">{n.body}</p></div>
            <p className="ap-nota">Notas públicas são somente leitura para jogadores — quem escreve e publica é o mestre.</p>
          </>
        )}
    </CampaignShell>
  )
}

/* ------------------------------------------------------------------ Sessões */
export function SessoesLista() {
  const camp = useCampanha()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/campaigns/' + camp.cid + '/sessions'), [camp.cid])
  const notasRes = useRecurso(() => get('/api/campaigns/' + camp.cid + '/notes'), [camp.cid])
  const lista = dados?.sessions || []
  const notas = notasRes.dados?.notes || []
  return (
    <CampaignShell aba="caderno">
      <SubCaderno ativo="sessoes" />
      {carregando ? <><h1 className="ap-h1">Caderno · Sessões</h1><EsqueletoLinhas n={4} rotulo="Carregando as sessões" /></>
        : erro && !dados ? <><h1 className="ap-h1">Caderno · Sessões</h1><BlocoErro titulo="Não consegui carregar as sessões." texto="Tente de novo em instantes." onTentar={recarregar} /></>
        : (
          <>
            <div className="cab-tela">
              <div>
                <p className="ap-kicker">Caderno</p>
                <h1 className="ap-h1" tabIndex={-1}>Sessões</h1>
                <p className="ap-meta">A crônica da noite: data, resumo e as notas vinculadas. {lista.length} {lista.length === 1 ? 'sessão registrada' : 'sessões registradas'}.</p>
              </div>
              {camp.gm ? <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/caderno/sessoes/nova'}><Icon n="mais" s={18} />Registrar sessão</Link> : null}
            </div>
            <PushBanner momento="PM-3" ativo={!camp.gm && lista.length >= 1} />
            {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: lista guardada no aparelho.{camp.gm ? ' Escrever precisa de conexão.' : ''}</p> : null}
            {!lista.length ? (
              <div className="ms-cartao">
                {camp.gm ? (
                  <Vazio icone="caderno" titulo="Nenhuma sessão registrada" texto="Registre a noite de hoje: título, data e um resumo. As notas vinculadas viram a crônica.">
                    <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/caderno/sessoes/nova'}>Registrar sessão</Link>
                  </Vazio>
                ) : <Vazio icone="caderno" titulo="O mestre ainda não registrou sessões" texto="Quando ele registrar a noite, a crônica aparece aqui com as notas públicas vinculadas." />}
              </div>
            ) : (
              <ul className="ms-lista">
                {lista.map((s) => {
                  const vinculadas = notas.filter((n) => n.sessionId === s.id && (camp.gm || n.visibility === 'public')).length
                  return (
                    <li key={s.id}>
                      <Link className="ms-lista__linha" to={'/c/' + camp.cid + '/caderno/sessoes/' + s.id}>
                        <span className="ms-lista__principal">
                          <span className="ms-lista__titulo">{s.title}</span>
                          <span className="ms-lista__meta">{dataBR(s.date)} · {resumoCurto(s.summary, 110)}</span>
                          <span className="ms-lista__meta">{vinculadas} {vinculadas === 1 ? 'nota vinculada' : 'notas vinculadas'}</span>
                        </span>
                        <span className="ms-lista__fim"><Icon n="seta-direita" s={20} /></span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
    </CampaignShell>
  )
}

export function SessaoForm({ sid }) {
  const camp = useCampanha()
  const toast = useToast()
  const sessRes = useRecurso(() => (sid ? get('/api/campaigns/' + camp.cid + '/sessions/' + sid).then((r) => r.session) : Promise.resolve(null)), [camp.cid, sid])
  const [form, setForm] = useState(null)
  const [erro, setErro] = useState('')
  const [geral, setGeral] = useState('')
  const [ocupado, setOcupado] = useState(false)
  useEffect(() => {
    if (form) return
    if (sid && !sessRes.dados) return
    const s = sessRes.dados
    setForm({ titulo: s?.title || '', data: s?.date || hojeISO(), resumo: s?.summary || '' })
  }, [sessRes.dados, sid, form])
  if (sid && !sessRes.carregando && sessRes.erro) {
    return <CampaignShell aba="caderno"><VoltarLink to={'/c/' + camp.cid + '/caderno/sessoes'}>Caderno · Sessões</VoltarLink><h1 className="ap-h1">Sessão</h1><div className="ms-cartao"><Vazio icone="caderno" titulo="Esta sessão não está aqui" texto="Ela foi excluída." /></div></CampaignShell>
  }
  if (!form) return <CampaignShell aba="caderno"><VoltarLink to={'/c/' + camp.cid + '/caderno/sessoes'}>Caderno · Sessões</VoltarLink><h1 className="ap-h1">{sid ? 'Editar sessão' : 'Registrar sessão'}</h1><EsqueletoLinhas n={4} rotulo="Carregando" /></CampaignShell>
  const s = sessRes.dados
  async function salvar(ev) {
    ev.preventDefault()
    setGeral('')
    const e = {}
    if (!form.titulo.trim() || form.titulo.trim().length > 120) e.titulo = 'Título obrigatório (1–120).'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.data)) e.data = 'Data no formato AAAA-MM-DD.'
    if (form.resumo.length > 20000) e.resumo = 'Resumo até 20.000 caracteres.'
    setErro(e)
    if (Object.keys(e).length) { setGeral('Confira os campos destacados.'); return }
    if (!camp.onlineParaEscrita) { setGeral('Registrar sessão precisa de conexão — o texto fica nesta tela; nada é enfileirado.'); return }
    setOcupado(true)
    try {
      let r
      if (sid) r = await patch('/api/campaigns/' + camp.cid + '/sessions/' + sid, { title: form.titulo.trim(), date: form.data, summary: form.resumo })
      else r = await post('/api/campaigns/' + camp.cid + '/sessions', { title: form.titulo.trim(), date: form.data, summary: form.resumo, requestId: novoRequestId() })
      if (r.event) camp.anexarEvento(r.event)
      toast(sid ? 'Sessão atualizada.' : 'Sessão registrada.', { tipo: 'sucesso' })
      navegar('/c/' + camp.cid + '/caderno/sessoes/' + r.session.id)
    } catch (err) {
      if (err.code === 'invalid_input' && err.issues?.length) setGeral('O servidor recusou: ' + err.issues.map((i) => (Array.isArray(i.path) ? i.path.join('.') + ': ' : '') + i.message).join(' · '))
      else setGeral(mensagemErro(err))
    } finally { setOcupado(false) }
  }
  return (
    <CampaignShell aba="caderno">
      <VoltarLink to={'/c/' + camp.cid + '/caderno/sessoes'}>Caderno · Sessões</VoltarLink>
      <p className="ap-kicker">{s ? 'Editar sessão' : 'Nova sessão · data de hoje por padrão'}</p>
      <h1 className="ap-h1" tabIndex={-1}>{s ? s.title : 'Registrar sessão'}</h1>
      {!camp.onlineParaEscrita ? <div className="ms-alerta ms-alerta--aviso" role="status"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Registrar sessão precisa de conexão</p><p className="ms-alerta__texto">O texto fica nesta tela enquanto você não sair; nada é enfileirado.</p></div></div> : null}
      {geral ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Confira os campos</p><p className="ms-alerta__texto">{geral}</p></div></div> : null}
      <form className="form-col" onSubmit={salvar} noValidate>
        <Campo rotulo="Título" opc="(1–120)" erro={erro.titulo}>
          <input className="ms-campo__entrada" name="titulo" maxLength={120} value={form.titulo} onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))} required />
        </Campo>
        <Campo rotulo="Data" dica="Formato AAAA-MM-DD; padrão = hoje." erro={erro.data}>
          <input className="ms-campo__entrada" name="data" type="date" value={form.data} onChange={(e) => setForm((f) => ({ ...f, data: e.target.value }))} required />
        </Campo>
        <Campo rotulo="Resumo" opc="(a crônica da noite, texto puro)" erro={erro.resumo}>
          <textarea className="ms-campo__entrada ms-area ms-area--alta" name="resumo" rows={9} maxLength={20000} value={form.resumo} onChange={(e) => setForm((f) => ({ ...f, resumo: e.target.value }))} />
        </Campo>
        <div className="form-acoes">
          <button type="submit" className="ms-btn ms-btn--primario ms-btn--48" disabled={ocupado || !camp.onlineParaEscrita}>Salvar sessão</button>
          <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/caderno/sessoes' + (s ? '/' + s.id : '')}>Cancelar</Link>
        </div>
        {s ? <p className="ap-nota">Excluir uma sessão não apaga as notas dela: «As notas desta sessão continuam na campanha, sem sessão».</p> : <p className="ap-nota">Ao salvar, a sessão entra no feed da Mesa com «Ver sessão».</p>}
      </form>
    </CampaignShell>
  )
}

export function SessaoDetalhe({ sid }) {
  const camp = useCampanha()
  const toast = useToast()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/campaigns/' + camp.cid + '/sessions/' + sid).then((r) => r.session), [camp.cid, sid])
  const notasRes = useRecurso(() => get('/api/campaigns/' + camp.cid + '/notes'), [camp.cid])
  const [dlg, setDlg] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const s = dados
  const vinculadas = (notasRes.dados?.notes || []).filter((n) => n.sessionId === sid && (camp.gm || n.visibility === 'public'))
  async function excluir() {
    if (!camp.onlineParaEscrita) { toast('Excluir sessão precisa de conexão.', { tipo: 'erro' }); setDlg(false); return }
    setOcupado(true)
    try {
      await del('/api/campaigns/' + camp.cid + '/sessions/' + sid)
      camp.anexarEvento({ id: Date.now(), type: 'session', visibility: 'public', actor: { id: camp.uid, name: camp.usuario?.name || '' }, payload: { sessionId: sid, action: 'deleted', title: s.title, date: s.date }, createdAt: new Date().toISOString() })
      setDlg(false)
      toast('Sessão excluída. As notas continuam na campanha, sem sessão.', { tipo: 'info' })
      navegar('/c/' + camp.cid + '/caderno/sessoes')
    } catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }
  return (
    <CampaignShell aba="caderno">
      <VoltarLink to={'/c/' + camp.cid + '/caderno/sessoes'}>Caderno · Sessões</VoltarLink>
      {carregando ? <><h1 className="ap-h1">Sessão</h1><EsqueletoLinhas n={5} rotulo="Carregando a crônica" /></>
        : erro ? (
          erro.status === 404 ? <><h1 className="ap-h1">Sessão</h1><div className="ms-cartao"><Vazio icone="caderno" titulo="Esta sessão não está aqui" texto="Ela foi excluída ou nunca existiu."><Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/caderno/sessoes'}>Voltar às sessões</Link></Vazio></div></>
            : <><h1 className="ap-h1">Sessão</h1><BlocoErro titulo="Não consegui carregar a sessão." texto="Tente de novo em instantes." onTentar={recarregar} /></>
        ) : (
          <>
            <p className="ap-kicker">Crônica da noite · {dataBR(s.date)}</p>
            <div className="cab-tela">
              <div>
                <h1 className="ap-h1" tabIndex={-1}>{s.title}</h1>
                <p className="ap-meta">{dataBR(s.date)} · registrada pelo mestre</p>
              </div>
              {camp.gm ? (
                <div className="cab-tela__acoes">
                  <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/caderno/sessoes/' + s.id + '/editar'}><Icon n="lapis" s={18} />Editar</Link>
                  <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={() => setDlg(true)}><Icon n="lixo" s={18} />Excluir</button>
                </div>
              ) : null}
            </div>
            <div className="ms-cartao nota-texto"><p className="ap-p nota-pre">{s.summary}</p></div>
            <section className="ficha-sec">
              <h2 className="ap-h3">Notas vinculadas <small>{vinculadas.length}</small></h2>
              {vinculadas.length ? (
                <ul className="ms-lista">
                  {vinculadas.map((n) => (
                    <li key={n.id}>
                      <Link className="ms-lista__linha" to={'/c/' + camp.cid + '/caderno/notas/' + n.id}>
                        <span className="ms-lista__principal">
                          <span className="ms-lista__titulo">{n.title}</span>
                          <span className="ms-lista__meta">{resumoCurto(n.body, 90)}</span>
                        </span>
                        <span className="ms-lista__fim">
                          {n.visibility === 'public' ? <Selo tipo="ms-selo--info">Pública</Selo> : <Selo tipo="ms-selo--privado">Só mestre</Selo>}
                          <Icon n="seta-direita" s={20} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <p className="ap-nota">Nenhuma nota vinculada a esta sessão{camp.gm ? ' — vincule uma em Caderno → Notas → Mais opções → Sessão.' : '.'}</p>}
            </section>
          </>
        )}
      <Dialogo aberto={dlg} titulo="Excluir esta sessão?" onFechar={() => setDlg(false)} folha>
        <p className="ms-dialogo__texto">A sessão <b>{s?.title}</b> sai da crônica.</p>
        <p className="ms-dialogo__consequencia">As notas desta sessão continuam na campanha, sem sessão.</p>
        <div className="ms-dialogo__acoes">
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setDlg(false)}>Cancelar</button>
          <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={excluir} disabled={ocupado}>Excluir sessão</button>
        </div>
      </Dialogo>
    </CampaignShell>
  )
}
