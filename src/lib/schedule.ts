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

function addDays(day: string, days: number): string {
  return new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10)
}

function timesOn(day: string, lat: number, lng: number, tz: number): SolarTimes {
  const [y, m, d] = day.split('-').map(Number)
  return solarTimes({ y, m, d }, lat, lng, tz)
}

/**
 * The one day the board shows. `day` and `times` move to tomorrow together when the target
 * (the pinned row, or the next prayer) has already arrived today. `next.at` counts minutes
 * from `nowDay` midnight, so it is 1440 or more after that move.
 */
export function schedule(
  nowDay: string,
  nowMin: number,
  lat: number,
  lng: number,
  tz: number,
  pinned?: RowName,
): { day: string; times: SolarTimes; next: { name: RowName; at: number; inMin: number } } {
  const today = timesOn(nowDay, lat, lng, tz)
  const name = pinned ?? nextPrayer(nowMin, today).name
  if (today[name] > nowMin) {
    const at = today[name]
    return { day: nowDay, times: today, next: { name, at, inMin: at - nowMin } }
  }
  const day = addDays(nowDay, 1)
  const times = timesOn(day, lat, lng, tz)
  const at = 1440 + times[name]
  return { day, times, next: { name, at, inMin: at - nowMin } }
}

export interface Board extends Pin {
  day: string
  times: SolarTimes
  pinned: boolean
}

/** The Kuala Lumpur schedule at an instant, with its target as an instant too. */
function scheduleAt(now: number, pinned?: RowName) {
  const wall = wallTime(now)
  const nowDay = new Date(wall).toISOString().slice(0, 10)
  const nowMin = Math.floor((wall % DAY) / MINUTE)
  const { day, times, next } = schedule(nowDay, nowMin, LATITUDE, LONGITUDE, TZ_HOURS, pinned)
  return { day, times, name: next.name, at: now - (wall % DAY) + next.at * MINUTE }
}

const isActive = (pin: Pin | null, now: number): pin is Pin => pin !== null && pin.at > now

export function boardAt(now: number, pin: Pin | null): Board {
  const active = isActive(pin, now)
  return { ...scheduleAt(now, active ? pin.name : undefined), pinned: active }
}

export function togglePin(pin: Pin | null, name: RowName, now: number): Pin | null {
  if (isActive(pin, now) && pin.name === name) return null
  return { name, at: scheduleAt(now, name).at }
}

const pad = (n: number) => String(n).padStart(2, '0')

export const formatClock = (minutes: number) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

export function formatCountdown(ms: number): string {
  const seconds = Math.ceil(ms / 1000)
  return `${formatClock(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}

export function formatDate(day: string): string {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(Date.parse(day))
  return `${part({ weekday: 'long' })}, ${part({ day: 'numeric', month: 'long', year: 'numeric' })}`
}
