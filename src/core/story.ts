import data from '../content/story.hi.json'
import { storySchema } from '../content/schema'

const story = storySchema.parse(data)
export const startNode = story.start

export function getNode(id: string) {
  const node = story.nodes[id]
  if (!node || !Object.hasOwn(story.nodes, id)) throw new Error('Unknown story node: ' + id)
  return node
}

export function officeScenario(completed: number[]) {
  if (completed.includes(0)) return 'evidence'
  if (completed.includes(3)) return 'deadline'
  if (completed.includes(2)) return 'tea'
  if (completed.includes(1)) return 'it'
  return 'missing'
}
