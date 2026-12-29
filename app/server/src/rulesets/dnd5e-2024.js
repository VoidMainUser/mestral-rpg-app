// Ruleset `dnd5e-2024` — D&D 5e (2024) / SRD 5.2.1 em PT-BR (ARQ-08/MEL-29).
//
// Este módulo é a implementação do contrato Ruleset descrito em
// `docs/adr/0010-seam-rulesets-dnd5e-2024.md`. Ele apenas reúne, num único
// objeto, as peças que já existiam no servidor (vocabulário em
// `./dnd5e-2024/srd.js`, metadados de catálogo em `./dnd5e-2024/catalog-data.js`,
// validação em `../sheet-schema.js`, cálculo em `../sheet-calc*.js`). Não há
// cópia nova de dado nem mudança de comportamento: os módulos históricos
// (`srd2024.js`, `catalog-snapshot.js`) re-exportam destas fontes.
import * as srd from './dnd5e-2024/srd.js'
import { SNAPSHOT_FILE } from './dnd5e-2024/catalog-data.js'
import {
  ACCEPTANCE_NAMES,
  CATALOG_EDITION,
  CATALOG_SOURCE,
  CATALOG_TYPES,
  EXPECTED_COUNTS,
} from '../catalog-snapshot.js'
import {
  LIMITS,
  SHEET_SCHEMA_VERSION,
  defaultSheet,
  describeSheetIssue,
  normalizeSheet,
  sheetSchema,
  validateSheet,
} from '../sheet-schema.js'
import { deriveSheet } from '../sheet-calc.js'
import {
  abilityModifier,
  computeBase,
  proficiencyBonusForLevel,
  sumAdjustments,
} from '../sheet-calc-base.js'
import { computeCombat, computeHitPoints } from '../sheet-calc-combat.js'
import { computeMagic } from '../sheet-calc-magic.js'

export const RULESET_ID = 'dnd5e-2024'

export const DND5E_2024 = {
  id: RULESET_ID,
  label: 'D&D 5e (2024)',
  edition: CATALOG_EDITION,
  // Sistema de regras fixa o vocabulário e o contrato de transferência v1/v2.
  transfer: { system: RULESET_ID },
  catalog: {
    edition: CATALOG_EDITION,
    snapshotFile: SNAPSHOT_FILE,
    source: CATALOG_SOURCE,
    types: CATALOG_TYPES,
    expectedCounts: EXPECTED_COUNTS,
    acceptanceNames: ACCEPTANCE_NAMES,
  },
  rules: {
    abilities: srd.ABILITIES,
    abilityLabels: srd.ABILITY_LABELS,
    skills: srd.SKILLS,
    skillIds: srd.SKILL_IDS,
    conditions: srd.CONDITIONS,
    conditionIds: srd.CONDITION_IDS,
    sheetConditionIds: srd.SHEET_CONDITION_IDS,
    masteries: srd.MASTERIES,
    masteryIds: srd.MASTERY_IDS,
    classKeys: srd.CLASS_KEYS,
    classCasting: srd.CLASS_CASTING,
    preparedFormulaKeys: srd.PREPARED_FORMULA_KEYS,
    classKeyFromName: srd.classKeyFromName,
  },
  sheet: {
    schemaVersion: SHEET_SCHEMA_VERSION,
    schema: sheetSchema,
    limits: LIMITS,
    defaultSheet,
    validate: validateSheet,
    describeIssue: describeSheetIssue,
    normalize: normalizeSheet,
  },
  calc: {
    deriveSheet,
    abilityModifier,
    proficiencyBonusForLevel,
    sumAdjustments,
    computeBase,
    computeHitPoints,
    computeCombat,
    computeMagic,
  },
}

export default DND5E_2024
