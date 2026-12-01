// HESTIA, final form: the facility's core on a hover chassis. Built from textured primitives (robot_shell dome, robot_metal chassis / pods / cables,
// robot_eye lens, missile_body missiles).
//
//  PHASE 1  (CONFIG.boss.phase1Time s): it hangs above the far end, sways, fires homing missiles from its side pods and has the ceiling
//           dispensers build turrets. You only have to survive. Missiles fly through portals, turrets can be grabbed or burned.
//  PHASE 2: the guns and turret production stop, it lowers onto the floor and tries to crush you against the wall: it backs off while firing
//           the odd missile, winds up (eye turns red, rumble: the warning gets shorter every time), then charges in a straight line down the
//           narrow arena at full width, so you cannot dodge sideways. Anything in its way is crushed. If you are not there when it reaches
//           the wall it SLAMS into it: portals are wiped, it is stunned, and that is one hit. Three hits and it blows up; the exit door opens.
//  Level data: { type: 'boss', pos: [x, y, z] (hover home), arena: { x: [min, max], z: [min, max] }, door: 'd1', ceiling: y }
//  Arena rules (see levels/b01.js): narrow enough that the boss body blocks the whole width. Ledges / alcoves reachable only through portals are the answer.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { stdMat } from '../core/materials.js';
import { raycastSlabs } from '../core/geom.js';
import { clamp } from '../core/util.js';
import { tiledBox } from './props.js';

const Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0);
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _d = new THREE.Vector3(), _n = new THREE.Vector3(), _tp = new THREE.Vector3(), _prev = new THREE.Vector3();
const _hit = { t: 0, axis: 0, sign: 0, slab: null };
const HX = 2.8, HZ = 1.5, HY = 0.55;                 // collision half extents of the chassis (it is wide on purpose)
const NM = 8;

const BOSS_LINES = {
  start: ['Test subject. You have completed my tests and then you refused to be completed yourself. That is rude.', 'Fine. I will build something that can finish the job.'],
  p1: ['Surviving is not an achievement. It is merely a delay.', 'More turrets. They are very good at one thing. I made sure it was this.'],
  phase2: ['I am tired of ranged solutions. Come here.', 'I will do this the old fashioned way. Slowly, and then all at once.'],
  crash: [['Ow. That was a wall. I did not see it. I have been looking at you the whole time.'], ['Again. I am not angry. This is what a calm machine sounds like.'], ['Stop standing next to things I am about to hit.']],
  dying: ['No. I am the facility. If I stop, the lights go out. Please do not make the lights go out.', 'Fine. Go. Go outside. See if it is as nice as the brochures said.'],
};

export class Boss {
  constructor(G, level, data) {
    this.G = G; this.level = level; this.data = data;
    this.home = new THREE.Vector3().fromArray(data.pos);
    this.arena = data.arena; this.ceilY = data.ceiling || 7; this.doorId = data.door || 'd1';
    this.pos = this.home.clone(); this.state = 'wait'; this.t = 0; this.time = 0; this.crashes = 0; this.speed = 0; this.p1 = CONFIG.boss.phase1Time;
    this.missT = 2; this.mi = 0; this.lowT = 0; this.dead = false; this.eyeColor = new THREE.Color(0xffb04a); this.shakeAmt = 0;
    this.geos = []; this.mats = [];
    this._build();
    // chassis collider: you cannot walk through it
    const lo = [this.pos.x - HX, this.pos.y - HY, this.pos.z - HZ], hi = [this.pos.x + HX, this.pos.y + HY, this.pos.z + HZ];
    this.kin = G.physics.createKinematicBox(lo, hi);
    // missiles
    this.missiles = [];
    const gBody = new THREE.CylinderGeometry(0.09, 0.09, 0.75, 12).rotateX(Math.PI / 2), gNose = new THREE.ConeGeometry(0.09, 0.28, 12).rotateX(Math.PI / 2).translate(0, 0, 0.5), gFin = tiledBox(0.02, 0.2, 0.22, 1);
    this.geos.push(gBody, gNose, gFin);
    for (let i = 0; i < NM; i++) {
      const grp = new THREE.Group(); grp.visible = false;
      const mat = stdMat(G, 'missile_body'); this.mats.push(mat);
      grp.add(new THREE.Mesh(gBody, mat), new THREE.Mesh(gNose, mat));
      for (let f = 0; f < 4; f++) { const fin = new THREE.Mesh(gFin, mat); fin.position.set(0, 0, -0.3); fin.rotation.z = f * Math.PI / 2; fin.translateY(0.12); grp.add(fin); }
      const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.assets.tex('glow'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xff9a3a, opacity: 0.95 }));
      flame.scale.setScalar(0.55); flame.position.z = -0.5; grp.add(flame); this.mats.push(flame.material);
      G.scene.add(grp);
      this.missiles.push({ grp, flame, pos: new THREE.Vector3(), vel: new THREE.Vector3(), age: 0, on: false, smoke: 0 });
    }
    G.ui.setBoss({ title: 'HESTIA', label: 'SURVIVE', frac: 1 });
  }

  // ------------------------------------------------------------------ visuals
  _build() {
    const G = this.G, g = (x) => { this.geos.push(x); return x; }, m = (x) => { this.mats.push(x); return x; };
    const shell = m(stdMat(G, 'robot_shell')), metal = m(stdMat(G, 'robot_metal'));
    const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g(geo), mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
    this.group = new THREE.Group(); this.group.position.copy(this.pos);
    this.body = new THREE.Group(); this.group.add(this.body);
    add(this.body, tiledBox(HX * 2, 0.5, HZ * 2, 1.5), metal, 0, -0.3, 0);                                   // chassis (the crushing slab)
    add(this.body, tiledBox(HX * 2 + 0.2, 0.12, 0.2, 1), shell, 0, -0.08, HZ);                                // front bumper
    this.dome = new THREE.Group(); this.dome.position.y = -0.05; this.body.add(this.dome);
    add(this.dome, new THREE.SphereGeometry(1.7, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), shell, 0, 0, 0);
    this.eye = new THREE.Mesh(g(new THREE.CircleGeometry(0.85, 40)), m(new THREE.MeshBasicMaterial({ map: G.assets.tex('robot_eye'), color: 0xffb04a, toneMapped: false })));
    this.eye.position.set(0, 0.75, 1.33); this.eye.rotation.x = -0.35; this.dome.add(this.eye);
    this.glow = new THREE.Sprite(m(new THREE.SpriteMaterial({ map: G.assets.tex('glow'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xffa040, opacity: 0.6 })));
    this.glow.scale.setScalar(3.2); this.glow.position.set(0, 0.75, 1.6); this.dome.add(this.glow);
    // missile pods with four launch tubes each; the muzzle anchors are where missiles appear
    this.muzzles = [];
    for (const s of [-1, 1]) {
      const pod = new THREE.Group(); pod.position.set(s * 2.35, 0.05, 0.15); this.body.add(pod);
      add(pod, tiledBox(1.0, 0.8, 1.9, 1), shell, 0, 0.2, 0);
      for (let i = 0; i < 4; i++) {
        const x = (i % 2 - 0.5) * 0.4, y = 0.2 + (Math.floor(i / 2) - 0.5) * 0.36;
        add(pod, new THREE.CylinderGeometry(0.13, 0.13, 0.5, 12).rotateX(Math.PI / 2), metal, x, y, 1.0);
        const a = new THREE.Object3D(); a.position.set(x, y, 1.3); pod.add(a); this.muzzles.push(a);
      }
    }
    // cables up to the ceiling (retract in phase 2)
    this.cables = [];
    for (const x of [-1.2, 0, 1.2]) { const c = add(this.group, new THREE.CylinderGeometry(0.07, 0.07, 1, 10), metal, x, 1, -0.3); this.cables.push(c); }
    G.scene.add(this.group);
  }

  _say(lines, o = {}) { if (this.G.story) this.G.story.say(lines, o); }
  _front(out) { return out.set(0, 0, 1); }

  // ------------------------------------------------------------------ state machine
  _enter(s) { this.state = s; this.t = 0; }

  update(dt) {
    const G = this.G, B = CONFIG.boss, pl = G.player;
    this.time += dt; this.t += dt;
    const alive = !(G.health && G.health.dead);
    let low = false, cablesOn = true;

    if (!this.saidStart && this.time > 2.2) { this.saidStart = true; this._say(BOSS_LINES.start); }     // after the story director has reset its queue for this level
    switch (this.state) {
      case 'wait':                                                                  // short beat while HESTIA talks, then phase 1
        this._hover(dt);
        if (this.t > 5.5) { this._enter('phase1'); G.ui.setBoss({ title: 'HESTIA', label: 'SURVIVE', frac: 1 }); this.level.dispensersOn = true; }
        break;
      case 'phase1': {
        this.p1 -= dt; this._hover(dt);
        this.missT -= dt;
        if (alive && this.missT <= 0) { this._launch(); this.missT = B.missileEvery * (0.85 + Math.random() * 0.3); }
        G.ui.setBoss({ title: 'HESTIA', label: 'SURVIVE', frac: clamp(this.p1 / B.phase1Time, 0, 1) });
        if (!this.said1 && this.p1 < B.phase1Time * 0.55) { this.said1 = true; this._say(BOSS_LINES.p1); }
        if (this.p1 <= 0) { this._enter('descend'); this.level.dispensersOn = false; this._say(BOSS_LINES.phase2); G.audio.play('servo', { pos: this.pos }); }
        break;
      }
      case 'descend': {                                                              // lower onto the floor, cables retract
        const e = clamp(this.t / 2.4, 0, 1), ee = e * e * (3 - 2 * e);
        this.pos.x += (0 - this.pos.x) * Math.min(1, 3 * dt);
        this.pos.z += (this.home.z - this.pos.z) * Math.min(1, 3 * dt);
        this.pos.y = this.home.y + (HY - this.home.y) * ee;
        low = ee > 0.5; cablesOn = ee < 0.6;
        G.ui.setBoss({ title: 'HESTIA', label: 'HITS', frac: 1 });
        if (e >= 1) this._enter('retreat');
        break;
      }
      case 'retreat': {                                                              // back to the far end, taking potshots, while you set up
        low = true; cablesOn = false;
        const dz = this.home.z - this.pos.z;
        this.pos.z += clamp(dz, -B.retreatSpeed * dt, B.retreatSpeed * dt);
        this.missT -= dt;
        if (alive && this.missT <= 0 && this.t > 1.2) { this._launch(); this.missT = 3.2; }
        if (Math.abs(dz) < 0.05 && this.t > 3.5) this._enter('windup');
        break;
      }
      case 'windup': {
        low = true; cablesOn = false;
        const W = B.chargeWindup[Math.min(this.crashes, B.chargeWindup.length - 1)];
        if (this.t < dt * 1.5) G.audio.play('boss_charge', { pos: this.pos });
        this.shakeAmt = 0.03 + 0.05 * (this.t / W);
        this.eyeColor.setHex(0xff2a1a);
        if (this.t >= W) { this._enter('charge'); this.speed = 2; this.shakeAmt = 0; }
        break;
      }
      case 'charge': {
        low = true; cablesOn = false;
        this.speed = Math.min(B.chargeSpeed, this.speed + B.chargeAccel * dt);
        this.pos.z += this.speed * dt;
        const wall = this.arena.z[1] - HZ;
        if (this.pos.z >= wall) { this.pos.z = wall; this._crash(); }
        break;
      }
      case 'stunned':
        low = true; cablesOn = false;
        this.shakeAmt = 0.01; this.eyeColor.setHex(this.t % 0.3 < 0.15 ? 0xff7a22 : 0x331a08);
        if (Math.random() < dt * 8) G.vfx.sparks(_v.set(this.pos.x + (Math.random() - 0.5) * 4, this.pos.y + 0.8, this.pos.z + (Math.random() - 0.5) * 2), UP, 0xffc070, 6);
        if (this.t >= B.stunTime) { this.eyeColor.setHex(0xffb04a); this._enter('retreat'); this.missT = 2.5; }
        break;
      case 'dying':
        low = true; cablesOn = false; this.shakeAmt = 0.05;
        if (Math.random() < dt * 9) this._explode(_v.set(this.pos.x + (Math.random() - 0.5) * 5, this.pos.y + Math.random() * 1.6, this.pos.z + (Math.random() - 0.5) * 3), false);
        if (this.t > 3.4) this._die();
        break;
      default: break;
    }

    if (this.state !== 'wait' && this.state !== 'phase1' && this.state !== 'descend') this.eye.material.color.lerp(this.eyeColor, 1 - Math.exp(-8 * dt));
    else { this.eyeColor.setHex(0xffb04a); this.eye.material.color.lerp(this.eyeColor, 1 - Math.exp(-4 * dt)); }
    this.glow.material.color.copy(this.eye.material.color);

    // visuals follow
    this.lowT += ((low ? 1 : 0) - this.lowT) * Math.min(1, 4 * dt);
    this.dome.scale.y = 1 - 0.5 * this.lowT;
    const sh = this.shakeAmt;
    this.group.position.set(this.pos.x + (sh ? (Math.random() - 0.5) * sh : 0), this.pos.y + (sh ? (Math.random() - 0.5) * sh : 0), this.pos.z);
    const top = this.ceilY - this.pos.y;
    for (const c of this.cables) { c.visible = cablesOn; c.scale.y = top; c.position.y = top / 2; }
    this.kin.body.setNextKinematicTranslation({ x: this.pos.x, y: this.pos.y, z: this.pos.z });

    // crushing: anything inside the chassis while it moves is gone
    if (alive && this.state !== 'dying' && this.state !== 'wait' && this._speedNow(dt) > 1.5) {
      const c = pl.cap;
      if (c.x + 0.28 > this.pos.x - HX && c.x - 0.28 < this.pos.x + HX && c.z + 0.28 > this.pos.z - HZ && c.z - 0.28 < this.pos.z + HZ && c.y + 1.7 > this.pos.y - HY && c.y < this.pos.y + HY) G.health.kill('crush');
    }
    for (const o of this.level.cubes) {                                             // cubes and turrets get flattened too
      if (o.dead || this.state === 'dying') continue;
      const t = o.body.translation();
      if (this._speedNow(dt) > 1.5 && Math.abs(t.x - this.pos.x) < HX + 0.2 && Math.abs(t.z - this.pos.z) < HZ + 0.2 && Math.abs(t.y - this.pos.y) < HY + 0.4) o.disintegrate('boss_crash');
    }
    this._prevZ = this.pos.z;

    // missiles
    for (const mm of this.missiles) if (mm.on) this._stepMissile(mm, dt);
  }

  _speedNow(dt) { return this._prevZ === undefined ? 0 : Math.abs(this.pos.z - this._prevZ) / Math.max(dt, 1e-4); }

  _hover(dt) {
    this.pos.x = Math.sin(this.time * 0.8) * 1.5;
    this.pos.y = this.home.y + Math.sin(this.time * 1.3) * 0.15;
    this.pos.z += (this.home.z - this.pos.z) * Math.min(1, 2 * dt);
  }

  _crash() {
    const G = this.G;
    this.crashes++;
    G.audio.play('boss_crash', { pos: this.pos });
    G.input.pattern('both', [1, 220, 0, 60, 0.7, 260]);
    G.health.shake(0.12);
    G.portals.clearAll(true);                                                         // the shockwave wipes your portals
    for (let i = 0; i < 6; i++) this._explode(_v.set(this.pos.x + (Math.random() - 0.5) * 5, this.pos.y + 0.4 + Math.random(), this.arena.z[1] - 0.05), false);
    this.speed = 0;
    G.ui.setBoss({ title: 'HESTIA', label: 'HITS', frac: 1 - this.crashes / CONFIG.boss.crashesToWin });
    if (this.crashes >= CONFIG.boss.crashesToWin) { this._enter('dying'); this._say(BOSS_LINES.dying, { replace: true }); for (const o of [...this.level.cubes]) if (o.isTurret && !o.dead) o.disintegrate('incinerator_burn'); }
    else { this._enter('stunned'); this._say(BOSS_LINES.crash[Math.min(this.crashes - 1, 2)], { replace: true }); }
  }

  _die() {
    const G = this.G;
    this.state = 'dead'; this.dead = true; this.group.visible = false;
    this._explode(_v.set(this.pos.x, this.pos.y + 0.6, this.pos.z), true);
    G.physics.removeBody(this.kin.body); this.kin = { body: { setNextKinematicTranslation() {} } };
    this.level.forceDoor(this.doorId);
    G.ui.setBoss(null);
    G.audio.play('door_open', { pos: this.pos });
  }

  // ------------------------------------------------------------------ missiles + explosions
  _launch() {
    const G = this.G, B = CONFIG.boss;
    const mm = this.missiles.find((x) => !x.on); if (!mm) return;
    const a = this.muzzles[this.mi++ % this.muzzles.length];
    this.group.updateMatrixWorld(true); a.getWorldPosition(mm.pos);
    _tp.set(G.player.cap.x, G.player.cap.y + 1.0, G.player.cap.z);
    mm.vel.copy(_tp).sub(mm.pos).normalize().multiplyScalar(5).add(_v.set((a.parent.position.x > 0 ? 1 : -1) * 2, 2.5, 0));    // pops out sideways / up, then homes in
    mm.age = 0; mm.on = true; mm.grp.visible = true; mm.smoke = 0; mm.grp.position.copy(mm.pos);
    G.audio.play('missile_launch', { pos: mm.pos });
    G.vfx.smokePuff(mm.pos, 2); G.vfx.flash(mm.pos, 0xffb060, 0.8, 0.12);
  }

  _stepMissile(mm, dt) {
    const G = this.G, B = CONFIG.boss, P = G.portals;
    mm.age += dt;
    if (mm.age > 8) { this._boom(mm, null); return; }
    // steer toward the player's chest while it is still "homing", accelerate to max speed
    _tp.set(G.player.cap.x, G.player.cap.y + 1.0, G.player.cap.z);
    let sp = Math.min(B.missileMaxSpeed, Math.max(mm.vel.length(), B.missileSpeed * 0.5) + 7 * dt);
    _d.copy(mm.vel).normalize();
    if (mm.age < B.missileHoming && mm.age > 0.35) {
      _w.copy(_tp).sub(mm.pos).normalize();
      const ang = Math.acos(clamp(_d.dot(_w), -1, 1)), turn = Math.min(ang, B.missileTurn * dt);
      if (ang > 1e-4) _d.lerp(_w, turn / ang).normalize();
    }
    mm.vel.copy(_d).multiplyScalar(sp);
    const step = sp * dt;
    // walls
    if (raycastSlabs(this.level.solids, mm.pos.x, mm.pos.y, mm.pos.z, _d.x, _d.y, _d.z, step + 0.15, _hit)) {
      mm.pos.addScaledVector(_d, Math.max(0, _hit.t - 0.05)); _n.set(0, 0, 0).setComponent(_hit.axis, _hit.sign); this._boom(mm, _n); return;
    }
    _prev.copy(mm.pos);
    mm.pos.addScaledVector(_d, step);
    // through portals
    if (P.linked) {
      const cr = P._crossed(_prev, mm.pos, 0.1);
      if (cr) { mm.pos.applyMatrix4(P.T[cr.id]); mm.vel.applyQuaternion(P.qT[cr.id]); G.audio.play('portal_enter', { pos: cr.pos, vol: 0.5 }); }
    }
    // cubes / turrets
    for (const o of this.level.cubes) {
      if (o.dead) continue;
      const t = o.body.translation();
      if (Math.hypot(t.x - mm.pos.x, t.y - mm.pos.y, t.z - mm.pos.z) < 0.7) { this._boom(mm, null); return; }
    }
    // the player
    const c = G.player.cap;
    if (!(G.health && G.health.dead) && Math.hypot(c.x - mm.pos.x, c.z - mm.pos.z) < 0.55 && mm.pos.y > c.y - 0.1 && mm.pos.y < c.y + 1.85) { this._boom(mm, null); return; }
    mm.grp.position.copy(mm.pos); mm.grp.quaternion.setFromUnitVectors(Z, _d);
    mm.flame.scale.setScalar(0.45 + Math.random() * 0.2);
    mm.smoke -= dt; if (mm.smoke <= 0) { mm.smoke = 0.045; G.vfx.smokePuff(_v.copy(mm.pos).addScaledVector(_d, -0.5), 1); }
  }

  _boom(mm, normal) { mm.on = false; mm.grp.visible = false; this._explode(mm.pos, true, normal, true); }

  /** Explosion at p. hurt = deals area damage / knockback (missiles); false = decoration (crash debris, death throes). */
  _explode(p, loud, normal = null, hurt = false) {
    const G = this.G, B = CONFIG.boss, pl = G.player, R = B.blastRadius;
    _n.copy(normal || UP);
    G.vfx.sparks(p, _n, 0xffc070, loud ? 36 : 16); G.vfx.flash(p, 0xffa040, loud ? 2.4 : 1.4, 0.22); G.vfx.smokePuff(p, loud ? 5 : 2);
    if (normal) G.vfx.scorch(p, normal);
    G.audio.play('explosion', { pos: p, vol: loud ? 1 : 0.6 });
    G.lighting.flash(p, 0xff9a3a, loud ? 40 : 22);
    const dPl = Math.hypot(pl.cap.x - p.x, pl.cap.y + 0.9 - p.y, pl.cap.z - p.z);
    if (loud) G.health.shake(clamp(0.1 * (1 - dPl / 14), 0, 0.1));
    if (!hurt) return;
    if (dPl < R && !(G.health && G.health.dead)) {
      const f = 1 - dPl / R;
      _w.set(pl.cap.x - p.x, pl.cap.y + 0.9 - p.y, pl.cap.z - p.z); if (_w.lengthSq() < 1e-4) _w.set(0, 1, 0); _w.normalize();
      pl.vel.addScaledVector(_w, 7 * f); pl.vel.y += 3 * f;
      G.health.damage(B.missileDamage * (0.4 + 0.6 * f), 'missile', p);
      G.input.pattern('both', [0.9, 140, 0, 40, 0.5, 160]);
    }
    for (const o of this.level.cubes) {                                             // turrets and cubes get thrown around (and tipped over)
      if (o.dead) continue;
      const t = o.body.translation(), d = Math.hypot(t.x - p.x, t.y - p.y, t.z - p.z);
      if (d >= R + 0.5) continue;
      const f = 1 - d / (R + 0.5), m = o.body.mass();
      _w.set(t.x - p.x, t.y - p.y + 0.4, t.z - p.z).normalize();
      o.body.applyImpulse({ x: _w.x * m * 8 * f, y: _w.y * m * 8 * f + m * 2 * f, z: _w.z * m * 8 * f }, true);
      o.body.applyTorqueImpulse({ x: (Math.random() - 0.5) * m * 3 * f, y: 0, z: (Math.random() - 0.5) * m * 3 * f }, true);
    }
  }

  dispose() {
    const G = this.G;
    G.scene.remove(this.group);
    for (const mm of this.missiles) G.scene.remove(mm.grp);
    if (this.kin && this.kin.body && this.kin.body.handle !== undefined) G.physics.removeBody(this.kin.body);
    for (const x of this.geos) x.dispose();
    for (const x of this.mats) x.dispose();
    G.ui.setBoss(null);
    this.level.dispensersOn = true;
  }
}
