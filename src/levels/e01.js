// ESCAPE 1 - LINE ONE. The claw drops you on the sorting belt; it runs into a tunnel and the incinerator. No hints.
// What it takes: the door at the far end is held shut by a pad (a dropped turret will do), the pit is too wide to jump, and the only white
// panels are small ones: one on the west wall before the tunnel mouth, one low on the far wall that you can only see through the tunnel mouth.
import { slab, wall, P, N } from './helpers.js';

export default {
  id: 'e01', number: 11, title: 'ESCAPE', sub: 'LINE ONE', escape: true, noHints: true, after: 'next', startCutscene: 'drop', clawCeiling: 7, clawFrom: [0, 4.2, 8],
  hint: '', ambience: 'ambience_chamber', killY: -12,
  spawn: { pos: [0, 0, 1.5], yaw: 0 },
  slabs: [
    slab([-3, -0.5, -19.5], [3, 0, 12.5], N, 'floor_tile'),                                   // bay + hall
    slab([-3, 0, 4], [3, 3, 4.5], N, 'wall_dark'),                                            // low wall: the claw flies over it, you cannot go back
    slab([-3, -0.5, 12.5], [3, 7, 13], N, 'wall_dark'),
    slab([-3.5, -4.5, -39.5], [-3, 7, -18], N, 'wall_dark'),
    slab([-3.5, -4.5, -18], [-3, 7, -14], P, 'wall_white'),                                   // panel A: west wall before the tunnel mouth
    slab([-3.5, -4.5, -14], [-3, 7, 13], N, 'wall_dark'),
    slab([3, -4.5, -39.5], [3.5, 7, 13], N, 'wall_dark'),
    slab([-3.5, 7, -39.5], [3.5, 7.5, 13], N, 'wall_dark'),
    ...wall('z', -20, -19.5, -3, 3, -0.5, 7, [{ a0: -1.5, a1: 1.5, y0: 0, y1: 2.0 }], N, 'wall_dark'),   // tunnel mouth: the belt goes in here
    slab([-3, -0.5, -22], [3, 0, -20], N, 'floor_tile'),
    slab([-3, -4.5, -28], [3, -4, -22], N, 'wall_dark'),                                      // pit floor under the fire
    slab([-3, -4.5, -33], [3, 0, -28], N, 'floor_tile'),                                      // far ledge
    slab([-3, -0.5, -33.5], [-1, 7, -33], P, 'wall_white'),                                   // panel B: far wall, left of the door
    slab([1, -0.5, -33.5], [3, 7, -33], N, 'wall_dark'),
    slab([-1, 2.4, -33.5], [1, 7, -33], N, 'wall_dark'),
    slab([-1, -0.5, -33.5], [1, 0, -33], N, 'floor_tile'),
    slab([-3, -0.5, -39], [3, 0, -33.5], N, 'floor_tile'),                                    // beyond the door
    slab([-3, -0.5, -39.5], [3, 7, -39], N, 'wall_dark'),
  ],
  props: [
    { type: 'conveyor', min: [-1.2, -0.1, -22], max: [1.2, 0, 3.9], dir: [0, -1] },
    { type: 'incinerator', min: [-3, -4, -28], max: [3, -2, -22] },
    { type: 'dispenser', pos: [-2.1, 7, -6], first: 7, interval: 14, max: 1 },
    { type: 'dispenser', pos: [2.1, 7, -13], first: 12, interval: 14, max: 1 },
    { type: 'button', id: 'b1', pos: [2.1, 0, -10] },
    { type: 'door', id: 'd1', min: [-1, 0, -33.45], max: [1, 2.4, -33.05] },
    { type: 'exit', min: [-2, 0, -38], max: [2, 3, -35] },
    { type: 'robot', pos: [0, 5.8, -16], ceiling: 7 },
    { type: 'sign', pos: [-2.97, 3.2, -9], yaw: 90, size: [1.2, 0.9], title: 'DANGER', sub: 'INCINERATOR', icon: 'goo' },
  ],
  lights: [
    { pos: [0, 6.5, 8] }, { pos: [0, 6.5, -1] }, { pos: [0, 6.5, -9] }, { pos: [0, 6.5, -17] },
    { pos: [0, -1.2, -25], color: 0xff6a20, intensity: 70, dist: 20, panel: false },
    { pos: [0, 5, -31], color: 0xffd9a0, intensity: 24, dist: 14, panel: false },
  ],
  links: [{ button: 'b1', door: 'd1' }],
  checkpoints: [],
};
