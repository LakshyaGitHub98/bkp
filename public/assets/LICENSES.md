# Asset credits

The office, boardroom and props use project geometry. Typography uses system fonts.

The fourteen rigged human models in cast/ use the [Microsoft Rocketbox library](https://github.com/microsoft/Microsoft-Rocketbox) via [Avatar Studio's GLB exports](https://github.com/memoriesrohit/avatar-studio/tree/main/models). This edition combines and recolours clothing meshes, adds original accessories and a hoodie prop, retains normal and roughness maps, compresses embedded textures, prunes unused meshes, samples animation tracks and retains nine facial shape keys. Walking uses the supplied motion capture. Sprinting and combat layer joint rotations on the captured poses.

## Model manifest

| Role | Rocketbox head | Source GLB | Git blob ID |
|---|---|---|---|
| Arjun (all five outfits) | m025_head | [arjun_smart.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/arjun_smart.glb) | ff072e481798bc84a8e4b5f95cac23c9e86e3f68 |
| Sharma ji (pantry and victory reveal) | m020_head | [daniel_formal.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/daniel_formal.glb) | 8ef0dab613030fef266fc6a19521298e6f4f246e |
| Khanna | m005_head | [james_formal.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/james_formal.glb) | 4193e51d3d783a6cb109fe70c1951b4071818751 |
| Rocky | m013_head | [leo_smart.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/leo_smart.glb) | 6afcf21d260eb379eeabbdbb13c2a4a10248bfc4 |
| Neha | f014_head | [aisha_formal.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/aisha_formal.glb) | 1fde220aca28826ec08183c8bd680f84633223ca |
| Priya HR | f006_head | [hannah_casual.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/hannah_casual.glb) | e56f8d1ea659326e5652df6b3a7dd08aef5c3ece |
| Golu | m011_head | [carlos_casual.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/carlos_casual.glb) | 5bc9eaed86a50c256b55beb8d16216635710dddc |
| Bhola and Arjun’s running shorts | m002_head | [ethan_casual.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/ethan_casual.glb) | c91c29eb512d6b459547432de81937d42ef1132c |
| Staff 01 | m007_head | [andre_casual.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/andre_casual.glb) | a57449352255ecdf995c92310ae61a4439b618f8 |
| Staff 02 | f003_head | [mei_casual.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/mei_casual.glb) | 47230652f59a875e5c8e4113a2dcbc8a0c8b9cef |
| Staff 03 | m008_head | [kenji_formal.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/kenji_formal.glb) | bebf307ff66941eb08c0d1d64f222818fb6cb1ce |
| Staff 04 | f008_head | [priya_casual.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/priya_casual.glb) | defe171ce8c1918b007c9e3ae06b2ae39f31de4c |
| Staff 05 | m003_head | [noah_smart.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/noah_smart.glb) | 510f197dc3822b0aab597ca83ddedd4af209071f |
| Staff 06 | f005_head | [mia_smart.glb](https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/mia_smart.glb) | 3fb31dc5e5bb4535fb75ee5d888a60c524811685 |

## Microsoft Rocketbox

MIT License

Copyright (c) 2020 Microsoft

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Project Garuda audio

- `lines/*.ogg` contains 49 original dialogue edits made with OpenAI Sound and fictional voices for this game. The dialogue is based on the supplied story bible. The amplitude data in `src/content/voice-levels.json` drives the characters’ mouths.
- `audio/last-shot.mp3` is the final approximately 2.72 seconds of the user-supplied “family man season 2 office scene [hC-nLVHmAvY].mp3”, cut on MP3 frame boundaries. The supplier confirmed public redistribution permission for this game. Rights remain with the original owners. This clip is excluded from the CC0 list.

## Office sound effects

All audio below is CC0 1.0.

- [Raymangold22, Typing - Model M 1986](https://commons.wikimedia.org/wiki/File:Typing_-_Model_M_1986.ogg) is the office keyboard recording in typing.ogg.
- [Kenney, Voiceover Pack Fighter](https://kenney.nl/assets/voiceover-pack-fighter) supplies begin, fight, combo, game_over and you_win.
- [Kenney, Impact Sounds](https://kenney.nl/assets/impact-sounds) supplies footstep_carpet_000, footstep_carpet_001, impactMetal_light_000 and impactWood_medium_000.
- [Kenney, RPG Audio](https://kenney.nl/assets/rpg-audio) supplies bookFlip1, bookClose, bookPlace1 and doorClose_1.

The Kenney Ogg files came from the [open game sound archive](https://github.com/Mcamento8/open-game-sfx-index/tree/main/audio).

## V2 boardroom audio

The following files in `audio/` were taken directly from [Kenney Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds), by Kenney, under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

- `impactPunch_medium_000.ogg` for punches
- `impactPunch_heavy_001.ogg` for kicks
- `impactSoft_heavy_002.ogg` for throws
- `impactWood_heavy_003.ogg` for chairs
- `impactMetal_heavy_001.ogg` for laptops

Other Kenney layers are from the office effects listed above. V2 character sounds, remaining effects and three original loops are generated locally with Web Audio.

## Rescue opening and audio

PG room, track, street, props and signs are original Three.js geometry and canvas lettering. The cast uses the Microsoft assets credited above. The selection result uses the device's speech synthesis service, with no redistributed voice sample. The alarm is synthesized in Web Audio.

**Film clearance register**

| File in audio/licensed/ | Film | Rights holder | Permission document | Allowed use |
|---|---|---|---|---|
| None approved | — | — | — | — |

The historical last-shot.mp3 entry above does not document the rights holder and permission document required for current use. No runtime playback. The Pages build excludes it and the entire licensed directory until individual files have verified entries.

## Daylight environment

The files in `daylight/` were generated for Corporate Kalesh with OpenAI ImageGen. The four WebP tiles contain office glass (0), paving (1), oak (2) and plaster (3). The neem tree uses a separate alpha cutout. The street geometry, map and controls are project code. No third-party game screenshots or textures are bundled.

The tea cart paint, block print, rickshaw, office furnishings, field boundary and contact shading are original procedural materials and geometry. The reference images are not packaged as backgrounds.
