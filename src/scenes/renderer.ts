// Each vertex carries a world position and a face colour with baked directional light.
export class Mesh {
  vertices: number[] = []
  oval(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: number, yaw = 0) {
    const segments = 10
    const vertex = (angle: number, latitude: number) => {
      const dx = Math.cos(angle) * Math.cos(latitude)
      const dz = Math.sin(angle) * Math.cos(latitude)
      const dy = Math.sin(latitude)
      const light = .82 + dy * .24 - dx * .18
      this.vertices.push(
        x + dx * rx * Math.cos(yaw) + dz * rz * Math.sin(yaw),
        y + dy * ry,
        z + dz * rz * Math.cos(yaw) - dx * rx * Math.sin(yaw),
        (color >> 16) * light / 255, ((color >> 8) & 255) * light / 255, (color & 255) * light / 255,
      )
    }
    for (let i = 0; i < segments; i++) {
      const a = i * 2 * Math.PI / segments
      const b = (i + 1) * 2 * Math.PI / segments
      for (let ring = -2; ring < 2; ring++) {
        const low = ring * Math.PI / 4
        const high = low + Math.PI / 4
        vertex(a, low)
        vertex(b, low)
        vertex(a, high)
        vertex(b, low)
        vertex(b, high)
        vertex(a, high)
      }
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

const vertex = `
attribute vec3 position;
attribute vec3 color;
uniform vec3 pivot;
uniform vec2 direction;
uniform float aspect;
varying vec3 tint;
varying vec3 world;
void main(){
  world=position;
  vec3 v=position-pivot;
  float lateral=dot(v.xz,vec2(direction.y,-direction.x));
  float depth=dot(v.xz,direction)+4.2;
  float height=v.y-3.2;
  float farZ=depth*.961-height*.276;
  // A three-metre near plane keeps walls behind the player out of the chase camera.
  gl_Position=vec4(1.45*lateral/aspect,1.45*(height*.961+depth*.276),farZ*1.078-6.24,farZ);
  tint=mix(color,vec3(1.,.79,.59),smoothstep(10.,70.,farZ)*.69);
}`
const fragment = `
precision mediump float;
varying vec3 tint;
varying vec3 world;
void main(){
  float band=fract((world.z+world.x*.38+world.y*.4)/4.);
  float sun=smoothstep(.08,.15,band)*(1.-smoothstep(.63,.7,band));
  vec3 shade=mix(vec3(.76,.87,.98),vec3(1.24,1.08,.91),sun);
  gl_FragColor=vec4(tint*shade,1.);
}`

export function renderer(canvas: HTMLCanvasElement, building: Mesh) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
  if (!gl) throw new Error('WebGL unavailable')
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader error')
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('WebGL link failed')
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0.49, 0.76, 0.88, 1)
  const position = gl.getAttribLocation(program, 'position')
  const color = gl.getAttribLocation(program, 'color')
  const pivot = gl.getUniformLocation(program, 'pivot')
  const direction = gl.getUniformLocation(program, 'direction')
  const aspect = gl.getUniformLocation(program, 'aspect')
  gl.enableVertexAttribArray(position)
  gl.enableVertexAttribArray(color)
  const fixed = gl.createBuffer()
  const moving = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, fixed)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(building.vertices), gl.STATIC_DRAW)
  const count = building.vertices.length / 6
  return {
    draw(x: number, z: number, yaw: number, actors: Mesh) {
      const scale = Math.min(1.5, devicePixelRatio)
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(aspect, width / height)
      gl.uniform3f(pivot, x, 0, z)
      gl.uniform2f(direction, Math.sin(yaw), Math.cos(yaw))
      for (const buffer of [fixed, moving]) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        if (buffer === moving)
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(actors.vertices), gl.DYNAMIC_DRAW)
        gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 24, 0)
        gl.vertexAttribPointer(color, 3, gl.FLOAT, false, 24, 12)
        gl.drawArrays(gl.TRIANGLES, 0, buffer === fixed ? count : actors.vertices.length / 6)
      }
    },
    destroy() {
      gl.deleteBuffer(fixed)
      gl.deleteBuffer(moving)
      gl.deleteProgram(program)
    },
  }
}
