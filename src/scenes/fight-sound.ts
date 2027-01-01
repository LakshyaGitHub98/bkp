import { greyboxCopy as copy } from '../content/greybox-copy'
import type { Effect } from '../content/sound'
import type { Impact, KhannaFight } from '../core/khanna'
import { mumble, score, sfx, stopSound } from '../services/game-sound'

const impacts: Partial<Record<Impact, Effect>> = {
  chair:'chair', keyboard:'keyboard', printer:'printer', mist:'mist', kick:'kick',
  parry:'parry', block:'block', throw:'throw', reply:'special', notice:'special', finish:'finish',
}

export function fightSound(fight: KhannaFight, caption: HTMLElement) {
  let previous: KhannaFight['impact']
  let warning = false
  let holding = false
  let dodge = false
  let round = 1
  let recording = false
  score('fight')
  mumble(fight.rocky ? 'Rocky' : 'Khanna',fight.rocky ? copy.rocky : copy.intro,false,2)
  return () => {
    if (fight.outcome) {
      stopSound()
      sfx(fight.outcome === 'win' ? 'special' : 'beep')
      return
    }
    if (fight.impact && previous !== fight.impact) {
      sfx(impacts[fight.impact.kind] ?? 'punch')
      previous = fight.impact
      if (fight.finishing) {
        score()
        mumble('Arjun',copy.finisher,true)
      }
    }
    if (fight.round !== round) {
      round = fight.round
      if (round === 2) mumble('Khanna',copy.story[1]!,true,2.2)
      else {
        score('tension')
        sfx('beep')
        mumble('Neha',copy.recordingIntro,false,1.15)
      }
    }
    if (round === 3 && !recording && fight.transitionProgress >= .25) {
      recording = true
      mumble('Khanna',copy.story[2]!,false,3.5)
    }
    if (!fight.transitionMs && !fight.finishing) score('fight')
    caption.classList.toggle('angry',fight.finishing || round === 2)
    if (fight.warning && !warning) sfx(fight.rocky ? 'dodge' : fight.threat === 'interns' ? 'ui' : fight.threat)
    if (fight.dodging && !dodge) sfx('dodge')
    const grip = fight.grabbed || !!fight.held
    if (grip && !holding) sfx('grab')
    warning = fight.warning
    holding = grip
    dodge = fight.dodging
  }
}
