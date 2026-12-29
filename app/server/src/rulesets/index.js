// Registry de rulesets (ARQ-08/MEL-29).
//
// Contrato `Ruleset` (ver docs/adr/0010-seam-rulesets-dnd5e-2024.md):
//   {
//     id: string,                    // chave estável (campaigns.system)
//     label: string,                 // nome exibível
//     edition: string,               // edição do catálogo (ex.: 'SRD 5.2.1')
//     transfer: { system: string },  // valor aceito em campaign.system no export/import v1/v2
//     catalog: { edition, snapshotFile, source, types, expectedCounts, acceptanceNames },
//     rules: { abilities, abilityLabels, skills, skillIds, conditions, conditionIds,
//              sheetConditionIds, masteries, masteryIds, classKeys, classCasting,
//              preparedFormulaKeys, classKeyFromName },
//     sheet: { schemaVersion, schema, limits, defaultSheet, validate, describeIssue, normalize },
//     calc: { deriveSheet, abilityModifier, proficiencyBonusForLevel, sumAdjustments,
//             computeBase, computeHitPoints, computeCombat, computeMagic },
//   }
//
// Hoje existe UM ruleset registrado (`dnd5e-2024`) e é o padrão. Multi-sistema/
// homebrew/UI de troca NÃO estão habilitados: o registry existe para que o
// encaixe seja explicito e testável, não para rotear campanhas por sistema
// ainda. Para adicionar um sistema: crie `./<id>.js` implementando o objeto
// acima e registre-o em `RULESETS` (ver ADR-0010 para a lista de decisões
// pendentes antes de habilitar em produção).
import DND5E_2024 from './dnd5e-2024.js'

export const DEFAULT_RULESET_ID = 'dnd5e-2024'

export const RULESETS = Object.freeze({
  [DND5E_2024.id]: DND5E_2024,
})

export const RULESET_IDS = Object.freeze(Object.keys(RULESETS))

export class RulesetError extends Error {
  constructor(code, detail) {
    super(detail ? `${code}: ${detail}` : code)
    this.name = 'RulesetError'
    this.code = code
  }
}

export function isKnownRuleset(id) {
  return typeof id === 'string' && Object.hasOwn(RULESETS, id)
}

export function getRuleset(id = DEFAULT_RULESET_ID) {
  if (!isKnownRuleset(id)) {
    throw new RulesetError(
      'RULESET_UNKNOWN',
      `${String(id)} (sistemas suportados: ${RULESET_IDS.join(', ')})`,
    )
  }
  return RULESETS[id]
}

export function listRulesets() {
  return RULESET_IDS.map((id) => ({
    id,
    label: RULESETS[id].label,
    edition: RULESETS[id].edition,
    default: id === DEFAULT_RULESET_ID,
  }))
}

export const DEFAULT_RULESET = RULESETS[DEFAULT_RULESET_ID]
