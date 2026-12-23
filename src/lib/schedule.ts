import { nextPrayer, solarTimes, type SolarTimes } from './prayer'

export type RowName = keyof SolarTimes

/** A pin targets one instant, so it expires by itself when that instant arrives. */
export interface Pin {
  name: RowName
  at: number
}

const LATITUDE = 3.139
const LONGITUDE = 101.6869
const TZ_HOURS = 8
const MINUTE = 60_000
const DAY = 1440 * MINUTE

/** Shifts an instant so that its UTC fields read as Kuala Lumpur wall time. */
const wallTime = (now: number) => now + TZ_HOURS * 60 * MINUTE

const midnightOf = (now: number) => now - (wallTime(now) % DAY)

export function timesOn(now: number): SolarTimes {
  const day = new Date(wallTime(now))
  const date = { y: day.getUTCFullYear(), m: day.getUTCMonth() + 1, d: day.getUTCDate() }
  return solarTimes(date, LATITUDE, LONGITUDE, TZ_HOURS)
}

/** Today's time for the row, or tomorrow's once today's has arrived. */
function nextOccurrence(name: RowName, now: number): number {
  const midnight = midnightOf(now)
  const today = midnight + timesOn(now)[name] * MINUTE
  if (today > now) return today
  return midnight + DAY + timesOn(midnight + DAY)[name] * MINUTE
}

const isActive = (pin: Pin | null, now: number): pin is Pin => pin !== null && pin.at > now

export function heroAt(now: number, pin: Pin | null): Pin & { pinned: boolean } {
  if (isActive(pin, now)) return { ...pin, pinned: true }
  const { name } = nextPrayer((now - midnightOf(now)) / MINUTE, timesOn(now))
  return { name, at: nextOccurrence(name, now), pinned: false }
}

export function togglePin(pin: Pin | null, name: RowName, now: number): Pin | null {
  if (isActive(pin, now) && pin.name === name) return null
  return { name, at: nextOccurrence(name, now) }
}

const pad = (n: number) => String(n).padStart(2, '0')

export const formatClock = (minutes: number) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

export const clockAt = (instant: number) =>
  formatClock(Math.floor((wallTime(instant) % DAY) / MINUTE))

export function formatCountdown(ms: number): string {
  const seconds = Math.ceil(ms / 1000)
  return `${formatClock(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}

export function formatDate(now: number): string {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(wallTime(now))
  return `${part({ weekday: 'long' })}, ${part({ day: 'numeric', month: 'long', year: 'numeric' })}`
}
