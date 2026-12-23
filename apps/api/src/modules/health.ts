import { Elysia } from 'elysia'
import { env } from 'cloudflare:workers'
import { hoursFromEnv, isOpen, nextOpen } from '../lib/shop-hours'

export const health = new Elysia({ prefix: '/health' }).get('/', () => {
  const now = Date.now()
  const hours = hoursFromEnv()

  return {
    ok: true,
    shop: env.SHOP_NAME,
    timezone: env.TIMEZONE,
    runtime: 'cloudflare-worker',
    hours,
    isOpen: isOpen(now, hours),
    opensAt: nextOpen(now, hours),
    now,
  }
})
