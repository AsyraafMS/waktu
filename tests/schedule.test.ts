import { describe, expect, it } from 'vitest'
import {
  formatClock, formatCountdown, formatDate, heroAt, timesOn, togglePin,
} from '../src/lib/schedule'

const at = (iso: string) => Date.parse(`${iso}+08:00`)
const MINUTE = 60_000
const midnight = at('2026-12-23T00:00:00')
const noon = at('2026-12-23T12:00:00')
const today = timesOn(noon)

describe('automatic countdown', () => {
  it('targets the next prayer at its listed minute', () => {
    expect(heroAt(noon, null)).toEqual({
      name: 'dhuhr', at: midnight + today.dhuhr * MINUTE, pinned: false,
    })
  })

  it('moves to the next prayer exactly when the countdown reaches zero', () => {
    const dhuhr = midnight + today.dhuhr * MINUTE
    expect(heroAt(dhuhr - 1, null).name).toBe('dhuhr')
    expect(heroAt(dhuhr, null).name).toBe('asr')
  })

  it('never selects Syuruk by itself', () => {
    expect(heroAt(midnight + today.fajr * MINUTE, null).name).toBe('dhuhr')
  })

  it("keeps tomorrow's Fajr as one fixed target across midnight", () => {
    // Fajr moves by a minute between these two days.
    const before = at('2026-12-23T23:59:59')
    const after = at('2026-12-24T00:00:00')
    expect(heroAt(before, null)).toEqual(heroAt(after, null))
  })

  it('uses the Kuala Lumpur date even while UTC is on the previous day', () => {
    expect(formatDate(at('2026-12-24T01:00:00'))).toBe('Thursday, 24 December 2026')
  })
})

describe('pinning', () => {
  it('pins a prayer that is later today', () => {
    expect(heroAt(noon, togglePin(null, 'isha', noon))).toEqual({
      name: 'isha', at: midnight + today.isha * MINUTE, pinned: true,
    })
  })

  it('pins Syuruk, and counts to tomorrow once it has passed today', () => {
    const tomorrow = at('2026-12-24T00:00:00')
    expect(heroAt(noon, togglePin(null, 'sunrise', noon))).toEqual({
      name: 'sunrise', at: tomorrow + timesOn(tomorrow).sunrise * MINUTE, pinned: true,
    })
  })

  it('returns to automatic when the pinned prayer is tapped again', () => {
    const pin = togglePin(null, 'isha', noon)
    expect(togglePin(pin, 'isha', noon)).toBeNull()
  })

  it('replaces the pin when another prayer is tapped', () => {
    const pin = togglePin(null, 'isha', noon)
    expect(togglePin(pin, 'asr', noon)?.name).toBe('asr')
  })

  it('releases the pin when its countdown reaches zero', () => {
    const pin = togglePin(null, 'asr', noon)
    const asr = midnight + today.asr * MINUTE
    expect(heroAt(asr - 1, pin)).toMatchObject({ name: 'asr', pinned: true })
    expect(heroAt(asr, pin)).toMatchObject({ name: 'maghrib', pinned: false })
    expect(togglePin(pin, 'asr', asr)?.at).toBeGreaterThan(asr)
  })
})

describe('formatting', () => {
  it('pads clock times', () => {
    expect(formatClock(358)).toBe('05:58')
    expect(formatClock(1225)).toBe('20:25')
  })

  it('shows whole seconds left and does not show zero early', () => {
    expect(formatCountdown((2 * 3600 + 47 * 60 + 13) * 1000)).toBe('02:47:13')
    expect(formatCountdown(1)).toBe('00:00:01')
  })
})
