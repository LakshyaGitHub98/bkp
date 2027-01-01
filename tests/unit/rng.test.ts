import { expect, it } from 'vitest'
import { seededRandom } from '../../src/core/rng'

it('repeats bounded audio variations from the same seed', () => {
  const sequence = (seed: number) => Array.from({ length: 100 }, seededRandom(seed))
  expect(sequence(42)).toEqual(sequence(42))
  expect(sequence(42)).not.toEqual(sequence(41))
  expect(sequence(42).every(n => n >= 0 && n < 1)).toBe(true)
})
