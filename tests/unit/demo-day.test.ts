import { it, expect } from 'vitest'
import { Combat } from '../../src/core/combat'
import balance from '../../src/content/balance.json'
it('uses the Friday letter, logs and recording in separate rounds', () => {
  const fight = new Combat(25, 0, {letter:true, logs:true, recording:true})
  expect(fight.stunned).toBe(true)
  expect(fight.strikeAt).toBe(balance.phases[0]!.intervalMs + 3000)
  fight.advance(3000)
  expect(fight.stunned).toBe(false)
  fight.bossHp = 67
  fight.attack(0)
  expect(fight.bossHp).toBe(67 - balance.tap.damage - balance.proof.paperDamage)
  fight.advance(balance.tap.recoveryMs)
  fight.bossHp = 34
  fight.attack(0)
  expect(fight.shielded).toBe(false)
  expect(fight.assisting).toBe(true)
  expect(fight.canAttack).toBe(false)
  fight.advance(balance.proof.recordingMs)
  expect(fight.canAttack).toBe(true)
})
it('keeps the last round winnable without the recording', () => {
  const fight = new Combat(0, 0, {letter:false, logs:false, recording:false})
  fight.bossHp = 12
  fight.attack(0)
  expect(fight.bossHp).toBe(8)
  fight.advance(balance.tap.recoveryMs)
  fight.attack(balance.holdMs)
  expect(fight.outcome).toBe('win')
})
