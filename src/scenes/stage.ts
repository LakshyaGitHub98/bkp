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
  const sun = new T.DirectionalLight(0xffe2c2, 2.15)
  sun.position.set(-3, 6, 4)
  const rim = new T.DirectionalLight(0xffbf78, 1.7)
  rim.position.set(3, 4, -4)
  scene.add(new T.HemisphereLight(0xe3f4ff, 0xffdbc4, 1.72), sun, rim)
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
    add(geometry, material)
    function replace(next: Mesh) {
      const data = new Float32Array(next.vertices)
      for (let i = 0; i < data.length; i += 6) {
        data[i + 2] = -data[i + 2]!
        for (let c = 3; c < 6; c++) data[i + c] = data[i + c]! ** 2.2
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
  function actor(person: Person) {
    scene.add(person.root)
    const shade = add(new T.CircleGeometry(.4, 24), new T.MeshBasicMaterial({
      color: 0x001016, transparent: true, opacity: .37, depthWrite: false,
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
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { scene, camera, add, actor, room, draw, destroy }
}
