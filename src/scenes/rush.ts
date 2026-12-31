import { files, Rush } from '../core/rush'
import { actors, building } from './office'
import { renderer } from './renderer'

export function startRush(root: HTMLElement, finish: () => void, exit: () => void) {
  root.innerHTML = `<div class="rush">
 <canvas aria-label="3D office"></canvas>
 <div class="mission"><button aria-label="Exit office">×</button><div><b></b><small></small></div><span>↑</span></div>
 <div class="marker"></div>
 <div class="stick" aria-label="Move"><i></i></div>
 <button class="sprint">Sprint</button>
 <div class="help">WASD · Q/E to turn · Shift to sprint</div></div>`
  const view = root.querySelector<HTMLElement>('.rush')!
  const canvas = view.querySelector('canvas')!
  const state = new Rush()
  const scene = renderer(canvas, building())
  const title = view.querySelector('b')!
  const note = view.querySelector('small')!
  const arrow = view.querySelector('span')!
  const marker = view.querySelector<HTMLElement>('.marker')!
  const stick = view.querySelector<HTMLElement>('.stick')!
  const knob = view.querySelector('i')!
  const sprint = view.querySelector<HTMLButtonElement>('.sprint')!
  const keys = new Set<string>()
  const events = new AbortController()
  const options = { signal: events.signal }
  let frame = 0
  let previous = performance.now()
  let side = 0
  let forward = 0
  let running = false
  let lastX = 0
  function close(callback: () => void) {
    cancelAnimationFrame(frame)
    events.abort()
    scene.destroy()
    callback()
  }
  view.querySelector('button')!.onclick = () => close(exit)
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') return close(exit)
      if (e.key.startsWith('Arrow')) e.preventDefault()
      keys.add(e.code)
    },
    options,
  )
  window.addEventListener('keyup', (e) => keys.delete(e.code), options)
  window.addEventListener(
    'blur',
    () => {
      keys.clear()
      running = false
      resetStick()
    },
    options,
  )
  function resetStick() {
    side = forward = 0
    knob.style.transform = ''
  }
  function move(e: PointerEvent) {
    const rect = stick.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    const length = Math.max(34, Math.hypot(x, y))
    side = x / length
    forward = -y / length
    knob.style.transform = 'translate(' + side * 34 + 'px,' + -forward * 34 + 'px)'
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    move(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) move(e)
  }
  stick.onlostpointercapture = resetStick
  sprint.onpointerdown = (e) => {
    sprint.setPointerCapture(e.pointerId)
    running = true
  }
  sprint.onlostpointercapture = () => {
    running = false
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    lastX = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    state.yaw += (e.clientX - lastX) * 0.009
    lastX = e.clientX
  }
  const down = (...codes: string[]) => Number(codes.some((code) => keys.has(code)))
  function tick(now: number) {
    const dt = Math.min(0.08, (now - previous) / 1000)
    previous = now
    state.yaw += (down('KeyE') - down('KeyQ')) * dt * 2.5
    const dx = side + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
    const dz = forward + down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown')
    const oldGait = state.gait
    state.step(dt, dx, dz, running || keys.has('ShiftLeft') || keys.has('ShiftRight'))
    if (state.finished) return close(finish)
    scene.draw(state.x, state.z, state.yaw, actors(state, state.gait !== oldGait))
    const angle = Math.atan2(state.target.x - state.x, state.target.z - state.z) - state.yaw
    arrow.style.transform = 'rotate(' + angle + 'rad)'
    const goal =
      state.collected === files.length
        ? 'Reach the boss'
        : 'Collect files · ' + state.collected + '/' + files.length
    title.textContent = goal
    note.textContent =
      state.delay > 0.9 ? 'Chair hit!' : state.boost ? 'Speed boost!' : 'Dodge the red chairs'
    marker.textContent = Math.ceil(state.distance) + ' m'
    const lateral = Math.sin(angle) * state.distance
    const depth = Math.cos(angle) * state.distance + 4.2
    const perspective = depth * 0.961 + 1.2 * 0.276
    marker.hidden = perspective <= 0
    marker.style.left = canvas.clientWidth / 2 + (canvas.clientHeight * 0.725 * lateral) / perspective + 'px'
    marker.style.top =
      canvas.clientHeight * (0.5 - (0.725 * (depth * 0.276 - 1.2 * 0.961)) / perspective) + 'px'
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}
