import * as THREE from "three";

// Joint centres taken from the R3 CAD, in its original X, Y, Z millimetres.
const point = (x: number, y: number, z: number) =>
  new THREE.Vector3(x - 4.6, z - 44.2, 30 - y);
const { acos, atan2, exp, hypot, sin, tanh } = Math;
const arc = (x: number) => acos(THREE.MathUtils.clamp(x, -1, 1));

export function rigR3(model: THREE.Group) {
  const meshes: THREE.Mesh[] = [];
  model.traverse(node => {
    if (node instanceof THREE.Mesh) meshes.push(node);
  });
  const chassis = new THREE.Group();
  model.add(chassis);
  meshes.forEach(m => chassis.attach(m));

  function pivot(name: string, centre: THREE.Vector3, parent = chassis, tilt = 0) {
    const group = new THREE.Group();
    group.name = name;
    group.position.copy(centre);
    group.rotation.x = tilt;
    chassis.add(group);
    for (const m of meshes) {
      if (m.name.startsWith(name + "_")) group.attach(m);
    }
    if (parent !== chassis) parent.attach(group);
    return group;
  }

  // The export keeps each board, shell and hip assembly separate. CAD
  // components start in world space. Reparenting preserves every fastener.
  const part = (name: string) => pivot(name, new THREE.Vector3());
  const neck = part("Neck");
  const back = part("tail");
  const head = pivot("Head", point(5.5, -104.9, 114.8), neck);
  const left = pivot("EarL", point(-31.2, -115.9, 149), head);
  const right = pivot("EarR", point(42.1, -115.9, 149), head);
  const tail = pivot("Tail", point(5.5, 158.4, 34.6), back);
  const eyes = [-1, 1].map(side =>
    pivot(side < 0 ? "EyeL" : "EyeR", point(5.46 + side * 14.87, -130.6, 153.29),
      head, -atan2(0.51, 0.697)));

  const covers = { front: part("fore_cover"), vent: part("vent"), rear: part("aft_cover") };
  const cpu = part("pi"), hat = part("hat"), frontPCB = part("fore_pcb"), rearPCB = part("aft_pcb");
  const port = part("port"), oled = part("starboard"), mask = part("mask");
  const battery = part("battery"), belly = part("belly");
  const hips = {RF: part("HipRF"), LF: part("HipLF"), RB: part("HipRB"), LB: part("HipLB")};

  // Offsets in viewer millimetres. The head clears the top of the cover
  // before it lifts, and the PCBs follow once there is room inside.
  const moves: {group: THREE.Group, offset: THREE.Vector3, start: number, end: number}[] = [];
  function move(group: THREE.Group, x: number, y: number, z: number, start = .08, end = .92) {
    moves.push({group, offset:new THREE.Vector3(x,y,z), start, end});
  }
  move(neck, 0, 127, 176, 0, .75);
  move(mask, 0, 153, 211, .04, .86);
  move(back, 0, 28, -172, 0, .82);
  move(covers.front, 0, 220, 16, .16, .94);
  move(covers.vent, 0, 220, 0, .14, .92);
  move(covers.rear, 0, 220, -22, .12, .90);
  move(frontPCB, 0, 139, 38, .26, .97);
  move(rearPCB, 0, 139, -47, .26, .97);
  move(hat, 0, 146, 0, .26, .97);
  move(cpu, 0, 85, 0, .35, 1);
  move(belly, 0, -115, 0, 0, .85);
  move(battery, 0, -62, 0, .19, .96);
  move(hips.RF, 98, 0, 194);
  move(hips.RB, 105, 0, -68);
  move(hips.LF, -61, 0, 92);
  move(hips.LB, -38, 0, -118);
  move(port, -102, -20, 15, .21, 1);
  move(oled, 214, -46, -15, .21, 1);

  // Solve each pair of links in the sagittal plane so feet stay on the floor.
  // The pushrod follows the thigh and its servo crank follows the shin.
  function leg(name: keyof typeof hips, hipY: number, kneeY: number, kneeZ: number,
               footY: number, footZ: number, crankY: number, crankZ: number) {
    const hip = point(0, hipY, 42.5);
    const knee = point(0, kneeY, kneeZ);
    const end = point(0, crankY, crankZ);
    const thigh = pivot(name + "Thigh", hip, hips[name]);
    const shin = pivot(name + "Shin", knee, thigh);
    const lever = pivot(name + "Lever", hip, hips[name]);
    const rod = pivot(name + "Rod", end, lever);
    const a = hypot(kneeY - hipY, kneeZ - 42.5);
    const b = hypot(footY - kneeY, footZ - kneeZ);
    const upper = atan2(kneeZ - 42.5, kneeY - hipY);
    const lower = atan2(footZ - kneeZ, footY - kneeY);
    return (rise: number, shift: number) => {
      const y = footY - hipY + shift;
      const z = footZ - 42.5 - rise;
      const d = hypot(y, z);
      const heading = atan2(z, y);
      const alpha = heading + arc((a * a + d * d - b * b) / (2 * a * d)) - upper;
      const beta = heading - arc((b * b + d * d - a * a) / (2 * b * d)) - lower;
      thigh.rotation.x = alpha;
      shin.rotation.x = beta - alpha;
      lever.rotation.x = beta;
      rod.rotation.x = alpha - beta;
    };
  }
  const legs = [
    leg("RF", -104.6, -35.5, -29.8, -105.5, -104.8, -86.7, 62.7),
    leg("LF", -104.6, -34.8, -29.1, -106.5, -102.5, -86.2, 62.3),
    leg("RB", 118.7, 187.6, -30, 120.8, -107.9, 135.7, 63.4),
    leg("LB", 118.7, 196.9, -19.9, 139.8, -105.1, 133.1, 65.3),
  ];

  // The CAD poses leave the four sole surfaces at slightly different heights.
  const soleClearance = [3.12, 5.43, 0, 2.70];

  // Keep projected labels tied to the model even in arbitrary orbit views.
  function anchor(parent: THREE.Object3D, x:number, y:number, z:number) {
    const marker = new THREE.Object3D();
    marker.position.copy(point(x,y,z));
    chassis.add(marker);
    parent.attach(marker);
    return marker;
  }
  const anchors = [
    anchor(head, 5.46, -130.6, 153.29),
    anchor(covers.front, 4.6, -97, 79),
    anchor(rearPCB, 5.4, 64.4, 43.5),
    anchor(cpu, 4.6, -8, 43),
    anchor(hips.RF.getObjectByName("RFThigh")!, 104.1, -71.8, 8.1),
    anchor(battery, 4.6, -5.1, 10.8),
    anchor(oled, 76.1, -3, 32.5),
  ];

  function update(t: number, amount = 0) {
    const stage = THREE.MathUtils.clamp(amount, 0, 1);
    const live = 1 - THREE.MathUtils.smoothstep(stage, 0, .65);
    for (const {group, offset, start, end} of moves) {
      group.position.copy(offset).multiplyScalar(THREE.MathUtils.smoothstep(stage, start, end));
    }
    const clearance = sin(Math.PI * THREE.MathUtils.smoothstep(stage, 0, .75));
    neck.position.z += 49 * clearance;
    neck.position.y += 40 * clearance;
    const cycle = t % 12.4;
    const pulse = (at: number, width: number) => exp(-(((cycle - at) / width) ** 2));
    const listen = pulse(3.6, 0.85) + pulse(9.4, 0.78);
    const dip = pulse(6, 0.37) + 0.6 * pulse(6.69, 0.34);
    const rise = live * (1.6 * sin(2.2 * t) - 6.2 * dip + 2.4 * listen);
    const shift = live * (2.6 * sin(1.32 * t) + 4.8 * dip);
    chassis.position.set(0, rise, shift);
    for (let i = 0; i < legs.length; i++) legs[i](rise + soleClearance[i], shift);
    const sweep = tanh(1.6 * sin(0.96 * t + 1.22));
    head.rotation.set(0.4 + 0.06 * sin(t * 1.9) + 0.135 * dip - 0.065 * listen,
      0.08 + 0.37 * sweep + 0.05 * sin(2.8 * t), 0, "YXZ");
    left.rotation.x = 0.07 * sin(t * 3.5) - 0.37 * pulse(3.54, 0.2) - 0.24 * pulse(9.48, 0.28);
    right.rotation.x = 0.06 * sin(t * 3.5 + 1) - 0.25 * pulse(3.7, 0.24) - 0.4 * pulse(9.26, 0.18);
    tail.rotation.z = (0.22 + 0.12 * listen + 0.05 * sin(2 * t)) *
      sin(8.9 * t + 0.7 * sin(t * 2.4));
    head.rotation.x = THREE.MathUtils.lerp(.4, head.rotation.x, live);
    head.rotation.y = THREE.MathUtils.lerp(.45, head.rotation.y, live);
    left.rotation.x *= live;
    right.rotation.x *= live;
    tail.rotation.z *= live;
    const blink = pulse(2.07, 0.073) + pulse(6.9, 0.073) + pulse(10.8, 0.073);
    for (const eye of eyes) eye.scale.y = 1 - 0.94 * blink * live;
  }
  update(0);
  return { update, anchors };
}
