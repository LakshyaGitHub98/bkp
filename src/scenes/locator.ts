import { desks, counters } from '../core/rush'

// A north-up floor plan under the drag control. The objective clamps to its edge.
export function locator(stick:HTMLElement) {
  const map=document.createElement('canvas')
  map.width=map.height=224
  map.setAttribute('aria-hidden','true')
  stick.prepend(map)
  stick.classList.add('locator')
  const ctx=map.getContext('2d')!
  ctx.scale(2,2)
  let previous=''
  return (phase:number,x:number,z:number,yaw=0,tx=0,tz=0)=>{
    const key=[phase,x,z,yaw,tx,tz].map(n=>n.toFixed(2)).join('/')
    if(key===previous)return
    previous=key
    const scale=[10,4,5,5,3][phase]!
    ctx.clearRect(0,0,112,112)
    ctx.save()
    ctx.translate(56,56)
    ctx.scale(scale,-scale)
    ctx.translate(-x,-z)
    ctx.fillStyle='#858787'
    if(phase===4){
      ctx.fillRect(-12,-4,24,54)
      ctx.fillStyle='#393b3b'
      for(const pos of [...desks,...counters])ctx.fillRect(pos.x-2,pos.z-.9,4,1.8)
    }else if(phase===0){
      ctx.fillRect(-3.4,-3,6.8,9.2)
      ctx.fillStyle='#393b3b'
      ctx.fillRect(-2.9,1.2,1.6,3.4)
      ctx.fillRect(1.2,2.9,2.1,1.1)
      tz=4.8
    }else if(phase===1){
      ctx.fillRect(-3,-7,6,33)
      ctx.fillStyle='#ddd'
      ctx.fillRect(-3,14,6,.3)
      tz=14
    }else{
      ctx.fillRect(-3.6,-12,7.2,31)
      ctx.fillStyle='#606364'
      ctx.fillRect(-13,-12,9,45)
      ctx.fillStyle='#ddd'
      for(let i=-6;i<16;i++)ctx.fillRect(-8,i*2,.25,1)
      ctx.fillRect(-7.5,19,15,5)
      ctx.fillRect(1,6.4,2.4,1.3)
      tx=phase===2?1.2:0
      tz=phase===2?5.5:17
    }
    ctx.restore()
    const factor=Math.min(scale,46/Math.max(.01,Math.abs(tx-x),Math.abs(tz-z)))
    ctx.save()
    ctx.translate(56+(tx-x)*factor,56+(z-tz)*factor)
    ctx.rotate(Math.PI/4)
    ctx.strokeStyle='#ffcf39'
    ctx.lineWidth=3
    ctx.fillStyle='#222'
    ctx.fillRect(-5,-5,10,10)
    ctx.strokeRect(-5,-5,10,10)
    ctx.restore()
    stick.style.setProperty('--bearing',yaw+'rad')
  }
}
