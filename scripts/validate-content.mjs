import { chapters, suspects, titles } from '../src/content/chapters.ts'
import { endings as campaignEnds, argumentsList, cast } from '../src/content/demo-day.ts'
import { readFile, readdir } from 'node:fs/promises'
import { balanceSchema, storySchema, stringsSchema } from '../src/content/schema.ts'
import { tasks, locations, puzzles, endings as v2Ends, intro } from '../src/content/night-shift.ts'
import { cast as voices, effects } from '../src/content/sound.ts'
const audio=await readdir(new URL('../public/assets/audio/',import.meta.url))
for (const [name,row] of Object.entries(effects)) {
  if (row[3] && !audio.includes(row[3]+'.ogg')) throw Error('Missing layer for '+name)
}
const routes=['walk','lose','neha','self','silence','chair','credits','sting']
for(const section of routes) if(!v2Ends[section]?.length) throw Error('Missing V2 outcome '+section)
const lines=[...intro,...tasks.flatMap(task=>task.lines),...Object.values(v2Ends).flat()]
for (const [who,text] of lines) {
  if (!text.trim() || !(Object.hasOwn(voices,who) || ['Office','CCTV','Phone','Audit'].includes(who))) throw Error('Invalid V2 line '+who)
}
for (const task of tasks) {
  if (!task.lines.length || !task.goal || !Object.hasOwn(locations,task.place)) throw Error('Invalid V2 task '+task.goal)
  if (task.challenge && !['rocky','choice'].includes(task.challenge)) {
    const [,options,right]=puzzles[task.challenge]
    if (!options[right]) throw Error('Missing answer for '+task.goal)
  }
}
if (tasks.at(-1)?.challenge!=='choice' || new Set(tasks.map(t=>t.chapter)).size!==5) throw Error('Incomplete V2 arc')
console.log('V2 content valid. Checked '+tasks.length+' quests, '+lines.length+' lines and '+routes.length+' ending sections.')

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
const campaign = [...chapters.flat(), ...suspects, ...Object.values(campaignEnds).flat()]
const ids = new Set()
const flags = new Set(['caught'])
for (const scene of campaign) {
  if (!scene.text.trim() || !Object.hasOwn(cast, scene.who) || ids.has(scene.id)) throw Error('Invalid scene '+scene.id)
  if (scene.when && !flags.has(scene.when)) throw Error('Impossible condition: '+scene.when)
  scene.options?.forEach((_,i)=>flags.add(scene.id+i))
  ids.add(scene.id)
}
if (titles.length!==4 || chapters.length!==4 || Object.keys(campaignEnds).length!==3) throw Error('Incomplete campaign')
for (const [key] of argumentsList) ids.add(key)
ids.add('speaker')
ids.add('proof')
const levels=await read('voice-levels.json')
const clips=await readdir(new URL('../public/assets/lines/',import.meta.url))
for (const [key, samples] of Object.entries(levels)) {
  if (!ids.has(key) || !clips.includes(key+'.ogg') || !/^[0-9a-f]+$/.test(samples)) throw Error('Invalid voice clip '+key)
}
if (clips.length!==Object.keys(levels).length) throw Error('Unmapped voice clip')
console.log('Content valid. All three arcade endings reachable. Checked '+campaign.length+' campaign scenes and '+clips.length+' voice clips.')
