import Phaser from 'phaser'
import balance from '../content/balance.json'
import type { Combat } from '../core/combat'

export function createArena(parent: HTMLElement, combat: Combat, onFrame: (delta: number) => void) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  class FightScene extends Phaser.Scene {
    #effects!: Phaser.GameObjects.Graphics
    #label!: Phaser.GameObjects.Text
    #lastPlayerHp = combat.playerHp
    #lastBossHp = combat.bossHp
    #target = 0

    create() {
      this.#effects = this.add.graphics()
      this.#label = this.add.text(0, 0, '', {
        fontFamily: 'Arial', fontStyle: 'bold', fontSize: '26px', stroke: '#101719', strokeThickness: 6,
      }).setOrigin(.5).setVisible(false)
      this.game.canvas.setAttribute('aria-hidden', 'true')
    }

    update(_time: number, delta: number) {
      onFrame(delta)
      const art = this.#effects.clear()
      if (combat.blocking) {
        art.lineStyle(6, 0x173639).beginPath().arc(69, 120, 61, -1, 1).strokePath()
        art.lineStyle(3, 0x60ffe5).beginPath().arc(69, 120, 61, -1, 1).strokePath()
      }
      if (combat.warning) {
        const remaining = combat.strikeAt - combat.elapsed
        const fraction = Math.min(1, remaining / balance.phases[combat.phase]!.tellMs)
        art.fillStyle(0x260f0b).fillRect(0, 230, 360, 10)
        art.fillStyle(0xff6335).fillRect(0, 230, 360 * fraction, 10)
      }

      const damage = this.#lastPlayerHp - combat.playerHp + this.#lastBossHp - combat.bossHp
      if (damage > 0) {
        const incoming = this.#lastPlayerHp > combat.playerHp
        this.#target = incoming ? 70 : 290
        this.#label.setText('−' + damage).setColor(incoming ? '#ff9476' : '#ffda6c')
        this.#lastPlayerHp = combat.playerHp
        this.#lastBossHp = combat.bossHp
      }
      this.#label.setVisible(Boolean(combat.feedback))
      if (!combat.feedback) return
      const progress = 1 - (combat.feedbackUntil - combat.elapsed) / balance.feedbackMs
      const motion = reducedMotion.matches ? 0 : progress
      this.#label.setPosition(this.#target, 110 - motion * 45)
      if (motion > 0 && motion < .45) {
        const direction = this.#target > 180 ? 1 : -1
        const x = this.#target - direction * 170 * (1 - motion / .45)
        art.lineStyle(combat.feedback === 'special' ? 8 : 3, 0xffd45a)
        for (const offset of [-14, 0, 14]) {
          art.lineBetween(x - direction * 42, 120 + offset, x, 109 + offset)
        }
      }
    }
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 360,
    height: 240,
    transparent: true,
    scene: FightScene,
    audio: { noAudio: true },
    banner: false,
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  })
  return () => game.destroy(true)
}
