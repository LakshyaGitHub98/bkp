import levels from '../content/voice-levels.json'

const ambience = new Audio(import.meta.env.BASE_URL + 'assets/audio/typing.ogg')
ambience.loop = true
ambience.volume = .085
let silentScene = false
const victory = new Audio(import.meta.env.BASE_URL + "assets/audio/last-shot.mp3")
victory.preload = "none"
let muted = false
let foot = 0
const playing = new Set<HTMLAudioElement>()
let announcer: HTMLAudioElement | undefined

export function unlock() {
  if (!silentScene && !muted && ambience.paused) void ambience.play().catch(() => {})
}

export function quiet() {
  announcer?.pause()
  if (announcer) playing.delete(announcer)
  announcer = undefined
  ambience.volume = .085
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

export function roomSilent(value:boolean) {
  silentScene = value
  if (value) {
    ambience.pause()
    for (const clip of playing) clip.pause()
    playing.clear()
    quiet()
  } else unlock()
}

const recording = new Map<string, HTMLAudioElement>()

export function shotPlaying() {
  return !muted && announcer === victory && !victory.ended && !victory.error
}

export function prepareShot(withRecording = false) {
  if (withRecording) {
    for (const key of ['speaker','proof']) {
      const clip = new Audio(import.meta.env.BASE_URL + 'assets/lines/' + key + '.ogg')
      clip.preload = 'auto'
      clip.load()
      recording.set(key,clip)
    }
  }
  victory.preload = 'auto'
  victory.load()
}

export function winningShot() {
  roomSilent(true)
  if (muted) return
  victory.currentTime = 0
  track(victory, .93)
  announcer = victory
}

const clips: Record<string,string> = levels
let envelope = ''
// Each hex digit is a normalized 40 ms window of the corresponding spoken line.
export function mouthLevel() {
  if (!announcer || !speaking()) return 0
  const at = announcer.currentTime * 25
  const i = Math.floor(at)
  const first = parseInt(envelope[i] ?? '0',16)
  const second = parseInt(envelope[i+1] ?? '0',16)
  return (first + (second - first) * (at-i)) / 15
}
export function hasLine(key:string) {
  return Object.hasOwn(clips,key)
}
export function speakLine(key:string, then?:string) {
  quiet()
  if (muted || !hasLine(key)) return
  ambience.volume = .022
  const line = recording.get(key) ?? new Audio(import.meta.env.BASE_URL + 'assets/lines/' + key + '.ogg')
  recording.delete(key)
  envelope = clips[key]!
  announcer = line
  line.addEventListener('ended', () => {
    if (announcer !== line) return
    if (then) speakLine(then)
    else quiet()
  }, {once:true})
  track(line,.9)
}

export function speaking() {
  return !!announcer && !announcer.paused && !announcer.ended
}

function play(file: string, volume: number) {
  const clip = new Audio(import.meta.env.BASE_URL + 'assets/audio/' + file + '.ogg')
  return track(clip,volume)
}

function track(clip: HTMLAudioElement, volume: number) {
  clip.volume = volume
  playing.add(clip)
  clip.onended = () => playing.delete(clip)
  void clip.play().catch(() => {
    playing.delete(clip)
    if (announcer === clip) quiet()
  })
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
  if (muted || silentScene) return
  if (name === 'step') {
    foot = 1 - foot
    play('footstep_carpet_00' + foot, .28)
  } else play(sounds[name], .45)
}
