import * as T from 'three'
import type { stage } from './stage'
import type { Prop } from '../core/khanna'

export function officeProp(view: ReturnType<typeof stage>, kind: Prop | 'laptop') {
  const group = new T.Group()
  view.scene.add(group)
  function part(shape: T.BufferGeometry, color: number, x: number, y: number, z: number) {
    const mesh = view.add(shape, new T.MeshStandardMaterial({color, roughness: .65}))
    group.add(mesh)
    mesh.position.set(x,y,z)
    return mesh
  }
  function box(color: number, x: number, y: number, z: number, w: number, h: number, d: number) {
    return part(new T.BoxGeometry(w,h,d),color,x,y,z)
  }
  const charcoal = 0x20333c
  switch (kind) {
    case 'keyboard':
    case 'laptop':
      box(charcoal,0,.04,0,.64,.08,.32)
      for (let i = -2; i <= 2; i++) box(0x98a8a9,0,.085,i*.053,.55,.012,.027)
      if (kind === 'laptop') {
        box(charcoal,0,.25,-.16,.64,.42,.04)
        box(0x66c2d4,0,.25,-.13,.59,.36,.01)
      }
      break
    case 'chair':
      for (const sign of [-1,1]) {
        box(charcoal,0,.06,0,.62,.06,.06).rotation.y = sign * .78
        box(charcoal,sign*.26,.55,0,.045,.26,.06)
        box(charcoal,sign*.26,.68,0,.06,.05,.38)
      }
      box(charcoal,0,.25,0,.075,.4,.075)
      box(0xbd4827,0,.45,0,.53,.11,.54)
      box(0xb63c25,0,.76,-.25,.52,.56,.1)
      break
    case 'printer':
      box(0xe8dfce,0,.29,0,.69,.48,.55)
      box(charcoal,0,.51,0,.72,.08,.58)
      box(charcoal,0,.23,.28,.56,.13,.02)
      box(0xffffff,0,.2,.38,.43,.015,.25)
      box(0x0cb9b6,.19,.4,.28,.13,.045,.02)
      break
    case 'mist':
      part(new T.CylinderGeometry(.135,.135,.58,18),0xc3311a,0,.32,0)
      box(0xffffdd,0,.35,.133,.17,.22,.01)
      box(charcoal,0,.64,0,.1,.16,.1)
      box(charcoal,.07,.73,0,.3,.05,.06)
      break
  }
  return group
}
