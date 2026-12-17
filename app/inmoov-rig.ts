import * as THREE from "three"

// Geonho Bae's wrist_remix_V3 STEP and work/hand.webp.
// Hand i2 by Gaël Langevin, https://inmoov.fr/hand-i2/
// The visible tendon mechanism is represented by a pose model. These
// angles are visual joint rotations and should never be used as servo PWM.
export function rigInmoov(model: THREE.Group) {
  const RAD = Math.PI / 180
  const part = (name: string) => {
    const node = model.getObjectByName(name)
    if (!node) throw new Error(`InMoov model is missing ${name}`)
    return node
  }
  const fingers = ["little", "ring", "middle", "index"].map((name, i) => {
    const mount = part("root_" + name)
    const joints = [0, 1, 2].map(k => part(name + "_" + k))
    const spread = mount.rotation.z
    return { mount, joints, spread, i }
  })
  const thumb = part("root_thumb")
  const thumbBase = part("thumb_0")
  const thumbTip = part("thumb_1")
  const angle = thumb.rotation.z
  const clamp = (t: number) => Math.max(0, Math.min(1, t))

  // All distances are in the local, millimetre coordinate frames of the
  // original subassemblies. The knuckles retain their parent transforms.
  const pieces: {node: THREE.Object3D, home: THREE.Vector3, travel: THREE.Vector3, delay: number}[] = []
  function slide(node: THREE.Object3D, x: number, y: number, z: number, delay = 0) {
    pieces.push({ node, home: node.position.clone(), travel: new THREE.Vector3(x,y,z), delay })
  }
  slide(part("frontCover"), 107, -42, 134)
  slide(part("fasteners"), 116, -42, 154)
  slide(part("backCover"), -66, -6, -141)
  slide(part("forearm"), 0, -76, 0, .12)
  slide(part("bevelL"), -58, -31, 0, .08)
  slide(part("bevelR"),  58, -31, 0, .08)
  slide(part("collar"), 0, -31, 0, .08)
  for (const {mount,joints,i} of fingers) {
    slide(part("JX_" + i), 7 * (i - 1.5), -12, 62, .14)
    slide(mount, 20 * (i - 1.5), 33, 0, .10)
    slide(joints[1], 0, 19, 0, .21)
    slide(joints[2], 0, 19, 0, .27)
  }
  slide(part("JX_4"), 12, -23, 65, .14)
  slide(thumb, 61, -7, -5, .10)
  slide(thumbTip, 0, 20, 0, .23)

  function update(grip: number, amount = 0) {
    const open = clamp(amount)
    const t = clamp(grip) * (1 - THREE.MathUtils.smoothstep(open,0,.55))
    for (const {node,home,travel,delay} of pieces) {
      const d = clamp((open - delay) / (1 - delay))
      node.position.copy(home).addScaledVector(travel,d)
    }
    for (const { mount, joints, spread, i } of fingers) {
      // Progressively take up slack in the four lines from pinky to index.
      const g = t + (.35 - i * .19) * t * (1 - t)
      mount.rotation.z = spread * (1 - .86 * g)
      joints[0].rotation.x = RAD * (2 + (72 - i * .5) * g)
      joints[1].rotation.x = RAD * (3 + 81 * g * (1.18 - .18 * g))
      joints[2].rotation.x = RAD * (1 + (42 + i) * g * (.64 + .36 * g))
    }
    const u = t * (.68 + .32 * t)
    thumb.rotation.set(0, -1.08 * u, angle + .32 * u, "YXZ")
    thumbBase.rotation.x = RAD * (8 + 48 * u)
    thumbTip.rotation.x = RAD * (4 + 53 * u)
  }
  update(0)
  return { update }
}
