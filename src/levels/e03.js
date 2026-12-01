// ESCAPE 3 - THE SHAFT. A cube on a pad opens the door out of the start room onto the high platform; from there it is the long drop and the fling,
// with turrets being lowered onto the platform behind you and an incinerator under the gap. No hints.
import { slab, wall, carve, P, N } from './helpers.js';

const patch = { min: [0, -0.5, 0.5], max: [4, 0, 3.5] };
const floorBase = slab([-0.5, -0.5, 0], [5, 0, 4], N, 'floor_tile');

export default {
  id: 'e03', number: 13, title: 'ESCAPE', sub: 'THE SHAFT', escape: true, noHints: true, after: 'next',
  hint: '', ambience: 'ambience_chamber', killY: -12,
  spawn: { pos: [-11, 14, 2], yaw: -90 },
  slabs: [
    slab([-12, -0.5, 0], [-0.5, 14, 4], N, 'floor_tile'),                               // start room + platform (one block, top y = 14)
    ...carve(floorBase, [patch]),
    slab(patch.min, patch.max, P, 'wall_white'),
    slab([-5, -8, -8], [5, -6, 0], N, 'wall_dark'),                                     // pit under the gap (the incinerator sits in it)
    slab([-5, -8, -25], [5, 0, -8], N, 'floor_tile'),                                   // far platform
    // shaft walls
    slab([-5.5, -8, -25.5], [-5, 24, 0], N, 'wall_dark'),
    slab([5, -8, -25.5], [5.5, 24, 4.5], N, 'wall_dark'),
    slab([-5, -8, -25.5], [5, 24, -25], N, 'wall_dark'),
    slab([-5, -8, 4], [5, 3.5, 4.5], N, 'wall_dark'),
    slab([-5, 3.5, 4], [5, 24, 4.5], P, 'wall_white'),
    slab([-13, 24, -25.5], [5.5, 24.5, 4.5], N, 'wall_dark'),
    // start room walls
    slab([-12.5, -0.5, -0.5], [-12, 24, 4], N, 'wall_dark'),
    slab([-12.5, -8, 4], [-5, 24, 4.5], N, 'wall_dark'),
    slab([-12, -8, -0.5], [-5.5, 24, 0], N, 'wall_dark'),
    ...wall('x', -5.5, -5, 0, 4, 14, 24, [{ a0: 1, a1: 3, y0: 14, y1: 16.4 }], N, 'wall_dark'),   // room / platform wall with the door
  ],
  props: [
    { type: 'incinerator', min: [-5, -6, -8], max: [5, -4, 0] },
    { type: 'cube', pos: [-9.5, 14.31, 2.5] },
    { type: 'button', id: 'b1', pos: [-7.5, 14, 2] },
    { type: 'door', id: 'd1', min: [-5.45, 14, 1], max: [-5.05, 16.4, 3] },
    { type: 'dispenser', pos: [-2.6, 24, 2], first: 14, interval: 16, max: 1 },
    { type: 'exit', min: [-1.5, 0, -23], max: [1.5, 3, -20] },
    { type: 'robot', pos: [-3, 20, -6], ceiling: 24, scale: 1.4 },
  ],
  lights: [
    { pos: [-8, 20, 2], panel: false, intensity: 40, dist: 18 },
    { pos: [-2.5, 18, 2], panel: false, intensity: 34, dist: 18 },
    { pos: [2, 8, 2], panel: false, intensity: 30, dist: 16 },
    { pos: [0, 9, -15], panel: false, intensity: 34, dist: 18 },
    { pos: [0, -3, -4], color: 0xff6a20, intensity: 70, dist: 18, panel: false },
  ],
  links: [{ button: 'b1', door: 'd1' }],
  checkpoints: [{ min: [-5, 0, -24], max: [5, 3, -9], pos: [0, 0, -10], yaw: 0 }],
};
