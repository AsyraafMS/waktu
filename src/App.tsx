import { useEffect, useState } from 'react'
import {
  boardAt, formatClock, formatCountdown, formatDate, togglePin,
  type Pin, type RowName,
} from './lib/schedule'

const ROWS: { name: RowName; label: string }[] = [
  { name: 'fajr', label: 'Fajr' },
  { name: 'sunrise', label: 'Syuruk' },
  { name: 'dhuhr', label: 'Zohor' },
  { name: 'asr', label: 'Asar' },
  { name: 'maghrib', label: 'Maghrib' },
  { name: 'isha', label: 'Isyak' },
]

function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    let timer: number
    const schedule = () => {
      timer = window.setTimeout(() => {
        setNow(Date.now())
        schedule()
      }, 1000 - (Date.now() % 1000))
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [])
  return now
}

export function App() {
  const now = useNow()
  const [pin, setPin] = useState<Pin | null>(null)
  const { day, times, name: current, at, pinned } = boardAt(now, pin)

  return (
    <main className="shell">
      <p className="dateline">{formatDate(day)} · Kuala Lumpur</p>

      <section className="card hero">
        <p className="hero-label">{pinned ? 'Pinned' : 'Next'}</p>
        <h1>{ROWS.find((row) => row.name === current)?.label}</h1>
        <p className="countdown" role="timer">{formatCountdown(at - now)}</p>
        <p className="hero-at">at {formatClock(times[current])}</p>
      </section>

      <div className="card rows">
        {ROWS.map(({ name, label }) => (
          <button
            key={name}
            type="button"
            className={name === current ? 'row current' : 'row'}
            aria-pressed={pinned && name === current}
            onClick={() => setPin(togglePin(pin, name, Date.now()))}
          >
            <span>{label}</span>
            <span className="row-time">{formatClock(times[name])}</span>
          </button>
        ))}
      </div>

      <footer>
        Calculated locally (Fajr 18°, Isha 18°, Asr Shafi'i). Not an official JAKIM timetable.
      </footer>
    </main>
  )
}
