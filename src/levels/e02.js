// ESCAPE 2 - SORTING FLOOR. Two pads hold the door open together. The only cube starts on a belt that feeds the incinerator (grab it before it
// burns, it comes back), and the second weight has to be a turret from the ceiling dispensers carried across the pit through a portal. No hints.
import { slab, wall, P, N } from './helpers.js';

export default {
  id: 'e02', number: 12, title: 'ESCAPE', sub: 'SORTING FLOOR', escape: true, noHints: true, after: 'next',
  hint: '', ambience: 'ambience_chamber', killY: -12,
  spawn: { pos: [0, 0, 3], yaw: 0 },
  slabs: [
    slab([-4.5, -3.5, -3], [4.5, 0, 4], N, 'floor_tile'),
    slab([-4.5, -3.5, -14.5], [4.5, 0, -9], N, 'floor_tile'),
    slab([-4.5, -3.5, -9], [4.5, -3, -3], N, 'wall_dark'),
    slab([-5, -3.5, -3], [-4.5, 5, 4.5], P, 'wall_white'),
    slab([-5, -3.5, -9], [-4.5, 5, -3], N, 'wall_dark'),
    slab([-5, -3.5, -15], [-4.5, 5, -9], P, 'wall_white'),
    slab([4.5, -3.5, -15], [5, 5, 4.5], N, 'wall_dark'),
    slab([-4.5, -3.5, 4], [4.5, 5, 4.5], N, 'wall_dark'),
    slab([-5, 5, -15], [5, 5.5, 4.5], N, 'wall_dark'),
    ...wall('z', -15, -14.5, -4.5, 4.5, -3.5, 5, [{ a0: -1, a1: 1, y0: 0, y1: 2.4 }], N, 'wall_dark'),
    slab([-5, -0.5, -20], [5, 0, -15], N, 'floor_tile'),
    slab([-5, 5, -20], [5, 5.5, -15], N, 'wall_dark'),
    slab([-5, 0, -20], [-4.5, 5, -15], N, 'wall_dark'),
    slab([4.5, 0, -20], [5, 5, -15], N, 'wall_dark'),
    slab([-4.5, 0, -20], [4.5, 5, -19.5], N, 'wall_dark'),
  ],
  props: [
    { type: 'incinerator', min: [-4.5, -3, -9], max: [4.5, -1.5, -3] },
    { type: 'conveyor', min: [2.4, -0.1, -3], max: [3.9, 0, 3.8], dir: [0, -1] },
    { type: 'cube', pos: [3.15, 0.31, 3.2] },
    { type: 'dispenser', pos: [-2.6, 5, 1.5], first: 5, interval: 12, max: 1 },
    { type: 'dispenser', pos: [-0.8, 5, -1.2], first: 9, interval: 12, max: 1 },
    { type: 'button', id: 'bA', pos: [-2.5, 0, -1] },
    { type: 'button', id: 'bB', pos: [2, 0, -12] },
    { type: 'door', id: 'd1', min: [-1, 0, -14.95], max: [1, 2.4, -14.55] },
    { type: 'exit', min: [-2, 0, -19], max: [2, 3, -17] },
    { type: 'robot', pos: [0, 4.0, -6], ceiling: 5 },
  ],
  lights: [
    { pos: [0, 4.5, 2] }, { pos: [0, 4.5, -12] }, { pos: [0, 4.5, -17] },
    { pos: [0, -0.4, -6], color: 0xff6a20, intensity: 55, dist: 15, panel: false },
  ],
  links: [{ button: 'bA', door: 'd1' }, { button: 'bB', door: 'd1' }],
  checkpoints: [{ min: [-4.5, 0, -14], max: [4.5, 3, -9.2], pos: [0, 0, -10], yaw: 0 }],
};
