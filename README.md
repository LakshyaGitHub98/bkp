# Corporate Kalesh

A mobile-first Hinglish arcade satire. An office shift ends with a choice to walk away or take on a cartoon boss fight. The prototype has one encounter and three endings.

Choose **Office rush · 3D** to navigate the office in WebGL. Collect five gold files in order, dodge rolling chairs and reach the boss. Use WASD or the joystick to move, Q/E or horizontal drag to turn, and Shift or Sprint to run. Each file gives a short speed boost. Press Escape or tap × to exit.

Blue markers are employees. Approach one, tap their name or press T. Meera needs an IT code, Aman runs a mail quiz, Kabir wants tea from a mint counter (F), and Tara has a timed pink file route. Gold files lead to the boss. Press B or tap Boss at the cabin when ready to leave free roam. The optional missions can be played in any order. Recorded ambience and announcements start on the first action. Dialogue appears as subtitles.

## Run locally

Use Node.js 22.13 or later.

```sh
npm ci
npm run dev
```

| Action | Touch | Keyboard |
| --- | --- | --- |
| File slap | Tap Attack | Tap J |
| Resignation letter smash | Hold Attack and release | Hold J and release |
| Block | Hold Block during the boss cue | Hold K |
| Frustration Blast | Tap Blast at a full meter | Press L |

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run validate:content
npm run build
npx playwright install chromium
npm run test:e2e
```

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an existing Chromium installation. The browser tests exercise touch, keyboard, and the ending paths at 360×640.

Three.js renders the rigged Rocketbox cast while Phaser drives the encounter. WebGL 2 is required for the 3D scenes. See public/assets/LICENSES.md for sources. Start blocking in the final 350 ms of a warning to avoid damage and gain 25% meter. See [the project plan](docs/PLAN.md) for the milestones and device playtest targets.
