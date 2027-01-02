import { locator } from './locator'
import { dialogue, locations, staffChat } from '../content/night-shift'
import type { NightShift } from '../core/night-shift'
import { tower } from './tower'

type Hooks = {finale:()=>import('./epilogue').Finale; narrating:()=>boolean; busy:()=>boolean; speaker:()=>string; arrived:()=>void; journal:()=>void}

export async function roam(world:HTMLElement, game:NightShift, signal:AbortSignal, hooks:Hooks) {
  world.innerHTML=`<canvas aria-label="Synergix Tower"></canvas>
    <div class="quest"><strong></strong><small></small></div><button class="phone">Phone</button>
    <span class="pin"></span><div class="stick" aria-label="Move"><i></i></div>
    <button class="go"></button><button class="chat"></button><button class="run">Run</button>
    <small class="hint">WASD · Q/E · Shift · T</small>`
  const canvas=world.querySelector('canvas')!
  const scene=await tower(canvas,game)
  if (signal.aborted) return scene.destroy
  const controller=new AbortController()
  const options={signal:controller.signal}
  const stick=world.querySelector<HTMLElement>('.stick')!
  const knob=stick.querySelector('i')!
  const locate=locator(stick)
  const go=world.querySelector<HTMLButtonElement>('.go')!
  const chat=world.querySelector<HTMLButtonElement>('.chat')!
  const run=world.querySelector<HTMLButtonElement>('.run')!
  const pin=world.querySelector<HTMLElement>('.pin')!
  const title=world.querySelector('strong')!
  const note=world.querySelector('small')!
  const keys=new Set<string>()
  let side=0, forward=0, sprint=false
  function reset() {
    keys.clear()
    side=forward=0
    sprint=false
    knob.style.transform=''
  }
  function act() {
    if (hooks.busy() || hooks.narrating()) return
    if (game.near) hooks.arrived()
    else game.guided=!game.guided
  }
  go.onclick=act
  chat.onclick=hooks.arrived
  world.querySelector<HTMLButtonElement>('.phone')!.onclick=()=>{if(!hooks.busy()) hooks.journal()}
  run.onpointerdown=e=>{run.setPointerCapture(e.pointerId);sprint=true}
  run.onlostpointercapture=()=>sprint=false
  function drag(e:PointerEvent) {
    if (!stick.hasPointerCapture(e.pointerId)) return
    const rect=stick.getBoundingClientRect()
    const x=e.clientX-rect.left-rect.width/2
    const y=e.clientY-rect.top-rect.height/2
    const size=Math.max(34,Math.hypot(x,y))
    side=x/size
    forward=-y/size
    knob.style.transform='translate('+side*34+'px,'+(-forward*34)+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);drag(e)}
  stick.onpointermove=drag
  stick.onlostpointercapture=reset
  let last=0
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX}
  canvas.onpointermove=e=>{
    if (!canvas.hasPointerCapture(e.pointerId) || hooks.busy()) return
    game.yaw+=(last-e.clientX)*.01
    last=e.clientX
  }
  window.addEventListener('blur',reset,options)
  window.addEventListener('keydown',e=>{
    if (hooks.busy() || e.target instanceof HTMLInputElement) return
    keys.add(e.code)
    if (e.code==='KeyT' && !e.repeat) act()
    if (e.code==='KeyF' && !e.repeat) hooks.arrived()
  },options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)
  let previous=performance.now()
  let frame=0
  const held=(name:string)=>Number(keys.has(name))
  function render(now:number) {
    const dt=Math.min(.1,(now-previous)/1000)
    previous=now
    const busy=hooks.busy()
    world.classList.toggle('reading',busy||hooks.finale()!=='office')
    world.classList.toggle('speaking',hooks.narrating())
    const {x,z}=game
    if (!busy && hooks.finale()==='office') {
      game.yaw+=dt*2*(held('KeyE')-held('KeyQ'))
      game.walk(dt,side+held('KeyD')-held('KeyA'),forward+held('KeyW')-held('KeyS'),sprint||keys.has('ShiftLeft'))
    } else reset()
    locate(4,game.x,game.z,game.yaw,game.target.x,game.target.z)
    const point=scene.draw(dt,game.x!==x||game.z!==z,hooks.speaker(),busy,hooks.finale())
    const place=locations[game.task.place][2]
    const near=game.near
    pin.hidden=point.z>1 || Math.abs(point.x)>.85 || near
    pin.style.left=(point.x+1)*50+'%'
    pin.style.top=(1-point.y)*50+'%'
    const text=(node:Element,s:string)=>{if(node.textContent!==s) node.textContent=s}
    text(pin,place)
    text(title,game.task.goal)
    text(note,place+'   /   '+Math.ceil(game.distance)+' m')
    text(go,near?'Interact · T':game.guided?'Stop':'Walk there · T')
    go.classList.toggle('near',near)
    chat.hidden=near || !game.coworker
    if (game.coworker) text(chat,staffChat[game.coworker]![0]+' · '+dialogue.officeChat+' F')
    frame=requestAnimationFrame(render)
  }
  frame=requestAnimationFrame(render)
  return ()=>{
    cancelAnimationFrame(frame)
    controller.abort()
    scene.destroy()
  }
}
