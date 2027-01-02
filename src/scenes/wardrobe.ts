import { blockPrint } from './finishes'
import * as T from 'three'
const V = T.Vector3
type Garment = T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>
export const wardrobe = {
  pg: ['arjun', 'Arjun', 'PG room', 1, 1, 'tee', 0x838447, 0x333e44],
  office: ['arjun', 'Arjun', 'Office', 1, 1, 'rolled', 0x809fbc, 0x203049],
  night: ['arjun', 'Arjun', 'Late night', 1.045, 1, 'shirt', 0x77787f, 0x242535],
  ssb: ['arjun', 'Arjun', 'SSB', 1, 1, 'shirt', 0xfafafa, 0x1e2432],
  run: ['arjun', 'Arjun', 'Epilogue', 1, 1, 'tee', 0xa74f37, 0x243847],
  sharma: ['daniel', 'Sharma ji', 'Pantry', 1.03, .90, 'tee', 0xf1d9ad, 0x87664a],
  khanna: ['james', 'Khanna', 'VP', 1.24, 1.045, 'orig'],
  rocky: ['leo', 'Rocky', 'Colleague', .94, 1.025, 'shirt', 0xf65b37, 0x273353],
  neha: ['aisha', 'Neha', 'QA', 1.045, .995, 'tee', 0x164f54, 0x26446e],
  hr: ['hannah', 'Priya', 'HR', .965, 1.04, 'formal'],
  golu: ['carlos', 'Golu', 'Intern', 1.01, .915, 'tee', 0xfbb827, 0x273653],
  bhola: ['ethan', 'Bhola', 'Tapri', .93, .948, 'tee', 0xebe6ce, 0x3d685d],
  denim: ['andre', 'Staff 01', 'Denim', 1.11, 1.055, 'orig'],
  plum: ['mei', 'Staff 02', 'Plum', .99, .94, 'orig'],
  navy: ['kenji', 'Staff 03', 'Navy', 1.14, .99, 'orig'],
  saffron: ['priya', 'Staff 04', 'Saffron', 1.07, 1.014, 'shirt', 0xffac20, 0x293b47],
  sand: ['noah', 'Staff 05', 'Sand', .928, .977, 'orig'],
  rose: ['mia', 'Staff 06', 'Rose', 1.03, .972, 'orig'],
  reveal: ['daniel', 'Sharma ji', 'Reveal', 1.03, .90, 'orig']
} as const
export type Look = keyof typeof wardrobe

// Fit in the idle pose, then parent accessories to the rig so the mixer drives them.
export function dress(model: T.Object3D, look: Look, shorts?: Garment) {
  const bones: Record<string, T.Bone> = {}, parts: Record<string, Garment> = {}
  model.updateMatrixWorld(true)
  model.traverse(node => {
    if (node instanceof T.Bone) bones[node.name.replace('mixamorig', '')] = node
    if (node instanceof T.SkinnedMesh) parts[node.name] = node as Garment
  })
  const head = bones.Head!.getWorldPosition(new V()), L = bones.LeftHand!.getWorldPosition(new V()), R = bones.RightHand!.getWorldPosition(new V())
  const { x: hx, y: hy, z: hz } = head
  function place(b: string, geo: T.BufferGeometry, c: number | T.Material, x: number, y: number, z: number, rz = 0, rx = 0, ry = 0) {
    let mat = typeof c !== 'number' ? c : new T.MeshStandardMaterial({ color: c, roughness: .65 })
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz)
    bones[b]!.attach(mesh)
    return mesh
  }
  function box(b: string, c: number | T.Material, x: number, y: number, z: number, w: number, h: number, d: number, ...r: number[]) { return place(b, new T.BoxGeometry(w, h, d), c, x, y, z, ...r) }
  function orb(b: string, c: number | T.Material, x: number, y: number, z: number, w: number, h: number, d: number, ...r: number[]) { let geo = new T.SphereGeometry(1, 14, 10); geo.scale(w, h, d); return place(b, geo, c, x, y, z, ...r) }
  function rope(b: string, c: number, pts: [number, number, number][], r = .008) { return place(b, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new V(...p))), 10, r, 6), c, 0, 0, 0) }
  function badge(b: string, str: string, x: number, y: number, z: number, w: number, h: number, ink = '#102d3a', bg = '#fffcf0', rot = 0) {
    let cn = document.createElement('canvas'); cn.width = 256; cn.height = 256
    let ctx = cn.getContext('2d')!; ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.font = 'bold 204px Arial'; ctx.fillText(str, 128, 201, 224)
    let map = new T.CanvasTexture(cn); map.colorSpace = T.SRGBColorSpace
    place(b, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), x, y, z, rot)
  }
  const B = 'Spine2', A = 'Head', P = 'Hips', black = 0x15131a, gold = 0xdba538
  function paint(m: Garment, color: number, cut = '', grain = 0) {
    if (!m) return
    const mat = m.material = m.material.clone()
    mat.color.set(color); mat.roughness = .96; mat.metalness = 0
    mat.customProgramCacheKey = () => cut + grain
    mat.onBeforeCompile = s => {
      s.vertexShader = 'varying vec3 rest;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrest=position;')
      s.fragmentShader = 'varying vec3 rest;\n' + s.fragmentShader.replace('#include <map_fragment>', `
 vec3 swatch=diffuseColor.rgb;
 #include <map_fragment>
 #ifdef USE_MAP
 float cloth=dot(texture2D(map,vMapUv).rgb,vec3(.333));
 diffuseColor.rgb=swatch*(.43+1.1*sqrt(cloth));
 #endif
 float y=rest.y;float x=abs(rest.x);
 ${cut}
 diffuseColor.rgb*=1.+${grain.toFixed(3)}*sin(y*142.+sin(x*36.)*2.);
 `)
    }
  }
  const [, , , sx, sy, style, top = 0xffffff, trouser = 0xffffff] = wardrobe[look]
  const tee = style === 'tee', rolled = style === 'rolled', orig = style === 'orig', formal = style === 'formal'
  const outfit = orig ? 'original' : formal ? 'formal' : tee ? 'tee' : 'shirt'
  for (let [k, v] of Object.entries(parts)) v.visible = ['Body', 'Hair', 'Shoes', 'Skin_' + (rolled ? 'tee' : outfit), 'Outfit_' + outfit, 'Top_' + outfit, ...(orig || formal ? [] : ['Trousers'])].includes(k)
  const col = parts['Top_' + outfit]!
  if (!orig && !formal) {
    paint(col, top, rolled ? 'if(x>.438)discard;' : look==='neha' ? blockPrint : '', look === 'office' ? .016 : .014)
    paint(parts.Trousers!, trouser, look === 'neha' ? 'if(y>.685)discard;' : look === 'pg' ? 'if(x>.149 && y<.92) diffuseColor.rgb+=vec3(.08);' : '')
  }

  const ink = 0x292120
  function pinHair(c: number, mess = false) {
    orb(A, c, hx, hy + .176, hz + .011, .087, .049, .102)
    for (let j = -14; j <= 14; j += 2) {
      let u = j / 14, t = mess ? Math.sin(j * 6.98) : .12
      let v = hy + .215 - .036 * u * u + .006 * t
      rope(A, c, [[hx + u * .077, hy + .172 - .021 * u * u, hz + .086 - .037 * u * u], [hx + u * .079 - .007 * t, v - .013, hz + .071], [hx + u * .069 + .012 * t, v + .003 * t, hz + .026]], mess ? .011 : .009)
    }
    if (mess) for (let j = 0; j < 10; j++) {
      let u = Math.sin(j * 4), v = hy + .214 - .031 * u * u
      rope(A, c, [[hx + u * .06, v - .015, hz + .06], [hx + u * .07, v, hz + .04], [hx + u * .078 + .013 * Math.sin(j), v + .019 * Math.cos(j * 5), hz + .049]], .004)
    }
  }
  function collar(c: number) {
    for (let side of [-1, 1]) box(B, c, side * .047, 1.495, .114, .026, .115, .023, -side * .6)
  }
  function shoe(c: number) { paint(parts.Shoes!, c, 'if(y<.039) diffuseColor.rgb=vec3(.68,.62,.55);') }
  function cuff(side:number) {
    const key=side>0?'LeftForeArm':'RightForeArm'
    const elbow=bones[key]!.getWorldPosition(new V())
    const axis=(side>0?L:R).clone().sub(elbow).normalize()
    const geo=new T.CylinderGeometry(.059,.066,.096,22)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis))
    elbow.addScaledVector(axis,.04)
    place(key,geo,0x7395af,elbow.x,elbow.y,elbow.z)
  }
  function glasses() {
    for (const s of [-1, 1]) {
      const frame = new T.TorusGeometry(.032, .004, 10, 44)
      frame.scale(1, .79, 1)
      place(A, frame, black, hx + s * .038, hy + .083, hz + .128)
      rope(A, black, [[hx + s * .069, hy + .084, hz + .13], [hx + s * .087, hy + .087, hz + .072], [hx + s * .09, hy + .08, hz]], .003)
    }
    box(A, black, hx, hy + .087, hz + .13, .019, .005, .007)
  }
  function strap(b: string, c: number, x: number, y: number, z: number, w: number, h: number, r = 0) { box(b, c, x, y, z, w, h, .021, r) }

  function handItem(side: number, c: number, w: number, h: number, dy = 0) {
    const v = side > 0 ? L : R, b = side > 0 ? 'LeftHand' : 'RightHand'
    box(b, c, v.x + side * .014, v.y - .075 + dy, v.z + .056, w, h, .064, -side * .067)
  }
  if (look === 'pg' || look === 'run') {
    pinHair(0x271917, true)
    shoe(look === 'run' ? 0xb89970 : 0x475259)
    if (look === 'run') {
      paint(parts.Trousers!, 0x202e36, 'if(y<.885)discard;')
      col.geometry = col.geometry.clone()
      let pp = col.geometry.getAttribute("position")
      for (let j = 0; j < pp.count; j++)if (pp.getY(j) < 1.13) pp.setXYZ(j, pp.getX(j) * 1.205, pp.getY(j) - .105, pp.getZ(j) * 1.32)
      if (!shorts) throw new Error('Missing running shorts')
      const srcBones = shorts.skeleton.bones.map(b => bones[b.name.replace('mixamorig', '')]!)
      shorts.skeleton = new T.Skeleton(srcBones, shorts.skeleton.boneInverses)
      shorts.material = shorts.material.clone()
      shorts.material.onBeforeCompile = s => {
        s.vertexShader = 'varying vec3 p0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\np0=position;')
        s.fragmentShader = 'varying vec3 p0;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif(p0.y>.898)discard; if(p0.y>.50)diffuseColor.rgb*=vec3(.08,.18,.36);')
      }
      shorts.frustumCulled = false
      parts.Trousers!.parent!.add(shorts)
    }
  }
  if (look === 'office') {
    pinHair(0x201b18,true)
    rope(B,0x14202b,[[-.076,1.515,.046],[-.082,1.527,-.056],[0,1.527,-.102],[.082,1.527,-.056],[.076,1.515,.046]],.011)
    box(P,0x281f1c,0,1.008,-.095,.255,.028,.039)
    const watch=new T.MeshStandardMaterial({color:0x232426,roughness:.29,metalness:.35})
    place('LeftHand',new T.CylinderGeometry(.044,.044,.035,24),watch,L.x,L.y+.037,L.z)
    const shirt=col.geometry=col.geometry.clone()
    const vertices=shirt.getAttribute('position')
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
      const fit=Math.exp(-((y-1.12)**2)/.019)*Math.max(0,1-Math.abs(x)*3.8)
      vertices.setZ(i,z+Math.sign(z)*fit*(.009*Math.sin(90*y+12*x)+.012))
    }
    shirt.computeVertexNormals()
    for (let s of [-1, 1]) cuff(s)
    rope(B, 0x122c4b, [[-.074, 1.531, .029], [-.089, 1.436, .12], [-.024, 1.189, .171], [.077, 1.436, .127], [.069, 1.531, .034]], .008)
    box(B, 0x30445d, -.026, 1.133, .181, .086, .121, .012, -.13)
    box(B, 0xf1f3eb, -.026, 1.129, .191, .077, .092, .004, -.13)
    box(B, 0x187d99, -.023, 1.143, .195, .038, .038, .004, -.13)
  }
  if (look === 'night') {
    const c = 0x6f727b
    orb(B, c, 0, 1.506, -.093, .171, .101, .115)
    rope(B, 0x595b61, [[-.151, 1.52, -.02], [-.109, 1.484, .115], [-.003, 1.451, .14], [.108, 1.484, .115], [.142, 1.51, -.02]], .034)
    for (const s of [-1, 1]) rope(B, 0xe2ded2, [[s * .055, 1.47, .161], [s * .058, 1.394, .17], [s * .045, 1.29 + s * .022, .176]], .004)
    const po = new T.Shape()
    po.moveTo(-.11, 0); po.lineTo(-.115, .068); po.lineTo(-.064, .125); po.lineTo(.064, .125); po.lineTo(.115, .068); po.lineTo(.11, 0)
    place(B, new T.ShapeGeometry(po), 0x6b6b73, 0, 1.034, .174)
    const rim = new T.CylinderGeometry(.166, .158, .044, 40); rim.scale(1, 1, .92)
    place(B, rim, 0x676770, 0, 1.014, .012)
    rope(B, 0x84858b, [[-.111, 1.105, .177], [-.08, 1.133, .179], [-.065, 1.155, .177]], .003)
    rope(B, 0x84858b, [[.111, 1.105, .177], [.08, 1.133, .179], [.065, 1.155, .177]], .003)
  }
  if (look === 'ssb') { badge(B, '27', 0, 1.337, .176, .225, .174); collar(0xf6f4eb) }
  if (look === 'sharma' || look === 'reveal') {
    const grey = 0x858585
    pinHair(grey); paint(parts.Hair!, 0xa6a5a1)
    for (let s of [-1, 1]) {
      orb(A, grey, hx + s * .078, hy + .125, hz + .011, .025, .071, .064)
      orb(A, 0x777570, hx + s * .018, hy + .031, hz + .134, .025, .011, .012, -s * .24)
    }
    if (look === 'sharma') {
      let vest = col.clone(); vest.skeleton = col.skeleton; vest.geometry = col.geometry.clone(); col.parent!.add(vest)
      let pos = vest.geometry.getAttribute("position")
      for (let j = 0; j < pos.count; j++) { pos.setX(j, pos.getX(j) * 1.055); pos.setZ(j, pos.getZ(j) * 1.09) }
      paint(vest, 0x65442e, 'if(x>.198 || (y>1.357+x*.99))discard;', .042)
      for (const s of [-1, 1]) strap(B, 0x3e261a, s * .067, 1.432, .147, .018, .202, -s * .68)
      box(B, 0xeee0bf, -.15, 1.354, .138, .098, .364, .049, .035)
      for (let j = 0; j < 3; j++)strap(B, 0xb4472a, -.145, 1.205 + j * .012, .166, .098, .006)
      const arm = bones.RightForeArm!
      const rot = arm.getWorldQuaternion(new T.Quaternion())
      arm.quaternion.premultiply(rot.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(new V(1, 0, 0), -1.59)).multiply(rot))
      model.updateMatrixWorld(true)
      let v = bones.RightHand!.getWorldPosition(new V())
      box('RightHand', 0x6a4133, v.x + .055, v.y + .024, v.z + .045, .35, .028, .25)
      for (let j = 0; j < 3; j++) {
        let xx = v.x - .045 + j * .097
        place('RightHand', new T.CylinderGeometry(.035, .025, .096, 18), 0xbd6036, xx, v.y + .088, v.z + .06)
        place('RightHand', new T.CylinderGeometry(.033, .033, .005, 18), 0x512613, xx, v.y + .137, v.z + .06)
      }
    }
  }
  if (look === 'khanna') {
    const body = parts.Outfit_original!
    body.geometry = body.geometry.clone()
    const positions = body.geometry.getAttribute("position")
    for (let j = 0; j < positions.count; j++) {
      const x = positions.getX(j), y = positions.getY(j), z = positions.getZ(j)
      const belly = Math.exp(-Math.pow((y - 1.115) / .196, 2))
      if (Math.abs(x) < .21) positions.setXYZ(j, x * (1 + .114 * belly), y, z * (1 + .23 * belly))
    }

    const mat = new T.MeshStandardMaterial({ color: 0xfbb929, roughness: .24, metalness: .5 })
    place('LeftHand', new T.CylinderGeometry(.046, .044, .047, 30), mat, L.x, L.y + .028, L.z)
    orb('LeftHand', mat, L.x, L.y + .025, L.z + .046, .028, .028, .01)
    orb('LeftHand', black, L.x, L.y + .025, L.z + .056, .019, .019, .005)
    const tie = 0xb70c14
    orb(B, tie, -.009, 1.451, .127, .028, .035, .011)
    const shape = new T.Shape(); shape.moveTo(-.019, 0); shape.lineTo(-.039, -.238); shape.lineTo(0, -.28); shape.lineTo(.039, -.238); shape.lineTo(.019, 0)
    place(B, new T.ShapeGeometry(shape), tie, -.009, 1.452, .203)
  }
  if (look === 'rocky') {
    pinHair(0x171315); shoe(0xfaf9ef)
    for (let s of [-1, 1]) orb(B, 0x121924, .056 + s * .038, 1.415, .161, .035, .024, .011, -.29)
    box(B, black, .052, 1.426, .166, .112, .008, .009, -.29)
  }
  if (look === 'neha') {
    glasses()
    orb(A, ink, hx - .062, hy + .148, hz - .067, .069, .076, .067)
    orb(A, ink, hx - .103, hy + .026, hz - .082, .046, .13, .049, -.22)
    const skirt = new T.CylinderGeometry(.164, .221, .48, 48, 10); skirt.scale(1, 1, .86)
    const cloth=skirt.attributes.position!
    for(let i=0;i<cloth.count;i++){
      const x=cloth.getX(i),z=cloth.getZ(i)
      const pleat=1+.026*Math.cos(15*Math.atan2(z,x))
      cloth.setXYZ(i,x*pleat,cloth.getY(i),z*pleat)
    }
    skirt.computeVertexNormals()
    const printed=new T.MeshStandardMaterial({color:0x194e50,roughness:.98})
    printed.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 rest;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrest=position;')
      s.fragmentShader='varying vec3 rest;\n'+s.fragmentShader.replace('#include <map_fragment>',blockPrint)
    }
    place(P,skirt,printed,0,.889,.004)
    const hem = new T.CylinderGeometry(.216, .221, .022, 48); hem.scale(1, 1, .88)
    place(P, hem, 0xab915e, 0, .663, .004)
    for (let k = 0; k < 5; k++)orb(B, 0xf3b849, 0, 1.32 - k * .049, .154, .006, .006, .006)
    rope(B, 0x452624, [[-.128, 1.409, .01], [-.119, 1.374, .14], [.02, 1.18, .178], [.225, .884, .118]], .016)
    box(P, 0x583128, .224, .813, .101, .218, .275, .109, .085)
    box(P, 0x885432, .223, .876, .161, .225, .122, .016, .085)
    box(P, gold, .227, .828, .18, .043, .021, .015, .085)
  }
  if (look === 'hr') {
    if (parts.Hair!) paint(parts.Hair!, 0x382020); orb(A, 0x3b2619, hx, hy + .146, hz + .008, .091, .082, .107)
    orb(A, ink, hx, hy + .2, hz - .039, .075, .067, .074)
    for (let j = 0; j < 3; j++)box('LeftHand', [0x20445d, 0xf2c062, 0xb53037][j]!, L.x + .014 * j, L.y - .065, L.z + .044 + j * .014, .191, .266, .015, .16 - j * .074)
    box('LeftHand', 0xfff5db, L.x + .032, L.y - .003, L.z + .084, .111, .04, .01)
  }
  if (look === 'golu') {
    let pos = (col.geometry = col.geometry.clone()).getAttribute("position")
    for (let j = 0; j < pos.count; j++) { let y = pos.getY(j); pos.setXYZ(j, pos.getX(j) * 1.135, y - Math.max(0, 1.4 - y) * .29, pos.getZ(j) * 1.18) }
    orb(B, 0x254560, 0, 1.25, -.17, .262, .323, .164)
    for (let s of [-1, 1]) {
      rope(B, 0x243247, [[s * .16, 1.4, -.16], [s * .156, 1.507, .012], [s * .14, 1.393, .145], [s * .172, 1.165, .131], [s * .202, 1.05, -.036]], .023)
      orb(A, 0x1e2533, hx + s * .102, hy + .078, hz + .015, .032, .062, .054)
      orb(A, 0xc43b29, hx + s * .12, hy + .078, hz + .022, .02, .044, .046)
    }
    rope(A, 0x182032, [[hx - .107, hy + .089, hz + .017], [hx - .073, hy + .207, hz], [hx, hy + .237, hz], [hx + .08, hy + .207, hz], [hx + .11, hy + .089, hz + .017]], .014)
  }
  if (look === 'bhola') {
    pinHair(0x271917, true)
    const red = 0xba2922
    rope(B, red, [[-.14, 1.432, .093], [-.123, 1.541, 0], [.025, 1.54, -.074], [.13, 1.53, 0], [.148, 1.422, .097]], .048)
    for (let s of [-1, 1]) {
      const ht = s === 1 ? .55 : .333
      box(B, red, s * .129, 1.475 - ht / 2, .144, .102, ht, .046, -s * .064)
      for (let j = 0; j < 6; j++)strap(B, 0xffc793, s * .12, 1.51 - ht + .016 * j, .169, .1, .004, -s * .064)
    }
    for (let s of [-1, 1]) orb(A, 0x251915, hx + s * .018, hy + .033, hz + .133, .022, .008, .007, -s * .18)
  }
  if (look === 'sand') glasses()
  if (look === 'saffron') handItem(-1, 0x33475a, .17, .235)
  if (look === 'sharma' || look === 'bhola') {
    parts.Shoes!.visible = false
    for (let side of ['Left', 'Right']) {
      let joint = side + 'Foot', v = bones[joint]!.getWorldPosition(new V())
      orb(joint, 0x422b21, v.x, .019, v.z + .055, .067, .021, .143)
      orb(joint, 0xa56c4c, v.x, .055, v.z + .05, .055, .045, .125)
      orb(joint, 0xac795a, v.x, .093, v.z, .039, .1, .047)
      orb(joint, 0x583529, v.x, .071, v.z + .094, .062, .037, .033)
    }
  }

  model.scale.set(sx, sy, 1)
}
