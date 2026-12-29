// MEL-23 / BE-09 — ponte mínima pt-BR → inglês para a busca do catálogo.
//
// O snapshot do SRD 5.2.1 (`server/catalog/srd-5.2.1.json`) só traz os nomes
// em inglês (`Fireball`, `Cure Wounds`, `Dragon`…). A busca normaliza acentos
// e caixa, mas `'fogo'`/`'bola de fogo'` continuavam com 0 resultados (o
// jogador precisa adivinhar o nome em inglês).
//
// Esta tabela é um FALLBACK: só entra quando a busca direta (nome/texto do
// snapshot) devolve ZERO resultados — assim um termo que já casa no snapshot
// (ex.: uma mesa com catálogo em pt-BR) nunca é "traduzido" por cima.
// As chaves e os valores são normalizados com a mesma `normalizeText` do
// índice (NFD sem acentos, minúsculas, espaços colapsados); termos com mais
// de uma palavra são chaves próprias (frase inteira).
//
// Manter enxuto e de alto uso: magias, condições, espécies, classes, armas,
// armaduras e itens comuns. Para ampliar, basta acrescentar entradas aqui e
// um caso em `server/test/catalog-mel23.test.js`.

export const PT_ALIASES = Object.freeze({
  // Fogo e afins (magias e dano)
  fogo: ['fire', 'flame'],
  chama: ['flame', 'fire'],
  chamas: ['flame', 'fire'],
  'bola de fogo': ['fireball'],
  'esfera de fogo': ['fireball'],
  'seta de fogo': ['fire bolt'],
  'flecha de fogo': ['fire bolt', 'flame arrow'],
  'muralha de fogo': ['wall of fire'],
  'parede de fogo': ['wall of fire'],
  'escudo de fogo': ['fire shield'],
  'tempestade de fogo': ['fire storm'],
  'raio de fogo': ['fire bolt'],
  'explosao de fogo': ['fireball'],
  'lanca de fogo': ['flame blade', 'flame strike'],
  gelo: ['ice', 'frost', 'cold'],
  frio: ['cold'],
  'raio de gelo': ['ray of frost'],
  'congelar': ['freeze', 'cold'],
  raio: ['lightning', 'bolt', 'ray'],
  relampago: ['lightning'],
  trovao: ['thunder'],
  vento: ['wind'],
  agua: ['water'],
  terra: ['earth', 'stone'],
  pedra: ['stone'],
  luz: ['light'],
  'luzes dancantes': ['dancing lights'],
  escuridao: ['darkness'],
  sombra: ['shadow'],
  'visao no escuro': ['darkvision'],
  sono: ['sleep'],
  medo: ['fear', 'frightened'],
  encantar: ['charm'],
  enfeiticar: ['charm'],
  enfeiticado: ['charmed'],
  invisibilidade: ['invisibility'],
  invisivel: ['invisible', 'invisibility'],
  voo: ['fly', 'flight'],
  voar: ['fly'],
  cura: ['cure', 'heal', 'healing'],
  curar: ['cure', 'heal', 'healing'],
  'curar ferimentos': ['cure wounds'],
  'cura ferimentos': ['cure wounds'],
  'palavra curativa': ['healing word'],
  ferimentos: ['wounds'],
  veneno: ['poison'],
  envenenado: ['poisoned'],
  acido: ['acid'],

  // Condições (tracker / ficha)
  atordoado: ['stunned'],
  cego: ['blinded'],
  caido: ['prone'],
  derrubado: ['prone'],
  agarrado: ['grappled'],
  amedrontado: ['frightened'],
  paralisado: ['paralyzed'],
  petrificado: ['petrified'],
  inconsciente: ['unconscious'],
  surdo: ['deafened'],
  exausto: ['exhausted', 'exhaustion'],
  exaustao: ['exhaustion'],
  incapacitado: ['incapacitated'],
  imobilizado: ['restrained'],
  enraizado: ['restrained'],
  'com medo': ['frightened'],

  // Espécies / classes
  anao: ['dwarf'],
  elfo: ['elf'],
  humano: ['human'],
  orc: ['orc'],
  draconato: ['dragonborn'],
  gnomo: ['gnome'],
  'meio-elfo': ['half-elf'],
  'meio-orc': ['half-orc'],
  dragao: ['dragon'],
  dragoes: ['dragon'],
  mago: ['wizard'],
  maga: ['wizard'],
  guerreiro: ['fighter'],
  ladino: ['rogue'],
  ladra: ['rogue'],
  clerigo: ['cleric'],
  druida: ['druid'],
  bardo: ['bard'],
  monge: ['monk'],
  paladino: ['paladin'],
  patrulheiro: ['ranger'],
  guardiao: ['ranger'],
  feiticeiro: ['sorcerer'],
  bruxo: ['warlock'],
  barbaro: ['barbarian'],

  // Equipamento e itens
  espada: ['sword'],
  'espada longa': ['longsword'],
  'espada curta': ['shortsword'],
  'espada grande': ['greatsword'],
  machado: ['axe'],
  arco: ['bow'],
  'arco longo': ['longbow'],
  'arco curto': ['shortbow'],
  besta: ['crossbow'],
  adaga: ['dagger'],
  cajado: ['staff'],
  lanca: ['spear', 'lance'],
  maca: ['mace'],
  martelo: ['hammer'],
  alabarda: ['halberd'],
  armadura: ['armor'],
  'armadura de couro': ['leather armor'],
  'cota de malha': ['chain mail'],
  escudo: ['shield'],
  elmo: ['helm'],
  botas: ['boots'],
  luvas: ['gloves', 'gauntlets'],
  manoplas: ['gauntlets'],
  manto: ['cloak', 'mantle'],
  capa: ['cloak', 'cape'],
  anel: ['ring'],
  amuleto: ['amulet'],
  pocao: ['potion'],
  'pocao de cura': ['potion of healing'],
  varinha: ['wand'],
  cetro: ['rod', 'staff'],
  pergaminho: ['scroll'],
  tocha: ['torch'],
  corda: ['rope'],
  mochila: ['backpack'],
  racoes: ['rations'],
  cantil: ['waterskin'],
})

// Chaves normalizadas (mesma regra do índice) → termos em inglês.
const NORMALIZED_ALIASES = new Map(
  Object.entries(PT_ALIASES).map(([key, values]) => [
    key
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[\u00a0_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
    values.map((value) =>
      value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase(),
    ),
  ]),
)

// Expande uma consulta normalizada em termos alternativos em inglês.
// Frase inteira primeiro (ex.: "bola de fogo" → ["fireball"]); senão tenta
// traduzir tokens individuais conhecidos (ex.: "dragao de fogo" →
// ["dragon", "fire", "flame"]). Sem tradução conhecida → [].
export function expandAliases(normalizedQuery) {
  if (typeof normalizedQuery !== 'string' || normalizedQuery === '') return []
  const exact = NORMALIZED_ALIASES.get(normalizedQuery)
  if (exact) return [...new Set(exact)]
  const tokens = normalizedQuery.split(' ').filter(Boolean)
  if (tokens.length <= 1) return []
  const expanded = new Set()
  for (const token of tokens) {
    const terms = NORMALIZED_ALIASES.get(token)
    if (terms) for (const term of terms) expanded.add(term)
  }
  return [...expanded]
}
