import { staff } from '../core/errands'
import { counters, desks, files, type Rush } from '../core/rush'
import { Mesh } from './renderer'

export function building() {
  const mesh = new Mesh()
  const box = mesh.box.bind(mesh)
  for (let i = -6; i < 6; i++)
    for (let j = -2; j < 25; j++) {
      box(i * 2 + 1, -0.06, j * 2 + 1, 2, 0.12, 2, (i + j) % 2 ? 0x747575 : 0x767777)
    }
  for (const side of [-1, 1]) {
    box(side * 5, 0.006, 23, 0.12, 0.01, 54, 0x777a7b)
    box(side * 12, 0.43, 23, 0.24, 0.86, 54, 0x274057)
    for (let j = -4; j < 51; j += 3) box(side * 12, 3, j, 0.22, 6, 0.16, 0x233849)
    for (let j = -16; j < 64; j += 5) {
      const h = 5 + Math.abs((j * 7) % 16)
      box(side * 23, h / 2 - 7, j, 7, h, 4.9, 0x557887)
      for (let k = 1; k < h; k += 1.3) box(side * 19.47, k - 7, j, 0.1, 0.55, 4.4, 0x98afbd)
    }
  }
  // Suspended acoustic ceiling, window blinds and recessed office lights.
  box(0,3.62,23,24,.12,54,0xffffff)
  for(let i=-9;i<=9;i++)box(i*1.2,3.55,23,.017,.02,54,0xa8aba8)
  for(let i=0;i<45;i++){
    const z=-3.4+i*1.2
    box(0,3.55,z,24,.02,.017,0xa8aba8)
    if(i%3===1)for(const x of [-9,-4.2,.6,5.4,10.2]){
      box(x,3.53,z+.6,.63,.05,1.18,0xa0a3a2)
      box(x,3.49,z+.6,.56,.04,1.11,0xffffff)
    }
  }
  for(const s of [-1,1])for(let i=0;i<26;i++)
    box(s*11.83,.96+i*.1,23,.1,.036,54,0xc1c6c8,0,.08)
  for (const [row,{x,z}] of desks.entries()) {
    const graphite=0x303235, trim=0xaeb1b1
    const felt=[0x85888c,0x767c80,0x888686][row%3]!
    box(x,.764,z,3.92,.046,1.45,0xc5bcb0)
    box(x,.49,z+.48,3.85,.45,.058,0x797573)
    box(x,1.12,z+.64,3.91,.7,.075,felt)
    box(x,1.48,z+.64,3.94,.025,.087,trim)
    for(const s of [-1,1]){
      const seat=x+s*.93
      box(x+s*1.89,.39,z,.08,.74,1.35,0x707478)
      box(x+s*1.93,1.12,z,.055,.7,1.32,felt)
      box(x+s*1.93,1.48,z,.066,.025,1.35,trim)
      box(seat,.802,z+.17,.34,.026,.23,graphite)
      box(seat,.91,z+.19,.061,.23,.06,graphite)
      const yaw=(row%4-1.5)*.088*s
      box(seat,1.135,z+.14,.67,.409,.046,0x181b1f,yaw)
      box(seat,1.14,z+.107,.632,.36,.018,row%3?0x54606a:0xc3cbd1,yaw)
      for(let k=0;k<6;k++){
        const offset=-.14+(k%3)*.035
        box(seat+offset,1.27-k*.038,z+.09-offset*Math.sin(yaw),.25+.07*(k%3),.009,.005,row%3?0xb5c3cc:0x73899d,yaw)
      }
      box(seat,.806,z-.335,.453,.025,.164,graphite,yaw)
      mesh.oval(seat+.35,.804,z-.33,.04,.023,.062,graphite)
      if((row+s)%3!==0){
        box(seat-.48,.802,z-.29,.217,.028,.3,0xe3dfda,.21*s)
        box(seat-.48,.819,z-.29,.218,.008,.302,row%2?0x4f6067:0x967a60,.21*s)
        box(seat-.41,1.27,z+.589,.105,.102,.013,0xffe998,.05)
      }
      // A tucked chair leaves the walking lane clear.
      box(seat,.47,z-.767,.52,.079,.46,graphite)
      box(seat,.239,z-.767,.063,.424,.063,0x64676a)
      box(seat,.773,z-.994,.484,.532,.073,0x414548,0,.09)
      for(const a of [-1,1]){
        box(seat+.25*a,.636,z-.759,.03,.23,.035,graphite)
        box(seat+.25*a,.731,z-.759,.054,.04,.278,graphite)
        box(seat,.09,z-.767,.59,.04,.046,graphite,a*.68)
      }
    }
    box(x,1.096,z,.049,.61,1.28,felt)
    box(x,1.41,z,.059,.023,1.3,trim)
  }
  for (const side of [-1, 1])
    for (let z = 2; z < 48; z += 8) {
      const x = side * 11.65
      box(x, 0.42, z, 0.63, 0.84, 0.63, 0x876855)
      for (let i = 0; i < 7; i++)
        box(
          x + 0.25 * Math.cos(i * 2),
          1.23,
          z + 0.25 * Math.sin(i * 2),
          0.28,
          1.2,
          0.23,
          i % 2 ? 0x415b36 : 0x637548,
          i * 2,
          0.54,
        )
    }
  box(0, 2.75, 49.5, 24, 5.5, 0.25, 0x183143)
  for (let x = -11; x <= 11; x++) box(x, 2.75, 49.3, 0.08, 5.5, 0.2, 0x956339)
  box(0, 1, 48, 5, 2, 0.35, 0x9e5538)
  box(0, 2, 48, 5.25, 0.15, 0.65, 0xffad39)
  for (const x of [-2, 2]) box(x, 2.7, 48, 0.2, 5.4, 0.2, 0xffcb41)
  // Colour-coded neighbourhoods, each with a distinct break area.
  for (const [index, { x, z }] of counters.entries()) {
    const accent = [0x6c827d, 0x967465, 0x6b687c, 0x988762][index]!
    for (const side of [-1, 1]) {
      box(8 * side, 4.6, z, 8, .5, .3, accent)
      box(11.8 * side, 2.3, z, .35, 4.6, .4, accent)
      box(8 * side, .02, z, 6, .03, 1.6, accent)
    }
    box(x, .58, z, 2.8, 1.15, .9, 0x26394d)
    box(x, 1.2, z, 3, .1, 1, 0xc4bbb0)
    box(x, 1.65, z, 1.05, .85, .66, accent)
    box(x, 1.63, z - .36, .81, .58, .06, 0x172430)
    box(x, 1.45, z - .48, .22, .26, .2, 0xfff8d8)
    for (const side of [-1, 1]) {
      box(x + side * .92, 1.43, z, .42, .38, .4, 0xf5eed4)
    }
  }
  return mesh
}

export function actors(state: Rush, target?: { x: number; z: number }) {
  const mesh = new Mesh()
  if (target) {
    mesh.box(target.x, 1.2, target.z, .85, .6, .13, 0xff42be, state.time)
    mesh.oval(target.x, .06, target.z, .9, .05, .9, 0xf443ad)
  }
  for (const worker of staff) {
    mesh.oval(worker.x, 2.36 + .07 * Math.sin(state.time * 3), worker.z, .105, .105, .105, 0x4cacff)
  }
  for (const { x, z } of state.chairs) {
    mesh.box(x, 0.49, z, 0.12, 0.9, 0.12, 0x142537)
    mesh.box(x, 0.13, z, 0.95, 0.12, 0.76, 0x28283d)
    mesh.oval(x, .8, z, .49, .14, .42, 0xb83532)
    mesh.oval(x, 1.28, z + .34, .47, .54, .13, 0xcf4631)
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
