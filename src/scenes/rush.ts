import { suspects } from '../content/chapters'
import { cast } from '../content/demo-day'
import type { Campaign } from '../core/campaign'
import { speakLine, quiet } from '../services/audio'
import { conversation } from './conversation'
import { Errands, staff } from '../core/errands'
import copy from '../content/office.json'
import { effect } from '../services/audio'
import lines from '../content/banter.json'
import { counters, desks, files, Rush } from '../core/rush'
import { floor } from './floor'

export async function startRush(root: HTMLElement, finish: (completed: number[]) => void, exit: () => void, investigation?: Campaign) {
  root.innerHTML = `<div class="rush">
 <canvas aria-label="3D office"></canvas>
 <div class="mission"><button aria-label="Exit office">×</button><div><b></b><small></small></div><span>↑</span></div>
 <div class="subtitles" role="status"></div><canvas class="map" width="138" height="240" aria-label="Office map"></canvas><div class="marker"></div>
 <div class="stick" aria-label="Move"><i></i></div>
 <button class="meet" hidden>Boss · B</button><button class="talk" hidden></button><button class="chai" hidden>Chai · F</button><button class="sprint">Sprint</button>
 <div class="help">WASD · Q/E to turn · Shift to sprint</div></div>`
  const view = root.querySelector<HTMLElement>('.rush')!
  view.querySelector('button')!.onclick = exit
  const canvas = view.querySelector('canvas')!
  const state = new Rush(false)
  if (investigation) {
    state.collected = files.length
    state.destination = staff.find((_,i) => !investigation.interviewed.has(i))
  }
  const wait = document.createElement('p')
  wait.className = 'loading'
  wait.textContent = 'Opening office…'
  view.append(wait)
  const scene = await floor(canvas)
  wait.remove()
  if (!view.isConnected) return scene.destroy()
  view.classList.add('ready')
  const title = view.querySelector('b')!
  const note = view.querySelector('small')!
  const arrow = view.querySelector('span')!
  const marker = view.querySelector<HTMLElement>('.marker')!
  const stick = view.querySelector<HTMLElement>('.stick')!
  const knob = view.querySelector('i')!
  const sprint = view.querySelector<HTMLButtonElement>('.sprint')!
  const chai = view.querySelector<HTMLButtonElement>('.chai')!
  const tasks = new Errands()
  const meet = view.querySelector<HTMLButtonElement>('.meet')!
  const enter = () => close(() => finish([...tasks.done]))
  meet.onclick = enter
  const talk = view.querySelector<HTMLButtonElement>('.talk')!
  let paused = false
  function speak() {
    const index = tasks.nearby(state.x, state.z)
    if (paused || index < 0) return
    paused = true
    keys.clear()
    running = false
    resetStick()
    if (investigation) {
      const line = suspects[index]!
      const dialog = document.createElement('dialog')
      dialog.className = 'conversation interview'
      dialog.innerHTML = '<article><small></small><h2></h2><p></p><button>Continue</button></article>'
      dialog.querySelector('small')!.textContent = line.at
      dialog.querySelector('h2')!.textContent = cast[line.who][0]
      dialog.querySelector('p')!.textContent = line.text
      view.append(dialog)
      dialog.showModal()
      speakLine(line.id)
      dialog.querySelector('button')!.onclick = () => dialog.close()
      dialog.onclose = () => {
        quiet()
        dialog.remove()
        tasks.done.add(index)
        if (investigation.interview(index)) return enter()
        state.destination = staff.find((_,i) => !investigation.interviewed.has(i))
        paused = false
        previous = performance.now()
      }
      return
    }
    conversation(view, tasks, index, state.time, () => {
      paused = false
      previous = performance.now()
      talk.focus()
    })
  }
  talk.onclick = speak
  function takeChai() {
    if (tasks.active.has(2) && !tasks.tea && state.nearPantry) {
      tasks.tea = true
      effect('grab')
      return
    }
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
    caption.textContent = lines[role][index]!
    hideAt = state.time + 3.8
  }
  if (!investigation) react('friend', 1)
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
      if (paused) return
      if (!investigation && e.code === 'KeyB' && state.atCabin) return enter()
      if (e.code === 'KeyT' && !e.repeat) return speak()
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
    if (paused) {
      frame = requestAnimationFrame(tick)
      return
    }
    const dt = Math.max(0, Math.min(0.08, (now - previous) / 1000))
    previous = now
    state.yaw += (down('KeyE') - down('KeyQ')) * dt * 2.5
    const dx = side + down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')
    const dz = forward + down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown')
    const oldGait = state.gait
    const oldCount = state.collected
    const wasHit = state.delay > 0
    state.step(dt, dx, dz, running || keys.has('ShiftLeft') || keys.has('ShiftRight'))
    const worker = tasks.nearby(state.x, state.z)
    talk.hidden = worker < 0
    if (worker >= 0) talk.textContent = (investigation ? cast[suspects[worker]!.who][0] : copy.people[worker]!.name) + ' · T'
    tasks.tick(state.time, state.x, state.z)
    if (oldCount !== state.collected) {
      effect('grab')
      react('friend', state.collected + 1)
    } else if (!wasHit && state.delay) {
      effect('hit')
      react('hero', 4)
    } else if (Math.floor(oldGait / Math.PI) !== Math.floor(state.gait / Math.PI)) effect('step')
    if (state.time > hideAt) caption.textContent = ''
    const serving = tasks.active.has(2) && !tasks.tea && state.nearPantry
    chai.hidden = !serving && (state.nearestCounter < 0 || state.shield)
    drawMap(map, state, tasks)
    meet.hidden = !!investigation || !state.atCabin
    scene.draw(state, state.gait !== oldGait, tasks.checkpoint)
    const angle = Math.atan2(state.target.x - state.x, state.target.z - state.z) - state.yaw
    arrow.style.transform = 'rotate(' + angle + 'rad)'
    const goal =
      state.collected === files.length
        ? 'Reach the boss'
        : 'Collect files · ' + state.collected + '/' + files.length
    title.textContent = goal
    note.textContent =
      state.delay > 0.9 ? 'Chair hit!' : state.shield && !tasks.active.size ? 'Chai shield · 1 hit'
        : tasks.hint(state.time)
    if (investigation) {
      const next = staff.findIndex(person => person === state.destination)
      title.textContent = 'Desks  ' + investigation.interviewed.size + '/4 · ' + cast[suspects[next]!.who][0].split(' ')[0]
      note.textContent = 'WASD · Shift · Talk (T)'
    }
    marker.textContent = Math.ceil(state.distance) + ' m'
    const lateral = Math.sin(angle) * state.distance
    const depth = Math.cos(angle) * state.distance + 3.25
    const perspective = depth * .985 + .68 * .173
    marker.hidden = perspective <= 0
    marker.style.left = canvas.clientWidth / 2 + (canvas.clientHeight * 0.866 * lateral) / perspective + 'px'
    marker.style.top =
      canvas.clientHeight * (0.5 - (0.866 * (depth * .173 - .68 * .985)) / perspective) + 'px'
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function drawMap(ctx: CanvasRenderingContext2D, state: Rush, tasks: Errands) {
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
  for (const [i, person] of staff.entries()) {
    ctx.fillStyle = tasks.done.has(i) ? '#91a1a4' : '#64adff'
    ctx.beginPath()
    ctx.arc(person.x, person.z, 1.12, 0, Math.PI * 2)
    ctx.fill()
  }
  if (tasks.checkpoint) {
    ctx.fillStyle = '#ff72de'
    ctx.fillRect(tasks.checkpoint.x - 1, tasks.checkpoint.z - 1, 2, 2)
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
