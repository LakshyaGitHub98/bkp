import balance from '../content/balance.json'
import { greyboxCopy as copy } from '../content/greybox-copy'
import { GreyboxFight } from '../core/greybox-fight'
import { greyboxArena } from './greybox-arena'
import './greybox.css'

export function mountGreybox(root: HTMLElement, exit: () => void) {
  const rules = balance.greybox
  const fight = new GreyboxFight()
  const panel = document.createElement('section')
  panel.className = 'fight-lab'
  panel.innerHTML = `
    <header><h1 tabindex="-1"></h1><button data-exit type="button">Exit</button></header>
    <div class="lab-hud">
      <label>You <progress aria-label="Your HP"></progress></label>
      <label>Opponent <progress aria-label="Opponent HP"></progress></label>
      <label>Stamina <progress aria-label="Stamina"></progress></label>
      <label>Gussa <progress aria-label="Gussa"></progress></label>
    </div>
    <div class="lab-view">
      <canvas aria-label="3D practice arena"></canvas>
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
      </div>
    </div>
    <p class="lab-keys"></p>
  `
  root.replaceChildren(panel)
  const heading = panel.querySelector('h1')!
  heading.textContent = copy.title
  heading.focus({ preventScroll: true })
  panel.querySelector('.lab-keys')!.textContent = copy.keys
  const status = panel.querySelector('.lab-cue')!
  status.textContent = copy.intro
  const warning = panel.querySelector<HTMLElement>('.lab-warning')!
  warning.textContent = copy.warning
  const bars = panel.querySelectorAll('progress')
  const max = [balance.maxHp, balance.maxHp, rules.stamina.max, balance.maxMeter]
  bars.forEach((bar, index) => {
    bar.max = max[index]!
    bar.value = bar.max
  })
  bars[3]!.value = 0
  const exitButton = panel.querySelector<HTMLButtonElement>('[data-exit]')!
  exitButton.onclick = exit
  let scene: ReturnType<typeof greyboxArena>
  try {
    scene = greyboxArena(panel.querySelector('canvas')!)
  } catch {
    status.textContent = copy.unavailable
    panel.querySelector('.lab-input')!.remove()
    return
  }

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

  const movement = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']
  function keyboard(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    const down = event.type === 'keydown'
    const key = event.code
    if (down && key === 'Escape') return leave()
    if (key === 'Space' && event.target instanceof HTMLButtonElement) return
    if (![...movement, 'KeyJ', 'KeyK', 'KeyL', 'Space'].includes(key)) return
    event.preventDefault()
    if (event.repeat) return
    if (down) keys.add(key)
    else keys.delete(key)
    if (key === 'KeyJ') down ? fight.pressPunch() : fight.releasePunch()
    if (key === 'KeyL') down ? fight.pressGuard() : fight.releaseGuard()
    if (down && key === 'KeyK') fight.kick()
    if (down && key === 'Space') fight.dodge(...direction())
  }
  window.addEventListener('keydown', keyboard, options)
  window.addEventListener('keyup', keyboard, options)
  window.addEventListener('blur', reset, options)
  document.addEventListener('visibilitychange', reset, options)

  function render(now: number) {
    if (!document.hidden) {
      fight.advance(Math.min(34, Math.max(0, now - previous)), ...direction())
      const values = [fight.playerHp, fight.bossHp, fight.stamina, fight.gussa]
      bars.forEach((bar, index) => { bar.value = Math.floor(values[index]!) })
      warning.hidden = !fight.warning
      controls[0]!.classList.toggle('is-charged', fight.charged)
      controls[2]!.setAttribute('aria-pressed', String(fight.blocking))
      const next = fight.charged ? copy.ready : fight.cue ? copy.cues[fight.cue] : copy.intro
      if (status.textContent !== next) status.textContent = next
      scene.draw(fight)
      if (fight.outcome) {
        warning.hidden = true
        status.textContent = fight.outcome === 'win' ? copy.win : copy.lose
        const retry = document.createElement('button')
        retry.type = 'button'
        retry.textContent = 'Retry'
        retry.onclick = () => {
          stop()
          mountGreybox(root, exit)
        }
        panel.querySelector('.lab-input')!.replaceChildren(retry)
        retry.focus()
        return
      }
    }
    previous = now
    frame = requestAnimationFrame(render)
  }
  frame = requestAnimationFrame(render)
}
