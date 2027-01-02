# Rescue sound inventory

The default route uses Web Audio. Paths below are relative to public/assets/audio. Each effect has three pitch variations, and a synthesized layer remains when the Ogg cannot load. The mute button and volume slider control the mix. Sources and the empty film clearance register are in public/assets/LICENSES.md.

| Trigger | Sound | File or generator |
|---|---|---|
| PG alarm, censor, round three and defeat | beep | Web Audio |
| SSB result | Recommended | Device English speech, subtitle if unavailable |
| Tea, phone, choice, office entry, intern warning | ui | Web Audio |
| Character dialogue and fight lines | Individual voice contours | game-sound.ts mumble and content/sound.ts cast |
| Office, investigation, combat | office, tension, fight | game-sound.ts score and content/sound.ts scores |
| Punch or unmapped impact | punch | impactPunch_medium_000.ogg |
| Kick | kick | impactPunch_heavy_001.ogg |
| Guard, timed guard | block, parry | impactMetal_light_000.ogg |
| Chair warning and impact | chair | impactWood_heavy_003.ogg |
| Laptop warning and impact | laptop | impactMetal_heavy_001.ogg |
| Print puzzle and printer impact | printer | bookPlace1.ogg |
| Keyboard hit, extinguisher, pickup | keyboard, mist, grab | bookFlip1.ogg |
| Throw | throw | impactSoft_heavy_002.ogg |
| Finisher | finish | impactWood_medium_000.ogg |
| Dodge and Rocky warning | dodge | Web Audio |
| Shockwave warning | wave | Web Audio |
| Notice Period, Reply All, victory | special | Web Audio |

A new character line disconnects the previous voice bus. Music ducks under mumble. No music runs during the SSB cue. The hidden sound test manually triggers these same sounds.

## Archived modes

| Trigger | Files |
|---|---|
| Office ambience | typing.ogg |
| Announcer calls | begin.ogg, fight.ogg, combo.ogg, game_over.ogg, you_win.ogg |
| Walking | footstep_carpet_000.ogg and footstep_carpet_001.ogg |
| Grab and UI click | bookFlip1.ogg |
| Hit and special | impactWood_medium_000.ogg |
| Block | impactMetal_light_000.ogg |
| Tap, hold, exit | bookPlace1.ogg, bookClose.ogg, doorClose_1.ogg |
| Dialogue, loaded by matching scene key | ../lines/*.ogg listed below |

- ask.ogg
- backup.ogg
- birthday.ogg
- boss.ogg
- cake.ogg
- call.ogg
- chai.ogg
- champ.ogg
- credit.ogg
- demo.ogg
- ego.ogg
- family.ogg
- file.ogg
- fired.ogg
- founder.ogg
- half.ogg
- hr.ogg
- late.ogg
- lead.ogg
- lie.ogg
- logs.ogg
- lunch.ogg
- lunchBack.ogg
- notes.ogg
- object.ogg
- offline.ogg
- personal.ogg
- pizza.ogg
- player.ogg
- promote.ogg
- proof.ogg
- qa.ogg
- rating.ogg
- ready.ogg
- refuse.ogg
- reject.ogg
- shares.ogg
- signature.ogg
- slides.ogg
- speaker.ogg
- team.ogg
- teamBack.ogg
- tomorrow.ogg
- training.ogg
- trust.ogg
- two.ogg
- voice.ogg
- warning.ogg
- years.ogg
