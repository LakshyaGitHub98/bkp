import { expect, it } from 'vitest'
import { KhannaFight, props } from '../../src/core/khanna'
import balance from '../../src/content/balance.json'

const rules = balance.khanna

function step(fight: KhannaFight, ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += 10) fight.advance(Math.min(10,ms-elapsed))
}

function close(fight: KhannaFight) {
  fight.player.x = fight.boss.x - 1
  fight.player.z = fight.boss.z
}

it('telegraphs chair and laptop, and freezes both fighters on impact',()=>{
  const fight = new KhannaFight()
  close(fight)
  fight.advance(1)
  expect(fight.threat).toBe('chair')
  expect(fight.warning).toBe(true)
  fight.advance(rules.threats.chair.tellMs)
  expect(fight.playerHp).toBe(balance.maxHp-rules.threats.chair.damage)
  const hit = fight.time
  fight.advance(60,1,0)
  expect(fight.time).toBe(hit)
  step(fight,rules.threats.chair.recoverMs)
  expect(fight.threat).toBe('laptop')
  expect(fight.warning).toBe(true)
})

it('grabs at close range, cancels the warning, throws on the second press and escapes after timeout',()=>{
  const fight = new KhannaFight()
  close(fight)
  fight.advance(1)
  fight.interact()
  expect(fight.grabbed).toBe(true)
  expect(fight.warning).toBe(false)
  fight.interact()
  expect(fight.impact?.kind).toBe('throw')
  expect(fight.bossHp).toBe(balance.maxHp-rules.throwDamage)
  expect(fight.distance).toBeGreaterThan(1)
  step(fight,1200)
  close(fight)
  fight.interact()
  step(fight,rules.grabMs)
  expect(fight.grabbed).toBe(false)
})

it.each(props)('picks up and uses the %s once with its own range and stun',key=>{
  const fight = new KhannaFight()
  const prop = rules.props[key]
  fight.player.x = prop.x
  fight.player.z = prop.z
  fight.interact()
  expect(fight.held).toBe(key)
  fight.boss.x = fight.player.x+1
  fight.boss.z = fight.player.z
  fight.interact()
  expect(fight.held).toBeUndefined()
  expect(fight.nearby).toBeUndefined()
  expect(fight.bossHp).toBe(balance.maxHp-prop.damage)
  expect(fight.fog).toBe(key==='mist')
  step(fight,prop.stunMs)
  expect(fight.stunned).toBe(true)
  step(fight,rules.freezeMs)
  expect(fight.stunned).toBe(false)
})

it('applies Notice Period and restores normal speed after the slow expires',()=>{
  const fight = new KhannaFight()
  fight.special()
  expect(fight.slowed).toBe(false)
  fight.gussa = rules.specialCost
  fight.special()
  expect(fight.slowed).toBe(true)
  expect(fight.gussa).toBe(0)
  while (fight.time < rules.noticeMs-10) fight.advance(10)
  expect(fight.slowed).toBe(true)
  fight.advance(10)
  expect(fight.slowed).toBe(false)
})

it('reaches round three through Reply All and requires Full & Final to win',()=>{
  const fight = new KhannaFight()
  close(fight)
  fight.bossHp = balance.phases[0]!.minHp
  fight.kick()
  step(fight,180)
  expect(fight.round).toBe(2)
  expect(fight.interns).toBe(true)
  expect(fight.specialName).toBe('reply')
  step(fight,3000)
  fight.special()
  expect(fight.interns).toBe(false)
  expect(fight.impact?.kind).toBe('reply')
  step(fight,900)
  fight.bossHp = balance.phases[1]!.minHp
  fight.kick()
  step(fight,250)
  expect(fight.round).toBe(3)
  expect(fight.threat).toBe('wave')
  expect(fight.transitionMs).toBeGreaterThan(0)
  step(fight,5500)
  fight.bossHp = 3
  fight.kick()
  step(fight,600)
  expect(fight.bossHp).toBe(1)
  expect(fight.outcome).toBeUndefined()
  fight.special()
  step(fight,rules.finishMs/2)
  expect(fight.finishing).toBe(true)
  expect(fight.outcome).toBeUndefined()
  step(fight,rules.finishMs)
  expect(fight.outcome).toBe('win')
})

it('makes a slow beginner strategy viable by attempt three without changing the win condition',()=>{
  const runs = [0,1,2].map(losses=>{
    const fight = new KhannaFight(losses)
    for (let tick=0; tick<6000 && !fight.outcome; tick++) {
      if (tick%145===0) {
        if (fight.finishReady || fight.interns) fight.special()
        else fight.kick()
      }
      fight.advance(10, fight.distance>1.15 ? 1 : 0)
    }
    return fight
  })
  expect(runs[0]!.assist.damage).toBeGreaterThan(runs[2]!.assist.damage)
  expect(runs[2]!.outcome).toBe('win')
  expect(runs[2]!.round).toBe(3)
})
