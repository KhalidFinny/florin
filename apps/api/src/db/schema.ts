import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

// Money is integer rupiah. Times are epoch milliseconds, as everywhere else in this stack.

export const species = sqliteTable(
  'species',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    // A bunch species is sold in whole bunches; a stem species is sold one by one.
    unitType: text('unit_type', { enum: ['stem', 'bunch'] }).notNull(),
    stemsPerUnit: integer('stems_per_unit').notNull().default(1),
    pricePerUnit: integer('price_per_unit').notNull(),
    unitsInStock: integer('units_in_stock').notNull().default(0),
    // Units held back for walk-ins and substitutions. Sellable stock is stock minus this.
    reserve: integer('reserve').notNull().default(0),
    colors: text('colors', { mode: 'json' }).$type<string[]>().notNull(),
    photoKey: text('photo_key'),
    sort: integer('sort').notNull().default(0),
    updatedAt: integer('updated_at').notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index('species_sort_idx').on(table.sort)],
)

export const presets = sqliteTable(
  'presets',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    note: text('note').notNull(),
    price: integer('price').notNull(),
    // The recipe: one entry per slot, in the order the renderer places them.
    slots: text('slots', { mode: 'json' }).$type<{ speciesId: string; color: string }[]>().notNull(),
    sort: integer('sort').notNull().default(0),
    updatedAt: integer('updated_at').notNull().default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index('presets_sort_idx').on(table.sort)],
)

export const orders = sqliteTable(
  'orders',
  {
    id: text('id').primaryKey(),
    ref: text('ref').notNull(),
    buyerName: text('buyer_name').notNull(),
    phone: text('phone').notNull(),
    note: text('note'),
    fulfilment: text('fulfilment', { enum: ['pickup', 'delivery'] }).notNull(),
    status: text('status', {
      enum: ['requested', 'confirmed', 'rejected', 'ready', 'collected', 'delivered', 'cancelled'],
    })
      .notNull()
      .default('requested'),
    slots: text('slots', { mode: 'json' }).$type<{ speciesId: string; color: string }[]>().notNull(),
    estimate: integer('estimate').notNull(),
    finalPrice: integer('final_price'),
    readyAt: integer('ready_at'),
    // The collection window the buyer chose, and when the hold on the stems lapses.
    pickupFrom: integer('pickup_from'),
    pickupTo: integer('pickup_to'),
    heldUntil: integer('held_until'),
    afterHours: integer('after_hours', { mode: 'boolean' }).notNull().default(false),
    photoKey: text('photo_key'),
    staffNote: text('staff_note'),
    // Buyer access: the token in the tracking link, never the raw id.
    accessToken: text('access_token').notNull(),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('orders_ref_idx').on(table.ref),
    index('orders_status_created_idx').on(table.status, table.createdAt),
    index('orders_token_idx').on(table.accessToken),
  ],
)

export const orderLines = sqliteTable(
  'order_lines',
  {
    id: text('id').primaryKey(),
    orderId: text('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    speciesId: text('species_id').notNull(),
    speciesName: text('species_name').notNull(),
    stems: integer('stems').notNull(),
    units: integer('units').notNull(),
    unitPrice: integer('unit_price').notNull(),
    amount: integer('amount').notNull(),
  },
  (table) => [index('order_lines_order_idx').on(table.orderId)],
)

export type Species = typeof species.$inferSelect
export type Preset = typeof presets.$inferSelect
export type Order = typeof orders.$inferSelect
export type OrderLine = typeof orderLines.$inferSelect
