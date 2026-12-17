import * as THREE from "three";

// The STEP is assembled in millimetres. Each array is the translation of a
// subassembly at full separation, relative to its original mounting point.
const travel: Record<string, [number, number, number]> = {
  Body:    [ 32,   0, -76],
  Hatch:   [ 66,   0,-134],
  Front:   [-63,   8,  95],
  Keys:    [-82,  -6, 128],
  Ports:   [-23, -25,  44],
  Display: [-19,  34,  33],
  Camera:  [ -9,   4,  42],
  Logic:   [  0, -35,  -7],
  Speaker: [ 93,  18, -58],
  Servo:   [  2, -12, -55],
  ArmL:    [-40, -11, -61],
  ArmR:    [ 93, -10, -70],
  // One printed bracket connects both feet and their two mounting bosses.
  Legs:    [  0, -63,  15],
};

export function rigBmo(model: THREE.Group) {
  const meshes: THREE.Mesh[] = [];
  model.traverse((node) => {
    if (node instanceof THREE.Mesh) meshes.push(node);
  });

  // One transform per assembly, including all its differently coloured pieces.
  const parts = Object.entries(travel).map(([name, destination]) => {
    const group = new THREE.Group();
    group.name = name;
    const side = name === "ArmL" ? -1 : name === "ArmR" ? 1 : 0;
    if (side) group.position.set(side * 94.5, -51.75, -27.1);
    model.add(group);
    for (const mesh of meshes) {
      if (mesh.name.startsWith(name + "_")) group.attach(mesh);
    }
    return { name, group, side, rest: group.position.clone(), offset: new THREE.Vector3(...destination) };
  });

  // UV origin and orientation match a regular HTML canvas texture. The plane
  // sits on the HDMI screen behind the aperture, which masks its corners.
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(157, 91.6),
    new THREE.MeshBasicMaterial({ color: 0xcbfad3, toneMapped: false })
  );
  screen.name = "BMO_LCD";
  screen.position.set(0, 65.4, 8.5);
  parts.find(p => p.name === "Display")!.group.add(screen);

  // The supplied STL has an eight-degree sole rake. Seat both flat faces on
  // the desk, keeping the original STEP-to-STL transform inside the assembly.
  model.rotation.x = -8 * Math.PI / 180;

  // The CAD arms point upward. The 8° tilt leaves them hanging 14° forward
  // at rest. Rotate the visible arm about its axle, clear of the feet.
  const restAngle = THREE.MathUtils.degToRad(174);
  const rise = THREE.MathUtils.degToRad(176);
  const swing = THREE.MathUtils.degToRad(27);
  function update(timeInSeconds: number, amount: number) {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    const ease = (start: number, end: number) => THREE.MathUtils.smootherstep(timeInSeconds, start, end);
    const lift = ease(0.35, 1.05) * (1 - ease(3.4, 4.1));
    const wave = ease(0.96, 1.33) * (1 - ease(3.05, 3.4))
      * Math.sin((timeInSeconds - 0.96) * 2 * Math.PI / 0.83);
    for (const p of parts) {
      p.group.position.copy(p.rest).addScaledVector(p.offset, t);
      if (!p.side) continue;
      const greeting = p.side === 1 ? lift * rise + wave * swing : 0;
      p.group.rotation.x = restAngle + greeting * (1 - t);
    }
  }
  update(0, 0);
  return { update, screen };
}
