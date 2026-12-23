/** Minutes after local midnight, rounded to the nearest minute. */
export interface SolarTimes {
  fajr: number
  sunrise: number
  dhuhr: number
  asr: number
  maghrib: number
  isha: number
}

const TWILIGHT_ALTITUDE = -18
const HORIZON_ALTITUDE = -0.833 // refraction plus the sun's radius
const ASR_SHADOW_FACTOR = 1 // Shafi'i

const rad = (deg: number) => (deg * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

/** NOAA solar position: declination in degrees, equation of time in minutes. */
function sunAt(julianDay: number) {
  const t = (julianDay - 2451545) / 36525
  const meanLong = rad((280.46646 + t * (36000.76983 + t * 0.0003032)) % 360)
  const anomaly = rad(357.52911 + t * (35999.05029 - t * 0.0001537))
  const ecc = 0.016708634 - t * (0.000042037 + t * 0.0000001267)
  const center =
    Math.sin(anomaly) * (1.914602 - t * (0.004817 + t * 0.000014)) +
    Math.sin(2 * anomaly) * (0.019993 - t * 0.000101) +
    Math.sin(3 * anomaly) * 0.000289
  const ascendingNode = rad(125.04 - 1934.136 * t)
  const apparentLong = meanLong + rad(center - 0.00569 - 0.00478 * Math.sin(ascendingNode))
  const obliquity = rad(23.439291 - 0.0130042 * t + 0.00256 * Math.cos(ascendingNode))
  const y = Math.tan(obliquity / 2) ** 2

  return {
    declination: deg(Math.asin(Math.sin(obliquity) * Math.sin(apparentLong))),
    equationOfTime:
      4 *
      deg(
        y * Math.sin(2 * meanLong) -
          2 * ecc * Math.sin(anomaly) +
          4 * ecc * y * Math.sin(anomaly) * Math.cos(2 * meanLong) -
          0.5 * y * y * Math.sin(4 * meanLong) -
          1.25 * ecc * ecc * Math.sin(2 * anomaly),
      ),
  }
}

export function solarTimes(
  date: { y: number; m: number; d: number },
  lat: number,
  lng: number,
  tzHours: number,
): SolarTimes {
  const localNoonUtc = Date.UTC(date.y, date.m - 1, date.d, 12 - tzHours)
  const { declination, equationOfTime } = sunAt(localNoonUtc / 86_400_000 + 2440587.5)
  const noon = 720 - 4 * lng - equationOfTime + tzHours * 60

  const minutesFromNoon = (altitude: number) => {
    const cosHourAngle =
      (Math.sin(rad(altitude)) - Math.sin(rad(lat)) * Math.sin(rad(declination))) /
      (Math.cos(rad(lat)) * Math.cos(rad(declination)))
    return 4 * deg(Math.acos(cosHourAngle))
  }
  const asrAltitude = deg(
    Math.atan(1 / (ASR_SHADOW_FACTOR + Math.tan(rad(Math.abs(lat - declination))))),
  )
  const twilight = minutesFromNoon(TWILIGHT_ALTITUDE)
  const horizon = minutesFromNoon(HORIZON_ALTITUDE)

  return {
    fajr: Math.round(noon - twilight),
    sunrise: Math.round(noon - horizon),
    dhuhr: Math.round(noon),
    asr: Math.round(noon + minutesFromNoon(asrAltitude)),
    maghrib: Math.round(noon + horizon),
    isha: Math.round(noon + twilight),
  }
}

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const

export function nextPrayer(
  nowMin: number,
  times: SolarTimes,
): { name: (typeof PRAYERS)[number]; at: number; inMin: number } {
  const name = PRAYERS.find((prayer) => times[prayer] > nowMin)
  const at = name ? times[name] : 1440 + times.fajr
  return { name: name ?? 'fajr', at, inMin: at - nowMin }
}
