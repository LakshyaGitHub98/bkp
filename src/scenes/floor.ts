import { Color, Fog } from 'three'
import { stage } from './stage'
import { loadPerson } from './cast'
import { actors, building } from './office'
import { staff } from '../core/errands'
import { cabin, Rush } from '../core/rush'

export async function floor(canvas: HTMLCanvasElement) {
  const cast = await Promise.all([0, 1, ...staff.map(worker => worker.id)].map(loadPerson))
  const scene = stage(canvas, 60)
  scene.scene.background = new Color(0xd6dce1)
  scene.scene.fog = new Fog(0xd6dce1, 12, 63)
  scene.room(building())
  const moving = scene.room(actors(new Rush()))
  for (const person of cast) scene.actor(person)
  const hero = cast[0]!
  const boss = cast[1]!
  boss.root.position.set(cabin.x, 0, -47.3)
  for (const worker of staff) {
    const person = cast[worker.id]!
    person.root.position.set(worker.x, 0, -worker.z)
    person.root.rotation.y = Math.PI - worker.yaw
  }
  let prior = 0
  function draw(state: Rush, walking: boolean, target?: {x: number; z: number}) {
    const dt = state.time - prior
    prior = state.time
    hero.root.position.set(state.x, 0, -state.z)
    hero.root.rotation.y = Math.PI - state.facing
    hero.update(dt, walking ? state.pace > 1 ? 'Run' : 'Walk' : 'Idle')
    boss.update(dt, 'Idle')
    for (const worker of staff) {
      const person = cast[worker.id]!
      const distance = Math.hypot(state.x - worker.x, state.z - worker.z)
      if (distance < 4) person.root.rotation.y = Math.atan2(state.x - worker.x, worker.z - state.z)
      person.update(dt, distance < 3 ? 'Wave' : 'Idle')
    }
    moving(actors(state, target))
    const dx = Math.sin(state.yaw)
    const dz = Math.cos(state.yaw)
    scene.camera.position.set(state.x - 3.25 * dx, 2.18, -state.z + 3.25 * dz)
    scene.camera.lookAt(state.x + dx * 3, 1.08, -state.z - dz * 3)
    scene.camera.near = 2.28
    scene.draw()
  }
  return { draw, destroy: scene.destroy }
}
