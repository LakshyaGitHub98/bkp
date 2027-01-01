import { BoxGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry } from 'three'
import type { Person } from './cast'
import type { stage } from './stage'
import { Mesh } from './renderer'

export function basement() {
  const mesh = new Mesh()
  const box = mesh.box.bind(mesh)
  box(0,30,0,12,.1,14,0x253748)
  box(0,32,5,12,5,.1,0x142531)
  for (let i=-3;i<=3;i++) {
    box(i*1.35,31.35,3.3,1.22,2.7,1,0x16232b)
    for (let j=0;j<14;j++) {
      box(i*1.35,30.2+j*.17,2.78,1.14,.14,.02,0x304253)
      box(i*1.35+.43,30.2+j*.17,2.76,.08,.042,.02,(j+i)%5?0x61d8c4:0xffb357)
    }
    box(i*1.35,32.75,2.78,1,.04,.06,0xa8e6ff)
  }
  return mesh
}

export function details(view:ReturnType<typeof stage>) {
  const mat = (color:number)=>new MeshStandardMaterial({color})
  const mug=view.add(new CylinderGeometry(.062,.046,.13,18),mat(0xe8d3b4))
  const tea=view.add(new CylinderGeometry(.058,.058,.004,18),mat(0x552c16))
  const handle=view.add(new TorusGeometry(.037,.009,6,16),mat(0xe8d3b4))
  const sleeve=view.add(new CylinderGeometry(.075,.057,1,12),mat(0x797e82))
  const mark=view.add(new SphereGeometry(.024,10,8),mat(0x6d4831))
  const letter=view.add(new BoxGeometry(.28,.14,.017),mat(0xc89858))
  const desk=view.add(new BoxGeometry(.24,.008,.13),mat(0xffeb95))
  desk.position.set(-1.6,.8,-11.3)
  function update(neha?: Person,rocky?:Person) {
    const hand=neha?.hand('Left')
    const elbow=neha?.joint('LeftForeArm')
    const active=!!hand && !!elbow
    for (const item of [mug,tea,handle,sleeve,mark]) item.visible=active
    if (hand && elbow) {
      mug.position.copy(hand).y+=.067
      tea.position.copy(mug.position).y+=.066
      handle.position.copy(mug.position).x+=.06
      sleeve.position.lerpVectors(elbow,hand,.5)
      sleeve.scale.y=hand.distanceTo(elbow)
      sleeve.quaternion.setFromUnitVectors(sleeve.up,hand.clone().sub(elbow).normalize())
      mark.position.lerpVectors(elbow,hand,.81)
      mark.position.z+=.056
    }
    const grip=rocky?.hand()
    letter.visible=!!grip
    if (grip) {
      letter.position.copy(grip)
      letter.rotation.set(.1,rocky!.root.rotation.y,.3)
    }
  }
  return update
}
