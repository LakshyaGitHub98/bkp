import type Phaser from 'phaser'

type Point = [number, number, number]
type Face = { depth: number; points: Point[]; light: number }

// Orthographic camera looking down onto the office floor. Local +Z faces the camera.
export class Model {
  constructor(
    private art: Phaser.GameObjects.Graphics,
    private origin: Point,
    private yaw = 0,
    private scale = 1,
  ) {}

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, roll = 0) {
    const sin = Math.sin(this.yaw)
    const cos = Math.cos(this.yaw)
    const pitch = 0.19
    const vertex = (i: number): Point => {
      const dx = i & 1 ? w / 2 : -w / 2
      const dy = i & 2 ? h / 2 : -h / 2
      const localX = x + dx * Math.cos(roll) - dy * Math.sin(roll)
      const localY = y + dx * Math.sin(roll) + dy * Math.cos(roll)
      const localZ = z + (i & 4 ? d / 2 : -d / 2)
      const depth = this.origin[2] + (localZ * cos - localX * sin) * this.scale
      const height = this.origin[1] + localY * this.scale
      return [
        this.origin[0] + (localX * cos + localZ * sin) * this.scale,
        206 - height + depth * pitch,
        depth + height * pitch,
      ]
    }
    const vertices = Array.from({ length: 8 }, (_, i) => vertex(i))
    const faces: Face[] = []
    for (const indices of [
      [0, 1, 3, 2],
      [4, 6, 7, 5],
      [0, 4, 5, 1],
      [2, 3, 7, 6],
      [0, 2, 6, 4],
      [1, 5, 7, 3],
    ]) {
      const points = indices.map((i) => vertices[i]!)
      const [a, b, c] = points as [Point, Point, Point, Point]
      const dx = b[0] - a[0]
      const dy = b[1] - a[1]
      const dz = b[2] - a[2]
      const nx = dy * (c[2] - a[2]) - dz * (c[1] - a[1])
      const ny = dz * (c[0] - a[0]) - dx * (c[2] - a[2])
      const nz = dx * (c[1] - a[1]) - dy * (c[0] - a[0])
      if (nz <= 0) continue
      const light = 0.76 + (0.22 * nz - 0.42 * ny - 0.24 * nx) / Math.hypot(nx, ny, nz)
      faces.push({ depth: a[2] + c[2], points, light })
    }
    for (const face of faces.sort((a, b) => a.depth - b.depth)) {
      const channel = (shift: number) => Math.min(255, ((color >> shift) & 255) * face.light)
      const shade = (channel(16) << 16) | (channel(8) << 8) | channel(0)
      const g = this.art.fillStyle(shade).beginPath()
      const first = face.points[0]!
      g.moveTo(first[0], first[1])
      for (const [px, py] of face.points.slice(1)) g.lineTo(px, py)
      g.closePath().fillPath()
    }
  }

  limb(x: number, y: number, toX: number, toY: number, z: number, size: number, color: number) {
    this.box(
      (x + toX) / 2,
      (y + toY) / 2,
      z,
      size,
      Math.hypot(toX - x, toY - y) + 3,
      size,
      color,
      Math.atan2(x - toX, toY - y),
    )
  }
}

export function fighter(
  art: Phaser.GameObjects.Graphics,
  boss: boolean,
  x: number,
  bob: number,
  reach: number,
  guard: number,
  recoil: number,
  windup: number,
) {
  const sign = boss ? -1 : 1
  const body = new Model(art, [x, 0, 0], sign * (0.46 + reach * 0.25), boss ? 1.07 : 1)
  const shirt = boss ? 0x354057 : 0x119a9b
  const pants = boss ? 0x242c43 : 0x20354a
  const skin = boss ? 0xd98754 : 0xe39b64
  const hair = boss ? 0x45404a : 0x282031
  const lean = sign * (reach * 11 - recoil * 12 - windup * 5)
  const waist = 59 + bob - guard * 7 - reach * 5
  const shoulder = waist + 36
  const face = shoulder + 24
  for (const side of [1, -1]) {
    const foot = side * sign * (22 + reach * 6)
    const knee = foot * 0.72 + sign * (8 + guard * 6)
    const z = -side * 7
    body.limb(side * sign * 8, waist, knee, 34, z, 16, pants)
    body.limb(knee, 34, foot, 8, z, 14, pants)
    body.box(foot + sign * 4, 5, z, 23, 10, 16, 0x191827)
    body.box(foot + sign * 4, 1, z, 24, 3, 16, 0x485162)
  }
  const farHand = lean + sign * (32 + guard * 4)
  body.limb(lean, shoulder, farHand, shoulder - 14, -12, 15, shirt)
  body.limb(farHand, shoulder - 14, farHand, shoulder + 4, -12, 12, skin)
  body.box(farHand, shoulder + 5, -12, 14, 15, 14, skin)
  body.box(lean / 2, waist + 19, 0, boss ? 44 : 37, 43, 26, shirt, -lean / 42)
  body.box(0, waist, 0, 38, 6, 27, 0x332c32)
  body.box(lean, shoulder - 3, 14, 15, 12, 2, 0xfff2d2)
  body.box(lean, shoulder - 17, 16, 6, 24, 3, 0xfe652a, 0.1 * sign)
  if (!boss) body.box(lean, shoulder - 28, 17, 12, 9, 2, 0xe6f4ef)
  body.box(lean, face - 15, 0, 15, 13, 16, skin)
  body.box(lean, face, 0, 34, 32, 30, skin)
  body.box(lean, face + 14, 0, 38, 11, 34, hair)
  body.box(lean - sign * 14, face + 7, 0, 10, 19, 33, hair)
  body.box(lean + sign * 3, face + 19, 3, 29, 9, 28, hair, sign * 0.19)
  if (boss) body.box(lean - sign * 14, face + 5, 17, 8, 9, 3, 0xaea5a0)
  for (const side of [-1, 1]) {
    const eye = lean + side * 8 + sign * 2
    if (boss) body.box(eye, face + 1, 16, 15, 11, 3, 0x1a1c29)
    body.box(eye, face + 1, 18, boss ? 11 : 8, 6, 2, 0xffebcd)
    body.box(eye + sign * 2, face + 1, 20, 4, 6, 2, 0x231b29)
    body.box(eye, face + 6, 18, 11, 3, 2, hair, side * 0.26)
  }
  body.box(lean + sign * 3, face - 3, 18, 5, 6, 6, 0xc56e47)
  body.box(lean + sign * 3, face - 9, 16, 15, boss ? 5 : 2, 3, hair)
  const elbow = lean + sign * (-13 + reach * 31 + guard * 28)
  const wrist = lean + sign * (10 + reach * 39 + guard * 18 - windup * 29)
  const handY = shoulder - 10 + reach * 18 + guard * 22 + windup * 29
  body.limb(lean - sign * 14, shoulder, elbow, shoulder - 21, 20, 16, shirt)
  body.limb(elbow, shoulder - 21, wrist, handY, 22, 12, boss ? shirt : skin)
  body.box(wrist, handY, 23, 15, 14, 16, skin)
  if (!boss) {
    const angle = sign * (0.35 - reach * 1.65 - guard * 0.4)
    body.box(wrist + sign * 7, handY + 4, 32, 22, 32, 4, 0xffb633, angle)
    body.box(wrist + sign * 7, handY + 4, 35, 15, 21, 1, 0xffefbf, angle)
  }
}

export function office(g: Phaser.GameObjects.Graphics) {
  for (let y = 0; y < 165; y++)
    g.fillStyle((Math.min(255, 85 + y * 2) << 16) | (Math.min(190, 105 + y) << 8) | 112).fillRect(
      0,
      y,
      360,
      1,
    )
  g.fillStyle(0xffeb9a).fillCircle(180, 73, 25)
  for (let i = 0; i < 19; i++) {
    const top = 64 + ((i * 37) % 53)
    g.fillStyle(i % 2 ? 0xac7863 : 0x866867).fillRect(i * 20, top, 20, 100)
    for (let y = top + 5; y < 130; y += 8) g.fillStyle(0xffcc83).fillRect(i * 20 + 4, y, 9, 3)
  }
  const room = new Model(g, [0, 0, 0])
  for (let x = 0; x <= 360; x += 72) room.box(x, 85, -300, 5, 150, 8, 0x284054)
  for (const x of [65, 295]) room.box(x, 181, -88, 100, 4, 18, 0xffe2ac)
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++)
      room.box(col * 60, 0, row * 104 - 310, 59, 2, 102, (row + col) % 2 ? 0x576675 : 0x647482)
  }
  const witness = new Model(g, [180, 0, -206], -0.18, 0.76)
  witness.box(0, 62, 0, 37, 48, 24, 0xd78934)
  witness.box(0, 99, 0, 31, 31, 28, 0xc67c50)
  witness.box(0, 114, 0, 36, 11, 31, 0x352639)
  for (const x of [-7, 7]) witness.box(x, 100, 15, 4, 6, 2, 0x221d27)
  witness.box(0, 90, 15, 6, 5, 2, 0x421f27)
  for (const x of [60, 180, 300]) {
    for (const side of [-1, 1]) room.box(x + side * 51, 32, -170, 5, 64, 45, 0x303649)
    room.box(x, 46, -165, 112, 32, 56, 0x5a4140)
    room.box(x, 65, -165, 120, 7, 63, 0xc6844e)
    room.box(x - 29, 77, -152, 6, 22, 7, 0x252738)
    room.box(x - 29, 93, -152, 44, 28, 6, 0x243041)
    room.box(x - 29, 93, -148, 8, 6, 2, 0x576678)
    room.box(x + 26, 74, -153, 10, 11, 11, 0xffd394)
  }
}
