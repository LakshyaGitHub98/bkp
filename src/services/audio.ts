import lines from '../content/banter.json'

type Role = keyof typeof lines
let context: AudioContext | undefined
let muted = false
let voice: HTMLAudioElement | undefined
let music: HTMLAudioElement | undefined
let sequence = 0

export function unlock() {
  if (muted) return
  if (window.AudioContext) {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume()
  }
  if (!music) {
    music = new Audio('/assets/audio/shift.wav')
    music.loop = true
    music.volume = 0.12
  }
  if (music.paused) void music.play().catch(() => {})
}

export function quiet() {
  sequence++
  voice?.pause()
  window.speechSynthesis?.cancel()
}

export function mute() {
  muted = !muted
  if (muted) {
    quiet()
    music?.pause()
    void context?.suspend()
  } else unlock()
  return muted
}

export function say(role: Role, index: number) {
  const text = lines[role][index]
  if (muted || !text) return
  quiet()
  const current = sequence
  const clip = new Audio('/assets/audio/' + role + '-' + index + '.wav')
  if (role === 'friend') clip.playbackRate = 1.18
  voice = clip
  void clip.play().catch(() => {
    if (muted || current !== sequence || !window.speechSynthesis) return
    const speech = new SpeechSynthesisUtterance(text)
    speech.lang = 'hi-IN'
    speech.pitch = { boss: 0.77, hero: 1, friend: 1.22 }[role]
    speech.rate = role === 'boss' ? 0.96 : 1.08
    window.speechSynthesis.speak(speech)
  })
}

export function effect(name: 'step' | 'grab' | 'hit' | 'block' | 'tap' | 'hold' | 'special' | 'click') {
  if (!context || muted) return
  const sounds = {
    step: [110, 46, .07, .045], grab: [490, 1420, .21, .11],
    hit: [175, 32, .32, .2], block: [1220, 620, .16, .1],
    tap: [265, 50, .13, .14], hold: [325, 33, .35, .22],
    special: [68, 940, .52, .16], click: [750, 520, .075, .06],
  } as const satisfies Record<string, readonly number[]>
  const [from, to, length, volume] = sounds[name]
  const oscillator = context.createOscillator()
  const envelope = context.createGain()
  const now = context.currentTime
  oscillator.type = name === 'hit' || name === 'hold' ? 'sawtooth' : 'triangle'
  oscillator.frequency.setValueAtTime(from, now)
  oscillator.frequency.exponentialRampToValueAtTime(to, now + length)
  envelope.gain.setValueAtTime(volume, now)
  envelope.gain.exponentialRampToValueAtTime(.0001, now + length)
  oscillator.connect(envelope).connect(context.destination)
  oscillator.start()
  oscillator.stop(now + length)
}
