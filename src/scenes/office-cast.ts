import { loadLook, type Person } from './cast'
import type { Look } from './wardrobe'
import type { stage } from './stage'

const desks: [Look, number, number][] = [
  ['golu', -3, 3], ['denim', 4.4, 7], ['plum', -4.3, 10], ['navy', 3.5, 16],
  ['saffron', -3.4, 21], ['sand', 4.8, 28], ['rose', -4.1, 35],
]

// Load neighbours as the camera reaches their desks. Keep one rig per employee.
export function officeCast(view: ReturnType<typeof stage>) {
  const actors = new Map<Look, Person>()
  const pending = new Set<Look>()
  let disposed = false
  function draw(dt: number, x: number, z: number, hidden: boolean, turn: boolean) {
    for (const [look, px, pz] of desks) {
      const distance = Math.hypot(px - x, pz - z)
      const actor = actors.get(look)
      if (!actor) {
        if (!hidden && distance < 8 && !pending.has(look)) {
          pending.add(look)
          void loadLook(look).then(person => {
            if (disposed) return
            actors.set(look, person)
            view.actor(person)
            person.root.position.set(px, 0, -pz)
          }).catch(() => pending.delete(look))
        }
        continue
      }
      actor.root.visible = !hidden && distance < 10
      if (!actor.root.visible) continue
      actor.root.rotation.y = turn ? Math.atan2(-.6 - px, pz - 8) : Math.sign(-px) * 1.1
      actor.update(dt, distance < 2.3 ? 'Wave' : 'Idle')
    }
  }
  return { draw, dispose: () => { disposed = true } }
}
