import {it,expect} from 'vitest'
import { Audit, Director, NightShift } from '../../src/core/night-shift'
import { KhannaFight } from '../../src/core/khanna'
import { tasks, endings } from '../../src/content/night-shift'
import { timing } from '../../src/content/reactions'

it('guides Arjun through all five chapters, including reverse trips and optional chats',()=>{
  const game=new NightShift()
  expect(game.coworker).toBe('reception')
  expect(game.morning(0,true)).toBeUndefined()
  expect(game.deferred.has(0)).toBe(true)
  expect(game.morning(1,false)).toContain('Papa')
  for (const task of tasks) {
    expect(game.task).toBe(task)
    game.guided=true
    for(let i=0;i<1000 && !game.near;i++) game.walk(.025,0,0,false)
    expect(game.near,task.goal).toBe(true)
    game.complete()
  }
  expect(game.journal).toHaveLength(tasks.length+2)
  expect(game.journal.join(' ')).not.toContain('R. Sharma')
})

it('supports manual movement, route cancellation and rejoining from a side aisle',()=>{
  const game=new NightShift()
  game.guided=true
  game.walk(.1,-1,0,false)
  expect(game.guided).toBe(false)
  expect(game.x).toBeLessThan(0)
  game.x=5.4
  game.z=5
  game.guided=true
  for(let i=0;i<300 && !game.near;i++) game.walk(.03,0,0,false)
  expect(game.near).toBe(true)
})

it('requires both evidence and the right pause frame, enforces HR deadline',()=>{
  const game=new NightShift()
  game.index=tasks.findIndex(t=>t.challenge==='file')
  expect(game.puzzle(2,timing.guard)).toBeUndefined()
  expect(game.puzzle(2,0)).toContain('23')
  game.index=tasks.findIndex(t=>t.challenge==='cctv')
  expect(game.puzzle(3,0)).toBeUndefined()
  expect(game.puzzle(3,0,0)).toBeUndefined()
  expect(game.puzzle(0,0,1)).toBeUndefined()
  expect(game.puzzle(3,0,1)).toContain('Neha')
})

it('uses a short Rocky duel without Khanna rounds',()=>{
  const fight=new KhannaFight(0,true)
  for(let i=0;i<1000&&!fight.outcome;i++){
    if(i%60===0) fight.kick()
    fight.advance(10,1)
  }
  expect(fight.round).toBe(1)
  expect(fight.outcome).toBe('win')
})

it('gates explicit lines and spaces contextual reactions two or three actions apart',()=>{
  const d=new Director()
  d.mode(true,false)
  expect(d.caption('{word}')).toBe('[beep]')
  d.mode(true,true)
  expect(d.caption('{word}')).toBe('word')
  expect(d.react('office',0)).toBeUndefined()
  const first=d.react('office',1)
  expect(first).toBeTruthy()
  for(let i=0;i<4;i++) expect(d.react('office',6000)).toBeUndefined()
  const second=d.react('office',6001)
  expect(second).toBeTruthy()
  expect(first).not.toBe(second)
  expect(d.react('fight',13000)).toBeUndefined()
  expect(d.react('fight',13001) ?? d.react('fight',13002)).toBeTruthy()
})

it('locks the first decision and routes a late answer to Rocky',()=>{
  for(const verdict of ['neha','self','silence'] as const){
    const a=new Audit(100)
    expect(a.seconds(100)).toBe(10)
    expect(a.decide(101)).toBeUndefined()
    expect(a.decide(10099,verdict)).toBe(verdict)
    expect(a.decide(10100)).toBe(verdict)
    expect(endings[verdict]?.length).toBeGreaterThan(0)
  }
  expect(new Audit(100).decide(10100,'neha')).toBe('silence')
})
