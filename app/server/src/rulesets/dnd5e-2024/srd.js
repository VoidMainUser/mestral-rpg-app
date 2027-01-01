export const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha']

export const ABILITY_LABELS = {
  str: 'Força',
  dex: 'Destreza',
  con: 'Constituição',
  int: 'Inteligência',
  wis: 'Sabedoria',
  cha: 'Carisma',
}

export const SKILLS = [
  { id: 'acrobatics', label: 'Acrobacia', ability: 'dex' },
  { id: 'animal-handling', label: 'Adestrar Animais', ability: 'wis' },
  { id: 'arcana', label: 'Arcanismo', ability: 'int' },
  { id: 'athletics', label: 'Atletismo', ability: 'str' },
  { id: 'deception', label: 'Enganação', ability: 'cha' },
  { id: 'history', label: 'História', ability: 'int' },
  { id: 'insight', label: 'Intuição', ability: 'wis' },
  { id: 'intimidation', label: 'Intimidação', ability: 'cha' },
  { id: 'investigation', label: 'Investigação', ability: 'int' },
  { id: 'medicine', label: 'Medicina', ability: 'wis' },
  { id: 'nature', label: 'Natureza', ability: 'int' },
  { id: 'perception', label: 'Percepção', ability: 'wis' },
  { id: 'performance', label: 'Atuação', ability: 'cha' },
  { id: 'persuasion', label: 'Persuasão', ability: 'cha' },
  { id: 'religion', label: 'Religião', ability: 'int' },
  { id: 'sleight-of-hand', label: 'Prestidigitação', ability: 'dex' },
  { id: 'stealth', label: 'Furtividade', ability: 'dex' },
  { id: 'survival', label: 'Sobrevivência', ability: 'wis' },
]

export const SKILL_IDS = SKILLS.map((skill) => skill.id)

export const CONDITIONS = [
  {
    id: 'blinded',
    label: 'Cego',
    summary: 'Não enxerga e falha automaticamente em testes de habilidade que exijam visão.',
  },
  {
    id: 'charmed',
    label: 'Enfeitiçado',
    summary: 'Não pode atacar quem o enfeitiçou e recebe vantagem em interações sociais com essa criatura.',
  },
  {
    id: 'deafened',
    label: 'Surdo',
    summary: 'Não ouve e falha automaticamente em testes de habilidade que exijam audição.',
  },
  {
    id: 'exhaustion',
    label: 'Exausto',
    summary: 'Penalidade cumulativa de -2 em testes d20 e -5 pés de deslocamento por nível; nível 6 é morte.',
  },
  {
    id: 'frightened',
    label: 'Amedrontado',
    summary: 'Tem desvantagem em testes enquanto a fonte do medo estiver visível e não pode se aproximar dela.',
  },
  {
    id: 'grappled',
    label: 'Agarrado',
    summary: 'Tem deslocamento 0 e não pode se beneficiar de bônus de deslocamento.',
  },
  {
    id: 'incapacitated',
    label: 'Incapacitado',
    summary: 'Não pode realizar ações, reações ou manter concentração.',
  },
  {
    id: 'invisible',
    label: 'Invisível',
    summary: 'Não pode ser visto e ataques contra a criatura têm desvantagem, enquanto os dela têm vantagem.',
  },
  {
    id: 'paralyzed',
    label: 'Paralisado',
    summary: 'Está incapacitado, falha em testes de resistência de Força e Destreza e ataques contra ela têm vantagem.',
  },
  {
    id: 'petrified',
    label: 'Petrificado',
    summary: 'Vira substância sólida, fica incapacitado, tem resistência a dano e é imune a veneno e doenças.',
  },
  {
    id: 'poisoned',
    label: 'Envenenado',
    summary: 'Tem desvantagem em testes de ataque e testes de habilidade.',
  },
  {
    id: 'prone',
    label: 'Caído',
    summary: 'Só pode rastejar e ataques corpo a corpo contra a criatura têm vantagem, enquanto ataques à distância têm desvantagem.',
  },
  {
    id: 'restrained',
    label: 'Impedido',
    summary: 'Tem deslocamento 0, desvantagem em ataques e testes de resistência de Destreza e ataques contra ela têm vantagem.',
  },
  {
    id: 'stunned',
    label: 'Atordoado',
    summary: 'Está incapacitado, falha em testes de resistência de Força e Destreza e ataques contra ela têm vantagem.',
  },
  {
    id: 'unconscious',
    label: 'Inconsciente',
    summary: 'Está incapacitado, cai no chão e falha em testes de resistência de Força e Destreza.',
  },
]

export const CONDITION_IDS = CONDITIONS.map((condition) => condition.id)

export const SHEET_CONDITION_IDS = CONDITION_IDS.filter((id) => id !== 'exhaustion')

export const MASTERIES = [
  {
    id: 'cleave',
    label: 'Cleave',
    summary: 'Ao reduzir uma criatura a 0 PV com ataque corpo a corpo, o dano excedente atinge outra criatura adjacente.',
  },
  {
    id: 'graze',
    label: 'Graze',
    summary: 'Quando o ataque erra, ainda causa o modificador de habilidade do ataque.',
  },
  {
    id: 'nick',
    label: 'Nick',
    summary: 'Permite o ataque bônus da propriedade Leve sem gastar a ação bônus.',
  },
  {
    id: 'push',
    label: 'Push',
    summary: 'Empurra a criatura atingida até 3 metros.',
  },
  {
    id: 'sap',
    label: 'Sap',
    summary: 'A criatura atingida tem desvantagem no próximo teste de ataque que fizer.',
  },
  {
    id: 'slow',
    label: 'Slow',
    summary: 'Reduz o deslocamento da criatura atingida em 3 metros até o início do seu próximo turno.',
  },
  {
    id: 'topple',
    label: 'Topple',
    summary: 'A criatura atingida deve passar em teste de resistência de Constituição ou cai no chão.',
  },
  {
    id: 'vex',
    label: 'Vex',
    summary: 'A criatura atingida tem desvantagem no próximo ataque que fizer contra você antes do seu próximo turno.',
  },
]

export const MASTERY_IDS = MASTERIES.map((mastery) => mastery.id)

export const CLASS_KEYS = [
  'barbaro',
  'bardo',
  'bruxo',
  'clerigo',
  'druida',
  'feiticeiro',
  'guerreiro',
  'ladino',
  'mago',
  'monge',
  'paladino',
  'patrulheiro',
]

export const CLASS_CASTING = {
  barbaro: null,
  bardo: 'full',
  bruxo: 'pact',
  clerigo: 'full',
  druida: 'full',
  feiticeiro: 'full',
  guerreiro: null,
  ladino: null,
  mago: 'full',
  monge: null,
  paladino: 'half',
  patrulheiro: 'half',
}

export const PREPARED_FORMULA_KEYS = ['clerigo', 'druida', 'mago']

const CLASS_NAME_ALIASES = {
  barbaro: 'barbaro',
  barbarian: 'barbaro',
  bardo: 'bardo',
  bard: 'bardo',
  bruxo: 'bruxo',
  warlock: 'bruxo',
  clerigo: 'clerigo',
  cleric: 'clerigo',
  druida: 'druida',
  druid: 'druida',
  feiticeiro: 'feiticeiro',
  sorcerer: 'feiticeiro',
  guerreiro: 'guerreiro',
  fighter: 'guerreiro',
  ladino: 'ladino',
  rogue: 'ladino',
  mago: 'mago',
  wizard: 'mago',
  monge: 'monge',
  monk: 'monge',
  paladino: 'paladino',
  paladin: 'paladino',
  patrulheiro: 'patrulheiro',
  ranger: 'patrulheiro',
}

export function classKeyFromName(name) {
  if (typeof name !== 'string') return null
  const normalized = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
  return Object.hasOwn(CLASS_NAME_ALIASES, normalized) ? CLASS_NAME_ALIASES[normalized] : null
}
