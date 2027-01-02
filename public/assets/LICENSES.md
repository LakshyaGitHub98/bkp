# Asset credits

The office, boardroom and props use project geometry. Typography uses system fonts.

The six rigged human models in cast/ use the [Microsoft Rocketbox library](https://github.com/microsoft/Microsoft-Rocketbox) via [Avatar Studio's GLB exports](https://github.com/memoriesrohit/avatar-studio/tree/main/models). This edition keeps original outfits, reduces embedded textures, prunes unused meshes, samples animation tracks and retains nine facial shape keys. Walking uses the supplied motion capture. Sprinting and combat layer joint rotations on the captured poses.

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
