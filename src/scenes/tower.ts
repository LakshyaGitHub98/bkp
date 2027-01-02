import { BoxGeometry, Color, Fog, MeshBasicMaterial, RingGeometry, Vector3 } from 'three'
import { locations, type Place } from '../content/night-shift'
import type { Speaker } from '../content/sound'
import type { NightShift } from '../core/night-shift'
import { stage } from './stage'
import { building } from './office'
import { loadPerson } from './cast'
import { boardroom } from './boardroom'
import { basement, details } from './tower-props'

const staff: [Speaker,number,Place][] = [
  ['Neha',2,'pantry'],['Sharma',4,'reception'],['Rocky',3,'stage'],
  ['Priya',5,'log'],['Khanna',1,'cabin'],
]
export async function tower(canvas: HTMLCanvasElement, game: NightShift) {
  const hero = await loadPerson(0)
  const view = stage(canvas,54,true)
  view.scene.background = new Color(0xf6c592)
  view.scene.fog = new Fog(0xf1c398,10,38)
  view.room(building())
  const terrace = boardroom(true)
  for (let i=0;i<terrace.vertices.length;i+=6) terrace.vertices[i+1]! += 15
  view.room(terrace)
  view.room(basement())
  const props = details(view)
  view.actor(hero)
  let destroyed = false
  const team = new Map<Speaker,typeof hero>()
  const loading = new Set<Speaker>()
  const marker = view.add(new RingGeometry(.48,.55,36),new MeshBasicMaterial({color:0xffcd58}))
  marker.rotation.x = -Math.PI/2
  const file=view.add(new BoxGeometry(.32,.05,.42),new MeshBasicMaterial({color:0xfcb543}))
  let throwTime=0
  const point = new Vector3()
  function draw(dt:number, moving:boolean, speaking?:string, talking=false) {
    const {x,z,yaw,target,task} = game
    const confrontation=task.place==='stage' && !!speaking
    throwTime=confrontation?throwTime+dt:0
    file.visible=confrontation && throwTime>1.15
    const toss=Math.min(1,Math.max(0,(throwTime-1.15)/.58))
    const height = talking && game.near ? task.place==='terrace' ? 15 : task.place==='server' ? 30 : 0 : 0
    const roof = height>0
    const focus = task.place==='terrace' && task.chapter===5 ? 'Neha' : task.place==='stage' ? 'Khanna' : 'Rocky'
    const closeup = talking && !!speaking && !roof
    const nearby = game.coworker
    const [tx,tz] = nearby && !game.near ? locations[nearby] : [target.x,target.z]
    const direction = closeup ? Math.atan2(tx-x,tz-z) : yaw
    const dx = Math.sin(direction)
    const dz = Math.cos(direction)
    hero.root.position.set(roof ? -.82 : x,height,roof ? 0 : -z)
    hero.root.rotation.y = roof ? Math.PI/2 : Math.PI-(closeup ? direction : game.facing)
    hero.update(dt,moving ? game.pace===2?'Run':'Walk':'Idle',speaking==='Arjun')
    marker.visible = !talking
    marker.position.set(target.x,.05,-target.z)
    marker.scale.setScalar(1+.09*Math.sin(game.time*4))
    for (const [name,id,place] of staff) {
      const visiting = ((task.place==='terrace' || task.place==='stage' || task.place==='server') && focus===name)
        || (task.place==='cabin' && task.chapter===2 && name==='Rocky')
      const [nx,nz] = locations[visiting ? task.place : place]
      const distance = Math.hypot(nx-x,nz-z)
      const approaching=confrontation && name==='Khanna'
      const person = team.get(name)
      const visible = approaching || (confrontation && distance<8) || (roof ? name===focus : distance<7 && (nx-x)*dx+(nz-z)*dz > -1.3)
      if (!person) {
        if (visible && !loading.has(name)) {
          loading.add(name)
          void loadPerson(id).then(model=>{
            if (destroyed) return
            view.actor(model)
            team.set(name,model)
          }).catch(()=>loading.delete(name))
        }
        continue
      }
      person.root.visible = visible
      if (!visible) continue
      const offset = visiting && task.place==='stage' || task.place==='cabin' && task.chapter===2 && name==='Khanna' ? 1 : 0
      person.root.position.set(roof ? .82 : nx+offset,height,roof ? 0 : -nz)
      person.root.rotation.y = roof ? -Math.PI/2 : Math.atan2(x-nx-offset,nz-z)
      if(approaching){
        person.root.position.z-=Math.max(0,1.9-throwTime*1.7)
        person.root.rotation.y=Math.atan2(x-person.root.position.x,-z-person.root.position.z)
        file.position.lerpVectors(person.root.position,hero.root.position,toss*.83)
        file.position.y=1.28*(1-toss)+2.6*toss*(1-toss)+.08
        file.rotation.set(.2*(1-toss),toss*4,Math.PI*2*toss)
      }else if(confrontation){
        person.root.rotation.y=Math.atan2(target.x+1-nx,nz-target.z)
      }
      const talkingNow = speaking===name
      person.update(dt,approaching?(throwTime<1.1?'Walk':'Argue'):talkingNow?'Talk':distance<2.5 && !talking?'Wave':'Idle',talkingNow)
      if (name==='Neha' && task.place==='pantry') {
        person.bend('LeftArm',-.35)
        person.bend('LeftForeArm',-1.3-.4*Math.sin(game.time*2))
      }
    }
    const active=(name:Speaker)=>team.get(name)?.root.visible ? team.get(name) : undefined
    props(task.place==='pantry'?active('Neha'):undefined,task.chapter===2 || task.chapter===3 ? active('Rocky'):undefined)
    view.camera.near = roof ? .1 : 2.2
    if (roof) {
      view.camera.position.set(0,height+1.4,4.3)
      view.camera.lookAt(0,height+1,0)
    } else if (closeup) {
      view.camera.near = 1.1
      view.camera.position.set(x-dx*.65+dz*.65,1.67,-z+dz*.65+dx*.65)
      view.camera.lookAt(tx,1.18,-tz)
    } else {
      view.camera.position.set(x-3.5*dx,2.7,-z+3.5*dz)
      view.camera.lookAt(x+dx*2,1,-z-dz*2)
    }
    view.draw()
    return point.set(target.x,2.08,-target.z).project(view.camera)
  }
  return {draw,destroy:()=>{destroyed=true;view.destroy()}}
}
