import Phaser from 'phaser'
import type { Combat } from '../core/combat'

function office(graphics: Phaser.GameObjects.Graphics) {
  graphics.fillStyle(0x24282b).fillRect(0, 0, 360, 220)
  graphics.fillStyle(0x333b3f).fillRect(18, 20, 324, 96)
  for (let x = 24; x < 334; x += 27) {
    graphics.fillStyle(0x576061, 0.7).fillRect(x, 26, 19, 81)
    graphics.fillStyle(0x858769, 0.5).fillRect(x + 4, 68, 6, 14)
  }
  graphics.fillStyle(0x363333).fillRect(0, 152, 360, 68)
  graphics.lineStyle(1, 0x74706a, 0.4)
  for (let y = 159; y < 220; y += 17) graphics.lineBetween(0, y, 360, y)
  for (let x = -60; x <= 420; x += 60) graphics.lineBetween(180, 142, x, 220)
}

function figure(graphics: Phaser.GameObjects.Graphics, x: number, y: number, color: number, boss: boolean) {
  graphics.fillStyle(0x121311, 0.7).fillEllipse(x, 188, 82, 15)
  graphics.fillStyle(0x171918).fillRoundedRect(x - 21, y + 38, 17, 36, 4)
  graphics.fillRoundedRect(x + 4, y + 38, 17, 36, 4)
  graphics.fillStyle(color).fillRoundedRect(x - 29, y + 4, 58, 49, 7)
  graphics.fillStyle(0xf2dcc1).fillRoundedRect(x - 19, y - 31, 38, 40, 7)
  graphics.fillStyle(0x292624).fillRect(x - 19, y - 31, 38, 9)
  graphics.fillRect(x + (boss ? -11 : 4), y - 14, 7, 3)
  graphics.fillStyle(0xf4ebd0).fillTriangle(x - 8, y + 9, x + 8, y + 9, x, y + 25)
}

export function createArena(parent: HTMLElement, combat: Combat, onFrame: (delta: number) => void) {
  class FightScene extends Phaser.Scene {
    #stage!: Phaser.GameObjects.Graphics
    #fighters!: Phaser.GameObjects.Graphics
    #lastFrame = ''

    create() {
      this.#stage = this.add.graphics()
      office(this.#stage)
      this.#fighters = this.add.graphics()
      this.game.canvas.setAttribute('aria-hidden', 'true')
    }

    update(_time: number, delta: number) {
      onFrame(delta)
      const frame = [combat.phase, combat.warning, combat.feedback, combat.blocking].join()
      if (frame === this.#lastFrame) return
      this.#lastFrame = frame
      const art = this.#fighters.clear()
      const playerStrike = combat.feedback === 'tap' || combat.feedback === 'hold' || combat.feedback === 'special'
      const playerX = playerStrike ? 106 : 84
      const bossX = combat.feedback === 'hit' ? 250 : 274
      figure(art, playerX, 114, 0x71ded3, false)
      figure(art, bossX, 109, 0xe98a76, true)
      if (combat.blocking) {
        art.lineStyle(3, 0x71ded3).strokeRoundedRect(playerX + 22, 100, 24, 52, 7)
      }
      if (combat.warning) {
        const cue = [0xffd064, 0x8ce3fc, 0xff8174][combat.phase] ?? 0xffd064
        const x = bossX - 39
        art.lineStyle(3, cue).strokeCircle(bossX, 76, 29)
        art.fillStyle(cue)
        if (combat.phase === 0) art.fillRoundedRect(x, 117, 18, 26, 3)
        if (combat.phase === 1) art.fillRect(x - 6, 117, 25, 17)
        if (combat.phase === 2) art.fillRect(x, 67, 17, 24)
      }
      if (playerStrike) {
        art.lineStyle(4, 0x71ded3).lineBetween(playerX + 27, 130, playerX + 57, 117)
      }
    }
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 360,
    height: 220,
    scene: FightScene,
    audio: { noAudio: true },
    banner: false,
    render: { antialias: false },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  })
  return () => game.destroy(true)
}
