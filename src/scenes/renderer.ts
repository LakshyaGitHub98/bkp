// All joints reuse the same smooth, lit surface at different scales.
const sphere: [number, number, number, number][] = []
function point(segment: number, ring: number) {
  const angle = segment * Math.PI / 6
  const latitude = ring * Math.PI / 6
  const dx = Math.cos(angle) * Math.cos(latitude)
  const dz = Math.sin(angle) * Math.cos(latitude)
  const dy = Math.sin(latitude)
  sphere.push([dx, dy, dz, .93 + dy * .22 - dx * .22 + dz * .09])
}
for (let i = 0; i < 12; i++) {
  for (let j = -3; j < 3; j++) {
    if (j > -3) {
      point(i, j)
      point(i + 1, j)
      point(i, j + 1)
    }
    if (j < 2) {
      point(i + 1, j)
      point(i + 1, j + 1)
      point(i, j + 1)
    }
  }
}

// Each vertex carries a world position and a face colour with baked directional light.
export class Mesh {
  vertices: number[] = []
  oval(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: number, yaw = 0, pitch = 0) {
    const cos = Math.cos(yaw)
    const sin = Math.sin(yaw)
    const up = Math.cos(pitch)
    const forward = Math.sin(pitch)
    const red = (color >> 16) / 255
    const green = ((color >> 8) & 255) / 255
    const blue = (color & 255) / 255
    for (const [dx, dy, dz, light] of sphere) {
      const height = dy * ry * up - dz * rz * forward
      const depth = dz * rz * up + dy * ry * forward
      this.vertices.push(
        x + dx * rx * cos + depth * sin, y + height, z + depth * cos - dx * rx * sin,
        red * light, green * light, blue * light,
      )
    }
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0, tilt = 0) {
    const points = Array.from({ length: 8 }, (_, i) => {
      const dx = i & 1 ? w / 2 : -w / 2
      const dy = i & 2 ? h / 2 : -h / 2
      const dz = i & 4 ? d / 2 : -d / 2
      const depth = dz * Math.cos(tilt) + dy * Math.sin(tilt)
      return [
        x + dx * Math.cos(yaw) + depth * Math.sin(yaw),
        y + dy * Math.cos(tilt) - dz * Math.sin(tilt),
        z + depth * Math.cos(yaw) - dx * Math.sin(yaw),
      ]
    })
    const face = (a: number, b: number, c: number, e: number, light: number) => {
      const r = ((color >> 16) * light) / 255
      const g = (((color >> 8) & 255) * light) / 255
      const blue = ((color & 255) * light) / 255
      for (const i of [a, b, c, a, c, e]) this.vertices.push(...points[i]!, r, g, blue)
    }
    face(0, 1, 3, 2, 0.92)
    face(4, 5, 7, 6, 0.8)
    face(0, 4, 6, 2, 1.03)
    face(1, 5, 7, 3, 0.68)
    face(2, 3, 7, 6, 1.14)
    face(0, 1, 5, 4, 0.55)
  }
}
