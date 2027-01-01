import { it,expect } from 'vitest'
import { Campaign } from '../../src/core/campaign'
import { Rush } from '../../src/core/rush'
import { chapters } from '../../src/content/chapters'

it('follows both password paths and all evidence combinations without skipping the final choice',()=>{
  const seen = new Set<string>()
  for(let mask=0; mask<256;mask++){
    const state=new Campaign()
    const fields=['clap','answer','password','mail','photo','glass','maa','faith']
    const choices = Object.fromEntries(fields.map((id,i)=>[id,mask>>i&1]))
    while(state.scene.id!=='choice'){
      seen.add(state.scene.id)
      state.next(choices[state.scene.id])
    }
    expect(state.evidence.letter).toBe(!choices.photo)
    expect(state.evidence.logs).toBe(!choices.faith)
    expect(state.flags.has('password1')).toBe(!!choices.password)
    expect(state.evidence.recording).toBe(state.courage>=20)
    state.next(0)
    expect(state.result).toBe('walk')
    state.replay()
    state.next(1)
    expect(state.scene.task).toBe('confront')
    state.next()
    state.next()
    expect(state.next()).toBe('fight')
    state.finish('win')
    expect(state.king).toBe(Object.values(state.evidence).every(Boolean))
    state.finish('lose')
    while(!state.final) state.next()
    expect(state.scene.id).toBe('lose')
  }
  expect(seen.has('shared') && seen.has('stolen')).toBe(true)
  const ids=chapters.flat().map(scene=>scene.id)
  expect(ids.length).toBe(new Set(ids).size)
})
it('tracks interview destinations without collecting unrelated files',()=>{
  const rush=new Rush(false)
  rush.destination={x:0,z:0}
  rush.step(.01,0,0,false)
  expect(rush.collected).toBe(0)
  const game=new Campaign()
  expect([0,0,1,2,3].map(i=>game.interview(i))).toEqual([false,false,false,false,true])
  expect(game.speak(1)).toBe(false)
  expect(()=>game.speak(1)).toThrow()
  expect(game.speak(0)).toBe(false)
  expect(game.speak(3)).toBe(true)
})
it('checks the tray, the lift and lost meeting time independently',()=>{
  const state=new Campaign()
  expect([0,1,2,0].map(i=>state.match(i))).toEqual([false,true,true,true])
  expect(state.completed).toBe(true)
  const advanceTo = (task:string) => {
    while(state.scene.task!==task) state.next()
  }
  advanceTo('lift')
  expect(state.move(0,0)).toBe(true)
  advanceTo('dodge')
  expect(state.move(-1,0)).toBe(false)
  expect(state.lostMinutes).toBe(15)
  expect(state.move(1,0)).toBe(false)
  expect(state.move(1,0)).toBe(true)
})
