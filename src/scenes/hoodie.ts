import * as T from 'three'
import type { Person } from './cast'
import type { stage } from './stage'

// One garment travels from Arjun's arm to Neha's hand and finally over the chair.
export function hoodieLoan(view: ReturnType<typeof stage>, alreadyBorrowed: boolean) {
  const chair = new T.Group()
  const hoodie = new T.Group()
  view.scene.add(chair, hoodie)
  chair.position.set(2.25, 0, -3.28)
  chair.rotation.y = -.54
  const grey = 0x77787f
  function mesh(parent: T.Group, geometry: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    const obj = view.add(geometry, new T.MeshStandardMaterial({ color, roughness: .94 }))
    parent.add(obj)
    obj.position.set(x, y, z)
    return obj
  }
  const seat = 0x134449
  mesh(chair, new T.BoxGeometry(.56, .1, .52), seat, 0, .49, 0)
  mesh(chair, new T.BoxGeometry(.55, .67, .075), seat, 0, .85, -.225)
  for (const x of [-.21, .21]) for (const z of [-.19, .19]) {
    mesh(chair, new T.CylinderGeometry(.024, .02, .46, 8), 0x1a2025, x, .24, z)
  }
  const back = mesh(hoodie, new T.SphereGeometry(1, 18, 14), grey, 0, -.20, 0)
  back.scale.set(.238, .305, .093)
  const hood = mesh(hoodie, new T.SphereGeometry(1, 18, 14), 0x63656d, 0, .044, -.012)
  hood.scale.set(.156, .128, .128)
  mesh(hoodie, new T.BoxGeometry(.24, .127, .026), 0x6a6c72, 0, -.315, .085)
  for (const side of [-1, 1]) {
    const sleeve = mesh(hoodie, new T.CapsuleGeometry(.056, .34, 5, 10), grey, side * .21, -.184, .069)
    sleeve.rotation.z = -side * .23
    mesh(hoodie, new T.CylinderGeometry(.052, .048, .059, 10), 0x555962, side * .164, -.392, .071)
    mesh(hoodie, new T.CylinderGeometry(.005, .005, .155, 6), 0xffedcc, side * .047, -.085, .103)
  }
  const stain = mesh(hoodie, new T.SphereGeometry(.028, 10, 7), 0x754325, -.169, -.37, .118)
  const end = new T.Vector3()
  chair.updateMatrixWorld(true)
  chair.localToWorld(end.set(0, 1.16, -.13))
  let elapsed = alreadyBorrowed ? 5 : 0
  let started = alreadyBorrowed
  const reach = new T.Vector3()
  function update(dt: number, hero: Person, neha: Person | undefined, request: boolean) {
    if (request && neha) started = true
    if (started) elapsed = Math.min(5, elapsed + dt)
    const giving = started && elapsed < 4.6
    stain.visible = elapsed >= 2.6
    if (elapsed >= 4.6) {
      hoodie.position.copy(end)
      hoodie.rotation.set(0, chair.rotation.y, 0)
      hoodie.scale.setScalar(1)
      return false
    }
    const hand = hero.hand('Left')!
    if (neha) reach.copy(neha.hand('Left')!)
    const take = T.MathUtils.smoothstep(elapsed, .65, 2.1)
    const drape = T.MathUtils.smoothstep(elapsed, 3.1, 4.6)
    hoodie.position.lerpVectors(hand, reach, take)
    hoodie.position.y += .035 + .25 * Math.sin(take * Math.PI)
    hoodie.position.lerp(end, drape)
    hoodie.position.y += .25 * Math.sin(drape * Math.PI)
    hoodie.rotation.set(0, chair.rotation.y * drape, .29 * (1 - drape))
    hoodie.scale.setScalar(.77 + .23 * drape)
    return giving
  }
  return { update, chair, hoodie }
}
