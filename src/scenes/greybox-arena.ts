import * as T from 'three'
import { props, type KhannaFight } from '../core/khanna'
import balance from '../content/balance.json'
import { stage } from './stage'
import { boardroom } from './boardroom'
import { loadLook, loadPerson } from './cast'
import { officeProp } from './fight-props'

const rules = balance.khanna
const clamp = (value: number) => Math.min(1, Math.max(0, value))

export async function greyboxArena(canvas: HTMLCanvasElement, rocky = false) {
  const [arjun, khanna, neha, internA, internB] = await Promise.all([
    loadPerson(0), loadPerson(rocky ? 3 : 1), loadPerson(2), loadLook('denim'), loadLook('golu'),
  ])
  const view = stage(canvas, 42, true)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  view.scene.background = new T.Color(0xd6dce1)
  view.room(boardroom(rocky))
  for (const person of [arjun, khanna, neha, internA, internB]) view.actor(person)
  function halo(color: number) {
    const mesh = view.add(new T.RingGeometry(.39,.42,48), new T.MeshBasicMaterial({color}))
    mesh.rotation.x = -Math.PI / 2
    return mesh
  }
  const carpet = view.add(new T.BoxGeometry(7.8,.015,6.55),new T.MeshStandardMaterial({color:0x344958}))
  view.surface.finish(carpet.material as T.MeshStandardMaterial,3,2)
  carpet.position.y = .004
  for (let i = -3; i <= 3; i++) {
    const seam = view.add(new T.BoxGeometry(.009,.002,6.55),new T.MeshBasicMaterial({color:0x476072}))
    seam.position.set(i,.012,0)
  }
  const heroRing = halo(0x68f7df)
  const bossRing = halo(0xfa7751)
  const wave = halo(0xffe58c)
  const objects = (rocky ? [] : props).map(key => ({key, mesh:officeProp(view,key), ring:halo(0xe9bb68)}))
  const chair = officeProp(view,'chair')
  const laptop = officeProp(view,'laptop')
  const paper = Array.from({length:12}, () => view.add(new T.PlaneGeometry(.12,.18),
    new T.MeshBasicMaterial({color:0xfff5db,side:T.DoubleSide})))
  const mist = Array.from({length:7}, () => view.add(new T.SphereGeometry(.33,10,8),
    new T.MeshBasicMaterial({color:0xe6ffff,transparent:true,opacity:.32,depthWrite:false})))
  let lastTime = 0
  let lastBossX = 0
  let lastBossZ = 0
  let lastFrame = performance.now()
  let previousX = 0
  let previousZ = 0
  function draw(fight: KhannaFight) {
    const now = performance.now()
    const presenting = fight.transitionMs>0 || fight.finishing
    const dt = Math.min(.1,(presenting ? now-lastFrame : fight.time-lastTime)/1000)
    lastFrame = now
    lastTime = fight.time
    const player = fight.player
    const boss = fight.bossPosition
    const dx = boss.x-player.x
    const dz = boss.z-player.z
    const angle = Math.atan2(dx,dz)
    const age = fight.time - (fight.impact?.time ?? -Infinity)
    const reaction = presenting ? 1 : clamp(age / rules.reactionMs)
    const recoil = Math.sin((.15 + .85*reaction)*Math.PI)
    const finish = fight.finishProgress
    const fall = clamp((finish-.42)*2.5)
    const lunge = fight.finishing ? Math.sin(Math.PI*clamp(finish*1.2)) : presenting ? 0 : fight.attackProgress
    const advance = clamp((fight.distance-.78)/Math.max(.1,fight.distance))*lunge
    const guard = Number(fight.blocking || fight.parrying)
    const kick = !presenting && fight.attackMove === 'kick'
    const hurt = fight.impact?.kind === 'hit' ? recoil : 0
    const punch = kick ? 0 : lunge
    const moving = Math.hypot(player.x-previousX,player.z-previousZ) > .001
    previousX = player.x
    previousZ = player.z
    const tell = fight.tellProgress
    const thrown = Math.sin(fight.throwProgress*Math.PI)
    const bossWalking = Math.hypot(lastBossX-boss.x,lastBossZ-boss.z) > .001
    lastBossX = boss.x
    lastBossZ = boss.z
    const stagger = fight.finishing ? 0 : fight.impact?.damage ? recoil : 0

    arjun.root.position.set(player.x+dx*advance, fight.dodging ? -.24 : 0,player.z+dz*advance)
    arjun.root.rotation.set(0,angle,0)
    arjun.update(dt, moving && !fight.dodging ? 'Walk' : 'Idle',false,true)
    arjun.bend('Spine', .14 + punch*.28 - hurt*.54 + Number(fight.dodging)*.68,0,-punch*.42)
    arjun.bend('RightArm', -.68 - punch*.96 - guard*.46 - Number(fight.grabbed)*.86)
    arjun.bend('RightForeArm', -1.47 - guard*.4 + punch*1.4)
    arjun.bend('LeftArm', -.62 - guard*.55 - Number(fight.grabbed)*.98)
    arjun.bend('LeftForeArm', -1.54 - guard*.3)
    arjun.bend('RightUpLeg', -.22 - (kick ? 1.37 : .2)*lunge)
    arjun.bend('RightLeg', .32 - (kick ? .27*lunge : 0))
    khanna.root.position.set(boss.x + Math.sin(angle)*stagger*.18, thrown*.6 + fall*.26,boss.z)
    khanna.root.rotation.set(-fall*1.53, angle + Math.PI, thrown*1.12,'YXZ')
    khanna.update(dt, bossWalking && !thrown ? 'Walk' : 'Idle',tell>.5,true)
    khanna.bend('Spine', .16 + .2*tell - .5*stagger + Number(fight.stunned && !presenting)*.36)
    khanna.bend('RightArm', -.6 - tell*1.41)
    khanna.bend('RightForeArm', -1.55 + tell*1.15)
    khanna.bend('LeftArm', -.42 - tell*.95)
    khanna.bend('LeftForeArm', -1.63)
    heroRing.position.set(player.x,.025,player.z)
    bossRing.visible = !fight.finishing
    bossRing.position.set(boss.x,.025,boss.z)
    bossRing.scale.setScalar(1+tell*.36)
    wave.visible = fight.threat==='wave' && fight.warning || fight.impact?.kind==='reply' && reaction<1
    wave.position.copy(wave.visible && fight.warning ? bossRing.position : heroRing.position)
    wave.scale.setScalar((fight.warning ? tell*fight.reach : reaction*rules.replyRadius)/.42)

    const midX = (player.x+boss.x)/2
    const midZ = (player.z+boss.z)/2
    for (const [i, ally] of [internA,internB,neha].entries()) {
      const isNeha = ally === neha
      ally.root.visible = isNeha ? fight.round===3 : fight.interns
      if (!ally.root.visible) continue
      const sign = i === 0 ? -1 : 1
      ally.root.position.set(midX+(isNeha ? 0 : sign*(1.05-tell*.53)),0,midZ-1.95)
      ally.update(dt,isNeha ? 'Talk' : 'Argue',isNeha && fight.transitionMs>0)
    }
    for (const {key,mesh,ring} of objects) {
      const pos = rules.props[key]
      const active = fight.held === key
      const flying = fight.impact?.kind===key && reaction<1
      ring.visible = !fight.used.has(key)
      ring.position.set(pos.x,.018,pos.z)
      mesh.visible = active || flying || (ring.visible && (pos.z <= player.z || Math.abs(pos.x-player.x)>.46))
      mesh.scale.setScalar(active || flying ? .76 : 1)
      mesh.position.set(pos.x,0,pos.z)
      if (active) mesh.position.copy(arjun.hand() ?? arjun.root.position)
      if (flying) {
        mesh.position.set(player.x+dx*reaction,1+Math.sin(reaction*Math.PI)*.54,player.z+dz*reaction)
        mesh.rotation.z = reaction*5
      }
    }
    for (const [key,mesh] of [['chair',chair],['laptop',laptop]] as const) {
      mesh.visible = !rocky && fight.warning && fight.threat===key
      const flight = clamp((tell-.55)/.45)
      mesh.position.set(boss.x-dx*flight,.65+Math.sin(flight*Math.PI)*.5,boss.z-dz*flight+.14)
      mesh.rotation.set(.24,tell*6,.2)
    }
    mist.forEach((cloud,i)=>{
      cloud.visible = fight.fog
      cloud.position.set(boss.x+Math.cos(i)*.6,.52+i*.15,boss.z+Math.sin(i)*.5)
    })
    paper.forEach((sheet,i)=>{
      sheet.visible = !reduced.matches && (fight.finishing || reaction<1 && !!fight.impact?.damage)
      const t = fight.finishing ? fall : reaction
      sheet.position.set(boss.x+Math.cos(i*4)*t*1.2,1.25+Math.sin(t*Math.PI)*.7-t*t+.28*Math.sin(i),boss.z+Math.sin(i*4)*t)
      sheet.rotation.set(t*i,i*.83,t*6)
    })
    const aspect = canvas.clientWidth / Math.max(1,canvas.clientHeight)
    const distance = Math.max(3.9,(Math.abs(dx)+1.6)/(.73*aspect)+Math.abs(dz)*.55)
    const shake = reduced.matches || !Number.isFinite(age) ? 0 : recoil*Math.sin(age*.14)*.053
    const push = reduced.matches ? 0 : .6*Math.sin(Math.PI*finish)
    const cut = fight.transitionMs && !reduced.matches ? Math.sin(fight.transitionProgress*Math.PI) : 0
    const focus = cut*(fight.round===3 ? 1 : .35)
    const center = midX+Math.sin(angle)*fall*.58
    view.camera.position.set(center+shake,2.26+Math.abs(dz)*.54+shake,midZ+distance-push+fall*.7-focus*2.9)
    view.camera.lookAt(center,.91+focus*.37-fall*.35,midZ-focus*1.95)
    view.draw()
  }
  return {draw,destroy:view.destroy}
}
