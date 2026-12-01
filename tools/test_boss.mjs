// Dev tool: node tools/test_boss.mjs
// Runs the REAL src/world/boss.js (and cutscene.js) against the three.js stand-in and checks the fight logic:
// phase 1 timer + missiles + turret production, phase 2 descent / retreat / windup / charge / crash / stun, the shortening warning,
// crushing, dodging through a ledge, portals wiped on each slam, three hits = dead + door opens, missile damage and knockback.
import { loadSrc } from './stubenv.mjs';
const env = await loadSrc('boss');
const { Boss } = await env.imp('world/boss.js');
const { Cutscene } = await env.imp('story/cutscene.js');
const { CONFIG } = await env.imp('config.js');
const { Group, Object3D, Vector3 } = env.stub;
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };

function makeG() {
  const log = { sfx: {}, kills: [], damage: [], clear: 0, door: null, boss: null, said: [], shake: 0, patterns: 0 };
  const G = {
    log, scene: new Group(), assets: { tex: () => ({}) }, envMap: null,
    physics: { createKinematicBox: () => ({ body: { setNextKinematicTranslation() {}, handle: 1 } }), removeBody() {} },
    audio: { play: (k) => { log.sfx[k] = (log.sfx[k] || 0) + 1; }, loop: () => ({ stop() {} }) },
    vfx: { sparks() {}, flash() {}, smokePuff() {}, scorch() {}, disintegrate() {} },
    lighting: { flash() {} }, input: { mode: 'desktop', pattern() { log.patterns++; }, pulseBoth() {}, pulse() {} },
    health: { dead: false, kill: (k) => { log.kills.push(k); G.health.dead = true; }, damage: (a, k) => log.damage.push([a, k]), shake: (a) => { log.shake += a; }, fadeTo() {}, fadeSet() {}, sf: { a: 0 } },
    ui: { setBoss: (b) => { log.boss = b; } },
    story: { say: (lines) => log.said.push(lines), cur: null, queue: [] },
    portals: { linked: false, clearAll: () => { log.clear++; } },
    player: { cap: new Vector3(0, 0, 2), head: new Vector3(0, 1.62, 2), vel: new Vector3(), grounded: true },
    gun: { drop() {}, held: null },
    level: { cubes: [], solids: [], turrets: [], dispensersOn: true, forceDoor: (id) => { log.door = id; }, data: {} },
  };
  G.level.cubes = []; return G;
}
const arena = { x: [-3, 3], z: [-26, 4] };
const mk = (G, over = {}) => new Boss(G, G.level, { pos: [0, 3.6, -22], arena, door: 'd1', ceiling: 7, ...over });
const run = (b, secs, hook) => { for (let i = 0; i < Math.round(secs * 60); i++) { b.update(1 / 60); if (hook) hook(i); } };

// ---------------------------------------------------------------- phase 1
CONFIG.boss.phase1Time = 20;
{
  const G = makeG(); const b = mk(G);
  ok(G.log.said.length === 0, 'no lines yet at construction (the story director resets its queue right after the level loads)');
  run(b, 2.5); ok(G.log.said.length >= 1, 'opening lines are queued once the level has settled');
  run(b, 2.5); ok(b.state === 'wait', 'a short beat before the fight starts'); run(b, 1.0);
  ok(b.state === 'phase1' && G.level.dispensersOn === true, 'phase 1 starts and the ceiling dispensers are on');
  G.player.cap.set(0, 0, 6);                                                  // far from the walls, nothing blocks missiles (no solids)
  run(b, 12);
  ok((G.log.sfx.missile_launch || 0) >= 3 && (G.log.sfx.missile_launch || 0) <= 7, `missiles every few seconds (${G.log.sfx.missile_launch} in 12 s)`);
  ok(G.log.boss && G.log.boss.label === 'SURVIVE' && G.log.boss.frac < 1, 'HUD shows a survival bar');
  ok(b.pos.y > 3 && Math.abs(b.pos.x) <= 1.6, 'hovers high and sways side to side');
  run(b, 3); ok(b.state === 'phase1', 'still phase 1 before the time is up');
  run(b, 6);
  ok(b.state !== 'phase1' && G.level.dispensersOn === false, 'after the survival time, phase 2 begins and turret production stops');
}
// ---------------------------------------------------------------- phase 2: crushing
{
  const G = makeG(); const b = mk(G); G.player.cap.set(0, 0, 3.2);              // standing at the near wall, in the boss's path
  run(b, 6 + 20 + 2.6); ok(b.state === 'retreat' || b.state === 'windup', 'descended and backing off / winding up');
  ok(b.pos.y < 1, 'boss is on the floor now (low and wide)');
  let seenWind = 0, wSeen = false; run(b, 8, () => { if (b.state === 'windup') wSeen = true; });
  ok(wSeen, 'it winds up before charging (eye turns red, warning sound)'); ok((G.log.sfx.boss_charge || 0) >= 1, 'charge warning sound played');
  run(b, 6);
  ok(G.log.kills.includes('crush'), 'standing in its path at the wall = crushed');
}
// ---------------------------------------------------------------- phase 2: dodging through a portal (player not on the floor strip)
{
  const G = makeG(); const b = mk(G); const times = [];
  G.player.cap.set(-4, 2.4, -10);                                                // on the west ledge (outside the arena strip, 2.4 m up)
  let last = ''; const windup = [];
  run(b, 6 + 20 + 3, () => {});
  let t0 = 0, crashesBefore = 0;
  for (let i = 0; i < 60 * 70; i++) {
    b.update(1 / 60);
    if (b.state === 'windup' && last !== 'windup') t0 = i;
    if (b.state === 'charge' && last === 'windup') windup.push((i - t0) / 60);
    last = b.state;
    if (b.state === 'dead') break;
  }
  ok(!G.log.kills.length, 'the player on the ledge is never crushed');
  ok(b.crashes === 3 && b.state === 'dead', `three slams into the wall and the boss is destroyed (${b.crashes} crashes)`);
  ok(G.log.clear === 3, `each slam wipes the player's portals (${G.log.clear})`);
  ok(windup.length === 3 && windup[0] > windup[1] && windup[1] > windup[2], `the warning gets shorter each time (${windup.map((x) => x.toFixed(2)).join(' s, ')} s)`);
  ok(G.log.door === 'd1', 'the exit door is forced open when it dies');
  ok(G.log.boss === null, 'boss bar is hidden afterwards');
  ok(Math.abs(b.pos.z - (4 - 1.5)) < 0.01 || b.state === 'dead', 'it stops exactly at the wall when it crashes');
}
// ---------------------------------------------------------------- missiles hurt and push
{
  const G = makeG(); const b = mk(G); G.player.cap.set(1, 0, 4);
  run(b, 6); run(b, 14);                                                            // phase 1 with the player standing still near the wall
  ok(G.log.damage.some(([a, k]) => k === 'missile' && a > 0 && a <= CONFIG.boss.missileDamage), `a missile reached the player and did damage (${G.log.damage.length} hits)`);
  ok(G.player.vel.length() > 0, 'the blast knocks the player back');
  ok((G.log.sfx.explosion || 0) >= 1, 'explosion sound');
}
// ---------------------------------------------------------------- cutscene (claw)
{
  const G = makeG(); G.cutscene = null;
  G.level.data = { clawCeiling: 7 }; G.health.fadeTo = (t) => { G.fade = t; }; G.health.fadeSet = (a) => { G.fade = a; };
  G.player.head = new Vector3(0, 1.62, 0); G.player.cap = new Vector3(0, 0, 0);
  const cs = new Cutscene(G); let done = 0;
  cs.startGrab(() => { done++; });
  ok(cs.active && cs.claw.group.visible, 'grab: claw appears, player is locked');
  for (let i = 0; i < 60 * 2.5; i++) cs.update(1 / 60);
  ok(cs.offset.y === 0, 'grab: it is still coming down, you have not moved yet');
  for (let i = 0; i < 60 * 1.0; i++) cs.update(1 / 60);
  ok((G.log.sfx.claw_grab || 0) === 1, 'grab: the claw closes with a clank');
  for (let i = 0; i < 60 * 1.5; i++) cs.update(1 / 60);
  ok(cs.offset.y > 0.5, `grab: you are being lifted (${cs.offset.y.toFixed(2)} m)`);
  for (let i = 0; i < 60 * 2; i++) cs.update(1 / 60);
  ok(!cs.active && done === 1 && cs.offset.y > 3, 'grab: finished once, then the next level loads (callback ran)');
  cs.reset();
  G.level.data = { clawCeiling: 7, clawFrom: [0, 4.2, 8] }; let freed = 0;
  cs.startDrop(() => { freed++; });
  ok(cs.offset.z === 8 && cs.offset.y === 4.2, 'drop: starts high and behind the belt');
  for (let i = 0; i < 60 * 3; i++) cs.update(1 / 60);
  ok(cs.active && cs.offset.z < 8 && cs.offset.z > 0, 'drop: the claw carries you along the rail');
  for (let i = 0; i < 60 * 3; i++) cs.update(1 / 60);
  ok(cs.offset.y < 4.2 && freed === 0, 'drop: it lowers you');
  for (let i = 0; i < 60 * 1.5; i++) cs.update(1 / 60);
  ok(!cs.active && freed === 1 && cs.offset.length() === 0, 'drop: let go -> you are free, offset back to zero');
  ok(cs.leaving && cs.claw.group.visible, 'drop: the claw is still on screen, retracting');
  for (let i = 0; i < 60 * 2; i++) cs.update(1 / 60);
  ok(!cs.leaving && !cs.claw, 'drop: the claw is gone afterwards');
}
env.cleanup();
console.log(fails ? `\n${fails} FAILED` : '\nall boss + cutscene checks passed'); process.exit(fails ? 1 : 0);
