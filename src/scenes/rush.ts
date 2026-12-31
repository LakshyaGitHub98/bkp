import { effect, say } from '../services/audio'
import lines from '../content/banter.json'
import { counters, desks, files, Rush } from '../core/rush'
import { actors, building } from './office'
import { renderer } from './renderer'

export function startRush(root: HTMLElement, finish: () => void, exit: () => void) {
  root.innerHTML = `<div class="rush">
 <canvas aria-label="3D office"></canvas>
 <div class="mission"><button aria-label="Exit office">×</button><div><b></b><small></small></div><span>↑</span></div>
 <div class="subtitles" role="status"></div><canvas class="map" width="138" height="240" aria-label="Office map"></canvas><div class="marker"></div>
 <div class="stick" aria-label="Move"><i></i></div>
 <button class="chai" hidden>Chai · F</button><button class="sprint">Sprint</button>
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
  const chai = view.querySelector<HTMLButtonElement>('.chai')!
  function takeChai() {
    if (state.shield || !state.takeChai()) return
    effect('grab')
    chai.hidden = true
  }
  chai.onclick = takeChai
  const keys = new Set<string>()
  const events = new AbortController()
  const options = { signal: events.signal }
  const map = view.querySelector<HTMLCanvasElement>('.map')!.getContext('2d')!
  const caption = view.querySelector<HTMLElement>('.subtitles')!
  let hideAt = 0
  function react(role: 'friend' | 'hero', index: number) {
    say(role, index)
    caption.textContent = lines[role][index]!
    hideAt = state.time + 3.8
  }
  react('friend', 1)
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
      if (e.code === 'KeyF' && !e.repeat) takeChai()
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
    // The first frame timestamp can precede scene setup in the same paint cycle.
    const dt = Math.max(0, Math.min(0.08, (now - previous) / 1000))
    previous = now
    state.yaw += (down('KeyE') - down('KeyQ')) * dt * 2.5
    const dx = side + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
    const dz = forward + down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown')
    const oldGait = state.gait
    const oldCount = state.collected
    const wasHit = state.delay > 0
    state.step(dt, dx, dz, running || keys.has('ShiftLeft') || keys.has('ShiftRight'))
    if (oldCount !== state.collected) {
      effect('grab')
      react('friend', state.collected + 1)
    } else if (!wasHit && state.delay) {
      effect('hit')
      react('hero', 4)
    } else if (Math.floor(oldGait / Math.PI) !== Math.floor(state.gait / Math.PI)) effect('step')
    if (state.time > hideAt) caption.textContent = ''
    chai.hidden = state.nearestCounter < 0 || state.shield
    drawMap(map, state)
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
      state.delay > 0.9 ? 'Chair hit!' : state.shield ? 'Chai shield · 1 hit'
        : state.boost ? 'Speed boost!' : 'Mint dots · Chai shield'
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

function drawMap(ctx: CanvasRenderingContext2D, state: Rush) {
  ctx.clearRect(0, 0, 138, 240)
  ctx.save()
  ctx.translate(69, 224)
  ctx.scale(4.6, -4.6)
  ctx.fillStyle = '#8194a4'
  for (const { x, z } of desks) ctx.fillRect(x - 2, z - .8, 4, 1.6)
  ctx.fillStyle = '#51ffe5'
  for (const [i, { x, z }] of counters.entries()) {
    if (!state.visited.has(i)) ctx.fillRect(x - 1, z - 1, 2, 2)
  }
  ctx.fillStyle = '#ff6451'
  for (const { x, z } of state.chairs) ctx.fillRect(x - .7, z - .7, 1.4, 1.4)
  ctx.fillStyle = '#ffbf26'
  ctx.beginPath()
  ctx.arc(state.target.x, state.target.z, 1.35, 0, Math.PI * 2)
  ctx.fill()
  ctx.translate(state.x, state.z)
  ctx.rotate(-state.yaw)
  ctx.fillStyle = '#51ffe5'
  ctx.beginPath()
  ctx.moveTo(0, 2)
  ctx.lineTo(-1.35, -1.3)
  ctx.lineTo(1.35, -1.3)
  ctx.fill()
  ctx.restore()
}
