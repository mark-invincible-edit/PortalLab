// ESCAPE 4 - FURNACE GATE. Stage one: a fizzler grid splits the hall (it wipes portals, cubes and turrets) and two live turrets cover the pad that
// opens the gate. Stage two: behind the gate an incinerator pit and a far wall that only accepts portals high up. No hints.
import { slab, wall, P, N } from './helpers.js';

export default {
  id: 'e04', number: 14, title: 'ESCAPE', sub: 'FURNACE GATE', escape: true, noHints: true, after: 'next',
  hint: '', ambience: 'ambience_chamber', killY: -12,
  spawn: { pos: [0, 0, 1.5], yaw: 0 },
  slabs: [
    slab([-4, -0.5, -17], [4, 0, 4], N, 'floor_tile'),
    slab([-4, -0.5, 4], [4, 5, 4.5], N, 'wall_dark'),
    slab([-4.5, 5, -35], [4.5, 5.5, 4.5], N, 'wall_dark'),
    slab([-4.5, -4.5, -16], [-4, 5, 4.5], P, 'wall_white'),                          // hall west wall: portalable
    slab([-4.5, -4.5, -17.5], [-4, 5, -16], N, 'wall_dark'),
    slab([-4.5, -4.5, -22], [-4, 5, -17.5], P, 'wall_white'),                        // pit zone: panel at the near end
    slab([-4.5, -4.5, -35], [-4, 5, -22], N, 'wall_dark'),
    slab([4, -4.5, -35], [4.5, 5, 4.5], N, 'wall_dark'),
    ...wall('z', -17.5, -17, -4, 4, -0.5, 5, [{ a0: -1, a1: 1, y0: 0, y1: 2.4 }], N, 'wall_dark'),
    slab([-4, -0.5, -21], [4, 0, -17.5], N, 'floor_tile'),                           // landing behind the gate
    slab([-4, -4.5, -27], [4, -4, -21], N, 'wall_dark'),                             // pit floor
    slab([-4, -4.5, -33], [4, 0, -27], N, 'floor_tile'),                             // far ledge
    slab([-4, -4.5, -34], [4, 2.5, -33], N, 'wall_dark'),                            // far wall: low part rejects portals
    slab([-4, 2.5, -34], [4, 5, -33], P, 'wall_white'),                              // upper part accepts them
  ],
  props: [
    { type: 'fizzler', axis: 'z', pos: [0, 1.25, -8.5], size: [8, 5.5] },
    { type: 'cube', pos: [1.5, 0.31, 0.5] },
    { type: 'turret', pos: [-2.8, 0, -15], yaw: 180, range: 13 },
    { type: 'turret', pos: [2.8, 0, -15], yaw: 180, range: 13 },
    { type: 'button', id: 'b1', pos: [0, 0, -12] },
    { type: 'door', id: 'd1', min: [-1, 0, -17.45], max: [1, 2.4, -17.05] },
    { type: 'incinerator', min: [-4, -4, -27], max: [4, -2, -21] },
    { type: 'dispenser', pos: [-1.5, 5, -3], first: 9, interval: 15, max: 1 },
    { type: 'dispenser', pos: [2.5, 5, -19.5], first: 6, interval: 14, max: 1 },
    { type: 'exit', min: [-2, 0, -32.5], max: [2, 3, -28.5] },
    { type: 'robot', pos: [0, 4.0, -4], ceiling: 5 },
  ],
  lights: [
    { pos: [0, 4.5, 1] }, { pos: [0, 4.5, -7] }, { pos: [0, 4.5, -13] }, { pos: [0, 4.5, -19] },
    { pos: [0, -1, -24], color: 0xff6a20, intensity: 65, dist: 18, panel: false },
    { pos: [0, 4.5, -30], color: 0xffd9a0, intensity: 26, dist: 14, panel: false },
  ],
  links: [{ button: 'b1', door: 'd1' }],
  checkpoints: [{ min: [-4, 0, -21], max: [4, 3, -17.6], pos: [0, 0, -19], yaw: 0 }],
};
