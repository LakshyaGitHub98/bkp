import { z } from 'zod'

const text = z.string().min(1)
const positive = z.number().int().positive()
const fraction = z.number().min(0).max(1)
const attack = z.object({ damage: positive, recoveryMs: positive, meter: positive })
const phase = z.object({ minHp: z.number().int().nonnegative(), intervalMs: positive, tellMs: positive, damage: positive })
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
