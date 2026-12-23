# AGENTS.md

waktu: Kuala Lumpur solat times with a live countdown to the next prayer, cached for offline use.

Static Vite + React 19 + TypeScript site. No backend, no auth, no network at runtime
(fonts are self-hosted via `@fontsource/*` or system stacks). User data lives in
`localStorage`.

## Before you say done

```bash
npm run verify
```

One command: typecheck, lint, build, test. It must pass locally; CI runs the same
command. Then run `npm run preview`, exercise the feature in a browser, and report
what you clicked and what you saw. A green verify is not proof the feature works.

## Rules

1. Never commit or push to `main`. Branch `<type>/<slug>`, open a PR, squash-merge.
2. Conventional Commit titles: `type(scope): summary`. PR body: what changed, why,
   and the verification output.
3. New behaviour starts with a failing test; include a negative case. Never weaken an
   existing assertion to get green.
4. `src/lib/` is pure logic: no DOM, no `Date.now()` inside (pass `now` as an
   argument). Tests live in `tests/` and run in a node environment.
5. Dependencies: `react` and `react-dom` only. `@fontsource/*` is allowed. Anything
   else needs a stated reason in the PR.
6. Colours come from `src/styles/tokens.css` only, no raw hex anywhere else. No
   `http(s)` URLs in `src/`, `index.html` or the built `dist/`.
   `tests/guardrails.test.ts` enforces both.
7. No secrets in the repo. Do not edit `LICENSE`.
8. User-visible change: bump the version and add a README changelog line in the same
   PR.
9. When the same mistake happens twice, fix it in a lint rule or a test, not by
   adding prose to this file.
10. PRs are reviewed and squash-merged by the governor agent. Never self-merge.

## Verification commands

```bash
npm ci
npm run verify
```
