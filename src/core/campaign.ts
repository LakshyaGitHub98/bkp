import { chapters, activities, suspects } from '../content/chapters'
import { endings, argumentsList, type Scene } from '../content/demo-day'
import balance from '../content/balance.json'

type Result = keyof typeof endings
const gains: Record<string,number> = { clap1:15, password1:10, glass0:10, maa0:10 }
const matching = [1,2,0]

export class Campaign {
  day = 0
  index = 0
  courage = 0
  result?: Result
  readonly flags = new Set<string>()
  readonly said = new Set<number>()
  readonly interviewed = new Set<number>()
  progress = 0
  lostMinutes = 0
  private get scenes() { return this.result ? endings[this.result] : chapters[this.day]! }
  get scene(): Scene { return this.scenes[this.index]! }
  get evidence() {
    return {letter:this.flags.has('photo0'), logs:this.flags.has('faith0'), recording:this.courage >= balance.proof.courage}
  }
  get king() { return this.result === 'win' && Object.values(this.evidence).every(Boolean) }
  get final() { return !!this.result && this.index === this.scenes.length - 1 }

  finish(outcome: Result) {
    this.result = outcome
    this.index = 0
  }
  replay() {
    this.result = undefined
    this.day = chapters.length-1
    this.index = this.scenes.findIndex(s => s.id === 'choice')
    this.said.clear()
  }
  next(choice = 0): 'scene' | 'fight' {
    const {id,options} = this.scene
    if (id === 'arena') return 'fight'
    if (this.final) return 'scene'
    if (options && !options[choice]) throw Error('Invalid option')
    if (id === 'choice' && choice === 0) {
      this.finish('walk')
      return 'scene'
    }
    if (options) {
      const flag = id + choice
      this.flags.add(flag)
      this.courage = Math.min(balance.maxMeter,this.courage + (gains[flag] ?? 0))
    }
    this.progress = 0
    do {
      this.index++
      if (this.index === this.scenes.length) {
        this.index = 0
        this.day++
      }
    } while (this.scene.when && !this.flags.has(this.scene.when))
    return 'scene'
  }
  interview(i:number) {
    if (!suspects[i]) throw Error('Unknown desk')
    this.interviewed.add(i)
    return this.interviewed.size === suspects.length
  }
  speak(i:number) {
    if (!argumentsList[i] || this.said.has(i)) throw Error('Choose another argument')
    this.said.add(i)
    return this.said.size === 3
  }
  match(i:number) {
    if (matching[this.progress] !== i) return false
    this.progress++
    return true
  }
  get completed() { return this.progress === matching.length }
  danger(ms:number) {
    return [0,1,2,1][Math.floor(ms/950)%4]!
  }
  move(lane:number,ms:number) {
    const lift = this.scene.task === 'lift'
    if (lift && lane !== this.progress) return false
    if (lane === this.danger(ms) || lane < 0) {
      if (lift) this.flags.add('caught')
      else this.lostMinutes+=15
    }
    this.progress++
    return (lift && this.flags.has('caught')) || this.progress===activities.invites.length
  }
}
