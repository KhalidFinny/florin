import { Elysia } from 'elysia'
import { CloudflareAdapter } from 'elysia/adapter/cloudflare-worker'
import { adminRoutes } from './modules/admin'
import { catalogueRoutes } from './modules/catalogue'
import { health } from './modules/health'
import { orderRoutes } from './modules/orders'
import { photoRoutes } from './modules/photos'
import { releaseExpired } from './lib/holds'

const app = new Elysia({ adapter: CloudflareAdapter, prefix: '/api' })
  .onError(({ code, error, set }) => {
    if (code === 'VALIDATION') {
      set.status = 422
      return { error: 'invalid request', detail: error.message }
    }
    if (code === 'NOT_FOUND') {
      set.status = 404
      return { error: 'not found' }
    }
    console.error('unhandled', code, error)
    set.status = 500
    return { error: 'something went wrong' }
  })
  // The site fetches this API from its own server, so CORS only matters for local
  // tooling and for the buyer tracking page if it ever calls directly.
  .onAfterHandle(({ set }) => {
    set.headers['access-control-allow-origin'] = '*'
    set.headers['access-control-allow-headers'] = 'authorization, content-type'
    set.headers['access-control-allow-methods'] = 'GET, POST, PATCH, PUT, OPTIONS'
  })
  .options('/*', () => new Response(null, { status: 204 }))
  .use(health)
  .use(catalogueRoutes)
  .use(orderRoutes)
  .use(adminRoutes)
  .use(photoRoutes)
  .get('/', () => ({ name: 'Florin API', docs: '/api/health' }))
  .compile()

export type App = typeof app
export default app

// Holds lapse with their collection window. The catalogue read is the safety net for a run
// that arrives late, so this only has to be roughly on time.
export async function scheduled(): Promise<void> {
  await releaseExpired(Date.now())
}
