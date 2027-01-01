import { z } from 'zod'

const text = z.string().min(1)
const positive = z.number().int().positive()
const fraction = z.number().min(0).max(1)
const attack = z.object({ damage: positive, recoveryMs: positive, meter: positive })
const phase = z.object({ minHp: z.number().int().nonnegative(), intervalMs: positive, tellMs: positive, damage: positive })
const distance = z.number().positive()
const action = z.object({
  damage: positive, range: distance, windupMs: positive, recoveryMs: positive,
  cost: z.number().int().nonnegative(), gussa: positive,
})
const combo = z.object({ damage: positive })
const threat = z.object({ damage: positive, range: distance, tellMs: positive, recoverMs: positive })
const prop = z.object({ x:z.number(), z:z.number(), damage:positive, range:distance, stunMs:positive, recoveryMs:positive })
const assist = z.object({ damage:distance, tell:distance, gussa:z.number().nonnegative() })
export const balanceSchema = z.object({
  maxHp: positive,
  maxMeter: positive,
  maxStartingMeter: positive,
  proof: z.object({ stunMs: positive, paperDamage: positive, shieldScale: fraction, courage: positive, recordingMs: positive }),
  tap: attack,
  hold: attack,
  special: attack.omit({ meter: true }),
  holdMs: positive,
  perfectBlockMs: positive,
  perfectBlockMeter: positive,
  blockDamageMultiplier: fraction,
  meterOnBlock: positive,
  meterOnHit: positive,
  assistAfterLosses: positive,
  assistTellMultiplier: z.number().min(1),
  feedbackMs: positive,
  impactMs: positive,
  finalShotMs: positive,
  shotTimeoutMs: positive,
  khanna: z.object({
    rocky: z.object({hp: positive, range: distance, damage: positive, tellMs: positive, recoverMs: positive}),
    freezeMs: positive, reactionMs: positive, throwMs: positive, throwDistance: distance,
    grabRange: distance, grabMs: positive, grabCost: positive, throwDamage: positive,
    pickupRange: distance, propGussa: positive, throwStunMs: positive,
    roundPauseMs: positive, recordingMs: positive, finishMs: positive, finishHp: positive,
    specialCost: positive, replyDamage: positive, replyRadius: distance, noticeMs: positive,
    slowFactor: fraction, specialRecoveryMs: positive, internBonus: positive,
    attempts: z.tuple([assist, assist, assist]),
    threats: z.object({ chair: threat, laptop: threat, interns: threat, wave: threat }),
    props: z.object({ keyboard: prop, chair: prop, mist: prop, printer: prop }),
  }),
  greybox: z.object({
    arena: z.object({ width: distance, depth: distance, spacing: distance, startGap: distance }),
    moveSpeed: distance,
    stamina: z.object({ max: positive, regenPerSecond: positive, regenDelayMs: positive }),
    chargeMs: positive, guardTapMs: positive, parryMs: positive, parryGussa: positive,
    counterMs: positive, comboMs: positive,
    dodge: z.object({ cost: positive, speed: distance, durationMs: positive }),
    actions: z.object({ light: action, kick: action, heavy: action }),
    combos: z.object({ flurry: combo, sweep: combo, uppercut: combo, counter: combo }),
    opponent: z.object({ speed: distance, damage: positive, range: distance, tellMs: positive, recoverMs: positive, stunMs: positive }),
  }),
  phases: z.tuple([phase, phase, phase]),
})
const line = { speaker: text, text }
const choice = z.object({ label: text, next: text, meter: z.number().int().nonnegative().optional() })
export const storySchema = z.object({
  start: text,
  entries: z.array(text),
  nodes: z.record(text, z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('line'), ...line, next: text }),
    z.object({ kind: z.literal('choice'), ...line, choices: z.array(choice).min(2) }),
    z.object({ kind: z.literal('fight'), win: text, lose: text }),
    z.object({ kind: z.literal('ending'), title: text, text, retry: text, retryLabel: text }),
  ])),
})
export const stringsSchema = z.object({
  phases: z.array(z.object({ title: text, tell: text, attack: text })).length(3),
  feedback: z.object({ tap: text, hold: text, special: text, block: text, hit: text }),
})
