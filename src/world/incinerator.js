// Incinerator: a pit of fire. Anything whose feet go below the fire surface burns: the player dies ('fire'), cubes and turrets are destroyed.
// The pit itself (floor, walls) is built from slabs by the level; this prop is the animated fire, its sound and the kill zone.
// Level data: { type: 'incinerator', min: [x, y, z], max: [x, y, z] } (max.y = the fire surface).  Add an orange entry to the level's lights for glow.
// Textures: incinerator_fire.png (additive; black = transparent), glow.png for the heat haze sprite.
import * as THREE from 'three';
import { CONFIG } from '../config.js';

const _v = new THREE.Vector3();

export class Incinerator {
  constructor(G, level, data) {
    this.G = G; this.level = level; this.min = data.min; this.max = data.max; this.top = data.max[1];
    const w = this.max[0] - this.min[0], d = this.max[2] - this.min[2];
    this.center = new THREE.Vector3((this.min[0] + this.max[0]) / 2, this.top, (this.min[2] + this.max[2]) / 2);
    this.group = new THREE.Group(); this.group.position.copy(this.center);
    this.layers = []; this.mats = []; this.geos = [];
    const base = G.assets.tex('incinerator_fire');
    const addLayer = (geo, sx, sy, opacity, rot) => {
      const t = base.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
      const m = new THREE.MeshBasicMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity, side: THREE.DoubleSide, toneMapped: false });
      const mesh = new THREE.Mesh(geo, m); this.group.add(mesh);
      this.layers.push({ mesh, t, sx, sy }); this.mats.push(m); this.geos.push(geo); return mesh;
    };
    // flat fire surface (two layers drifting differently) + crossed flame curtains rising from it
    const flat = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    addLayer(flat, 0.05, 0.11, 0.95).position.y = 0.02; addLayer(flat, -0.07, 0.17, 0.7).position.y = 0.2;
    const nx = Math.max(1, Math.round(w / 2)), nz = Math.max(1, Math.round(d / 2));
    for (let i = 0; i < nx; i++) { const g = new THREE.PlaneGeometry(w / nx, 1.5); const m = addLayer(g, 0.0, 0.5 + 0.1 * (i % 3), 0.75); m.position.set(-w / 2 + (i + 0.5) * w / nx, 0.75, 0); m.rotation.y = 0.35; }
    for (let i = 0; i < nz; i++) { const g = new THREE.PlaneGeometry(d / nz, 1.5); const m = addLayer(g, 0.0, 0.45 + 0.1 * (i % 3), 0.75); m.position.set(0, 0.75, -d / 2 + (i + 0.5) * d / nz); m.rotation.y = Math.PI / 2 + 0.3; }
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.assets.tex('glow'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xff7a22, opacity: 0.55 }));
    this.glow.scale.setScalar(Math.max(w, d) * 1.3); this.glow.position.y = 0.8; this.group.add(this.glow); this.mats.push(this.glow.material);
    G.scene.add(this.group);
    this.t = Math.random() * 10; this.ember = 0;
    this.roar = G.audio.loop('incinerator_loop', this.center, 1.0);
  }

  update(dt) {
    const G = this.G; this.t += dt;
    for (const l of this.layers) { l.t.offset.x += l.sx * dt; l.t.offset.y += l.sy * dt; }
    this.glow.material.opacity = 0.45 + 0.15 * Math.sin(this.t * 7) + 0.08 * Math.sin(this.t * 17);
    this.ember -= dt;
    if (this.ember <= 0) {                                                    // embers rising
      this.ember = 0.1;
      _v.set(this.min[0] + Math.random() * (this.max[0] - this.min[0]), this.top + 0.1, this.min[2] + Math.random() * (this.max[2] - this.min[2]));
      G.vfx.sparks(_v, new THREE.Vector3(0, 1, 0), 0xff9a3a, 3);
    }
    const c = G.player.cap;
    if (c.x > this.min[0] && c.x < this.max[0] && c.z > this.min[2] && c.z < this.max[2] && c.y < this.top + 0.05) {
      if (!(G.health && G.health.dead)) G.health.kill('fire');
    }
    for (const o of this.level.cubes) {                                       // cubes and turrets burn
      if (o.dead) continue;
      const t = o.body.translation(), half = o.halfH || 0.3;
      if (t.x > this.min[0] && t.x < this.max[0] && t.z > this.min[2] && t.z < this.max[2] && t.y - half < this.top + 0.1) o.disintegrate('incinerator_burn');
    }
  }

  dispose() {
    this.G.scene.remove(this.group);
    if (this.roar) this.roar.stop();
    for (const l of this.layers) l.t.dispose();
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
  }
}
