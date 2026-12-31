import copy from '../content/office.json'

export const staff = [
  { id: 2, x: -2.1, z: 1.7, yaw: 2.25 },
  { id: 3, x: 5.2, z: 8, yaw: -1.85 },
  { id: 4, x: -5, z: 14.6, yaw: 1.65 },
  { id: 5, x: 4.7, z: 19.5, yaw: -1.65 },
]

const route = [{ x: 4.9, z: 25 }, { x: -4.8, z: 28 }, { x: -4.9, z: 21 }]

export class Errands {
  readonly active = new Set<number>()
  readonly done = new Set<number>()
  tea = false
  deadline = 0
  stamps = 0
  expired = false

  nearby(x: number, z: number) {
    return staff.findIndex(person => Math.hypot(person.x - x, person.z - z) < 2.3)
  }

  accept(index: number, time: number) {
    if (this.done.has(index) || this.active.has(index)) return
    this.active.add(index)
    if (index === 3) {
      this.deadline = time + 45
      this.stamps = 0
      this.expired = false
    }
  }

  get checkpoint() {
    return this.active.has(3) ? route[this.stamps] : undefined
  }

  tick(time: number, x: number, z: number) {
    const target = this.checkpoint
    if (!this.active.has(3) || this.stamps === 3) return
    if (time > this.deadline) {
      this.active.delete(3)
      this.expired = true
    } else if (target && Math.hypot(x - target.x, z - target.z) < 1.35) this.stamps++
  }

  ready(index: number) {
    if (!this.active.has(index)) return false
    return (index === 0 && this.done.has(1)) || (index === 2 && this.tea) ||
      (index === 3 && this.stamps === 3)
  }

  finish(index: number, answer?: number) {
    if (index === 1 ? answer !== 1 : !this.ready(index)) return false
    this.active.delete(index)
    this.done.add(index)
    return true
  }

  hint(time: number) {
    if (this.active.has(3)) return this.ready(3) ? copy.returnRace :
      'Pink · ' + this.stamps + '/3 · ' + Math.ceil(this.deadline - time) + 's'
    if (this.active.has(2)) return this.tea ? copy.returnTea : copy.people[2]!.task!
    if (this.active.has(0)) return this.done.has(1) ? copy.returnCode : copy.people[0]!.task!
    if (this.expired) return copy.expired
    return this.done.size === staff.length ? copy.doneAll : copy.guide
  }
}
