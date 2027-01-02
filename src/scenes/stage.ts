import { surfaces } from './daylight'
import * as T from 'three'
import type { Mesh } from './renderer'
import type { Person } from './cast'

export function stage(canvas: HTMLCanvasElement, fov: number, adaptive = false) {
  const handheld = adaptive && matchMedia('(max-width: 740px)').matches
  const renderer = new T.WebGLRenderer({ canvas, antialias: !handheld, alpha: true })
  renderer.setPixelRatio(Math.min(handheld ? 1 : 1.5, devicePixelRatio))
  let sample = performance.now()
  let frames = 0
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(fov, 1, .06, 95)
  const surface = surfaces()
  const stamp = document.createElement('canvas')
  stamp.width = stamp.height = 64
  const ctx = stamp.getContext('2d')!
  const fade = ctx.createRadialGradient(32,32,0,32,32,32)
  fade.addColorStop(0,'#000c')
  fade.addColorStop(1,'#0000')
  ctx.fillStyle = fade
  ctx.fillRect(0,0,64,64)
  const soft = new T.CanvasTexture(stamp)
  const sun = new T.DirectionalLight(0xfff5e3, 1.85)
  sun.position.set(-3, 6, 4)
  function dayShadow(enabled:boolean,travel:number){
    if(enabled&&!renderer.shadowMap.enabled){
      renderer.shadowMap.enabled=true
      renderer.shadowMap.type=T.PCFShadowMap
      sun.shadow.mapSize.setScalar(handheld?512:1024)
      Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.2,far:40})
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias=.018
      sun.shadow.bias=-.0003
      sun.shadow.radius=3
      scene.add(sun.target)
    }
    sun.castShadow=enabled
    if(enabled){
      sun.target.position.set(0,0,-travel-3)
      sun.position.set(-7,14,3-travel)
    }
  }
  const rim = new T.DirectionalLight(0xe7f1ff, .74)
  rim.position.set(3, 4, -4)
  scene.add(new T.HemisphereLight(0xf0f6ff, 0xe0d5c8, 1.92), sun, rim)
  const props = new Set<T.Mesh<T.BufferGeometry, T.Material>>()
  function add(geometry: T.BufferGeometry, material: T.Material) {
    const mesh = new T.Mesh(geometry, material)
    props.add(mesh)
    scene.add(mesh)
    return mesh
  }
  function room(source: Mesh) {
    const geometry = new T.BufferGeometry()
    const material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
    surface.finish(material,3,2)
    add(geometry, material)
    function replace(next: Mesh) {
      const data = new Float32Array(next.vertices)
      for (let i = 0; i < data.length; i += 6) {
        data[i + 2] = -data[i + 2]!
        for (let c = 3; c < 6; c++) data[i + c] = data[i + c]! ** 2.2 * 1.46
      }
      const current = geometry.getAttribute('position')
      if (current instanceof T.InterleavedBufferAttribute && current.data.array.length === data.length) {
        current.data.array.set(data)
        current.data.needsUpdate = true
      } else {
        geometry.dispose()
        const buffer = new T.InterleavedBuffer(data, 6)
        geometry.setAttribute('position', new T.InterleavedBufferAttribute(buffer, 3, 0))
        geometry.setAttribute('color', new T.InterleavedBufferAttribute(buffer, 3, 3))
      }
      geometry.boundingSphere = null
    }
    replace(source)
    return replace
  }
  function contact(parent:T.Object3D,x:number,y:number,z:number,w:number,d:number,opacity=.6){
    const patch=add(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
      map:soft,transparent:true,opacity,depthWrite:false,
    }))
    patch.position.set(x,y,z)
    patch.rotation.x=-Math.PI/2
    parent.add(patch)
    return patch
  }
  function actor(person: Person) {
    person.root.traverse(node=>{if(node instanceof T.Mesh)node.castShadow=true})
    scene.add(person.root)
    const shade = add(new T.PlaneGeometry(1.18, 1.04), new T.MeshBasicMaterial({
      map: soft, transparent: true, opacity: .82, depthWrite: false,
    }))
    shade.rotation.x = -Math.PI / 2
    shade.scale.y = .64
    person.root.add(shade)
    shade.position.y = .033
  }
  function draw() {
    if (handheld && ++frames===20) {
      const elapsed = performance.now()-sample
      if (elapsed > 740) renderer.setPixelRatio(Math.max(.75, renderer.getPixelRatio()-.125))
      if (elapsed < 415) renderer.setPixelRatio(Math.min(1, renderer.getPixelRatio()+.125))
      sample = performance.now()
      frames = 0
    }
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false)
    }
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  function destroy() {
    for (const prop of props) {
      prop.geometry.dispose()
      prop.material.dispose()
    }
    scene.traverse(part => {
      if (part instanceof T.SkinnedMesh) part.skeleton.dispose()
    })
    sun.shadow.dispose()
    soft.dispose()
    surface.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  function tree(parent:T.Group,x:number,y:number,z:number,height:number) {
    const leaves = add(new T.PlaneGeometry(height,height),new T.MeshBasicMaterial({
      map: surface.map('neem'), alphaTest:.42, side:T.DoubleSide, color:0xbcc8b6,
    }))
    leaves.position.set(x,y+height/2,z)
    leaves.scale.x = z%2 ? -1 : 1
    leaves.rotation.y = -Math.sign(x)*.46
    parent.add(leaves)
    const shade = add(new T.PlaneGeometry(height,height*.74),new T.MeshBasicMaterial({
      map:soft,transparent:true,opacity:.45,depthWrite:false,
    }))
    shade.position.set(x,y+.035,z)
    shade.rotation.x = -Math.PI/2
    parent.add(shade)
  }
  return { scene, camera, add, actor, room, draw, destroy, tree, surface, contact, dayShadow }
}
