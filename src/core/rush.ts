export const desks = [5, 12, 19, 26, 33, 40].flatMap((z, index) =>
  [-8, 8, index % 2 ? -2.85 : 2.85].map((x) => ({ x, z })),
)
export const counters = [3, 17, 31, 44].map((z, i) => ({ x: i % 2 ? -8 : 8, z }))
export const files = [
  { x: -1, z: 8 },
  { x: 2, z: 15 },
  { x: -2, z: 23 },
  { x: 2, z: 29 },
  { x: -1, z: 36 },
]
export const cabin = { x: 1, z: 46 }
export const bounds = { left: -11, right: 11, back: -2, front: 47 }

export class Rush {
  constructor(private readonly autoEnter = true) {}

  destination?: {x:number; z:number}
  get atCabin() {
    return this.collected === files.length && this.distance < 1.22
  }

  x = 0
  z = 0
  yaw = 0
  gait = 0
  pace = 0
  facing = 0
  time = 0
  collected = 0
  delay = 0
  boost = 0
  finished = false
  readonly visited = new Set<number>()
  get nearPantry() {
    return counters.some(person => Math.hypot(this.x - person.x, this.z - person.z) <= 2.65)
  }

  get nearestCounter() {
    return counters.findIndex(({ x, z }, i) =>
      !this.visited.has(i) && Math.hypot(this.x - x, this.z - z) <= 2.65)
  }

  takeChai() {
    const index = this.nearestCounter
    if (index < 0 || this.finished) return false
    this.visited.add(index)
    this.delay = 0
    this.shield = true
    return true
  }

  shield = false
  get target() {
    return this.destination ?? files[this.collected] ?? cabin
  }
  get distance() {
    return Math.hypot(this.x - this.target.x, this.z - this.target.z)
  }
  get chairs() {
    return [10, 21, 35].map((z, i) => ({ x: 5 * Math.sin(this.time * 1.6 + i * 2), z }))
  }

  step(dt: number, side: number, forward: number, sprint: boolean) {
    if (this.finished) return
    this.time += dt
    this.delay = Math.max(0, this.delay - dt)
    this.boost = Math.max(0, this.boost - dt)
    const speed = this.delay > 0.9 ? 0 : this.boost > 0 ? 5.3 : sprint ? 4.1 : 1.75
    const stride = (speed * dt) / Math.max(1, Math.hypot(side, forward))
    const dx = stride * (side * Math.cos(this.yaw) + forward * Math.sin(this.yaw))
    const dz = stride * (forward * Math.cos(this.yaw) - side * Math.sin(this.yaw))
    const blocked = (x: number, z: number) =>
      counters.some((d) => Math.abs(x - d.x) < 1.85 && Math.abs(z - d.z) < .88) ||
      desks.some((d) => Math.abs(x - d.x) < 2.36 && Math.abs(z - d.z) < 1.22)
    const x = Math.max(bounds.left, Math.min(bounds.right, this.x + dx))
    const z = Math.max(bounds.back, Math.min(bounds.front, this.z + dz))
    const oldX = this.x
    const oldZ = this.z
    if (!blocked(x, this.z)) this.x = x
    if (!blocked(this.x, z)) this.z = z
    const travel = Math.hypot(oldX - this.x, oldZ - this.z)
    this.pace = speed > 3 ? 2 : 1
    this.gait += travel * (this.pace === 2 ? 2.8 : 4.1)
    if (travel > .00001) {
      const turn = Math.atan2(this.x - oldX, this.z - oldZ) - this.facing
      this.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14)
    }
    if (!this.delay && this.chairs.some((c) => Math.hypot(c.x - this.x, c.z - this.z) < 0.86)) {
      if (this.shield) {
        this.shield = false
        this.delay = .85
      } else {
        this.delay = 1.5
        this.boost = 0
      }
    }
    if (!this.destination && this.distance < 1.22) {
      if (this.collected < files.length) {
        this.collected++
        this.boost = 1.5
      } else if (this.autoEnter) this.finished = true
    }
  }
}
