import { computeBase } from './sheet-calc-base.js'
import { computeCombat } from './sheet-calc-combat.js'
import { computeMagic } from './sheet-calc-magic.js'

export function deriveSheet(sheet) {
  const base = computeBase(sheet)
  return {
    ...base,
    ...computeCombat(sheet, base),
    ...computeMagic(sheet, base),
  }
}
