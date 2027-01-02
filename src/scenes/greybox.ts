import balance from '../content/balance.json'
import { greyboxCopy as copy } from '../content/greybox-copy'
import { KhannaFight } from '../core/khanna'
import { greyboxArena } from './greybox-arena'
import './greybox.css'
import './sound.css'
import { fightSound } from './fight-sound'
import { stopSound, volumeControl } from '../services/game-sound'

type Match = {rocky:boolean; result:(won:boolean)=>void; react:()=>string|undefined}
export async function mountGreybox(root: HTMLElement, exit: () => void, losses = 0, match?:Match) {
  const rules = balance.greybox
  const rocky = !!match?.rocky
  const intro = rocky ? copy.rocky : copy.intro
  const fight = new KhannaFight(losses,rocky)
  const panel = document.createElement('section')
  panel.className = 'fight-lab'
  panel.innerHTML = `
    <header><h1 tabindex="-1"></h1><strong class="round"></strong><button data-exit type="button">Exit</button></header>
    <div class="lab-hud">
      <label>Arjun <progress aria-label="Your HP"></progress></label>
      <label>${rocky?'Rocky':'Khanna'} <progress aria-label="Opponent HP"></progress></label>
      <label>Stamina <progress aria-label="Stamina"></progress></label>
      <label>Gussa <progress aria-label="Gussa"></progress></label>
    </div>
    <div class="lab-view">
      <canvas aria-label="3D practice arena" hidden></canvas>
      <div class="lab-loading">Opening boardroom…</div>
      <div class="lab-dialogue" hidden></div>
      <b class="lab-impact" hidden></b>
      <p class="lab-warning" hidden></p>
    </div>
    <p class="lab-cue" role="status"></p>
    <div class="lab-input">
      <div class="lab-stick" aria-label="Move joystick"><i></i></div>
      <div class="lab-buttons">
        <button type="button" data-punch>Punch <span>J · hold for heavy</span></button>
        <button type="button" data-kick>Kick <span>K</span></button>
        <button type="button" data-guard>Block / Parry <span>L · hold / tap</span></button>
        <button type="button" data-dodge>Dodge <span>Space</span></button>
        <button type="button" data-grab><b></b><span>E</span></button>
        <button type="button" data-special><b></b><span>Q</span></button>
      </div>
    </div>
    <p class="lab-keys"></p>
  `
  root.replaceChildren(panel)
  panel.append(volumeControl())
  const heading = panel.querySelector('h1')!
  heading.textContent = match ? '3:12 AM' : copy.title
  heading.focus({ preventScroll: true })
  panel.querySelector('.lab-keys')!.textContent = copy.keys
  const status = panel.querySelector('.lab-cue')!
  status.textContent = intro
  const warning = panel.querySelector<HTMLElement>('.lab-warning')!
  const bars = panel.querySelectorAll('progress')
  const max = [balance.maxHp, fight.bossHp, rules.stamina.max, balance.maxMeter]
  bars.forEach((bar, index) => {
    bar.max = max[index]!
    bar.value = bar.max
  })
  bars[3]!.value = 0
  const exitButton = panel.querySelector<HTMLButtonElement>('[data-exit]')!
  exitButton.onclick = exit
  const round = panel.querySelector('.round')!
  const caption = panel.querySelector<HTMLElement>('.lab-dialogue')!
  const impact = panel.querySelector<HTMLElement>('.lab-impact')!
  const canvas = panel.querySelector('canvas')!
  const loading = panel.querySelector('.lab-loading')!
  const special = panel.querySelector<HTMLButtonElement>('[data-special]')!
  const grabText = panel.querySelector('[data-grab] b')!
  const specialText = special.querySelector('b')!
  let scene: Awaited<ReturnType<typeof greyboxArena>>
  try {
    scene = await greyboxArena(canvas,rocky)
    if (!panel.isConnected) return scene.destroy()
    loading.remove()
    canvas.hidden = false
  } catch {
    stopSound()
    loading.textContent = copy.unavailable
    panel.querySelector('.lab-input')!.remove()
    return
  }

  const playEvents = fightSound(fight, caption)
  const controller = new AbortController()
  const options = { signal: controller.signal }
  const keys = new Set<string>()
  const stick = panel.querySelector<HTMLElement>('.lab-stick')!
  const knob = stick.querySelector('i')!
  const controls = panel.querySelectorAll<HTMLButtonElement>('.lab-buttons button')
  let pointer: number | undefined
  let stickX = 0
  let stickZ = 0
  let previous = performance.now()
  let frame = 0

  function stop() {
    stopSound()
    controller.abort()
    cancelAnimationFrame(frame)
    scene.destroy()
  }

  function leave() {
    stop()
    exit()
  }
  exitButton.onclick = leave

  function resetStick() {
    pointer = undefined
    stickX = stickZ = 0
    knob.style.transform = ''
  }

  function reset() {
    keys.clear()
    resetStick()
    fight.cancelInputs()
  }

  function direction() {
    const down = (...codes: string[]) => Number(codes.some(code => keys.has(code)))
    return [stickX + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'),
      stickZ + down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp')] as const
  }

  function updateStick(event: PointerEvent) {
    const box = stick.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const z = event.clientY - box.top - box.height / 2
    const radius = box.width / 3
    const length = Math.max(radius, Math.hypot(x, z))
    stickX = x / length
    stickZ = z / length
    knob.style.transform = `translate(${stickX * radius}px, ${stickZ * radius}px)`
  }
  stick.addEventListener('pointerdown', event => {
    if (pointer !== undefined || event.button !== 0) return
    pointer = event.pointerId
    stick.setPointerCapture(pointer)
    updateStick(event)
  }, options)
  stick.addEventListener('pointermove', event => {
    if (pointer === event.pointerId) updateStick(event)
  }, options)
  stick.addEventListener('lostpointercapture', event => {
    if (pointer === event.pointerId) resetStick()
  }, options)

  function bindHold(index: number, press: () => void, release: () => void, cancel: () => void) {
    const button = controls[index]!
    let active: number | undefined
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || active !== undefined) return
      active = event.pointerId
      button.setPointerCapture(active)
      press()
    }, options)
    button.addEventListener('pointerup', event => {
      if (event.pointerId === active) release()
    }, options)
    button.addEventListener('lostpointercapture', event => {
      if (event.pointerId !== active) return
      active = undefined
      cancel()
    }, options)
    const activation = (event: KeyboardEvent) => event.code === 'Space' || event.code === 'Enter'
    button.addEventListener('keydown', event => {
      if (!activation(event)) return
      event.preventDefault()
      if (!event.repeat) press()
    }, options)
    button.addEventListener('keyup', event => {
      if (!activation(event)) return
      event.preventDefault()
      release()
    }, options)
    button.addEventListener('blur', cancel, options)
    // Assistive technology can activate buttons without pointer or key events.
    button.addEventListener('click', event => {
      if (event.detail !== 0) return
      press()
      release()
    }, options)
  }
  bindHold(0, () => fight.pressPunch(), () => fight.releasePunch(), () => fight.cancelPunch())
  controls[1]!.addEventListener('click', () => fight.kick(), options)
  bindHold(2, () => fight.pressGuard(), () => fight.releaseGuard(), () => fight.cancelGuard())
  controls[3]!.addEventListener('click', () => fight.dodge(...direction()), options)

  controls[4]!.addEventListener('click', () => fight.interact(), options)
  special.addEventListener('click', () => fight.special(), options)

  const movement = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']
  function keyboard(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    const down = event.type === 'keydown'
    const key = event.code
    if (down && key === 'Escape') return leave()
    if (key === 'Space' && event.target instanceof HTMLButtonElement) return
    if (![...movement, 'KeyJ', 'KeyK', 'KeyL', 'KeyE', 'KeyQ', 'Space'].includes(key)) return
    event.preventDefault()
    if (event.repeat) return
    if (down) keys.add(key)
    else keys.delete(key)
    if (key === 'KeyJ') down ? fight.pressPunch() : fight.releasePunch()
    if (key === 'KeyL') down ? fight.pressGuard() : fight.releaseGuard()
    if (down && key === 'KeyE') fight.interact()
    if (down && key === 'KeyQ') fight.special()
    if (down && key === 'KeyK') fight.kick()
    if (down && key === 'Space') fight.dodge(...direction())
  }
  window.addEventListener('keydown', keyboard, options)
  window.addEventListener('keyup', keyboard, options)
  window.addEventListener('blur', reset, options)
  document.addEventListener('visibilitychange', reset, options)

  function setText(element: Element, value: string) {
    if (element.textContent !== value) element.textContent = value
  }

  let lastImpact: KhannaFight['impact']
  let quip = ''
  let hideAt = 0
  function paintRound() {
    if (match && lastImpact !== fight.impact) {
      lastImpact = fight.impact
      const line = match.react()
      if (line) {
        quip = line
        hideAt = fight.time+1500
      }
    }
    setText(round, rocky ? copy.terrace : fight.round + '/3 · ' + copy.rounds[fight.round - 1])
    const name = fight.specialName
    const held = fight.held
    const nearby = fight.nearby
    const grab = fight.grabbed ? copy.throw : held ? copy.props[held] :
      nearby ? copy.pick + ' ' + copy.props[nearby] : copy.grab
    setText(grabText, grab)
    setText(specialText, copy.specials[name])
    const ready = fight.finishReady || fight.gussa >= balance.khanna.specialCost
    special.classList.toggle('available',ready)
    special.classList.toggle('finish',fight.finishReady)
    setText(special.querySelector('span')!, ready ? 'Q' : 'Q · ' + balance.khanna.specialCost + ' Gussa')
    caption.hidden = !fight.transitionMs && !fight.finishing && (fight.time >= 2000 || fight.round !== 1 || !!fight.impact)
    if (!caption.hidden) setText(caption,fight.finishing ? copy.finisher :
      fight.round === 1 ? intro : fight.round === 3 && fight.transitionProgress < .25 ? copy.recordingIntro : copy.story[fight.round-1]!)
    const event = fight.impact
    impact.hidden = !event || fight.time-event.time >= balance.khanna.reactionMs || !caption.hidden
    if (event && !impact.hidden) {
      const words: Record<string,string> = copy.impacts
      const label = words[event.kind] ?? ''
      setText(impact, label + (event.damage ? ' −' + event.damage : ''))
    }
    setText(warning, rocky ? copy.fist : copy.threats[fight.threat])
    const cue = fight.time < hideAt ? quip : fight.cue ? copy.cues[fight.cue] : losses ? copy.assist : intro
    const next = fight.transitionMs ? copy.counters[fight.round-1]! : fight.charged ? copy.ready : fight.finishReady ? copy.finishHint :
      fight.grabbed ? copy.impactGrab : fight.slowed ? copy.slowed :
      fight.stunned && !fight.transitionMs ? copy.stunned : cue
    setText(status,next)
  }

  function render(now: number) {
    if (!document.hidden) {
      fight.advance(Math.min(34, Math.max(0, now - previous)), ...direction())
      const values = [fight.playerHp, fight.bossHp, fight.stamina, fight.gussa]
      bars.forEach((bar, index) => { bar.value = Math.floor(values[index]!) })
      warning.hidden = !fight.warning
      controls[0]!.classList.toggle('is-charged', fight.charged)
      controls[2]!.setAttribute('aria-pressed', String(fight.blocking))
      paintRound()
      playEvents()
      scene.draw(fight)
      if (fight.outcome) {
        warning.hidden = true
        status.textContent = fight.outcome === 'win' ? rocky ? copy.rooftop : match ? copy.win : copy.labWin : copy.lose
        const retry = document.createElement('button')
        retry.type = 'button'
        retry.textContent = match && (fight.outcome==='win' || !rocky) ? copy.continue : 'Retry'
        retry.onclick = () => {
          stop()
          if (match && (!rocky || fight.outcome==='win')) return match.result(fight.outcome==='win')
          void mountGreybox(root, exit, fight.outcome === "lose" ? losses + 1 : 0, match)
        }
        panel.querySelector('.lab-input')!.replaceChildren(retry)
        if(match && !new URLSearchParams(location.search).has('legacy') && (fight.outcome==='win'||!rocky)){
          retry.hidden=true
          window.setTimeout(()=>{if(retry.isConnected)retry.click()},1550)
        }else retry.focus()
        return
      }
    }
    previous = now
    frame = requestAnimationFrame(render)
  }
  render(previous)
}
