/* Template de ficha 5e 2024 (as 5 escolhas: nome, classe, espécie, antecedente, perícias)
   e produtor do documento `sheet` do servidor (SheetSchema v1, ADR-0003). */

export const ATTRS = [
  ['str', 'Força', 'FOR'], ['dex', 'Destreza', 'DES'], ['con', 'Constituição', 'CON'],
  ['int', 'Inteligência', 'INT'], ['wis', 'Sabedoria', 'SAB'], ['cha', 'Carisma', 'CAR'],
]
export const ATTR_NOME = Object.fromEntries(ATTRS.map((a) => [a[0], a[1]]))
export const ATTR_ABBR = Object.fromEntries(ATTRS.map((a) => [a[0], a[2]]))

export const PERICIAS = [
  { id: 'acrobatics', nome: 'Acrobacia', attr: 'dex' },
  { id: 'animal-handling', nome: 'Adestrar Animais', attr: 'wis' },
  { id: 'arcana', nome: 'Arcanismo', attr: 'int' },
  { id: 'athletics', nome: 'Atletismo', attr: 'str' },
  { id: 'deception', nome: 'Enganação', attr: 'cha' },
  { id: 'history', nome: 'História', attr: 'int' },
  { id: 'insight', nome: 'Intuição', attr: 'wis' },
  { id: 'intimidation', nome: 'Intimidação', attr: 'cha' },
  { id: 'investigation', nome: 'Investigação', attr: 'int' },
  { id: 'medicine', nome: 'Medicina', attr: 'wis' },
  { id: 'nature', nome: 'Natureza', attr: 'int' },
  { id: 'perception', nome: 'Percepção', attr: 'wis' },
  { id: 'performance', nome: 'Atuação', attr: 'cha' },
  { id: 'persuasion', nome: 'Persuasão', attr: 'cha' },
  { id: 'religion', nome: 'Religião', attr: 'int' },
  { id: 'sleight-of-hand', nome: 'Prestidigitação', attr: 'dex' },
  { id: 'stealth', nome: 'Furtividade', attr: 'dex' },
  { id: 'survival', nome: 'Sobrevivência', attr: 'wis' },
]
export const PERICIA_POR_ID = Object.fromEntries(PERICIAS.map((p) => [p.id, p]))

/* 12 classes do SRD 5.2.1 (rótulo EN + pt-BR, dado de vida, salvaguardas, nº de perícias, armadura inicial). */
export const CLASSES = [
  { id: 'barbarian', nome: 'Barbarian', pt: 'Bárbaro', dado: 12, hitDie: 'd12', saves: ['str', 'con'], escolher: 2,
    skills: ['athletics', 'intimidation', 'nature', 'perception', 'survival'],
    arma: { nome: 'Greataxe', dano: '1d12', attr: 'str', maestria: 'cleave' }, extra: null,
    armadura: null, resultadoCa: (m) => 10 + m.dex + m.con, caNota: 'Sem armadura (10 + DES + CON)',
    equip: 'Machado grande, 4 azagaias, pacote de explorador', conjura: null },
  { id: 'bard', nome: 'Bard', pt: 'Bardo', dado: 8, hitDie: 'd8', saves: ['dex', 'cha'], escolher: 3,
    skills: ['acrobatics', 'animal-handling', 'arcana', 'athletics', 'deception', 'history', 'insight', 'intimidation', 'investigation', 'medicine', 'nature', 'perception', 'performance', 'persuasion', 'religion', 'sleight-of-hand', 'stealth', 'survival'],
    arma: { nome: 'Rapier', dano: '1d8', attr: 'dex', maestria: 'vex' }, extra: null,
    armadura: { kind: 'armor', base: 11, dexCap: null }, caNota: 'Armadura de couro (11 + DES)',
    equip: 'Armadura de couro, rapier, alaúde, pacote de artista', conjura: 'cha',
    magias: { truques: ['Dancing Lights', 'Vicious Mockery'], preparadas: ['Charm Person', 'Healing Word'] } },
  { id: 'cleric', nome: 'Cleric', pt: 'Clérigo', dado: 8, hitDie: 'd8', saves: ['wis', 'cha'], escolher: 2,
    skills: ['history', 'insight', 'medicine', 'persuasion', 'religion'],
    arma: { nome: 'Mace', dano: '1d6', attr: 'str', maestria: 'sap' }, extra: null,
    armadura: { kind: 'armor', base: 16, dexCap: 0 }, caNota: 'Cota de malha (16)',
    equip: 'Cota de malha, escudo, maça, símbolo sagrado, pacote do sacerdote', conjura: 'wis',
    magias: { truques: ['Guidance', 'Sacred Flame'], preparadas: ['Bless', 'Cure Wounds'] } },
  { id: 'druid', nome: 'Druid', pt: 'Druida', dado: 8, hitDie: 'd8', saves: ['int', 'wis'], escolher: 2,
    skills: ['arcana', 'animal-handling', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'],
    arma: { nome: 'Scimitar', dano: '1d6', attr: 'dex', maestria: 'nick' }, extra: null,
    armadura: { kind: 'armor', base: 11, dexCap: null }, caNota: 'Armadura de couro (11 + DES)',
    equip: 'Armadura de couro, cimitarra, foco druídico, pacote de explorador', conjura: 'wis',
    magias: { truques: ['Druidcraft', 'Produce Flame'], preparadas: ['Entangle', 'Healing Word'] } },
  { id: 'fighter', nome: 'Fighter', pt: 'Guerreiro', dado: 10, hitDie: 'd10', saves: ['str', 'con'], escolher: 2,
    skills: ['acrobatics', 'animal-handling', 'athletics', 'history', 'insight', 'perception', 'persuasion', 'survival'],
    arma: { nome: 'Longsword', dano: '1d8', attr: 'str', maestria: 'sap' }, extra: null,
    armadura: { kind: 'armor', base: 16, dexCap: 0 }, caNota: 'Cota de malha (16)',
    equip: 'Cota de malha, espada longa, 8 azagaias, pacote de aventureiro', conjura: null },
  { id: 'monk', nome: 'Monk', pt: 'Monge', dado: 8, hitDie: 'd8', saves: ['str', 'dex'], escolher: 2,
    skills: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'],
    arma: { nome: 'Unarmed Strike', dano: '1d6', attr: 'dex', maestria: null }, extra: null,
    armadura: null, resultadoCa: (m) => 10 + m.dex + m.wis, caNota: 'Sem armadura (10 + DES + SAB)',
    equip: '10 dardos, pacote de aventureiro', conjura: null },
  { id: 'paladin', nome: 'Paladin', pt: 'Paladino', dado: 10, hitDie: 'd10', saves: ['str', 'cha'], escolher: 2,
    skills: ['athletics', 'insight', 'persuasion', 'religion'],
    arma: { nome: 'Longsword', dano: '1d8', attr: 'str', maestria: 'sap' }, extra: null,
    armadura: { kind: 'armor', base: 16, dexCap: 0 }, escudo: { kind: 'shield', bonus: 2 }, caNota: 'Cota de malha e escudo (18)',
    equip: 'Cota de malha, escudo, espada longa, 6 azagaias, símbolo sagrado', conjura: 'cha',
    magias: { truques: ['Light', 'Sacred Flame'], preparadas: ['Bless', 'Heroism'] } },
  { id: 'ranger', nome: 'Ranger', pt: 'Patrulheiro', dado: 10, hitDie: 'd10', saves: ['str', 'dex'], escolher: 3,
    skills: ['animal-handling', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'],
    arma: { nome: 'Longbow', dano: '1d8', attr: 'dex', maestria: 'slow' }, extra: null,
    armadura: { kind: 'armor', base: 12, dexCap: null }, caNota: 'Armadura de couro batido (12 + DES)',
    equip: 'Armadura de couro batido, arco longo, 20 flechas, pacote de explorador', conjura: 'wis',
    magias: { truques: ['Druidcraft', 'Produce Flame'], preparadas: ['Cure Wounds', "Hunter's Mark"] } },
  { id: 'rogue', nome: 'Rogue', pt: 'Ladino', dado: 8, hitDie: 'd8', saves: ['dex', 'int'], escolher: 4,
    skills: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight-of-hand', 'stealth'],
    arma: { nome: 'Shortsword', dano: '1d6', attr: 'dex', maestria: 'vex' },
    extra: { nome: 'Shortbow', dano: '1d6', attr: 'dex', maestria: 'vex' },
    armadura: { kind: 'armor', base: 11, dexCap: null }, caNota: 'Armadura de couro (11 + DES)',
    equip: 'Armadura de couro, espada curta, arco curto, 20 flechas, ferramentas de ladrão, pacote de assaltante', conjura: null },
  { id: 'sorcerer', nome: 'Sorcerer', pt: 'Feiticeiro', dado: 6, hitDie: 'd6', saves: ['con', 'cha'], escolher: 2,
    skills: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'],
    arma: { nome: 'Dagger', dano: '1d4', attr: 'dex', maestria: 'nick' }, extra: null,
    armadura: null, caNota: 'Sem armadura (10 + DES)',
    equip: '2 adagas, foco arcano, pacote de aventureiro', conjura: 'cha',
    magias: { truques: ['Fire Bolt', 'Prestidigitation'], preparadas: ['Burning Hands', 'Shield'] } },
  { id: 'warlock', nome: 'Warlock', pt: 'Bruxo', dado: 8, hitDie: 'd8', saves: ['wis', 'cha'], escolher: 2,
    skills: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'],
    arma: { nome: 'Dagger', dano: '1d4', attr: 'dex', maestria: 'nick' }, extra: null,
    armadura: { kind: 'armor', base: 11, dexCap: null }, caNota: 'Armadura de couro (11 + DES)',
    equip: 'Armadura de couro, 2 adagas, foco arcano, pacote de erudito', conjura: 'cha',
    magias: { truques: ['Eldritch Blast', 'Prestidigitation'], preparadas: ['Hex', 'Witch Bolt'] } },
  { id: 'wizard', nome: 'Wizard', pt: 'Mago', dado: 6, hitDie: 'd6', saves: ['int', 'wis'], escolher: 2,
    skills: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'nature', 'religion'],
    arma: { nome: 'Quarterstaff', dano: '1d6', attr: 'str', maestria: 'topple' }, extra: null,
    armadura: null, caNota: 'Sem armadura (10 + DES)',
    equip: 'Bordão, grimório, foco arcano, pacote de erudito', conjura: 'int',
    magias: { truques: ['Fire Bolt', 'Mage Hand'], preparadas: ['Magic Missile', 'Shield'] } },
]
export const CLASSE_POR_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]))
export const CLASSE_POR_NOME = Object.fromEntries(CLASSES.flatMap((c) => [[c.nome, c], [c.pt, c]]))

export const ESPECIES = [
  { id: 'dragonborn', nome: 'Dragonborn', pt: 'Draconato', desloc: 30, subs: ['Black', 'Blue', 'Brass', 'Bronze', 'Copper', 'Gold', 'Green', 'Red', 'Silver', 'White'] },
  { id: 'dwarf', nome: 'Dwarf', pt: 'Anão', desloc: 30, subs: [] },
  { id: 'elf', nome: 'Elf', pt: 'Elfo', desloc: 30, subs: ['Drow', 'High Elf', 'Wood Elf'] },
  { id: 'gnome', nome: 'Gnome', pt: 'Gnomo', desloc: 30, subs: ['Forest Gnome', 'Rock Gnome'] },
  { id: 'goliath', nome: 'Goliath', pt: 'Golias', desloc: 35, subs: [] },
  { id: 'halfling', nome: 'Halfling', pt: 'Pequenino', desloc: 30, subs: [] },
  { id: 'human', nome: 'Human', pt: 'Humano', desloc: 30, subs: [] },
  { id: 'orc', nome: 'Orc', pt: 'Orc', desloc: 30, subs: [] },
  { id: 'tiefling', nome: 'Tiefling', pt: 'Tiefling', desloc: 30, subs: ['Abyssal', 'Chthonic', 'Infernal'] },
]
export const ESPECIE_POR_ID = Object.fromEntries(ESPECIES.map((e) => [e.id, e]))

export const ANTECEDENTES = [
  { id: 'acolyte', nome: 'Acolyte', pt: 'Acólito', attrs: ['int', 'wis', 'cha'], feat: 'Magic Initiate (Cleric)', skills: ['insight', 'religion'] },
  { id: 'artisan', nome: 'Artisan', pt: 'Artesão', attrs: ['str', 'dex', 'int'], feat: 'Crafter', skills: ['investigation', 'persuasion'] },
  { id: 'charlatan', nome: 'Charlatan', pt: 'Charlatão', attrs: ['dex', 'con', 'cha'], feat: 'Skilled', skills: ['deception', 'sleight-of-hand'] },
  { id: 'criminal', nome: 'Criminal', pt: 'Criminoso', attrs: ['dex', 'con', 'int'], feat: 'Alert', skills: ['stealth', 'insight'] },
]
export const ANTECEDENTE_POR_ID = Object.fromEntries(ANTECEDENTES.map((b) => [b.id, b]))

export const CONDICOES = [
  { id: 'blinded', nome: 'Cego' }, { id: 'charmed', nome: 'Enfeitiçado' }, { id: 'deafened', nome: 'Surdo' },
  { id: 'exhaustion', nome: 'Exausto' }, { id: 'frightened', nome: 'Amedrontado' }, { id: 'grappled', nome: 'Agarrado' },
  { id: 'incapacitated', nome: 'Incapacitado' }, { id: 'invisible', nome: 'Invisível' }, { id: 'paralyzed', nome: 'Paralisado' },
  { id: 'petrified', nome: 'Petrificado' }, { id: 'poisoned', nome: 'Envenenado' }, { id: 'prone', nome: 'Caído' },
  { id: 'restrained', nome: 'Impedido' }, { id: 'stunned', nome: 'Atordoado' }, { id: 'unconscious', nome: 'Inconsciente' },
]
export const CONDICAO_POR_ID = Object.fromEntries(CONDICOES.map((c) => [c.id, c]))

export const CAMPOS_NPC = [
  ['name', 'Nome'], ['description', 'Descrição'], ['ac', 'CA'], ['hp', 'PV'], ['hitDice', 'Dados de vida'],
  ['speed', 'Deslocamento'], ['abilities', 'Atributos'], ['savingThrows', 'Salvaguardas'], ['skills', 'Perícias'],
  ['senses', 'Sentidos'], ['languages', 'Idiomas'], ['challengeRating', 'ND'], ['traits', 'Traços'],
  ['actions', 'Ações'], ['reactions', 'Reações'], ['legendaryActions', 'Ações lendárias'],
  ['spellcasting', 'Conjuração'], ['tags', 'Etiquetas'],
]
export const CAMPO_ROTULO = Object.fromEntries(CAMPOS_NPC)
export const CAMPOS_UTEIS = ['name', 'description', 'ac', 'hp', 'speed', 'challengeRating', 'traits', 'actions', 'tags']

export function modAtributo(v) { return Math.floor(((Number(v) || 10) - 10) / 2) }
export function sinal(n) { return (n >= 0 ? '+' : '') + n }
export function exprD20(bonus, modo) {
  const base = modo === 'vantagem' ? '2d20kh1' : modo === 'desvantagem' ? '2d20kl1' : '1d20'
  return base + (bonus ? sinal(bonus) : '')
}
export function exprDeAtaque(expr, modo) {
  const m = /^1d20\s*([+-]\s*\d+)?$/.exec(String(expr || '').trim())
  if (!m) return expr
  const bonus = m[1] ? parseInt(m[1].replace(/\s+/g, ''), 10) : 0
  return exprD20(bonus, modo)
}
export function textoModoDado(modo) { return modo === 'vantagem' ? ' com vantagem' : modo === 'desvantagem' ? ' com desvantagem' : '' }
/* J3-01/ADR-0008: Vantagem e Desvantagem são alternáveis de forma independente; marcadas as
   duas, se cancelam e a rolagem senta em 1d20 normal (com aviso visível). */
export function modoDado(vd) {
  const v = !!(vd && vd.v)
  const d = !!(vd && vd.d)
  return { modo: v && d ? 'normal' : v ? 'vantagem' : d ? 'desvantagem' : 'normal', cancelado: v && d }
}

const IDS_MAGIA = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

/* Converte o template nas 5 escolhas num documento `sheet` v1 válido. */
export function montarFichaTemplate(tpl, { nomePersonagem } = {}) {
  const cl = CLASSE_POR_ID[tpl.classeId]
  const es = ESPECIE_POR_ID[tpl.especieId]
  const bg = ANTECEDENTE_POR_ID[tpl.antecedenteId]
  const abilities = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
  abilities[bg.attrs[0]] += 2
  abilities[bg.attrs[1]] += 1
  const mods = Object.fromEntries(ATTRS.map(([k]) => [k, modAtributo(abilities[k])]))

  const periciaIds = new Set([...(bg.skills || []), ...(tpl.pericias || [])])
  const skills = Object.fromEntries(PERICIAS.map((p) => [p.id, periciaIds.has(p.id) ? 'proficient' : 'none']))
  const saves = Object.fromEntries(ATTRS.map(([k]) => [k, cl.saves.includes(k)]))

  const inventario = []
  let n = 0
  if (cl.armadura) inventario.push({ id: 'item-' + (++n), name: 'Armadura inicial', quantity: 1, weight: 0, equipped: true, notes: cl.caNota, armor: cl.armadura })
  if (cl.escudo) inventario.push({ id: 'item-' + (++n), name: 'Escudo', quantity: 1, weight: 0, equipped: true, notes: '', armor: cl.escudo })
  inventario.push({ id: 'item-' + (++n), name: cl.equip.slice(0, 80), quantity: 1, weight: 0, equipped: false, notes: '', armor: null })

  const ataques = [cl.arma, ...(cl.extra ? [cl.extra] : [])].map((a, i) => ({
    id: 'atk-' + i,
    name: a.nome.slice(0, 80),
    ability: a.attr,
    proficient: true,
    damageDice: a.dano,
    damageAbility: 'auto',
    attackBonusOverride: null,
    damageBonusOverride: null,
    mastery: a.maestria || null,
    notes: '',
  }))

  const spells = []
  if (cl.conjura && cl.magias) {
    let si = 0
    for (const nome of cl.magias.truques) spells.push({ id: 'spell-' + (++si), name: nome.slice(0, 80), level: 0, prepared: false, notes: '' })
    for (const nome of cl.magias.preparadas) spells.push({ id: 'spell-' + (++si), name: nome.slice(0, 80), level: 1, prepared: true, notes: '' })
  }

  const overrides = { ac: null, hpMax: null, initiative: null, passivePerception: null, speed: null, preparedLimit: null, slotMax: null }
  if (cl.resultadoCa) overrides.ac = cl.resultadoCa(mods)

  const pvMax = Math.max(1, cl.dado + mods.con)

  const sheet = {
    schemaVersion: 1,
    identity: {
      classes: [{ name: cl.nome, level: 1, hitDie: cl.hitDie, subclass: null }],
      species: tpl.subespecie ? es.nome + ' (' + tpl.subespecie + ')' : es.nome,
      background: { name: bg.nome, originFeat: bg.feat, abilityBonuses: { [bg.attrs[0]]: 2, [bg.attrs[1]]: 1 } },
      speed: es.desloc,
    },
    abilities,
    proficiencies: { saves, skills },
    hp: { current: pvMax, temp: 0, hitDiceUsed: { d6: 0, d8: 0, d10: 0, d12: 0 }, deathSaves: { successes: 0, failures: 0 } },
    inventory: inventario,
    attacks: ataques,
    spellcasting: {
      ability: cl.conjura || 'none',
      slotsUsed: Object.fromEntries(IDS_MAGIA.map((l) => [l, 0])),
      spells,
    },
    features: [{ id: 'bg-feat', name: bg.feat.slice(0, 80), description: 'Talento de origem do antecedente ' + bg.pt + '.' }],
    resources: [],
    conditions: [],
    exhaustion: 0,
    concentration: { active: false, spell: '' },
    adjustments: [],
    overrides,
    notes: '',
  }
  return { sheet, pvMax, nomePersonagem: nomePersonagem || tpl.nome }
}

export function classeTexto(sheet) {
  const classes = sheet?.identity?.classes || []
  return classes.map((c) => (CLASSE_POR_NOME[c.name]?.pt || c.name) + (c.level > 1 ? ' ' + c.level : '')).join(' / ') || 'Sem classe'
}
export function classeCurta(sheet) {
  const c = sheet?.identity?.classes?.[0]
  return c ? (CLASSE_POR_NOME[c.name]?.pt || c.name) : 'Sem classe'
}
const ESPECIE_PT = {
  Human: 'Humano', Elf: 'Elfo', Dwarf: 'Anão', Halfling: 'Pequenino', Dragonborn: 'Draconato', Gnome: 'Gnomo',
  Tiefling: 'Tiefling', Orc: 'Orc', Goliath: 'Golias',
  'High Elf': 'Alto Elfo', 'Wood Elf': 'Elfo da Floresta', Drow: 'Drow',
  'Forest Gnome': 'Gnomo da Floresta', 'Rock Gnome': 'Gnomo das Rochas',
  'Hill Dwarf': 'Anão da Colina', 'Mountain Dwarf': 'Anão da Montanha',
  'Black': 'Negro', 'Blue': 'Azul', 'Brass': 'Latão', 'Bronze': 'Bronze', 'Copper': 'Cobre', 'Gold': 'Ouro',
  'Green': 'Verde', 'Red': 'Vermelho', 'Silver': 'Prata', 'White': 'Branco',
  Abyssal: 'Abissal', Chthonic: 'Ctônico', Infernal: 'Infernal',
}
export function traduzirEspecie(s) {
  if (!s) return ''
  const m = /^([A-Za-z ]+?)(?: \((.+)\))?$/.exec(s)
  if (!m) return s
  const base = ESPECIE_PT[m[1]] || m[1]
  return m[2] ? base + ' (' + (ESPECIE_PT[m[2]] || m[2]) + ')' : base
}
export function especieTexto(sheet) { return sheet?.identity?.species ? traduzirEspecie(sheet.identity.species) : 'Sem espécie' }
export function antecedenteTexto(sheet) { return sheet?.identity?.background?.name ? (ANTECEDENTES.find((b) => b.nome === sheet.identity.background.name)?.pt || sheet.identity.background.name) : '' }
export function pvTexto(derived) {
  if (!derived || !derived.hp) return '—'
  const hp = derived.hp
  const max = hp.max && typeof hp.max === 'object' ? hp.max.value : hp.max
  return hp.current + '/' + max + (hp.temp ? ' (+' + hp.temp + ' temp.)' : '')
}
export function estadoMorteTexto(estado) {
  return estado === 'dead' ? 'Morta' : estado === 'stable' ? 'Estável' : estado === 'dying' ? 'Caída' : 'Consciente'
}
export function seloEstadoMorte(estado) {
  if (estado === 'dead') return 'ms-selo--erro'
  if (estado === 'stable') return 'ms-selo--info'
  if (estado === 'dying') return 'ms-selo--aviso'
  return ''
}

/* Derivação mínima no cliente (fallback sem servidor): usada apenas para exibição local do template. */
export function derivarLocal(sheet) {
  const abilities = {}
  for (const [k] of ATTRS) abilities[k] = { score: sheet.abilities[k], modifier: { value: modAtributo(sheet.abilities[k]) } }
  const nivel = sheet.identity.classes.reduce((s, c) => s + c.level, 0)
  const pb = 2 + Math.floor((Math.max(1, nivel) - 1) / 4)
  const skills = {}
  for (const p of PERICIAS) {
    const lvl = sheet.proficiencies.skills[p.id]
    skills[p.id] = { bonus: { value: abilities[p.attr].modifier.value + (lvl === 'expertise' ? pb * 2 : lvl === 'proficient' ? pb : 0) } }
  }
  const saves = {}
  for (const [k] of ATTRS) saves[k] = abilities[k].modifier.value + (sheet.proficiencies.saves[k] ? pb : 0)
  const max = sheet.overrides.hpMax ?? (() => {
    const con = abilities.con.modifier.value
    let m = 0, first = true
    for (const c of sheet.identity.classes) {
      const die = { d6: 6, d8: 8, d10: 10, d12: 12 }[c.hitDie]
      for (let i = 0; i < c.level; i++) {
        if (first) { m += Math.max(1, die + con); first = false } else m += Math.max(1, Math.floor(die / 2) + 1 + con)
      }
    }
    return m
  })()
  let deathState = 'dying'
  if (sheet.hp.current > 0) deathState = 'conscious'
  else if (sheet.hp.deathSaves.failures >= 3) deathState = 'dead'
  else if (sheet.hp.deathSaves.successes >= 3) deathState = 'stable'
  return {
    level: nivel, proficiencyBonus: { value: pb }, abilities, skills, saves,
    initiative: { value: abilities.dex.modifier.value },
    passivePerception: { value: 10 + skills.perception.bonus.value },
    speed: { value: sheet.identity.speed || 30 },
    ac: { value: sheet.overrides.ac ?? 10 + abilities.dex.modifier.value, origin: sheet.overrides.ac != null ? 'manual' : 'calculated' },
    hp: { max: { value: max }, current: sheet.hp.current, temp: sheet.hp.temp, deathState },
    attacks: [],
  }
}