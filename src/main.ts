import { storyMode } from './scenes/campaign'
import { tagline } from './content/chapters'
import { portrait } from './scenes/portrait'
import { mute, quiet, announce, effect, roomSilent } from './services/audio'
import { setMuted, startSound, score, sfx, stopSound } from './services/game-sound'

const sound = document.createElement('button')
sound.className = 'sound'
sound.textContent = 'Sound on'
sound.onclick = () => {
  const off = mute()
  setMuted(off)
  sound.textContent = off ? 'Sound off' : 'Sound on'
  sound.setAttribute('aria-pressed', String(!off))
}
document.body.append(sound)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) quiet()
})
import './style.css'
import { getNode, startNode, officeScenario } from './core/story'
import { loadLosses, saveLosses } from './services/save'

const screen = document.querySelector<HTMLElement>('#screen')!
let startingMeter = 0
let losses = loadLosses()

function button(label: string, action: () => void, primary = false) {
  const control = document.createElement('button')
  control.type = 'button'
  control.textContent = label
  if (primary) control.className = 'primary'
  control.addEventListener('click', () => {
    if (action !== practice && action !== campaign) {
      roomSilent(false)
      effect('click')
    }
    action()
  })
  return control
}

let dispose: (() => void) | undefined

function card(kicker: string, title: string, message: string, buttons: HTMLButtonElement[]) {
  dispose?.()
  dispose = undefined
  screen.innerHTML = '<div class="office"></div><article class="card"><p class="eyebrow"></p><h1 tabindex="-1"></h1><p class="copy"></p><div class="actions"></div></article>'
  screen.querySelector('.eyebrow')!.textContent = kicker
  const heading = screen.querySelector('h1')!
  heading.textContent = title
  screen.querySelector('.copy')!.textContent = message
  screen.querySelector('.actions')!.append(...buttons)
  if (title === "Corporate Kalesh") {
    heading.closest("article")!.classList.add("home")
    const accent = document.createElement("strong")
    accent.textContent = "Kalesh"
    heading.replaceChildren("Corporate ", accent)
  }
  if (['Boss', 'Colleague', 'You'].includes(title) || kicker === 'Ending' || title === 'Corporate Kalesh') {
    const face = document.createElement('canvas')
    face.className = 'speaker-face'
    screen.prepend(face)
    const still = kicker === 'Ending' || title === 'Corporate Kalesh'
    if (still) face.classList.add('hero-portrait')
    dispose = portrait(face, title === 'Boss' ? 1 : title === 'Colleague' ? 2 : 0, still ? title : 'dialogue')
  }
  if (kicker === 'Ending') screen.querySelector('article')!.classList.add('result')
  heading.focus()
}

function show(id: string) {
  quiet()
  const node = getNode(id)
  if (id === startNode) announce('begin')
  if (id === 'fight') announce('fight')
  if (id === 'ending_win') roomSilent(true)
  if (id === 'ending_lose') announce('game_over')
  if (id === 'ending_walk') effect('exit')
  if (id === startNode) startingMeter = 0
  switch (node.kind) {
    case 'line':
      card('The office', node.speaker, node.text, [button('Continue', () => show(node.next), true)])
      break
    case 'choice':
      card('Your call', node.speaker, node.text, node.choices.map((choice, index) => button(choice.label, () => {
        if (choice.meter !== undefined) startingMeter = choice.meter
        show(choice.next)
      }, index === 0)))
      break
    case 'fight': {
      card('The office', 'Loading fight…', '', [])
      const load = () => import('./scenes/fight').then(({ mountFight }) => mountFight(screen, startingMeter, losses, (outcome) => {
        if (outcome === 'lose') saveLosses(++losses)
        show(node[outcome])
      })).catch((error: unknown) => {
        console.error(error)
        card('The office', 'Fight could not load', 'Try loading the arena again.', [button('Retry', () => show(id), true)])
      })
      void load()
      break
    }
    case 'ending':
      card('Ending', node.title, node.text, [button(node.retryLabel, () => show(node.retry), true), button('Title screen', home)])
      break
  }
}

function rush() {
  announce('begin')
  card('Office rush', 'Loading office…', '', [])
  void import('./scenes/rush').then(({startRush}) => startRush(screen, (completed) => {
    startingMeter = 0
    show(officeScenario(completed))
  }, home)).catch(error => {
    console.error(error)
    card('Office rush', 'WebGL unavailable', 'Enable graphics acceleration or play story mode.', [button('Title screen', home, true)])
  })
}

function campaign() {
  roomSilent(true)
  startSound()
  sfx('ui')
  if(new URLSearchParams(location.search).has('legacy')) card('03:12 AM','Opening…','',[])
  void import('./scenes/night-shift').then(({nightShift})=>nightShift(screen,home))
    .catch(()=>card('03:12 AM','Could not load','',[button('Retry',campaign)]))
}

function practice() {
  startSound()
  score('office')
  sfx('ui')
  quiet()
  roomSilent(true)
  card('Practice', 'Loading arena…', '', [])
  void import('./scenes/greybox').then(({ mountGreybox }) => {
    return mountGreybox(screen, home)
  }).catch((error: unknown) => {
    console.error(error)
    stopSound()
    card('Practice', 'Arena unavailable', '', [button('Title screen', home)])
  })
}

function home() {
  if(!new URLSearchParams(location.search).has("legacy")){
    roomSilent(true)
    stopSound()
    void import("./scenes/morning").then(({morning})=>morning(screen,campaign)).catch(()=>{
      document.body.classList.remove("at-title")
      card("WebGL 2","Room unavailable","",[button("Retry",home)])
    })
    return
  }
  stopSound()
  quiet()
  roomSilent(true)
  card('Synergix Solutions   /   Project Garuda', 'Corporate Kalesh', tagline, [
    button('Play V2 · 3:12 AM', campaign, true),
    button('Play story · Day 1', () => {
      dispose?.()
      dispose = undefined
      storyMode(screen, home)
    }),
    button('Office rush · 3D', rush),
    button('Skip to choice', () => { startingMeter = 0; show('fired') }),
    button('Start shift', () => show(startNode)),
    button('V2 Fight Lab', practice),
  ])
}

if (new URLSearchParams(location.search).has('sound-test')) {
  roomSilent(true)
  void import('./scenes/sound-test').then(({soundTest}) => soundTest(screen))
} else home()
