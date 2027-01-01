import { mouthLevel, speaking } from '../services/audio'
import { loadPerson } from './cast'
import { stage } from './stage'
import { building } from './office'
import { Color, Fog } from 'three'

export function portrait(canvas: HTMLCanvasElement, id: number, mood = 'dialogue') {
  let disposed = false
  let frame = 0
  let release: (() => void) | undefined
  void loadPerson(id).then(person => {
    if (disposed) return
    const view = stage(canvas, 30)
    release = view.destroy
    const still = mood !== 'dialogue' && mood !== 'chapter'
    view.room(building())
    view.scene.background = new Color(0xf0c896)
    view.scene.fog = new Fog(0x395057, 2, 21)
    view.actor(person)
    const start = performance.now()
    let last = start
    function animate(now: number) {
      frame = requestAnimationFrame(animate)
      if (now - last < 33 || document.hidden) return
      const elapsed = (now - start) / 1000
      const talking = mood === 'chapter' ? speaking() : !still && elapsed < 5
      let motion = still || !talking ? 'Idle' : id === 1 ? 'Argue' : 'Talk'
      if (mood === 'New Boss' && elapsed < 2.6) motion = 'Cheer'
      if (mood === 'Thrown Out' && elapsed < 1.8) motion = 'Shrug'
      person.update(Math.min(.1, (now - last) / 1000), motion, talking, id === 1, mood === "chapter" ? mouthLevel() : undefined)
      last = now
      const height = id === 2 || id === 5 ? 1.47 : 1.52
      view.camera.position.set(.21 + .08 * Math.sin(elapsed * .38), height + .04, still ? 1.66 : 1.36)
      view.camera.lookAt(0, height, 0)
      view.draw()
    }
    animate(start)
  }).catch(error => {
    console.error(error)
    canvas.hidden = true
  })
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    release?.()
  }
}
