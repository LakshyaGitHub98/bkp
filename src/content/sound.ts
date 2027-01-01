// Fundamental frequency, syllables per second, brightness, audition line.
export const cast = {
  Arjun: [146, 6, 920, 'Chaar saal ka hisaab aaj hi kar lete hain.'],
  Khanna: [101, 4.8, 680, 'Interns! Iski exit formalities poori karo.'],
  Neha: [214, 5.6, 1420, 'Arjun, pehle ye recording sun.'],
  Rocky: [172, 7.1, 1190, 'Lifaafe mein mera naam tha, bhai.'],
  Golu: [193, 7.6, 1510, 'Bhaiya, printer phir atak gaya!'],
  Priya: [242, 6.4, 1330, 'Conference room khaali hai.'],
  Sharma: [116, 4.1, 825, 'Beta, chai thandi ho rahi hai.'],
  Papa: [128, 4.5, 610, 'Beta, form bhar diya?'],
  Kabir: [158, 5.3, 1100, 'Usne mere liye kiya tha.'],
} as const
export type Speaker = keyof typeof cast
export const scores = {
  office: { bpm: 94, bass: [48, 53, 45, 50], notes: [12,0,19,16,0,14,0,19] },
  tension: { bpm: 109, bass: [38,38,39,41], notes: [12,0,0,13,0,19,0,13] },
  fight: { bpm: 138, bass: [40,43,38,45], notes: [12,0,15,19,0,22,17,15] },
}
export type Track = keyof typeof scores

// Pitch sweep in Hz, seconds, optional Kenney layer.
export const effects = {
  punch: [170,47,.14,'impactPunch_medium_000'],
  block: [330,125,.11,'impactMetal_light_000'],
  parry: [790,1540,.25,'impactMetal_light_000'],
  chair: [125,42,.32,'impactWood_heavy_003'],
  laptop: [278,71,.21,'impactMetal_heavy_001'],
  printer: [350,175,.12,'bookPlace1'],
  keyboard: [450,93,.13,'bookFlip1'],
  mist: [1650,340,.43,'bookFlip1'],
  beep: [930,930,.19],
  ui: [490,730,.07],
  grab: [181,90,.12,'bookFlip1'],
  dodge: [420,68,.16],
  special: [170,880,.32],
  finish: [146,32,.65,'impactWood_medium_000'],
  wave: [98,283,.42],
  kick: [125,38,.2,'impactPunch_heavy_001'],
  throw: [225,49,.36,'impactSoft_heavy_002'],
} as const
export type Effect = keyof typeof effects
