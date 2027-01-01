import { expect, it } from 'vitest'
import { getNode, startNode, officeScenario } from '../../src/core/story'

it('starts at the office and rejects unknown nodes', () => {
  expect(getNode(startNode).kind).toBe('line')
  expect(() => getNode('toString')).toThrow('Unknown story node')
})

it('routes side missions to their own confrontation scenes', () => {
  const scenarios = [[], [1], [2], [3], [1, 0]].map(officeScenario)
  expect(scenarios).toEqual(['missing', 'it', 'tea', 'deadline', 'evidence'])
  for (const scenario of scenarios) expect(getNode(scenario).kind).toBe('line')
  expect(getNode('audit').kind).toBe('choice')
})
