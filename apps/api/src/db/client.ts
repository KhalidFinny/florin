import { drizzle } from 'drizzle-orm/d1'
import { env } from 'cloudflare:workers'
import * as schema from './schema'

// `env` is not part of Elysia's request context on the Cloudflare adapter, so it is
// imported from the runtime module instead of read off the handler argument.
export const db = () => drizzle(env.DB, { schema })

export type Database = ReturnType<typeof db>
