import balance from '../content/balance.json'
import { incomingDamage, type Outcome } from './combat'

const rules = balance.greybox
const seconds = 1000

type Point = { x: number; z: number }
type Move = keyof typeof rules.actions
type Combo = keyof typeof rules.combos
type Action = { move: Move; impactAt: number; readyAt: number }

export type FightCue = Move | Combo | 'whiff' | 'block' | 'parry' | 'dodge' | 'evade' | 'hit' | 'tired'

function unit(x: number, z: number): Point {
  const scale = Math.max(1, Math.hypot(x, z))
  return { x: x / scale, z: z / scale }
}

const combos = {
  'light light light': 'flurry',
  'light light kick': 'sweep',
  'kick kick heavy': 'uppercut',
} satisfies Record<string, Combo>

export class GreyboxFight {
  readonly player: Point = { x: -rules.arena.startGap / 2, z: 0 }
  readonly boss: Point = { x: rules.arena.startGap / 2, z: 0 }
  playerHp: number = balance.maxHp
  bossHp: number = balance.maxHp
  stamina: number = rules.stamina.max
  gussa = 0
  time = 0
  outcome?: Outcome
  cue?: FightCue
  private attack?: Action
  protected readyAt = 0
  private heldPunch?: number
  private heldGuard?: number
  private parryUntil = 0
  private counterUntil = 0
  private dodgeUntil = 0
  private dodgeDirection: Point = { x: 0, z: 0 }
  private regenAt = 0
  private lastHitAt = -Infinity
  private chain: Move[] = []
  protected strikeAt?: number
  protected bossReadyAt = 0

  get blocking() { return this.heldGuard !== undefined }
  get parrying() {
    return this.time < this.parryUntil ||
      (this.heldGuard !== undefined && this.time - this.heldGuard < rules.guardTapMs)
  }
  get dodging() { return this.time < this.dodgeUntil }
  get charged() { return this.heldPunch !== undefined && this.time - this.heldPunch >= rules.chargeMs }
  get punchHeld() { return this.heldPunch !== undefined }
  get attackProgress() {
    if (!this.attack) return 0
    const remaining = this.attack.impactAt - this.time
    const action = rules.actions[this.attack.move]
    return 1 + remaining / (remaining > 0 ? -action.windupMs : action.recoveryMs)
  }
  get attackMove() { return this.attack?.move }
  get warning() { return this.strikeAt !== undefined }
  get tellProgress() {
    return this.strikeAt === undefined ? 0 : 1 - (this.strikeAt - this.time) / this.opponent.tellMs
  }
  get distance() { return Math.hypot(this.boss.x - this.player.x, this.boss.z - this.player.z) }

  protected get opponent() { return rules.opponent }
  protected get canAct() {
    return !this.outcome && !this.blocking && !this.dodging && this.time >= this.readyAt
  }

  protected signal(cue: FightCue) {
    this.cue = cue
  }

  protected spend(cost: number) {
    if (cost === 0) return true
    if (this.stamina < cost) {
      this.signal('tired')
      return false
    }
    this.stamina -= cost
    this.regenAt = this.time + rules.stamina.regenDelayMs
    return true
  }

  protected addGussa(amount: number) {
    this.gussa = Math.min(balance.maxMeter, this.gussa + amount)
  }

  pressPunch() {
    if (this.canAct) this.heldPunch ??= this.time
  }

  releasePunch() {
    if (this.heldPunch === undefined) return
    const move = this.charged ? 'heavy' : 'light'
    this.heldPunch = undefined
    this.startAttack(move)
  }

  kick() {
    if (this.heldPunch === undefined) this.startAttack('kick')
  }

  private startAttack(move: Move) {
    const action = rules.actions[move]
    if (!this.canAct || !this.spend(action.cost)) return
    const impactAt = this.time + action.windupMs
    this.readyAt = impactAt + action.recoveryMs
    this.attack = { move, impactAt, readyAt: this.readyAt }
  }

  pressGuard() {
    if (!this.canAct || this.heldPunch !== undefined) return
    this.heldGuard = this.time
    this.parryUntil = 0
  }

  releaseGuard() {
    if (this.heldGuard === undefined) return
    if (this.time - this.heldGuard < rules.guardTapMs) this.parryUntil = this.time + rules.parryMs
    this.heldGuard = undefined
  }

  cancelPunch() { this.heldPunch = undefined }
  cancelGuard() { this.heldGuard = undefined }
  cancelInputs() {
    this.cancelPunch()
    this.cancelGuard()
  }

  dodge(x: number, z: number) {
    if (!this.canAct || !this.spend(rules.dodge.cost)) return
    this.heldPunch = undefined
    this.parryUntil = 0
    this.dodgeDirection = x || z ? unit(x, z) : this.direction(this.boss, this.player)
    this.dodgeUntil = this.time + rules.dodge.durationMs
    this.signal('dodge')
  }

  protected direction(from: Point, to: Point) {
    const x = to.x - from.x
    const z = to.z - from.z
    const length = Math.hypot(x, z) || 1
    return { x: x / length, z: z / length }
  }

  protected move(actor: Point, other: Point, vector: Point, travel: number) {
    const { width, depth, spacing } = rules.arena
    const x = Math.max(-width / 2, Math.min(width / 2, actor.x + vector.x * travel))
    const z = Math.max(-depth / 2, Math.min(depth / 2, actor.z + vector.z * travel))
    // Allow movement out of contact, including along a wall.
    if (Math.hypot(x - other.x, actor.z - other.z) >= spacing) actor.x = x
    if (Math.hypot(actor.x - other.x, z - other.z) >= spacing) actor.z = z
  }

  private strike(move: Move) {
    const action = rules.actions[move]
    if (this.distance > action.range) {
      this.chain = []
      this.signal('whiff')
      return
    }
    if (this.time - this.lastHitAt > rules.comboMs) this.chain = []
    this.chain.push(move)
    const pattern = this.chain.slice(-3).join(' ')
    const combo = move === 'light' && this.time < this.counterUntil
      ? 'counter'
      : Object.hasOwn(combos, pattern) ? combos[pattern as keyof typeof combos] : undefined
    this.chain = combo ? [] : this.chain.slice(-2)
    this.lastHitAt = this.time
    if (combo === 'counter') this.counterUntil = 0
    this.damageBoss(action.damage + (combo ? rules.combos[combo].damage : 0))
    this.addGussa(action.gussa)
    this.signal(combo ?? move)
  }

  protected damageBoss(damage: number) {
    this.bossHp = Math.max(0, this.bossHp - damage)
    if (!this.bossHp) this.outcome = 'win'
  }

  protected opponentStrike() {
    this.strikeAt = undefined
    this.bossReadyAt = this.time + this.opponent.recoverMs
    if (this.dodging || this.distance > this.opponent.range) {
      this.signal('evade')
      return
    }
    if (this.parrying) {
      this.heldGuard = undefined
      this.parryUntil = 0
      this.counterUntil = this.time + rules.counterMs
      this.bossReadyAt = this.time + rules.opponent.stunMs
      this.addGussa(rules.parryGussa)
      this.signal('parry')
      return
    }
    const damage = this.opponent.damage
    this.playerHp = Math.max(0, this.playerHp - incomingDamage(damage, this.blocking))
    if (!this.blocking) this.chain = []
    this.signal(this.blocking ? 'block' : 'hit')
    if (!this.playerHp) this.outcome = 'lose'
  }

  advance(deltaMs: number, x = 0, z = 0) {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0 || this.outcome) return
    const previous = this.time
    this.time += deltaMs
    const rollTime = Math.max(0, Math.min(this.time, this.dodgeUntil) - previous)
    if (rollTime) this.move(this.player, this.boss, this.dodgeDirection, rules.dodge.speed * rollTime / seconds)
    if (!this.blocking) {
      const walkTime = Math.max(0, this.time - Math.max(previous, this.dodgeUntil, this.readyAt))
      this.move(this.player, this.boss, unit(x, z), rules.moveSpeed * walkTime / seconds)
    }
    const regenTime = Math.max(0, this.time - Math.max(previous, this.regenAt, this.dodgeUntil))
    this.stamina = Math.min(rules.stamina.max, this.stamina + rules.stamina.regenPerSecond * regenTime / seconds)
    if (this.attack && this.attack.impactAt <= this.time && this.attack.impactAt > previous) this.strike(this.attack.move)
    if (this.attack && this.attack.readyAt <= this.time) this.attack = undefined
    if (this.outcome) return
    if (this.strikeAt !== undefined) {
      if (this.time >= this.strikeAt) this.opponentStrike()
    } else if (this.time >= this.bossReadyAt) {
      if (this.distance <= this.opponent.range) this.strikeAt = this.time + this.opponent.tellMs
      else {
        const travel = this.opponent.speed * Math.max(0, this.time - Math.max(previous, this.bossReadyAt)) / seconds
        this.move(this.boss, this.player, this.direction(this.boss, this.player), travel)
      }
    }
  }
}
