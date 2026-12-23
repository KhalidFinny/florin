import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: './src/db/schema.ts',
  out: './migrations',
  // Migrations are applied by `wrangler d1 migrations apply`, so drizzle-kit only
  // generates SQL files here and never talks to a database directly.
})
