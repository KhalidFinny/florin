import { env } from 'cloudflare:workers'

const encoder = new TextEncoder()

// Admin access is one shared password, sent as a bearer token. There is no user
// table and no session store, which is the whole point at this size.
export function isAdmin(request: Request): boolean {
  const header = request.headers.get('authorization')
  if (!header?.startsWith('Bearer ')) return false

  const supplied = header.slice('Bearer '.length)
  const expected = env.ADMIN_TOKEN
  if (!expected) return false

  return timingSafeEqual(supplied, expected)
}

function timingSafeEqual(a: string, b: string): boolean {
  const left = encoder.encode(a)
  const right = encoder.encode(b)
  if (left.length !== right.length) return false

  let diff = 0
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i]
  return diff === 0
}

export function randomToken(bytes = 16): string {
  const buffer = crypto.getRandomValues(new Uint8Array(bytes))
  return [...buffer].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

// Short human reference the florist can say out loud: FL-7K3M2Q.
export function orderRef(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  const buffer = crypto.getRandomValues(new Uint8Array(6))
  const body = [...buffer].map((byte) => alphabet[byte % alphabet.length]).join('')
  return `FL-${body}`
}
