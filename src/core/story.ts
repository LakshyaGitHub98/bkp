import data from '../content/story.hi.json'
import { storySchema } from '../content/schema'

const story = storySchema.parse(data)
export const startNode = story.start

export function getNode(id: string) {
  const node = story.nodes[id]
  if (!node || !Object.hasOwn(story.nodes, id)) throw new Error('Unknown story node: ' + id)
  return node
}
