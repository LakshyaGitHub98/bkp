import { unlock, mute, quiet, say, effect } from './services/audio'

const sound = document.createElement('button')
sound.className = 'sound'
sound.textContent = 'Sound on'
sound.onclick = () => {
  const off = mute()
  sound.textContent = off ? 'Sound off' : 'Sound on'
  sound.setAttribute('aria-pressed', String(!off))
}
document.body.append(sound)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) quiet()
})
import './style.css'
import { getNode, startNode } from './core/story'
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
    unlock()
    effect('click')
    action()
  })
  return control
}

function card(kicker: string, title: string, message: string, buttons: HTMLButtonElement[]) {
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
  heading.focus()
}

function show(id: string) {
  quiet()
  const node = getNode(id)
  const dialogue: Record<string, ['boss' | 'hero' | 'friend', number]> = {
    standup: ['boss', 0], sheet: ['friend', 0], 'reply-all': ['boss', 1],
    fired: ['boss', 2], confront: ['hero', 0], ending_walk: ['hero', 1],
    ending_win: ['hero', 2], ending_lose: ['hero', 3],
  }
  const line = dialogue[id]
  if (line) say(...line)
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
  card('Office rush', 'Loading office…', '', [])
  void import('./scenes/rush').then(({startRush}) => startRush(screen, () => {
    startingMeter = 0
    show('fired')
  }, home)).catch(error => {
    console.error(error)
    card('Office rush', 'WebGL unavailable', 'Enable graphics acceleration or play story mode.', [button('Title screen', home, true)])
  })
}

function home() {
  quiet()
  card('The office opens at 9', 'Corporate Kalesh', 'Jo office mein nahi bol paaye, yahan bol do.', [
    button('Office rush · 3D', rush, true),
    button('Start shift', () => show(startNode)),
    button('Skip to choice', () => { startingMeter = 0; show('fired') }),
  ])
}

home()
