import Phaser from 'phaser'
import balance from '../content/balance.json'
import type { Combat } from '../core/combat'
import { Model, fighter, office } from './models'

function projectile(g: Phaser.GameObjects.Graphics, phase: number, progress: number) {
  const x = 250 - 166 * progress
  const y = 96 + Math.sin(progress * Math.PI) * 48
  const prop = new Model(g, [x, y, 40], progress * Math.PI * 2)
  if (phase === 0) {
    prop.box(0, 0, 0, 30, 6, 30, 0x992f31)
    prop.box(0, 15, -13, 30, 30, 6, 0xc64b38)
    prop.box(0, -11, 0, 5, 21, 5, 0x172435)
    prop.box(0, -22, 0, 31, 4, 6, 0x172435)
  } else if (phase === 1) {
    for (const offset of [-1, 0, 1]) {
      prop.box(offset * 16, offset * 19, 0, 27, 16, 3, 0xfff4e5, 0.23)
      prop.box(offset * 16, offset * 19, 2, 17, 3, 1, 0xdd653d, 0.23)
    }
  } else {
    prop.box(0, 0, 0, 35, 46, 10, 0xef4a25, progress * 5)
    prop.box(0, 0, 6, 22, 31, 2, 0xffecbc, progress * 5)
  }
}

export function createArena(
  parent: HTMLElement,
  combat: Combat,
  charge: () => number,
  onFrame: (delta: number) => void,
) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  class FightScene extends Phaser.Scene {
    #art!: Phaser.GameObjects.Graphics
    #label!: Phaser.GameObjects.Text
    #player = combat.playerHp
    #boss = combat.bossHp
    #nextFrame = 0
    #impact = -Infinity
    #incoming = false
    #heavy = false
    #blast = false

    create() {
      const room = this.add.graphics().setScale(2)
      office(room)
      room.generateTexture('office', 720, 480)
      room.destroy()
      this.add.image(0, 0, 'office').setOrigin(0)
      this.#art = this.add.graphics().setScale(2)
      this.#label = this.add
        .text(0, 0, '', {
          fontFamily: 'Arial',
          fontStyle: 'bold',
          fontSize: '46px',
          stroke: '#101719',
          strokeThickness: 9,
        })
        .setOrigin(0.5)
        .setVisible(false)
      this.game.canvas.setAttribute('aria-hidden', 'true')
    }

    update(time: number, delta: number) {
      onFrame(delta)
      if (time < this.#nextFrame) return
      this.#nextFrame = time + 30
      const art = this.#art.clear()
      const damage = this.#player - combat.playerHp + this.#boss - combat.bossHp
      if (damage > 0) {
        this.#incoming = this.#player > combat.playerHp
        this.#heavy = combat.feedback === 'hold'
        this.#blast = combat.feedback === 'special'
        this.#impact = time
        this.#label.setText('−' + damage).setColor(this.#incoming ? '#ff987a' : '#ffda6c')
        this.#player = combat.playerHp
        this.#boss = combat.bossHp
      }
      const t = Math.min(1, (time - this.#impact) / balance.feedbackMs)
      const attack = this.#incoming ? 0 : Math.sin(Math.min(1, t * 1.24) * Math.PI)
      const hit = Math.sin(Math.min(1, Math.max(0, t - (this.#incoming ? 0 : 0.27)) * 2) * Math.PI)
      const warning = combat.warning ? 1 - (combat.strikeAt - combat.elapsed) / combat.tellDuration : 0
      const guard = Number(combat.blocking)
      const bob = reduced.matches ? 0 : Math.sin(time / 210) * 2.5
      const playerX =
        75 + attack * (reduced.matches || this.#blast ? 12 : 111) - Number(this.#incoming) * hit * 12
      const bossX = 285 - warning * 20 + Number(!this.#incoming) * hit * 12
      for (const x of [playerX, bossX]) art.fillStyle(0x0d1725, 0.48).fillEllipse(x, 208, 94, 17)
      fighter(
        art,
        true,
        bossX,
        -bob,
        Math.max(0, warning * 3 - 2),
        0,
        this.#incoming ? 0 : hit,
        Math.sin(warning * Math.PI),
      )
      fighter(
        art,
        false,
        playerX,
        bob + (this.#heavy ? 22 * attack : 0),
        attack,
        guard,
        this.#incoming ? hit : 0,
        charge(),
      )
      if (guard) art.lineStyle(4, 0x61fff1).beginPath().arc(playerX, 116, 60, -1, 1).strokePath()
      if (warning > 0.58) projectile(art, combat.phase, (warning - 0.58) / 0.42)
      if (warning > 0) {
        art.fillStyle(0x260f0b).fillRect(0, 231, 360, 9)
        art.fillStyle(0xff6335).fillRect(0, 231, 360 * (1 - warning), 9)
      }
      if (this.#blast && t < 0.6) {
        art.lineStyle(7, 0x84fff5).strokeCircle(120 + 240 * t, 114, 16 + 65 * t)
      }
      const target = this.#incoming ? playerX : bossX
      if (hit > 0.05 && !reduced.matches) {
        for (let i = 0; i < 10; i++) {
          const angle = (i * Math.PI) / 5
          const dx = Math.cos(angle)
          const dy = Math.sin(angle)
          art
            .lineStyle(3, 0xffe993, hit)
            .lineBetween(target + dx * 29, 107 + dy * 29, target + dx * 49, 107 + dy * 49)
        }
      }
      this.#label.setVisible(t < 1 && (this.#incoming || t > 0.23)).setPosition(target * 2, 107 - 45 * t)
    }
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 720,
    height: 480,
    scene: FightScene,
    audio: { noAudio: true },
    banner: false,
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  })
  return () => game.destroy(true)
}
