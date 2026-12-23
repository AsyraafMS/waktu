# waktu

Kuala Lumpur solat times with a live countdown to the next prayer. Times are calculated in the
browser, so the running page makes no network requests.

Tap a prayer to pin the countdown to it. Tap it again to return to the next prayer.
The times are not an official JAKIM timetable.

## Run it

Requires Node 22 and npm.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Verification (one command, same as CI):

```bash
npm run verify     # typecheck, lint, build, test
```

## Changelog

- 0.1.0: Kuala Lumpur prayer times calculated in the browser, a live countdown to the
  next prayer, and tap to pin a prayer.
- 0.0.1: repository scaffold (Vite, React 19, TypeScript, Vitest, ESLint, `verify`
  gate, offline and palette guardrail tests).
