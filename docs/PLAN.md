# Corporate Kalesh (Working Title): Product & Technical Plan

**Owner:** CTO office · **Status:** Draft v1 for review · **Date:** 31 December 2026
**Companion file:** `AGENTS.md` (rules for AI coding agents and developers)

---

## 1. Executive summary

Corporate Kalesh is a browser-based, story-driven, choice-based action game. An honest employee is fired for someone else's mistake. He can walk away, or fight back in an exaggerated arcade boss fight.

**Product promise:** *"Jo office mein nahi bol paaye, yahan bol do."* A fictional outlet, not a guide to real aggression.

**What we are building first:** one office, one hero, one boss, one story, one fight and three endings, playable in 3 to 5 minutes on a mid-range phone, with no login or install.

### Inspiration
[Delivery Kalesh](https://aisotools.com/tool/delivery-kalesh) is described as a free browser game of delivery-scooter racing through Bengaluru traffic with power-ups. We borrow the *approach* (a relatable Indian situation turned into browser chaos), not its name treatment, art, code or mechanics.

## 2. Product principles

1. **Story gives the fight meaning.** Every boss attack refers back to something he did in the story.
2. **Fun in 10 seconds.** No long intro; all dialogue is tappable and skippable.
3. **Mobile first.** Most shared links will open on phones.
4. **Punch up at behaviour, not identity.** The joke is toxic management, never gender, caste, religion, region or body.
5. **Cartoon violence only.** Staplers, files and flying chairs. No blood, no weapons that injure.
6. **Every ending is shareable.**

## 3. Player journey

```mermaid
flowchart TD
    A[Title] --> B[Office day: boss insults hero]
    B --> C[Colleague makes a mistake]
    C --> D[Hero blamed and fired]
    D --> E{Choice}
    E -->|Walk Away| F[Ending 1: Silent Exit]
    E -->|Fight Back| G[Confrontation dialogue]
    G --> H[Boss fight]
    H -->|Win| I[Ending 2: New Boss]
    H -->|Lose| J[Ending 3: Thrown Out]
    F --> K[Result card: Share / Replay]
    I --> K
    J --> K
```

- **Walk Away** ends the story immediately, as intended. The ending card carries one quiet line and a "Kya hota agar..." button back to the choice.
- **Victory twist:** the hero becomes boss, and his first act is to schedule a "quick 5-minute call" at 7 PM. The system wins again.
- **Defeat:** he is thrown out in front of colleagues. Offer an instant rematch without replaying the story.

## 4. Combat design (MVP)

| Control | Action | Starting value |
|---|---|---|
| Tap attack | File slap | 6 damage |
| Hold attack | Resignation letter smash | 15 damage, slow wind-up |
| Block | "Noted, Sir" shield | Cuts damage by 80% |
| Special | Frustration Blast | 30 damage, needs full meter |

Both fighters start at 100 HP. A fight should last 60 to 90 seconds. All values live in `balance.json` and are tuned by playtesting.

**Story-to-fight link:** what the player says in the confrontation sets the starting Frustration Meter (0 to 50%).

| Boss phase | HP | Attack | Tell (warning) |
|---|---|---|---|
| 1. "Let's circle back" | 100–67 | Boomerang chair | He spins |
| 2. "As per my last email" | 66–34 | Email barrage | Laptop glows |
| 3. "Appraisal cancelled" | 33–0 | Ground slam with appraisal file | Screen reddens |

Target first-try win rate: **55–65%**. After two losses, silently slow the boss tells by 15%.

## 5. Architecture

**v1 is a static site with no backend.**

```mermaid
flowchart LR
    CDN[Static CDN] --> APP[App shell]
    APP --> UI[DOM UI: dialogue, menus, HUD]
    APP --> GAME[Phaser scenes: animation, input, audio]
    UI --> CORE[Pure TypeScript core: story + combat]
    GAME --> CORE
    DATA[(JSON: story, balance, strings)] --> CORE
    CORE --> SAVE[(localStorage)]
    APP -. anonymous events .-> AN[Analytics]
```

### Architecture decision records

| ADR | Decision | Why | Trade-off / revisit when |
|---|---|---|---|
| 001 | TypeScript in strict mode | Safer refactors, better agent output | Slightly more setup |
| 002 | Phaser **4.3.0**, pinned | Mature 2D engine; [4.3.0 dated 10 Dec 2026](https://sourceforge.net/projects/phaser.mirror/files/v4.3.0/) | v4 is young: spike on real low-end phones in week 1 |
| 003 | Vite for build | Fast and simple | None significant |
| 004 | Dialogue and HUD in DOM, action on canvas | Crisp Hindi/English text, accessibility, easy styling | Must keep both layers scaled together |
| 005 | Story as JSON, validated with Zod | Writers change content without code | Consider Ink if branches exceed about 50 nodes |
| 006 | Core logic independent of Phaser, seeded randomness | Unit-testable, reproducible bugs | Needs discipline at the boundary |
| 007 | No backend, no accounts | Low cost, less privacy risk | Revisit for leaderboards |
| 008 | Portrait, 360×640 logical size | One-hand play from shared links | Desktop shows a framed view |
| 009 | Cloudflare Pages (or equivalent static host) | Cheap, global, preview builds | Easy to move |
| 010 | Result card generated client-side on canvas | No server, no stored images | Fixed templates only |
| 011 | No photo upload or real boss names in v1 | Avoids harassment and defamation misuse | Revisit only with legal review |

### Repository structure

```text
corporate-kalesh/
├── AGENTS.md
├── docs/            PLAN.md, adr/, game-design.md, content-guide.md
├── public/assets/   sprites/, audio/, fonts/
├── src/
│   ├── core/        story/, combat/, rng.ts   (no Phaser, no DOM)
│   ├── scenes/      Boot, Office, Fight, Ending
│   ├── ui/          dialogue, hud, menus
│   ├── services/    save, analytics, audio, share
│   └── content/     story.hi.json, story.en.json, balance.json
└── tests/           unit/, e2e/
```

### Story data example

```json
{
  "id": "fired",
  "speaker": "boss",
  "text": "Galti kisne ki, matter nahi karta. You are out.",
  "choices": [
    { "label": "Chup-chaap chale jao", "next": "ending_walk" },
    { "label": "Ab bahut ho gaya!", "next": "confront_1", "meter": 10 }
  ]
}
```

## 6. Quality targets

| Area | Target |
|---|---|
| First playable load | Under 3 MB, under 4 s on 4G |
| Total assets | Under 10 MB, lazy-load fight and endings |
| Frame rate | 60 FPS target, never below 30 on reference phone |
| Browsers | Current Chrome, Safari, Firefox, Samsung Internet |
| Accessibility | Text speed, mute, reduced shake and flash, large touch targets |
| Audio | Starts only after first tap |

**Testing:** Vitest for core logic, Playwright for all three ending paths, manual playtests on real Android and iPhone devices.

**CI gate:** type check, lint, unit tests, content validation, build, size budget, then preview deploy.

## 7. Analytics and success metrics

Events: `game_start`, `choice_made`, `fight_start`, `fight_end`, `ending_seen`, `share_click`, `replay_click`. No names, emails or free text.

| Metric | Initial hypothesis |
|---|---|
| Story start to choice | ≥ 75% |
| Fight Back players who finish the fight | ≥ 70% |
| Replay rate | ≥ 30% |
| Share click rate | ≥ 10% |

## 8. Roadmap (6 weeks)

Assumes 1 full-stack/game developer, 1 artist/animator, 1 part-time writer-designer, plus AI coding agents.

| Week | Deliverable | Exit criterion |
|---|---|---|
| 1 | Grey-box fight, device spike | Feels good on a low-end phone |
| 2 | Core engine, story flow, CI | All endings reachable with placeholders |
| 3 | Boss phases, balancing | 10 testers, fight understood without help |
| 4 | Art, audio, dialogue | Story lands in under 90 seconds |
| 5 | Share card, analytics, accessibility | Budgets met |
| 6 | Closed beta, fixes, launch | No critical bugs |

**Go/no-go after week 1:** if the grey-box fight is not fun, fix it before spending on art.

## 9. Risks

| Risk | Mitigation |
|---|---|
| Seen as promoting workplace violence | Cartoon tone, disclaimer, absurd physics, no real people |
| Weak replay after three endings | Alternate dialogue, rank titles, hidden taunts; new bosses later |
| Asset production slips | One office background, small animation set |
| Frustration turns into low mood | Keep humour light, end cards never mock the player's real life |
| Name or asset conflict | Trademark and domain check before branding; license log for every asset |

## 10. After launch (only if metrics justify)

New bosses (Micromanager, HR, "Visionary" Founder), office chaos items, daily challenge, leaderboard with a backend, full English and regional versions.

## 11. Decisions needed from the founder

| Question | Recommended default |
|---|---|
| Language | Hinglish first, English second |
| Art style | Chunky 2D cartoon |
| Monetisation | None in v1; validate fun first |
| Final name | Keep "Corporate Kalesh" until checked |