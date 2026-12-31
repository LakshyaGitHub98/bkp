import { expect, it } from 'vitest'
import { Errands } from '../../src/core/errands'

it('requires the correct IT answer before returning to operations', () => {
  const tasks = new Errands()
  tasks.accept(0, 0)
  expect(tasks.finish(0)).toBe(false)
  expect(tasks.finish(1, 0)).toBe(false)
  expect(tasks.finish(1, 1)).toBe(true)
  expect(tasks.finish(0)).toBe(true)
})

it('requires a pantry pickup and lets a missed deadline restart', () => {
  const tasks = new Errands()
  tasks.accept(2, 0)
  expect(tasks.finish(2)).toBe(false)
  tasks.tea = true
  expect(tasks.finish(2)).toBe(true)
  tasks.accept(3, 0)
  tasks.tick(46, 0, 0)
  expect(tasks.expired).toBe(true)
  tasks.accept(3, 50)
  for (const t of [51, 52, 53]) {
    const next = tasks.checkpoint!
    tasks.tick(t, next.x, next.z)
  }
  expect(tasks.finish(3)).toBe(true)
  expect(tasks.nearby(-2, 1)).toBe(0)
})
