import { readFile } from 'node:fs/promises'
import { balanceSchema, storySchema, stringsSchema } from '../src/content/schema.ts'

async function read(name) {
  return JSON.parse(await readFile(new URL('../src/content/' + name, import.meta.url), 'utf8'))
}
const balance = balanceSchema.parse(await read('balance.json'))
const story = storySchema.parse(await read('story.hi.json'))
stringsSchema.parse(await read('strings.hi.json'))

const [first, second, third] = balance.phases
if (balance.maxStartingMeter > balance.maxMeter ||
    !(balance.maxHp >= first.minHp && first.minHp > second.minHp && second.minHp > third.minHp && third.minHp === 0)) {
  throw new Error('Invalid meter limits or boss phase thresholds')
}

const visited = new Set()
const endings = new Set()
function visit(id) {
  const node = Object.hasOwn(story.nodes, id) && story.nodes[id]
  if (!node) throw new Error('Missing story node: ' + id)
  if (visited.has(id)) return
  visited.add(id)
  switch (node.kind) {
    case 'line': visit(node.next); break
    case 'choice':
      for (const choice of node.choices) {
        if ((choice.meter ?? 0) > balance.maxStartingMeter) throw new Error('Starting meter too high at ' + id)
        visit(choice.next)
      }
      break
    case 'fight': visit(node.win); visit(node.lose); break
    case 'ending':
      endings.add(id)
      if (!Object.hasOwn(story.nodes, node.retry)) throw new Error('Missing retry node: ' + node.retry)
      break
  }
}
visit(story.start)
for (const entry of story.entries) visit(entry)
if (endings.size !== 3 || visited.size !== Object.keys(story.nodes).length) {
  throw new Error('Every story node and exactly three endings must be reachable')
}
console.log('Content valid. All three endings are reachable.')
