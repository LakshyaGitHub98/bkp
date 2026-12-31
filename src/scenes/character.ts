import { Mesh } from './renderer'

export interface Pose {
  time: number
  yaw: number
  stride?: number
  speed?: number
  speaking?: boolean
  reach?: number
  guard?: number
  recoil?: number
  windup?: number
  jump?: number
}

const shirts = [0x128481, 0x273751, 0xb34d53, 0xe69b41, 0x4f719d, 0x7861a0]
const complexions = [0xca7948, 0xce8350, 0xb4653f, 0xe59b66, 0xa85f40, 0xda8e60]

export function character(mesh: Mesh, x: number, z: number, id: number, pose: Pose) {
  const { yaw, time, speed = 0, stride = 0, speaking = false, reach = 0,
    guard = 0, recoil = 0, windup = 0, jump = 0 } = pose
  const boss = id === 1
  const hair = boss ? 0x403738 : 0x241d26
  const shirt = shirts[id % shirts.length]!
  const skin = complexions[id % complexions.length]!
  const pants = 0x263347
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)
  const size = boss ? 1.08 : id === 2 ? .96 : 1
  const worldX = (u: number, w: number) => x + size * (u * cos + w * sin)
  const worldZ = (u: number, w: number) => z + size * (w * cos - u * sin)
  function shape(u: number, y: number, w: number, width: number, height: number,
    depth: number, color: number, pitch = 0) {
    mesh.oval(worldX(u, w), y * size, worldZ(u, w), width * size, height * size,
      depth * size, color, yaw, pitch)
  }
  function bone(u: number, y: number, w: number, endY: number, endW: number, radius: number, color: number) {
    shape(u, (y + endY) / 2, (w + endW) / 2, radius,
      Math.hypot(y - endY, w - endW) / 2 + radius * .58, radius,
      color, Math.atan2(endW - w, endY - y))
  }
  const run = Math.max(0, speed - 1)
  const walking = Math.min(1, speed)
  const lean = run * .14 + reach * .19 - recoil * .16
  const hip = .91 + jump + Math.cos(stride * 2) * speed * .024 - guard * .09
  const shoulder = hip + .55 + Math.sin(time * 2.7) * .009
  const head = shoulder + .234 + (speaking ? .012 * Math.sin(time * 9) : 0)
  shape(0, .025, 0, .38, .012, .29, 0x34414a)
  for (const side of [-1, 1]) {
    const swing = side * Math.sin(stride) * walking
    const lift = Math.max(0, side * Math.cos(stride)) * walking
    const foot = swing * (.32 + .12 * run) - run * lift * .19
    const ankle = .105 + lift * (.14 + .22 * run) + jump
    const knee = Math.min(hip - .2, (hip + ankle) / 2 + .1 * lift)
    const bend = .065 + .52 * foot + lift * (.17 + run * .1) + guard * .13
    const leg = side * (.108 + guard * .045)
    bone(leg, hip, 0, knee, bend, .111, pants)
    bone(leg, knee, bend, ankle, foot, .086, pants)
    shape(leg, ankle - .038, foot + .065, .096, .068, .177, 0x251f26, -.21 * lift)
    shape(leg, ankle - .078, foot + .07, .097, .026, .172, 0x614637)
    const arm = side * .279
    const strike = side === 1 ? reach : 0
    const elbowY = shoulder - .29 + .12 * guard + strike * .18
    const elbowZ = lean - swing * .18 - run * .065 + .21 * strike + .13 * guard
    const handZ = elbowZ + .09 + run * .19 - swing * .15 + guard * .16 + strike * .3
    const handY = elbowY - .26 + run * .25 + .53 * guard + strike * .36 + windup * .41
      + (speaking && side === 1 ? .32 + .07 * Math.sin(time * 6) : 0)
    bone(arm, shoulder, lean, elbowY, elbowZ, .092, shirt)
    shape(arm, elbowY, elbowZ, .093, .058, .097, boss ? 0xeeeeea : 0x94c4b7)
    bone(arm, elbowY, elbowZ, handY, handZ, .068, boss ? shirt : skin)
    shape(arm, handY, handZ, .065, .092, .075, skin)
    shape(arm - side * .052, handY + .016, handZ + .035, .032, .05, .035, skin)
    if (side === 1 && id === 0) {
      mesh.box(worldX(arm, handZ), handY, worldZ(arm, handZ), .042, .29, .38, 0xf5a42b, yaw, -.35 + strike)
    }
  }
  shape(0, hip, 0, .213, .153, .156, pants)
  shape(0, hip + .22, lean * .42, .219, .31, .15, shirt, lean * 1.6)
  shape(0, shoulder - .117, lean * .87, boss ? .315 : .291, .227, .178, shirt, lean)
  shape(0, hip + .04, 0, .222, .049, .163, 0x382d2c)
  shape(0, shoulder + .05, lean, .1, .148, .105, skin)
  shape(0, shoulder + .028, lean, .149, .053, .135, boss ? 0xf9f1de : 0x115e60)
  shape(0, shoulder - .15, lean + .17, .032, .218, .023, boss ? 0xac3439 : 0xfda934)
  if (!boss) mesh.box(worldX(0, lean + .174), size * (shoulder - .29), worldZ(0, lean + .174),
    .119, .139, .014, 0xfff5d9, yaw)
  const face = lean + .03
  shape(0, head, face, .176, .22, .177, skin)
  shape(0, head - .091, face + .046, .143, .135, .138, skin)
  shape(0, head + .084, face - .049, .194, .176, .178, hair)
  for (let i = -2; i <= 2; i++) {
    shape(i * .054, head + .174 - i * .013, face + .04, .091, .096, .151, hair, -.42)
  }
  if (id === 2 || id === 5) shape(0, head - .088, face - .15, .192, .314, .121, hair)
  if (boss || id === 4) shape(0, head + .015, face + .186, .033, .009, .009, 0x271f2d)
  const blink = (time + id * .69) % 3.7 < .125
  for (const side of [-1, 1]) {
    shape(.174 * side, head - .025, face, .03, .054, .036, skin)
    const eye = .069 * side
    if (boss || id === 4) shape(eye, head + .004, face + .155, .066, .044, .021, 0x262031)
    if (boss || id === 4) shape(eye, head + .004, face + .165, .058, .036, .016, skin)
    shape(eye, head, face + .181, .038, blink ? .003 : .019, .011, 0xfff4df)
    if (!blink) {
      shape(eye + .006 * Math.sin(time * 1.5), head, face + .191, .014, .017, .007, 0x231c24)
      shape(eye + .006, head + .008, face + .198, .005, .006, .004, 0xffffff)
    }
    shape(eye, head + .052 + (speaking ? .013 * Math.sin(7 * time + side) : 0),
      face + .157, .055, .013, .015, hair)
  }
  shape(0, head - .039, face + .173, .029, .048, .033, 0xba6a40)
  const jaw = speaking ? .012 + .018 * Math.abs(Math.sin(time * 14)) : .005
  shape(0, head - .113 - jaw, face + .168, .054, jaw, .013, 0x542425)
  if (speaking) shape(0, head - .119, face + .181, .036, .005, .004, 0xffeddd)
  if (boss) shape(0, head - .091, face + .17, .082, .021, .018, hair)
}
