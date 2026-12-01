// Turret dispenser: a hatch in the ceiling that periodically opens and drops a turret (up to `max` alive from this hatch). HESTIA "builds" turrets
// with it. The dropped turrets are normal free-standing turrets: grab them, carry them, set them on buttons, burn them.
// Level data: { type: 'dispenser', pos: [x, y, z] (y = ceiling underside), interval?, first?, max?, enabled?: false }
// level.dispensersOn (default true) switches every dispenser of the level (the boss and the escape cutscene use it).
// Textures: door_panel.png (housing and doors), hazard_stripe.png (frame), glow.png (warning lamp).
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { stdMat } from '../core/materials.js';
import { Turret } from './turret.js';
import { tiledBox } from './props.js';

export class Dispenser {
  constructor(G, level, data) {
    this.G = G; this.level = level; this.data = data;
    const D = CONFIG.dispenser;
    this.interval = data.interval ?? D.interval; this.max = data.max ?? D.max; this.openTime = D.openTime;
    this.timer = data.first ?? D.first; this.state = 'closed'; this.t = 0; this.open = 0; this.mine = []; this.enabled = data.enabled !== false;
    this.pos = new THREE.Vector3().fromArray(data.pos);
    this.group = new THREE.Group(); this.group.position.copy(this.pos);
    const house = new THREE.Mesh(tiledBox(1.7, 0.35, 1.7, 2), stdMat(G, 'door_panel')); house.position.y = 0.175; house.castShadow = true; this.group.add(house);
    for (const [x, z, w, d] of [[0, 0.8, 1.9, 0.14], [0, -0.8, 1.9, 0.14], [0.8, 0, 0.14, 1.5], [-0.8, 0, 0.14, 1.5]]) {
      const f = new THREE.Mesh(tiledBox(w, 0.06, d, 1), stdMat(G, 'hazard_stripe')); f.position.set(x, -0.0, z); this.group.add(f);
    }
    this.doors = [-1, 1].map((s) => { const m = new THREE.Mesh(tiledBox(0.78, 0.06, 1.46, 2), stdMat(G, 'door_panel')); m.position.set(s * 0.39, -0.03, 0); m.castShadow = true; this.group.add(m); return { m, s }; });
    this.lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.assets.tex('glow'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xff9a2a, opacity: 0 }));
    this.lamp.scale.setScalar(0.9); this.lamp.position.set(0, -0.2, 0); this.group.add(this.lamp);
    G.scene.add(this.group);
  }

  _alive() { this.mine = this.mine.filter((t) => !t.disposed && !t.dead && this.level.turrets.includes(t)); return this.mine.length; }

  update(dt) {
    const G = this.G, on = this.enabled && this.level.dispensersOn !== false && !(G.health && G.health.dead);
    this.t += dt;
    switch (this.state) {
      case 'closed':
        this.lamp.material.opacity = 0;
        if (on) {
          this.timer -= dt;
          if (this.timer <= 0) {
            if (this._alive() < this.max && this.level.turrets.length < 8) { this.state = 'warn'; this.t = 0; G.audio.play('dispenser_open', { pos: this.pos }); }
            else this.timer = 1.5;
          }
        }
        break;
      case 'warn':                                                           // blink, then the doors open
        this.lamp.material.opacity = 0.5 + 0.5 * Math.sin(this.t * 22);
        if (this.t > 0.7) { this.state = 'opening'; this.t = 0; }
        break;
      case 'opening':
        this.open = Math.min(1, this.open + dt / this.openTime);
        if (this.open >= 1) { this.state = 'drop'; this.t = 0; this._drop(); }
        break;
      case 'drop': if (this.t > 0.7) this.state = 'closing'; break;
      case 'closing':
        this.open = Math.max(0, this.open - dt / this.openTime);
        if (this.open <= 0) { this.state = 'closed'; this.timer = this.interval; this.lamp.material.opacity = 0; }
        break;
      default: break;
    }
    const e = this.open * this.open * (3 - 2 * this.open);
    for (const d of this.doors) d.m.position.x = d.s * (0.39 + e * 0.75);
  }

  _drop() {
    const G = this.G;
    const t = new Turret(G, this.level, { pos: [this.pos.x, this.pos.y - 1.7, this.pos.z], yaw: Math.random() * 360, dynamic: true });
    this.level.addDynamic(t, true);
    t.body.setLinvel({ x: 0, y: -2, z: 0 }, true);
    this.mine.push(t);
    G.vfx.smokePuff(this.pos, 2);
  }

  dispose() {
    this.G.scene.remove(this.group);
    this.group.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    this.lamp.material.dispose();
  }
}
