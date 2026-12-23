import { Elysia } from 'elysia'
import { asc, desc } from 'drizzle-orm'
import { env } from 'cloudflare:workers'
import { db } from '../db/client'
import { presets, species } from '../db/schema'
import { readCatalogueCache, writeCatalogueCache } from '../lib/cache'
import { releaseExpired } from '../lib/holds'
import { hoursFromEnv, isOpen, nextOpen, windowsAfter, type Hours } from '../lib/shop-hours'

const HOUR_MS = 3_600_000

/** How long stock may go untouched before it stops being presented as confirmed. */
function staleMs(): number {
  const vars = env as unknown as Record<string, string | undefined>
  const hours = Number(vars.SHOP_STALE_HOURS)
  return (Number.isFinite(hours) && hours > 0 ? hours : 48) * HOUR_MS
}

export type ShopState = {
  hours: Hours;
  isOpen: boolean;
  opensAt: number;
  now: number;
  windows: { from: number; to: number }[];
};

export type CataloguePayload = {
  species: Awaited<ReturnType<typeof loadSpecies>>
  presets: Awaited<ReturnType<typeof loadPresets>>
  shop: ShopState
}

// Exported because the admin inventory reads the same rows without the KV cache: the
// florist must never see its own stock through the shop's public 60 second cache.
export async function loadSpecies() {
  const rows = await db().select().from(species).orderBy(asc(species.sort))
  const cutoff = Date.now() - staleMs()

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    unitType: row.unitType,
    stemsPerUnit: row.stemsPerUnit,
    pricePerUnit: row.pricePerUnit,
    unitsInStock: row.unitsInStock,
    // What a buyer may actually take, once the walk-in reserve is set aside.
    sellable: Math.max(0, row.unitsInStock - row.reserve),
    // A human counted this recently. Held stems never move updatedAt, so this stays honest.
    verified: row.updatedAt >= cutoff,
    colors: row.colors,
    photoUrl: row.photoKey ? `/api/photos/${row.photoKey}` : null,
    updatedAt: row.updatedAt,
  }))
}

async function loadPresets() {
  const rows = await db().select().from(presets).orderBy(asc(presets.sort))
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    note: row.note,
    price: row.price,
    slots: row.slots,
  }))
}

export function shopState(now: number): ShopState {
  const hours = hoursFromEnv()
  return {
    hours,
    isOpen: isOpen(now, hours),
    opensAt: nextOpen(now, hours),
    now,
    windows: windowsAfter(now, 4, hours),
  }
}

export async function catalogue(): Promise<CataloguePayload> {
  const cached = await readCatalogueCache<CataloguePayload>()
  if (cached) return cached

  // The safety net for holds whose window has passed: the cron is the main path, but a stale
  // hold must never block a morning sale just because a scheduled run was late.
  await releaseExpired(Date.now())

  const [speciesRows, presetRows] = await Promise.all([loadSpecies(), loadPresets()])
  const payload = { species: speciesRows, presets: presetRows, shop: shopState(Date.now()) }
  await writeCatalogueCache(payload)
  return payload
}

export const catalogueRoutes = new Elysia()
  .get('/species', async () => (await catalogue()).species)
  .get('/presets', async () => (await catalogue()).presets)
  // The landing page needs both in one round trip, plus whether the shop is open.
  .get('/catalogue', async () => catalogue())
  .get('/stock/recent', async () => {
    const rows = await db()
      .select()
      .from(species)
      .orderBy(desc(species.updatedAt))
      .limit(1)
    return { updatedAt: rows[0]?.updatedAt ?? null }
  })
