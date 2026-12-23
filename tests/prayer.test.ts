import { describe, expect, it } from 'vitest'
import { nextPrayer, solarTimes, type SolarTimes } from '../src/lib/prayer'

const KL = [3.139, 101.6869, 8] as const

function expectWithinTwoMinutes(actual: SolarTimes, expected: Partial<SolarTimes>) {
  for (const [name, minute] of Object.entries(expected)) {
    const got = actual[name as keyof SolarTimes]
    expect(Number.isInteger(got), `${name} is a whole minute`).toBe(true)
    expect(Math.abs(got - minute), `${name}: got ${got}, want ${minute}`).toBeLessThanOrEqual(2)
  }
}

// The v0.1 brief listed Asr as 988 (June) and 1009 (December). Those values come from a
// flipped sign on sin(lat) * sin(declination). At those minutes a unit stick's shadow has
// grown by 0.86 and 1.19 since noon. Shafi'i Asr starts when it has grown by exactly 1.
describe('solarTimes', () => {
  it('matches Kuala Lumpur at the June solstice', () => {
    expectWithinTwoMinutes(solarTimes({ y: 2026, m: 6, d: 21 }, ...KL), {
      fajr: 350, dhuhr: 795, asr: 1002, maghrib: 1164, isha: 1240,
    })
  })

  it('matches Kuala Lumpur at the December solstice', () => {
    expectWithinTwoMinutes(solarTimes({ y: 2026, m: 12, d: 21 }, ...KL), {
      fajr: 358, dhuhr: 791, asr: 995, maghrib: 1149, isha: 1224,
    })
  })

  it('puts sunrise as far before solar noon as maghrib is after it', () => {
    const t = solarTimes({ y: 2026, m: 6, d: 21 }, ...KL)
    expect(Math.abs(t.dhuhr - t.sunrise - (t.maghrib - t.dhuhr))).toBeLessThanOrEqual(2)
  })
})

describe('nextPrayer', () => {
  const t: SolarTimes = { fajr: 350, sunrise: 426, dhuhr: 795, asr: 988, maghrib: 1164, isha: 1240 }

  it('picks the first prayer still ahead', () => {
    expect(nextPrayer(400, t)).toEqual({ name: 'dhuhr', at: 795, inMin: 395 })
    expect(nextPrayer(1200, t)).toEqual({ name: 'isha', at: 1240, inMin: 40 })
  })

  it('does not return a prayer whose minute has arrived', () => {
    expect(nextPrayer(795, t)).toEqual({ name: 'asr', at: 988, inMin: 193 })
  })

  it('wraps to fajr after isha', () => {
    expect(nextPrayer(1300, t)).toEqual({ name: 'fajr', at: 1790, inMin: 490 })
  })
})
