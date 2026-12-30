import { useEffect, useMemo, useRef, useState } from 'react'
import { CampaignShell, Apontamento, VoltarLink } from '../components/Shells.jsx'
import { Avatar, BlocoErro, Caixa, Campo, EsqueletoLinhas, Icon, Selo, Vazio, corDe, useRecurso, useToast } from '../components/ui.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { navegar } from '../router.js'
import { buscarFicha } from '../ficha/api.js'
import {
  ATTRS, ATTR_ABBR, ATTR_NOME, PERICIAS, CONDICOES, CLASSES, CLASSE_POR_ID, ESPECIES, ESPECIE_POR_ID, ANTECEDENTES, ANTECEDENTE_POR_ID,
  montarFichaTemplate, classeCurta, sinal, pvTexto, estadoMorteTexto,
} from '../ficha/dados.js'
import { api, get, patch, post, put, del, mensagemErro, novoRequestId, ApiError } from '../api.js'

const MAESTRIAS = ['', 'cleave', 'graze', 'nick', 'push', 'sap', 'slow', 'topple', 'vex']

export function FichaNovo() {
  const camp = useCampanha()
  const toast = useToast()
  const [tpl, setTpl] = useState({ nome: '', classeId: '', especieId: '', subespecie: '', antecedenteId: '', pericias: [] })
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState('')
  const [salvando, setSalvando] = useState(false)
  const cl = CLASSE_POR_ID[tpl.classeId]
  const es = ESPECIE_POR_ID[tpl.especieId]
  const bg = ANTECEDENTE_POR_ID[tpl.antecedenteId]

  function mudar(campo, valor) {
    setTpl((t) => {
      const n = { ...t, [campo]: valor }
      if (campo === 'classeId') n.pericias = []
      if (campo === 'especieId') n.subespecie = ''
      return n
    })
    setErros((e) => ({ ...e, [campo]: undefined }))
  }
  function alternarPericia(id, marcado) {
    setTpl((t) => {
      const cl2 = CLASSE_POR_ID[t.classeId]
      if (!cl2) return t
      const tem = t.pericias.includes(id)
      if (marcado && !tem) {
        if (t.pericias.length >= cl2.escolher) return t
        return { ...t, pericias: [...t.pericias, id] }
      }
      if (!marcado && tem) return { ...t, pericias: t.pericias.filter((p) => p !== id) }
      return t
    })
    setErros((e) => ({ ...e, pericias: undefined }))
  }

  function validar() {
    const e = {}
    if (!tpl.nome.trim()) e.nome = 'Dê um nome ao personagem.'
    if (!cl) e.classeId = 'Escolha uma classe.'
    if (!es) e.especieId = 'Escolha uma espécie.'
    if (es && es.subs.length && !tpl.subespecie) e.subespecie = 'Escolha a subespécie de ' + es.nome + '.'
    if (!bg) e.antecedenteId = 'Escolha um antecedente.'
    if (cl && tpl.pericias.length !== cl.escolher) e.pericias = 'Escolha ' + cl.escolher + (cl.escolher === 1 ? ' perícia' : ' perícias') + ' da classe (você marcou ' + tpl.pericias.length + ').'
    setErros(e)
    return Object.keys(e).length === 0
  }

  async function salvar(ev) {
    ev.preventDefault()
    setGeral('')
    if (!validar()) { setGeral('Confira os campos destacados.'); return }
    if (!camp.onlineParaEscrita) { setGeral('Criar personagem precisa de conexão — nada foi salvo.'); return }
    setSalvando(true)
    try {
      const { sheet, pvMax } = montarFichaTemplate(tpl, { nomePersonagem: tpl.nome.trim() })
      const r1 = await post('/api/campaigns/' + camp.cid + '/characters', { name: tpl.nome.trim(), requestId: novoRequestId() })
      const character = r1.character
      let salvo = await put('/api/characters/' + character.id + '/sheet', { sheet })
      // PV inicial = máximo derivado pelo servidor (UX-03): se divergir, grava hp.current = max
      const maxServidor = salvo?.derived?.hp?.max?.value
      if (typeof maxServidor === 'number' && salvo.sheet.hp.current !== maxServidor) {
        const sheet2 = { ...salvo.sheet, hp: { ...salvo.sheet.hp, current: Math.min(999, maxServidor) } }
        salvo = await put('/api/characters/' + character.id + '/sheet', { sheet: sheet2, expectedUpdatedAt: salvo.character.updatedAt })
      }
      await camp.recarregarPersonagens()
      toast('Personagem criado: ' + character.name, { tipo: 'sucesso' })
      navegar('/c/' + camp.cid + '/ficha/' + character.id)
    } catch (err) {
      if (err.code === 'invalid_input' && err.issues?.length) {
        setGeral('O servidor recusou a ficha: ' + err.issues.map((i) => (Array.isArray(i.path) ? i.path.join('.') + ': ' : '') + i.message).join(' · '))
      } else setGeral(mensagemErro(err))
    } finally { setSalvando(false) }
  }

  const contSel = cl ? tpl.pericias.filter((p) => cl.skills.includes(p)).length : 0

  return (
    <CampaignShell aba="ficha">
      <VoltarLink to={'/c/' + camp.cid + '/ficha'}>Ficha</VoltarLink>
      <p className="ap-kicker">5 escolhas · o resto já vem preenchido</p>
      <h1 className="ap-h1" tabIndex={-1}>Criar personagem</h1>
      <p className="ap-meta">Escolha <b>nome, classe, espécie, antecedente e as perícias da classe</b>. Atributos (10 + bônus do antecedente), equipamento inicial, magias e PV = máximo vêm com padrão sensato — e tudo fica editável depois na ficha.</p>
      {geral ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Faltou algo</p><p className="ms-alerta__texto">{geral}</p></div></div> : null}
      {!camp.onlineParaEscrita ? <div className="ms-alerta ms-alerta--aviso" role="status"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Criar personagem precisa de conexão</p><p className="ms-alerta__texto">O personagem é gravado no servidor; nada é enfileirado.</p></div></div> : null}

      <form className="form-col tpl-form" onSubmit={salvar} noValidate>
        <section className="tpl-sec">
          <h2 className="ap-h3">1 · Nome e classe</h2>
          <Campo rotulo="Nome do personagem" erro={erros.nome}>
            <input className="ms-campo__entrada" name="nome" maxLength={80} value={tpl.nome} onChange={(e) => mudar('nome', e.target.value)} placeholder="Ex.: Lira" required aria-invalid={erros.nome ? 'true' : undefined} />
          </Campo>
          <Campo rotulo="Classe" erro={erros.classeId}>
            <select className="ms-selecao" name="classeId" value={tpl.classeId} onChange={(e) => mudar('classeId', e.target.value)} aria-invalid={erros.classeId ? 'true' : undefined}>
              <option value="">Escolha uma classe…</option>
              {CLASSES.map((x) => <option key={x.id} value={x.id}>{x.nome + ' (' + x.pt + ')'}</option>)}
            </select>
          </Campo>
          {cl ? <p className="ap-nota">Dado de vida <b>d{cl.dado}</b> · salvaguardas <b>{cl.saves.map((s) => ATTR_NOME[s]).join(' e ')}</b> · escolha <b>{cl.escolher}</b> {cl.escolher === 1 ? 'perícia' : 'perícias'}{cl.conjura ? ' · conjura com ' + ATTR_NOME[cl.conjura] : ''}.</p> : null}
        </section>
        <section className="tpl-sec">
          <h2 className="ap-h3">2 · Espécie</h2>
          <Campo rotulo="Espécie" erro={erros.especieId}>
            <select className="ms-selecao" name="especieId" value={tpl.especieId} onChange={(e) => mudar('especieId', e.target.value)} aria-invalid={erros.especieId ? 'true' : undefined}>
              <option value="">Escolha uma espécie…</option>
              {ESPECIES.map((x) => <option key={x.id} value={x.id}>{x.nome + ' (' + x.pt + ')'}</option>)}
            </select>
          </Campo>
          {es && es.subs.length ? (
            <Campo rotulo={'Subespécie de ' + es.nome} erro={erros.subespecie}>
              <select className="ms-selecao" name="subespecie" value={tpl.subespecie} onChange={(e) => mudar('subespecie', e.target.value)} aria-invalid={erros.subespecie ? 'true' : undefined}>
                <option value="">Escolha a subespécie…</option>
                {es.subs.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Campo>
          ) : null}
          {es ? <p className="ap-nota">Deslocamento <b>{es.desloc} pés</b>{es.subs.length ? ' · a subespécie aparece em seguida porque ' + es.nome + ' tem escolha.' : ''}</p> : null}
        </section>
        <section className="tpl-sec">
          <h2 className="ap-h3">3 · Antecedente</h2>
          <Campo rotulo="Antecedente" erro={erros.antecedenteId}>
            <select className="ms-selecao" name="antecedenteId" value={tpl.antecedenteId} onChange={(e) => mudar('antecedenteId', e.target.value)} aria-invalid={erros.antecedenteId ? 'true' : undefined}>
              <option value="">Escolha um antecedente…</option>
              {ANTECEDENTES.map((x) => <option key={x.id} value={x.id}>{x.nome + ' (' + x.pt + ')'}</option>)}
            </select>
          </Campo>
          <p className="ap-nota" data-antecedentes="srd">Recorte do SRD 5.2.1: o catálogo traz {ANTECEDENTES.length} antecedentes ({ANTECEDENTES.map((x) => x.nome).join(', ')}).</p>
          {bg ? <p className="ap-nota">Bônus de atributo <b>+2 em {ATTR_NOME[bg.attrs[0]]} e +1 em {ATTR_NOME[bg.attrs[1]]}</b> · talento de origem <b>{bg.feat}</b> · perícias fixas: <b>{bg.skills.map((s) => PERICIAS.find((p) => p.id === s)?.nome).join(', ')}</b>.</p> : null}
        </section>
        <section className="tpl-sec">
          <h2 className="ap-h3">4 · Perícias da classe <small id="tpl-count">{cl ? contSel + ' de ' + cl.escolher + ' escolhidas' : 'escolha a classe primeiro'}</small></h2>
          {erros.pericias ? <span className="ms-campo__erro" role="alert"><Icon n="alerta" s={16} />{erros.pericias}</span> : null}
          {!cl ? <p className="ap-nota">As perícias disponíveis aparecem depois que você escolher a classe.</p> : (
            <div className="tpl-skills">
              {cl.skills.map((sid) => {
                const sk = PERICIAS.find((p) => p.id === sid)
                const on = tpl.pericias.includes(sid)
                return (
                  <Caixa key={sid} rotulo={sk.nome} sub={ATTR_ABBR[sk.attr]} checked={on} name={'per_' + sid} onChange={(v) => alternarPericia(sid, v)} />
                )
              })}
            </div>
          )}
          {bg ? <p className="ap-nota">O antecedente já dá <b>{bg.skills.map((s) => PERICIAS.find((p) => p.id === s)?.nome).join(' e ')}</b> (fixas, somadas às da classe).</p> : null}
        </section>
        <section className="tpl-sec tpl-resumo">
          <h2 className="ap-h3">O que já vem preenchido</h2>
          <ul className="ficha-lista-txt">
            <li>Atributos <b>10</b> + bônus do antecedente{bg ? ' (+2 ' + ATTR_ABBR[bg.attrs[0]] + ', +1 ' + ATTR_ABBR[bg.attrs[1]] + ')' : ''}.</li>
            <li>Salvaguardas e perícias proficientes derivados pelo servidor{cl ? ' (salvaguardas: ' + cl.saves.map((s) => ATTR_ABBR[s]).join(', ') + ')' : ''}.</li>
            <li>PV = máximo do dado de vida{cl ? ' (d' + cl.dado + ' + CON)' : ''}; CA conforme a armadura inicial{cl ? ': ' + cl.caNota : ''}.</li>
            <li>Equipamento inicial{cl ? ': ' + cl.equip : ''}.</li>
            {cl && cl.conjura ? <li>Magias iniciais de conjurador: 2 truques + 2 de nível 1 (editáveis depois).</li> : null}
            <li>Depois de salvar, tudo é editável na ficha (inclusive em «Avançado» no editor).</li>
          </ul>
        </section>
        <button type="submit" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" disabled={salvando || !camp.onlineParaEscrita}>{salvando ? 'Salvando…' : 'Salvar personagem'}</button>
        <a className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" href={'/c/' + camp.cid + '/ficha'}>Cancelar</a>
      </form>
    </CampaignShell>
  )
}

function clone(o) { return JSON.parse(JSON.stringify(o)) }

export function FichaEditar({ fid }) {
  const camp = useCampanha()
  const toast = useToast()
  const { dados, carregando, erro, recarregar, atualizar } = useRecurso(() => buscarFicha(fid, camp.uid), [fid, camp.uid])
  const [form, setForm] = useState(null)
  const [erros, setErros] = useState({})
  const [geral, setGeral] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erroRetrato, setErroRetrato] = useState('')
  const [enviandoRetrato, setEnviandoRetrato] = useState(false)
  const arquivoRef = useRef(null)
  const [novoAtaque, setNovoAtaque] = useState({ name: '', ability: 'str', proficient: true, damageDice: '1d8', damageAbility: 'auto', mastery: '' })
  const [novaMagia, setNovaMagia] = useState({ name: '', level: 0, prepared: false })
  const [novaCaract, setNovaCaract] = useState({ name: '', description: '' })

  useEffect(() => {
    if (!dados?.sheet || form) return
    const sh = dados.sheet
    setForm({
      nome: dados.character.name,
      sheet: clone(sh),
      classeNome: sh.identity.classes[0]?.name || '',
      nivel: sh.identity.classes[0]?.level || 1,
      pvMaxManual: dados.derived.hp.max.origin === 'manual' ? String(dados.derived.hp.max.value) : '',
      caManual: dados.derived.ac.origin === 'manual' ? String(dados.derived.ac.value) : '',
      inventarioTexto: sh.inventory.map((i) => i.name).join('\n'),
    })
  }, [dados, form])

  if (carregando && !dados) {
    return <CampaignShell aba="ficha"><VoltarLink to={'/c/' + camp.cid + '/ficha'}>Fichas</VoltarLink><h1 className="ap-h1">Editar ficha</h1><EsqueletoLinhas n={6} rotulo="Carregando a ficha" /></CampaignShell>
  }
  if ((erro && !dados) || (dados && !(camp.gm || dados.character.ownerUserId === camp.uid))) {
    return (
      <CampaignShell aba="ficha">
        <VoltarLink to={'/c/' + camp.cid + '/ficha'}>Fichas</VoltarLink>
        <h1 className="ap-h1">Editar ficha</h1>
        {erro?.status === 404 || (dados && !(camp.gm || dados.character.ownerUserId === camp.uid)) ? (
          <div className="ms-cartao"><Vazio icone="ficha" titulo="Esta ficha não está aqui" texto="Você só edita as suas fichas (o mestre edita todas)." /></div>
        ) : (
          <BlocoErro titulo="Não consegui abrir a ficha para editar." texto="Tente de novo em instantes." onTentar={recarregar} />
        )}
      </CampaignShell>
    )
  }
  if (!form || !dados) return null
  const { character, sheet, derived } = dados
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setSheet = (fn) => setForm((f) => { const s = clone(f.sheet); fn(s); return { ...f, sheet: s } })
  const foto = character.portraitUploadId ? '/api/uploads/' + character.portraitUploadId : null
  const atualizarServidor = (patchChar, patchSheet) => atualizar((s) => s)

  function validate() {
    const e = {}
    if (!form.nome.trim()) e.nome = 'Dê um nome ao personagem.'
    const n = Number(form.nivel)
    if (!Number.isInteger(n) || n < 1 || n > 20) e.nivel = 'Nível deve ficar entre 1 e 20.'
    for (const [k, nome] of ATTRS) {
      const v = Number(sheet.abilities[k])
      if (!Number.isInteger(v) || v < 1 || v > 30) e['attr_' + k] = nome + ': número inteiro entre 1 e 30.'
    }
    if (form.pvMaxManual !== '' && (!Number.isInteger(Number(form.pvMaxManual)) || Number(form.pvMaxManual) < 1 || Number(form.pvMaxManual) > 999)) e.pvMaxManual = 'PV máximo: 1–999.'
    if (form.caManual !== '' && (!Number.isInteger(Number(form.caManual)) || Number(form.caManual) < 0 || Number(form.caManual) > 50)) e.caManual = 'CA: 0–50.'
    const desl = Number(sheet.identity.speed)
    if (!Number.isInteger(desl) || desl < 0 || desl > 120) e.deslocamento = 'Deslocamento: 0–120 pés.'
    sheet.attacks.forEach((a, i) => {
      if (!a.name.trim()) e['atk_nome_' + i] = 'Nome do ataque obrigatório.'
      if (!/^([1-9]|10)d(4|6|8|10|12)$/.test(a.damageDice)) e['atk_dano_' + i] = 'Dano deve ser Nd4/6/8/10/12 (ex.: 1d8 ou 2d6).'
    })
    sheet.resources.forEach((r, i) => { if (r.used > r.max) e['rec_' + i] = 'Usos não podem exceder o máximo.' })
    setErros(e)
    return Object.keys(e).length === 0
  }

  async function salvar(ev) {
    ev.preventDefault()
    setGeral('')
    if (!validate()) { setGeral('Confira os campos destacados.'); return }
    if (!camp.onlineParaEscrita) { setGeral('Editar ficha precisa de conexão — nada foi enfileirado.'); return }
    setSalvando(true)
    try {
      const sh = clone(sheet)
      sh.identity.classes = [{ ...sh.identity.classes[0], name: form.classeNome || sh.identity.classes[0].name, level: Number(form.nivel) }]
      if (sh.identity.classes.length > 1) sh.identity.classes = [{ ...sh.identity.classes[0], level: Math.max(1, Number(form.nivel) - sh.identity.classes.slice(1).reduce((s, c) => s + c.level, 0)) }, ...sh.identity.classes.slice(1)]
      sh.identity.speed = Number(sh.identity.speed)
      sh.overrides.ac = form.caManual === '' ? null : Number(form.caManual)
      sh.overrides.hpMax = form.pvMaxManual === '' ? null : Number(form.pvMaxManual)
      const nomes = form.inventarioTexto.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 100)
      const armaduras = sh.inventory.filter((i) => i.armor)
      const itens = nomes.map((nome, i) => {
        const existente = sh.inventory.find((x) => x.name === nome && !x.armor)
        return existente || { id: 'inv-' + Date.now().toString(36) + '-' + i, name: nome.slice(0, 80), quantity: 1, weight: 0, equipped: false, notes: '', armor: null }
      })
      sh.inventory = [...itens, ...armaduras].slice(0, 100)

      let esperado = character.updatedAt
      if (form.nome.trim() !== character.name) {
        const r = await patch('/api/characters/' + fid, { name: form.nome.trim(), expectedUpdatedAt: esperado })
        esperado = r.character?.updatedAt || esperado
      }
      const salvo = await put('/api/characters/' + fid + '/sheet', { sheet: sh, expectedUpdatedAt: esperado })
      atualizar({ dados: { character: salvo.character, sheet: salvo.sheet, derived: salvo.derived, cachedAt: null }, carregando: false, erro: null, cachedAt: null })
      setForm(null)
      await camp.recarregarPersonagens()
      camp.recarregarCombate()
      toast('Ficha salva.', { tipo: 'sucesso' })
    } catch (err) {
      if (err.code === 'conflict') {
        setGeral('Alguém salvou esta ficha antes de você. Recarregando a versão atual…')
        setForm(null); recarregar()
      } else if (err.code === 'invalid_input' && err.issues?.length) {
        setGeral('O servidor recusou a ficha: ' + err.issues.map((i) => (Array.isArray(i.path) ? i.path.join('.') + ': ' : '') + i.message).join(' · '))
      } else setGeral(mensagemErro(err))
    } finally { setSalvando(false) }
  }

  async function enviarRetrato(arquivo) {
    setErroRetrato('')
    if (!arquivo) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(arquivo.type)) { setErroRetrato('Formato não aceito. Use PNG, JPEG ou WebP.'); return }
    if (arquivo.size > 2 * 1024 * 1024) { setErroRetrato('A imagem passa de 2 MiB. Escolha uma menor.'); return }
    if (!camp.onlineParaEscrita) { setErroRetrato('Trocar retrato precisa de conexão (não entra na fila).'); return }
    setEnviandoRetrato(true)
    try {
      const fd = new FormData()
      fd.append('image', arquivo)
      const r = await api('/api/campaigns/' + camp.cid + '/characters/' + fid + '/portrait', { method: 'POST', body: fd })
      atualizar((s) => ({ ...s, dados: { ...s.dados, character: { ...s.dados.character, portraitUploadId: r.data.portraitUploadId } } }))
      await camp.recarregarPersonagens()
      toast('Retrato atualizado.', { tipo: 'sucesso' })
    } catch (err) {
      setErroRetrato(err.code === 'payload_too_large' ? 'A imagem passa de 2 MiB. Escolha uma menor.' : mensagemErro(err))
    } finally { setEnviandoRetrato(false); if (arquivoRef.current) arquivoRef.current.value = '' }
  }

  async function removerRetrato() {
    setErroRetrato('')
    if (!camp.onlineParaEscrita) { setErroRetrato('Remover retrato precisa de conexão.'); return }
    setEnviandoRetrato(true)
    try {
      await del('/api/campaigns/' + camp.cid + '/characters/' + fid + '/portrait')
      atualizar((s) => ({ ...s, dados: { ...s.dados, character: { ...s.dados.character, portraitUploadId: null } } }))
      await camp.recarregarPersonagens()
      toast('Retrato removido.', { tipo: 'info' })
    } catch (err) { setErroRetrato(mensagemErro(err)) } finally { setEnviandoRetrato(false) }
  }

  function addAtaque() {
    if (!novoAtaque.name.trim()) return
    setSheet((s) => { s.attacks = [...s.attacks, { id: 'atk-' + Date.now().toString(36), name: novoAtaque.name.trim().slice(0, 80), ability: novoAtaque.ability, proficient: novoAtaque.proficient, damageDice: novoAtaque.damageDice.trim(), damageAbility: 'auto', attackBonusOverride: null, damageBonusOverride: null, mastery: novoAtaque.mastery || null, notes: '' }].slice(0, 20) })
    setNovoAtaque({ name: '', ability: 'str', proficient: true, damageDice: '1d8', damageAbility: 'auto', mastery: '' })
  }

  const nivelTotal = sheet.identity.classes.reduce((s, c) => s + c.level, 0)

  return (
    <CampaignShell aba="ficha">
      <VoltarLink to={'/c/' + camp.cid + '/ficha/' + fid}>Ficha de {character.name}</VoltarLink>
      <p className="ap-kicker">Editar ficha · dono e mestre</p>
      <h1 className="ap-h1" tabIndex={-1}>Editar {character.name}</h1>
      {!camp.onlineParaEscrita ? <div className="ms-alerta ms-alerta--aviso" role="status"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Editar ficha precisa de conexão</p><p className="ms-alerta__texto">O rascunho fica nesta tela enquanto você não sair; nada é enfileirado.</p></div></div> : null}
      {geral ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Confira os campos</p><p className="ms-alerta__texto">{geral}</p></div></div> : null}

      <form className="form-col" onSubmit={salvar} noValidate>
        <section className="tpl-sec">
          <h2 className="ap-h3">Retrato</h2>
          <div className="ficha-retrato">
            <span className={'ms-participante ms-participante--' + corDe(character.ownerUserId)}>
              <Avatar nome={form.nome || character.name} cor={corDe(character.ownerUserId)} retrato={foto} tamanho="56" />
            </span>
            <div className="ficha-retrato__acoes">
              <Campo rotulo="Trocar retrato" opc="(PNG, JPEG ou WebP · até 2 MiB)" erro={erroRetrato}>
                <input className="ms-campo__entrada" type="file" id="retrato-arquivo" name="retratoArquivo" accept="image/png,image/jpeg,image/webp" ref={arquivoRef} onChange={(e) => enviarRetrato(e.target.files?.[0])} disabled={enviandoRetrato} />
              </Campo>
              {foto ? <button type="button" className="ms-btn ms-btn--terciario" onClick={removerRetrato} disabled={enviandoRetrato}>Remover retrato</button> : null}
            </div>
          </div>
          <p className="ap-nota">Sem retrato, o avatar mostra a inicial do personagem. A imagem fica guardada no servidor, é visível só para a mesa e some junto com o personagem.</p>
        </section>

        <section className="tpl-sec">
          <h2 className="ap-h3">Identidade</h2>
          <Campo rotulo="Nome" erro={erros.nome}>
            <input className="ms-campo__entrada" name="nome" maxLength={80} value={form.nome} onChange={(e) => set({ nome: e.target.value })} required />
          </Campo>
          <div className="form-grade2">
            <Campo rotulo="Classe">
              <select className="ms-selecao" name="classeNome" value={form.classeNome} onChange={(e) => set({ classeNome: e.target.value })}>
                <option value="">—</option>
                {CLASSES.map((c) => <option key={c.id} value={c.nome}>{c.nome + ' (' + c.pt + ')'}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Nível" erro={erros.nivel} dica={nivelTotal > 1 ? 'Nível total da ficha: ' + nivelTotal : undefined}>
              <input className="ms-campo__entrada" name="nivel" type="number" min="1" max="20" value={form.nivel} onChange={(e) => set({ nivel: e.target.value })} />
            </Campo>
            <Campo rotulo="Espécie">
              <input className="ms-campo__entrada" name="especie" maxLength={80} value={sheet.identity.species} onChange={(e) => setSheet((s) => { s.identity.species = e.target.value })} />
            </Campo>
            <Campo rotulo="Antecedente">
              <input className="ms-campo__entrada" name="antecedente" maxLength={80} value={sheet.identity.background.name} onChange={(e) => setSheet((s) => { s.identity.background.name = e.target.value })} />
            </Campo>
          </div>
        </section>

        <section className="tpl-sec">
          <h2 className="ap-h3">Combate</h2>
          <div className="form-grade3">
            <Campo rotulo="PV máximo" opc="(vazio = calculado)" erro={erros.pvMaxManual}>
              <input className="ms-campo__entrada" name="pvMaxManual" type="number" min="1" max="999" value={form.pvMaxManual} onChange={(e) => set({ pvMaxManual: e.target.value })} placeholder={String(derived.hp.max.value)} />
            </Campo>
            <Campo rotulo="CA" opc="(vazio = calculada)" erro={erros.caManual}>
              <input className="ms-campo__entrada" name="caManual" type="number" min="0" max="50" value={form.caManual} onChange={(e) => set({ caManual: e.target.value })} placeholder={String(derived.ac.value)} />
            </Campo>
            <Campo rotulo="Deslocamento (pés)" erro={erros.deslocamento}>
              <input className="ms-campo__entrada" name="deslocamento" type="number" min="0" max="120" value={sheet.identity.speed} onChange={(e) => setSheet((s) => { s.identity.speed = Number(e.target.value) })} />
            </Campo>
          </div>
          <p className="ap-nota">O PV atual não muda aqui — dano e cura são na folha <b>Cuidar · PV</b> (no servidor, com as regras de morte). Preencher a CA ou o PV máximo à mão marca o selo <b>Manual</b> na folha (ajuste à mão prevalece sobre o cálculo).</p>
        </section>

        <section className="tpl-sec">
          <h2 className="ap-h3">Atributos</h2>
          <div className="form-grade3">
            {ATTRS.map(([k, nome]) => (
              <Campo key={k} rotulo={nome} erro={erros['attr_' + k]}>
                <input className="ms-campo__entrada" name={'attr_' + k} type="number" min="1" max="30" value={sheet.abilities[k]} onChange={(e) => setSheet((s) => { s.abilities[k] = Number(e.target.value) })} />
              </Campo>
            ))}
          </div>
        </section>

        <section className="tpl-sec">
          <h2 className="ap-h3">Salvaguardas proficientes</h2>
          <div className="tpl-skills tpl-skills--curto">
            {ATTRS.map(([k, nome]) => (
              <Caixa key={k} rotulo={nome} checked={sheet.proficiencies.saves[k]} onChange={(v) => setSheet((s) => { s.proficiencies.saves[k] = v })} name={'save_' + k} />
            ))}
          </div>
        </section>

        <section className="tpl-sec">
          <h2 className="ap-h3">Perícias proficientes <small>18</small></h2>
          <div className="tpl-skills">
            {PERICIAS.map((p) => {
              const v = sheet.proficiencies.skills[p.id]
              return (
                <label key={p.id} className="ms-campo ficha-pericia-nivel">
                  <span className="ms-campo__rotulo">{p.nome} <span className="ms-campo__opc">{ATTR_ABBR[p.attr]}</span></span>
                  <select className="ms-selecao" name={'skill_' + p.id} value={v} onChange={(e) => setSheet((s) => { s.proficiencies.skills[p.id] = e.target.value })}>
                    <option value="none">—</option>
                    <option value="proficient">Proficiente</option>
                    <option value="expertise">Especialista (2×)</option>
                  </select>
                </label>
              )
            })}
          </div>
        </section>

        <section className="tpl-sec">
          <h2 className="ap-h3">Ataques</h2>
          {sheet.attacks.map((a, i) => (
            <div className="atk-ed" key={a.id}>
              <div className="form-grade3">
                <Campo rotulo="Nome" erro={erros['atk_nome_' + i]}>
                  <input className="ms-campo__entrada" name={'atk_nome_' + i} value={a.name} onChange={(e) => setSheet((s) => { s.attacks[i].name = e.target.value })} maxLength={80} />
                </Campo>
                <Campo rotulo="Dano" erro={erros['atk_dano_' + i]} dica="Nd4/6/8/10/12">
                  <input className="ms-campo__entrada" name={'atk_dano_' + i} value={a.damageDice} onChange={(e) => setSheet((s) => { s.attacks[i].damageDice = e.target.value.trim() })} />
                </Campo>
                <Campo rotulo="Atributo">
                  <select className="ms-selecao" name={'atk_attr_' + i} value={a.ability} onChange={(e) => setSheet((s) => { s.attacks[i].ability = e.target.value })}>
                    {ATTRS.map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}
                  </select>
                </Campo>
                <Campo rotulo="Proficiente">
                  <select className="ms-selecao" name={'atk_prof_' + i} value={a.proficient ? '1' : '0'} onChange={(e) => setSheet((s) => { s.attacks[i].proficient = e.target.value === '1' })}>
                    <option value="1">Sim</option><option value="0">Não</option>
                  </select>
                </Campo>
                <Campo rotulo="Bônus de dano">
                  <select className="ms-selecao" name={'atk_dmgattr_' + i} value={a.damageAbility} onChange={(e) => setSheet((s) => { s.attacks[i].damageAbility = e.target.value })}>
                    <option value="auto">Automático (atributo)</option><option value="none">Sem bônus</option>
                    {ATTRS.map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}
                  </select>
                </Campo>
                <Campo rotulo="Maestria">
                  <select className="ms-selecao" name={'atk_maestria_' + i} value={a.mastery || ''} onChange={(e) => setSheet((s) => { s.attacks[i].mastery = e.target.value || null })}>
                    {MAESTRIAS.map((m) => <option key={m} value={m}>{m || '—'}</option>)}
                  </select>
                </Campo>
              </div>
              <button type="button" className="ms-btn ms-btn--terciario" onClick={() => setSheet((s) => { s.attacks.splice(i, 1) })}>Remover este ataque</button>
            </div>
          ))}
          <div className="atk-ed">
            <p className="ms-campo__rotulo">Novo ataque (opcional)</p>
            <div className="form-grade3">
              <Campo rotulo="Nome"><input className="ms-campo__entrada" value={novoAtaque.name} onChange={(e) => setNovoAtaque((a) => ({ ...a, name: e.target.value }))} placeholder="Ex.: Machado" /></Campo>
              <Campo rotulo="Dano"><input className="ms-campo__entrada" value={novoAtaque.damageDice} onChange={(e) => setNovoAtaque((a) => ({ ...a, damageDice: e.target.value }))} placeholder="1d8" /></Campo>
              <Campo rotulo="Atributo">
                <select className="ms-selecao" value={novoAtaque.ability} onChange={(e) => setNovoAtaque((a) => ({ ...a, ability: e.target.value }))}>
                  {ATTRS.map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}
                </select>
              </Campo>
            </div>
            <button type="button" className="ms-btn ms-btn--secundario" onClick={addAtaque} disabled={!novoAtaque.name.trim()}><Icon n="mais" s={18} />Adicionar ataque</button>
          </div>
        </section>

        <details className="form-avancado">
          <summary>Avançado <small>magias, traços, inventário, notas</small></summary>
          <div className="form-grade2">
            <Campo rotulo="Conjuração · habilidade">
              <select className="ms-selecao" name="mag_hab" value={sheet.spellcasting.ability} onChange={(e) => setSheet((s) => { s.spellcasting.ability = e.target.value })}>
                <option value="none">Não conjura</option>
                {ATTRS.map(([k, nome]) => <option key={k} value={k}>{nome}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Espaços de nível 1 usados" dica={'Máximo: ' + (derived.spellcasting?.slots?.[0]?.max ?? 0)}>
              <input className="ms-campo__entrada" name="mag_espacos" type="number" min="0" max="9" value={sheet.spellcasting.slotsUsed['1'] ?? 0} onChange={(e) => setSheet((s) => { s.spellcasting.slotsUsed['1'] = Math.max(0, Math.min(9, Number(e.target.value) || 0)) })} />
            </Campo>
          </div>
          <div className="ficha-chips">
            {sheet.spellcasting.spells.map((sp, i) => (
              <span key={sp.id} className="ficha-chip ficha-chip--magia">
                {sp.level === 0 ? 'Truque' : 'Nível ' + sp.level} · {sp.name}{sp.prepared ? ' (preparada)' : ''}
                <button type="button" aria-label={'Remover magia ' + sp.name} onClick={() => setSheet((s) => { s.spellcasting.spells.splice(i, 1) })}><Icon n="x" s={16} /></button>
              </span>
            ))}
          </div>
          <div className="form-grade3">
            <Campo rotulo="Nova magia"><input className="ms-campo__entrada" value={novaMagia.name} onChange={(e) => setNovaMagia((m) => ({ ...m, name: e.target.value }))} placeholder="Ex.: Shield" /></Campo>
            <Campo rotulo="Nível (0 = truque)">
              <input className="ms-campo__entrada" type="number" min="0" max="9" value={novaMagia.level} onChange={(e) => setNovaMagia((m) => ({ ...m, level: Math.max(0, Math.min(9, Number(e.target.value) || 0)) }))} />
            </Campo>
            <Campo rotulo="Preparada">
              <select className="ms-selecao" value={novaMagia.prepared ? '1' : '0'} onChange={(e) => setNovaMagia((m) => ({ ...m, prepared: e.target.value === '1' }))} disabled={novaMagia.level === 0}>
                <option value="1">Sim</option><option value="0">Não</option>
              </select>
            </Campo>
          </div>
          <button type="button" className="ms-btn ms-btn--secundario" disabled={!novaMagia.name.trim()} onClick={() => {
            setSheet((s) => { s.spellcasting.spells.push({ id: 'spell-' + Date.now().toString(36), name: novaMagia.name.trim().slice(0, 80), level: novaMagia.level, prepared: novaMagia.level === 0 ? false : novaMagia.prepared, notes: '' }) })
            setNovaMagia({ name: '', level: 0, prepared: false })
          }}><Icon n="mais" s={18} />Adicionar magia</button>

          <div className="form-grade2">
            <Campo rotulo="Concentração · ativa">
              <select className="ms-selecao" value={sheet.concentration.active ? '1' : '0'} onChange={(e) => setSheet((s) => { s.concentration.active = e.target.value === '1'; if (!s.concentration.active) s.concentration.spell = '' })}>
                <option value="0">Não</option><option value="1">Sim</option>
              </select>
            </Campo>
            <Campo rotulo="Concentração · magia">
              <input className="ms-campo__entrada" maxLength={80} value={sheet.concentration.spell} onChange={(e) => setSheet((s) => { s.concentration.spell = e.target.value })} placeholder="Ex.: Bênção" />
            </Campo>
          </div>

          <p className="ms-campo__rotulo">Condições da ficha</p>
          <div className="tpl-skills">
            {CONDICOES.map((c) => (
              <Caixa key={c.id} rotulo={c.nome} checked={sheet.conditions.includes(c.id)} onChange={(v) => setSheet((s) => {
                if (v) { if (!s.conditions.includes(c.id) && s.conditions.length < 14) s.conditions.push(c.id) } else s.conditions = s.conditions.filter((x) => x !== c.id)
              })} />
            ))}
          </div>

          <p className="ms-campo__rotulo">Traços e características</p>
          <ul className="ficha-lista-txt">
            {sheet.features.map((f, i) => (
              <li key={f.id}>{f.name}{f.description ? ' — ' + f.description : ''}{' '}<button type="button" className="ms-btn ms-btn--terciario" aria-label={'Remover traço ' + f.name} onClick={() => setSheet((s) => { s.features.splice(i, 1) })}><Icon n="x" s={16} /></button></li>
            ))}
          </ul>
          <div className="form-grade2">
            <Campo rotulo="Novo traço · nome"><input className="ms-campo__entrada" maxLength={80} value={novaCaract.name} onChange={(e) => setNovaCaract((c) => ({ ...c, name: e.target.value }))} /></Campo>
            <Campo rotulo="Novo traço · descrição"><input className="ms-campo__entrada" value={novaCaract.description} onChange={(e) => setNovaCaract((c) => ({ ...c, description: e.target.value }))} /></Campo>
          </div>
          <button type="button" className="ms-btn ms-btn--secundario" disabled={!novaCaract.name.trim()} onClick={() => {
            setSheet((s) => { s.features.push({ id: 'feat-' + Date.now().toString(36), name: novaCaract.name.trim().slice(0, 80), description: novaCaract.description.slice(0, 2000) }) })
            setNovaCaract({ name: '', description: '' })
          }}><Icon n="mais" s={18} />Adicionar traço</button>

          <Campo rotulo="Equipamento" opc="(um item por linha)">
            <textarea className="ms-campo__entrada ms-area" name="inventario" rows={3} value={form.inventarioTexto} onChange={(e) => set({ inventarioTexto: e.target.value })} />
          </Campo>
          <Campo rotulo="Notas do personagem">
            <textarea className="ms-campo__entrada ms-area" name="notas" rows={3} maxLength={4000} value={sheet.notes} onChange={(e) => setSheet((s) => { s.notes = e.target.value })} />
          </Campo>
        </details>

        <div className="form-acoes">
          <button type="submit" className="ms-btn ms-btn--primario ms-btn--48" disabled={salvando || !camp.onlineParaEscrita}>{salvando ? 'Salvando…' : 'Salvar ficha'}</button>
          <a className="ms-btn ms-btn--secundario ms-btn--48" href={'/c/' + camp.cid + '/ficha/' + fid}>Cancelar</a>
        </div>
      </form>
    </CampaignShell>
  )
}