import type { FightCue } from '../core/greybox-fight'

export const greyboxCopy = {
  title: 'V2 Fight Lab',
  intro: 'Close the gap. Watch for the wind-up.',
  keys: 'WASD move · J punch / hold for heavy · K kick · L hold to block / tap to parry · Space dodge',
  ready: 'Heavy ready · release Punch',
  warning: 'Incoming hit',
  win: 'Practice won',
  lose: 'Practice lost',
  unavailable: 'The 3D arena needs WebGL 2.',
  cues: {
    light: 'Punch', kick: 'Kick', heavy: 'Heavy hit',
    flurry: 'File Flurry', sweep: 'Chair Sweep', uppercut: 'Appraisal Uppercut',
    counter: 'Counter', whiff: 'Out of range', block: 'Blocked', parry: 'Parry · follow with a punch',
    dodge: 'Dodging', evade: 'Attack avoided', hit: 'Hit taken', tired: 'Low stamina',
  } satisfies Record<FightCue, string>,
}
