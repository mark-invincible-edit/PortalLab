# PortalLab asset manifest

Every external file the game loads. All paths are relative, lowercase and case-sensitive (GitHub Pages).
**Nothing here is required to boot.** Missing textures become procedurally generated art (src/core/proctex.js; real PNGs always win),
missing sounds are synthesized with WebAudio, a missing model is skipped. Every miss logs a console warning.
When the real file exists at the listed path, it is used automatically.

Texture rules used by the engine: albedo only, sRGB, mipmaps on, anisotropy capped at `render.anisotropy` (4).
"Tileable" textures use `RepeatWrapping`; the engine scales UVs so one tile covers the `meters` value from `config.textures`.
Level geometry uses world-aligned UVs, so tileable textures must tile seamlessly in both directions.
Every visible mesh in the game samples one of these textures. Exceptions that use no PNG: the portal quad shader (emissive),
the comfort vignette (screen-space VFX), and the optional IK debug lines (debug only).

## Textures (`assets/textures/*.png`)

| File | Res | Tileable | Tile size | Used by | Art-direction prompt (paste into an image generator) |
|---|---|---|---|---|---|
| `wall_white.png` | 512 | yes | 2 m | portalable wall/ceiling slabs | seamless tileable texture, flat off-white matte enamel wall panels, 1 m squares separated by thin recessed grooves, faint scuffs, sterile industrial test facility, orthographic front view, even lighting, no text, no perspective |
| `wall_dark.png` | 512 | yes | 2 m | non-portalable walls, door-frame lintels, fizzler posts, placeholder gun body | seamless tileable texture, dark graphite brushed steel wall panels, riveted seams, fine scratches, matte, orthographic front view, even lighting, no text |
| `floor_tile.png` | 512 | yes | 2 m | all floors and platform blocks | seamless tileable texture, mid grey rubberized industrial floor tiles, 0.5 m squares with thin dark joints, light wear, orthographic top-down view, even lighting |
| `glass.png` | 256 | no | 2 m | glass slabs (rejects portals) | pale cyan-grey glass pane with a thin dark metal frame border and faint diagonal reflection streaks, semi-transparent PNG (about 35% alpha in the glass area), flat orthographic |
| `hazard_stripe.png` | 256 | yes | 1 m | trim at the bottom of doors | seamless tileable diagonal black and yellow hazard stripes, flat, slightly worn paint, orthographic |
| `door_panel.png` | 512 | no | n/a | sliding doors (all faces) | front view of a heavy sliding industrial door panel, graphite steel with a central vertical seam, off-white stencil chevrons near the bottom edge, rivets, flat orthographic, no perspective |
| `cube_weighted.png` | 256 | no | n/a | weighted cube (same image on all 6 faces); only used when `assets/cube.glb` is missing | single face of a weighted storage cube, graphite steel plate with a beveled frame, circular off-white stencil mark in the center, corner bolts, flat orthographic, square |
| `button_pad.png` | 256 | no | n/a | floor button base and pad | top-down floor pressure pad, off-white circle with a concentric ring on a graphite square plate, subtle wear, flat orthographic, square |
| `goo.png` | 512 | yes | 4 m | toxic goo surface (scrolls slowly) | seamless tileable toxic green-yellow sludge, thick viscous swirls, top-down, no foam highlights, slightly dull, orthographic |
| `fizzler_grid.png` | 256 | yes | 1 m | fizzler field (additive blend, scrolls) | seamless tileable thin cyan-white vertical energy lines with fine horizontal scan lines on pure black background, emissive look, orthographic |
| `sign_plate.png` | 512 | no | n/a | chamber signs and the exit floor plate (text and pictograms are drawn on top at runtime) | blank off-white enameled sign plate, subtle wear, small screw holes in the corners, flat orthographic, leave the center empty |
| `ui_plate.png` | 256 | yes | 1 m | UI panel slats, placeholder gun barrel | seamless tileable dark graphite slatted metal plate, fine horizontal grooves, matte, orthographic |
| `blob_shadow.png` | 64 | no | n/a | fake blob shadows under cubes and the player | soft round black radial gradient on transparent background, alpha only falloff, centered, no hard edge |
| `spark.png` | 64 | no | n/a | spark particles (additive) | small bright white-yellow four-point star spark with soft falloff on transparent background |
| `glow.png` | 128 | no | n/a | glow particles, bolt, flashes, exit beacon, pointer rays (additive) | soft white radial glow, smooth falloff to fully transparent edge, centered |
| `smoke.png` | 128 | no | n/a | smoke puffs | soft light-grey smoke puff with noisy cloudy edges on transparent background, centered |
| `scorch.png` | 128 | no | n/a | scorch decal where shots hit non-portalable surfaces | irregular black burn mark with a soft radial edge on transparent background, centered, slightly uneven |
| `portal_noise.png` | 256 | yes | 1 m | portal rim shimmer and swirl (red channel is used) | seamless tileable greyscale cloudy fractal noise, mid contrast, no alpha, no visible seams |
| `robot_shell.png` | 512 | no | n/a | HESTIA's housing: the eye unit, the claw housing and the boss dome / pods (stretched over each part) | glossy black enamel armour plating with fine panel seams, a thin orange accent stripe, small rivets, subtle scratches, flat orthographic, square |
| `robot_metal.png` | 256 | yes | 1 m | claw fingers, cables, conveyor rails and rollers, boss chassis, dispenser trim, fallback turret | seamless brushed steel with horizontal grain, panel seams every half tile, small bolts, scuffs, mid grey |
| `robot_eye.png` | 256 | no | n/a | HESTIA's eye lens (eye unit, boss, fallback turret). **Greyscale on purpose: the game tints it amber / red** | circular camera lens seen straight on: black rim, bright white pupil highlight, concentric iris rings with fine radial streaks, greyscale, black background |
| `conveyor_belt.png` | 256 | yes | 1 m | conveyor belts (scrolls). Chevrons must point toward the TOP of the image = the direction the belt moves | seamless dark rubber conveyor belt, evenly spaced raised ribs across the belt, bold yellow chevron arrows pointing up, worn edges |
| `incinerator_fire.png` | 256 | yes | 2 m | the incinerator flames (additive: **black is transparent**, bright is flame; scrolls) | seamless tileable fire on pure black: orange and yellow flame tongues rising, white-hot cores, no smoke, no background |
| `missile_body.png` | 256 | no | n/a | the boss's missiles (wrapped around the body and fins) | military missile skin, light grey with two red bands and black stripes, stencilled markings, panel lines, flat orthographic, square |

## 3D models (`assets/*.glb`)

| File | Status | Real-world size | PNG textures | Notes |
|---|---|---|---|---|
| `assets/playermodel.glb` | **EXISTS** | auto-fit to `models.playermodel.targetHeight` (1.75 m) | embedded materials | Mixamo rig, T-pose, no clips. Orientation, scale and bone names are auto-detected (see README). |
| `assets/turret.glb` | **YOU ADD IT** (optional; without it a simple built-in post turret is used) | scaled so its IDLE-pose height = `models.turret.targetHeight` (1.2 m), feet at the prop position | embedded | Skinned, with five animation clips. The text after the `\|` in each clip name is what the game looks for: `Turret_01_reference_skeleton \| idle` (loop, nobody around), `\| deploy` (once, guns come out), `\| idlealert` (loop, guns out, watching), `\| fire` (loop, shooting), `\| retract` (once, guns go back in). The model's FRONT must be +Z (else set `models.turret.rotationOffset: [0, 180, 0]`). Gun ends: any node / bone whose name contains `muzzle` (regex `models.turret.muzzleNodes`); bullets alternate between them and the flash follows the animation. If none matches, `muzzleFallback` points are used and a console warning says so. |
| `assets/cube.glb` | **INCLUDED** (generated by `tools/make_cube_glb.py`; replace it with your own) | auto-fitted so its longest side = `physics.cubeSize` (0.6 m) and centered on the physics body | embedded materials (or none) | The weighted cube. Y up, any size / pivot / orientation works (`models.cube.fit`, `rotationOffset`, `positionOffset`, `overrideMaterials`). The physics collider is always a 0.6 m box, so keep the model roughly cubic. If missing, the cube falls back to a textured box using `cube_weighted.png`. |
| `assets/portalgun.glb` | **EXISTS** | auto-normalized to `models.portalgun.targetLength` (0.34 m) | embedded materials | Optional child node named `muzzle` = shot origin, else `muzzleOffset`. |

**No other `.glb` files are needed.** The cube is a model (`cube.glb`); the other puzzle props (button, door, fizzler, goo, signs) are built from textured primitives.
If `cube.glb` fails to load, the cube is a textured box (`cube_weighted.png`).
If `portalgun.glb` fails to load, a primitive placeholder gun is built from `wall_dark.png` and `ui_plate.png`.
If `playermodel.glb` fails to load, the game runs without a body (gun still works).

## Sounds (`assets/sounds/*.mp3`)

All of these have a **WebAudio synthesized fallback** (generated into an AudioBuffer at startup, see `src/core/audio.js`),
so none is required. Positional = uses a PannerNode at the event position; otherwise global.

| File | ~Duration | Loop | Trigger | Description |
|---|---|---|---|---|
| `portal_open_blue.mp3` | 0.5 s | no | blue portal opens (positional) | rising airy whoosh with a bright shimmer, cooler/higher than the orange one |
| `portal_open_orange.mp3` | 0.5 s | no | orange portal opens (positional) | rising whoosh, slightly lower and warmer than the blue one |
| `portal_close.mp3` | 0.3 s | no | a portal is cleared / replaced (positional) | falling collapse sweep with a soft pop |
| `portal_reject.mp3` | 0.25 s | no | shot hits a non-portalable surface, glass or no room (positional) | short dry electrical buzz-zap |
| `portal_enter.mp3` | 0.35 s | no | player or cube passes through a portal (positional, entry and exit) | soft low whoosh |
| `gun_fire.mp3` | 0.25 s | no | portal gun fires (positional) | sharp energy discharge, quick downward sweep |
| `door_open.mp3` | 0.8 s | no | door starts opening (positional) | heavy sliding servo, low rumble |
| `door_close.mp3` | 0.6 s | no | door starts closing (positional) | same servo, shorter, ends with a soft thunk |
| `button_down.mp3` | 0.15 s | no | button pressed (positional) | solid mechanical click-clunk |
| `button_up.mp3` | 0.12 s | no | button released (positional) | lighter click |
| `cube_drop.mp3` | 0.2 s | no | cube dropped / lands hard (positional) | dull metallic thud |
| `cube_pickup.mp3` | 0.15 s | no | cube picked up (positional) | short magnetic latch chirp |
| `fizzle_zap.mp3` | 0.5 s | no | cube disintegrates / player crosses fizzler (positional) | electric crackle sizzle |
| `goo_splash.mp3` | 0.5 s | no | player or cube falls into goo (positional) | wet heavy splash |
| `footstep.mp3` | 0.1 s | no | each footfall of the walk cycle (positional, pitch varied) | soft rubber-sole step on tile |
| `land.mp3` | 0.2 s | no | player lands after a fall (positional) | heavier step thump |
| `level_complete.mp3` | 1.0 s | no | chamber exit reached | short rising four-note chime |
| `ui_click.mp3` | 0.07 s | no | UI press or panel open | crisp mechanical tick |
| `ambience_lobby.mp3` | 4 s, seamless | yes | lobby (global, ambience bus) | quiet room tone, low ventilation hum |
| `ambience_chamber.mp3` | 4 s, seamless | yes | chambers (global, ambience bus) | quiet low machinery hum, slightly colder |
| `fizzler_hum.mp3` | 2 s, seamless | yes | fizzler position (positional loop) | steady electrical buzz around 120 Hz with harmonics |
| `player_hurt.mp3` | 0.35 s | no | the player (not positional) | short dull impact grunt-less thud with a low saw-wave sting, played when taking damage |
| `player_death.mp3` | 1.1 s | no | the player | heavy low drop tone falling to a sub rumble with a soft noise tail, played when you die |
| `heartbeat.mp3` | 0.9 s | no | the player | two soft low thumps (about 55 Hz) like a heartbeat, looped by the game while health is low |
| `sentry_alert.mp3` | 0.3 s | no | sentry position | two quick rising electronic beeps (880 Hz then 1175 Hz): it has spotted you |
| `sentry_fire.mp3` | 0.28 s | no | sentry position | short zap with a falling square-wave pitch and a click of noise |
| `sentry_hit.mp3` | 0.2 s | no | where a pellet lands | small electrical crackle / spark impact |
| `robot_chime.mp3` | 0.45 s | no | the robot's head | soft two-note announcement chime (about 392 Hz and 587 Hz), played before each spoken line |
| `checkpoint.mp3` | 0.5 s | no | the player | short bright two-note confirmation (660 Hz and 880 Hz) |
| `missile_launch.mp3` | 0.7 s | no | boss missile pods | rocket whoosh with a low thump, short |
| `explosion.mp3` | 1.3 s | no | missile impacts, boss crash debris and death | big boom with a deep tail and debris crackle |
| `claw_grab.mp3` | 0.5 s | no | the claw closing / opening | heavy metal clank with a short servo whine |
| `servo.mp3` | 0.6 s | no | claw and boss movement | rising electric motor whine |
| `conveyor_loop.mp3` | 2 s, seamless | yes | each conveyor belt (positional loop) | steady rubber belt rumble with a faint rhythmic clack |
| `incinerator_loop.mp3` | 4 s, seamless | yes | each incinerator (positional loop) | low roaring furnace with crackle |
| `incinerator_burn.mp3` | 0.8 s | no | a cube / turret falling into the fire | short whoosh and crackle |
| `boss_charge.mp3` | 1.4 s | no | the boss winding up a charge | rising mechanical roar and rumble that builds to the charge |
| `boss_crash.mp3` | 1.3 s | no | the boss slamming into the wall | huge impact with falling debris |
| `dispenser_open.mp3` | 0.5 s | no | a ceiling hatch about to drop a turret | two descending warning beeps and a latch click |

## Font

One open-license font is used for in-world UI, signs and the landing page:
**IBM Plex Mono** (Medium weight), SIL Open Font License 1.1.
Get it from <https://github.com/IBM/plex> (release zip, `IBM-Plex-Mono/fonts/complete/ttf/IBMPlexMono-Medium.ttf`) or Google Fonts.
Save it as `assets/fonts/ibmplexmono-medium.ttf` (lowercase). If it is missing the UI falls back to the system monospace font.
