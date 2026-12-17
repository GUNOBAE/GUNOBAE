import * as THREE from 'three'
import { transfer } from './so-trace'

// The CAD is in millimetres, Z up. Keep joint frames in that coordinate system
// until the single display transform on Mount. These angles are viewer offsets.
const rad = Math.PI / 180
const rest = [0, 46, -84, 62, 47, 28]
export const soJoints = [
  {ko: '베이스 회전', en: 'Base yaw', min: -105, max: 105, initial: rest[0]},
  {ko: '어깨', en: 'Shoulder', min: 8, max: 114, initial: rest[1]},
  {ko: '팔꿈치', en: 'Elbow', min: -136, max: -18, initial: rest[2]},
  {ko: '손목 굽힘', en: 'Wrist pitch', min: -45, max: 94, initial: rest[3]},
  {ko: '손목 회전', en: 'Wrist roll', min: 0, max: 220.53, initial: rest[4]},
  {ko: '손가락', en: 'Grip', min: 0, max: 100, initial: rest[5]},
]

// Measured spindle centres and positive axes from config/cad_axes.json.
const spindleData = [
  [-.09943, -7.55967, 64.31454, 0, .00872654, -.99996192],
  [-15.53931, -38.8766, 119.75723, .99996192, .0087262, .00007615],
  [-14.02794, 73.56469, 148.45676, .99992385, .00864972, .00880235],
  [-11.94563, -60.57682, 152.26255, .9998477, -.00015296, .0174514],
  [7.06181, -120.66049, 152.06542, -.00000066, .99996126, .00880268],
]

function smooth(u: number) {
  const t = THREE.MathUtils.clamp(u, 0, 1)
  return t*t*(3-2*t)
}
function mix(a: number[], b: number[], t: number) {
  return a.map((x,i) => x+(b[i]-x)*t)
}

// Reverse the transfer on alternate passes. The cube always stays where it was
// released until the fingers make contact again.
function sampleTransfer(seconds: number) {
  const t = (7.4 - Math.abs(7.4 - (seconds*1.86 % 14.8)))
  const k = Math.min(transfer.length - 1, Math.max(0, t * 10))
  const i = Math.min(Math.floor(k), transfer.length-2)
  const sample = mix(transfer[i], transfer[i+1], k-i)
  if (t > 6.4) {
    const f = smooth((t-6.4)/.85)
    for (let j=0;j<5;j++) sample[j] += (transfer[46][j]-sample[j])*f
  }
  return sample
}

type Pose = number[] & { digits?: number[], gestureGrip?: number }
export function soSequence(timeInSeconds: number): number[] {
  const data = sampleTransfer(timeInSeconds)
  const grip = 24 + 52*data[5]
  return Object.assign([...data.slice(0,5), grip], {
    digits: mix([24,24,21,20], [81,76,69,65], data[5]), gestureGrip: grip,
  })
}

// Simultaneous arm and left-hand show sequence. Preserve the two envelopes and
// relative joint amplitudes of demo_ah5_30kg_combo, with a shorter display clock.
const handKeys = [
  [0, 0,0,0,0], [.6,100,100,100,100], [1,100,0,100,100],
  [1.28,0,0,100,100], [1.56,0,0,0,100], [1.84,0,0,0,0],
  [2.35,98,0,98,75], [2.65,98,42,98,75], [2.95,98,0,98,75],
  [3.25,98,42,98,75], [3.55,98,0,98,75], [3.85,98,42,98,75],
  [4.15,98,0,98,75], [4.5,0,0,0,0], [5,0,95,0,96], [5.48,0,0,0,0],
  [5.96,0,0,99,99], [6.45,22,22,99,99], [6.88,0,0,99,99],
  [7.35,0,0,0,0], [7.8,10,94,10,94], [8.4,0,0,0,0],
]
function gesture(t: number) {
  const i = handKeys.findIndex(k=>k[0]>=t)
  if (i<=0) return [0,0,0,0]
  const a=handKeys[i-1], b=handKeys[i]
  return mix(a.slice(1), b.slice(1), smooth((t-a[0])/(b[0]-a[0])))
}

export function soWave(timeInSeconds: number): number[] {
  const t = (timeInSeconds*1.68) % 12.4
  const awake = smooth(Math.min(t,12.4-t)/2)
  const dance = t >= 6.4
  const u = THREE.MathUtils.clamp(t-(dance?6.4:2),0,4)
  const envelope = Math.sin(Math.PI*u/4)**2
  const wave = Math.sin(2*Math.PI*(dance ? .7 : .5)*u)*envelope
  const amplitudes = dance ? [75,40,52,50,12] : [85,32,45,45,10]
  const unfolded = [6,76,-110,45,63].map((v,i)=>v + wave*amplitudes[i]*360/4096)
  const digits = mix([28,28,28,28], gesture(t-2), awake)
  const grip = digits.reduce((a,b)=>a+b)/4
  return Object.assign([...mix(rest.slice(0,5),unfolded,awake),grip],{digits,gestureGrip: grip})
}

function handRig(model: THREE.Group) {
  const part = (name:string) => model.getObjectByName(name)!
  const palm = part('G0')
  // Local axes of the left-hand CAD, expressed in the SO-101 frame.
  const lateral = new THREE.Vector3(.5, 0, Math.sqrt(.75))
  const forward = new THREE.Vector3(0,-1,0)
  const normal = new THREE.Vector3().crossVectors(lateral,forward)
  const axes = new THREE.Matrix4().makeBasis(lateral,forward,normal)
  const delta=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z).applyMatrix4(axes)
  const handView=new THREE.Quaternion().setFromRotationMatrix(axes.clone().transpose())
    .premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.04,-.53,0,'YXZ')))
  const pieces = [
    {name:'Adapter', slide:delta(0,-57,0)},
    {name:'Socket', slide:delta(0,-31,0)},
    {name:'Dorsal', slide:delta(100,-12,-115), detail:delta(-204,24,-59)},
    {name:'Palmar', slide:delta(-94,62,152), detail:delta(164,-7,72)}
  ]
  const distances=[0,-1,1,-1]
  for(let i=0;i<4;i++)pieces.push({
    name:'Motors'+i,
    slide:i===3?delta(-39,-17,24):delta(distances[i]*26,18,12)
  })
  const shells=pieces.map(({name,slide,detail})=>{
    const node=part(name)
    palm.add(node)
    return {node,slide,detail}
  })
  const fingers = Array.from({length:28},(_,i)=>{
    const link = part('G'+(i+1))
    const digit = Math.floor(i/7), segment=i%7
    palm.add(link)
    // Keep each pair of servo horns, links and phalanges aligned.
    const travel = [66,88,66,20,37,20,37][segment]
    const x = distances[digit] * (segment < 3 ? 32:26)
    const slide=digit===3?delta(-35-travel,-18,21):delta(x,travel,12)
    return {link, digit, slide, keys:link.userData.grip as number[][]}
  })
  const q = new THREE.Quaternion()
  const p = new THREE.Vector3()
  const curl = (grip: number, digits?: number[], amount=0, focusHand=false) => {
    for (const {node,slide,detail} of shells)node.position.copy(focusHand && detail ? detail : slide).multiplyScalar(amount)
    for (const {link,digit,keys,slide} of fingers) {
      const f = THREE.MathUtils.clamp(digits?.[digit] ?? grip,0,100)*.01*(keys.length-1)
      const i = Math.min(keys.length-2,Math.floor(f))
      link.position.fromArray(keys[i]).lerp(p.fromArray(keys[i+1]), f-i).addScaledVector(slide,amount)
      link.quaternion.fromArray(keys[i],3).slerp(q.fromArray(keys[i+1],3),f-i)
    }
  }
  return {palm,curl,handView}
}

function supports() {
  const scene = new THREE.Group()
  scene.name='Transfer'
  for (const [x,y,r,color] of [[-146.9,-251.2,23,0x40596d],[-63.14,-285.02,28,0x21887b]]) {
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(r,r,164.5,48),
      new THREE.MeshStandardMaterial({color,roughness:.49,metalness:.13})
    )
    stand.rotation.x = Math.PI/2
    stand.position.set(x,y,82.25)
    scene.add(stand)
  }
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(36,36,36),
    new THREE.MeshStandardMaterial({color:0xff9418,roughness:.43})
  )
  cube.name='Block'
  scene.add(cube)
  return {scene,cube}
}

export function rigSo(model: THREE.Group) {
  const mount = model.getObjectByName('Mount')!
  const {palm,curl,handView} = handRig(model)
  const {scene,cube} = supports()
  mount.add(scene)
  mount.quaternion.setFromEuler(new THREE.Euler(-Math.PI/2,60*rad,0,'YXZ'))
  mount.scale.setScalar(.0052)
  mount.position.set(-.66,-.83,-.39)
  const names = ['Heading','Shoulder','Elbow','Wrist','Tool']
  const joints = spindleData.map((d,i)=>{
    const part=model.getObjectByName(names[i])!
    part.matrixAutoUpdate=false
    return {
      part, axis:new THREE.Vector3().fromArray(d,3).normalize(),
      centre:new THREE.Vector3().fromArray(d)
    }
  })
  // Splitting the open-source assembly into named, physically meaningful
  // groups lets the viewer see the printed links and their motor housings.
  const bind = mount.quaternion.clone()
  const inverse = bind.clone().invert()
  const displayPose = [0,46,-84,62,26]
  const layout: [string,number,number,number,number][]=[
    ['Housing',-1,-66,-160,0],
    ['Base',-1,-52,-78,-45],
    ['Board',-1,-110,-67,-55],
    ['BaseDrive',-1,-28,-111,56],
    ['Swivel',0,-9,-14,0],
    ['Heading',0,-2,3,0],
    ['HeadingDrive',0,68,2,62],
    ['Shoulder',1,-22,73,0],
    ['ShoulderDrive',1,-72,86,59],
    ['Elbow',2,22,152,0],
    ['ElbowDrive',2,71,188,70],
    ['Wrist',3,110,119,0],
    ['WristDrive',3,110,64,51],
    ['Tool',4,163,91,6],
    ['G0',4,269,24,18]
  ]
  const parts = layout.map(([name,j,x,y,z])=>{
    const node=model.getObjectByName(name)!
    node.matrixAutoUpdate=false
    return {node,j,offset:new THREE.Vector3(x,y,z).applyQuaternion(inverse)}
  })
  const pivot=new THREE.Vector3()
  const matrix=new THREE.Matrix4()
  const chain=joints.map(()=>new THREE.Matrix4())
  const update = (values: Pose, autoTime?: number, amount=0, focusHand=false) => {
    const split=THREE.MathUtils.clamp(amount,0,1)
    const prepare=THREE.MathUtils.smoothstep(split,0,.7)
    mount.quaternion.copy(focusHand?handView:bind)
    for(let i=0;i<joints.length;i++) {
      const {axis,centre} = joints[i]
      const angle = THREE.MathUtils.lerp(values[i] ?? rest[i],displayPose[i],prepare)*rad
      matrix.makeRotationAxis(axis,angle)
      pivot.copy(centre).applyMatrix4(matrix).negate().add(centre)
      matrix.setPosition(pivot)
      if(i) chain[i].multiplyMatrices(chain[i-1],matrix)
      else chain[i].copy(matrix)
    }
    for(const {node,j,offset} of parts) {
      node.visible=!focusHand||node===palm
      if (j===-1||focusHand) node.matrix.identity()
      else node.matrix.copy(chain[j])
      if (!focusHand) {
        pivot.setFromMatrixPosition(node.matrix).addScaledVector(offset,split)
        node.matrix.setPosition(pivot)
      }
      node.matrixWorldNeedsUpdate=true
    }
    // A slider edit takes precedence over the individual digit program.
    const grip=values[5] ?? rest[5]
    const digits=grip===values.gestureGrip?values.digits:undefined
    curl(grip*(1-prepare),digits&&prepare?digits.map(g=>g*(1-prepare)):digits,split,focusHand)
    scene.visible = autoTime!==undefined&&!focusHand&&split<.01
    if (autoTime!==undefined) {
      const data=sampleTransfer(autoTime)
      cube.position.fromArray(data,6)
      cube.rotation.z=-data[0]*rad
    }
  }
  update(soSequence(0),0)
  return {update}
}

export function rigGrip(model: THREE.Group) {
  const mount=model.getObjectByName('Mount')!
  const {palm,curl}=handRig(model)
  for(const child of [...mount.children]) if(child!==palm) mount.remove(child)
  mount.rotation.set(0,-94*rad,Math.PI,'ZYX')
  mount.scale.setScalar(.0106)
  mount.position.copy(new THREE.Vector3(15,-222,148).applyQuaternion(mount.quaternion)).multiplyScalar(-.0106)
  const update=(grip:number)=>curl(grip)
  update(22)
  return {update}
}
