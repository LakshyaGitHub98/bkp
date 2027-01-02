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
  journey.append(volumeControl())
  for(const actor of [pg,ssb,office]){view.actor(actor);actor.root.visible=actor===pg}
  const room=new T.Group(), field=new T.Group(), street=new T.Group()
  const sets=[room,field,street]
  view.scene.add(...sets)
  const sun=new T.PointLight(0xffb965,16,8)
  sun.position.set(-2,2,-4)
  room.add(sun)
  const cube=new T.BoxGeometry()
  const palette=new Map<number,T.MeshStandardMaterial>()
  function box(parent:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,color:number) {
    if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.85}))
    const obj=view.add(cube,palette.get(color)!)
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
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
    return panel
  }
  const wood=0x844631, gold=0xffad39, teal=0x165456, cream=0xf7dab0
  // Leave the central corridor clear all the way to the door.
  for(let i=0;i<19;i++)box(room,0,-.06,3-i*.51,7,.12,.505,i%2?0xad7957:0xb9815d)
  for(const side of [-1,1])box(room,side*3.46,1.75,-1,.1,3.5,9,teal)
  box(room,0,3.52,-1,7,.1,10,cream)
  box(room,0,1.75,-6.25,7,3.5,.16,0x35706c)
  box(room,0,.09,-6.1,7,.18,.08,wood)
  box(room,0,1.23,-6.07,1.62,2.5,.16,cream)
  box(room,0,1.18,-5.96,1.43,2.36,.12,wood)
  for(const y of [.57,1.72])box(room,0,y,-5.87,1.17,.93,.08,0x66341f)
  box(room,.53,1.1,-5.76,.16,.07,.18,gold)
  sign(room,0,1.85,-5.8,.54,.23,'14','#102d31','#ffd88e')
  box(room,0,.015,-4.75,1.7,.03,.89,teal)
  for(let i=0;i<3;i++)box(room,0,.034,-4.46-i*.26,1.55,.01,.035,gold)
  // Grilled window, curtains and a narrow city skyline in morning haze.
  box(room,-2.08,1.98,-6,2.06,1.88,.14,0xffcd77)
  for(let i=0;i<10;i++){
    const h=.18+(i*7%5)*.1
    box(room,-2.95+i*.19,1.09+h/2,-5.89,.18,h,.04,0xde8453)
  }
  for(let i=0;i<5;i++)box(room,-3+i*.46,1.97,-5.8,.035,1.9,.06,wood)
  for(const y of [1.04,1.98,2.92])box(room,-2.08,y,-5.75,2.18,.07,.14,wood)
  for(let i=0;i<5;i++)box(room,-3.27+i*.105,1.87,-5.6-i%2*.06,.13,2.34,.12,i%2?0xc2502c:0xdd6132)
  box(room,-2.1,.27,-2.92,1.63,.54,3.45,wood)
  box(room,-2.1,.62,-2.92,1.65,.22,3.4,cream)
  box(room,-2.1,.78,-4.13,1.23,.18,.63,0xffeee1)
  box(room,-2.08,.77,-2.39,1.72,.13,2.33,0x175467)
  for(let i=0;i<4;i++)box(room,-2.08,.84,-3.4+i*.12,1.72,.02,.05,0x63aeaf)
  box(room,2.25,.83,-3.45,2.1,.13,1.04,wood)
  for(const x of [1.35,3.15])box(room,x,.4,-3.45,.13,.84,.86,wood)
  for(let i=0;i<5;i++)box(room,2.84,.94+i*.085,-3.4,.56,.08,.48,[gold,teal,cream][i%3]!).rotation.y=i*.13
  box(room,1.68,1.09,-3.23,.68,.4,.35,0x142026)
  const clock=sign(room,1.68,1.09,-3.04,.61,.27,copy.alarm,'#201c20','#ff6144')
  for(let i=0;i<3;i++)box(room,1.94+i*.36,2.12,-6,.28,.45,.1,cream).rotation.z=.11*i
  box(room,2.25,2.24,-6.08,1.62,1.08,.07,0x945234)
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
  box(field,0,-.07,-9,90,.12,60,0x719354)
  box(field,0,0,-9,6,.04,34,0xb54e36)
  for(let i=-3;i<=3;i++)box(field,i,.025,-9,.04,.015,34,cream)
  box(field,0,.04,-14,6,.02,.32,0xffffff)
  for(const side of [-1,1]){
    box(field,side*3,1.9,-14,.16,3.8,.16,cream)
    for(let i=0;i<10;i++){
      box(field,side*3.4,.27,-i*2,.3,.54,.3,i%2?cream:gold)
      box(field,side*8,1,-i*4,.42,2,.42,wood)
      box(field,side*8,3,-i*4,3,3,3,0x337051)
    }
  }
  sign(field,0,3.2,-14,6,1,copy.finish,'#234535','#fff4cd')
  box(street,0,-.1,-9,26,.2,46,0x777378)
  for(let i=0;i<10;i++){
    box(street,0,.012,-i*2,.1,.02,.94,cream)
    for(const side of [-1,1]){
      const x=side*5.8,z=3-i*3
      box(street,x,3,z,4,6+i%3,2.98,[0xd77c4e,0xa5b5a1,cream][i%3]!)
      for(const y of [1.5,4.15])box(street,side*3.79,y,z,.08,1.35,1.4,teal)
      box(street,side*3.47,.08,z,.75,.16,3,cream)
    }
  }
  box(street,-2.2,.54,-7,2.35,1.08,1.17,teal)
  for(const x of [-3.31,-1.09])box(street,x,1.26,-7,.07,2.52,.07,wood)
  for(let i=0;i<10;i++)box(street,-3.37+i*.26,2.56,-7.44,.26,.12,2.76,i%2?cream:0xc72d23).rotation.x=.09
  sign(street,-2.2,2.18,-6.06,2.58,.58,copy.sign,'#aa301e','#fff5c8')
  for(let i=0;i<4;i++)box(street,-1.32-i*.21,1.2,-6.55,.13,.24,.13,0xc67335)
  box(street,-2.7,1.36,-6.65,.5,.56,.42,0xb8c9ca)
  const steam=Array.from({length:5},()=>box(street,-2.7,1.7,-6.65,.07,.08,.07,cream))
  box(street,0,4,-19,12,8,.5,0x193745)
  for(let i=-4;i<=4;i++)for(let j=0;j<4;j++)box(street,i*1.26,3.9+j*1.12,-18.68,1.15,1,.08,0x488494)
  box(street,0,1.48,-18.54,3,2.96,.16,0x0b1c28)
  for(const x of [-.75,.75])box(street,x,1.4,-18.39,1.39,2.8,.12,0x63959c)
  sign(street,0,3.48,-18.22,5,.85,copy.gate,'#0c2134','#ffdb96')
  let vendor:typeof hero|undefined
  let closed=false
  void loadLook('bhola').then(person=>{
    if(closed)return
    vendor=person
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
      controller.abort()
      cancelAnimationFrame(frame)
      textures.forEach(t=>t.dispose())
      view.destroy()
      enter()
      return
    }
    if(next!==3){x=0; travel=0}
    if(next===1)guided=false
    const scene=Math.min(2,next)
    hero.root.visible=false
    hero=[pg,ssb,office][scene]!
    hero.root.visible=true
    canvas.dataset.look=hero.look
    sets.forEach((set,i)=>set.visible=i===scene)
    const sky=next===0?0x31535b:next===1?0x97ccdc:0xffce94
    view.scene.background=new T.Color(sky)
    view.scene.fog=next===0?null:new T.Fog(sky,10,34)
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
        if(phase>=2 && travel>4.7 && travel<8.2)x=Math.max(-.7,x)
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
      const moving=x!==oldX||travel!==oldZ
      hero.root.rotation.y=moving?Math.atan2(x-oldX,oldZ-travel):Math.PI
      hero.root.position.set(x,track ? .04 : 0,-travel)
      hero.update(step,moving?track?'Run':'Walk':'Idle')
      advance.classList.toggle('active',guided)
      const distance=indoor?2.75:3.45
      view.camera.position.set(x*.82,indoor?1.92:2.2,-travel+distance)
      view.camera.lookAt(x*.8-(phase===2 ? .48 : 0),1.15,-travel-1.8)
      if(track&&verdict){
        view.camera.position.set(x+.34,1.44,-travel-2.3)
        view.camera.lookAt(x,1.29,-travel)
      }
      if(phase>=2){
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
    view.draw()
    if(play.disabled)play.disabled=false
    frame=requestAnimationFrame(render)
  }
  view.camera.near=.06
  field.visible=street.visible=false
  view.scene.background=new T.Color(0x33565b)
  render(performance.now())
}
