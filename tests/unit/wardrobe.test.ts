import { expect, test } from 'vitest'
import { Mesh, Scene, Vector3 } from 'three'
import { wardrobe } from '../../src/scenes/wardrobe'
import { hoodieLoan } from '../../src/scenes/hoodie'

test('outfit changes preserve identity and each staff member has a separate model', () => {
  const people = Object.values(wardrobe)
  expect(new Set(people.map(row => row[0])).size).toBe(14)
  expect(people.filter(row => row[1].startsWith('Staff'))).toHaveLength(6)
  expect(people.filter(row => row[0] === 'arjun')).toHaveLength(5)
  expect(wardrobe.reveal[0]).toBe(wardrobe.sharma[0])
})

test('the loan passes through Neha’s hand and stays on her chair after reload', () => {
  const view = {scene: new Scene(), add: () => new Mesh()} as unknown as Parameters<typeof hoodieLoan>[0]
  const person = (x: number) => ({hand: () => new Vector3(x, 1, 0)}) as Parameters<ReturnType<typeof hoodieLoan>['update']>[1]
  const loan = hoodieLoan(view, false)
  const hero = person(-1)
  const neha = person(1)
  loan.update(0, hero, neha, false)
  expect(loan.hoodie.position.x).toBe(-1)
  expect(loan.update(2.3, hero, neha, true)).toBe(true)
  expect(loan.hoodie.position.x).toBe(1)
  expect(loan.update(3, hero, neha, false)).toBe(false)
  expect(loan.hoodie.position.distanceTo(loan.chair.position)).toBeLessThan(1.3)
  const resumed = hoodieLoan(view, true)
  resumed.update(0, hero, undefined, false)
  expect(resumed.hoodie.position).toEqual(loan.hoodie.position)
})
