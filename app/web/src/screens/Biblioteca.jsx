import { Fragment, useEffect, useId, useMemo, useState } from 'react'
import { CampaignShell, Apontamento, VoltarLink } from '../components/Shells.jsx'
import { BlocoErro, Caixa, Campo, Dialogo, EsqueletoLinhas, Icon, Selo, SubAbas, Vazio, useRecurso, useToast } from '../components/ui.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { navegar } from '../router.js'
import { get, post, put, patch, del, mensagemErro, novoRequestId } from '../api.js'
import { CAMPOS_NPC, CAMPO_ROTULO, CAMPOS_UTEIS, ATTRS } from '../ficha/dados.js'
import { Link } from '../components/ui.jsx'
import { lerTraducoes, definirTraducoes, assinarTraducoes } from '../traducoes.js'

function SubBiblioteca({ ativo }) {
  const camp = useCampanha()
  const itens = [
    { id: 'catalogo', nome: 'Catálogo', href: '/c/' + camp.cid + '/biblioteca' },
    { id: 'npcs', nome: 'NPCs da mesa', href: '/c/' + camp.cid + '/biblioteca/npcs-da-mesa' },
  ]
  if (camp.gm) itens.push({ id: 'minha', nome: 'Minha biblioteca', href: '/c/' + camp.cid + '/biblioteca/minha' })
  return <SubAbas grupo="Biblioteca" ativo={ativo} itens={itens} />
}

function textoNpc(valor) {
  if (valor == null || valor === '') return ''
  if (Array.isArray(valor)) {
    if (valor.length && typeof valor[0] === 'object') return valor.map((v) => (v.name ? v.name + (v.description ? ': ' + v.description : '') : JSON.stringify(v))).join('\n')
    return valor.join(', ')
  }
  if (typeof valor === 'object') {
    if ('str' in valor) return ATTRS.map(([k, , ab]) => ab + ' ' + valor[k]).join(' · ')
    return JSON.stringify(valor)
  }
  return String(valor)
}

/* BETA-J4-01: a API devolve { statblock: { id, name, statblock: { ac, hp, abilities, … }, createdAt, updatedAt } }.
   O documento do NPC (CA/PV/atributos/etc.) é o `statblock` interno; o objeto externo é o registro. */
function docDoNpc(dados) {
  const s = dados?.statblock
  if (!s) return null
  if (s.statblock && typeof s.statblock === 'object') {
    return { ...s.statblock, id: s.id, name: s.name || s.statblock.name || '', createdAt: s.createdAt, updatedAt: s.updatedAt }
  }
  return s
}

function CamposNpc({ npc, campos }) {
  const linhas = []
  for (const k of campos) {
    if (k === 'name' || k === 'description') continue
    const v = npc[k]
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue
    if (k === 'tags') {
      linhas.push(<div key={k}><dt>{CAMPO_ROTULO[k] || k}</dt><dd>{v.map((t, i) => <Fragment key={t}>{i > 0 ? ' ' : null}<span className="ficha-chip">{t}</span></Fragment>)}</dd></div>)
    } else if (Array.isArray(v) && v.length && typeof v[0] === 'object') {
      linhas.push(<div key={k}><dt>{CAMPO_ROTULO[k] || k}</dt><dd>{v.map((it, i) => <div key={i}><b>{it.name}</b>{it.description ? ' — ' + it.description : ''}</div>)}</dd></div>)
    } else {
      linhas.push(<div key={k}><dt>{CAMPO_ROTULO[k] || k}</dt><dd className={k === 'spellcasting' ? 'nota-pre' : undefined}>{textoNpc(v)}</dd></div>)
    }
  }
  return <dl className="npc-dl">{linhas}</dl>
}

function valCa(record) {
  const ac = record?.armor_class ?? record?.ac
  if (typeof ac === 'number') return ac
  if (Array.isArray(ac) && ac.length) return ac[0].value ?? ac[0].ac ?? '—'
  if (ac && typeof ac === 'object') return ac.value ?? ac.ac ?? '—'
  return '—'
}
function valDesloc(record) {
  const sp = record?.speed
  if (!sp) return '—'
  if (typeof sp === 'string') return sp
  if (typeof sp === 'object') return Object.entries(sp).map(([k, v]) => (k === 'walk' ? v : k + ' ' + v)).join(', ')
  return String(sp)
}
/* FIX-TEXTSRD · REV42-07 — o «Ver original em inglês» (textoSrd) só conhecia o
   statblock de monstro e a prosa solta (`description`/`desc`). As 5 categorias
   novas do catálogo (fase 8) caíam no ramo errado: `subclasses` saía só com
   `description` (sem `summary` nem `features[]`); `subspecies`/`species`, por
   terem array `traits[]`, entravam no ramo monstro («AC — · HP — · Speed —»);
   `classes`/`backgrounds` despejavam o JSON cru do snapshot. Aqui cada uma
   ganha um ramo próprio, em texto EN conciso (sem JSON, sem statblock falso).
   O cartão PT (`blocosPt`) continua sendo o apoio de leitura; nada aqui o
   substitui nem traduz — é o original em inglês. */
function nomeRef(v) {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return v.map(nomeRef).filter(Boolean).join(', ')
  if (typeof v === 'object') return v.name || v.desc || ''
  return String(v)
}

function textoLegivel(v) {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return v.map(textoLegivel).filter(Boolean).join('\n')
  if (typeof v === 'object') {
    if (typeof v.desc === 'string') return v.desc
    if (typeof v.description === 'string') return v.description
    if (v.name) return v.name
  }
  return ''
}

/* Bloco no estilo do statblock: linha em branco, título, `- item` por linha. */
function blocoLinhas(linhas, titulo, itens, paraLinha) {
  const out = (Array.isArray(itens) ? itens : []).map(paraLinha).filter(Boolean)
  if (!out.length) return
  if (linhas.length && linhas[linhas.length - 1] !== '') linhas.push('')
  linhas.push(titulo)
  for (const l of out) linhas.push('- ' + l)
}

function linhaTrait(t) {
  if (typeof t === 'string') return t
  if (!t || typeof t !== 'object') return ''
  const desc = textoLegivel(t.description || t.desc)
  return (t.name || '') + (t.level != null ? ' (Level ' + t.level + ')' : '') + (desc ? (t.name ? '. ' : '') + desc : '')
}

/* Equipamento inicial em texto legível: `equipment_options[].desc` (snapshot
   2024, backgrounds/classes), `starting_equipment_options[].desc` (classes),
   `starting_equipment[{ quantity, equipment: { name } }]` e `equipment[]`
   (formas antigas 2014). Nunca o objeto `from`/`options_array` cru. */
function linhasEquip(record) {
  const out = []
  const opts = Array.isArray(record.equipment_options)
    ? record.equipment_options
    : (Array.isArray(record.starting_equipment_options) ? record.starting_equipment_options : [])
  for (const o of opts) {
    const t = textoLegivel(o)
    if (t) out.push(t)
  }
  const se = Array.isArray(record.starting_equipment) ? record.starting_equipment : []
  for (const it of se) {
    const nome = it?.equipment?.name || it?.name
    if (nome) out.push((it.quantity && it.quantity > 1 ? it.quantity + ' × ' : '') + nome)
  }
  if (out.length) return out
  if (typeof record.equipment === 'string' && record.equipment) return [record.equipment]
  if (Array.isArray(record.equipment)) return record.equipment.map(textoLegivel).filter(Boolean)
  return out
}

/* subclasses → `Name — Class` + summary (tagline) + description + Features[] */
function textoSubclasse(r) {
  const linhas = []
  const classe = nomeRef(r.class)
  if (r.name) linhas.push(r.name + (classe ? ' — ' + classe : ''))
  if (r.summary) linhas.push(r.summary)
  for (const campo of ['description', 'desc']) {
    const t = textoLegivel(r[campo])
    if (t) linhas.push('', t)
  }
  blocoLinhas(linhas, 'Features', r.features, (f) => {
    if (typeof f === 'string') return f
    if (!f || typeof f !== 'object') return ''
    const desc = textoLegivel(f.description || f.desc)
    return (f.name || '') + (f.level != null ? ' (Level ' + f.level + ')' : '') + (desc ? (f.name ? '. ' : '') + desc : '')
  })
  return linhas.join('\n')
}

/* subspecies → ramo próprio: sem AC/HP/Speed (não é monstro); `traits[]` são
   referências (index/name/level) — lista de traços, não linha de statblock. */
function textoSubespecie(r) {
  const linhas = []
  const cab = [nomeRef(r.species), nomeRef(r.damage_type)].filter(Boolean).join(' · ')
  if (r.name) linhas.push(r.name + (cab ? ' — ' + cab : ''))
  for (const campo of ['description', 'desc']) {
    const t = textoLegivel(r[campo])
    if (t) linhas.push('', t)
  }
  blocoLinhas(linhas, 'Traits', r.traits, linhaTrait)
  return linhas.join('\n')
}

/* species → mesma correção de ramo (o registro também tem `traits[]`): tipo,
   tamanho, deslocamento, traços e as subespécies referenciadas. */
function textoEspecie(r) {
  const linhas = []
  const cab = [r.type, r.size].filter(Boolean).join(', ')
  if (r.name) linhas.push(r.name + (cab ? ' — ' + cab : ''))
  if (r.speed != null) linhas.push('Speed ' + (typeof r.speed === 'number' ? r.speed + ' ft.' : textoLegivel(r.speed)))
  if (r.size_options?.desc) linhas.push('Size: ' + textoLegivel(r.size_options))
  for (const campo of ['description', 'desc']) {
    const t = textoLegivel(r[campo])
    if (t) linhas.push('', t)
  }
  blocoLinhas(linhas, 'Traits', r.traits, linhaTrait)
  blocoLinhas(linhas, 'Subspecies', r.subspecies, nomeRef)
  return linhas.join('\n')
}

/* classes → cabeçalho mecânico (dado de vida, habilidade primária), description
   quando houver, proficiências, escolhas, equipamento inicial e spellcasting
   (`info[].desc[]`). `class_levels`/`multi_classing` ficam de fora (concise). */
function textoClasse(r) {
  const linhas = []
  const cab = []
  if (r.hit_die != null) cab.push('d' + r.hit_die + ' Hit Die')
  const pa = r.primary_ability?.desc || nomeRef(r.primary_ability)
  if (pa) cab.push('Primary Ability: ' + pa)
  if (r.name) linhas.push(r.name + (cab.length ? ' — ' + cab.join(' · ') : ''))
  for (const campo of ['description', 'desc']) {
    const t = textoLegivel(r[campo])
    if (t) linhas.push('', t)
  }
  const st = [...new Set((Array.isArray(r.saving_throws) ? r.saving_throws : []).map(nomeRef).filter(Boolean))]
  const profs = (Array.isArray(r.proficiencies) ? r.proficiencies : [])
    .map(nomeRef)
    .filter(Boolean)
    .filter((n) => !(/Saving Throw:/i.test(n) && st.length))
  const campos = []
  if (profs.length) campos.push('Proficiencies: ' + profs.join(', '))
  if (st.length) campos.push('Saving Throws: ' + st.join(', '))
  if (campos.length) linhas.push('', ...campos)
  blocoLinhas(linhas, 'Proficiency Choices', r.proficiency_choices, textoLegivel)
  const equip = linhasEquip(r)
  if (equip.length) blocoLinhas(linhas, 'Starting Equipment', equip, (x) => x)
  const sp = r.spellcasting
  if (sp && typeof sp === 'object') {
    const hab = nomeRef(sp.spellcasting_ability)
    const infos = Array.isArray(sp.info) ? sp.info : []
    const out = infos.map((i) => {
      if (typeof i === 'string') return i
      if (!i || typeof i !== 'object') return ''
      const descs = Array.isArray(i.desc) ? i.desc.map(textoLegivel).filter(Boolean) : [textoLegivel(i.desc)].filter(Boolean)
      const corpo = descs.join('\n')
      return (i.name || '') + (corpo ? (i.name ? '. ' : '') + corpo : '')
    })
    if (out.length) blocoLinhas(linhas, 'Spellcasting' + (hab ? ' (' + hab + ')' : ''), out, (x) => x)
  }
  return linhas.join('\n')
}

/* backgrounds → `ability_scores`, `feat`, proficiências (2024: `proficiencies`
   como «Skill: …»/«Tool: …»; 2014: `skill_proficiencies`/`tool_proficiency`),
   escolhas e `equipment_options`/`equipment`. */
function textoAntecedente(r) {
  const linhas = []
  if (r.name) linhas.push(r.name)
  for (const campo of ['description', 'desc']) {
    const t = textoLegivel(r[campo])
    if (t) linhas.push('', t)
  }
  const campos = []
  const hab = Array.isArray(r.ability_scores)
    ? r.ability_scores.map(nomeRef).filter(Boolean)
    : (r.ability_scores && typeof r.ability_scores === 'object'
      ? Object.entries(r.ability_scores).filter(([, v]) => v).map(([k, v]) => k.toUpperCase() + (typeof v === 'number' ? ' +' + v : ''))
      : [])
  if (hab.length) campos.push('Ability Scores: ' + hab.join(', '))
  const feat = r.feat && typeof r.feat === 'object'
    ? (r.feat.name || '') + (r.feat.note ? ' (' + r.feat.note + ')' : '')
    : textoLegivel(r.feat)
  if (feat) campos.push('Feat: ' + feat)
  const skills = []
  const tools = []
  const outras = []
  for (const p of (Array.isArray(r.proficiencies) ? r.proficiencies : [])) {
    const n = nomeRef(p)
    if (!n) continue
    if (/^Skill:\s*/i.test(n)) skills.push(n.replace(/^Skill:\s*/i, ''))
    else if (/^Tool:\s*/i.test(n)) tools.push(n.replace(/^Tool:\s*/i, ''))
    else outras.push(n)
  }
  if (Array.isArray(r.skill_proficiencies)) {
    for (const s of r.skill_proficiencies) if (typeof s === 'string' && s) skills.push(s)
  } else if (typeof r.skill_proficiencies === 'string' && r.skill_proficiencies) {
    skills.push(r.skill_proficiencies)
  }
  if (typeof r.tool_proficiency === 'string' && r.tool_proficiency) tools.push(r.tool_proficiency)
  const uniq = (arr) => [...new Set(arr)]
  if (outras.length) campos.push('Proficiencies: ' + uniq(outras).join(', '))
  if (skills.length) campos.push('Skill Proficiencies: ' + uniq(skills).join(', '))
  if (tools.length) campos.push('Tool Proficiency: ' + uniq(tools).join(', '))
  if (typeof r.languages === 'string' && r.languages) campos.push('Languages: ' + r.languages)
  if (campos.length) linhas.push('', ...campos)
  blocoLinhas(linhas, 'Proficiency Choices', r.proficiency_choices, textoLegivel)
  const equip = linhasEquip(r)
  if (equip.length) blocoLinhas(linhas, 'Equipment', equip, (x) => x)
  return linhas.join('\n')
}

/* Quando o chamador não passa o tipo (chamadas diretas/antigas), a categoria
   nova sai pela forma do registro — antes do ramo monstro, que era o que
   capturava `subspecies`/`species` pelo array `traits[]`. */
function tipoDoRegistro(record) {
  if (Array.isArray(record.features) && record.class) return 'subclasses'
  if (record.species && Array.isArray(record.traits) && record.hit_points === undefined && record.armor_class === undefined) return 'subspecies'
  if (Array.isArray(record.traits) && record.hit_points === undefined && record.armor_class === undefined && (record.size !== undefined || record.speed !== undefined)) return 'species'
  if (record.hit_die !== undefined || (record.primary_ability && record.proficiencies)) return 'classes'
  if (record.ability_scores && (record.proficiencies || record.equipment_options || record.skill_proficiencies)) return 'backgrounds'
  return null
}

export function textoSrd(record, tipo) {
  if (!record) return ''
  const cat = tipo || tipoDoRegistro(record)
  if (cat === 'subclasses') return textoSubclasse(record)
  if (cat === 'subspecies') return textoSubespecie(record)
  if (cat === 'species') return textoEspecie(record)
  if (cat === 'classes') return textoClasse(record)
  if (cat === 'backgrounds') return textoAntecedente(record)
  /* FIX-MON-UI · REV34-01: o registro de monstro do SRD 5.2.1 não tem `traits`
     — as habilidades ficam em `special_abilities`. Sem isso o «Ver original em
     inglês» (textoSrd) não imprimia o bloco EN que o cartão PT já mostrava. */
  if (record.armor_class !== undefined || record.actions || record.traits || record.special_abilities || record.hit_points !== undefined) {
    const linhas = []
    const cab = [record.size, record.type, record.alignment].filter(Boolean).join(', ')
    if (record.name) linhas.push(record.name + (cab ? ' — ' + cab : ''))
    linhas.push('AC ' + valCa(record) + ' · HP ' + (record.hit_points ?? '—') + (record.hit_dice ? ' (' + record.hit_dice + ')' : '') + ' · Speed ' + valDesloc(record))
    /* REV34-01: o snapshot 5.2.1 traz os atributos como campos soltos
       (`strength`…`charisma`); o formato antigo do statblock usava `abilities`. */
    const ab = record.abilities
      ? [record.abilities.str, record.abilities.dex, record.abilities.con, record.abilities.int, record.abilities.wis, record.abilities.cha]
      : [record.strength, record.dexterity, record.constitution, record.intelligence, record.wisdom, record.charisma]
    if (ab.every((v) => v != null)) linhas.push('STR ' + ab[0] + ' DEX ' + ab[1] + ' CON ' + ab[2] + ' INT ' + ab[3] + ' WIS ' + ab[4] + ' CHA ' + ab[5])
    const sentidos = record.senses && typeof record.senses === 'object' && !Array.isArray(record.senses)
      ? Object.entries(record.senses).map(([k, v]) => (k === 'passive_perception' ? 'passive Perception ' + v : k + ' ' + v)).join(', ')
      : (typeof record.senses === 'string' ? record.senses : '')
    if (sentidos) linhas.push('Senses: ' + sentidos)
    if (record.languages) linhas.push('Languages: ' + (Array.isArray(record.languages) ? record.languages.join(', ') : record.languages))
    const bloco = (titulo, itens) => {
      if (!Array.isArray(itens) || !itens.length) return
      linhas.push('', titulo)
      for (const it of itens) {
        if (typeof it === 'string') linhas.push('- ' + it)
        else if (it && typeof it === 'object') linhas.push('- ' + (it.name ? it.name + '. ' : '') + (it.desc || it.description || ''))
      }
    }
    if (Array.isArray(record.desc) && record.desc.length) { linhas.push('', ...record.desc) }
    bloco('Traits', record.traits)
    bloco('Special Abilities', record.special_abilities)
    bloco('Actions', record.actions)
    bloco('Bonus Actions', record.bonus_actions)
    bloco('Reactions', record.reactions)
    bloco('Legendary Actions', record.legendary_actions)
    return linhas.join('\n')
  }
  const partes = []
  const push = (v) => {
    if (v == null) return
    if (typeof v === 'string') partes.push(v)
    else if (Array.isArray(v)) v.forEach(push)
    else if (typeof v === 'object') {
      if (v.name) partes.push('— ' + v.name + (v.description ? ': ' + v.description : ''))
      if (v.entries) v.entries.forEach(push)
      if (v.items) v.items.forEach(push)
      if (v.desc) push(v.desc)
    }
  }
  push(record.description)
  push(record.desc)
  push(record.entries)
  if (!partes.length) return JSON.stringify(record, null, 2)
  return partes.join('\n')
}

/* PT-2 — overlay pt-BR (proposta `app/docs/fase-b/traducao-srd/proposta.md`, §4/§5):
   o nome canônico em inglês e o texto do SRD ficam SEMPRE visíveis; o PT-BR
   entra como apoio de leitura (subtítulo, bloco marcado «PT-BR»), nunca no
   lugar do inglês. Ids, slugs e campos mecânicos continuam em EN. */

function normalizaTermo(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/* Realça no texto ORIGINAL as ocorrências do termo digitado (ignora caixa e
   acento, sem alterar o texto exibido). Devolve string quando não há acerto. */
function realcar(texto, termo) {
  const t = String(texto ?? '')
  const alvo = normalizaTermo(termo)
  if (!t || alvo.length < 2) return t
  const letras = []
  const origem = []
  for (let i = 0; i < t.length; i += 1) {
    const base = t[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    for (const c of base) { letras.push(c); origem.push(i) }
  }
  const norm = letras.join('')
  const trechos = []
  let pos = 0
  while (pos <= norm.length - alvo.length) {
    const achou = norm.indexOf(alvo, pos)
    if (achou === -1) break
    trechos.push([origem[achou], origem[achou + alvo.length - 1] + 1])
    pos = achou + alvo.length
  }
  if (!trechos.length) return t
  const nos = []
  let cursor = 0
  trechos.forEach(([ini, fim], i) => {
    if (ini > cursor) nos.push(t.slice(cursor, ini))
    nos.push(<mark key={i} className="cat-realce">{t.slice(ini, fim)}</mark>)
    cursor = fim
  })
  if (cursor < t.length) nos.push(t.slice(cursor))
  return nos
}

const ROTULO_CAMPO_PT = {
  higher_level: 'Nível superior (higher_level)',
  summary: 'Resumo (summary)',
  description: 'Descrição (description)',
  notes: 'Notas (notes)',
}
const ROTULO_BLOCO_PT = {
  /* FIX-MON-UI · REV34-07: `special_abilities` é habilidade/traço (no statblock
     mapeia `traits`), não ação — «Ações especiais» sugeria ação e divergia do
     EN («Special Abilities»). Rótulo aprovado no R-PT12: «Habilidades especiais». */
  special_abilities: 'Habilidades especiais',
  actions: 'Ações',
  reactions: 'Reações',
  bonus_actions: 'Ações bônus',
  legendary_actions: 'Ações lendárias',
  features: 'Características',
}

/* FIX-BLOCOSPT · REV43 (observação R-PT-23): o PT-23 pôs 122 caminhos de prosa
   aninhada em `classes`/`backgrounds` e o cartão PT passou a mostrá-los como
   caminho cru (`spellcasting.info[0].desc[0]`, `primary_ability.desc`,
   `proficiency_choices · #1`). Aqui cada template de caminho ganha rótulo
   legível em PT — só apresentação: o texto de cada bloco continua sendo o do
   overlay (`i18n.campos`), sem trocar dado, ordem de leitura ou tradução. */
const NOME_INFO_CONJURACAO_PT = {
  /* `spellcasting.info[].name` do snapshot (EN canônico) → nome PT do bloco. */
  'Cantrips': 'Truques',
  'Changing Your Prepared Spells': 'Trocar as magias preparadas',
  'Prepared Spells of Level 1+': 'Magias preparadas de 1º nível ou superior',
  'Spell Slots': 'Espaços de magia',
  'Spellcasting Ability': 'Habilidade de conjuração',
  'Spellcasting Focus': 'Foco de conjuração',
}
/* Segmento de caminho → palavra PT: último recurso para um caminho fora da
   tabela (`rotuloGenericoPt`) — o caminho cru nunca chega à tela. */
const SEGMENTO_PT = {
  desc: 'descrição', description: 'descrição', name: 'nome', summary: 'resumo', notes: 'notas',
  higher_level: 'nível superior',
  primary_ability: 'característica principal',
  proficiency_choices: 'escolhas de proficiência',
  starting_equipment_options: 'equipamento inicial',
  equipment_options: 'equipamento',
  multi_classing: 'multiclasse',
  spellcasting: 'conjuração',
  info: 'informações',
  from: 'alternativas',
  options: 'alternativa',
  option: 'opção',
  items: 'itens',
  item: 'item',
  choice: 'escolha',
  features: 'características',
  actions: 'ações',
  bonus_actions: 'ações bônus',
  reactions: 'reações',
  legendary_actions: 'ações lendárias',
  special_abilities: 'habilidades especiais',
}

function rotuloGenericoPt(caminho) {
  const partes = []
  for (const bruto of String(caminho).split('.')) {
    const m = /^([A-Za-z_]\w*)((?:\[\d+\])*)$/.exec(bruto)
    if (!m) continue
    const seg = m[1]
    const nome = SEGMENTO_PT[seg] || seg.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase()
    if (nome) partes.push(nome)
    for (const indice of m[2].matchAll(/\[(\d+)\]/g)) partes.push('nº ' + (Number(indice[1]) + 1))
  }
  if (!partes.length) return 'Informação adicional'
  const rotulo = partes.join(' — ')
  return rotulo.charAt(0).toUpperCase() + rotulo.slice(1)
}

/* Ordem de leitura (só dos caminhos novos): característica principal → escolhas
   de proficiência → conjuração → equipamento inicial → equipamento →
   multiclasse. O resto (monstros, magias…) cai na família 70 e mantém a ordem
   do overlay, porque o desempate é a posição original da chave. */
const FAMILIA_CAMINHO = [
  [/^primary_ability\./, 10],
  [/^proficiency_choices\[/, 20],
  [/^spellcasting\.info\[/, 30],
  [/^starting_equipment_options\[/, 40],
  [/^equipment_options\[/, 50],
  [/^multi_classing\./, 60],
]
function familiaDoCaminho(caminho) {
  for (const [padrao, familia] of FAMILIA_CAMINHO) if (padrao.test(caminho)) return familia
  return 70
}

/* Rótulo legível de um caminho de `i18n.campos`. `ctx.nProf` é quantos
   `proficiency_choices[].desc` existem no registro (com 2+, a opção nº importa). */
function rotuloDoCaminhoPt(caminho, entry, ctx = {}) {
  const record = entry?.record || {}
  let m
  if (caminho === 'primary_ability.desc') return 'Característica principal — descrição'
  if ((m = /^proficiency_choices\[(\d+)\]\.desc$/.exec(caminho))) {
    const n = Number(m[1]) + 1
    return (ctx.nProf || 1) > 1 ? 'Escolhas de proficiência — opção ' + n : 'Escolhas de proficiência — descrição'
  }
  if ((m = /^proficiency_choices\[(\d+)\]\.from\.options\[(\d+)\]\.choice\.desc$/.exec(caminho))) {
    return 'Escolhas de proficiência — opção ' + (Number(m[1]) + 1) + ' · alternativa ' + (Number(m[2]) + 1)
  }
  if ((m = /^starting_equipment_options\[(\d+)\]\.desc$/.exec(caminho))) {
    return 'Equipamento inicial — opção ' + (Number(m[1]) + 1)
  }
  if ((m = /^starting_equipment_options\[(\d+)\]\.from\.options\[(\d+)\]\.items\[(\d+)\]\.choice\.desc$/.exec(caminho))) {
    return 'Equipamento inicial — opção ' + (Number(m[1]) + 1) + ' · item ' + (Number(m[3]) + 1) + ' · escolha'
  }
  if ((m = /^starting_equipment_options\[(\d+)\]\.from\.options\[(\d+)\]\.items\[(\d+)\]\.choice\.from\.options\[(\d+)\]\.choice\.desc$/.exec(caminho))) {
    return 'Equipamento inicial — opção ' + (Number(m[1]) + 1) + ' · item ' + (Number(m[3]) + 1) + ' · alternativa ' + (Number(m[4]) + 1)
  }
  if ((m = /^equipment_options\[(\d+)\]\.desc$/.exec(caminho))) return 'Equipamento — opção ' + (Number(m[1]) + 1)
  if ((m = /^multi_classing\.proficiency_choices\[(\d+)\]\.desc$/.exec(caminho))) {
    return 'Multiclasse — escolha de proficiência ' + (Number(m[1]) + 1)
  }
  if (ROTULO_CAMPO_PT[caminho]) return ROTULO_CAMPO_PT[caminho]
  /* Blocos de monstro (`actions[0].desc` …): nome do bloco + nome EN do item
     (ex.: «Ações · Tentacle»), como aprovado na REV34. */
  if ((m = /^([a-z_]+)\[(\d+)\]\.(?:desc|description)$/.exec(caminho))) {
    const [, bloco, indice] = m
    const item = record?.[bloco]?.[Number(indice)]
    const nomeBloco = ROTULO_BLOCO_PT[bloco] || SEGMENTO_PT[bloco] || rotuloGenericoPt(bloco)
    return nomeBloco + (item?.name ? ' · ' + item.name : ' · opção ' + (Number(indice) + 1))
  }
  return rotuloGenericoPt(caminho)
}

/* Monta os blocos de leitura em PT a partir de `entry.i18n` (null/ausente →
   nenhum bloco: a tela segue só em EN). Cada bloco: `{ chave, rotulo, texto,
   secao }` — `secao` agrupa os blocos de conjuração (ordem do `info[]`). */
export function blocosPt(entry) {
  const i18n = entry?.i18n
  if (!i18n) return []
  const record = entry?.record || {}
  const campos = i18n.campos || {}
  const chaves = Object.keys(campos)
  const nProf = chaves.filter((c) => /^proficiency_choices\[\d+\]\.desc$/.test(c)).length
  const blocos = []
  const conjuracao = new Map()

  chaves.forEach((caminho, ordem) => {
    const texto = campos[caminho]
    /* `spellcasting.info[i].desc[j]`: os parágrafos de um mesmo bloco de
       informação (ex.: «Truques») viram UM bloco, sob a seção «Conjuração». */
    const m = /^spellcasting\.info\[(\d+)\]\.desc(?:\[(\d+)\])?$/.exec(caminho)
    if (m) {
      const i = Number(m[1])
      let bloco = conjuracao.get(i)
      if (!bloco) {
        const info = record?.spellcasting?.info?.[i]
        const nome = info?.name ? (NOME_INFO_CONJURACAO_PT[info.name] || String(info.name)) : 'Informações ' + (i + 1)
        bloco = { chave: 'conjuracao:' + i, rotulo: nome, secao: 'Conjuração', texto: [], ordem, familia: 30 }
        conjuracao.set(i, bloco)
        blocos.push(bloco)
      }
      bloco.texto.push(texto)
      return
    }
    blocos.push({ chave: caminho, rotulo: rotuloDoCaminhoPt(caminho, entry, { nProf }), texto, ordem, familia: familiaDoCaminho(caminho) })
  })

  const ordenados = blocos
    .map((b) => ({ ...b, texto: Array.isArray(b.texto) ? b.texto.filter(Boolean).join('\n\n') : b.texto }))
    .sort((a, b) => (a.familia - b.familia) || (a.ordem - b.ordem))
  const saida = []
  if (i18n.descricaoPt) saida.push({ chave: 'descricaoPt', rotulo: 'Descrição (PT-BR)', texto: i18n.descricaoPt, secao: null })
  for (const b of ordenados) saida.push({ chave: b.chave, rotulo: b.rotulo, texto: b.texto, secao: b.secao || null })
  return saida
}

/* FIX-PT-B / REV15-04 — «exibir traduções»: preferência local (padrão ligado).
   Desligada, a busca/ficha mostram só o EN; ligada, o PT-BR entra como apoio
   («Prone (Caído)»), como antes. Estado lido de traducoes.js (uma fonte só). */
function useTraducoes() {
  const [ativo, setAtivo] = useState(() => lerTraducoes())
  useEffect(() => assinarTraducoes(setAtivo), [])
  return ativo
}

/* Toggle acessível: input real checkbox cobrindo a linha inteira (opacity 0,
   focável) + trilha/polegar decorativos (aria-hidden, sem pointer-events);
   o foco aparece na trilha via :focus-visible ~ e o rótulo no <label> dá o
   nome acessível «Exibir traduções». */
export function ToggleTraducoes({ className }) {
  const ativo = useTraducoes()
  const ajudaId = useId()
  return (
    <div className={'cat-traducoes' + (className ? ' ' + className : '')}>
      <label className="cat-traducoes__linha">
        <span className="cat-traducoes__rotulo">Exibir traduções</span>
        <span className="cat-traducoes__controle">
          <input
            type="checkbox"
            role="switch"
            className="cat-traducoes__entrada"
            checked={ativo}
            onChange={(e) => definirTraducoes(e.target.checked)}
            aria-describedby={ajudaId}
          />
          <span className="cat-traducoes__trilha" aria-hidden="true"><span className="cat-traducoes__polegar"></span></span>
        </span>
      </label>
      <p id={ajudaId} className="cat-traducoes__nota">Ligado: EN (PT). Desligado: só EN. Vale só neste aparelho.</p>
    </div>
  )
}

/* ------------------------------------------------------------------ Catálogo */
export function Catalogo() {
  const camp = useCampanha()
  const traducoes = useTraducoes()
  const tiposRes = useRecurso(() => get('/api/catalog/types'), [])
  const [q, setQ] = useState('')
  const [tipo, setTipo] = useState('')
  const [consulta, setConsulta] = useState({ q: '', type: '' })
  const busca = useRecurso(() => {
    if (!consulta.q && !consulta.type) return Promise.resolve(null)
    return get('/api/catalog/search?q=' + encodeURIComponent(consulta.q) + '&type=' + encodeURIComponent(consulta.type) + '&limit=50')
  }, [consulta.q, consulta.type])
  const tipos = tiposRes.dados?.types || []
  const totalRegistros = tipos.reduce((s, t) => s + t.count, 0)
  const temFiltro = !!(consulta.q || consulta.type)

  function buscar(ev) { ev.preventDefault(); setConsulta({ q: q.trim(), type: tipo }) }
  function porTipo(id) { setTipo(id); setConsulta({ q: '', type: id }) }
  function limpar() { setQ(''); setTipo(''); setConsulta({ q: '', type: '' }) }

  return (
    <CampaignShell aba="biblioteca">
      <SubBiblioteca ativo="catalogo" />
      <Apontamento aba="biblioteca" />
      <div className="cab-tela">
        <div>
          <p className="ap-kicker">Biblioteca</p>
          <h1 className="ap-h1" tabIndex={-1}>Catálogo</h1>
          <p className="ap-meta">Regras do SRD 5.2.1 em inglês, com tradução de apoio em PT-BR quando disponível · <b>{tipos.length || 14} tipos · {totalRegistros || 1326} registros</b> no total.</p>
        </div>
        <div className="cab-tela__acoes">
          <ToggleTraducoes className="cat-traducoes--cab" />
        </div>
      </div>
      <form className="cat-busca" role="search" onSubmit={buscar} noValidate>
        <label className="ms-campo ms-busca">
          <span className="ms-campo__rotulo">Buscar no catálogo</span>
          <span className="ms-campo__controle">
            <Icon n="lupa" s={20} />
            <input className="ms-campo__entrada" type="search" name="q" maxLength={100} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome em inglês (ex.: goblin, fireball) ou termo em português (ex.: bola de fogo, caído)" enterKeyHint="search" />
          </span>
        </label>
        <label className="ms-campo">
          <span className="ms-campo__rotulo">Tipo</span>
          <select className="ms-selecao" name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos os tipos</option>
            {tipos.map((t) => <option key={t.type} value={t.type}>{t.label + ' (' + t.count + ')'}</option>)}
          </select>
        </label>
        <button type="submit" className="ms-btn ms-btn--primario ms-btn--48">Buscar</button>
      </form>

      {!camp.onlineParaEscrita ? (
        <div className="ms-cartao"><Vazio icone="biblioteca" titulo="O catálogo precisa de conexão" texto="Ele não fica guardado no aparelho. Conecte-se e busque de novo." /></div>
      ) : tiposRes.carregando || (busca.carregando && temFiltro) ? (
        <div className="cat-self" aria-busy="true"><EsqueletoLinhas n={6} rotulo="Buscando no catálogo" /></div>
      ) : (tiposRes.erro && !temFiltro) || busca.erro ? (
        <BlocoErro titulo="Catálogo indisponível agora." texto={busca.erro?.code === 'catalog_unavailable' ? 'Não consegui carregar o catálogo agora.' : 'Não consegui falar com o catálogo. Tente de novo em instantes.'} onTentar={() => { tiposRes.recarregar(); if (temFiltro) busca.recarregar() }} />
      ) : !temFiltro ? (
        <>
          <p className="ap-nota">Sem busca: escolha um <b>tipo</b> para ver os registros, ou digite um nome em <b>inglês ou em português</b> (a busca aceita os dois; onde ainda não há tradução, só o inglês responde).</p>
          <ul className="cat-tipos">
            {tipos.map((t) => (
              <li key={t.type}>
                {/* A11Y-01 (WCAG 2.5.3): o nome acessível começa pelo texto visível
                    («Magias 339»). O espaço entre <b> e <span> é o espaço visível do
                    texto — em flex o nó de espaço não afeta o layout (gap 6 px). */}
                <button type="button" className="ms-chip cat-tipo" onClick={() => porTipo(t.type)} aria-label={t.label + ' ' + t.count + ' registros no catálogo'}>
                  <b>{t.label}</b> <span>{t.count}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="ap-nota">Contagens do catálogo real ({totalRegistros || 1326} registros). A busca é por nome e resumo, em inglês e em português (quando há tradução de apoio). O nome canônico em inglês aparece sempre.</p>
        </>
      ) : (
        <>
          <div className="cat-res-cab">
            <p className="ap-meta" role="status"><b>{busca.dados?.total ?? 0}</b> {(busca.dados?.total ?? 0) === 1 ? 'resultado' : 'resultados'}{consulta.q ? ' para “' + consulta.q + '”' : ''}{consulta.type ? ' · tipo: ' + ((tipos.find((t) => t.type === consulta.type) || {}).label || consulta.type) : ''}</p>
            <button type="button" className="ms-btn ms-btn--terciario" onClick={limpar}>Limpar filtro</button>
          </div>
          {!(busca.dados?.results || []).length ? (
            <div className="ms-cartao">
              <Vazio icone="lupa" titulo={'Nada encontrado' + (consulta.q ? ' para “' + consulta.q + '”' : '')} texto="Tente o nome em inglês ou o termo em português (ex.: caído, bola de fogo) ou limpe o filtro.">
                <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={limpar}>Limpar filtro</button>
              </Vazio>
            </div>
          ) : (
            <>
              <ul className="ms-lista">
                {(busca.dados.results || []).map((reg) => (
                  <li key={reg.type + ':' + reg.index}>
                    <Link className="ms-lista__linha" to={'/c/' + camp.cid + '/biblioteca/catalogo/' + reg.type + '/' + encodeURIComponent(reg.index)}>
                      <span className="ms-lista__principal">
                        <span className="ms-lista__titulo">
                          <span lang="en">{realcar(reg.name, consulta.q)}</span>
                          {traducoes && reg.nomePt ? <span className="cat-nome-pt">{' ('}{realcar(reg.nomePt, consulta.q)}{')'}</span> : null}
                        </span>
                        <span className="ms-lista__meta">{reg.summary}</span>
                      </span>
                      <span className="ms-lista__fim">
                        <span className="cat-tipo-rot">{reg.typeLabel || reg.type}</span>
                        <Icon n="seta-direita" s={20} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {(busca.dados.total || 0) > 50 ? <p className="ap-nota">Mostrando 50 de {busca.dados.total} — refine a busca.</p> : null}
              <p className="ap-nota">Privacidade: o catálogo é público do SRD e não fica guardado no aparelho.</p>
            </>
          )}
        </>
      )}
    </CampaignShell>
  )
}

export function RegistroCatalogo({ tipo, slug }) {
  const camp = useCampanha()
  const toast = useToast()
  const traducoes = useTraducoes()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/catalog/entries/' + encodeURIComponent(tipo) + '/' + encodeURIComponent(slug)), [tipo, slug])
  const meusRes = useRecurso(() => (camp.gm && tipo === 'monsters' ? get('/api/statblocks') : Promise.resolve(null)), [camp.gm, tipo])
  const [salvo, setSalvo] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const entry = dados?.entry
  const i18n = entry?.i18n || null
  const blocos = useMemo(() => blocosPt(entry), [entry])
  /* FIX-TEXTSRD · REV42-07: o tipo da categoria decide o ramo EN (subclasses,
     subspecies, species, classes, backgrounds; monstro segue o statblock). */
  const textoEn = useMemo(() => (entry ? textoSrd(entry.record, entry.type) : ''), [entry])
  const jaCopiado = useMemo(() => {
    if (salvo) return salvo
    if (!entry) return null
    return (meusRes.dados?.statblocks || []).find((s) => s.name === entry.name && (s.statblock?.tags || []).includes('SRD 5.2.1')) || null
  }, [meusRes.dados, entry, salvo])

  async function guardar() {
    if (!camp.onlineParaEscrita) { toast('Guardar na biblioteca precisa de conexão.', { tipo: 'erro' }); return }
    setOcupado(true)
    try {
      const r = await post('/api/statblocks/from-catalog', { index: entry.index, requestId: novoRequestId() })
      setSalvo(r.statblock)
      toast('Salvo na Minha biblioteca como ' + r.statblock.name + '.', { tipo: 'sucesso' })
    } catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }

  return (
    <CampaignShell aba="biblioteca">
      <VoltarLink to={'/c/' + camp.cid + '/biblioteca'}>Catálogo</VoltarLink>
      <SubBiblioteca ativo="catalogo" />
      {!camp.onlineParaEscrita ? (
        <div className="ms-cartao"><Vazio icone="biblioteca" titulo="O catálogo precisa de conexão" texto="O registro não fica guardado no aparelho." /></div>
      ) : carregando ? (
        <EsqueletoLinhas n={6} rotulo="Carregando o registro" />
      ) : erro ? (
        erro.status === 404 ? (
          <><h1 className="ap-h1">Registro</h1><div className="ms-cartao"><Vazio icone="biblioteca" titulo="Este registro saiu do catálogo" texto="Ele não está no snapshot atual."><Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca'}>Voltar ao Catálogo</Link></Vazio></div></>
        ) : <BlocoErro titulo="Catálogo indisponível agora." texto="Tente de novo em instantes." onTentar={recarregar} />
      ) : (
        <>
          <p className="ap-kicker">{entry.typeLabel || entry.type} · SRD 5.2.1</p>
          <h1 className="ap-h1" tabIndex={-1} lang="en">{entry.name}</h1>
          {traducoes && i18n?.nomePt ? (
            <p className="cat-nome-pt-linha"><span className="cat-selo-pt">PT-BR</span> Nome em português: <b>{i18n.nomePt}</b></p>
          ) : null}
          <ToggleTraducoes className="cat-traducoes--ficha" />
          <div className="ms-cartao">
            <p className="ap-p">{entry.summary}</p>
            {tipo === 'monsters' && entry.record ? (
              <dl className="npc-dl">
                <div><dt>CA</dt><dd>{String(valCa(entry.record))}</dd></div>
                <div><dt>PV</dt><dd>{entry.record.hit_points != null ? String(entry.record.hit_points) : '—'}</dd></div>
                <div><dt>Deslocamento</dt><dd>{valDesloc(entry.record)}</dd></div>
                <div><dt>ND</dt><dd>{String(entry.record.challenge_rating ?? entry.record.cr ?? '—')}</dd></div>
              </dl>
            ) : null}
          </div>
          {traducoes && i18n && blocos.length ? (
            <section className="ms-cartao cat-pt">
              <h2 className="ms-cartao__titulo"><span className="cat-selo-pt">PT-BR</span> Tradução de apoio</h2>
              <p className="ap-nota">Tradução de apoio para leitura, feita a partir do inglês do SRD 5.2.1. O nome canônico em inglês e os campos mecânicos continuam em inglês — o texto original do SRD está sempre disponível abaixo.</p>
              {blocos.map((b, i) => (
                <Fragment key={b.chave}>
                  {/* FIX-BLOCOSPT: os blocos de `spellcasting.info[]` saem sob a
                      seção «Conjuração», na ordem de nível do `info[]`. */}
                  {b.secao && b.secao !== blocos[i - 1]?.secao ? <h3 className="cat-pt__secao">{b.secao}</h3> : null}
                  <div className="cat-pt__bloco">
                    {b.secao ? <h4 className="cat-pt__rotulo">{b.rotulo}</h4> : <h3 className="cat-pt__rotulo">{b.rotulo}</h3>}
                    <p className="ap-p sr-text nota-pre">{b.texto}</p>
                  </div>
                </Fragment>
              ))}
              <details className="cat-origem">
                <summary>Ver original em inglês</summary>
                <p className="ap-p sr-text nota-pre" lang="en">{textoEn}</p>
              </details>
              <p className="ap-nota">SRD 5.2.1 © Wizards of the Coast LLC · CC BY 4.0 · tradução/adaptação para PT-BR indicada na <Link to="/licenca">Licença e créditos</Link>.</p>
            </section>
          ) : (
            <section className="ms-cartao">
              <h2 className="ms-cartao__titulo">Texto do SRD (inglês)</h2>
              <p className="ap-p sr-text nota-pre" lang="en">{textoEn}</p>
              <p className="ap-nota">SRD 5.2.1 © Wizards of the Coast LLC · CC BY 4.0. <Link to="/licenca">Licença e créditos</Link>.</p>
            </section>
          )}
          {tipo === 'monsters' && camp.gm ? (
            jaCopiado ? (
              <div className="ms-cartao">
                <p className="ap-p"><Icon n="check" s={18} /> Já está na sua biblioteca como <b>{jaCopiado.name}</b>.</p>
                <div className="ms-proximo-passo__acoes">
                  <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/minha/' + jaCopiado.id}>Abrir na Minha biblioteca</Link>
                </div>
              </div>
            ) : (
              <>
                <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" onClick={guardar} disabled={ocupado}><Icon n="copiar" s={18} />Guardar na minha biblioteca</button>
                <p className="ap-nota">Copia o monstro como um NPC privado seu. Depois você edita e escolhe os campos que a mesa vê.</p>
              </>
            )
          ) : null}
          {tipo !== 'monsters' ? <p className="ap-nota">Só monstros podem ser guardados na Minha biblioteca.</p> : null}
          {tipo === 'monsters' && !camp.gm ? <p className="ap-nota">Guardar no catálogo é do mestre — você lê o registro à vontade.</p> : null}
        </>
      )}
    </CampaignShell>
  )
}

/* ------------------------------------------------------------------ NPCs da mesa */
export function NpcsDaMesa() {
  const camp = useCampanha()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/campaigns/' + camp.cid + '/statblocks'), [camp.cid])
  const lista = dados?.statblocks || []
  return (
    <CampaignShell aba="biblioteca">
      <SubBiblioteca ativo="npcs" />
      <Apontamento aba="biblioteca" />
      {carregando ? <><h1 className="ap-h1">NPCs da mesa</h1><EsqueletoLinhas n={4} rotulo="Carregando os NPCs da mesa" /></>
        : erro && !dados ? <><h1 className="ap-h1">NPCs da mesa</h1><BlocoErro titulo="Não consegui carregar os NPCs da mesa." texto="Tente de novo em instantes." onTentar={recarregar} /></>
        : (
          <>
            <div className="cab-tela">
              <div>
                <p className="ap-kicker">Biblioteca</p>
                <h1 className="ap-h1" tabIndex={-1}>NPCs da mesa</h1>
                <p className="ap-meta">Só os campos que o mestre compartilhou — <b>inclusive para o mestre</b>.</p>
              </div>
              {camp.gm ? <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/minha'}>Minha biblioteca</Link> : null}
            </div>
            {!camp.onlineParaEscrita ? <p className="ap-nota off-nota"><Icon n="info" s={14} /> Sem conexão: última projeção guardada no aparelho, sem atualização ao vivo. Abra de novo quando houver rede.</p> : null}
            {!lista.length ? (
              <div className="ms-cartao">
                {camp.gm ? (
                  <Vazio icone="biblioteca" titulo="Nenhum NPC compartilhado nesta mesa ainda" texto="Abra a Minha biblioteca, escolha um NPC e compartilhe os campos que a mesa pode ver.">
                    <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/minha'}>Ir para Minha biblioteca</Link>
                  </Vazio>
                ) : <Vazio icone="biblioteca" titulo="O mestre ainda não compartilhou NPCs nesta mesa" texto="Quando ele compartilhar um NPC, os campos escolhidos aparecem aqui." />}
              </div>
            ) : (
              <>
                <p className="ap-nota">Não há tempo real para NPCs: os jogadores veem a mudança ao abrir ou reabrir a lista.</p>
                <ul className="ms-lista">
                  {lista.map((n) => (
                    <li key={n.id}>
                      <Link className="ms-lista__linha" to={'/c/' + camp.cid + '/biblioteca/npcs-da-mesa/' + n.id}>
                        <span className="ms-lista__principal">
                          <span className="ms-lista__titulo">{n.statblock?.name || 'NPC'}</span>
                          <span className="ms-lista__meta">{(n.statblock?.description || '').slice(0, 100)}</span>
                          <span className="ms-lista__meta">{n.fields.length} campos compartilhados</span>
                        </span>
                        <span className="ms-lista__fim"><Icon n="seta-direita" s={20} /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
    </CampaignShell>
  )
}

export function NpcMesaLeitor({ nid }) {
  const camp = useCampanha()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/campaigns/' + camp.cid + '/statblocks'), [camp.cid])
  const item = (dados?.statblocks || []).find((x) => x.id === nid)
  return (
    <CampaignShell aba="biblioteca">
      <VoltarLink to={'/c/' + camp.cid + '/biblioteca/npcs-da-mesa'}>NPCs da mesa</VoltarLink>
      <SubBiblioteca ativo="npcs" />
      {carregando ? <EsqueletoLinhas n={5} rotulo="Carregando o NPC" /> : erro && !dados ? <BlocoErro titulo="Não consegui carregar o NPC." texto="Tente de novo em instantes." onTentar={recarregar} /> : !item ? (
        <div className="ms-cartao"><Vazio icone="biblioteca" titulo="Este NPC não está mais na mesa" texto="O mestre removeu o compartilhamento (o NPC continua na biblioteca dele)."><Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/npcs-da-mesa'}>Voltar</Link></Vazio></div>
      ) : (
        <>
          <p className="ap-kicker">NPC da mesa</p>
          <h1 className="ap-h1" tabIndex={-1}>{item.fields.includes('name') ? (item.statblock.name || 'NPC') : 'NPC compartilhado'}</h1>
          {item.fields.includes('description') && item.statblock.description ? <div className="ms-cartao"><p className="ap-p nota-pre">{item.statblock.description}</p></div> : null}
          <div className="ms-cartao"><CamposNpc npc={item.statblock} campos={item.fields} /></div>
          <p className="ap-nota"><Icon n="cadeado" s={14} /> Os jogadores veem só os campos marcados pelo mestre — <b>Anotações privadas</b> nunca são compartilhadas (nem aparecem aqui).</p>
        </>
      )}
    </CampaignShell>
  )
}

/* ------------------------------------------------------------------ Minha biblioteca (GM) */
export function MinhaBiblioteca() {
  const camp = useCampanha()
  const toast = useToast()
  const meusRes = useRecurso(() => get('/api/statblocks'), [])
  const mesaRes = useRecurso(() => get('/api/campaigns/' + camp.cid + '/statblocks'), [camp.cid])
  const [shareId, setShareId] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const lista = meusRes.dados?.statblocks || []
  const shares = mesaRes.dados?.statblocks || []

  async function duplicar(id) {
    if (!camp.onlineParaEscrita) { toast('Precisa de conexão.', { tipo: 'erro' }); return }
    setOcupado(true)
    try { const r = await post('/api/statblocks/' + id + '/duplicate', {}, { requestId: novoRequestId() }); toast('Duplicado: ' + r.statblock.name, { tipo: 'sucesso' }); meusRes.recarregar() }
    catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }
  async function removerShare(id) {
    setOcupado(true)
    try { await del('/api/campaigns/' + camp.cid + '/statblocks/' + id + '/share'); toast('Removido da mesa (o NPC continua na sua biblioteca).', { tipo: 'info' }); mesaRes.recarregar() }
    catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }
  async function excluir(id, nome) {
    if (!confirm('Excluir o NPC «' + nome + '»? Não tem volta.')) return
    if (!camp.onlineParaEscrita) { toast('Excluir precisa de conexão.', { tipo: 'erro' }); return }
    setOcupado(true)
    try { await del('/api/statblocks/' + id); toast('NPC excluído.', { tipo: 'info' }); meusRes.recarregar(); mesaRes.recarregar() }
    catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }

  return (
    <CampaignShell aba="biblioteca">
      <SubBiblioteca ativo="minha" />
      {!camp.onlineParaEscrita ? (
        <><p className="ap-kicker">Biblioteca</p><h1 className="ap-h1" tabIndex={-1}>Minha biblioteca</h1><div className="ms-cartao"><Vazio icone="biblioteca" titulo="Minha biblioteca precisa de conexão" texto="Esta rota não fica guardada no aparelho. Conecte-se e abra de novo." /></div></>
      ) : meusRes.carregando ? (
        <><h1 className="ap-h1">Minha biblioteca</h1><EsqueletoLinhas n={4} rotulo="Carregando a biblioteca" /></>
      ) : meusRes.erro ? (
        <><h1 className="ap-h1">Minha biblioteca</h1><BlocoErro titulo="Não consegui carregar a sua biblioteca." texto="Tente de novo em instantes." onTentar={meusRes.recarregar} /></>
      ) : (
        <>
          <div className="cab-tela">
            <div>
              <p className="ap-kicker">Só mestre</p>
              <h1 className="ap-h1" tabIndex={-1}>Minha biblioteca</h1>
              <p className="ap-meta">{lista.length} {lista.length === 1 ? 'NPC' : 'NPCs'} · privados por padrão; compartilhe campos um a um.</p>
            </div>
            <div className="cab-tela__acoes">
              <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca'}>Copiar do Catálogo</Link>
              <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/minha/novo'}><Icon n="mais" s={18} />Novo NPC</Link>
            </div>
          </div>
          {!lista.length ? (
            <div className="ms-cartao">
              <Vazio icone="biblioteca" titulo="Sua biblioteca está vazia" texto="Copie um monstro do Catálogo ou crie um NPC do zero. Os NPCs são privados até você compartilhar campos com a mesa.">
                <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca'}>Ir ao Catálogo</Link>
                <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/minha/novo'}>Novo NPC</Link>
              </Vazio>
            </div>
          ) : (
            <div className="npcs-lista">
              {lista.map((n) => {
                const sh = shares.find((s) => s.id === n.id)
                return (
                  <article key={n.id} className="ms-cartao npc-card">
                    <div className="npc-card__cab">
                      <div>
                        <h2 className="ms-cartao__titulo">{n.name}</h2>
                        <p className="ms-cartao__meta">
                          {(n.statblock.tags || []).length ? n.statblock.tags.map((t) => '#' + t).join(' ') + ' · ' : ''}
                          {sh ? <Selo tipo="ms-selo--sucesso">Na mesa · {sh.fields.length} campos</Selo> : <Selo tipo="ms-selo--privado" icone="cadeado">Privado</Selo>}
                        </p>
                      </div>
                    </div>
                    <p className="ap-p">{(n.statblock.description || '').slice(0, 140)}</p>
                    <div className="npc-card__acoes">
                      <Link className="ms-btn ms-btn--secundario" to={'/c/' + camp.cid + '/biblioteca/minha/' + n.id}>Abrir</Link>
                      <button type="button" className="ms-btn ms-btn--secundario" onClick={() => setShareId(n.id)}>{sh ? 'Editar compartilhamento' : 'Compartilhar nesta campanha'}</button>
                      <button type="button" className="ms-btn ms-btn--secundario" onClick={() => duplicar(n.id)} disabled={ocupado}>Duplicar</button>
                      {sh ? <button type="button" className="ms-btn ms-btn--secundario" onClick={() => removerShare(n.id)} disabled={ocupado}>Remover da mesa</button> : null}
                      <button type="button" className="ms-btn ms-btn--destrutivo" onClick={() => excluir(n.id, n.name)} disabled={ocupado}>Excluir</button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
          {shareId ? <DialogoShare camp={camp} statblockId={shareId} atual={(shares.find((s) => s.id === shareId)?.fields) || []} onFechar={() => setShareId(null)} onSalvo={() => { mesaRes.recarregar(); setShareId(null) }} /> : null}
        </>
      )}
    </CampaignShell>
  )
}

export function NpcDetalhe({ nid }) {
  const camp = useCampanha()
  const toast = useToast()
  const { dados, carregando, erro, recarregar } = useRecurso(() => get('/api/statblocks/' + nid), [nid])
  const mesaRes = useRecurso(() => get('/api/campaigns/' + camp.cid + '/statblocks'), [camp.cid])
  const [share, setShare] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const n = docDoNpc(dados)
  const sh = (mesaRes.dados?.statblocks || []).find((s) => s.id === nid)
  async function duplicar() {
    setOcupado(true)
    try { const r = await post('/api/statblocks/' + nid + '/duplicate', {}, { requestId: novoRequestId() }); toast('Duplicado: ' + r.statblock.name, { tipo: 'sucesso' }); navegar('/c/' + camp.cid + '/biblioteca/minha/' + r.statblock.id) }
    catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }
  async function removerShare() {
    setOcupado(true)
    try { await del('/api/campaigns/' + camp.cid + '/statblocks/' + nid + '/share'); toast('Removido da mesa.', { tipo: 'info' }); mesaRes.recarregar() }
    catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }
  return (
    <CampaignShell aba="biblioteca">
      <VoltarLink to={'/c/' + camp.cid + '/biblioteca/minha'}>Minha biblioteca</VoltarLink>
      <SubBiblioteca ativo="minha" />
      {carregando ? <EsqueletoLinhas n={5} rotulo="Carregando o NPC" /> : erro ? (
        <><h1 className="ap-h1">NPC</h1><div className="ms-cartao"><Vazio icone="biblioteca" titulo="Este NPC não está na sua biblioteca" texto="Ele foi excluído ou é de outro mestre." /><BlocoErro titulo="Não encontrado" texto="Confira a lista da Minha biblioteca." onTentar={recarregar} /></div></>
      ) : !n ? null : (
        <>
          <p className="ap-kicker">Meu NPC</p>
          <h1 className="ap-h1" tabIndex={-1}>{n.name}</h1>
          <p className="ap-meta">{sh ? <Selo tipo="ms-selo--sucesso">Na mesa · {sh.fields.length} campos compartilhados</Selo> : <Selo tipo="ms-selo--privado" icone="cadeado">Privado — só você vê</Selo>}</p>
          <div className="ms-cartao">
            <p className="ap-p nota-pre">{n.description || ''}</p>
            <CamposNpc npc={n} campos={CAMPOS_NPC.map((x) => x[0]).filter((k) => k !== 'description')} />
          </div>
          {n.privateNotes ? (
            <section className="ms-cartao npc-privado">
              <h2 className="ms-cartao__titulo"><Icon n="cadeado" s={18} /> Anotações privadas</h2>
              <p className="ap-p nota-pre">{n.privateNotes}</p>
              <p className="ap-nota">Nunca entram em compartilhamento — nem para o mestre na projeção da mesa.</p>
            </section>
          ) : null}
          <div className="npc-card__acoes">
            <Link className="ms-btn ms-btn--primario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/minha/' + nid + '/editar'}><Icon n="lapis" s={18} />Editar</Link>
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setShare(true)}>{sh ? 'Editar compartilhamento' : 'Compartilhar nesta campanha'}</button>
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={duplicar} disabled={ocupado}>Duplicar</button>
            {sh ? <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={removerShare} disabled={ocupado}>Remover da mesa</button> : null}
          </div>
          {share ? <DialogoShare camp={camp} statblockId={nid} atual={sh?.fields || []} onFechar={() => setShare(false)} onSalvo={() => { mesaRes.recarregar(); setShare(false) }} /> : null}
        </>
      )}
    </CampaignShell>
  )
}

function DialogoShare({ camp, statblockId, atual, onFechar, onSalvo }) {
  const toast = useToast()
  const [campos, setCampos] = useState(atual || [])
  const [ocupado, setOcupado] = useState(false)
  useEffect(() => { setCampos(atual || []) }, [statblockId])
  async function salvar() {
    if (!campos.length) return
    if (!camp.onlineParaEscrita) { toast('Compartilhar precisa de conexão.', { tipo: 'erro' }); return }
    setOcupado(true)
    try {
      await put('/api/campaigns/' + camp.cid + '/statblocks/' + statblockId + '/share', { fields: campos })
      toast('NPC compartilhado (' + campos.length + ' campos).', { tipo: 'sucesso' })
      onSalvo()
    } catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }
  async function remover() {
    setOcupado(true)
    try { await del('/api/campaigns/' + camp.cid + '/statblocks/' + statblockId + '/share'); toast('Removido da mesa.', { tipo: 'info' }); onSalvo() }
    catch (err) { toast(mensagemErro(err), { tipo: 'erro' }) } finally { setOcupado(false) }
  }
  return (
    <Dialogo aberto titulo="Compartilhar NPC nesta campanha" onFechar={onFechar} folha largo>
      <div className="share-npc">
        <p className="ms-dialogo__texto">Escolha os campos que a mesa pode ver. <b>Os jogadores veem só os campos marcados</b> — e o mestre também na tela «NPCs da mesa». <b>Anotações privadas nunca</b> aparecem na lista.</p>
        <div className="share-topo">
          <p className="ap-meta" role="status">{campos.length} de 18 campos marcados</p>
          <button type="button" className="ms-btn ms-btn--secundario" onClick={() => setCampos([...CAMPOS_UTEIS])}>Marcar os úteis</button>
        </div>
        <div className="share-lista">
          {CAMPOS_NPC.map(([id, rotulo]) => (
            <Caixa key={id} rotulo={rotulo} sub={id} checked={campos.includes(id)} name={'f_' + id} onChange={(v) => setCampos((c) => v ? (c.includes(id) ? c : [...c, id]) : c.filter((x) => x !== id))} />
          ))}
        </div>
        <div className="ms-dialogo__acoes">
          <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={onFechar}>Cancelar</button>
          <button type="button" id="share-salvar" className="ms-btn ms-btn--primario ms-btn--48" onClick={salvar} disabled={!campos.length || ocupado}>Compartilhar na mesa</button>
        </div>
        {atual && atual.length ? <button type="button" className="ms-btn ms-btn--terciario" onClick={remover} disabled={ocupado}>Remover da mesa (não apaga o NPC)</button> : null}
      </div>
    </Dialogo>
  )
}

function vaziaStatblock(nome = 'Novo NPC') {
  return {
    schemaVersion: 1, name: nome, description: '', ac: 10, hp: 1, hitDice: '', speed: '',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    savingThrows: '', skills: '', senses: '', languages: '', challengeRating: '',
    traits: [], actions: [], reactions: [], legendaryActions: [], spellcasting: '', privateNotes: '', tags: [],
  }
}
function featuresParaTexto(arr) { return (arr || []).map((f) => f.name + (f.description ? ': ' + f.description : '')).join('\n') }
function textoParaFeatures(txt) {
  return String(txt || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 30).map((l) => {
    const i = l.indexOf(':')
    if (i > 0) return { name: l.slice(0, i).trim().slice(0, 80), description: l.slice(i + 1).trim().slice(0, 4000) }
    return { name: l.slice(0, 80), description: '' }
  })
}
function tagsParaTexto(arr) { return (arr || []).join(', ') }
function textoParaTags(txt) { return String(txt || '').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 10) }

export function NpcEditor({ nid }) {
  const camp = useCampanha()
  const toast = useToast()
  const { dados, carregando, erro, recarregar } = useRecurso(() => (nid ? get('/api/statblocks/' + nid) : Promise.resolve(null)), [nid])
  const [f, setF] = useState(null)
  const [erroForm, setErroForm] = useState('')
  const [ocupado, setOcupado] = useState(false)
  useEffect(() => {
    if (f) return
    if (nid && !dados) return
    const n = nid ? docDoNpc(dados) : vaziaStatblock()
    if (!n) return
    setF({
      name: n.name || '', description: n.description || '', ac: String(n.ac), hp: String(n.hp), hitDice: n.hitDice || '', speed: n.speed || '',
      challengeRating: n.challengeRating || '', abilities: { ...n.abilities }, savingThrows: n.savingThrows || '', skills: n.skills || '',
      senses: n.senses || '', languages: n.languages || '', spellcasting: n.spellcasting || '', privateNotes: n.privateNotes || '',
      tags: tagsParaTexto(n.tags), traits: featuresParaTexto(n.traits), actions: featuresParaTexto(n.actions), reactions: featuresParaTexto(n.reactions), legendaryActions: featuresParaTexto(n.legendaryActions),
    })
  }, [nid, dados, f])
  if (nid && carregando && !dados) return <CampaignShell aba="biblioteca"><VoltarLink to={'/c/' + camp.cid + '/biblioteca/minha'}>Minha biblioteca</VoltarLink><h1 className="ap-h1">Editar NPC</h1><EsqueletoLinhas n={5} rotulo="Carregando" /></CampaignShell>
  if (nid && erro) return <CampaignShell aba="biblioteca"><VoltarLink to={'/c/' + camp.cid + '/biblioteca/minha'}>Minha biblioteca</VoltarLink><h1 className="ap-h1">NPC</h1><div className="ms-cartao"><Vazio icone="biblioteca" titulo="Este NPC não está na sua biblioteca" texto="Ele foi excluído." /><BlocoErro titulo="Não encontrado" texto="Confira a lista da Minha biblioteca." onTentar={recarregar} /></div></CampaignShell>
  if (!f) return <CampaignShell aba="biblioteca"><h1 className="ap-h1">Novo NPC</h1><EsqueletoLinhas n={5} rotulo="Carregando" /></CampaignShell>
  const set = (p) => setF((x) => ({ ...x, ...p }))
  async function salvar(ev) {
    ev.preventDefault()
    setErroForm('')
    const e = {}
    if (!f.name.trim() || f.name.trim().length > 80) e.name = 'Nome obrigatório (até 80).'
    const ac = Number(f.ac); if (!Number.isInteger(ac) || ac < 0 || ac > 40) e.ac = 'CA: inteiro de 0 a 40.'
    const hp = Number(f.hp); if (!Number.isInteger(hp) || hp < 1 || hp > 999) e.hp = 'PV: inteiro de 1 a 999.'
    for (const [k, nome] of ATTRS) { const v = Number(f.abilities[k]); if (!Number.isInteger(v) || v < 1 || v > 30) e['ab_' + k] = nome + ': 1–30.' }
    if (Object.keys(e).length) { setErroForm(Object.values(e).join(' ')); return }
    if (!camp.onlineParaEscrita) { setErroForm('Editar NPC precisa de conexão.'); return }
    setOcupado(true)
    try {
      const statblock = {
        schemaVersion: 1, name: f.name.trim().slice(0, 80), description: f.description.slice(0, 4000), ac, hp,
        hitDice: f.hitDice.slice(0, 40), speed: f.speed.slice(0, 200),
        abilities: Object.fromEntries(ATTRS.map(([k]) => [k, Number(f.abilities[k])])),
        savingThrows: f.savingThrows.slice(0, 300), skills: f.skills.slice(0, 300), senses: f.senses.slice(0, 300), languages: f.languages.slice(0, 300),
        challengeRating: f.challengeRating.slice(0, 10), traits: textoParaFeatures(f.traits).slice(0, 30), actions: textoParaFeatures(f.actions).slice(0, 40),
        reactions: textoParaFeatures(f.reactions).slice(0, 20), legendaryActions: textoParaFeatures(f.legendaryActions).slice(0, 20),
        spellcasting: f.spellcasting.slice(0, 8000), privateNotes: f.privateNotes.slice(0, 8000), tags: textoParaTags(f.tags),
      }
      let r
      if (nid) r = await put('/api/statblocks/' + nid, { statblock, requestId: novoRequestId() })
      else r = await post('/api/statblocks', { statblock, requestId: novoRequestId() })
      toast('NPC salvo.', { tipo: 'sucesso' })
      navegar('/c/' + camp.cid + '/biblioteca/minha/' + (r.statblock?.id || nid))
    } catch (err) {
      if (err.code === 'invalid_input') setErroForm('O servidor recusou o NPC: confira os campos (nome, CA 0–40, PV 1–999, atributos 1–30, até 10 etiquetas).')
      else setErroForm(mensagemErro(err))
    } finally { setOcupado(false) }
  }
  return (
    <CampaignShell aba="biblioteca">
      <VoltarLink to={'/c/' + camp.cid + '/biblioteca/minha' + (nid ? '/' + nid : '')}>{nid ? 'NPC' : 'Minha biblioteca'}</VoltarLink>
      <SubBiblioteca ativo="minha" />
      <p className="ap-kicker">{nid ? 'Meu NPC' : 'Novo NPC · privado até compartilhar'}</p>
      <h1 className="ap-h1" tabIndex={-1}>{nid ? (dados?.statblock?.name || f.name || 'NPC') : 'Novo NPC'}</h1>
      {erroForm ? <div className="ms-alerta" role="alert"><Icon n="alerta" s={20} /><div className="ms-alerta__corpo"><p className="ms-alerta__titulo">Confira os campos</p><p className="ms-alerta__texto">{erroForm}</p></div></div> : null}
      <form className="form-col" onSubmit={salvar} noValidate>
        <section className="tpl-sec">
          <h2 className="ap-h3">Identidade</h2>
          <Campo rotulo="Nome"><input className="ms-campo__entrada" name="nome" maxLength={80} value={f.name} onChange={(e) => set({ name: e.target.value })} required /></Campo>
          <Campo rotulo="Descrição"><textarea className="ms-campo__entrada ms-area" name="descricao" rows={3} maxLength={4000} value={f.description} onChange={(e) => set({ description: e.target.value })} /></Campo>
          <Campo rotulo="Etiquetas" opc="(até 10, separadas por vírgula)"><input className="ms-campo__entrada" name="tags" value={f.tags} onChange={(e) => set({ tags: e.target.value })} placeholder="aliada, valen" /></Campo>
        </section>
        <section className="tpl-sec">
          <h2 className="ap-h3">Combate</h2>
          <div className="form-grade3">
            <Campo rotulo="CA"><input className="ms-campo__entrada" name="ac" type="number" min="0" max="40" value={f.ac} onChange={(e) => set({ ac: e.target.value })} /></Campo>
            <Campo rotulo="PV"><input className="ms-campo__entrada" name="hp" type="number" min="1" max="999" value={f.hp} onChange={(e) => set({ hp: e.target.value })} /></Campo>
            <Campo rotulo="Dados de vida"><input className="ms-campo__entrada" name="hitDice" maxLength={40} value={f.hitDice} onChange={(e) => set({ hitDice: e.target.value })} /></Campo>
            <Campo rotulo="Deslocamento"><input className="ms-campo__entrada" name="speed" maxLength={200} value={f.speed} onChange={(e) => set({ speed: e.target.value })} /></Campo>
            <Campo rotulo="ND"><input className="ms-campo__entrada" name="challengeRating" maxLength={10} value={f.challengeRating} onChange={(e) => set({ challengeRating: e.target.value })} /></Campo>
          </div>
        </section>
        <section className="tpl-sec">
          <h2 className="ap-h3">Atributos e perícias</h2>
          <div className="form-grade3">
            {ATTRS.map(([k, nome, ab]) => (
              <Campo key={k} rotulo={nome}>
                <input className="ms-campo__entrada" type="number" min="1" max="30" value={f.abilities[k]} onChange={(e) => set({ abilities: { ...f.abilities, [k]: e.target.value } })} aria-label={ab} />
              </Campo>
            ))}
          </div>
          <Campo rotulo="Salvaguardas"><input className="ms-campo__entrada" name="savingThrows" maxLength={300} value={f.savingThrows} onChange={(e) => set({ savingThrows: e.target.value })} /></Campo>
          <Campo rotulo="Perícias"><input className="ms-campo__entrada" name="skills" maxLength={300} value={f.skills} onChange={(e) => set({ skills: e.target.value })} /></Campo>
          <Campo rotulo="Sentidos"><input className="ms-campo__entrada" name="senses" maxLength={300} value={f.senses} onChange={(e) => set({ senses: e.target.value })} /></Campo>
          <Campo rotulo="Idiomas"><input className="ms-campo__entrada" name="languages" maxLength={300} value={f.languages} onChange={(e) => set({ languages: e.target.value })} /></Campo>
        </section>
        <section className="tpl-sec">
          <h2 className="ap-h3">Bloco (o que a mesa lê)</h2>
          <Campo rotulo="Traços" opc="(um por linha: Nome: descrição)"><textarea className="ms-campo__entrada ms-area" name="traits" rows={3} value={f.traits} onChange={(e) => set({ traits: e.target.value })} /></Campo>
          <Campo rotulo="Ações" opc="(uma por linha: Nome: descrição)"><textarea className="ms-campo__entrada ms-area" name="actions" rows={3} value={f.actions} onChange={(e) => set({ actions: e.target.value })} /></Campo>
          <Campo rotulo="Reações"><textarea className="ms-campo__entrada ms-area" name="reactions" rows={2} value={f.reactions} onChange={(e) => set({ reactions: e.target.value })} /></Campo>
          <Campo rotulo="Ações lendárias"><textarea className="ms-campo__entrada ms-area" name="legendaryActions" rows={2} value={f.legendaryActions} onChange={(e) => set({ legendaryActions: e.target.value })} /></Campo>
          <Campo rotulo="Conjuração"><textarea className="ms-campo__entrada ms-area" name="spellcasting" rows={2} value={f.spellcasting} onChange={(e) => set({ spellcasting: e.target.value })} /></Campo>
        </section>
        <section className="tpl-sec npc-privado">
          <h2 className="ap-h3"><Icon n="cadeado" s={16} /> Anotações privadas <small>nunca compartilhadas</small></h2>
          <Campo rotulo="Só você vê este texto"><textarea className="ms-campo__entrada ms-area" name="privateNotes" rows={3} value={f.privateNotes} onChange={(e) => set({ privateNotes: e.target.value })} /></Campo>
        </section>
        <div className="form-acoes">
          <button type="submit" className="ms-btn ms-btn--primario ms-btn--48" disabled={ocupado || !camp.onlineParaEscrita}>Salvar NPC</button>
          <Link className="ms-btn ms-btn--secundario ms-btn--48" to={'/c/' + camp.cid + '/biblioteca/minha' + (nid ? '/' + nid : '')}>Cancelar</Link>
        </div>
        <p className="ap-nota">O NPC nasce <b>privado</b>. Compartilhar é um passo separado: você marca campo a campo o que a mesa vê.</p>
      </form>
    </CampaignShell>
  )
}