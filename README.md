# waktu

Kuala Lumpur solat times with a live countdown to the next prayer, cached for offline use.

Status: **scaffold** (0.0.1). The v0.1 feature lands via pull request.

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

- 0.0.1: repository scaffold (Vite, React 19, TypeScript, Vitest, ESLint, `verify`
  gate, offline and palette guardrail tests).
