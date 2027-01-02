import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

import { dress, wardrobe, type Look } from './wardrobe'

const files:Record<string,string>={
aisha:'aisha_formal',andre:'andre_casual',arjun:'arjun_smart',carlos:'carlos_casual',daniel:'daniel_formal',ethan:'ethan_casual',hannah:'hannah_casual',james:'james_formal',kenji:'kenji_formal',leo:'leo_smart',mei:'mei_casual',mia:'mia_smart',noah:'noah_smart',priya:'priya_casual'
}
const roles:Look[]=['office','khanna','neha','rocky','golu','hr','sharma','bhola','reveal']
const loader=new GLTFLoader()
const sources=new Map<string,ReturnType<GLTFLoader['loadAsync']>>()
function source(name:string){
 let data=sources.get(name)
 if(!data){
  data=loader.loadAsync(import.meta.env.BASE_URL+'assets/cast/'+files[name]+'.glb?wardrobe=1')
  sources.set(name,data)
  data.catch(()=>sources.delete(name))
 }
 return data
}
export function loadPerson(id:number){return loadLook(roles[id]!)}
export async function loadLook(look:Look){
 const name=wardrobe[look][0]
 // The two Rocketbox skeletons share their captured tracks across matching rigs.
 const rig=['aisha','hannah','mei','mia','priya'].includes(name)?'aisha':'arjun'
 const [body,bank,legs]=await Promise.all([source(name),source(rig),look==='run'?source('ethan'):undefined])
 const shorts=legs?.scene.getObjectByName('Outfit_original')?.clone() as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>|undefined
 const model=clone(body.scene)
 const person=new Person(model,bank.animations,look)
 dress(model,look,shorts)
 if(look==='sharma')person.supportTray()
 return person
}

export class Person {
  readonly root = new T.Group()
  private readonly mixer: T.AnimationMixer
  private readonly actions = new Map<string, T.AnimationAction>()
  private readonly face: T.Mesh[] = []
  private readonly bones = new Map<string, T.Bone>()
  private current?: T.AnimationAction
  private readonly rest = new Map<T.Bone, T.Quaternion>()
  private elapsed = 0

  constructor(model: T.Object3D, clips: T.AnimationClip[],readonly look:Look) {
    this.root.add(model)
    this.mixer = new T.AnimationMixer(model)
    model.traverse(part => {
      if (part instanceof T.Bone) this.bones.set(part.name.replace('mixamorig',''), part)
      if (part instanceof T.Mesh) {
        part.frustumCulled = false
        if (part.morphTargetDictionary) this.face.push(part)
      }
    })
    for (const clip of clips) this.actions.set(clip.name, this.mixer.clipAction(clip))
    this.update(.1, 'Idle')
  }

  private readonly trayArm=new Map<T.Bone,T.Quaternion>()
  supportTray(){
    for(const key of ['RightShoulder','RightArm','RightForeArm','RightHand']){
      const joint=this.bones.get(key)
      if(joint)this.trayArm.set(joint,joint.quaternion.clone())
    }
  }

  private morph(name: string, value: number) {
    for (const part of this.face) {
      const index = part.morphTargetDictionary?.[name]
      if (index !== undefined && part.morphTargetInfluences) part.morphTargetInfluences[index] = value
    }
  }

  // Apply a bend in the actor's own axes, independent of each exported joint's basis.
  bend(name: string, pitch: number, roll = 0, yaw = 0) {
    const joint = this.bones.get(name)
    if (!joint?.parent) return
    if (!this.rest.has(joint)) this.rest.set(joint, joint.quaternion.clone())
    const frame = joint.parent.getWorldQuaternion(new T.Quaternion()).invert()
      .multiply(this.root.getWorldQuaternion(new T.Quaternion()))
    const delta = new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, roll))
    joint.quaternion.premultiply(frame.clone().multiply(delta).multiply(frame.invert()))
  }

  joint(name:string) {
    return this.bones.get(name)?.getWorldPosition(new T.Vector3())
  }

  hand(side='Right') { return this.joint(side+'Hand') }

  update(dt: number, motion: string, speaking = false, angry = false, mouth?: number) {
    for (const [joint, rotation] of this.rest) joint.quaternion.copy(rotation)
    this.rest.clear()
    const run = motion === 'Run'
    const action = this.actions.get(run ? 'Walk' : motion) ?? this.actions.get('Idle')!
    if (this.current !== action) {
      this.current?.fadeOut(.17)
      action.reset()
      if (this.current) action.fadeIn(.17)
      action.play()
      this.current = action
    }
    action.timeScale = run ? 1.95 : motion === 'Walk' ? 1.28 : 1
    this.elapsed += dt
    this.mixer.update(dt)
    for(const [joint,pose] of this.trayArm)joint.quaternion.copy(pose)
    const t = this.elapsed
    if (run) {
      const cycle = action.time / action.getClip().duration * Math.PI * 2
      this.bend('Spine', .24)
      for (const side of ['Right','Left']) {
        const swing = Math.sin(cycle + (side === 'Right' ? 0 : Math.PI))
        this.bend(side + 'UpLeg', -.3 * swing)
        this.bend(side + 'Leg', .67 * Math.max(0, -swing))
        this.bend(side + 'Arm', .35 * swing + .16)
        this.bend(side + 'ForeArm', -.91)
      }
    }
    const blink = Math.max(0, 1 - Math.abs((t % 3.75) - 2.2) * 11)
    for (const side of ['Left','Right']) {
      this.morph('eyeBlink' + side, blink)
      this.morph('browDown' + side, angry ? .73 : 0)
      this.morph('mouthSmile' + side, angry ? 0 : speaking ? .28 : .1)
    }
    this.morph('browInnerUp', speaking ? .23 + .18 * Math.sin(t * 4) : .06)
    this.morph('jawOpen', speaking ? mouth === undefined ? .08 + .34 * Math.abs(Math.sin(t * 12) * Math.cos(t * 4)) : .46 * mouth : 0)
    this.morph('mouthFunnel', speaking ? (.18 + .16 * Math.sin(t * 13)) * (mouth ?? 1) : 0)
  }
}
