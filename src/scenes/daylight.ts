import * as T from 'three'

export function surfaces() {
  const maps = new Map<string,T.Texture>()
  function map(name:string) {
    let texture = maps.get(name)
    if (!texture) {
      texture = new T.TextureLoader().load(import.meta.env.BASE_URL+'assets/daylight/'+name+'.webp')
      texture.colorSpace = T.SRGBColorSpace
      texture.wrapS = texture.wrapT = T.RepeatWrapping
      texture.anisotropy = 1
      maps.set(name,texture)
    }
    return texture
  }
  // Project the finish in metres so adjacent faces on the batched room mesh line up.
  function finish(material:T.MeshBasicMaterial|T.MeshStandardMaterial,tile:number,size:number) {
    material.map = map('tile'+tile)
    material.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 surfacePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        surfacePoint = (modelMatrix * vec4(position,1.)).xyz;
      `)
      shader.fragmentShader = 'varying vec3 surfacePoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 n = abs(cross(dFdx(surfacePoint),dFdy(surfacePoint)));
        vec2 coord = n.y > max(n.x,n.z) ? surfacePoint.xz : n.x > n.z ? surfacePoint.zy : surfacePoint.xy;
        diffuseColor.rgb *= texture2D(map,coord / ${size.toFixed(2)}).rgb;
      `)
    }
    material.customProgramCacheKey = ()=>'surface'+size
  }
  return {map,finish,dispose:()=>maps.forEach(texture=>texture.dispose())}
}
