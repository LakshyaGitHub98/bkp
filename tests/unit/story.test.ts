import { expect, it } from 'vitest'
import { getNode, startNode } from '../../src/core/story'

it('starts at the office and rejects unknown nodes', () => {
  expect(getNode(startNode).kind).toBe('line')
  expect(() => getNode('toString')).toThrow('Unknown story node')
})
