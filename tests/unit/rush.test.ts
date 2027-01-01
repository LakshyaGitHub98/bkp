import { it, expect } from 'vitest'
import { Rush, files, cabin } from '../../src/core/rush'

it('allows an uninterrupted navigable route to all files and the boss', () => {
  const rush = new Rush()
  for (const goal of [...files, cabin]) {
    for (let i = 0; i < 600 && rush.target === goal; i++) {
      const x = goal.x - rush.x
      rush.step(1 / 60, Math.abs(x) < 0.12 ? 0 : Math.sign(x), Math.abs(x) < 0.12 ? 1 : 0, true)
    }
    expect(rush.target !== goal || rush.finished).toBe(true)
  }
  expect(rush.collected).toBe(files.length)
  expect(rush.finished).toBe(true)
})
it('blocks movement through desks and slows the runner after a chair hit', () => {
  const rush = new Rush()
  rush.x = 2
  for (let i = 0; i < 90; i++) rush.step(1 / 60, 0, 1, true)
  expect(rush.z).toBeLessThan(4)
  rush.z = 10
  rush.x = rush.chairs[0]!.x
  rush.step(0.01, 0, 0, false)
  expect(rush.delay).toBeGreaterThan(0)
})

it('keeps the player outside the coffee counter', () => {
  const rush = new Rush()
  rush.x = 8
  for (let frame = 0; frame < 60; frame++) rush.step(1 / 60, 0, 1, true)
  expect(rush.z).toBeLessThan(2.2)
})

it('lets each pantry serve one shield that absorbs a chair hit', () => {
  const rush = new Rush()
  expect(rush.takeChai()).toBe(false)
  rush.x = 8
  rush.z = 1.5
  expect(rush.takeChai()).toBe(true)
  expect(rush.takeChai()).toBe(false)
  rush.x = 0
  rush.z = 10
  rush.step(.01, 0, 0, false)
  expect(rush.shield).toBe(false)
  rush.step(.01, 0, 1, true)
  expect(rush.z).toBeGreaterThan(10)
})

it('can walk away from the boss and finish side missions before entering', () => {
  const state = new Rush(false)
  state.collected = files.length
  state.x = cabin.x
  state.z = cabin.z
  state.step(.01, 0, 0, false)
  expect(state.atCabin).toBe(true)
  for (let frame = 0; frame < 80; frame++) state.step(.02, 0, -1, false)
  expect(state.atCabin).toBe(false)
  expect(state.finished).toBe(false)
})

it('keeps a straight walking lane from reception to the first file', () => {
  const state = new Rush()
  for (let frame = 0; frame < 270; frame++) state.step(1 / 60, 0, 1, false)
  expect(state.collected).toBe(1)
  state.step(.016, 0, 1, true)
  expect(state.pace).toBe(2)
})
