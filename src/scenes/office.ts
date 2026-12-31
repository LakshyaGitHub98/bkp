import { cabin, counters, desks, files, type Rush } from '../core/rush'
import { Mesh } from './renderer'

export function building() {
  const mesh = new Mesh()
  const box = mesh.box.bind(mesh)
  for (let i = -6; i < 6; i++)
    for (let j = -2; j < 25; j++) {
      box(i * 2 + 1, -0.06, j * 2 + 1, 2, 0.12, 2, (i + j) % 2 ? 0x40596a : 0x486375)
    }
  for (const side of [-1, 1]) {
    box(side * 5, 0.006, 23, 0.12, 0.01, 54, 0xffbc3b)
    box(side * 12, 0.43, 23, 0.24, 0.86, 54, 0x274057)
    for (let j = -4; j < 51; j += 3) box(side * 12, 3, j, 0.22, 6, 0.16, 0x233849)
    for (let j = -16; j < 64; j += 5) {
      const h = 5 + Math.abs((j * 7) % 16)
      box(side * 23, h / 2 - 7, j, 7, h, 4.9, 0x557887)
      for (let k = 1; k < h; k += 1.3) box(side * 19.47, k - 7, j, 0.1, 0.55, 4.4, 0xffce8a)
    }
  }
  box(0, 6, 23, 24, 0.25, 54, 0x344552)
  for (let j = -3; j < 50; j += 4) {
    box(0, 5.74, j, 24, 0.32, 0.22, 0x213243)
    for (const x of [-8, 0, 8]) box(x, 5.53, j, 4, 0.12, 0.54, 0xfff7cc)
  }
  for (const { x, z } of desks) {
    box(x, 0.014, z, 4.15, 0.02, 1.77, 0x52616d)
    for (const side of [-1, 1]) {
      box(x + side * 1.67, 0.47, z, 0.16, 0.94, 1.26, 0x253549)
      box(x + side * 0.84, 1.23, z, 0.14, 0.54, 0.14, 0x273945)
      box(x + side * 0.84, 1.58, z, 1.21, 0.76, 0.12, 0x1a2836)
      box(x + side * 0.84, 1.58, z - 0.07, 1.11, 0.65, 0.04, 0x16627b)
      for (let line = 0; line < 4; line++)
        box(
          x + side * 0.84 - 0.16,
          1.76 - line * 0.115,
          z - 0.1,
          0.48 + line * 0.08,
          0.038,
          0.02,
          line === 1 ? 0xffc556 : 0x66dacf,
        )
      box(x + side * 0.84, 1.05, z - 0.46, 0.84, 0.045, 0.27, 0x324552)
    }
    box(x, 0.95, z, 3.92, 0.15, 1.45, 0xe49b5d)
    box(x, 0.73, z, 3.85, 0.24, 1.32, 0x975337)
    box(x, 1.19, z - 0.24, 0.24, 0.33, 0.24, 0xf25b29)
    box(x, 1.36, z - 0.24, 0.19, 0.015, 0.19, 0x512d21)
  }
  for (const side of [-1, 1])
    for (let z = 2; z < 48; z += 8) {
      const x = side * 11.65
      box(x, 0.42, z, 0.63, 0.84, 0.63, 0xcb6133)
      for (let i = 0; i < 7; i++)
        box(
          x + 0.25 * Math.cos(i * 2),
          1.23,
          z + 0.25 * Math.sin(i * 2),
          0.28,
          1.2,
          0.23,
          i % 2 ? 0x178065 : 0x55aa59,
          i * 2,
          0.54,
        )
    }
  for (const { x, z } of files) {
    for (const side of [-1, 1]) {
      box(x + side * 0.24, 0.038, z - 3, 0.12, 0.025, 0.68, 0xffdb65, -side * 0.79)
      box(x + side * 0.24, 0.038, z - 3.6, 0.12, 0.025, 0.68, 0xffdb65, -side * 0.79)
    }
  }
  box(0, 2.75, 49.5, 24, 5.5, 0.25, 0x183143)
  for (let x = -11; x <= 11; x++) box(x, 2.75, 49.3, 0.08, 5.5, 0.2, 0x956339)
  box(0, 1, 48, 5, 2, 0.35, 0x9e5538)
  box(0, 2, 48, 5.25, 0.15, 0.65, 0xffad39)
  for (const x of [-2, 2]) box(x, 2.7, 48, 0.2, 5.4, 0.2, 0xffcb41)
  // Colour-coded neighbourhoods, each with a distinct break area.
  for (const [index, { x, z }] of counters.entries()) {
    const accent = [0x12aaa9, 0xff794e, 0x755cbe, 0xebb637][index]!
    for (const side of [-1, 1]) {
      box(8 * side, 4.6, z, 8, .5, .3, accent)
      box(11.8 * side, 2.3, z, .35, 4.6, .4, accent)
      box(8 * side, .02, z, 6, .03, 1.6, accent)
    }
    box(x, .58, z, 2.8, 1.15, .9, 0x26394d)
    box(x, 1.2, z, 3, .1, 1, 0xffcd92)
    box(x, 1.65, z, 1.05, .85, .66, accent)
    box(x, 1.63, z - .36, .81, .58, .06, 0x172430)
    box(x, 1.45, z - .48, .22, .26, .2, 0xfff8d8)
    for (const side of [-1, 1]) {
      box(x + side * .92, 1.43, z, .42, .38, .4, 0xf5eed4)
    }
  }
  for (const [i, desk] of desks.entries()) {
    if (Math.abs(desk.x) < 5) continue
    employee(mesh, desk.x + .8, desk.z - 1.2, .14, 0, false, i)
  }
  return mesh
}

function employee(mesh: Mesh, x: number, z: number, yaw: number, walk: number, boss = false, colleague = -1) {
  const shirt = boss ? 0x323446 : [0xab4267, 0x4782c4, 0xb37a30, 0x747cbd][colleague % 4] ?? 0x11a5a7
  const skin = 0xd68a58
  const box = (
    u: number,
    v: number,
    w: number,
    width: number,
    height: number,
    depth: number,
    color: number,
    angle = 0,
  ) => {
    mesh.box(
      x + u * Math.cos(yaw) + w * Math.sin(yaw),
      v,
      z + w * Math.cos(yaw) - u * Math.sin(yaw),
      width,
      height,
      depth,
      color,
      yaw,
      angle,
    )
  }
  const bounce = Math.abs(walk) * 0.065
  box(0, 0.025, 0, 0.85, 0.015, 0.61, 0x3f515a)
  for (const side of [-1, 1]) {
    const swing = walk * side
    box(side * 0.16, 0.43, swing * 0.15, 0.26, 0.78, 0.32, 0x223047, -swing * 0.45)
    box(side * 0.16, 0.105 + Math.max(0, swing) * 0.14, 0.07 + swing * 0.3, 0.28, 0.19, 0.46, 0x172131)
    box(side * 0.43, 1.19 + bounce, -swing * 0.13, 0.22, 0.43, 0.33, shirt, swing * 0.55)
    box(side * 0.43, 0.91 + bounce, -swing * 0.29, 0.2, 0.36, 0.24, skin, swing * 0.65)
  }
  box(0, 1.1 + bounce, 0, 0.69, 0.75, 0.45, shirt)
  box(0, 0.79 + bounce, 0, 0.68, 0.09, 0.46, 0x252632)
  mesh.oval(x, 1.72 + bounce, z, .32, .37, .31, skin, yaw)
  mesh.oval(x, 1.95 + bounce, z, .35, .23, .34, boss ? 0x514859 : 0x252031, yaw)
  box(0, 1.61 + bounce, .29, .15, .035, .025, 0x682e25)
  box(0, 1.69 + bounce, .31, .07, .08, .06, 0xbd693e)
  for (const side of [-1, 1]) {
    box(side * .12, 1.79 + bounce, .29, .115, .03, .03, 0x302539)
    box(side * .12, 1.72 + bounce, .29, .1, .075, .04, 0xfff9eb)
    box(side * .12, 1.72 + bounce, .315, .045, .065, .02, 0x141924)
  }
  if (boss) box(0, 1.64 + bounce, .316, .25, .055, .04, 0x37263a)
  box(0, 1.95 + bounce, 0, 0.62, 0.23, 0.59, boss ? 0x58555c : 0x252031)
  box(0, 1.82 + bounce, -0.206, 0.6, 0.34, 0.2, 0x252031)
  box(0, 1.43 + bounce, 0, 0.49, 0.08, 0.49, 0xff6926)
  for (const s of [-1, 1]) box(s * 0.12, 1.72 + bounce, 0.27, 0.085, 0.07, 0.03, 0x19232e)
  box(0, 1.21 + bounce, 0.25, 0.09, 0.4, 0.04, 0xff6926)
  if (!boss && colleague < 0) {
    box(0, 1.13 + bounce, -0.29, 0.55, 0.61, 0.2, 0x19283e)
    box(0, 1.24 + bounce, -0.4, 0.55, 0.24, 0.06, 0x90502f)
    box(0, 1.16 + bounce, -0.44, 0.11, 0.1, 0.04, 0xffbb47)
    for (const side of [-1, 1]) {
      box(side * 0.22, 1.46 + bounce, 0, 0.084, 0.09, 0.51, 0x342336)
      box(side * 0.31, 1.77 + bounce, 0, 0.075, 0.14, 0.12, skin)
    }
    box(-0.08, 2.06 + bounce, 0.02, 0.42, 0.095, 0.46, 0x302739)
  }
  if (!boss && colleague < 0) box(0.49, 0.74 + bounce, -walk * 0.28, 0.09, 0.39, 0.5, 0xffb222, walk * 0.5)
}

export function actors(state: Rush, walking: boolean) {
  const mesh = new Mesh()
  employee(mesh, state.x, state.z, state.yaw, walking ? Math.sin(state.gait) : 0)
  employee(mesh, cabin.x, 47.4, Math.PI, 0, true)
  for (const { x, z } of state.chairs) {
    mesh.box(x, 0.49, z, 0.12, 0.9, 0.12, 0x142537)
    mesh.box(x, 0.13, z, 0.95, 0.12, 0.76, 0x28283d)
    mesh.box(x, 0.8, z, 0.94, 0.22, 0.82, 0xe33727)
    mesh.box(x, 1.28, z + 0.34, 0.94, 0.82, 0.2, 0xef492b)
    mesh.box(x, 1.34, z + 0.22, 0.15, 0.42, 0.05, 0xffdd81)
  }
  for (const [i, { x, z }] of files.entries()) {
    if (i < state.collected) continue
    const y = 1.18 + 0.13 * Math.sin(state.time * 3 + i)
    const yaw = 0.72 * Math.sin(state.time * 2)
    mesh.box(x, y, z, 1, 0.72, 0.15, 0xffaa00, yaw)
    mesh.box(x + 0.13 * Math.sin(yaw), y, 0.13 * Math.cos(yaw) + z, 0.54, 0.22, 0.015, 0xffefcd, yaw)
    mesh.box(x, y + 0.29, z, 0.93, 0.32, 0.08, 0xfff2ab, yaw)
    mesh.box(x, 0.034, z, 1.28, 0.02, 1.28, 0xffb720, yaw)
  }
  return mesh
}
