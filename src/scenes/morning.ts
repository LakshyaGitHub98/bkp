import { cartPaint } from './finishes'
import { commute } from './commute'
import { hoodieLoan } from './hoodie'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { locator } from './locator'
import * as T from 'three'
import { morning as copy } from '../content/morning'
import { sfx, startSound, stopVoice, verdictVoice, volumeControl } from '../services/game-sound'
import { loadLook } from './cast'
import { stage } from './stage'
import './morning.css'

export async function morning(root:HTMLElement, enter:()=>void) {
  const page=document.createElement('section')
  page.className='morning title'
  page.innerHTML=`<canvas aria-label="Arjun's PG"></canvas>
    <header><small>${copy.city}</small><h1>${copy.title}<br><em>${copy.name}</em></h1>
    <button disabled class="play">${copy.start} <span aria-hidden="true">▶︎</span></button></header>
    <div class="journey" hidden><div class="objective"><small></small><strong></strong></div>
    <button class="skip" hidden>${copy.skip}</button><div class="stick" aria-label="Move"><i></i></div>
    <button class="advance">${copy.guide}</button><output aria-live="polite"></output></div>`
  root.replaceChildren(page)
  document.body.classList.add('at-title')
  const canvas=page.querySelector('canvas')!
  const [pg,ssb,office]=await Promise.all([loadLook('pg'),loadLook('ssb'),loadLook('office')])
  let hero=pg
  const view=stage(canvas,52,true)
  const journey=page.querySelector<HTMLElement>('.journey')!
  const play=page.querySelector<HTMLButtonElement>('.play')!
  const advance=page.querySelector<HTMLButtonElement>('.advance')!
  const skip=page.querySelector<HTMLButtonElement>('.skip')!
  const caption=page.querySelector('output')!
  const stick=page.querySelector<HTMLElement>('.stick')!
  const knob=stick.querySelector('i')!
  const locate=locator(stick)
  journey.append(volumeControl())
  for(const actor of [pg,ssb,office]){view.actor(actor);actor.root.visible=actor===pg}
  const room=new T.Group(), field=new T.Group(), street=new T.Group()
  const sets=[room,field,street]
  view.scene.add(...sets)
  const sun=new T.PointLight(0xfff6df,14,8)
  sun.position.set(-2,2,-4)
  room.add(sun)
  const cube=new T.BoxGeometry()
  const palette=new Map<number,T.MeshStandardMaterial>()
  function box(parent:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,color:number) {
    if(!palette.has(color)){
      const material=new T.MeshStandardMaterial({color,roughness:.85})
      if(color===0xfaffff)material.emissive.setHex(0xb1c2d5)
      else if(color===0xeef6ff)view.surface.finish(material,0,9)
      else if(color===0xfdfcfb)view.surface.finish(material,1,3)
      else if(color===wood||color===0x66341f)view.surface.finish(material,2,1.5)
      else if(Math.max(w,h,d)>2)view.surface.finish(material,3,2)
      palette.set(color,material)
    }
    const bedding=parent===room && x< -2 && y>.6 && y<.82
    const obj=view.add(bedding?new RoundedBoxGeometry(1,1,1,3,.12):cube,palette.get(color)!)
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
    obj.receiveShadow=true
    obj.castShadow=h>.3&&h<3&&w<4
    parent.add(obj)
    return obj
  }
  const textures:T.CanvasTexture[]=[]
  function sign(parent:T.Group,x:number,y:number,z:number,w:number,h:number,text:string,bg:string,ink:string) {
    const surface=document.createElement('canvas')
    surface.width=640
    surface.height=160
    const ctx=surface.getContext('2d')!
    ctx.fillStyle=bg
    ctx.fillRect(0,0,640,160)
    ctx.fillStyle=ink
    ctx.font='900 96px sans-serif'
    ctx.textAlign='center'
    ctx.fillText(text,320,115,590)
    const map=new T.CanvasTexture(surface)
    map.colorSpace=T.SRGBColorSpace
    textures.push(map)
    const panel=view.add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    parent.add(panel)
    panel.position.set(x,y,z)
    if(parent===street)panel.scale.x=-1
    return panel
  }
  const wood=0xb1947e, gold=0xb39455, teal=0xb0b8af, cream=0xf1eee2
  // Leave the central corridor clear all the way to the door.
  for(let i=0;i<19;i++)box(room,0,-.06,3-i*.51,7,.12,.505,wood)
  for(const side of [-1,1])box(room,side*3.46,1.75,-1,.1,3.5,11,teal)
  box(room,0,3.52,-1,7,.1,11,cream)
  box(room,0,1.75,-6.25,7,3.5,.16,0xccc9bb)
  box(room,0,.09,-6.1,7,.18,.08,wood)
  box(room,0,1.23,-6.07,1.62,2.5,.16,cream)
  box(room,0,1.18,-5.96,1.43,2.36,.12,wood)
  for(const y of [.57,1.72])box(room,0,y,-5.87,1.17,.93,.08,0x66341f)
  box(room,.53,1.1,-5.76,.16,.07,.18,gold)
  sign(room,0,1.85,-5.8,.54,.23,'14','#102d31','#ffd88e')
  box(room,0,.015,-4.75,1.7,.03,.89,teal)
  for(let i=0;i<3;i++)box(room,0,.034,-4.46-i*.26,1.55,.01,.035,gold)
  // Grilled window, curtains and a narrow city skyline in morning haze.
  box(room,-2.08,1.98,-6,2.06,1.88,.14,0xfaffff)
  for(let i=0;i<10;i++){
    const h=.18+(i*7%5)*.1
    box(room,-2.95+i*.19,1.09+h/2,-5.89,.18,h,.04,0x9ba4a5)
  }
  for(let i=0;i<5;i++)box(room,-3+i*.46,1.97,-5.8,.035,1.9,.06,wood)
  for(const y of [1.04,1.98,2.92])box(room,-2.08,y,-5.75,2.18,.07,.14,wood)
  for(let i=0;i<5;i++)box(room,-3.27+i*.105,1.87,-5.6-i%2*.06,.13,2.34,.12,i%2?0x68777c:0x819093)
  box(room,-2.1,.27,-2.92,1.63,.54,3.45,wood)
  box(room,-2.1,.62,-2.92,1.65,.22,3.4,cream)
  box(room,-2.1,.78,-4.13,1.23,.18,.63,0xffeee1)
  box(room,-2.08,.77,-2.39,1.72,.13,2.33,0x485968)
  for(let i=0;i<4;i++)box(room,-2.08,.84,-3.4+i*.12,1.72,.02,.05,0x919c9c)
  box(room,2.25,.83,-3.45,2.1,.13,1.04,wood)
  for(const x of [1.35,3.15])box(room,x,.4,-3.45,.13,.84,.86,wood)
  for(let i=0;i<5;i++)box(room,2.84,.94+i*.085,-3.4,.56,.08,.48,[gold,teal,cream][i%3]!).rotation.y=i*.13
  box(room,1.68,1.09,-3.23,.68,.4,.35,0x142026)
  const clock=sign(room,1.68,1.09,-3.04,.61,.27,copy.alarm,'#201c20','#ff6144')
  for(let i=0;i<3;i++)box(room,1.94+i*.36,2.12,-6,.28,.45,.1,cream).rotation.z=.11*i
  box(room,2.25,2.24,-6.08,1.62,1.08,.07,0x936c52)
  view.contact(room,-2.1,.012,-2.92,3.6,5.8,.84)
  view.contact(room,2.2,.012,-3.45,3.8,2.7,.69)
  // Phone, charger, stationery and a notebook beside the alarm.
  box(room,2.23,.914,-3.2,.17,.025,.31,0x292b2f).rotation.y=.21
  box(room,2.23,.929,-3.2,.15,.006,.274,0x3e454a).rotation.y=.21
  const wire=new T.CatmullRomCurve3([new T.Vector3(2.2,.912,-3.36),new T.Vector3(2.1,.91,-3.63),new T.Vector3(2.47,.91,-3.91),new T.Vector3(2.43,.38,-4.12)])
  room.add(view.add(new T.TubeGeometry(wire,28,.008,6),new T.MeshStandardMaterial({color:0xebe8e3})))
  for(let i=0;i<3;i++){
    box(room,1.94+i*.36,2.31,-5.93,.025,.026,.029,0x7d342e)
    for(let j=0;j<6;j++)box(room,1.93+i*.36,2.23-j*.043,-5.935,.19-j*.013,.009,.01,0x898680)
  }
  const fan=new T.Group()
  room.add(fan)
  fan.position.set(0,3.09,-3.13)
  box(fan,0,.18,0,.14,.42,.14,wood)
  for(let i=0;i<3;i++){
    const blade=new T.Group()
    fan.add(blade)
    blade.rotation.y=i*2*Math.PI/3
    box(blade,.53,0,0,1.05,.045,.15,wood)
  }
  box(field,0,-.07,-9,90,.12,60,0x8a935e)
  box(field,0,0,-9,6,.04,34,0xaf6954)
  for(let i=-3;i<=3;i++)box(field,i,.025,-9,.04,.015,34,cream)
  box(field,0,.04,-14,6,.02,.32,0xffffff)
  for(const side of [-1,1]){
    box(field,side*3,1.9,-14,.16,3.8,.16,cream)
    for(let i=0;i<10;i++){
      box(field,side*3.4,.27,-i*2,.3,.54,.3,i%2?cream:gold)
      view.tree(field,side*(6+i%3),0,4-i*4,5+i%4)
    }
  }
  for(const s of [-1,1]){
    box(field,s*16,.87,-6,.22,1.76,49,0xb4aa97)
    for(const end of [-28,12]){
      for(let n=0;n<5;n++)view.tree(field,s*(n*4+1.5),0,end+n%2,5+Math.cos(n*3+s))
      box(field,s*8,.6,end,16,1.2,.23,0xb4aa97)
    }
  }
  sign(field,0,3.2,-14,6,1,copy.finish,'#234535','#fff4cd')
  street.scale.x=-1
  const traffic=commute(view,street)
  const carried=hoodieLoan(view,false)
  carried.chair.visible=false
  carried.hoodie.visible=false
  box(street,-5.91,-.14,-10,4.65,.26,46,0x79775c)
  box(street,22,-.23,-10,20,.18,46,0x827f77)
  // The walking strip runs alongside the elevated metro.
  box(street,0,-.1,-9,7.2,.2,46,0xfdfcfb)
  box(street,8,-.24,-9,9,.2,46,0x88898b)
  for(let i=0;i<19;i++){
    const z=4-i*1.6
    box(street,3.6,-.04,z,.25,.23,1.58,i%2?0x565553:0xe6e3dd)
    box(street,7.4,-.132,z,.11,.01,.78,cream)
    box(street,-4.1,1,z,.08,2,.055,0x414649)
  }
  for(const y of [.14,.96,1.96])box(street,-4.1,y,-10,.12,.075,30,0x414649)
  for(let i=0;i<5;i++){
    const z=3-i*8
    box(street,9,3.6,z,1.3,7.4,1.6,0xc2bdb6)
    box(street,9,6.4,z,3.8,1.4,1.9,0xbfbdb5)
    box(street,-12,5,z,10,12+i%3*3,7.95,0xeef6ff)
    box(street,33,4,z,10,10+i%3*4,7.95,0xeef6ff)
    view.tree(street,-4.9,0,z,7+i%3)
    if(i%2===0)view.tree(street,13,-.13,z-2,7+i*.6)
  }
  // Keep the road open under the viaduct, with an actual horizon past the gate.
  for(let i=0;i<7;i++){
    const h=10+6*Math.sin(i*4.8)
    box(street,4+i*4,h/2,-31-i%3*2,4.2,h,4,0xeef6ff)
    view.tree(street,4+i*3,-.14,-23-i%2,5+i%3)
  }
  box(street,7.6,-.04,-21,9,.2,.28,0xbdb4aa)
  for(const y of [7.5,8.68])box(street,9,y,-11,5,1,55,0xd0cfca)
  box(street,9,8.03,-11,4.8,.28,55,0x777774)
  const paint=cartPaint()
  textures.push(paint)
  const cart=view.add(new T.BoxGeometry(2.28,.82,1.1),new T.MeshStandardMaterial({
    map:paint,roughness:.72,metalness:.09,bumpMap:paint,bumpScale:.002,
  }))
  street.add(cart)
  cart.position.set(-2.2,.604,-7)
  cart.castShadow=cart.receiveShadow=true
  view.contact(street,-2.2,.008,-7,4.8,3.2,.93)
  view.contact(street,-2.2,.009,-7,3.3,2.1,.96)
  box(street,-2.2,1.04,-7,2.48,.062,1.24,0x89867e)
  for(const x of [-3.31,-1.09])box(street,x,1.26,-7,.055,2.73,.055,wood)
  const tarp=new T.PlaneGeometry(2.95,2.98,48,16)
  const cloth=tarp.attributes.position!
  for(let i=0;i<cloth.count;i++){
    const u=cloth.getX(i),v=cloth.getY(i)
    const sag=.095*u*u+.028*Math.sin(u*11+v)+.012*Math.sin(u*19-2*v)-.07*u
    cloth.setXYZ(i,u,v,sag-.22*Math.max(0,Math.abs(v)-1.19)*3)
  }
  tarp.computeVertexNormals()
  const cover=view.add(tarp,new T.MeshStandardMaterial({side:T.DoubleSide,color:0x22618a,roughness:.67,bumpMap:view.surface.map("tile3"),bumpScale:.009}))
  cover.rotation.x=-Math.PI/2
  cover.position.set(-2.2,2.52,-7.4)
  cover.castShadow=true
  street.add(cover)
  sign(street,-2.83,.81,-6.438,.44,.14,copy.sign,'#d5c6aa','#54372b').rotation.z=.046
  for(const side of [-1,1]){
    const pole=-2.2+side*1.11
    for(let j=0;j<4;j++){
      const knot=view.add(new T.TorusGeometry(.049,.009,6,12),new T.MeshStandardMaterial({color:0xa09274}))
      street.add(knot)
      knot.position.set(pole,2.46+j*.019,-7)
      knot.rotation.x=1.57+side*j*.02
    }
  }
  function vessel(x:number,y:number,z:number,r:number,h:number,color:number){
    const cup=view.add(new T.CylinderGeometry(r,r*.84,h,20),new T.MeshStandardMaterial({color}))
    cup.position.set(x,y,z)
    street.add(cup)
  }
  for(let i=0;i<6;i++)vessel(-1.3-i*.16,1.136,-6.55,.055,.13,0xf4e8d8)
  for(let i=0;i<3;i++)vessel(-1.38,1.24,-6.84-i*.27,.115,.34,0x94897c)
  vessel(-2.7,1.187,-6.76,.191,.234,0x242629)
  vessel(-2.7,1.41,-6.76,.208,.222,0x6e6558)
  vessel(-2.7,1.336,-6.76,.211,.052,0x332e28)
  vessel(-2.7,1.52,-6.76,.217,.018,0xcfcfce)
  vessel(-3.1,.2,-6.11,.175,.4,0xd9d6c5)
  const steam=Array.from({length:5},()=>{
    const puff=view.add(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({transparent:true,opacity:.16,depthWrite:false}))
    street.add(puff)
    return puff
  })
  box(street,-2,7,-19.5,12,14,.9,0xeef6ff)
  box(street,0,3.24,-18.8,7,.25,2.55,0x505656)
  for(const x of [-2.94,2.94])box(street,x,1.6,-17.8,.18,3.2,.18,0x41474b)
  box(street,0,1.48,-18.54,3,2.96,.16,0x0b1c28)
  for(const x of [-.75,.75])box(street,x,1.4,-18.39,1.39,2.8,.12,0x71828b)
  sign(street,0,4.13,-18.22,3.7,.76,copy.gate,'#394451','#ffffff')
  let vendor:typeof hero|undefined
  let closed=false
  void loadLook('bhola').then(person=>{
    if(closed)return
    vendor=person
    person.root.scale.x*=-1
    view.actor(person)
    street.add(person.root)
    person.root.position.set(-2.15,0,-7.86)
  }).catch(()=>{})
  const controller=new AbortController()
  const options={signal:controller.signal}
  let phase=-1, elapsed=0, travel=0, x=0, side=0, forward=0, guided=false, verdict=false
  let last=performance.now(), frame=0, captionUntil=0, nextBell=0
  const keys=new Set<string>()
  function reset(){
    side=forward=0
    knob.style.transform=''
    keys.clear()
  }
  function line(text:string,ms:number){
    caption.textContent=text
    captionUntil=performance.now()+ms
  }
  function change(next:number){
    reset()
    guided=false
    elapsed=0
    phase=next
    if(next===4){
      closed=true
      traffic.dispose()
      controller.abort()
      cancelAnimationFrame(frame)
      textures.forEach(t=>t.dispose())
      view.destroy()
      enter()
      return
    }
    if(next!==3){x=0; travel=0}
    if(next===1){guided=false;traffic.populate()}
    carried.hoodie.visible=next>=2
    const scene=Math.min(2,next)
    hero.root.visible=false
    hero=[pg,ssb,office][scene]!
    hero.root.visible=true
    canvas.dataset.look=hero.look
    sets.forEach((set,i)=>set.visible=i===scene)
    const sky=next===0?0x31535b:0xdbe1e5
    view.scene.background=new T.Color(sky)
    view.scene.fog=next===0?null:new T.Fog(sky,13,50)
    const place=[copy.city,copy.course,copy.street,copy.gate][next]!
    const goal=[copy.door,copy.run,copy.chai,copy.enter][next]!
    journey.querySelector('small')!.textContent=place
    journey.querySelector('strong')!.textContent=goal
    canvas.setAttribute('aria-label',place)
    skip.hidden=next!==1
    advance.textContent=next===1?copy.sprint:copy.guide
    caption.textContent=''
    if(next===0)line(copy.late,2500)
    if(next===3){sfx('ui');line(copy.tea,3200)}
    if(next===2)stopVoice()
  }
  function move(e:PointerEvent){
    if(!stick.hasPointerCapture(e.pointerId))return
    const r=stick.getBoundingClientRect()
    const a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2
    const length=Math.max(34,Math.hypot(a,b))
    side=a/length
    forward=-b/length
    knob.style.transform='translate('+side*34+'px,'+(-forward*34)+'px)'
    guided=false
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)}
  stick.onpointermove=move
  stick.onlostpointercapture=reset
  window.addEventListener('blur',()=>{reset();guided=false},options)
  window.addEventListener('keydown',e=>{
    if(phase<0)return
    if(e.code==='Escape'&&phase===1){change(2);return}
    if(e.code==='KeyT')guided=true
    if(/^(Arrow|Key[WASD])/.test(e.code)){keys.add(e.code);guided=false;e.preventDefault()}
  },options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)
  advance.onclick=()=>{guided=phase===1||!guided}
  skip.onclick=()=>change(2)
  play.onclick=()=>{
    startSound()
    document.body.classList.remove('at-title')
    page.classList.remove('title')
    page.querySelector('header')!.remove()
    journey.hidden=false
    change(0)
    last=performance.now()
  }
  const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
  function render(now:number){
    const dt=Math.max(0,(now-last)/1000)
    const step=Math.min(.12,dt)
    last=now
    elapsed+=dt
    fan.rotation.y+=step*3
    const title=phase<0
    const track=phase===1
    const indoor=phase<=0
    if(phase===0&&elapsed<3&&elapsed>=nextBell){
      sfx('beep')
      nextBell+=.45
    }
    clock.visible=phase!==0||elapsed>3||elapsed%.45<.32
    if(now>=captionUntil)caption.textContent=''
    if(!title){
      const dx=side+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
      const dz=(guided || (track && elapsed>8 && !keys.size && !forward))?1:forward+held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
      const speed=track?5.4:indoor?2.3:3.1
      const limit=indoor ? .72 : track ? 2.4 : 1.85
      const oldX=x,oldZ=travel
      if(!track||!verdict){
        x=T.MathUtils.clamp(x+dx*step*speed,-limit,limit)
        if(phase>=2 && travel>5 && travel<8.2)x=Math.min(.68,x)
        travel=Math.max(phase===3?5.5:0,travel+dz*step*speed)
        if(phase===2&&travel>5.5)change(3)
        else if(phase===3&&travel>=17){change(4);return}
        else if(phase===0&&travel>=4.8){change(1);frame=requestAnimationFrame(render);return}
      }
      if(track){
        if(!verdict&&(travel>=14||elapsed>=15)){
          verdict=true
          elapsed=0
          line(copy.result,1950)
          verdictVoice(copy.result)
        }
        if(verdict&&elapsed>=2){change(2);frame=requestAnimationFrame(render);return}
      }
      locate(phase,x,travel)
      const moving=x!==oldX||travel!==oldZ
      hero.root.rotation.y=moving?Math.atan2(x-oldX,oldZ-travel):Math.PI
      hero.root.position.set(x,track ? .04 : 0,-travel)
      hero.update(step,moving?track?'Run':'Walk':'Idle')
      advance.classList.toggle('active',guided)
      const distance=indoor?3.16:track?3.45:canvas.clientWidth>740?2.19:3.21
      view.camera.position.set(x*.82+(phase>=2?(canvas.clientWidth>740?.59:.24):0),indoor?1.78:1.58,-travel+distance)
      view.camera.lookAt(x*.8+(phase===2 ? .82 : phase===3 && travel<7 ? .66 : 0),1.15,-travel-1.8)
      if(track&&verdict){
        view.camera.position.set(x+.34,1.44,-travel-2.3)
        view.camera.lookAt(x,1.29,-travel)
      }
      if(phase>=2){
        traffic.tick(now*.001,step)
        carried.update(0,hero,undefined,false)
        vendor?.update(step,phase===3&&elapsed<2?'Talk':'Idle',phase===3&&elapsed<2)
        steam.forEach((p,i)=>{
          const t=(now/1350+i*.2)%1
          p.position.y=1.65+t*.7
          p.position.x=-2.7+.1*Math.sin(t*6)
          p.scale.setScalar(.08*(1-t))
        })
      }
    }else{
      const wide=canvas.clientWidth>700
      hero.root.position.set(.32,0,-2)
      hero.root.rotation.y=-.24
      hero.update(step,'Idle')
      view.camera.position.set(.12+.13*Math.sin(now/2100),1.42,wide ? .28 : 1.46)
      view.camera.lookAt(wide?-.55:.18,wide?1.23:1.41,-2)
    }
    view.dayShadow(phase>=1,travel)
    view.draw()
    if(play.disabled)play.disabled=false
    frame=requestAnimationFrame(render)
  }
  view.camera.near=.06
  field.visible=street.visible=false
  view.scene.background=new T.Color(0x33565b)
  render(performance.now())
}
