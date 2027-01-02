import * as T from 'three'
import type { stage } from './stage'
import { loadLook, type Person } from './cast'

export type Finale = 'office' | 'reveal' | 'run'

// The suit belongs only to the victory reveal. No swap is made to the pantry rig.
export function epilogue(view: ReturnType<typeof stage>) {
  const path = new T.Group()
  path.visible = false
  view.scene.add(path)
  let runner: Person | undefined, founder: Person | undefined
  let started = false, disposed = false, time = 0
  function prepare() {
    if (started) return
    started = true
    for (const look of ['run', 'reveal'] as const) {
      void loadLook(look).then(actor => {
        if (disposed) return
        view.actor(actor)
        actor.root.visible = false
        if (look === 'run') runner = actor
        else founder = actor
      }).catch(() => { /* Keep the office available on a failed asset request. */ })
    }
    function add(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
      const obj = view.add(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
      obj.position.set(x, y + 50, z)
      path.add(obj)
    }
    add(0, -.09, 0, 52, .16, 80, 0x778850)
    add(0, 0, 0, 4, .04, 80, 0x9b5030)
    for (const side of [-1, 1]) {
      add(side * 1.83, .026, 0, .07, .01, 80, 0xffe3a9)
      for (let j = -3; j < 9; j++) {
        const z = j * 3.5
        add(side * 3.2, 1.5, z, .26, 3, .28, 0x563d2c)
        add(side * 3.2, 3.6, z, 2.8, 3.4, 3.1, j % 2 ? 0x587843 : 0x344f35)
        add(side * 1.1, .031, z, .055, .01, 1, 0xffdeb3)
      }
    }
  }
  function draw(mode: Finale, dt: number) {
    if (mode !== 'office') prepare()
    if (founder) founder.root.visible = mode === 'reveal'
    if (runner) runner.root.visible = mode === 'run'
    path.visible = mode === 'run' && !!runner
    if (mode === 'office') { time = 0; return false }
    view.camera.near = .08
    if (mode === 'reveal' && founder) {
      founder.root.position.set(0, 0, -6.6)
      founder.root.rotation.y = 0
      founder.update(dt, 'Talk', true)
      view.camera.position.set(.28, 1.47, -3.67)
      view.camera.lookAt(0, 1, -6.6)
      return true
    }
    if (mode === 'run' && runner) {
      time += dt
      path.position.z = -(time * 3.2) % 7
      runner.root.position.set(0, 50.025, 0)
      runner.update(dt, 'Run')
      view.camera.position.set(.65, 51.21, 3.65)
      view.camera.lookAt(0, 50.97, 0)
      return true
    }
    return false
  }
  return { draw, dispose: () => { disposed = true } }
}
