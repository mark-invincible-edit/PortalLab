// Cutscenes driven by the claw: 'grab' (end of chamber 10: the claw drops, closes around you and lifts you through the ceiling) and 'drop'
// (start of the escape arc: it carries you over the belt, lowers you onto it and lets go).
// While active the player is frozen and the VIEW (camera rig + avatar) is moved by `offset`; the physical capsule stays where it is, so nothing
// collides on the way. Player.place() and PlayerBody.update() add the offset. The vignette is forced on for comfort.
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { Claw } from '../world/claw.js';

const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const _p = new THREE.Vector3();

export class Cutscene {
  constructor(G) {
    this.G = G; this.active = false; this.mode = ''; this.t = 0; this.offset = new THREE.Vector3(); this.claw = null;
    this.done = null; this.ceilY = 7; this.open = 1; this.base = new THREE.Vector3(); this.leaving = false;
    this.vignette = 0;
  }

  _claw() { if (!this.claw) this.claw = new Claw(this.G); this.claw.group.visible = true; return this.claw; }

  /** Level changed: drop the claw (its scene objects were not part of the level). */
  reset() { this.active = false; this.leaving = false; this._free = false; this._grabbed = false; this._fading = false; this._released = false; this.mode = ''; this.offset.set(0, 0, 0); this.vignette = 0; if (this.claw) { this.claw.dispose(); this.claw = null; } this.done = null; }

  /** Grab the player where they stand and lift them out through the ceiling. onDone runs when the screen is black. */
  startGrab(onDone) {
    const G = this.G, pl = G.player;
    this.reset(); this.mode = 'grab'; this.t = 0; this.done = onDone; this.active = true; this.open = 1;
    this.ceilY = G.level.data.clawCeiling || 7;
    this.base.set(pl.head.x, 0, pl.head.z); this.gripY = pl.head.y + 0.62;
    this._claw(); G.audio.play('servo');
    G.gun.drop(true);
  }

  /** Level start: you hang from the claw high behind the belt; it carries you in, lowers you and releases. */
  startDrop(onDone) {
    const G = this.G, pl = G.player, d = G.level.data;
    this.reset(); this.mode = 'drop'; this.t = 0; this.done = onDone; this.active = true; this.open = 0;
    this.ceilY = d.clawCeiling || 7;
    const from = d.clawFrom || [0, 4.2, 8];
    this.from = new THREE.Vector3().fromArray(from);
    this.base.set(pl.head.x, 0, pl.head.z);
    this.offset.copy(this.from); this._claw();
    G.health.fadeSet(1); G.health.fadeTo(0, 1.6);                              // fade in from black
    G.gun.drop(true);
  }

  update(dt) {
    if (!this.active && !this.leaving) return;
    const G = this.G, pl = G.player, c = this.claw, C = CONFIG.escape;
    this.t += dt; const t = this.t;
    if (this.mode === 'grab') {
      const lift = Math.max(0.5, this.ceilY - 0.9 - this.gripY);              // how far the claw raises you
      if (t < 2.2) { const e = ease(t / 2.2); _p.set(this.base.x, (this.ceilY - 0.4) + (this.gripY - (this.ceilY - 0.4)) * e, this.base.z); this.open = 1; this.offset.set(0, 0, 0); this.vignette = 0; }
      else if (t < 3.1) { if (!this._grabbed) { this._grabbed = true; G.audio.play('claw_grab'); G.input.pattern('both', [1, 160, 0, 60, 0.6, 200]); } this.open = 1 - ease((t - 2.2) / 0.9); _p.set(this.base.x, this.gripY, this.base.z); this.vignette = 0.3; }
      else if (t < 5.9) { const e = ease((t - 3.1) / 2.8); this.open = 0; this.offset.set(0, lift * e, 0); _p.set(this.base.x, this.gripY + lift * e, this.base.z); this.vignette = 0.5; if (t > 4.2 && !this._fading) { this._fading = true; G.health.fadeTo(1, 1.4); } }
      else { this._finish(); return; }
      c.setPose(_p, this.open, this.ceilY);
    } else if (this.mode === 'drop') {
      const carry = C.clawCarryTime, lower = 1.7, rel = 0.7;
      const gy = pl.head.y + 0.62;
      if (t < carry) { const e = ease(t / carry); this.offset.set(this.from.x * (1 - e), this.from.y, this.from.z * (1 - e)); this.vignette = 0.45; }
      else if (t < carry + lower) { const e = ease((t - carry) / lower); this.offset.set(0, this.from.y * (1 - e), 0); this.vignette = 0.3; }
      else if (t < carry + lower + rel) { this.offset.set(0, 0, 0); this.open = ease((t - carry - lower) / rel); this.vignette = 0; if (!this._released) { this._released = true; G.audio.play('claw_grab'); G.audio.play('servo'); } }
      else {                                                                   // let go: you are free, the claw retracts upward on its own
        if (!this._free) { this._free = true; this.active = false; this.leaving = true; this.offset.set(0, 0, 0); this.vignette = 0; const cb = this.done; this.done = null; if (cb) cb(); }
        const e = ease((t - (carry + lower + rel)) / 1.6); _p.set(this.base.x, gy + e * (this.ceilY - gy), this.base.z); c.setPose(_p, 1, this.ceilY);
        if (e >= 1) this.reset();
        return;
      }
      _p.set(this.base.x + this.offset.x, gy + this.offset.y, this.base.z + this.offset.z);
      c.setPose(_p, this.open, this.ceilY);
    }
  }

  _finish() {
    this.active = false; this._grabbed = false; this._fading = false;
    const cb = this.done; this.done = null;
    if (cb) cb();
  }
}
