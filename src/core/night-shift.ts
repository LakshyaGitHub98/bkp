import { chores, dialogue, locations, puzzles, staffChat, tasks, type Place } from '../content/night-shift'
import { reactions, timing } from '../content/reactions'
import { Rush, desks, counters } from './rush'
import { seededRandom } from './rng'

export class Director {
  private random = seededRandom(312)
  private actions = 0
  private next = 2
  private last = -Infinity
  private recent: string[] = []
  private adult = false
  get kalesh() { return this.adult }
  mode(enable: boolean, confirmed: boolean) { this.adult = enable && confirmed }
  caption(text: string) {
    return text.replace(/\{([^}]+)\}/g, this.adult ? '$1' : '[beep]')
  }
  react(event: keyof typeof reactions, now: number) {
    if (++this.actions < this.next || now-this.last < timing.cooldown) return
    const pool = reactions[event].filter(text=>!this.recent.includes(text))
    const line = pool[Math.floor(this.random()*pool.length)]!
    this.recent = [line,...this.recent].slice(0,3)
    this.next = 2 + Math.floor(this.random()*2)
    this.actions = 0
    this.last = now
    return line
  }
}

export type Verdict = 'neha'|'self'|'silence'
export class Audit {
  answer?: Verdict
  constructor(private start: number) {}
  seconds(now: number) { return Math.max(0,Math.ceil((this.start+timing.audit-now)/1000)) }
  decide(now: number, answer?: Verdict) {
    return this.answer ??= this.seconds(now) ? answer : 'silence'
  }
}

export class NightShift extends Rush {
  index = 0
  readonly director = new Director()
  readonly deferred = new Set<number>()
  readonly journal: string[] = []
  guided = false
  get task() { return tasks[this.index]! }
  get near() { return this.distance < 2.35 }
  override get chairs() { return [] }
  constructor() { super(false); this.targetQuest() }
  private targetQuest() {
    const [x,z] = locations[this.task.place]
    this.destination = {x,z}
    this.guided = false
  }
  get coworker() {
    return (Object.keys(staffChat) as Place[]).find(key => {
      const [x,z] = locations[key]
      return Math.hypot(this.x-x,this.z-z)<2.4 && key!==this.task.place
    })
  }
  walk(dt: number, side: number, forward: number, run: boolean) {
    if (side || forward || this.near) this.guided = false
    if (this.guided) {
      // The central aisle runs uninterrupted between both banks of desks.
      this.yaw = this.target.z < this.z ? Math.PI : 0
      if (Math.abs(this.x)>.25) {
        const obstacle = [...desks,...counters].find(d=>Math.abs(this.z-d.z)<1.23 && Math.abs(this.x)>Math.abs(d.x) && this.x*d.x>0)
        if (obstacle) forward = (this.z<obstacle.z ? -1 : 1)*Math.cos(this.yaw)
        else side = -Math.sign(this.x)*Math.cos(this.yaw)
      } else forward = 1
    }
    super.step(dt,side,forward,run || this.guided)
  }
  morning(index:number, defer:boolean) {
    if (defer) {
      this.deferred.add(index)
      this.journal.push(dialogue.reminders[index]!)
    } else this.journal.push(chores[index]![1])
    return defer ? undefined : chores[index]![1]
  }
  puzzle(answer:number,elapsed:number,frame?:number) {
    const challenge = this.task.challenge
    if (!challenge || challenge==='rocky' || challenge==='choice') return
    if (challenge==='file' && elapsed >= timing.guard) return
    if (challenge==='cctv' && frame!==1) return
    const [, ,correct,result] = puzzles[challenge]
    return correct===answer ? result : undefined
  }
  complete() {
    const {chapter,goal,challenge,lines} = this.task
    const evidence = challenge && challenge!=='rocky' && challenge!=='choice' ? puzzles[challenge][3] : lines.at(-1)![1]
    this.journal.push(chapter+' · '+goal+' — '+evidence)
    if (this.index+1 < tasks.length) {
      this.index++
      this.targetQuest()
    }
  }
}
