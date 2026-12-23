// Generates migrations/0002_seed.sql from the same recipes the design comps used,
// so the seeded shop and the comp cannot drift apart.
import { readFileSync, writeFileSync } from 'node:fs'

const sheet = JSON.parse(
  readFileSync(new URL('../../../.amp/in/comps/sheet.json', import.meta.url), 'utf8'),
)

const id = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

// Species, priced the way a florist actually sells them.
const species = [
  { id: 'rose', name: 'Rose', unit: 'bunch', per: 10, price: 25000, stock: 4, colors: ['red', 'pink', 'cream'] },
  { id: 'lily', name: 'Lily', unit: 'bunch', per: 5, price: 40000, stock: 3, colors: ['white', 'cream'] },
  { id: 'gerbera', name: 'Gerbera', unit: 'stem', per: 1, price: 15000, stock: 8, colors: ['orange', 'peach', 'yellow'] },
  { id: 'carnation', name: 'Carnation', unit: 'bunch', per: 10, price: 25000, stock: 0, colors: ['pink', 'white'] },
]

// A preset is a product: the stems plus a flat fee for paper, ribbon and the florist's
// time. Deriving it here keeps the displayed price and the stem cost from drifting.
const HANDLING_FEE = 20000

const byId = new Map(species.map((item) => [item.id, item]))

function presetPrice(slots) {
  const stems = new Map()
  for (const [speciesId] of slots) stems.set(speciesId, (stems.get(speciesId) ?? 0) + 1)

  let total = HANDLING_FEE
  for (const [speciesId, count] of stems) {
    const item = byId.get(speciesId)
    if (!item) continue
    const units = item.unit === 'bunch' ? Math.ceil(count / item.per) : count
    total += units * item.price
  }
  return total
}

const esc = (value) => String(value).replace(/'/g, "''")
const json = (value) => `'${esc(JSON.stringify(value))}'`

const lines = [
  '-- Seeded from the design comps. Edit the comp recipes, not this file.',
  '',
  'DELETE FROM presets;',
  'DELETE FROM species;',
  '',
  'INSERT INTO species (id, name, unit_type, stems_per_unit, price_per_unit, units_in_stock, colors, sort) VALUES',
  species
    .map(
      (s, i) =>
        `  ('${s.id}', '${esc(s.name)}', '${s.unit}', ${s.per}, ${s.price}, ${s.stock}, ${json(s.colors)}, ${i})`,
    )
    .join(',\n') + ';',
  '',
  'INSERT INTO presets (id, name, note, price, slots, sort) VALUES',
]

// The comp recipes carry hex colours; the database stores the species and a hex,
// so the renderer never needs a colour table of its own.
const presetRows = sheet.map((item, index) => {
  const slots = item.mix.map(([speciesId, hex]) => ({ speciesId, color: hex }))
  return `  ('${id(item.name)}', '${esc(item.name)}', '${esc(item.note)}', ${presetPrice(item.mix)}, ${json(slots)}, ${index})`
})

lines.push(presetRows.join(',\n') + ';')
lines.push('')

writeFileSync(new URL('../seed/seed.sql', import.meta.url), lines.join('\n'))
console.log(`seeded ${species.length} species and ${sheet.length} presets`)
