# V2 · Phase 0 audit

This audit covers the existing game at `v2` baseline `c178ae9`. Phase 0 delivers this audit and [CANON.md](CANON.md). Existing gameplay and assets stay available through the migration.

## Architecture and gaps

| Area | Current implementation | V2 work |
|---|---|---|
| Shell and modes | `src/main.ts` mounts the four-day campaign, standalone Office Rush, short arcade shift and skip-to-choice. Full campaign and arcade routes both use `mountFight`. | Add and test the V2 fight through an isolated entry point before routing existing players into it. Preserve their current controls and outcomes while both systems coexist. |
| Fight | Pure TS `Combat` has health, a static tap/hold exchange, timed boss tells, perfect block, Frustration Blast, evidence effects and an assist after two losses. `fight.ts` binds keyboard and touch. `arena.ts` uses the Three.js stage and loaded cast. Phaser 4.3 runs the headless fight clock. | Reuse combat timing and outcome concepts, scene, cast and input infrastructure. V2 needs movement, range, combo windows, kick, stamina, dodge, parry and Gussa, then encounter behaviour and feel. Keep combat values in content and game rules in core. |
| Office | `Rush` and `Errands` drive the 3D floor, walking, file collection and coworker tasks. Campaign uses that floor for a Tuesday investigation and also offers desk calls. | Turn the open floor, parking and reception/pantry into a connected world. Use the existing floor, NPC interactions and movement as a base for chapter quests, bubbles and floor gates. |
| Story | The current four-day `Campaign` and arcade story graph have separate content and three endings. The old campaign puts Rocky behind the deletion and gives Golu the round-three cue. Loss count is stored with exception handling. | Build the suspense chapters and fair-play investigation from canon. Phase 7 adds the timed auditor branches, chair offer and post-credit, with legacy ending/route regression tests. The chapter state remains pure TS. |
| Audio and memes | `audio.ts` uses media elements for office typing, Kenney cues, 49 generated speech clips and the supplied TV sting. There is mute and no volume control. The old combat audio is tied to the Golu and victory cues. | In Phase 3 replace incompatible playback across all playable modes with distinct Web Audio mumble profiles, animated Hindi subtitles, and original code-generated office, tension and fight loops. Use properly documented Kenney CC0 effects where available, otherwise synthesize the cues. Add mute, volume, first-gesture audio and a hidden sound-test screen. Route former spoken recordings through the same mumble and subtitle system. Phase 8 adds contextual memes, the cooldown/repeat rules and default Family Mode. Shipped V2 assets should exclude the superseded generated dialogue and TV audio. |
| Tests and delivery | Vitest covers core combat, campaign, rush, errands and story. Playwright covers legacy touch, keyboard, office navigation, audio and endings in Chromium. The content script checks the legacy graph and voice files. Vite builds a static site. This checkout has root-relative runtime asset URLs, including models and audio. | Extend validators to V2 content. Preserve gesture, mute and victory regression coverage when replacing assets. Add seeded `src/core/rng.ts` when gameplay needs randomness. Verify all V2 asset URLs under the production base path before cutover. Phase 9 measures transferred bytes, time-to-play and frame pacing on phones. |

## Branch and deployment

- `v2` is the V2 integration branch. If a review branch is needed, base it on and target `v2`. Keep `develop` and `main` outside this task's push targets.
- GitHub's default and Pages deploy branch are both `develop`. The upstream `pages.yml` workflow runs on pushes to `develop` or manual dispatch, builds with `--base=/bkp/`, and deploys `dist`. GitHub Actions reported a successful run for `ea37f06`. The [live Pages URL](https://lakshyagithub98.github.io/bkp/) returned HTTP 200 and served the shell with `/bkp/assets/` bundle URLs. The deploy workflow has no browser or performance checks.
- The `v2` baseline has no tracked deployment workflow and predates the Pages changes. Keep V2 integration on its current branch. Verify or port the relevant base-path handling for a future V2 cutover.

## Baseline checks

- Typecheck, architecture lint, 22 unit tests, content validation and production build passed. The validator reached all three arcade endings. The build contained 8,192,946 bytes on disk and warned about large JS chunks.
- All seven Chromium scenarios at 360×640 passed across two runs. The first Playwright run passed five. The touch campaign timed out and the keyboard victory test reached the defeat card before timing out looking for Blast. Both passed in a one-worker rerun with a longer timeout. Document this sensitivity when comparing future results.
- The build size is a local disk measurement. First-playable transferred bytes and load time on 4G, reference-phone frame rate and non-Chromium behaviour remain unverified.

## Conflicts and decisions

| Issue | Phase 0 disposition |
|---|---|
| Missing script | `SCRIPT.md` and `GAME_V2.md` are byte-identical. The high-level SSB, low-mood, chai-sutta and Army form arc survives because STORY_SUSPENSE explicitly references it. Exact prologue, “Kal” gameplay, dialogue, fight lines and epilogue still need the intended script or the user's approval of new writing. This gap does not block the grey-box fight. |
| Outdated plots | The old four-day campaign and the invented executive/voice-changer arc do not carry into canon. Round three belongs to Neha's billing recording. Use the newer source's timestamp, perpetrator and clues. |
| Final order | Victory → ten-second auditor decision and consequence → Sharma ji's chair offer → epilogue → post-credit R. Sharma reveal. Treat the later log as 03:15 to reconcile “three minutes later” with the 03:12 incident. Keep the three auditor outcomes nested inside Victory. |
| World versus story | Retain Synergix Tower as the world plan. Stage required HR, server, terrace and cabin interactions when supported by canon. The exact 13th-floor Chapter 4 beat remains open with the retired plot. |
| Replaced audio brief | The later numbered instructions replace the entire earlier audio section. No recording handoff, voice casting, audio manifest variants or downloaded music is required by that earlier text. The hidden sound-test screen is for the user's listening review. Vocal barks and the end sting from the previous release must be replaced when Phase 3 lands. |
| Chapter order and review size | Phase 4 delivers Chapter 1 as quests. Phase 6 reviews Chapters 2, 3, 4 and 5 in separate PRs. Keep Phase 6 open until all four reviews are complete. Phase 7 connects the ending flow and verifies all routes through the same entry point. |

## Phase and PR plan

| Phase | Review boundary | Exit check |
|---|---|---|
| 0 | Canon and baseline audit | Source conflicts recorded, baseline checks run and deployment source investigated. |
| 1 | Grey-box arena, movement, light chains, kick, hold heavy, block, parry, dodge, stamina and Gussa | Core tests cover move range, combo timing, stamina and guard windows. Both input schemes work at 360×640 and legacy modes still pass. |
| 2 | Khanna's three phases, grab/throw, props, specials, hit-stop, shake and finisher | Clear tells, reduced-motion handling and playtesting against the three-try target. Round three emits Neha's recording cue. |
| 3 | Web Audio mumble, subtitles, CC0 or synthetic SFX, three music loops, controls and sound test | Gesture unlock, mute, volume, fallback subtitles and sound-test access work. User judges sound by listening. |
| 4 | Connected office, NPC bubbles and Chapter 1 quest chain | Touch and keyboard can explore, speak to NPCs and complete Chapter 1 without blocking the older modes. |
| 5 | Skippable cold open/SSB prologue and “Kal” interactions | Full and skip paths start Chapter 1 in valid states. Resolve missing script beats before finalising dialogue. |
| 6 | Four PRs, one each for Chapters 2–5 | Each chapter is navigable, clues carry forward and the reveal requires no visual clue spoilers. |
| 7 | Dismissal choice, three endings, auditor outcomes, epilogue and post-credit | Browser tests cover victory, defeat, Walk Away and each auditor outcome including timeout. |
| 8 | Contextual meme director, age confirmation and language modes | Trigger after 2–3 meaningful actions with 6 s cooldown and no recent repeats. Family Mode defaults on. |
| 9 | Phone performance and release checks | Measure first playable load below 3 MB and 4 s on 4G, total assets below 10 MB, and 60 FPS target with 30 FPS floor on the reference phone. Verify touch and keyboard before cutover. |

Run typecheck, lint, unit tests, content validation and build before every phase report. Use browser regression tests before replacing a mode. Stop after each phase and wait for the user's “next”.
