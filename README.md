# Corporate Kalesh
## Rescue opening

The default route opens in Arjun’s PG. Press Play, then use WASD, arrows, the joystick or Walk. Run the SSB stretch or press Skip. The result is captioned and spoken when device speech is available. Walk to the tea stall and continue to the office. In the office use T to follow the objective or interact. Dialogue advances automatically while movement stays enabled. Family Mode is the default.

The older menu remains accessible for regression testing at `?legacy`. The directions below for the older menu apply only there. The previous film victory clip is disabled. See [the sound inventory](docs/SOUND-INVENTORY.md).


## Play V2 · 3:12 AM

Start with **Family Mode** for censored subtitles and beeps. **Kalesh Mode** requires an adult confirmation each session. The prologue is skippable. Its morning tasks can also be deferred with **Kal**.

Use WASD or the joystick to walk, Q/E or horizontal drag to turn and Shift or Run to sprint. Tap **Walk there** or press T for a guided route. Move manually to cancel. At the destination tap **Interact** or press T. Use F for nearby coworkers. **Phone** opens your notes. Use Tab and Enter for dialogue and puzzles. Escape leaves the campaign. Progress is in memory for this playthrough.

Explore all five chapters, pause the CCTV recording, and use the evidence to choose a suspect. After the terrace encounter, the final boardroom fight uses the Fight Lab controls below. The auditor accepts an answer for ten seconds. Stay through the credits. You can replay the final choice or rematch after defeat.

See [the story reference](docs/CANON.md) for spoilers. Run `npm run build`, then `npm run preview -- --port 5199` and `node scripts/phone-profile.mjs` to measure a local production build. The script accepts another local preview URL as its first argument.

## V2 Fight Lab

Open **V2 Fight Lab** for the three-round boardroom fight. Move with WASD, tap J to punch, hold J for a heavy hit, kick with K, tap L to parry, hold L to block and dodge with Space. Use E to grab or pick up a prop and press it again to throw or use it. Q triggers the special shown on screen. The joystick and action buttons work on touchscreens.

Append `?sound-test` to the game URL to open the hidden V2 audio screen. Tap a name for character mumble and Hindi subtitles. Enable **Angry delivery** and tap again to compare. Select a music loop, then preview a voice to hear the mix. **Stop** ends the loop and voice. The volume slider and mute button also work in the arena. Audio starts on interaction. V2 uses Web Audio and CC0 effects from [the credits](public/assets/LICENSES.md).

## Earlier modes

Choose **Play story · Day 1** for [Project Garuda](docs/story.md), a four-day Hinglish office satire. Help Arjun investigate his own dismissal. Use the two Tuesday investigation routes to speak to the same four coworkers. The Friday letter, Neha’s logs and Golu’s recording change different rounds of the Thursday fight. Win with all three for Kalesh King.

Replay voiced lines with ↻. Rocky and some narrative scenes use subtitles. **Start shift** and **Skip to choice** are shorter arcade routes separate from the four-day story.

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
