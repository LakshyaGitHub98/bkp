import { BoxGeometry, CapsuleGeometry, Color, Group, MeshStandardMaterial, RingGeometry } from 'three'
import type { GreyboxFight } from '../core/greybox-fight'
import balance from '../content/balance.json'
import { stage } from './stage'

export function greyboxArena(canvas: HTMLCanvasElement) {
  const view = stage(canvas, 42)
  const { width, depth } = balance.greybox.arena
  view.scene.background = new Color(0x18232d)
  function box(w: number, h: number, d: number, color: number) {
    return view.add(new BoxGeometry(w, h, d), new MeshStandardMaterial({ color, roughness: .85 }))
  }

  box(width, .18, depth, 0x3d505d).position.y = -.095
  for (const side of [-1, 1]) {
    box(width, .02, .08, 0xc9ad66).position.set(0, .006, side * depth / 2)
    box(.08, .02, depth, 0xc9ad66).position.set(side * width / 2, .006, 0)
  }
  for (let x = Math.ceil(-width / 2); x < width / 2; x++) {
    box(.012, .012, depth, 0x566b77).position.set(x, 0, 0)
  }
  for (let z = Math.ceil(-depth / 2); z < depth / 2; z++) {
    box(width, .012, .012, 0x566b77).position.set(0, 0, z)
  }

  function fighter(color: number) {
    const group = new Group()
    const body = view.add(new CapsuleGeometry(.26, .54, 4, 8), new MeshStandardMaterial({ color }))
    const head = box(.35, .38, .32, 0xdfac85)
    const glove = box(.2, .2, .24, color)
    const guard = box(.2, .2, .24, color)
    const foot = box(.22, .22, .4, 0x24323c)
    const otherFoot = box(.22, .22, .4, 0x24323c)
    body.position.y = .82
    head.position.y = 1.53
    guard.position.set(-.34, 1.02, .2)
    otherFoot.position.set(-.16, .12, -.06)
    group.add(body, head, glove, guard, foot, otherFoot)
    view.scene.add(group)
    return { group, glove, guard, foot }
  }

  const player = fighter(0x57c9cd)
  const boss = fighter(0xe06b46)
  const range = balance.greybox.opponent.range
  const tell = view.add(new RingGeometry(range - .06, range, 40), new MeshStandardMaterial({
    color: 0xffa459, emissive: 0xa94214, transparent: true, opacity: .8, depthWrite: false,
  }))
  tell.rotation.x = -Math.PI / 2
  view.camera.position.set(0, 10.5, 8.5)
  view.camera.lookAt(0, 0, 0)

  function draw(fight: GreyboxFight) {
    for (const [actor, position, opponent] of [
      [player, fight.player, fight.boss], [boss, fight.boss, fight.player],
    ] as const) {
      actor.group.position.set(position.x, 0, position.z)
      actor.group.rotation.y = Math.atan2(opponent.x - position.x, opponent.z - position.z)
    }
    const punching = fight.attackMove === 'light' || fight.attackMove === 'heavy'
    const guarding = fight.blocking || fight.parrying
    player.glove.position.set(.34, guarding ? 1.25 : 1.02, punching ? .56 : .24)
    player.guard.position.y = guarding ? 1.25 : 1.02
    player.foot.position.set(.16, fight.attackMove === 'kick' ? .54 : .12, fight.attackMove === 'kick' ? .78 : .06)
    player.group.rotation.z = fight.dodging ? .65 : 0
    player.group.position.y = fight.dodging ? -.15 : 0
    boss.glove.position.set(.34, 1 + fight.tellProgress * .36, fight.warning ? .34 : .23)
    tell.position.set(fight.boss.x, .012, fight.boss.z)
    tell.visible = fight.warning
    view.draw()
  }
  return { draw, destroy: view.destroy }
}
