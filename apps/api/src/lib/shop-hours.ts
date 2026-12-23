import { env } from 'cloudflare:workers'

// Jakarta is UTC+7 with no daylight saving, so a fixed offset is exact. Every function here
// takes the clock as an argument, which is what makes a faked 23:00 testable.
const OFFSET_MS = 7 * 60 * 60 * 1000
const MINUTE_MS = 60_000
const DAY_MS = 86_400_000

export type Hours = {
  /** Jakarta weekdays the shop opens on. 0 is Sunday, 1 is Monday. */
  days: number[]
  openMinute: number
  closeMinute: number
  /** How long a bunch takes to make, counted from the moment the order is placed. */
  makeMinutes: number
  /** How long a collection window lasts. */
  windowMinutes: number
}

export type Window = { from: number; to: number }

// Tuesday to Sunday, 08:00 to 19:00, closed Monday. The shop is fictional, so this is a
// stated assumption rather than a discovered fact; it lives in config so it is visible.
export const DEFAULT_HOURS: Hours = {
  days: [0, 2, 3, 4, 5, 6],
  openMinute: 8 * 60,
  closeMinute: 19 * 60,
  makeMinutes: 120,
  windowMinutes: 120,
}

export function hoursFromEnv(): Hours {
  const vars = env as unknown as Record<string, string | undefined>
  const rawDays = vars.SHOP_OPEN_DAYS
  const days = rawDays
    ? rawDays
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6)
    : DEFAULT_HOURS.days

  const minute = (key: string, fallback: number) => {
    const raw = vars[key]
    const value = raw === undefined ? Number.NaN : Number(raw)
    return Number.isFinite(value) && value >= 0 && value <= 24 * 60 ? value : fallback
  }

  return {
    days: days.length > 0 ? days : DEFAULT_HOURS.days,
    openMinute: minute('SHOP_OPEN_MINUTE', DEFAULT_HOURS.openMinute),
    closeMinute: minute('SHOP_CLOSE_MINUTE', DEFAULT_HOURS.closeMinute),
    makeMinutes: minute('SHOP_MAKE_MINUTES', DEFAULT_HOURS.makeMinutes),
    windowMinutes: minute('SHOP_WINDOW_MINUTES', DEFAULT_HOURS.windowMinutes),
  }
}

/** Midnight at the start of the Jakarta day containing `at`. */
export function dayStart(at: number): number {
  const shifted = at + OFFSET_MS
  return shifted - (shifted % DAY_MS) - OFFSET_MS
}

export function minuteOfDay(at: number): number {
  return Math.floor(((at + OFFSET_MS) % DAY_MS) / MINUTE_MS)
}

export function weekday(at: number): number {
  return new Date(at + OFFSET_MS).getUTCDay()
}

export function isOpen(at: number, hours: Hours): boolean {
  if (!hours.days.includes(weekday(at))) return false
  const minute = minuteOfDay(at)
  return minute >= hours.openMinute && minute < hours.closeMinute
}

/** The next moment the shop is open: `at` itself when it is already open. */
export function nextOpen(at: number, hours: Hours): number {
  if (isOpen(at, hours)) return at

  for (let offset = 0; offset <= 8; offset++) {
    const day = dayStart(at) + offset * DAY_MS
    if (!hours.days.includes(weekday(day))) continue

    const open = day + hours.openMinute * MINUTE_MS
    const close = day + hours.closeMinute * MINUTE_MS
    if (open > at) return open
    if (at < close) return at
  }

  return at
}

/**
 * Collection windows the shop can staff. Blocks align to opening time, and a block is only
 * offered if it ends after the make time, so a 10:30 order starts at 12:00 and never at 08:00.
 */
export function windowsAfter(at: number, count: number, hours: Hours): Window[] {
  const earliest = at + hours.makeMinutes * MINUTE_MS
  const length = hours.windowMinutes * MINUTE_MS
  const windows: Window[] = []

  for (let offset = 0; offset <= 14 && windows.length < count; offset++) {
    const day = dayStart(at) + offset * DAY_MS
    if (!hours.days.includes(weekday(day))) continue

    const open = day + hours.openMinute * MINUTE_MS
    const close = day + hours.closeMinute * MINUTE_MS

    for (let start = open; start + length <= close; start += length) {
      const to = start + length
      if (to <= earliest) continue
      windows.push({ from: start, to })
      if (windows.length === count) break
    }
  }

  return windows
}
