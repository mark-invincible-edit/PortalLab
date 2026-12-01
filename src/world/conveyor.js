// Conveyor belt. The floor under it is an ordinary slab (author it with its top at max.y); this prop adds the moving textured belt and the motion:
//  * the player standing on it is carried (Player.platformVel)
//  * cubes and turrets resting on it slide along (their horizontal velocity is pulled toward the belt's)
// Level data: { type: 'conveyor', min: [x, y, z], max: [x, y, z] (top surface = max.y), dir: [dx, dz] (unit, axis aligned), speed?: m/s }
// Texture: conveyor_belt.png, chevrons point toward +V = the way the belt moves; 1 tile = 1 m. Rails and rollers use robot_metal.png.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { stdMat } from '../core/materials.js';
import { tiledBox } from './props.js';

export class Conveyor {
  constructor(G, level, data) {
    this.G = G; this.level = level;
    this.min = data.min; this.max = data.max; this.top = data.max[1];
    const dx = data.dir[0], dz = data.dir[1], l = Math.hypot(dx, dz) || 1;
    this.dir = new THREE.Vector3(dx / l, 0, dz / l);
    this.speed = data.speed ?? CONFIG.escape.conveyorSpeed;
    this.vel = this.dir.clone().multiplyScalar(this.speed);
    const w = this.max[0] - this.min[0], d = this.max[2] - this.min[2], alongX = Math.abs(this.dir.x) > 0.5;
    const len = alongX ? w : d, wid = alongX ? d : w;
    this.group = new THREE.Group();
    this.group.position.set((this.min[0] + this.max[0]) / 2, this.top, (this.min[2] + this.max[2]) / 2);
    this.group.rotation.y = Math.atan2(-this.dir.x, -this.dir.z);              // local -Z = belt direction (the top face's V axis increases toward -Z)
    this.tex = G.assets.tex('conveyor_belt').clone(); this.tex.wrapS = this.tex.wrapT = THREE.RepeatWrapping; this.tex.repeat.set(wid, len); this.tex.needsUpdate = true;
    this.belt = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.08, len), stdMat(G, 'conveyor_belt', { map: this.tex, bumpMap: this.tex }));
    this.belt.position.y = -0.028; this.belt.receiveShadow = true;
    this.group.add(this.belt);
    // side rails + end rollers (robot_metal)
    const rail = (x) => { const r = new THREE.Mesh(tiledBox(0.14, 0.2, len + 0.1, 1), stdMat(G, 'robot_metal')); r.position.set(x, 0.05, 0); r.castShadow = true; r.receiveShadow = true; this.group.add(r); };
    rail(-wid / 2 - 0.07); rail(wid / 2 + 0.07);
    for (const z of [-len / 2, len / 2]) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, wid, 14).rotateZ(Math.PI / 2), stdMat(G, 'robot_metal'));
      roll.position.set(0, -0.0, z); this.group.add(roll);
    }
    G.scene.add(this.group);
    this.center = new THREE.Vector3((this.min[0] + this.max[0]) / 2, this.top, (this.min[2] + this.max[2]) / 2);
    this.hum = G.audio.loop('conveyor_loop', this.center, 0.6);
  }

  _inside(x, z, pad = 0) { return x > this.min[0] - pad && x < this.max[0] + pad && z > this.min[2] - pad && z < this.max[2] + pad; }

  update(dt) {
    const G = this.G;
    this.tex.offset.y -= this.speed * dt;                                     // texture runs toward +V (the belt direction)
    const c = G.player.cap;
    if (!G.cutscene.active && G.player.grounded && this._inside(c.x, c.z) && Math.abs(c.y - this.top) < 0.3) G.player.platformVel.copy(this.vel);
    const k = Math.min(1, 7 * dt);
    for (const o of this.level.cubes) {                                       // cubes and turrets ride along
      if (o.dead || o.held) continue;
      const t = o.body.translation();
      if (!this._inside(t.x, t.z)) continue;
      const half = o.halfH || 0.3;
      if (t.y - half - this.top > 0.2 || t.y - half - this.top < -0.3) continue;
      const v = o.body.linvel();
      o.body.setLinvel({ x: v.x + (this.vel.x - v.x) * k, y: v.y, z: v.z + (this.vel.z - v.z) * k }, true);
    }
  }

  dispose() {
    this.G.scene.remove(this.group);
    if (this.hum) this.hum.stop();
    this.tex.dispose();
  }
}
