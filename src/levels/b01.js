// BOSS - THE CORE. A narrow arena (6 m) that the boss body (5.6 m) blocks completely. Phase 1: survive 60 s of missiles and turret production.
// Phase 2: it drops to the floor and charges the wall. Get out of its way through portals (the alcoves on both sides are 2.4 m up and only reachable
// that way; the near wall takes portals too) and it slams into the wall: that is a hit. Three hits. Each slam wipes your portals. No hints.
import { slab, wall, P, N } from './helpers.js';

export default {
  id: 'b01', number: 15, title: 'ESCAPE', sub: 'THE CORE', escape: true, noHints: true, after: 'win', restartOnDeath: true,
  hint: '', ambience: 'ambience_chamber', killY: -10,
  spawn: { pos: [0, 0, 2], yaw: 0 },
  slabs: [
    slab([-3, -0.5, -26], [3, 0, 4], N, 'floor_tile'),
    slab([-3, -0.5, 4], [3, 7, 4.5], P, 'wall_white'),                                // near wall: the wall it slams into
    slab([-5.5, 7, -34.5], [5.5, 7.5, 4.5], N, 'wall_dark'),                           // ceiling over arena, alcoves and exit hall
    // side walls (with the two alcoves)
    slab([-3.5, -0.5, -34.5], [-3, 7, -14.5], N, 'wall_dark'), slab([-3.5, -0.5, -5.5], [-3, 7, 4.5], N, 'wall_dark'),
    slab([3, -0.5, -34.5], [3.5, 7, -14.5], N, 'wall_dark'), slab([3, -0.5, -5.5], [3.5, 7, 4.5], N, 'wall_dark'),
    // west alcove: ledge, back wall (portalable), end caps
    slab([-5, -0.5, -14], [-3, 2.4, -6], N, 'floor_tile'), slab([-5.5, -0.5, -14], [-5, 7, -6], P, 'wall_white'),
    slab([-5.5, -0.5, -14.5], [-3, 7, -14], N, 'wall_dark'), slab([-5.5, -0.5, -6], [-3, 7, -5.5], N, 'wall_dark'),
    // east alcove
    slab([3, -0.5, -14], [5, 2.4, -6], N, 'floor_tile'), slab([5, -0.5, -14], [5.5, 7, -6], P, 'wall_white'),
    slab([3, -0.5, -14.5], [5.5, 7, -14], N, 'wall_dark'), slab([3, -0.5, -6], [5.5, 7, -5.5], N, 'wall_dark'),
    // far wall with the exit doorway, exit hall
    ...wall('z', -26.5, -26, -3, 3, -0.5, 7, [{ a0: -1.5, a1: 1.5, y0: 0, y1: 2.6 }], N, 'wall_dark'),
    slab([-3, -0.5, -34], [3, 0, -26.5], N, 'floor_tile'),
    slab([-3, -0.5, -34.5], [3, 7, -34], N, 'wall_dark'),
  ],
  props: [
    { type: 'boss', pos: [0, 3.6, -22], arena: { x: [-3, 3], z: [-26, 4] }, door: 'd1', ceiling: 7 },
    { type: 'door', id: 'd1', min: [-1.5, 0, -26.45], max: [1.5, 2.6, -26.05] },
    { type: 'dispenser', pos: [0, 7, -5], first: 12, interval: 10, max: 1 },
    { type: 'dispenser', pos: [0, 7, -11], first: 18, interval: 10, max: 1 },
    { type: 'dispenser', pos: [0, 7, -17], first: 24, interval: 10, max: 1 },
    { type: 'cube', pos: [2, 0.31, 0] },
    { type: 'exit', min: [-2, 0, -33], max: [2, 3, -30] },
  ],
  lights: [
    { pos: [0, 6.5, 1] }, { pos: [0, 6.5, -7] }, { pos: [0, 6.5, -15] }, { pos: [0, 6.5, -23] },
    { pos: [-4.2, 5.5, -10], intensity: 18, dist: 9, panel: false }, { pos: [4.2, 5.5, -10], intensity: 18, dist: 9, panel: false },
    { pos: [0, 5.5, -31], color: 0xfff7e0, intensity: 90, dist: 16, panel: false },
  ],
  links: [],
  checkpoints: [],
};
