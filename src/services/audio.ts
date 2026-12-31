const ambience = new Audio('/assets/audio/typing.ogg')
ambience.loop = true
ambience.volume = .14
let muted = false
let foot = 0
const playing = new Set<HTMLAudioElement>()
let announcer: HTMLAudioElement | undefined

export function unlock() {
  if (!muted && ambience.paused) void ambience.play().catch(() => {})
}

export function quiet() {
  announcer?.pause()
  if (announcer) playing.delete(announcer)
  announcer = undefined
}

export function mute() {
  muted = !muted
  if (muted) {
    ambience.pause()
    for (const clip of playing) clip.pause()
    playing.clear()
    quiet()
  } else unlock()
  return muted
}

function play(file: string, volume: number) {
  const clip = new Audio('/assets/audio/' + file + '.ogg')
  clip.volume = volume
  playing.add(clip)
  clip.onended = () => playing.delete(clip)
  void clip.play().catch(() => playing.delete(clip))
  return clip
}

export function announce(cue: 'begin' | 'fight' | 'you_win' | 'game_over' | 'combo') {
  if (muted) return
  quiet()
  announcer = play(cue, .68)
}

const sounds = {
  grab: 'bookFlip1', hit: 'impactWood_medium_000', block: 'impactMetal_light_000',
  tap: 'bookPlace1', hold: 'bookClose', special: 'impactWood_medium_000',
  click: 'bookFlip1', exit: 'doorClose_1',
}

export function effect(name: keyof typeof sounds | 'step') {
  if (muted) return
  if (name === 'step') {
    foot = 1 - foot
    play('footstep_carpet_00' + foot, .28)
  } else play(sounds[name], .45)
}
