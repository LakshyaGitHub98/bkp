import { character } from './character'
import { Mesh, renderer } from './renderer'

export function portrait(canvas: HTMLCanvasElement, id: number) {
  if (!canvas.getContext('webgl', { alpha: false, antialias: true })) return () => {}
  const backdrop = new Mesh()
  backdrop.box(0, 1, 2, 9, 6, .1, 0x193d43)
  for (let i = -5; i < 6; i++) backdrop.box(i * .37, 1, 1.9, .06, 5, .1, 0x31585c)
  const scene = renderer(canvas, backdrop)
  const start = performance.now()
  let frame = 0
  let previous = -100
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - previous < 40) return
    previous = now
    const time = (now - start) / 1000
    const mesh = new Mesh()
    character(mesh, 0, 0, id, { time, yaw: Math.PI + .13 * Math.sin(time * 2), speaking: time < 4 })
    scene.draw(0, 0, 0, mesh, 1.08, id === 1 ? 1.74 : id === 2 ? 1.54 : 1.61)
  }
  draw(start)
  return () => {
    cancelAnimationFrame(frame)
    scene.destroy()
    canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
