import balance from '../content/balance.json'
import { GreyboxFight, type FightCue } from './greybox-fight'

const rules = balance.khanna
export type Prop = keyof typeof rules.props
export type Threat = keyof typeof rules.threats
export type Impact = FightCue | Prop | 'throw' | 'reply' | 'notice' | 'finish'
export const props = Object.keys(rules.props) as Prop[]

export class KhannaFight extends GreyboxFight {
  readonly used = new Set<Prop>()
  readonly assist
  round = 1
  held?: Prop
  interns = false
  impact?: { kind: Impact; time: number; damage: number }
  transitionMs = 0
  freezeMs = 0
  finishElapsed = 0
  private gripUntil = 0
  private slowUntil = 0
  private stunUntil = 0
  private alternate = false
  private tellLength = 0
  private lastDamage = 0
  private mistUntil = 0
  private throwStart?: { x: number; z: number; time: number }

  get transitionProgress() {
    const duration = this.round === 2 ? rules.roundPauseMs : rules.recordingMs
    return 1 - this.transitionMs / duration
  }

  override get tellProgress() {
    if (this.strikeAt === undefined || !this.tellLength) return 0
    return 1 - (this.strikeAt - this.time) / this.tellLength
  }

  constructor(readonly losses = 0, readonly rocky = false) {
    super()
    if (rocky) this.bossHp = rules.rocky.hp
    this.assist = rules.attempts[Math.min(losses, rules.attempts.length - 1)]!
    this.gussa = this.assist.gussa
  }

  get threat(): Threat {
    if (this.round === 3) return 'wave'
    if (this.round === 2 && this.interns) return 'interns'
    return this.alternate ? 'laptop' : 'chair'
  }

  get slowed() { return this.time < this.slowUntil }
  get fog() { return this.time < this.mistUntil }
  get stunned() { return this.time < this.stunUntil }
  get grabbed() { return this.time < this.gripUntil }
  get finishReady() { return this.round === 3 && this.bossHp <= rules.finishHp }
  get finishing() { return this.impact?.kind === 'finish' }
  get finishProgress() { return this.finishElapsed / rules.finishMs }
  get throwProgress() {
    return this.throwStart ? Math.min(1, (this.time - this.throwStart.time) / rules.throwMs) : 1
  }

  get nearby() {
    if (this.rocky) return
    return props.find(key => {
      const prop = rules.props[key]
      return !this.used.has(key) && Math.hypot(this.player.x - prop.x, this.player.z - prop.z) <= rules.pickupRange
    })
  }

  get specialName() {
    if (this.finishReady) return 'finish'
    return this.round === 2 && this.interns ? 'reply' : 'notice'
  }

  get reach() { return this.opponent.range }
  protected override get opponent() {
    const config = this.rocky ? rules.rocky : rules.threats[this.threat]
    const speed = this.slowed ? rules.slowFactor : 1
    const bonus = this.interns ? rules.internBonus : 0
    return {
      ...balance.greybox.opponent, ...config,
      speed: balance.greybox.opponent.speed * speed,
      damage: Math.ceil((config.damage + bonus) * this.assist.damage),
      tellMs: config.tellMs * this.assist.tell / speed,
    }
  }

  protected override get canAct() {
    return super.canAct && !this.grabbed && !this.transitionMs && !this.finishing
  }

  private react(kind: Impact, damage = 0) {
    this.impact = { kind, time: this.time, damage }
    this.freezeMs = rules.freezeMs
  }

  protected override signal(cue: FightCue) {
    super.signal(cue)
    if (cue === 'parry' || cue === 'block' || cue === 'hit') this.react(cue)
    else if (this.lastDamage) this.react(cue, this.lastDamage)
    this.lastDamage = 0
  }

  private interrupt(duration: number) {
    this.strikeAt = undefined
    this.bossReadyAt = this.time + duration
    this.stunUntil = this.bossReadyAt
  }

  protected override damageBoss(damage: number) {
    const prior = this.bossHp
    if (this.rocky) {
      super.damageBoss(damage)
      this.lastDamage = prior - this.bossHp
      return
    }
    const floor = this.round === 3 ? 1 : balance.phases[this.round - 1]!.minHp - 1
    this.bossHp = Math.max(floor, this.bossHp - damage)
    this.lastDamage = prior - this.bossHp
    if (this.round < 3 && this.bossHp === floor) {
      this.round++
      this.interns = this.round === 2
      this.transitionMs = this.interns ? rules.roundPauseMs : rules.recordingMs
      this.cancelInputs()
      this.interrupt(rules.specialRecoveryMs)
      if (this.interns) this.gussa = Math.max(this.gussa, rules.specialCost)
    }
  }

  private useMove(kind: Impact, damage: number, stun: number, recovery: number) {
    this.interrupt(stun)
    this.readyAt = this.time + recovery
    this.damageBoss(damage)
    this.react(kind, this.lastDamage)
    this.lastDamage = 0
  }

  interact() {
    if (this.grabbed) {
      this.gripUntil = 0
      this.throwStart = { ...this.boss, time: this.time }
      this.move(this.boss, this.player, this.direction(this.player, this.boss), rules.throwDistance)
      this.useMove('throw', rules.throwDamage, rules.throwStunMs, rules.throwMs)
      this.addGussa(rules.propGussa)
      return
    }
    if (!this.canAct || this.punchHeld) return
    if (this.held) {
      const key = this.held
      const prop = rules.props[key]
      if (this.distance > prop.range) return this.signal('whiff')
      this.held = undefined
      if (key === 'mist') this.mistUntil = this.time + prop.stunMs
      this.addGussa(rules.propGussa)
      this.useMove(key, prop.damage, prop.stunMs, prop.recoveryMs)
    } else if (this.nearby) {
      this.held = this.nearby
      this.used.add(this.held)
    } else if (this.distance <= rules.grabRange) {
      if (!this.spend(rules.grabCost)) return
      this.gripUntil = this.time + rules.grabMs
      this.interrupt(rules.grabMs)
    } else this.signal('whiff')
  }

  special() {
    if (!this.canAct || this.punchHeld) return
    const special = this.specialName
    if (special === 'finish') {
      this.interrupt(rules.finishMs)
      this.react('finish', this.bossHp)
      return
    }
    if (this.gussa < rules.specialCost) return
    if (special === 'reply' && this.distance > rules.replyRadius) return this.signal('whiff')
    this.gussa -= rules.specialCost
    if (special === 'reply') {
      this.interns = false
      this.useMove('reply', rules.replyDamage, rules.throwStunMs, rules.specialRecoveryMs)
    } else {
      this.slowUntil = this.time + rules.noticeMs
      this.interrupt(rules.specialRecoveryMs)
      this.react('notice')
      this.readyAt = this.time + rules.specialRecoveryMs
    }
  }

  get bossPosition() {
    const from = this.throwStart
    if (!from || this.throwProgress === 1) return this.boss
    const t = this.throwProgress
    return { x: from.x + (this.boss.x - from.x) * t, z: from.z + (this.boss.z - from.z) * t }
  }

  protected override opponentStrike() {
    super.opponentStrike()
    this.alternate = !this.alternate
  }

  override advance(delta: number, x = 0, z = 0) {
    if (this.outcome || !Number.isFinite(delta) || delta <= 0) return
    const frozen = Math.min(this.freezeMs, delta)
    this.freezeMs -= frozen
    delta -= frozen
    if (this.finishing) {
      this.finishElapsed = Math.min(rules.finishMs, this.finishElapsed + delta)
      if (this.finishProgress === 1) {
        this.bossHp = 0
        this.outcome = 'win'
      }
      return
    }
    if (this.transitionMs) {
      this.transitionMs = Math.max(0, this.transitionMs - delta)
      return
    }
    const windingUp = this.warning
    super.advance(delta, this.grabbed ? 0 : x, this.grabbed ? 0 : z)
    if (!windingUp && this.strikeAt !== undefined) this.tellLength = this.strikeAt - this.time
  }
}
