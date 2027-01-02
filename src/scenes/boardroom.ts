import { Mesh } from './renderer'

export function boardroom(terrace = false) {
  const mesh = new Mesh()
  const box = mesh.box.bind(mesh)
  box(0, -.08, 2, 16, .16, 10, 0x45575b)
  box(0, 2.3, 6.8, 16, 6, .1, terrace ? 0x354151 : 0xd8dfe3)
  if(terrace)mesh.oval(-2.5, 2.7, 6.55, .31, .31, .08, 0xefebe1)
  for (let i = -8; i <= 8; i++) {
    const height = 1.2 + .63 * Math.sin(i * 7) + .31 * Math.cos(i * 17)
    box(i * .94, height / 2, 6.38, .93, height, .16, 0x59616a)
    for (let y = .2; y < height; y += .34) box(i * .94, y, 6.26, .67, .1, .02, 0xb6c6cd)
  }
  if (terrace) {
    for (let x = -7; x <= 7; x++) box(x,.55,4,.06,1.1,.06,0x111929)
    for (const y of [.55,1.1]) box(0,y,4,16,.06,.06,0x111929)
    return mesh
  }
  for (let x = -6; x <= 6; x += 2) box(x, 2, 5.8, .09, 5, .14, 0x1c3740)
  for (let y = 2.5; y < 5; y += .105) box(0, y, 5.72, 16, .046, .084, 0xa6a7a4)
  for(const x of [-4,0,4])box(x,3.54,4.8,2.68,.066,.57,0xffffff)
  box(0, .41, 4.2, 5.8, .82, 1.05, 0x69594e)
  box(0, .86, 4.2, 6.1, .1, 1.2, 0xb19378)
  box(0, 1.16, 4.2, 1.1, .57, .06, 0x19262a)
  box(0, 1.17, 4.16, 1, .47, .025, 0x394147)
  for (const side of [-1, 1]) {
    box(side * 2, 1, 4, .64, .2, .42, 0xffdf9d)
    box(side * 2, 1.12, 4, .67, .05, .45, 0xde6a31)
  }
  return mesh
}
