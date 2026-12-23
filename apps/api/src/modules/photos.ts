import { Elysia } from 'elysia'
import { env } from 'cloudflare:workers'

// Species photos live in R2 and are served through the worker, so the bucket never
// has to be public and the URL stays on our own origin.
export const photoRoutes = new Elysia({ prefix: '/photos' }).get('/*', async ({ params, status }) => {
  const key = (params as { '*': string })['*']
  if (!key) return status(404, { error: 'not found' })

  const object = await env.PHOTOS.get(key)
  if (!object) return status(404, { error: 'not found' })

  return new Response(object.body, {
    headers: {
      'content-type': object.httpMetadata?.contentType ?? 'application/octet-stream',
      'cache-control': 'public, max-age=86400',
      etag: object.httpEtag,
    },
  })
})
