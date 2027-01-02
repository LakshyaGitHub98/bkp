import * as T from 'three'

// A single painted sheet for the whole tea cart, including the chipped door edges.
export function cartPaint(){
  const sheet=document.createElement('canvas')
  sheet.width=1024
  sheet.height=512
  const ctx=sheet.getContext('2d')!
  let seed=613
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  ctx.fillStyle='#47798c'
  ctx.fillRect(0,0,1024,512)
  for(let i=0;i<2300;i++){
    const x=random()*1024
    const y=random()*512
    ctx.fillStyle=random()<.55?'#23323317':'#e8d9c51b'
    ctx.fillRect(x,y,random()*18,random()*130)
  }
  for(let i=0;i<1800;i++){
    const x=random()*1024
    const y=random()*512
    const edge=Math.min(y,512-y,Math.abs(x-512),x,1024-x)
    const r=(edge<30?22:6)*random()
    for(let j=0;j<13;j++){
      ctx.fillStyle=['#b59d79','#664a32','#837467','#394844'][j%4]!
      ctx.fillRect(x+(random()-.5)*r*2,y+(random()-.5)*r*2,random()*r*.68,random()*r*.46)
    }
  }
  ctx.fillStyle='#29373d'
  ctx.fillRect(510,0,5,512)
  const tex=new T.CanvasTexture(sheet)
  tex.colorSpace=T.SRGBColorSpace
  return tex
}

// Project a block print in bind space, so motifs stay attached when the cloth bends.
export const blockPrint=`
  vec2 q=vec2(rest.x+rest.z*.37,rest.y)*12.;
  q.x+=.5*mod(floor(q.y),2.);
  q=fract(q)-.5;
  float petal=length(q)-.13-.068*cos(5.*atan(q.y,q.x));
  float ink=1.-smoothstep(.018,.05,abs(petal));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.52,.45),ink*.68);
`
