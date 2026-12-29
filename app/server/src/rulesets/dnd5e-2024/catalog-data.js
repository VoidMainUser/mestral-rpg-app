// Metadados do catálogo SRD do ruleset `dnd5e-2024` (ARQ-08/MEL-29).
// Fonte única dos tipos de catálogo, edição, origem e arquivo de snapshot;
// `catalog-snapshot.js` re-exporta estes nomes e mantém as funções de
// validação/construção do snapshot (que são genéricas ao formato do arquivo).
export const CATALOG_EDITION = 'SRD 5.2.1'

export const SNAPSHOT_FILE = 'srd-5.2.1.json'

export const CATALOG_SOURCE = Object.freeze({
  repository: '5e-bits/5e-srd-api',
  commit: '4a936a9047ac73354d57c36c0e0d2dbfc47c8d25',
  path: 'packages/5e-database/src/2024/en',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
})

export const CATALOG_TYPES = Object.freeze([
  Object.freeze({
    type: 'spells',
    label: 'Magias',
    file: '5e-SRD-Spells.json',
    sha256: '7fff694debc6aa2a0671a8e3045ab1cec42bcc6da74a7b4ef36bc71e9663d98d',
  }),
  Object.freeze({
    type: 'magic-items',
    label: 'Itens mágicos',
    file: '5e-SRD-Magic-Items.json',
    sha256: '1599fae94b4cb626423fbf018ac97c20e1771a28dde152a915315548252ed204',
  }),
  Object.freeze({
    type: 'equipment',
    label: 'Equipamentos',
    file: '5e-SRD-Equipment.json',
    sha256: '8b67b6186103007ef4fad0f6991f1010c13d8434c231e3c836d66bf12b61bcd6',
  }),
  Object.freeze({
    type: 'monsters',
    label: 'Monstros',
    file: '5e-SRD-Monsters.json',
    sha256: '71c37d1a8ec3a91180fc9f416ed3b0f39bc634d45bd687bd4c39159b3ba8a284',
  }),
  Object.freeze({
    type: 'classes',
    label: 'Classes',
    file: '5e-SRD-Classes.json',
    sha256: 'dd148b6f804e155af5bb6b624d7c084c45ec2af255ced567996e08cb079c63c2',
  }),
  Object.freeze({
    type: 'subclasses',
    label: 'Subclasses',
    file: '5e-SRD-Subclasses.json',
    sha256: '739e673b125feecd4cbe5bb994f87991a266d46b2feb871ef1ca5a98d5ddf69c',
  }),
  Object.freeze({
    type: 'species',
    label: 'Espécies',
    file: '5e-SRD-Species.json',
    sha256: 'f7ca52628c680a5b4e051bb4d6a9ded44a6a9ecef60a7c923140da9ce442ea5c',
  }),
  Object.freeze({
    type: 'subspecies',
    label: 'Subespécies',
    file: '5e-SRD-Subspecies.json',
    sha256: '7c4f422aeb2d6990f692168747a5ca860e65f4658a4012f5206dee58099976d3',
  }),
  Object.freeze({
    type: 'backgrounds',
    label: 'Antecedentes',
    file: '5e-SRD-Backgrounds.json',
    sha256: 'a4b8e0e470f931150fd3e7c1c8858edd4dd62e00c72c756f481ada47dae2431a',
  }),
  Object.freeze({
    type: 'feats',
    label: 'Talentos',
    file: '5e-SRD-Feats.json',
    sha256: '36670e6782126799f577b6e3d124ac23cccde071679a0e513e52d200b3ea2156',
  }),
  Object.freeze({
    type: 'conditions',
    label: 'Condições',
    file: '5e-SRD-Conditions.json',
    sha256: '8c1d49897efa0f8cfd366f36f8cee62ed10b1bff051d3c6ce5827dfbb02a737a',
  }),
  Object.freeze({
    type: 'weapon-masteries',
    label: 'Maestrias de arma',
    file: '5e-SRD-Weapon-Mastery-Properties.json',
    sha256: '0932ec552adfc63fdf87d8e5c3fad4035a728092c78e1c8a32a8712c4ce6d969',
  }),
  Object.freeze({
    type: 'skills',
    label: 'Perícias',
    file: '5e-SRD-Skills.json',
    sha256: 'f3aa1afd9c2f132882cbb17f72a41482f7578d167e72d166259d1455c4b73887',
  }),
  Object.freeze({
    type: 'traits',
    label: 'Traços',
    file: '5e-SRD-Traits.json',
    sha256: 'be1a046b86e0dfceb49e35f70c316a257eef7eb3a685c2dcc919d1fb92b5351e',
  }),
])

export const EXPECTED_COUNTS = Object.freeze({
  spells: 339,
  'magic-items': 277,
  equipment: 182,
  monsters: 341,
  classes: 12,
  subclasses: 12,
  species: 9,
  subspecies: 24,
  backgrounds: 4,
  feats: 17,
  conditions: 15,
  'weapon-masteries': 8,
  skills: 18,
  traits: 68,
})

export const ACCEPTANCE_NAMES = Object.freeze({
  'magic-items': Object.freeze([
    'Energy Bow',
    'Bead of Nourishment',
    'Cloak of Invisibility',
    'Potion of Vitality',
    'Sentinel Shield',
  ]),
  monsters: Object.freeze(['Knight', 'Giant Octopus']),
})
