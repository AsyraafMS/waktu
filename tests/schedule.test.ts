import { describe, expect, it } from 'vitest'
import { solarTimes } from '../src/lib/prayer'
import {
  boardAt, formatClock, formatCountdown, formatDate, schedule, togglePin,
} from '../src/lib/schedule'

const KL = [3.139, 101.6869, 8] as const
const at = (iso: string) => Date.parse(`${iso}+08:00`)
const MINUTE = 60_000
const midnight = at('2026-12-23T00:00:00')
const tomorrowMidnight = at('2026-12-24T00:00:00')
const noon = at('2026-12-23T12:00:00')
const today = solarTimes({ y: 2026, m: 12, d: 23 }, ...KL)
const tomorrow = solarTimes({ y: 2026, m: 12, d: 24 }, ...KL)

const expectNear = (got: number, want: number) =>
  expect(Math.abs(got - want), `got ${got}, want ${want}`).toBeLessThanOrEqual(2)

describe('schedule shows one day', () => {
  it('rolls the whole board to tomorrow when no prayer remains', () => {
    const { day, times, next } = schedule('2026-12-23', 1233, ...KL)
    expect(day).toBe('2026-12-24')
    expect(times).toEqual(tomorrow)
    expect(next.name).toBe('fajr')
    expectNear(times.fajr, 359)
    expect(next.at).toBe(1440 + times.fajr)
    expect(next.inMin).toBe(next.at - 1233)
    expect(formatClock(times.fajr)).toBe(formatClock(next.at % 1440))
  })

  it('stays on today while a prayer remains', () => {
    const { day, times, next } = schedule('2026-12-23', 600, ...KL)
    expect(day).toBe('2026-12-23')
    expect(times).toEqual(today)
    expect(next.name).toBe('dhuhr')
    expectNear(next.at, 793)
    expectNear(next.inMin, 193)
    expect(next.inMin).toBe(next.at - 600)
  })

  it('rolls the whole board when the pinned prayer has passed today', () => {
    const { day, times, next } = schedule('2026-12-23', 992, ...KL, 'dhuhr')
    expect(day).toBe('2026-12-24')
    expect(times).toEqual(tomorrow)
    expect(next).toEqual({ name: 'dhuhr', at: 1440 + 793, inMin: 1440 + 793 - 992 })
  })

  it('stays on today when the pinned prayer is still ahead', () => {
    const { day, next } = schedule('2026-12-23', 992, ...KL, 'isha')
    expect(day).toBe('2026-12-23')
    expect(next.at).toBe(today.isha)
  })

  it('rolls exactly at Isyak, not a minute before', () => {
    expect(schedule('2026-12-23', today.isha - 1, ...KL).day).toBe('2026-12-23')
    expect(schedule('2026-12-23', today.isha, ...KL).day).toBe('2026-12-24')
  })

  it('rolls across a year end', () => {
    expect(schedule('2026-12-31', 1300, ...KL).day).toBe('2027-01-01')
  })
})

describe('automatic countdown', () => {
  it('targets the next prayer at its listed minute', () => {
    expect(boardAt(noon, null)).toEqual({
      day: '2026-12-23', times: today,
      name: 'dhuhr', at: midnight + today.dhuhr * MINUTE, pinned: false,
    })
  })

  it('moves to the next prayer exactly when the countdown reaches zero', () => {
    const dhuhr = midnight + today.dhuhr * MINUTE
    expect(boardAt(dhuhr - 1, null).name).toBe('dhuhr')
    expect(boardAt(dhuhr, null).name).toBe('asr')
  })

  it('never selects Syuruk by itself', () => {
    expect(boardAt(midnight + today.fajr * MINUTE, null).name).toBe('dhuhr')
  })

  it("keeps tomorrow's board unchanged across midnight", () => {
    const before = boardAt(at('2026-12-23T23:59:59'), null)
    expect(before).toEqual({
      day: '2026-12-24', times: tomorrow,
      name: 'fajr', at: tomorrowMidnight + tomorrow.fajr * MINUTE, pinned: false,
    })
    expect(boardAt(tomorrowMidnight, null)).toEqual(before)
  })

  it('uses the Kuala Lumpur date even while UTC is on the previous day', () => {
    expect(formatDate(boardAt(at('2026-12-24T01:00:00'), null).day)).toBe(
      'Thursday, 24 December 2026',
    )
  })
})

describe('pinning', () => {
  it('pins a prayer that is later today', () => {
    expect(boardAt(noon, togglePin(null, 'isha', noon))).toEqual({
      day: '2026-12-23', times: today,
      name: 'isha', at: midnight + today.isha * MINUTE, pinned: true,
    })
  })

  it('pins Syuruk, and shows tomorrow once it has passed today', () => {
    expect(boardAt(noon, togglePin(null, 'sunrise', noon))).toEqual({
      day: '2026-12-24', times: tomorrow,
      name: 'sunrise', at: tomorrowMidnight + tomorrow.sunrise * MINUTE, pinned: true,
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
    expect(boardAt(asr - 1, pin)).toMatchObject({ name: 'asr', pinned: true })
    expect(boardAt(asr, pin)).toMatchObject({ name: 'maghrib', pinned: false })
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
