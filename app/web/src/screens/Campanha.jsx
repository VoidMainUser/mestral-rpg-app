import { useEffect, useState } from 'react'
import { CampaignShell, VoltarLink } from '../components/Shells.jsx'
import { Avatar, BlocoErro, Campo, Dialogo, EsqueletoLinhas, Icon, Selo, SubAbas, Vazio, corDe, useRecurso, useToast } from '../components/ui.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { navegar } from '../router.js'
import { get, post, patch, del, mensagemErro, novoRequestId } from '../api.js'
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

function statusConvite(inv) {
  if (inv.revokedAt) return 'revogado'
  if (inv.usedAt) return 'usado'
  if (new Date(inv.expiresAt).getTime() < Date.now()) return 'expirado'
  return 'valido'
}

export function Membros() {
  const camp = useCampanha()
  const toast = useToast()
  const [codigo, setCodigo] = useState(null)
  const [remover, setRemover] = useState(null)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const players = camp.membros.filter((m) => m.role === 'player')
  const c = camp.campanha

  async function gerarCodigo(m) {
    setErro('')
    if (!camp.onlineParaEscrita) { toast('Gerar código precisa de conexão.', { tipo: 'erro' }); return }
    setOcupado(true)
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/members/' + m.userId + '/password-reset', { expiresInMinutes: 30, requestId: novoRequestId() })
      setCodigo({ ...r.passwordReset, nome: m.name })
    } catch (err) { setErro(mensagemErro(err)) } finally { setOcupado(false) }
  }
  async function confirmarRemover() {
    if (!remover) return
    if (!camp.onlineParaEscrita) { toast('Remover membro precisa de conexão.', { tipo: 'erro' }); return }
    setOcupado(true); setErro('')
    try {
      await del('/api/campaigns/' + camp.cid + '/members/' + remover.userId)
      toast('Jogador removido. O personagem dele fica na campanha; ele perde o acesso.', { tipo: 'info' })
      setRemover(null)
      await camp.recarregarCampanha()
    } catch (err) { setErro(mensagemErro(err)); setRemover(null) } finally { setOcupado(false) }
  }
  function copiar(texto) {
    try {
      if (navigator.clipboard?.writeText) { navigator.clipboard.writeText(texto).then(() => toast('Copiado.', { tipo: 'sucesso' }), () => toast('Não consegui copiar sozinho. Selecione o texto e copie à mão (Ctrl+C).', { tipo: 'erro' })) ; return }
    } catch { /* ignora */ }
    toast('Não consegui copiar sozinho. Selecione o texto e copie à mão (Ctrl+C).', { tipo: 'erro' })
  }

  if (camp.carregando && !c) return <CampaignShell aba="campanha"><SubCampanha ativo="membros" /><h1 className="ap-h1">Campanha · Membros</h1><EsqueletoLinhas n={5} rotulo="Carregando os membros" /></CampaignShell>

  return (
    <CampaignShell aba="campanha">
      <SubCampanha ativo="membros" />
      <div className="cab-tela">
        <div>
          <p className="ap-kicker">Campanha · só mestre</p>
          <h1 className="ap-h1" tabIndex={-1}>Membros</h1>
          <p className="ap-meta">{camp.membros.length} {camp.membros.length === 1 ? 'membro' : 'membros'} · 1 mestre · {players.length} {players.length === 1 ? 'jogador' : 'jogadores'}</p>
        </div>
        <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/campanha/convites'}>Ir para Convites</Link>
      </div>
      {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: membros guardados no aparelho. Gerar código e remover precisam de conexão.</p> : null}
      {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
      {!players.length ? (
        <div className="ms-cartao">
          <Vazio icone="ficha" titulo="Convide seus jogadores para a mesa" texto="Gere um link de convite e mande no grupo. Quem entra pelo link cria a conta e cai direto na Mesa como Jogador.">
            <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/campanha/convites'}>Ir para Convites</Link>
          </Vazio>
        </div>
      ) : null}
      <ul className="ms-lista membros-lista">
        {camp.membros.map((m) => {
          const eu = m.userId === camp.uid
          const ehgm = m.role === 'gm'
          const personagens = camp.personagens.filter((f) => f.ownerUserId === m.userId).map((f) => f.name)
          return (
            <li key={m.userId} className="ms-lista__linha membro-linha">
              <Avatar nome={m.name} cor={corDe(m.userId)} />
              <span className="ms-lista__principal">
                <span className="ms-lista__titulo">{m.name}{eu ? ' (você)' : ''}</span>
                <span className="ms-lista__meta">{ehgm ? 'Mestre' : 'Jogador'} · desde {dataBR(m.joinedAt)}{personagens.length ? ' · ' + personagens.join(', ') : ''}</span>
              </span>
              <span className="ms-lista__fim membro-acoes">
                {!ehgm ? (
                  <>
                    <button type="button" className="ms-btn ms-btn--secundario" onClick={() => gerarCodigo(m)} disabled={ocupado}><Icon n="chave" s={18} />Código de redefinição</button>
                    <button type="button" className="ms-btn ms-btn--destrutivo" onClick={() => setRemover(m)} disabled={ocupado}>Remover</button>
                  </>
                ) : <Selo tipo="ms-selo--neutro">Mestre</Selo>}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="ap-nota">Remover um jogador: «O personagem dele fica na campanha; ele perde o acesso». O mestre não aparece com «Remover» para si mesmo. O código de redefinição vale 30 min, aparece uma só vez e só para jogadores.</p>

      <Dialogo aberto={!!codigo} titulo="Código de redefinição" onFechar={() => setCodigo(null)} folha>
        {codigo ? (
          <>
            <p className="ms-dialogo__texto">Código de <b>{codigo.nome}</b>: aparece <b>uma só vez</b> e vale até {dataHoraBR(codigo.expiresAt)} (30 min). Mande para o jogador com o link.</p>
            <Campo rotulo="Código (6 caracteres)">
              <input className="ms-campo__entrada codigo-campo" readOnly value={codigo.token} onFocus={(e) => e.target.select()} />
            </Campo>
            <Campo rotulo="Link para o jogador abrir">
              <input className="ms-campo__entrada" readOnly value={window.location.origin + '/redefinir-senha?token=' + encodeURIComponent(codigo.token)} onFocus={(e) => e.target.select()} />
            </Campo>
            <div className="ms-dialogo__acoes">
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => copiar(window.location.origin + '/redefinir-senha?token=' + encodeURIComponent(codigo.token))}><Icon n="copiar" s={18} />Copiar link</button>
              <button type="button" className="ms-btn ms-btn--primario ms-btn--48" onClick={() => setCodigo(null)}>Fechar</button>
            </div>
            <p className="ap-nota">O Mestral não envia e-mail: o código é a única via. Sem código não há como redefinir.</p>
          </>
        ) : null}
      </Dialogo>

      <Dialogo aberto={!!remover} titulo={'Remover ' + (remover?.name || 'jogador') + '?'} onFechar={() => setRemover(null)} folha>
        <p className="ms-dialogo__texto">O jogador <b>{remover?.name}</b> perde o acesso a esta campanha.</p>
        <p className="ms-dialogo__consequencia">O personagem dele fica na campanha. Dá para convidar de novo depois com um link novo.</p>
        <div className="ms-dialogo__acoes">
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setRemover(null)}>Cancelar</button>
          <button type="button" className="ms-btn ms-btn--destrutivo ms-btn--48" onClick={confirmarRemover} disabled={ocupado}>Remover</button>
        </div>
      </Dialogo>
    </CampaignShell>
  )
}

export function Convites() {
  const camp = useCampanha()
  const toast = useToast()
  const [validade, setValidade] = useState('72')
  const [novo, setNovo] = useState(null)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const { dados, carregando, erro: erroLista, recarregar } = useRecurso(() => get('/api/campaigns/' + camp.cid + '/invites'), [camp.cid])
  const lista = (dados?.invites || []).slice().reverse()

  async function gerar() {
    setErro('')
    if (!camp.onlineParaEscrita) { setErro('Gerar convite precisa de conexão.'); return }
    setOcupado(true)
    try {
      const r = await post('/api/campaigns/' + camp.cid + '/invites', { expiresInHours: Number(validade), requestId: novoRequestId() })
      if (r.invite?.token) setNovo({ ...r.invite, validadeH: Number(validade) })
      else { toast('Convite já gerado (retry idempotente) — o token só aparece ao gerar uma vez.', { tipo: 'aviso' }) }
      recarregar()
    } catch (err) { setErro(mensagemErro(err)) } finally { setOcupado(false) }
  }
  async function revogar(inv) {
    setOcupado(true); setErro('')
    try { await del('/api/campaigns/' + camp.cid + '/invites/' + inv.id); toast('Convite revogado.', { tipo: 'info' }); recarregar() }
    catch (err) { setErro(mensagemErro(err)) } finally { setOcupado(false) }
  }
  function copiarLink(link) {
    try {
      if (navigator.clipboard?.writeText) { navigator.clipboard.writeText(link).then(() => toast('Link copiado.', { tipo: 'sucesso' }), () => { toast('Não consegui copiar sozinho. Selecione o link e copie à mão (Ctrl+C).', { tipo: 'erro' }); const el = document.getElementById('invite-link'); if (el) { el.focus(); el.select() } }); return }
    } catch { /* ignora */ }
    toast('Não consegui copiar sozinho. Selecione o link e copie à mão (Ctrl+C).', { tipo: 'erro' })
  }

  if (!camp.onlineParaEscrita) {
    return (
      <CampaignShell aba="campanha">
        <SubCampanha ativo="convites" />
        <p className="ap-kicker">Campanha · só mestre</p>
        <h1 className="ap-h1" tabIndex={-1}>Convites</h1>
        <div className="ms-cartao"><Vazio icone="info" titulo="Convites precisam de conexão" texto="O token do convite só existe no servidor — não fica guardado no aparelho; não dá para gerar nem revogar offline." /></div>
      </CampaignShell>
    )
  }
  const link = novo ? window.location.origin + '/convite/' + novo.token : ''

  return (
    <CampaignShell aba="campanha">
      <SubCampanha ativo="convites" />
      <div className="cab-tela">
        <div>
          <p className="ap-kicker">Campanha · só mestre</p>
          <h1 className="ap-h1" tabIndex={-1}>Convites</h1>
          <p className="ap-meta">Link com prévia pública, papel Jogador e validade. O link aparece <b>uma só vez</b>.</p>
        </div>
      </div>
      {erro ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Não foi possível</p><p className="ms-alerta__texto">{erro}</p></div></div> : null}
      {novo ? (
        <div className="ms-cartao convite-novo" role="status">
          <p className="ap-p"><b><Icon n="alerta" s={18} /> Este link aparece uma só vez aqui — copie agora.</b> Se perder, gere outro.</p>
          <Campo rotulo={'Link de convite · válido por ' + novo.validadeH + ' h (até ' + dataHoraBR(novo.expiresAt) + ')'}>
            <input className="ms-campo__entrada" id="invite-link" readOnly value={link} onFocus={(e) => e.target.select()} />
          </Campo>
          <div className="ms-proximo-passo__acoes">
            <button type="button" className="ms-btn ms-btn--primario" onClick={() => copiarLink(link)}><Icon n="copiar" s={18} />Copiar link</button>
            <a className="ms-btn ms-btn--secundario" href={link} target="_blank" rel="noopener noreferrer">Abrir convite como visitante</a>
          </div>
        </div>
      ) : null}
      <section className="ms-cartao convite-gerar">
        <p className="ap-p"><b>Gerar link de convite</b> — o convite vale para <b>um</b> cadastro novo, como Jogador.</p>
        <details className="form-avancado">
          <summary>Mais opções <small>validade</small></summary>
          <Campo rotulo="Validade">
            <select className="ms-selecao" id="conv-validade" value={validade} onChange={(e) => setValidade(e.target.value)}>
              <option value="1">1 hora</option><option value="24">24 horas</option><option value="72">72 horas (padrão)</option><option value="168">7 dias (168 h)</option>
            </select>
          </Campo>
        </details>
        <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={gerar} disabled={ocupado}><Icon n="mais" s={18} />Gerar link de convite</button>
      </section>
      {carregando ? <EsqueletoLinhas n={4} rotulo="Carregando os convites" />
        : erroLista && !dados ? <BlocoErro titulo="Não consegui carregar os convites." texto="Tente de novo em instantes." onTentar={recarregar} />
          : !lista.length ? (
            <div className="ms-cartao"><Vazio icone="info" titulo="Nenhum convite ainda" texto="Gere um link e mande no grupo da mesa. O padrão é 72 horas, papel Jogador." /></div>
          ) : (
            <ul className="ms-lista">
              {lista.map((inv) => {
                const st = statusConvite(inv)
                const seloSt = st === 'valido' ? <Selo tipo="ms-selo--sucesso">Válido</Selo> : st === 'usado' ? <Selo tipo="ms-selo--neutro">Usado</Selo> : st === 'revogado' ? <Selo tipo="ms-selo--erro">Revogado</Selo> : <Selo tipo="ms-selo--aviso">Expirado</Selo>
                return (
                  <li key={inv.id} className="ms-lista__linha convite-linha">
                    <span className="ms-lista__principal">
                      <span className="ms-lista__titulo"><Icon n="convite" s={16} /> convite {String(inv.id).slice(0, 8)}</span>
                      <span className="ms-lista__meta">criado {dataHoraBR(inv.createdAt)} · expira {dataHoraBR(inv.expiresAt)}{inv.usedAt ? ' · usado ' + dataHoraBR(inv.usedAt) : ''}{inv.revokedAt ? ' · revogado ' + dataHoraBR(inv.revokedAt) : ''}</span>
                    </span>
                    <span className="ms-lista__fim">
                      {seloSt}
                      {st === 'valido' ? <button type="button" className="ms-btn ms-btn--destrutivo" onClick={() => revogar(inv)} disabled={ocupado}>Revogar</button> : null}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
      <p className="ap-nota">O token não é mostrado de novo depois: a lista mostra o código do convite, mas o link completo só sai ao gerar. «Revogar» tira o convite na hora. Convites usados ficam no histórico (sem o link).</p>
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
        <SubCampanha ativo="ajustes" />
        <p className="ap-kicker">Campanha · só mestre</p>
        <h1 className="ap-h1" tabIndex={-1}>Ajustes</h1>
        <div className="ms-cartao"><Vazio icone="info" titulo="Ajustes precisam de conexão" texto="Renomear, arquivar, exportar e excluir são escrita no servidor — o export não fica guardado no aparelho. Nada é enfileirado." /></div>
      </CampaignShell>
    )
  }
  if (!c) return <CampaignShell aba="campanha"><SubCampanha ativo="ajustes" /><h1 className="ap-h1">Campanha · Ajustes</h1><EsqueletoLinhas n={5} rotulo="Carregando os ajustes" /></CampaignShell>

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
      <p className="ap-nota">Tema não é ajuste de campanha: a aparência (Escuro | Claro) é do dispositivo e vive em <Link to={'/c/' + camp.cid + '/ajuda'}>Ajuda → Este dispositivo</Link>.</p>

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
