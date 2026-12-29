import { CLASS_CASTING, classKeyFromName } from './srd2024.js'

const zeroSlots = () => [0, 0, 0, 0, 0, 0, 0, 0, 0]

export const FULL_CASTER_SLOTS = [
  null,
  [2, 0, 0, 0, 0, 0, 0, 0, 0],
  [3, 0, 0, 0, 0, 0, 0, 0, 0],
  [4, 2, 0, 0, 0, 0, 0, 0, 0],
  [4, 3, 0, 0, 0, 0, 0, 0, 0],
  [4, 3, 2, 0, 0, 0, 0, 0, 0],
  [4, 3, 3, 0, 0, 0, 0, 0, 0],
  [4, 3, 3, 1, 0, 0, 0, 0, 0],
  [4, 3, 3, 2, 0, 0, 0, 0, 0],
  [4, 3, 3, 3, 1, 0, 0, 0, 0],
  [4, 3, 3, 3, 2, 0, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
]

export const PACT_SLOTS = [
  null,
  [1, 1],
  [2, 1],
  [2, 2],
  [2, 2],
  [2, 3],
  [2, 3],
  [2, 4],
  [2, 4],
  [2, 5],
  [2, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [3, 5],
  [4, 5],
  [4, 5],
  [4, 5],
  [4, 5],
]

export function spellSlotsForClass(className, level) {
  const key = classKeyFromName(className)
  const kind = CLASS_CASTING[key] ?? null
  const slots = zeroSlots()
  if (!Number.isInteger(level) || level < 1 || level > 20) {
    return { kind, slots }
  }
  if (kind === 'full') {
    return { kind, slots: [...FULL_CASTER_SLOTS[level]] }
  }
  if (kind === 'half') {
    return { kind, slots: [...FULL_CASTER_SLOTS[Math.ceil(level / 2)]] }
  }
  if (kind === 'pact') {
    const [count, slotLevel] = PACT_SLOTS[level]
    slots[slotLevel - 1] = count
    return { kind, slots }
  }
  return { kind, slots }
}
