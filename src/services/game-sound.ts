import { cast, effects, scores, type Effect, type Speaker, type Track } from '../content/sound'
import { seededRandom } from '../core/rng'

let context: AudioContext | undefined
let master: GainNode
let music: GainNode
let voice: GainNode
let track: Track | undefined
let timer: number | undefined
let muted = false
let volume = .7
const samples = new Map<string, AudioBuffer>()
const random = seededRandom(724)
const variation = new Map<Effect, number>()

function bus(target: AudioNode) {
  const gain = context!.createGain()
  gain.connect(target)
  return gain
}

function updateVolume() {
  if (context) master.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, .01)
}

export function setMuted(value: boolean) {
  muted = value
  if(value) stopVoice()
  updateVolume()
}

export function volumeControl() {
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '0'
  slider.max = '100'
  slider.value = String(Math.round(volume * 100))
  slider.className = 'mix-volume'
  slider.setAttribute('aria-label','Game volume')
  slider.oninput = () => {
    volume = slider.valueAsNumber / 100
    updateVolume()
  }
  return slider
}

// Call synchronously during a gesture, before loading the arena.
export function startSound() {
  try {
    if (!context) {
      const ctx = new AudioContext()
      context = ctx
      master = bus(ctx.destination)
      master.gain.value = muted ? 0 : volume
      music = bus(master)
      voice = bus(master)
      document.addEventListener('visibilitychange', () => {
        void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {})
      })
      for (const file of new Set(Object.values(effects).map(row => row[3]))) {
        if (!file) continue
        void fetch(import.meta.env.BASE_URL + 'assets/audio/' + file + '.ogg')
          .then(response => response.arrayBuffer())
          .then(data => ctx.decodeAudioData(data))
          .then(buffer => samples.set(file,buffer))
          .catch(() => { /* The synthesized layer works without the sample. */ })
      }
    }
    void context.resume().catch(() => {})
  } catch { /* Subtitles and input remain usable without Web Audio. */ }
}

function tone(out: AudioNode, type: OscillatorType, at: number, length: number,
  start: number, end: number, level: number) {
  const osc = context!.createOscillator()
  const gain = bus(out)
  osc.type = type
  osc.frequency.setValueAtTime(start,at)
  osc.frequency.exponentialRampToValueAtTime(end,at+length)
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(level,at+.009)
  gain.gain.exponentialRampToValueAtTime(.0001,at+length)
  osc.connect(gain)
  osc.start(at)
  osc.stop(at+length)
}

export function sfx(key: Effect) {
  if (!context || muted) return
  const [from,to,length,file] = effects[key]
  const now = context.currentTime
  const index = ((variation.get(key) ?? 0) + 1 + Math.floor(random()*2)) % 3
  variation.set(key,index)
  const rate = 1 + (index-1)*.045
  const buffer = file && samples.get(file)
  if (buffer) {
    const player = context.createBufferSource()
    player.buffer = buffer
    player.playbackRate.value = rate
    const level = bus(master)
    level.gain.value = .42
    player.connect(level)
    player.start()
  }
  const count = key === 'printer' ? 4 : key === 'special' ? 3 : 1
  for (let i=0; i<count; i++) {
    tone(master,key==='mist' || key==='printer' ? 'sawtooth' : 'sine',
      now+i*.082,length,from*rate*(1+i*.15),to*rate,.29)
  }
}

export function mumble(speaker: Speaker, line: string, angry = false, limit = 4) {
  if (!context) return
  voice.disconnect()
  voice = bus(master)
  const [pitch,speed,brightness] = cast[speaker]
  const beat = 1 / (speed * (angry ? 1.32 : 1))
  const count = Math.min(Math.ceil(line.length/3), Math.floor(limit/beat))
  const now = context.currentTime
  music.gain.cancelScheduledValues(now)
  music.gain.setTargetAtTime(.23,now,.035)
  music.gain.setTargetAtTime(1,now+count*beat,.14)
  for (let i=0;i<count;i++) {
    const letter = line.charCodeAt(i*3)
    if (line[i*3] === ' ') continue
    const at = now+i*beat
    const hz = pitch * (.91 + (letter%7)*.045) * (angry ? 1.16 : 1)
    const duration = beat*(.68+(letter%4)*.09)
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = brightness*(.6+letter%5*.16)
    filter.Q.value = 4
    filter.connect(voice)
    tone(filter,'sawtooth',at,duration,hz,hz*(i===count-1 ? .68 : 1.12),angry ? .34 : .2)
    tone(filter,'sine',at,duration,hz*2,hz*1.75,.12)
  }
}

export function score(next?: Track) {
  if (!context || next === track) return
  clearInterval(timer)
  track = next
  music.disconnect()
  music = bus(master)
  if (!next) return
  const ctx = context
  const { bpm,bass,notes } = scores[next]
  const beat = 30/bpm
  let step = 0
  let at = ctx.currentTime
  const schedule = () => {
    if (ctx.state !== 'running') return
    at = Math.max(at,ctx.currentTime)
    while (at < ctx.currentTime+.14) {
      const root = bass[Math.floor(step/8)%bass.length]!
      const hz = 440*2**((root-69)/12)
      const offset = notes[step%notes.length]!
      if (step%4===0) tone(music,'sine',at,beat*3,hz,hz,.15)
      if (offset) {
        const note = hz*2**(offset/12)
        tone(music,'triangle',at,beat*1.6,note,note,.066)
      }
      if (next==='fight' && step%2===0) tone(music,'sine',at,.13,142,46,.17)
      step++
      at += beat
    }
  }
  schedule()
  timer = window.setInterval(schedule,55)
}

export function stopVoice() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  if (!context) return
  voice.disconnect()
  music.gain.cancelScheduledValues(context.currentTime)
  music.gain.setTargetAtTime(1,context.currentTime,.12)
}

export function stopSound() {
  stopVoice()
  score()
}

export function verdictVoice(text:string) {
  if(muted || !volume || !('speechSynthesis' in window))return
  try {
    stopVoice()
    const cue=new SpeechSynthesisUtterance(text)
    cue.lang='en-IN'
    cue.volume=volume
    window.speechSynthesis.speak(cue)
  } catch { /* The caption works even without an installed voice. */ }
}
