// The claw that grabs you after the tenth test. Built from textured primitives (robot_shell housing, robot_metal fingers / cable / rail).
// Pure visual: story/cutscene.js drives it. The housing hangs on a cable from the ceiling; four two-segment fingers open and curl shut.
import * as THREE from 'three';
import { stdMat } from '../core/materials.js';
import { tiledBox } from './props.js';

export class Claw {
  constructor(G) {
    this.G = G; this.group = new THREE.Group(); this.group.visible = false;
    this.geos = []; this.mats = [];
    const g = (x) => { this.geos.push(x); return x; }, m = (x) => { this.mats.push(x); return x; };
    const shell = m(stdMat(G, 'robot_shell')), metal = m(stdMat(G, 'robot_metal'));
    const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g(geo), mat); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
    add(this.group, new THREE.CylinderGeometry(0.42, 0.5, 0.32, 24), shell, 0, 0, 0);                    // housing
    add(this.group, new THREE.CylinderGeometry(0.3, 0.42, 0.16, 24), metal, 0, -0.22, 0);
    add(this.group, new THREE.CylinderGeometry(0.14, 0.14, 0.2, 16), metal, 0, 0.26, 0);
    this.cable = add(this.group, new THREE.CylinderGeometry(0.06, 0.06, 1, 10), metal, 0, 1, 0);         // scaled in setPose to reach the ceiling
    this.trolley = add(this.group, new THREE.BoxGeometry(0.9, 0.22, 0.9), shell, 0, 1, 0);
    this.fingers = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pivot = new THREE.Group(); pivot.position.set(Math.cos(a) * 0.36, -0.27, Math.sin(a) * 0.36); pivot.rotation.y = -a;   // local +X = outward
      const seg1 = new THREE.Group(); pivot.add(seg1);
      add(seg1, tiledBox(0.09, 0.6, 0.14, 1), metal, 0, -0.3, 0);
      const knee = new THREE.Group(); knee.position.y = -0.6; seg1.add(knee);
      add(knee, tiledBox(0.08, 0.5, 0.12, 1), metal, 0, -0.25, 0);
      add(knee, new THREE.ConeGeometry(0.06, 0.18, 8).rotateX(Math.PI), shell, 0, -0.55, 0);              // claw tip
      this.group.add(pivot); this.fingers.push({ seg1, knee });
    }
    G.scene.add(this.group);
  }

  /** pos = housing centre, open 0..1 (1 = wide open), ceilY = where the cable is anchored. */
  setPose(pos, open, ceilY) {
    this.group.position.copy(pos);
    const h = Math.max(0.2, ceilY - pos.y - 0.25);
    this.cable.scale.y = h; this.cable.position.y = 0.3 + h / 2; this.trolley.position.y = ceilY - pos.y;
    for (const f of this.fingers) { f.seg1.rotation.z = -0.28 + 1.1 * open; f.knee.rotation.z = 0.95 - 1.35 * open; }   // + = outward; closed fingers curl inward under the grip
  }

  dispose() { this.G.scene.remove(this.group); for (const x of this.geos) x.dispose(); for (const x of this.mats) x.dispose(); }
}
