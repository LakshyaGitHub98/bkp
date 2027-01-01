import Phaser from 'phaser'
import * as T from 'three'
import balance from '../content/balance.json'
import type { Combat } from '../core/combat'
import { stage } from './stage'
import { loadPerson } from './cast'
import { Mesh } from './renderer'

function boardroom() {
  const mesh = new Mesh()
  const box = mesh.box.bind(mesh)
  box(0, -.08, 2, 16, .16, 10, 0x45575b)
  box(0, 2.3, 6.8, 16, 6, .1, 0xf4b875)
  mesh.oval(-2.5, 2.7, 6.55, .69, .69, .08, 0xffe79a)
  for (let i = -8; i <= 8; i++) {
    const height = 1.2 + .63 * Math.sin(i * 7) + .31 * Math.cos(i * 17)
    box(i * .94, height / 2, 6.38, .93, height, .16, 0x59616a)
    for (let y = .2; y < height; y += .34) box(i * .94, y, 6.26, .67, .1, .02, 0xffc878)
  }
  for (let x = -6; x <= 6; x += 2) box(x, 2, 5.8, .09, 5, .14, 0x1c3740)
  for (let y = 2.8; y < 5; y += .21) box(0, y, 5.82, 16, .09, .12, 0x493938)
  box(0, .41, 4.2, 5.8, .82, 1.05, 0x653e31)
  box(0, .86, 4.2, 6.1, .1, 1.2, 0xd69257)
  box(0, 1.16, 4.2, 1.1, .57, .06, 0x19262a)
  box(0, 1.17, 4.16, 1, .47, .025, 0x366169)
  for (const side of [-1, 1]) {
    box(side * 2, 1, 4, .64, .2, .42, 0xffdf9d)
    box(side * 2, 1.12, 4, .67, .05, .45, 0xde6a31)
  }
  return mesh
}

export async function createArena(
  parent: HTMLElement,
  combat: Combat,
  charge: () => number,
  onFrame: (delta: number) => void,
) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const [hero, boss] = await Promise.all([loadPerson(0), loadPerson(1)])
  const surface = document.createElement('canvas')
  surface.setAttribute('aria-label', 'Boardroom showdown')
  const view = stage(surface, 37)
  view.actor(hero)
  view.actor(boss)
  view.room(boardroom())
  view.scene.background = new T.Color(0xffc280)
  const label = document.createElement('strong')
  label.className = 'damage'
  const timer = document.createElement('div')
  timer.className = 'tell'
  parent.append(surface, label, timer)
  function prop(parent: T.Group, color: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    const mesh = view.add(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  const folder = new T.Group()
  const chair = new T.Group()
  const mail = new T.Group()
  const appraisal = new T.Group()
  const threats = [chair, mail, appraisal]
  view.scene.add(folder, ...threats)
  prop(folder, 0xee9923, 0, 0, 0, .31, .41, .042)
  prop(folder, 0xfff7df, 0, .01, .024, .27, .33, .012)
  prop(chair, 0xa43821, 0, 0, 0, .57, .11, .53)
  prop(chair, 0xaf372c, 0, .32, -.23, .56, .61, .1)
  prop(chair, 0x242e38, 0, -.22, 0, .09, .4, .09)
  for (const side of [-1, 1]) {
    prop(chair, 0x223344, 0, -.4, 0, .65, .05, .06).rotation.y = side * .78
    prop(chair, 0x263438, .27 * side, .13, 0, .045, .29, .07)
    prop(chair, 0x263438, .27 * side, .28, 0, .065, .05, .36)
  }
  for (const i of [-1, 0, 1]) {
    prop(mail, 0xfff8e5, i * .3, i * .28, 0, .39, .23, .02)
    for (const side of [-1, 1]) {
      prop(mail, 0xe26142, i * .3 + side * .09, i * .28 + .04, .015, .22, .016, .01).rotation.z = side * .57
    }
  }
  prop(appraisal, 0x974216, 0, 0, 0, 1.14, .83, .09)
  prop(appraisal, 0xffe1ac, 0, 0, .05, 1.03, .72, .01)
  for (const i of [-1, 0, 1]) {
    prop(appraisal, i ? 0x185869 : 0x442634, i*.31, -.19, .07, .28, .28, .02)
    const head = view.add(new T.SphereGeometry(.12), new T.MeshBasicMaterial({color:0xbf7853}))
    head.position.set(i*.31, .09, .08)
    appraisal.add(head)
  }
  const aid = evidenceCast()
  function evidenceCast() {
    return [combat.evidence?.logs, combat.evidence?.recording].map((enabled, index) => {
      if (!enabled) return
      const id = index === 0 ? 2 : 3
      const friend = { person: undefined as typeof hero | undefined }
      void loadPerson(id).then(person => {
        if (disposed) return
        friend.person = person
        person.root.position.set(-.48, 0, -1.65)
        view.actor(person)
      }).catch(console.error)
      return friend
    })
  }
  const shield = view.add(new T.RingGeometry(.57, .61, 48),
    new T.MeshBasicMaterial({ color: 0x66ffe1, transparent: true, opacity: .8, side: T.DoubleSide }))
  const burst = view.add(new T.RingGeometry(.95, 1, 64),
    new T.MeshBasicMaterial({ color: 0xffcf4c, transparent: true, side: T.DoubleSide }))
  const sheets = Array.from({length: 14}, () => view.add(new T.PlaneGeometry(.13, .19),
    new T.MeshBasicMaterial({color: 0xfff9df, side: T.DoubleSide})))
  let lastPlayer = combat.playerHp
  let lastBoss = combat.bossHp
  let impact = -Infinity
  let incoming = false
  let blast = false
  let heavy = false
  let prior = 0
  let disposed = false
  function animate(time: number) {
    const delta = Math.min(.1, (time - prior) / 1000)
    prior = time
    const damage = lastPlayer - combat.playerHp + lastBoss - combat.bossHp
    if (damage > 0) {
      incoming = combat.playerHp < lastPlayer
      heavy = combat.feedback === 'hold'
      blast = combat.feedback === 'special'
      lastPlayer = combat.playerHp
      lastBoss = combat.bossHp
      impact = time
      label.textContent = '−' + damage
      label.style.left = incoming ? '22%' : '77%'
      label.style.color = incoming ? '#ff905f' : '#ffdf68'
    }
    const elapsedHit = time - impact
    const t = combat.outcome === 'win' && elapsedHit < balance.impactMs ?
      elapsedHit / balance.impactMs * .35 :
      Math.min(1, combat.outcome === 'win' ? .35 + (elapsedHit - balance.impactMs) / balance.feedbackMs : elapsedHit / balance.feedbackMs)
    const tell = combat.warning ? 1 - (combat.strikeAt - combat.elapsed) / combat.tellDuration : 0
    const sweep = incoming ? 0 : Math.sin(Math.min(1, t * 1.45) * Math.PI)
    const recoil = Math.sin(Math.max(0, Math.min(1, (t - (incoming ? 0 : .24)) * 2)) * Math.PI)
    const guard = Number(combat.blocking)
    const windup = charge()
    const hit = incoming ? 0 : recoil
    hero.root.position.set(-1.13 + sweep * (blast ? .12 : 1.29) - (incoming ? recoil * .2 : 0), 0, .15)
    boss.root.position.set(1.09 + hit * .21 - tell * .2, 0, -.15)
    hero.root.rotation.y = 1.15 + sweep * .34
    boss.root.rotation.y = -1.12 - (combat.phase === 0 ? tell * Math.PI * 2 : 0)
    hero.update(delta, 'Idle', false, true)
    boss.update(delta, combat.stunned ? 'Shrug' : 'Idle', tell > 0, true)
    aid.forEach((ally, index) => {
      const person = ally?.person
      if (!person) return
      person.root.visible = combat.phase === index + 1
      if (person.root.visible) person.update(delta, combat.assisting ? 'Cheer' : 'Idle')
    })
    if (combat.stunned) boss.bend('Spine', .62)
    if (combat.phase === 2 && combat.assisting) {
      const fall = Math.max(0, (combat.proofUntil - combat.elapsed) / balance.proof.recordingMs * 3 - 2)
      hero.root.position.y -= fall * .49
      hero.bend('Spine', .8 * fall)
    }
    hero.bend('Spine', .14 + .24 * sweep - (incoming ? .35 * recoil : 0), 0, -.22 * windup)
    hero.bend('RightArm', -.54 - sweep * 1.03 - guard * .42 - windup * 1.6)
    hero.bend('RightForeArm', -.61 - guard * .73 + .53 * sweep)
    hero.bend('LeftArm', -.26 - guard * .8)
    hero.bend('LeftForeArm', -.72 - guard * .47)
    hero.bend('RightUpLeg', -.23 - .44 * sweep)
    hero.bend('RightLeg', .38 + sweep * .36)
    boss.bend('Spine', -.4 * hit + .25 * tell)
    if (combat.outcome === 'win') {
      const fall = Math.min(1, Math.max(0, (elapsedHit - balance.impactMs) / balance.feedbackMs))
      boss.root.rotation.z = -fall * 1.46
      boss.root.position.set(.96 - fall * .94, fall*.2, -.15)
      hero.bend('Spine', -.1 * fall)
    }
    boss.bend('LeftArm', -.36 - tell * 1.5)
    boss.bend('LeftForeArm', -.6)
    boss.bend('RightArm', -.3 - tell)
    boss.bend('RightForeArm', -.79)
    const hand = hero.hand()
    if (hand) folder.position.copy(hand)
    folder.rotation.set(-.25, .44, -.37 - sweep * 1.5)
    shield.visible = !!guard
    shield.position.set(-.69, 1.1, .51)
    const flight = Math.max(0, (tell - .52) / .48)
    threats.forEach((object, phase) => {
      object.visible = tell > .08 && phase === combat.phase
      object.position.set(.9 - 1.95 * flight, 1.19 + .56 * Math.sin(Math.PI * flight), .43)
      object.rotation.z = flight * (phase === 0 ? 6 : .4)
      object.rotation.y = phase === 0 ? tell * 7 : 0
    })
    if (combat.shielded && !appraisal.visible) {
      appraisal.visible = true
      appraisal.position.set(.82, .94, .32)
    }
    burst.visible = blast && t < .8
    burst.position.set(-.65 + 2.85 * t, 1.06, .46)
    burst.scale.setScalar(.23 + t * 1.1)
    sheets.forEach((paper, i) => {
      if (combat.assisting && combat.phase === 1 && !reduced.matches) {
        const wave = (time / 880 + i / sheets.length) % 1
        paper.visible = true
        paper.position.set(-.55 + wave*1.7, 1.26 + Math.sin(wave*Math.PI)*.6 + Math.sin(i)*.28, wave*2 - 1.55)
        paper.rotation.set(i, wave*6, i*.45)
        return
      }
      paper.visible = t < 1 && !reduced.matches
      const angle = i * 2.4
      paper.position.set((incoming ? -1 : 1) + Math.cos(angle) * t * 1.1,
        1.23 + (1.9 + Math.sin(angle)) * t - 2.34 * t * t, .5 + .26 * Math.cos(i))
      paper.rotation.set(t * i, i * .78, i + t * 6)
    })
    label.style.opacity = String(combat.outcome==='win' && elapsedHit<balance.impactMs ? 0 : 1 - t)
    label.style.top = (29 - t * 22) + '%'
    timer.style.transform = 'scaleX(' + (tell ? 1 - tell : 0) + ')'
    const shake = reduced.matches ? 0 : Math.sin(t * 33) * recoil * .046
    view.camera.position.set(shake, 1.22 + shake, 3.86 - (reduced.matches ? 0 : .27 * sweep))
    view.camera.lookAt(0, .98, 0)
    view.draw()
  }

  let lastUpdate = performance.now()
  class Encounter extends Phaser.Scene {
    update(time: number) {
      if (disposed) return
      const now = performance.now()
      const dt = Math.max(0, now - lastUpdate)
      lastUpdate = now
      if (!document.hidden) onFrame(Math.min(250, dt))
      if (!disposed && time - prior >= 30) animate(time)
    }
  }
  animate(0)
  const game = new Phaser.Game({
    type: Phaser.HEADLESS, parent: null, width: 360, height: 240, scene: Encounter,
    audio: { noAudio: true }, banner: false, input: { keyboard: false, mouse: false, touch: false },
  })
  return () => {
    disposed = true
    game.destroy(true)
    view.destroy()
  }
}
