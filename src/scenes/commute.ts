import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { stage } from './stage'
import { loadLook, type Person } from './cast'

// Bake each vehicle separately so the lane traffic only needs one draw per vehicle.
export function commute(view:ReturnType<typeof stage>, street:T.Group) {
  const parts:T.BufferGeometry[]=[]
  const tyre=0x202124, steel=0x999d9b, window=0x37474e, red=0xa52116
  function part(g:T.BufferGeometry,c:number,x:number,y:number,z:number,rx=0,rz=0) {
    const geo=g.index?g.toNonIndexed():g
    geo.rotateX(rx).rotateZ(rz).translate(x,y,z)
    const colors=new Float32Array(geo.attributes.position!.count*3)
    const colour=new T.Color(c)
    for(let i=0;i<colors.length;i+=3)colour.toArray(colors,i)
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    parts.push(geo)
  }
  function block(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,tilt=0){
    part(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,tilt)
  }
  function bake(x:number,y:number,z:number,angle=0){
    const mesh=view.add(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.54}))
    parts.length=0
    mesh.position.set(x,y,z)
    mesh.rotation.y=angle
    mesh.castShadow=true
    street.add(mesh)
    return mesh
  }
  function wheel(x:number,z:number,r=.31){
    part(new T.CylinderGeometry(r,r,.18,24),tyre,x,r,z,0,Math.PI/2)
    part(new T.CylinderGeometry(r*.64,r*.64,.187,20),steel,x,r,z,0,Math.PI/2)
    part(new T.CylinderGeometry(r*.31,r*.31,.19,12),tyre,x,r,z,0,Math.PI/2)
  }
  function car(c:number,x:number,z:number){
    block(c,0,.615,0,1.69,.77,3.74,.21)
    block(window,0,1.16,.24,1.54,.68,2.87,.24)
    block(c,0,1.465,.24,1.49,.12,2.62,.055)
    block(window,0,1.18,-1.4,1.39,.08,1,.032,.56)
    block(tyre,0,.45,1.83,1.56,.14,.12,.035)
    block(0xeeede5,0,.68,1.885,.53,.135,.022)
    block(tyre,0,.83,1.887,.29,.038,.032)
    for(const s of [-1,1]){
      for(const a of [-1,1]){
        wheel(s*.773,a*1.15)
        block(tyre,s*.849,.89,a*.62,.022,.036,.145)
        block(c,s*.76,1.16,.24+a*1.23,.08,.62,.093)
      }
      block(tyre,s*.775,1.17,.17,.05,.59,.09)
      block(c,s*.873,1.07,-1.06,.215,.135,.16,.064)
      block(red,s*.688,.885,1.797,.186,.44,.111,.05)
      block(0xffddb9,s*.688,.82,1.86,.16,.066,.018)
      block(0xe2e5df,s*.56,.78,-1.855,.35,.136,.06,.025)
    }
    return bake(x,-.14,z)
  }
  view.contact(street,4.55,-.128,-10,3.4,6.3,.94)
  car(0xd3cfbf,4.55,-10).rotation.y=.08
  // Three-wheel auto at the kerb.
  for(const s of [-1,1]){
    wheel(.524*s,.67,.217)
    block(tyre,.55*s,.974,-.225,.04,.98,.054)
    block(red,.421*s,.576,1.09,.135,.22,.058,.02)
  }
  wheel(0,-.878,.217)
  block(0x276d46,0,.54,.082,1.112,.668,1.982,.15)
  block(tyre,0,.94,.322,1.045,.38,.365,.072)
  block(0xd3a133,0,1.314,.859,1.151,.98,.465,.162)
  block(0xd9a730,0,1.724,0,1.155,.227,2.157,.111)
  block(0x3a4244,0,1.345,1.097,.624,.338,.028,.014)
  block(window,0,1.247,-.906,1.002,.87,.073,.033,-.23)
  block(0xe9bd38,0,.552,1.089,.339,.132,.025)
  bake(4.56,-.14,-16.23,-.08)
  view.contact(street,4.56,-.125,-16.23,2.36,3.8,.84)
  const cab=car(0x797d80,6.48,0)
  for(let i=0;i<2;i++){
    wheel(0,-.65,.286)
    wheel(0,.65,.286)
    block(tyre,0,.55,0,.42,.33,1.18,.145)
    block(i?0x6c2e28:0x323b46,0,.74,-.25,.47,.37,.6,.16)
    block(tyre,0,.815,.324,.42,.14,.872,.06,-.11)
    block(red,0,.81,.77,.27,.11,.07,.024)
    block(0xe3dfd4,0,.672,.795,.26,.12,.032,0,-.2)
    block(steel,0,1.024,-.484,.77,.046,.04)
    for(const s of [-1,1]){
      block(steel,s*.127,.678,-.56,.046,.79,.045,0,.23)
      block(tyre,s*.314,1.121,-.5,.02,.225,.02)
      block(steel,s*.314,1.235,-.5,.144,.091,.048,.023)
    }
    block(steel,.228,.36,.434,.125,.134,.965,.06,-.16)
    bake(3.02,-.01,-8.6-i*1.46,-.91)
  }
  // Sheet metal train, inset windows, doors and a continuous waist stripe.
  for(let j=-1;j<2;j++){
    const z=j*13
    block(0xb5b7b5,0,1.5,z,3.1,3,12.93,.28)
    block(0xa1463e,-1.56,1.04,z,.04,.155,12.83)
    for(let k=-4;k<=4;k++){
      if(Math.abs(k)===3)block(0x818789,-1.56,1.33,z+k*1.38,.035,2.52,1.34)
      block(window,-1.589,1.78,z+k*1.38,.06,1,1.15,.029)
    }
  }
  const metro=bake(9,8.65,-6)
  // Scattered dry leaves stay outside the guided walking strip.
  for(let j=0;j<190;j++){
    const side=j%2?-1:1
    const x=side*(2.13+.94*Math.abs(Math.sin(j*72.49)))
    const z=-8+10*Math.sin(j*43.89)
    part(new T.CircleGeometry(.026+.014*Math.sin(j),5),j%3?0x8b7748:0x827f4e,x,.007,z,-Math.PI/2,0)
  }
  bake(0,0,0)
  // Wheels, door hardware, stacked cups and a steel kettle with a loop handle.
  for(const s of [-1,1]){
    for(const z of [-.38,.38])part(new T.CylinderGeometry(.114,.114,.068,16),tyre,s*.93,.115,z,0,Math.PI/2)
    block(0x535351,s*1.11,.59,.57,.038,.82,.04)
    block(steel,s*.074,.61,.565,.02,.14,.05)
    for(const y of [.3,.86])block(steel,s*1.042,y,.565,.109,.051,.04)
  }
  block(0x454640,0,.186,0,2.32,.087,1.11)
  for(let i=0;i<11;i++)part(new T.CylinderGeometry(.057,.042,.09,16),0xe9e5d6,.7,1.119+i*.018,.166)
  part(new T.SphereGeometry(.143,20,16),steel,-.068,1.197,.19)
  part(new T.TorusGeometry(.127,.014,8,24),tyre,-.068,1.326,.19)
  part(new T.CylinderGeometry(.027,.055,.196,14),steel,.093,1.228,.19,0,-.86)
  bake(-2.2,0,-7)
  const tea=view.add(new T.CylinderGeometry(.041,.03,.091,20),new T.MeshStandardMaterial({color:0xeae4d4}))
  tea.visible=false
  const crowd:Person[]=[]
  let disposed=false
  function populate(){
    for(const look of ['neha','navy','rose'] as const){
      void loadLook(look).then(person=>{
        if(disposed)return
        view.actor(person)
        street.add(person.root)
        person.root.scale.x*=-1
        crowd.push(person)
      }).catch(()=>{})
    }
  }
  function tick(t:number,dt:number){
    cab.position.z=5-(t*4.6+12)%38
    metro.position.z=22-(t*7+16)%82
    for(const p of crowd){
      if(p.look==='neha'){
        p.root.position.set(-1.23,0,-5.72)
        p.root.rotation.y=-2.24
        p.update(dt,'Idle')
        p.bend('LeftArm',-.31)
        p.bend('LeftForeArm',-1.38)
        tea.visible=street.visible
        tea.position.copy(p.hand('Left')!)
        tea.position.y+=.042
      }else{
        const left=p.look==='navy'
        p.root.position.set(left?1.78:1.08,0,-8-((t*.94+(left?2:5))%10))
        p.root.rotation.y=Math.PI
        p.update(dt,'Walk')
      }
    }
  }
  return {populate,tick,dispose:()=>{disposed=true}}
}
