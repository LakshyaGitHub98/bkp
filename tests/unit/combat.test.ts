import { describe, expect, it } from 'vitest'
import balance from '../../src/content/balance.json'
import { Combat } from '../../src/core/combat'

describe('combat', () => {
  const first = balance.phases[0]!

  it('distinguishes tap and hold and enforces recovery', () => {
    const fight = new Combat(10, 0)
    expect(fight.attack(balance.holdMs - 1)).toBe(true)
    expect(fight.bossHp).toBe(balance.maxHp - balance.tap.damage)
    expect(fight.attack(balance.holdMs)).toBe(false)
    fight.advance(balance.tap.recoveryMs)
    expect(fight.attack(balance.holdMs)).toBe(true)
    expect(fight.bossHp).toBe(balance.maxHp - balance.tap.damage - balance.hold.damage)
  })

  it('blocks incoming damage and charges the meter', () => {
    const fight = new Combat(50, 0)
    fight.advance(first.intervalMs - first.tellMs)
    expect(fight.warning).toBe(true)
    fight.blocking = true
    expect(fight.attack(0)).toBe(false)
    fight.advance(first.tellMs)
    expect(fight.playerHp).toBe(balance.maxHp - Math.ceil(first.damage * balance.blockDamageMultiplier))
    expect(fight.meter).toBe(50 + balance.meterOnBlock)
  })

  it('requires a full meter for Blast and consumes it', () => {
    const fight = new Combat(50, 0)
    expect(fight.special()).toBe(false)
    fight.blocking = true
    fight.advance(first.intervalMs * 5)
    fight.blocking = false
    expect(fight.meter).toBe(balance.maxMeter)
    expect(fight.special()).toBe(true)
    expect(fight.bossHp).toBe(balance.maxHp - balance.special.damage)
    expect(fight.meter).toBe(0)
  })

  it('gives extra time to block after two losses', () => {
    const normal = new Combat(0, 1)
    const assisted = new Combat(0, 2)
    normal.advance(first.intervalMs)
    assisted.advance(first.intervalMs)
    expect(normal.playerHp).toBeLessThan(balance.maxHp)
    expect(assisted.playerHp).toBe(balance.maxHp)
    expect(assisted.warning).toBe(true)
  })

  it('stops updating health after defeat', () => {
    const fight = new Combat(0, 0)
    fight.advance(first.intervalMs * 10)
    expect(fight.outcome).toBe('lose')
    expect(fight.playerHp).toBe(0)
    expect(fight.attack(0)).toBe(false)
    expect(fight.bossHp).toBe(balance.maxHp)
  })

  it('advances phases based on health and ends on victory', () => {
    const fight = new Combat(50, 0)
    const seen = new Set<number>()
    while (!fight.outcome && fight.elapsed < 120_000) {
      seen.add(fight.phase)
      if (!fight.special()) fight.attack(balance.holdMs)
      fight.blocking = true
      fight.advance(fight.readyAt - fight.elapsed)
      fight.blocking = false
    }
    expect([...seen]).toEqual([0, 1, 2])
    expect(fight.outcome).toBe('win')
    expect(fight.bossHp).toBe(0)
  })
})

it('rewards a last-moment guard and prevents auto-repeat perfect blocks', () => {
  const fight = new Combat(0, 0)
  fight.advance(fight.strikeAt - balance.perfectBlockMs)
  fight.blocking = true
  fight.advance(balance.perfectBlockMs)
  expect(fight.playerHp).toBe(balance.maxHp)
  expect(fight.meter).toBe(balance.perfectBlockMeter)
  fight.blocking = true
  fight.advance(fight.strikeAt - fight.elapsed)
  expect(fight.playerHp).toBeLessThan(balance.maxHp)
})
