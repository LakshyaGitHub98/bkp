# AGENTS.md

Instructions for AI coding agents and developers working on **Corporate Kalesh**. Read `docs/PLAN.md` before your first change.

## Project

A mobile-first, browser-based, choice-driven satire game. Story → choice → boss fight → ending. Static site, no backend. TypeScript (strict), Phaser 4.3.0, Vite, Zod, Vitest, Playwright.

## Commands

The first scaffolding task must create these scripts and keep them working.
```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm test                 # Vitest
npm run test:e2e         # Playwright
npm run validate:content
npm run build

```

## Architecture rules

1. `src/core/` must not import Phaser or touch the DOM, `window`, network or storage.
2. Scenes render state and forward input. Game rules live in `core/`.
3. All story text lives in `src/content/`. No hard-coded dialogue.
4. All combat numbers live in `balance.json`. No magic numbers.
5. Randomness goes through `core/rng.ts` with a seed. No `Math.random()` in core.
6. Phaser 4 differs from Phaser 3. Check the installed version's docs or types; do not write v3 APIs from memory.
7. Wrap storage access in try/catch. The game must work without it.

## Code style

- Small modules, named exports, no `any`.
- Files in `kebab-case`, types in `PascalCase`, functions in `camelCase`.
- Comments explain why, not what.

## Workflow

1. Use develop as the trunk. Integrate small, tested changes frequently. If review is needed, use a short-lived branch for one task and target develop in the pull request.
2. For non-trivial work, state a short plan first.
3. Add or update tests for every change in `core/`.
4. Before finishing, run typecheck, lint, test, validate:content and build.
5. Report honestly: what changed, what was tested, what was not.

## Definition of done

- All checks pass.
- All three endings are still reachable.
- Works at 360×640 with touch and with keyboard.
- Performance budgets in the plan are met.

## Content rules

- Satire targets toxic behaviour only. No jokes on gender, caste, religion, region, disability or body.
- No real people, companies, logos or brands.
- No blood, realistic weapons, self-harm references or advice on real retaliation.
- Keep assets original or properly licensed; record each in `public/assets/LICENSES.md`.

## Ask a human before

- Adding a dependency, backend or third-party script.
- Changing an architecture decision (write a new ADR in `docs/adr/`).
- Collecting any new data.
- Changing story tone, endings or the game's name.

## Never

- Commit secrets.
- Disable or delete tests to make checks pass.
- Push directly to `main`.
