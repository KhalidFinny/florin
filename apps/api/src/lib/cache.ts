import { env } from 'cloudflare:workers'

// Stock and the preset list change a few times a day, not a few times a second, so a
// short KV cache takes the read load off D1 and nothing goes stale in a way a buyer
// would notice.
const CATALOGUE_KEY = 'catalogue:v1'
const TTL_SECONDS = 60

export async function readCatalogueCache<T>(): Promise<T | null> {
  const cached = await env.CACHE.get(CATALOGUE_KEY, 'json')
  return (cached as T | null) ?? null
}

export async function writeCatalogueCache(value: unknown): Promise<void> {
  await env.CACHE.put(CATALOGUE_KEY, JSON.stringify(value), { expirationTtl: TTL_SECONDS })
}

// Called by anything that changes stock or presets, so a write is visible immediately.
export async function invalidateCatalogue(): Promise<void> {
  await env.CACHE.delete(CATALOGUE_KEY)
}
