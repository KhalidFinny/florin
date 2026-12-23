import type { Species } from '../db/schema'

export type Slot = { speciesId: string; color: string }

export type QuoteLine = {
  speciesId: string
  speciesName: string
  stems: number
  units: number
  unitPrice: number
  amount: number
}

export type Quote = {
  lines: QuoteLine[]
  total: number
  // Slots whose species cannot cover the request. Empty means the shop can make it.
  shortage: { speciesId: string; needed: number; available: number }[]
}

// A bunch species is billed in whole bunches, so four rose stems from a bunch of ten
// still cost one bunch. A stem species is billed per stem. This is the only place
// that rule lives.
export function quoteSlots(speciesList: Species[], slots: Slot[]): Quote {
  const byId = new Map(speciesList.map((item) => [item.id, item]))
  const counts = new Map<string, number>()

  for (const slot of slots) {
    counts.set(slot.speciesId, (counts.get(slot.speciesId) ?? 0) + 1)
  }

  const lines: QuoteLine[] = []
  const shortage: Quote['shortage'] = []

  for (const [speciesId, stems] of counts) {
    const item = byId.get(speciesId)
    if (!item) continue

    const units = item.unitType === 'bunch' ? Math.ceil(stems / item.stemsPerUnit) : stems
    lines.push({
      speciesId,
      speciesName: item.name,
      stems,
      units,
      unitPrice: item.pricePerUnit,
      amount: units * item.pricePerUnit,
    })

    // The reserve is a floor the shop never sells below, so it is not available to a buyer.
    const sellable = Math.max(0, item.unitsInStock - item.reserve)
    if (units > sellable) {
      shortage.push({ speciesId, needed: units, available: sellable })
    }
  }

  lines.sort((a, b) => a.speciesName.localeCompare(b.speciesName))

  return {
    lines,
    total: lines.reduce((sum, line) => sum + line.amount, 0),
    shortage,
  }
}
