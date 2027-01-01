import { cast, scores, effects, type Speaker } from '../content/sound'
import { mumble, score, sfx, startSound, stopSound, volumeControl } from '../services/game-sound'
import './sound.css'

export function soundTest(root: HTMLElement) {
  root.innerHTML = `<article class="sound-test">
    <a href="./">← Title</a>
    <h1>Sound test</h1>
    <label>Volume </label>
    <div class="audition" aria-live="polite">Tap a character to preview a line.</div>
    <label><input type="checkbox"> Angry delivery</label>
  </article>`
  const panel = root.querySelector('article')!
  panel.querySelector('label')!.append(volumeControl())
  const caption = panel.querySelector<HTMLElement>('.audition')!
  const angry = panel.querySelector<HTMLInputElement>('[type=checkbox]')!
  function section<T extends string>(title: string, names: T[], play: (name:T) => void) {
    const heading = document.createElement('h2')
    heading.textContent = title
    const group = document.createElement('div')
    panel.append(heading,group)
    for (const name of names) {
      const button = document.createElement('button')
      button.textContent = name
      button.onclick = () => {
        startSound()
        for (const item of group.children) item.classList.remove('selected')
        button.classList.add('selected')
        play(name)
      }
      group.append(button)
    }
  }
  section('Voices',Object.keys(cast) as Speaker[], speaker => {
    const line = cast[speaker][3]
    caption.textContent = speaker + ' · ' + line
    caption.classList.toggle('angry',angry.checked)
    caption.getAnimations().forEach(animation => { animation.currentTime = 0 })
    mumble(speaker,line,angry.checked)
  })
  section('Music',[...Object.keys(scores),'stop'], name => {
    if (name==='stop') stopSound()
    else score(name as keyof typeof scores)
  })
  section('Effects',Object.keys(effects) as (keyof typeof effects)[],sfx)
}
