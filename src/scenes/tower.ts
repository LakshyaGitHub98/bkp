import { desks } from '../core/rush'
import { BoxGeometry, Color, Fog, MeshBasicMaterial, RingGeometry, Vector3 } from 'three'
import { locations, type Place } from '../content/night-shift'
import type { Speaker } from '../content/sound'
import type { NightShift } from '../core/night-shift'
import { stage } from './stage'
import { building } from './office'
import { loadLook, loadPerson } from './cast'
import { officeCast } from './office-cast'
import { hoodieLoan } from './hoodie'
import { epilogue, type Finale } from './epilogue'
import { boardroom } from './boardroom'
import { basement, details } from './tower-props'

const staff: [Speaker,number,Place][] = [
  ['Neha',2,'pantry'],['Sharma',6,'reception'],['Rocky',3,'stage'],
  ['Priya',5,'log'],['Khanna',1,'cabin'],
]
export async function tower(canvas: HTMLCanvasElement, game: NightShift) {
  const [office,night,neha]=await Promise.all([loadPerson(0),loadLook('night'),loadPerson(2)])
  const view = stage(canvas,54,true)
  view.scene.background = new Color(0xd6dce1)
  view.scene.fog = new Fog(0xe1e4e6,14,53)
  view.room(building())
  for(const {x,z} of desks)view.contact(view.scene,x,.031,-z,6.3,4.4,.85)
  const terrace = boardroom(true)
  for (let i=0;i<terrace.vertices.length;i+=6) terrace.vertices[i+1]! += 15
  view.room(terrace)
  view.room(basement())
  const props = details(view)
  const background=officeCast(view)
  const loan=hoodieLoan(view,game.index>0)
  const ending=epilogue(view)
  view.actor(office)
  view.actor(night)
  view.actor(neha)
  let destroyed = false
  const team = new Map<Speaker,typeof office>([['Neha',neha]])
  const loading = new Set<Speaker>()
  const marker = view.add(new RingGeometry(.48,.55,36),new MeshBasicMaterial({color:0xffcd58}))
  marker.rotation.x = -Math.PI/2
  const file=view.add(new BoxGeometry(.32,.05,.42),new MeshBasicMaterial({color:0xfcb543}))
  let throwTime=0
  const point = new Vector3()
  function draw(dt:number, moving:boolean, speaking?:string, talking=false, finale:Finale='office') {
    const {x,z,yaw,target,task} = game
    const late=task.chapter===3 && task.place==='exit'
    const hero=late?night:office
    const finaleReady=ending.draw(finale,dt)
    office.root.visible=!late && !finaleReady
    night.root.visible=late && !finaleReady
    canvas.dataset.look=finaleReady?finale:hero.look
    const confrontation=finale==='office' && task.place==='stage' && !!speaking
    throwTime=confrontation?throwTime+dt:0
    file.visible=confrontation && throwTime>1.15
    const toss=Math.min(1,Math.max(0,(throwTime-1.15)/.58))
    const height = talking && game.near ? task.place==='terrace' ? 15 : task.place==='server' ? 30 : 0 : 0
    const roof = height>0
    background.draw(dt,x,z,roof||finaleReady,confrontation)
    loan.chair.visible=!roof&&!finaleReady
    loan.hoodie.visible=loan.chair.visible&&!late
    if(finaleReady){
      marker.visible=false
      file.visible=false
      for(const person of team.values())person.root.visible=false
      props()
      view.draw()
      return point.set(0,0,2)
    }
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
      const visible = (game.index===0 && name==='Neha') || approaching || (confrontation && distance<8) || (roof ? name===focus : distance<7 && (nx-x)*dx+(nz-z)*dz > -1.3)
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
      person.update(dt,approaching?(throwTime<1.1?'Walk':'Argue'):talkingNow?'Talk':distance<2.5 && !talking && name!=='Neha'?'Wave':'Idle',talkingNow)
      if (name==='Neha' && task.place==='pantry') {
        person.bend('LeftArm',-.35)
        person.bend('LeftForeArm',-1.3-.4*Math.sin(game.time*2))
      }
    }
    const active=(name:Speaker)=>team.get(name)?.root.visible ? team.get(name) : undefined
    props(task.place==='pantry'?active('Neha'):undefined,task.chapter===2 || task.chapter===3 ? active('Rocky'):undefined)
    const giving=loan.update(dt,hero,neha,game.index===0 && speaking==='Neha' && game.near)
    view.camera.near = roof ? .1 : 2.02
    if(giving && game.distance<4){
      marker.visible=false
      const mid=(x+2.25)/2
      const distance=Math.max(3.2,(Math.abs(x-2.25)+.76)/view.camera.aspect)
      view.camera.near=.12
      view.camera.position.set(mid+.5,1.62,Math.max(-z,-3)+distance)
      view.camera.lookAt(mid,1,-(z+3)/2)
    }else if (roof) {
      view.camera.position.set(0,height+1.4,4.3)
      view.camera.lookAt(0,height+1,0)
    } else if (closeup) {
      view.camera.near = 1.1
      view.camera.position.set(x-dx*.65+dz*.65,1.67,-z+dz*.65+dx*.65)
      view.camera.lookAt(tx,1.18,-tz)
    } else {
      view.camera.position.set(x-3.06*dx,1.69,-z+3.06*dz)
      view.camera.lookAt(x+dx*2,1.11,-z-dz*2)
    }
    view.draw()
    return point.set(target.x,2.08,-target.z).project(view.camera)
  }
  return {draw,destroy:()=>{destroyed=true;background.dispose();ending.dispose();view.destroy()}}
}
