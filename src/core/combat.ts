import balance from '../content/balance.json'

type Strike = 'tap' | 'hold' | 'special'
export type Feedback = Strike | 'block' | 'hit'
export type Outcome = 'win' | 'lose'

export class Combat {
  playerHp = balance.maxHp
  bossHp = balance.maxHp
  meter: number
  elapsed = 0
  readyAt = 0
  strikeAt = 0
  #guardStart = -Infinity
  #guarding = false
  perfectBlock = false

  get blocking() { return this.#guarding }

  set blocking(active: boolean) {
    if (active && !this.#guarding) this.#guardStart = this.elapsed
    this.#guarding = active
  }

  get tellDuration() { return this.#phaseData.tellMs * this.#assist }
  outcome: Outcome | undefined
  feedback: Feedback | undefined
  feedbackUntil = 0
  #assist: number

  constructor(startingMeter: number, losses: number) {
    this.meter = Math.max(0, Math.min(startingMeter, balance.maxStartingMeter))
    this.#assist = losses >= balance.assistAfterLosses ? balance.assistTellMultiplier : 1
    this.strikeAt = this.#nextStrike()
  }

  get phase() {
    return balance.phases.findIndex((phase) => this.bossHp >= phase.minHp)
  }

  get warning() {
    return !this.outcome && this.strikeAt - this.elapsed <= this.tellDuration
  }

  get canAttack() {
    return !this.outcome && !this.blocking && this.elapsed >= this.readyAt
  }

  get canSpecial() {
    return this.canAttack && this.meter >= balance.maxMeter
  }

  get #phaseData() {
    return balance.phases[this.phase]!
  }

  #nextStrike() {
    return this.elapsed + this.#phaseData.intervalMs + this.#phaseData.tellMs * (this.#assist - 1)
  }

  #addMeter(amount: number) {
    this.meter = Math.min(balance.maxMeter, this.meter + amount)
  }

  #signal(feedback: Feedback) {
    this.feedback = feedback
    this.feedbackUntil = this.elapsed + balance.feedbackMs
  }

  attack(heldMs: number) {
    return this.#strike(heldMs >= balance.holdMs ? 'hold' : 'tap')
  }

  special() {
    return this.canSpecial && this.#strike('special')
  }

  #strike(kind: Strike) {
    if (!this.canAttack) return false
    const attack = balance[kind]
    this.bossHp = Math.max(0, this.bossHp - attack.damage)
    this.readyAt = this.elapsed + attack.recoveryMs
    if ('meter' in attack) this.#addMeter(attack.meter)
    else this.meter = 0
    this.#signal(kind)
    if (this.bossHp === 0) this.outcome = 'win'
    return true
  }

  advance(deltaMs: number) {
    if (this.outcome) return
    const end = this.elapsed + deltaMs
    while (this.strikeAt <= end && !this.outcome) {
      this.elapsed = this.strikeAt
      this.perfectBlock = this.blocking && this.elapsed - this.#guardStart <= balance.perfectBlockMs
      const damage = this.blocking ? Math.ceil(this.#phaseData.damage * balance.blockDamageMultiplier) : this.#phaseData.damage
      this.playerHp = Math.max(0, this.playerHp - (this.perfectBlock ? 0 : damage))
      if (this.perfectBlock) this.#addMeter(balance.perfectBlockMeter)
      else this.#addMeter(this.blocking ? balance.meterOnBlock : balance.meterOnHit)
      this.#signal(this.blocking ? 'block' : 'hit')
      if (this.playerHp === 0) this.outcome = 'lose'
      this.strikeAt = this.#nextStrike()
    }
    if (!this.outcome) this.elapsed = end
    if (this.elapsed >= this.feedbackUntil) this.feedback = undefined
  }
}
