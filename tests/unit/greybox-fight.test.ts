import { describe, expect, it } from 'vitest'
import balance from '../../src/content/balance.json'
import { GreyboxFight } from '../../src/core/greybox-fight'

const rules = balance.greybox

function close(fight: GreyboxFight) {
  fight.player.x = fight.boss.x - 1
  fight.player.z = fight.boss.z
}

function windup(fight: GreyboxFight) {
  close(fight)
  fight.advance(1)
  expect(fight.warning).toBe(true)
}

function punch(fight: GreyboxFight, heavy = false) {
  const action = rules.actions[heavy ? 'heavy' : 'light']
  fight.pressPunch()
  if (heavy) fight.advance(rules.chargeMs)
  fight.releasePunch()
  fight.advance(action.windupMs)
  const cue = fight.cue
  fight.advance(action.recoveryMs)
  return cue
}

function kick(fight: GreyboxFight) {
  fight.kick()
  fight.advance(rules.actions.kick.windupMs)
  const cue = fight.cue
  fight.advance(rules.actions.kick.recoveryMs)
  return cue
}

function startInRecovery(fight: GreyboxFight) {
  windup(fight)
  fight.pressGuard()
  fight.advance(rules.opponent.tellMs)
  fight.releaseGuard()
}

describe('V2 grey-box combat', () => {
  it('moves at normalized speed, stays inside the ring, and cannot hit from spawn', () => {
    const fight = new GreyboxFight()
    expect(punch(fight)).toBe('whiff')
    expect(fight.bossHp).toBe(balance.maxHp)
    const start = { ...fight.player }
    fight.advance(100, -1, 1)
    expect(Math.hypot(fight.player.x - start.x, fight.player.z - start.z)).toBeCloseTo(rules.moveSpeed / 10)
    fight.advance(3500, -1, 1)
    expect(fight.player.x).toBe(-rules.arena.width / 2)
    expect(fight.player.z).toBe(rules.arena.depth / 2)
  })

  it.each([
    ['flurry', ['light', 'light', 'light']],
    ['sweep', ['light', 'light', 'kick']],
    ['uppercut', ['kick', 'kick', 'heavy']],
  ] as const)('lands the %s and awards damage and Gussa', (combo, moves) => {
    const fight = new GreyboxFight()
    startInRecovery(fight)
    const cues = moves.map(move => move === 'kick' ? kick(fight) : punch(fight, move === 'heavy'))
    expect(cues[2]).toBe(combo)
    expect(fight.bossHp).toBe(balance.maxHp - rules.combos[combo].damage - moves.reduce((sum, move) => sum + rules.actions[move].damage, 0))
    expect(fight.gussa).toBe(moves.reduce((sum, move) => sum + rules.actions[move].gussa, 0))
  })

  it('expires a combo after the input window and a whiff', () => {
    const fight = new GreyboxFight()
    close(fight)
    punch(fight)
    punch(fight)
    fight.advance(rules.comboMs)
    expect(punch(fight)).toBe('light')
    fight.player.x = -rules.arena.width / 2
    expect(punch(fight)).toBe('whiff')
    close(fight)
    expect(punch(fight)).toBe('light')
  })

  it('taps guard late for a parry and unlocks a counter', () => {
    const fight = new GreyboxFight()
    windup(fight)
    fight.advance(rules.opponent.tellMs - 90)
    fight.pressGuard()
    fight.releaseGuard()
    fight.advance(90)
    expect(fight.cue).toBe('parry')
    expect(fight.playerHp).toBe(balance.maxHp)
    expect(fight.gussa).toBe(rules.parryGussa)
    expect(punch(fight)).toBe('counter')
  })

  it('parries a hit during a late guard tap before the finger lifts', () => {
    const fight = new GreyboxFight()
    windup(fight)
    fight.advance(rules.opponent.tellMs - 60)
    fight.pressGuard()
    fight.advance(60)
    fight.releaseGuard()
    expect(fight.cue).toBe('parry')
    expect(fight.parrying).toBe(false)
    expect(punch(fight)).toBe('counter')
  })

  it('a held guard chips health and an early tap expires', () => {
    const fight = new GreyboxFight()
    startInRecovery(fight)
    expect(fight.cue).toBe('block')
    expect(fight.playerHp).toBe(balance.maxHp - Math.ceil(rules.opponent.damage * balance.blockDamageMultiplier))
    fight.advance(rules.opponent.recoverMs)
    fight.pressGuard()
    fight.releaseGuard()
    fight.advance(rules.opponent.tellMs)
    expect(fight.cue).toBe('hit')
  })

  it('spends and regenerates stamina, evades during a roll, and rejects an unaffordable heavy', () => {
    const fight = new GreyboxFight()
    windup(fight)
    fight.advance(rules.opponent.tellMs - 50)
    fight.dodge(-1, 0)
    expect(fight.stamina).toBe(rules.stamina.max - rules.dodge.cost)
    fight.advance(50)
    expect(fight.cue).toBe('evade')
    expect(fight.playerHp).toBe(balance.maxHp)
    fight.advance(rules.stamina.regenDelayMs + 1100)
    expect(fight.stamina).toBe(rules.stamina.max)
    close(fight)
    fight.pressPunch()
    fight.advance(rules.chargeMs)
    fight.stamina = rules.actions.heavy.cost - 1
    fight.releasePunch()
    expect(fight.cue).toBe('tired')
    expect(fight.bossHp).toBe(balance.maxHp)
  })

  it('ends the practice round on victory and defeat and ignores later inputs', () => {
    const winning = new GreyboxFight()
    close(winning)
    winning.bossHp = 1
    kick(winning)
    expect(winning.outcome).toBe('win')
    const losing = new GreyboxFight()
    windup(losing)
    losing.playerHp = 1
    losing.advance(rules.opponent.tellMs)
    expect(losing.outcome).toBe('lose')
    const before = { ...losing.player }
    losing.dodge(1, 1)
    losing.advance(500, 1, 1)
    expect(losing.player).toEqual(before)
  })
})
