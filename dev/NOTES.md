# Foundry Siege – dev notes (read first)

Artifact slug fc47b8e4-19d6-4bed-af27-534911be4e1f. Bump the version in index.html (welcome card) on every publish. Standing approval to republish.

## Not released yet: antennas with a status light (js/99-antenna.js)
- Every drone has a bending antenna on its back. Tip: green inside a power network, yellow outside it (running on its battery), red without charge [gospel]. `cwLamp(d)` is the one place that decides; drones under construction and wrecks follow their own path in t2Part and 99-drone-wrecks.js.
- `AN` holds the foot of the antenna per kind, in the model's metres. A new kind needs a line there. `anDraw(d,O,D,g,hit,k,s)` goes after the body is drawn. The bend is one damped spring per drone, kept on the drone (not saved).
- It draws only when the pieces antfoot, antw and anttip are in js/99-ladder-data.js (set L of run_all.py), so the code is harmless before the bake.
- The release waits for the Ram's new look [gospel]: all drones change at once. Then set AN.ram.
- Test: dev/antenna-test.js.

## v3.79: the radar (js/99-ping.js)
- [gospel] (user, Jan 2): of the ways to spot, "A but they SHARE credit": a trait paid with Threat ("Radar ping"), a pulse you can see marks targets for the others, and who strikes a mark splits what it earns half and half with the spotter (pgShare). All numbers [slop], rows "Ping range" to "Ping mark lasts".
- It replaces v3.78's free spotting: spitters now take only a mark's word (raKnow, pgBy). Marks also lead designs with a taste for you (foeSee) or for drones (huPick) from further off; those share too (_pm, pgLed). Anyone else strikes as before and shares nothing.
- The pulse needs a clear line from the spotter (raSees), marks at most 10 things, and every mark ends with its spotter.
- Body: gene ping, the last in GENES; limbs() gives o.op and o.pg; shader 34-enemies.js iE.y = 3 + phase, 3 at rest. The pulse [gospel]: "Fainter, 3dimentional sonar ball, 3 quick pulses" (PG.n, PG.gap); marks and the line where a ball cuts the land are ribbons (pgRing).
- Trap: evFix can't tell 8 missing genes from a grown part. The next gene needs a version number with the saved design.
- Co-op: messages tp (lead-up begins) and tk (marked); guests draw the pulse themselves.
- Tests in dev/ranged-test.js; clip: CLIP=1 node dev/ranged-shots.js . out pulse.

## v3.78: attacks from afar (js/99-ranged.js)
- [gospel] (user, Jan 2): "Both ranged attack options. But remember ranged attacks require vision or communication with a spotter". Two genes at the end of GENES, spit and volt, each paid with Threat (rows "Spitting metal", "Lightning strike"); all numbers are rows in the rules sheet, from "Sight of the Tide" on [slop].
- Spit: a glob in an arc, aimed at where the target is going; it stands still while it has a target beyond 5 m; after three misses in a row it walks on for 7 s. Lightning: at once, near, on the move, own eyes only.
- [gospel] (user, Jan 2), second round: "undulate with pressure lead-up", "glob should arc out at correct angle trajectory of barrel", recoil, "extra visually energized to explode"; lightning: "face correct direction, lead-up animation". raLoad starts it (_ck, _c0; co-op message tc), raPh gives 0..1 lead-up and 1..2 recoil, which goes to the bodies' shader as iE.y (+ sac, - horns; 34-enemies.js sacD, sacA, hornA; raHornA must match hornA). The organ's bones come from limbs(): og, ov. The glob always leaves at the barrel's angle (raThrow); only how hard it is thrown changes with distance. [gospel]: "lightning tines should hit the peak of the strike the moment they zap": horns and body whip forward in the last 15% of the lead-up and are furthest at phase 1. Who leaves during the horns' lead-up is not struck.
- raKnow: 1 sees it itself, 2 told by another enemy within "Spotters heard within", 0 blind. Nobody is made a spotter. Targets go by distance and the user's ranking (EVW), times five for what the design has a taste for.
- A glob's place follows from when it left (raPos), so co-op sends one message (tc, tg, tv) and only the host hurts.
- Body: limbs() in 88-grow.js gives o.mz (mouth) and o.vt (tips of the horns). Globs, tails and splashes: one mesh shaped in a vertex shader with the bodies' own light (RAD).
- Trap: a drone's _in means it stands in powered land, not inside something.
- Tests: dev/ranged-test.js. Pictures and clips: dev/ranged-shots.js.

## v3.77: newcomers learn from their neighbours; only the host taunts
- [gospel] (card, Jan 2): a fabricator that first wakes knows "What its neighbours learned". evHeir(n) in js/85-evolve.js: the results of the three nearest that know anything, at half strength (sheet row "Learned from neighbours"), less the further off, as its first `obs`. Its own raids soon count for more. Guards and waves of one that never woke use the same (hoBuy).
- On its spires one that never woke shows that too (fbHeir, 99-fab-looks.js), looked up twice a minute, not saved.
- [gospel] (user, Jan 2): "Only allow host to call waves early in multiplayer." A guest has no Taunt button (body.guest), N says why, and the host has no 'ta' any more.
- [gospel] (card, Jan 2): no reward for taunting early. Tests: dev/fab-looks-test.js, dev/net-test.js.

## v3.76: solar panel, wind turbine, storms, drone access port, new pump and water jacket
- [gospel] (user, Dec 28 to Jan 2): solar rises above the roof, opens like a flower, follows the sun, three petals, large triangular cells; wind is an upright drum with eight blades, half a generator at best, weaker the more stands beside it, modules in its own frame included; every region its own wind; rare storms of a minute or two: full wind, no sun; the Lab teaches both early (package More power, was Full steam). Drones need an Access port on EVERY frame, a Storage bay or not. Pump 3 slots, jacket 5 (Module shape editor).
- js/99-sunwind.js: all of it follows from the clock and mapSeed, nothing is saved or sent. weaStorm(t), weaWind(regions), weaOpen (16 ways, 8 m), weaShade (30 m towards the sun), weaF = share of the best now. WEA.force = 0..1 sets the storm in tests; use 0 in any test that measures power or light.
- puP (99-popup.js) runs the panel's rise; PU.t.solar also leaves out the crossbeam of longer frames. weaSolar and weaDrum place the parts, also for the icons.
- haze() has a second part, stormHz (looks only); the Smog sound goes by pollution alone.
- js/99-access.js: cwPort(b) = where drones serve a machine (boxes with the way they face); cwBy knows it as q.f; the way there is kept in b._ca, not b._cw. Building parts, welding and the HQ need no port. svMods refits old pumps and jackets (accOld); a jacket without room keeps four slots and is drawn by its plate.
- Art: models/solar_wind (README), tx/sunw_*, tx/portw_*. The old pump and jacket meshes in 92-pipes-data.js are unused.
- [slop]: numbers, which region has which wind, storm looks, the long side of the port facing out, the notice in old saves.
- Tests: node dev/sunwind-test.js . [picture prefix] [names]; node dev/access-test.js . [picture prefix].

## v3.75: fabricators show their danger
- [gospel] (user, Jan 1): "fabricators communicate their dangers to let players strategize: growing based on threat level, glow intensity based on charge, changing look based on their family lines"; look A "Spires grow the parts" (card, Jan 2). [slop]: all numbers; charge = unspent Threat (hoGet) plus what is saved for a giant; more legs = more spires.
- js/99-fab-looks.js, its header explains it. Body: fabL in js/88-grow.js (g.fab, g.F families, g.A which one each spire shows), grown in a worker at size 1; the size is iE.y in the shader (FOE.e[1]), so it grows without a new mesh. The old model stands in until the first body is ready.
- fbOf(n) = {k body, z size, g brightness}: use it for anything drawn at a fabricator (lights, shade, hits, death do). fbBig(x, z) = its size at a place.
- Brightness also widens the nerves (uCh, only for bodies with K.charge).
- The user's sheet: three new rows in balance/enemy_rules.csv (size, growth, largest). Saved: lk. Co-op: 'fabs' in 99-net.js.
- Test and pictures: node dev/fab-looks-test.js . [picture prefix].
- evolve-parts' "bite breeds heads and blades" fails now and then by chance, on main too (1 in 4 on Jan 2).

## v3.74: what the Tide can do is plain to see
- [gospel] (user, Jan 1 and 2): "snapping drips like LM picks"; many fine threads; "have the drips go up from the body on self-healing"; slow; "smoothly emerge from the skin of the creature like a blob mesh"; healing others: "looks good. Leave as is"; healing itself must not get repetitive. Packs: "thin faint connective static". Energy armour: rings. Retreating: no visual.
- js/99-moods.js. Healing threads are one mesh bent in a vertex shader of its own, lit by the Tide's fragment shader (FOE.FS). 16 floats a thread (MO.B). iA.w = a whole number (the seed) + how far along it is.
- Healing itself (fre): each place has its own pace and rests; where, how tall, how thick, how many beads, the lean and when each neck snaps are drawn anew every time. The lowest bead often sinks back. Feet only on the broad back (`skin` in js/88-grow.js).
- Healing another: 7 necks, evenly, from one body to the other. Don't change it.
- Nothing is saved or sent: every screen works it out from the enemies it sees.
- Pictures: node dev/moods-shots.js . /tmp/mood_ heal,mend,pack,dodge,arm ; film: LOOKS=b N=120 NEAR=2.3 node dev/moods-shots.js . /tmp/clip/ heal

## v3.73: ballistic armour is part of the skin
- [gospel] (user, Jan 1): "larger buckler-sizes hexagonal plates that are a part of the mesh of the body and blend smoothly into rough dull textures from the normal Liquid Metal shaders"; "towards the front of body and legs without overlapping other important evolved features". Not wanted: a shell of slabs, small hexagons all over, separate shields.
- js/88-grow.js: plates() says where they lie, relief() raises the skin there, a leg swells first to make room (limbs with sw). N.w = how sure a corner lies on a plate; lods[].h = a second small buffer, where on the plate (attribute 9, aH). More of the trait: further back, more legs. A plate that would sit on a spike, wing, blade or grown part is left out.
- js/34-enemies.js: vPl, vH and shE() in the fragment shader turn the mirror rough from a plate's edge inwards, with dents and scratches.
- A body with plates is meshed 16 percent finer: about 1.5 times as long to grow, in the worker.
- Pictures: node dev/moods-shots.js . /tmp/mood_ pl0,pl1,pl2 (js/99-moods.js).

## v3.69: one order for each part
[gospel] (user, Jan 1): "for all part requests, place one order". The HQ's bench and a drone's press both made the part a ghost lacked.
- wbO (js/30-workbench.js) keeps which crafts in wbQ ghosts ordered (automatic queue, C, "Craft its parts"). wbTrim() compares them four times a second with wbNeed(): what ghosts lack, less what drones make or carry, heaps, and storage parts a drone can reach. Too many: dropped. Missing again (the drone was lost): back, never more than was ordered.
- Crafts picked by hand, blueprint and tutorial orders are never dropped. The craft under way is finished.
- A drone's press or drawer skips what the bench makes in any case (wbSure) and makes no more than all ghosts lack.
- New code that orders parts for ghosts: wbOrder(c, what), not wbQ.push. Co-op: 'q+' carries a flag for it. Saved as wbO.
- Test: dev/one-order-test.js.

## v3.68: tricone bits on the drills
- [gospel] (user, Dec 28): "replace with those real tricone drill heads"; (Jan 1): "Drill head C with round studs like B".
- js/68-tricone.js (drillDepth and drillPose moved here from 68-stilts.js), 68-tricone-data.js, tx/tricone_*; art and how to bake it: models/tricone/README.md. The housing is still drill0; drill1 and drill2 in 31-textured-data.js (the old shaft core and screw) are no longer drawn.
- The bit turns clockwise seen from above, like a real one; each cone turns back 1.5 times as fast (TRC.ROLL), so its foot stands nearly still on the rock. Game space is mirrored against Blender: the same sums hold, but clockwise is +T there.
- tcParts(C, a, put) gives the body and three cones, for anything that draws a drill: ghosts, knocked-out drills, wrecks, drones' backs, the icon. From 24 m the cones lose their studs.
- Shaft: each section is stretched to reach from the one above to the next, so there are no gaps at any depth.
- Test: node dev/tricone-test.js . [picture prefix]

## v3.66: DO NOT TOUCH button (js/99-dnt.js)
- User, Dec 30: "Add a DO NOT TOUCH button inside the Anvil, that ads 50 temporary threat for the next wave each time you press it", "real art". Jan 1: "Put the button on the ceiling. Console B, cage A, no pedestal", then "Button is good, add warning triangle on cage".
- DNT.n waits beside Threat and is spent whole in suRaid(): bought with evBuy, counted in SU.out, so it is in the raid's announced and survived Threat. Never add it to threat(), the raid's T, a pot or the hoard.
- The words are page text, shown only while you aim at it from within DNT.far; no letters on the model. [slop]: the guard opening by itself, sounds, the +50 beside the Threat number.
- Model: models/dnt (README there). DNT_P in js/99-dnt-data.js says where the pieces sit. Test: node dev/dnt-test.js . [picture prefix]

## v3.63: liquid metal drips upwards
- User, Dec 30: "Dropped liquid metal give me some options of it dripping upwards against gravity"; picked C, "Threads that snap", of four on Jan 1. The other three stay in models/liquid_metal/drip (drip.py a, b, d).
- js/87-drip-data.js (loads late, about 0.9 MB as gzip) is a 4 s loop of 96 whole meshes, about 1,100 triangles each; lqFrame (js/87-liquid.js) picks the frame. Heaps share 8 moments, so at most 8 draw calls. Beyond LQD.D (45 m, half on phones, less with automatic quality) the still heap of v1.96 is drawn.
- A new loop: python3 drip.py c <folder>, then pack.py <folder> c js/87-drip-data.js. film.js films it. Test: node dev/liquid-test.js .

## v3.24: smoother start
- User (PC): "drops under 30 a lot in the start then seems to level out". Cause: 55 sets of pictures (about 190 pictures, most 2048) went to the card whole, up to 22 ms each, in the first 15 s; and autoStep waited for all of them.
- txUp(bitmap, unit) (js/32-textured.js) uploads 2 MB a frame; use it for every picture that loads during play. Sets nobody asked for start half a second apart (TXL.nap); wanted ones still at once. autoStep no longer waits for TXL.n or flights.

## v3.23: automatic quality
- User: "dynamically adjust quality to maintain 30+ fps (this is top to-do priority)". AQ, AQ_L, autoStep, aqSet in js/10-camera.js; replaces the phones-only autoRes. Steps and waiting times are guesses. Off with ?all (tests), in flights and while pictures load.
- New costly things can take part: read AQ.far (reach of details), AQ.glow or AQ.n, or LODK, at drawing time. Distances worked out from LODK at load must be listed in aqFar.
- The counter shows "auto −2" when two steps down. Test: node dev/quality-test.js .

## v3.15: a memory budget for phones
- User: "Can you dynamically allocate max memory? So different browsers on different phones just stay under the limit?" No browser tells a page its limit, and Safari and Firefox don't even tell the phone's memory (navigator.deviceMemory: Chrome only). So js/00-memory.js counts (MEM.used) and keeps under MEM.cap. All numbers are guesses to be tuned: 850 MB where the phone says nothing, 600 / 800 / 1000 by deviceMemory, never under 560 (about what remains when everything is as small as it gets).
- Over the cap, once a second (MEM.room): sets not drawn for 20 s are deleted, then sounds not heard for 90 s, then the biggest pictures are halved on the card from their own mipmaps (MEM.half, not under 256).
- Learning: localStorage fs-mem is marked "in view" every second and unmarked on pagehide or when hidden. Marked less than two minutes ago at the start = the browser closed the page: cap = 85% of what was used. 600 good seconds give 5% back; after two sudden ends it stays under 90% of what failed.
- RULES: a set can now vanish at any time between two frames. Ask txOK(key) / rgPics / dpReady every frame, never keep the textures themselves, and don't test TXR.tex.x directly unless x is in TX_KEEP. Pictures loaded in another way: MEM.add(id, get, free), free = null if they can only be made smaller. A sound can be missing: sndMake asks for it again.
- MEM.base (260) stands for the program and the world; check with dev/phone-memory.js, which prints the budget too. Test: node dev/memory-test.js . | ?mem=600 forces a budget on any device; the Debug panel shows the count.

## v3.58: opening as one continuous scene, slow giant tentacle, crash over the horizon
- User, Dec 28: "maintain consistent positions and animation for mothership, Hammer, planets and sun, etc. Only camera can teleport around for the shots", "clouds should be just blurs ... passing FAST 17,500 mph", "Fender Shot / Wheel Shot", "Tentacle should move slow ... One clean swipe from some monstrosity the size of a city", "Hammer should crash over horizon - we have to search to find it in-game".
- js/99-mothership.js: `mshWorld(t)` is the one timeline (Hammer, engines, height, turn of the planet, heat; the sun is fixed), `mshShot(t)` only adds a camera. Never move a thing inside a shot. One leap in time, at MSH.cut[3]: orbit to the edge of the air.
- Clouds: `mshSmear` smears the cloud picture along its length, `mshBank` lets it pass at MSH_SPD 7,800 m/s, S_.air = how thick. They live .115 s.
- Second round, user, Dec 28: "let hammer get away from mothership before mothership transcends", "mothership doesn't move, the jump just moves across", "tentacle tip should barely brush hammer", "tentacle should retract after swing", "distant huge dust plumes like Shai Hulud / with atom bomb shockwave".
- The mothership never moves: from MSH_JUMP on the cut `slip.x` runs from its bow to its stern (2.6 s), the Hammer is about 3 km out by then.
- Landing part (js/99-hammer.js): blow at HAM_HIT 26, the sweep and the way back into the hole take HAM_ARMT 27 s. tide.py `pose(f)`: the arm slides along its own curve (d = how deep it sits), HAM_ARMP = tip of its longest lash at the blow. The Hammer falls to HAM_AWAY (behind the horizon, not the real wreck; the smoke and the compass text still lead there). hamSide = the fender camera, HAM_CUT.
- `hamBlast(x,z,k,up)`: column of dust, wall of dust over the ground. No white shock shell (user, Jan 1).
- i_arm is r_intro.py's mix made longer by models/mothership/sound/arm_back.py (no recordings needed).
- Landing and strike, fixed angle: HAM_VIEW (js/99-hammer.js) = [turn from the line Anvil to strike, metres away, metres up, looks beside the Anvil, looks up]. On screen from left to right: crash, arm, Anvil, none behind another. hamCam turns it a little to keep stones out of the way.

## v3.20: icon
[gospel] pick (user, Dec 28): the furnace mouth with a tentacle spiralling out over the rim. Sizes in icon/, sources and how to redo them in models/icon. manifest.json says `display: browser` on purpose: a Home Screen app of its own keeps separate saves on iPhones.

## v3.19: opening, strike far away, camera that stands still, more dust
- User, Dec 28: "waaaay more dustoff debris", "tentacle strike and hammer crash must happen way further away", "tentacle model picker" (picked `arm1` F), "pick a fixed angle for landing/tentacle swipe shot" (picked `cam1` A). `dust1` ticked. The "hammer ascension sidecar shot" (hamSide, HAM_CUT=null) is built but off: the user wants it changed first.
- Landing part 36 s: blow at HAM_HIT 23.4, crash HAM_DOWN 7 s later, at the real wreck (hamAt). The strike is HAM_FAR 550 m out, HAM_SIDE beside the way to the wreck, so the fall crosses the picture.
- hamCam: the camera from HAM_VIEW, moved up to .4 rad round the Anvil so no stone hides it. F.cam may hold a true height as third value. FARK (js/10-camera.js) = how far the picture reaches, 3000 in the opening, 450 else.
- Arm shapes: models/hq/tide.py opt=A to F, live one is F: python3 tide.py js/99-tide-data.js opt=F.
- Dust ages by performance.now (js/58-wrecks.js): stills made by stepping render() must step that clock too, or it never thins out.

## v3.13: phone memory (user's iPhone reloaded a few seconds after the opening)
- Cause, measured on an emulated iPhone 13: all held back pictures loaded within 13 s of the opening's end: pictures 529 to 1143 MB, everything 1121 to 1842 MB. Now about 970 MB in play.
- On phones every `txSet` is lazy: stored in TXL.j, fetched by txWant when txOK or txDraw first asks for it. So always ask `txOK(key)` before using TXR.tex[key]; a set that uses another set's pictures must say so in TXL.of (as js/99-popup.js does).
- Close every ImageBitmap after its upload (`b.close()`). Large colour pictures are 768 or 1024 on phones, normals and spec 512.
- Sounds are decoded at 24 kHz on phones (sndDec); the opening's sounds are dropped after it (sndDrop).
- Measure: `node dev/phone-memory.js . 14` (total per moment, what is loaded). Keep play under about 1000 MB there.

## v3.10: the wheel mothership, sun behind it, slip into subspace
- User: "Change sun position in that shot to provide dramatic silhouette"; pick "Option B but something other than those claw arms" (models/mothership/round2.py, opt=G towers, H booms, I tanks), then H, the loading booms. The slip into subspace is [slop].
- MSH_SUN is one direction for all space shots, low behind the ship as the cameras see it: a new camera must look roughly along it. uGl = glow round the sun, uAm = how much light the dark side gets.
- The slip (shot n:5): the ship moves by `go` along x and all of it beyond uCut is gone. MSH.cut and MSH_CUE hold the times, sound i_slip.
- BA/BB in the hull shader = the hangar bay's room in the ship's measure: lamplight, never sun. If the bay moves in the model, change them and the shots.
- Swap the version: python3 round2.py pack js/99-mothership-data.js opt=X, and the same with `lite` for js/99-mothership-lite.js.

## Layout (since v0.72)
Multi-file artifact, no build step. Classic <script> tags share one global scope, loaded in order:
00-core (constants, defs, state, rnd) · 01-world (map gen, newGame) · 02-flow (enemy flow field) · 03-buildings (place/remove/upd, I/O slots INS/OUTS) · 04-enemies · 05-sim (step, waves, win/lose) · 06-ground2d (ground texture, 2D icons, belt geometry helpers) · 07-gl (WebGL init, main + sky shaders, skyState) · 08-geom (mesh builders, rocks/minerals, facetGeom, put/pt/at batching, matOf) · 09-models (bld3, enemy3, item3) · 10-camera (aim, spec) · 11-render · 12-player (terrH, collide, act, paint, fire) · 13-ui (toolbar, inspect panel, HUD, debug panel) · 14-input · 15-loop (frame, begin, boot).
- Small change: edit_version with path js/NN-x.js. Everything is global: grep all files before adding a name.
- Top-level code runs at load in file order; a function used at load must be defined in the same or an earlier file.
- Local check: fetch all files with read_file paths into src/, then `node dev/check.js src shot.png 4` (syntax check + headless Chromium run, start shift, console errors, screenshot). Ignore FPS under swiftshader.

## Design facts and history
See the v0.71 handoff: balance table, kept features (Inspect controls, fixed I/O slots, INSET 0.9 bodies, wrecks, junction auto-place, rotate resets belts to Auto-bend, right-click = Zapper), rendering (instanced put/pt/at, facetGeom smoothing groups, world-space procedural textures, burnish), belt visuals (plates S+0.04, curve top radius S/2±0.31S, thin inner arc rail – never fill inner corner).
Rejected: chamfered rock edges; routers feeding any wall; stretched brushed metal on buildings.
Traps: S=2 m/tile vs TS=12 px/tile; uMoss>.5 = rock/mineral, uTex ground, uPl plates (1 straight, 2 curve), uVM zapper; ground normal must point up; don't change localStorage keys fs-dbg, fs-presets, fs-vis or slider meanings.
Open: v0.61 curve-join crack and v0.62 speckle fix unconfirmed; moons/landscape unchecked on a GPU; ideas: belt lifts, save game.

## Sky (v0.73, matched to a user reference picture: twilight alien vista)
07-gl.js initSky: deep violet sky, diagonal Milky Way band (normal nB, 3D fbm, dust lanes), white/blue stars with 4-point flares on bright ones, ringed gas giant on uM1 (ray-sphere + ring plane rn, Cassini gap, planet shadow on ring), small moons uM2/uM3 (dark sides fade into bright sky), sun hidden behind bodies (occ), perspective cloud sheet lit orange toward sun, 4 landscape layers (0 farthest): ridges, mesas, chunky needle-spire clusters, massive arches (layers 1-3), lavender haze hzC. skyState palette: violet day/night, orange dusk.
Check: `node dev/sky.js src prefix` screenshots dusk/night/day toward sun or the giant.

## Painted backdrop (v0.74)
land.webp = landscape cut from the user's reference painting (1774x500, RGBA, alpha = land). Made in a cloud session: SegFormer-ADE sky mask, refined with a gradient-boosted colour classifier + guided filter, fringe colours decontaminated. Shader maps 1774 px to 180° azimuth (MIRRORED_REPEAT gives 360°), angular scale 1:1, image row 480 = horizon (v=(380-asin(el)*564.68)/500). textureGrad fixes the az=±π mip seam. Texture on unit 3. Lit by time of day (lv), hazed toward hzC. The procedural layers remain as the fallback until the image loads (uLandOK). A true equirectangular panorama (e.g. Blockade Labs Skybox AI) can replace it: change the mapping to u=az/(2π), wrap REPEAT.

## Creatures (v0.75)
08-geom.js: lathe(cf,rf,m,n,f0,f1,close) sweeps a circle along a curve with smooth normals. Organic primitives, each along +x from 0 to 1, radius .5: seg (limb), spike (horn/stinger), hook (claw/mandible arc, curls to +y; roll ±PI/2 to curl sideways), shell (plated half dome with keel, flat underside), abd (ring-grooved abdomen), pod (egg), band (open ring for stripes), wingm (flat membrane, draw transparent).
09-models.js: lim(m,a,b,th) draws a primitive from local point a to b; leg3(hip,foot,l1,l2) two-bone IK leg with knee joint and claw. pt() now takes a 13th arg tr (transparent; then the 9th arg is alpha). enemy3: crawl = soldier ant, brute = horned armoured beetle, fly = wasp; tripod gait from e.ph, mandibles open after a bite (e.ac). Colours in BUGC.
Check: `node dev/bugs.js src prefix` (close-ups away from the HQ).

## Robots (v0.76) – user: "make them robots, you're not fighting nature"
Enemies are machines now. Hard-surface primitives added: beam (box x 0..1), rodx (closed cylinder x 0..1), hexp (hex plate), tbox (tapered armour block, y 0..1), blade (rotor). legM(): box thigh, telescoping piston shin, axle joints, foot pad. crawl = skitter drone (hex hull, sensor dome, cutter claws, 6 legs); brute = juggernaut walker (armour hull, hazard stripes, ram, turret with twin cannons that recoil after a hit, exhaust stacks, 4 legs); fly = quad-rotor drone (spinning blades + blur discs, nose gun). Colours in BUGC. The organic primitives (shell, abd, pod, wingm...) remain for other uses. Game text still says "nests" and "creatures"; not yet reworded.

## Biomechanical faction (v0.77) – user: "more biomechanical, sleeker, far-future"; nests are robot factories
Look: pearl ceramic + graphite with glowing seams (BUGC: crawl magenta, brute orange core, fly cyan). legB(): sleek thigh, blade shin tapering to a point, glowing knee ring. crawl = Stalker (slit visor, dorsal fins, segmented glowing scorpion tail, 6 blade legs); brute = Colossus (graphite carapace, pearl armour, exposed pulsing core in a rib cage, plasma prongs that recoil after a hit, 4 legs); fly = Wraith (dart hull, swept wings with glow strips, engine ring). Nests render as fab3() Fabricators (hex foundation, 3 converging spires, pulsing core, hovering halo; bay lights glow when that fabricator is due to launch the next wave). Text now says fabricators / drones. legM() (pure-robot leg) was replaced; code variable names (nests, hotNests) unchanged.

## Ground cover (v0.78) – user: "Ico-style ground clutter, but alien … use the techniques they used on Ico"
16-grass.js: shell ("fur") grass, the technique Ico used for its fields. The ground within GR_R=32 m of the player is redrawn as GR_N=26 stacked layers up to GR_H=.42 m; each layer keeps pixels inside per-strand discs (GR_DEN=20 strands/m, jittered) that shrink with height, so it reads as a carpet dark at the roots and pale at the tips. Wind gusts shear the upper layers; backlit tips glow toward the sun; the edge dissolves with screen-space dithering into a matching tint painted on the ground texture (06-ground2d.js, from grassMaskData()). Mask texture (unit 4, R8 per tile): no grass on buildings, rocks, ore or within 3 tiles of a fabricator; rebuilt when the ground changes (renderGround sets grassDirty). Layer count follows the Visuals > flora density slider; 0 turns grass off.
Props kept as accents (01-world.js / 11-render.js clutter types 2-6): curl (fiddleheads), bloom (glowing bulbs), mound (moss with a tuft), stones, ruin stubs. tuft/tuftT meshes remain but are not scattered.
Script order: 16-grass.js loads before 15-loop.js (the first frame needs it). dev/check.js now fails on console errors too.
Note: hx is shadowed by a block-local variable inside newGame(); use hxC() there.

## v0.79 – bloom, no props, taller uneven grass
17-bloom.js (loads before 15-loop.js): render() draws into a 4x MSAA offscreen buffer (bloomBegin), resolved to a texture; bright pass (threshold .5) at 1/2 res, separable gaussian at 1/4 and 1/8 res, composited with a soft screen-style add and 7% desaturation (bloomEnd, before the 2D overlay). Toggle: Visuals > Bloom glow (VIS.bloom). Falls back to direct rendering if setup throws.
Grass: GR_H .95 m, 68 layers (v0.80; was 34), 10 strands/m. Variation: big clumps vs low lawn, clearings, sparse cells, straw-coloured dry patches, per-strand lean, occasional tall stalks. Grass lighting is deliberately dimmer than the main shader so bloom doesn't wash it white.
Ground props removed (clutL stays empty); the prop meshes (curl, bloomS/B, mound, tuft) are still built in 08-geom.js but unused.

## v0.81 – grass vs foundations, stronger wind
Bug fixed: place()/remove() never set groundDirty, so the grass mask only knew the starting map and grass grew through new foundations. drawGrass() now checks a signature of grid occupancy + wrecks + fabricators every 15 frames and rebuilds the mask on change. The shader also discards any pixel whose own tile (texelFetch, unfiltered, at the drawn position, not the wind-shifted one) is masked, so no strand is ever drawn on a built tile; the filtered mask only shapes density near edges. Wrecks block grass too.
Wind: rolling gust waves travelling across the field, gust strength squared for contrast, plus a quick flutter; shear p-=wd*t*t*1.9.

## v0.82 – whole strands, mineral clearance
The per-pixel tile check (v0.81) sliced strands that straddled a tile edge. Now each strand is kept or dropped whole by the tile under its root ((c+.5+jit)/uDen, the unshifted base); depth testing already hides anything that dips below a foundation's surface, so strands may lean over slab edges like real grass. Live ore nodes clear grass within 2 tiles (the mineral cluster spills well past the single ore tile) and thin it out to 3.2 tiles; depleted nodes regrow (included in the mask signature).

## v0.83 – no bare soil, exact mineral footprints
Black "holes" at night were bare clearings: inside them nothing covered the soil, and the main shader's soil goes near-black at night. Clearings are now low lawn (height x0.1) and the root layer (t<.06) is never dropped for height, so soil never shows under grass. The ore-node clearing of v0.82 (an ugly bare square, user disliked it) is gone. Instead grassFootData() rasterises each crystal's real footprint (same placement as the render loop; radius = mesh ground radius MESH[m].fr x scale, computed in mesh()) into a 4-texels-per-tile mask (unit 5, uF); strands whose root falls inside are dropped, so grass grows right up to the crystals.

## v0.84 – no cleared squares anywhere (user: "don't put cleared squares under any minerals or rocks; I just didn't want tall grass poking through")
Rule: never exclude whole tiles for natural objects. Rocks now use the same exact footprint mask as crystals (rocksL: centre r[0],r[1], radius MESH['rock'+r[5]].fr*r[2]*.95). The tile mask only excludes buildings, wrecks and fabricators.

## v0.85 – grass antialiasing; root layer smoothing reverted (user did not ask for it – don't change grass looks unasked)
Strand edges output partial coverage (signed distance / fwidth) as alpha, drawn with SAMPLE_ALPHA_TO_COVERAGE, so the 4x MSAA buffer (bloom path) or the default antialiased canvas smooths strand outlines that discard alone left jagged.

## v0.86 – alpha-to-coverage grass AA removed (user: no smoother, edge artifacts). Grass is back to v0.84 discard edges with the v0.85 root-layer revert kept.

## v0.87 – real fix for vertically sliced strands
Each pixel only tests the strand of its own cell, so any strand reaching past the cell border was cut in a straight line (since v0.79's bigger jitter/lean). Now jitter and lean are ±.2 each and the strand radius is capped at .5 - max(|offset|), so every strand stays inside its cell. Don't raise jitter/lean/radius without a neighbour-cell search.

## v0.88 – dithered edge around minerals
RULE (user): "minerals" = rocks AND mineable ore. Treat them the same.
Footprint mask is now 8 texels per tile, linear-filtered, with a 0.7 m soft margin (GE) outside each rock/crystal footprint. In the margin, strands are dropped at random with probability rising toward the mineral (fv > hash), so the edge dissolves instead of being cut.

## v0.89 – one root layer
Only the first shell (uRoot=1) is the solid root sheet; every other layer, including the low ones, draws strands. (Before, all layers below 6% height were solid, but only the top one of them was ever visible.)

## v0.90 – no root layer; strands coloured by the ground pixel under their root
uRoot is always 0 (ground shows between strands). Strand colour = ground texture texel (tex, bound to unit 6 as uG; texelFetch at the root position) x small per-strand variation, darker at the root (x.55) to lighter at the tip (x1.3). The old uA/uB/uTip palette uniforms are still set but unused. Grass colour therefore follows the ground texture, including the grass tint painted in renderGround (rgba(62,84,84,...)).

## v0.91 – meadow palette in the ground, taller grass, layers biased to the tips
paintMeadow() (06-ground2d.js) paints teal / lilac / straw per ground pixel where grass grows (replaces the v0.78 flat tint). Strands sample that pixel (uG) and are lit exactly like the ground with an up normal (uSky*.8 + L.y*uLC, x(.9+fb*.2) using the main shader's fb noise, same uLC threat dimming), so stalk bases are indistinguishable from the ground; colour brightens to x1.32 toward the tip. GR_H 1.9 m. Layer heights t=((i+.5)/den)^.6: sparse near the ground where strands are thick, dense near the tips.

## v0.92 – exact ground match at the base, one strand per ground pixel, 1 m grass, smooth day/night
Grass lower stalk (tip factor < .6) copies the main shader's ground lighting exactly: same fb bump-normal (k=.4, distance fade 25–90 m, view-angle fade), mix(uGnd,uSky,n.y)*.8 ambient, specular (pow 12, .08), (.9+bh*.2) brightness, same uLC threat dimming, same fog; blends to a simpler up-normal light toward the tip. Per-strand brightness variation only grows toward the tip, so the base is exactly the ground colour. GR_DEN = TS/S (6/m): strand cells coincide with ground texture pixels, so a strand's base sits wholly on the pixel whose colour it took. GR_H back to 1 m. GLSL: never name a variable gl_* (reserved).
Day/night: skyState() no longer hard-switches from sun to the highest moon at e=-.04 (that and moon-order swaps caused visible steps). Sunlight fades out smoothly through dusk (smoothstep over sun elevation -.12…+.25) while a height-weighted blend of all three moons fades in; light direction is interpolated. Max change in light per 0.5 s of game time ≈ .03.

## v0.93 – grass reverted to the v0.78 look (user: "this sucks, revert to how you first had it")
Back to v0.78: 26 layers, 20 strands/m, uA/uB teal-lavender palette with uTip mint tips, v0.78 lighting (uAmb + uLC), gentle wind, no clearings/lean/dry patches, flat grass tint on the ground (paintMeadow removed). Kept from later: ONE root layer (uRoot on the first layer only), dithered fade around minerals (uF footprint), roots off foundations/wrecks/fabricators (texelFetch on uM), strands confined to their cell (jitter ±.2, radius cap) so they never slice. Then per user: GR_H 1 m, layer heights t=((i+.5)/den)^.6 so more of the 26 layers go to the thin upper part.
Note: bloom (v0.79) did not exist in v0.78, so the pale tips glow more than they did then.

## v0.94 – thicker, more layers, 1.5 m (user: "make the blobs way thicker, double layers, I can't see it turned all the way up"; then "1.5 m tall")
GR_N 52, GR_DEN 9/m (strands ~2x wider), jitter ±.15, radius .46 (+.1 far) tapering only to 25% at the tip, capped to stay in the cell. GR_H 1.5 m. Lighting dimmed vs v0.78 (uAmb*.7 + uLC*(.25+.55*L.y), backlight .4) because bloom washed the thicker pale tips to white. Note: shells read poorly when seen edge-on near eye height (1.7 m); told the user, they chose to continue with shells.

## v0.95 – patchy grass
Stalks are kept only where a clump field D (two octaves of noise at the root position, clumps a few metres across, ~50% coverage) beats a per-strand hash, so about half the stalks are missing, in clumps with dithered edges. The root layer still covers everywhere.

## v0.96 – Grass tab in the debug panel
GRS (16-grass.js) holds every grass/wind/sky setting in absolute units, saved in localStorage 'fs-grass' (new key; other keys untouched): height m, base width cm, tip width % of base, spacing cm (strands/m = 100/spacing), layers, layer-spacing exponent, draw distance m, patch coverage %, patch size m, brightness %, tip sway m (peak tip displacement in gusts), gust speed m/s, wind direction deg, time of day h (clock: 6 = sunrise, 12 = noon), day length s, freeze time. GR_H/GR_DEN/GR_N/GR_R constants are now only legacy. Base width is capped at the stalk spacing (a stalk can't be wider than its cell). The Visuals flora slider no longer scales the layer count (0 still turns grass off). skyState() uses GRS.daylen and a frozen tod when GRS.freeze; grsHour()/grsSetHour() map between tod and clock hours.

## User rules for replies
- Speak as briefly as possible, important points only.
- End every publish reply with the playable link: https://claude.ai/artifact/Y9rT19uc1jMV1apZMbF4Qn

## v0.97 – grid through the grass fixed
Cause: the root layer shaded each strand cell by its own height (ao=t/hgt), drawing the square cell lattice. Root layer now uses ao=0 (one even shade = the strand base colour). Strand lattice also gently warped (2 cells over ~2 m) so rows don't form straight lanes.

## v0.98 – wide stalks, more sway, no root layer
Stalks wider than ~0.68x spacing (uRad>.34) search the 3x3 neighbouring cells (keep tallest covering stalk), so base width works up to 2.7x spacing (uRad capped 1.35). That path costs ~9x per pixel; at or below ~0.68x spacing the cheap single-cell path is used (default width 7.5 cm @ 11.1 cm spacing = old effective look). Sway slider up to 6 m. Root layer removed (uRoot always 0). Perf vs v0.78: v0.78 was 26 layers, small strands, no bloom – much cheaper.

## v0.99 – no expensive wide-stalk path
User: don't allow the 9x path. K is always 0 (single cell). Effective spacing = max(spacing slider, width/.68): wider stalks automatically space out, so cost stays constant at any width. Spacing slider is now a minimum.

## v1.00 – Ico-style grass defaults + colour pickers
GRSDEF is now an Ico-like meadow: 0.5 m, 3 cm blades, 3.5 cm spacing, 40 layers, 85% coverage, 7 m patches, gentle slow wind, greens colA #5f8a3a / colB #4c7034 with pale tips #c6dc8c. Colours are in GRS (colour pickers in the Grass tab) and the ground tint under grass follows them. Saved settings without look:'ico' are replaced once on load (GRSDEF.look).

## v1.01 – strand lattice warped at cell scale (~0.7 cell over ~5 cells) plus the metre-scale warp, so rows of fine blades no longer form a visible grid. Cost: 2 extra noise lookups per pixel.

## v1.02 – user's tuned grass saved as defaults: 1.25 m, base 5.5 cm, tip 20%, spacing 5.5 cm, 40 layers, layer spacing 1, 32 m, coverage 57%, patch 8.9 m, brightness 115%. Wind/colours/sky defaults unchanged. Grass tab has 'Copy settings' (JSON to clipboard) for sending full settings.

## v1.03 – Stage 1 of the modular rework: parts, backpack, workbench, welding
Design doc (Claude Doc): https://claude.ai/artifact/CzkWqFeheyyVsswmWsvhDe – "Foundry Siege – modular machines design" (stages 2–4 come next: slots + shaped modules, module damage/salvage, helper drones).
18-parts.js (loads before 15-loop): new items rod, gear, wire, kit (frame kit), motor, arm (armour plate) + existing ic. DEF costs are now parts. BIG buildings (miner, smelter, asm, gen, turret, tesla, scrub, uplink) are placed as ghosts (b.ghost, b.wp 0..1, b.paid, b.cost, b.wt weld seconds = 1.5 + 0.12 x item count); they do nothing, take double damage, accept no items and render translucent with a weld bar. Zapper on a ghost within 16 m welds it (fire() → weld()); the first tick pays b.cost from the backpack, then from HQ stock if within 16 m of the HQ. Small blocks (belt, wall, junction, router) are placed instantly, paid from backpack then HQ stock (anywhere). Delete = grind: full refund into the backpack, overflow to HQ stock; unpaid ghosts refund nothing.
Backpack: pack{}, 20 stacks of 50. HQ panel (Inspect HQ): stock, HQ furnace (smelts belted or hand-mined ore at 15/min, counts as delivered), workbench queue (WB recipes, hand-craft times from the design doc, from HQ stock), backpack take +10 / take for ghosts / store all (within 16 m). Hand-mining gives ore, 1 per 3 zaps. Start stock 40 iron + 20 copper plates. Assembler REC gained rod, gear, wire, armour, frame kit, motor (indices 0 ammo, 1 circuit unchanged). Tier goals unchanged for now.

## v1.04 – Stage 2: frames, slot grids, shaped modules, presets
19-frames.js. Frame types fr1 (1x1x1), fr2 (1x2x1), fr3 (1x3x1), fr4 (1x2x2): 1 tile wide, L tiles long, H cubes tall; slots 2 x 2L x 2H, 1 m each. Modules (MOD): power, in, out, store, armor, drill, furnace, press, drawer, fan, gun, gencore, speed (tier 2); each has voxel shape v (all 24 orientations precomputed in .or), cost in parts, rule (port/outer/bottom/top/fan), pow, pol. b.mods = [{k, vx: world-aligned slot coords, face: world dir 0-3 or 4 = up, ghost, paid, wp, p}]. Rules in modFit: in bounds, free, support underneath, tier, bottom (+drill over ore), top, outer, ports need an outer face (R cycles), fans need an outer face not facing down. frameCalc builds b.fx: power, ins, outs, cap (20 + 200 per storage), work modules with mult (speed motor x1.5 touching; furnace/gen x0.5 without a touching fan), products set. frameUpd runs drill (30/min), furnace (15/min), press (b.pr rod 30 / gear 15 / armour 10 per min), drawer (30 wire/min), gencore (15 coal/min → 40 MW, needs hookup), gun (reuses gun()), output ports push products (anything if no producer), input ports accept from the belt tile they face (frame filters fin/fout). Power: b.fpw demand, b.fsup supply, b.fpol pollution, summed in step().
Presets (PRESET, canonical u across / v along toward front / z up, canon() maps by b.d): miner fr1 (drill, power, out), turret fr1 (in, power, armour, gun on top), smelter fr3 (in, power, furnace, fan, out), gen fr3 (in, power, gencore, fan), press fr2 (in, power, press, drawer, out) — new 'Press' toolbar button. Preset buildings are frames with b.preset; legacy assembler, tesla, scrubber, uplink stay fixed buildings for now.
Tools: Frame button (tap again / E cycles shape), Module button (tap again / E cycles module, R rotates orientation or port facing; click places a ghost module). Zapper on a frame welds the frame, then its ghost modules one by one (modules are paid in parts at weld time, no separate module items). Delete aimed at a module grinds just that module; on the frame grinds everything (all parts back). frameRay() does the voxel DDA for aiming. Frames with modules can't be rotated.

## v1.05 – version shown next to the FPS counter (VER, read from the start card at load in 15-loop.js).

## v1.06 – fix: the placement preview builds a bare mk() frame without mods; frame3 crashed on it every frame (render aborted), so frames and presets looked unselectable. frame3 now tolerates b.mods missing.

## v1.07 – Stage 3: location-based module damage, knock-outs, repair, wrecks with modules, enemy preferences
20-damage.js. damage(b,d,src) on a built frame → frameHit: the hit enters from the attacker's side (Wraiths from above; Stalkers at height 0–2 slots, Colossi 0–4) at a random spot near the attacker, travels inward and lands on the first live module (m.hp: 40 per slot, armour 200). Armour absorbs fully; other modules pass 25% to the frame; empty columns hit the frame. m.hp ≤ 0 → m.ko (excluded by frameCalc, drawn dark with sparks). Armour no longer adds frame HP. Zapper on a frame: welds ghost modules first, then repairs knocked-out/damaged modules (2 s to full), then the frame (free) — frameNeedsWork(). Destroyed frames' wrecks keep surviving modules (w.mods): salvage returns their parts in full; placing the same frame shape on the wreck refits them. Fabricators drop 2 kits, 2 motors, 6 gears, 40 fe, 40 cu. prefTarget(): Stalkers → ghosts within 14 tiles; Colossi → the powered frame with most working modules; Wraiths → generator frames, then gun frames / turrets / tesla (was: legacy turret types only, which broke when turrets became frames).
Consistency fixes vs the design doc: belts feed parts into ghosts (b.got, used before backpack/HQ when welding, refunded on grind); tier goals are now deliveries of parts to the HQ (tier 2: 300 rods, 200 gears, 100 motors; tier 3: 400 motors, 600 circuits) — deliv counts every item belted in. Doc updated: preset table matches the code, armour, damage, fabricator loot, module fitting wording, generator core tier 1. Known gaps (later): assembler arm module (assembler is still a fixed building), power relay/poles (power is one shared pool), battery, switch, repair kit, beacon; helper drones are stage 4.

## v1.08 – design gaps filled (21-gaps.js)
New modules: Assembler arm (11 slots, upright only, needs the slot above each of its top slots empty — "swing space"; other modules can't go there; recipes = REC, picked in Inspect via b.ar), Power relay (top layer), Battery (tier 2, 400 MJ), Switch (tier 2; b.sw: always / output not full / spare power / during a wave), Repair kit (tier 2; 5 HP/s, 1 iron plate per 25 HP from storage), Beacon (top layer; glows at night, minimap ring). Presets: Assembler (fr4: 2 inputs, power, arm, output) replaces the old fixed assembler on the toolbar; Power pole (fr1: armour + relay).
Power networks: buildNets() every 0.5 s links the HQ (14 m), power hookups, relays (12 m), touching frames' hookups (3.2 m) and modules of one frame; each network sums its own supply (gencores, plus the HQ's 30 + coal 75 MW and the legacy tesla/scrubber/uplink demand on the HQ network), demand and battery charge (b.batE per frame) and sets b.npf per frame. frameUpd runs with pf temporarily set to the frame's network power (0 if unconnected or its switch is off). HUD power = HQ network. Cables drawn between linked relays/HQ.
Input ports now leave 25% of storage free for products (prevents full-of-input deadlocks).
Still legacy fixed buildings: Tesla coil, Scrubber, Uplink.

## v1.09 – last fixed buildings converted (22-convert.js)
New modules: arc emitter (2x2x1 slab, top layer, tier 2, 20 MW, chain lightning = old Tesla logic), air filter (2x2x2, tier 2, 10 MW, b.fpol -8 x mult; fan touching for full speed), uplink dish (2x4x2, tier 3, 50 MW, top must be the frame's top layer; takes circuits from storage 120/min into b.n, win() at WIN). Presets: tesla (fr1: power, armour, switch, arc), scrub (fr3: power, filter, fan), uplink (fr4: input, power, 3 storage, armour, dish = 32/32). Old tesla/scrub/uplink building code is now unused (still in 03/09 for reference). Every toolbar building is now a frame preset except belts, walls, routers and junctions.

## v1.10 – playtest fixes (dev/playtest.js = scripted playtest: hand-mine, craft, place + weld a miner, belt to HQ, turret, wave 1)
- Aim passed through ore crystals, so hand-mining a crystal never registered: doAim treats tiles within 1 of a live node as terrain height (terrH). When a building stands on the node, its crystals shrink to 38% (render) and stop blocking aim and movement, so you can weld the miner on top.
- 1x1 presets (Miner, Turret, Tesla, Pole) used the cursor cell instead of spec() snapping: big() now includes every BIG building.
- A power network with no supply reported full power while idle, so unconnected frames ran every other tick: npf = 0 when the network has no supply and no stored charge.
- HQ power reach 14 → 34 m: the guaranteed starting nodes (~30 m) work without poles.
- Turrets had no early ammo source: the workbench now makes ammo (1 fe + 1 cu → 8), backpack can take ammo, and zapping a gun frame loads ammo (up to 40 or the storage room) from backpack, or the HQ when near. (Fixed a drain: loading past the storage cap destroyed HQ ammo.)
- Range rings and minimap colours now recognise gun/arc frames (were legacy turret/tesla only). Start-screen help rewritten for frames/modules.

## v1.11 — test sweep fixes
- Test tools (dev/): fuzz.js (random actions + invariants), ui.js (every tool/key/button/panel, touch mode), waves.js (long multi-wave run), data.js (all presets × 4 rotations fit/weld/power, costs, icons).
- Fixed: assembler preset broke its own arm-swing rule (swing is now only above the arm's top layer; the notch is free for the output port).
- Fixed: removing a frame destroyed its stored items (e.g. loaded ammo); now returned to pack, overflow to HQ.
- Fixed: NaN/zero/negative damage ignored.
- Fixed: Wraiths now target Tesla (arc) frames like gun frames.
- Verified clean: 7 fuzz seeds (~8k actions), UI sweep desktop + phone touch, 12 waves (step ~0.01 ms), heap/GL objects flat over 4 min, eslint no-undef.

## To do (user-approved backlog)
- Purge unused legacy building code (switch cases in 03-buildings, 06-ground2d, 09-models, 13-ui). Not urgent.
- Stage 4 helper drones: later, user's call.
- ~~Blueprints~~ done v1.13.
- Balance pass: turret ammo cap (20), overkill carry-over between modules, measure ~3 min to first miner in real play.
- Save/load runs (new localStorage key; never change existing keys).
- ~~Onboarding prompts for the first miner~~ done v1.12.
- Enemies that exploit location damage (e.g. flankers hitting unarmoured sides).

## v1.12 — onboarding
- js/23-tutorial.js (loads before 15-loop): 7 steps in a #tut line under the HUD (zap 5 ore, craft miner parts, place, take for ghosts, weld, power, belt to HQ). Steps only advance and auto-skip when already done. Highlights the relevant toolbar button. Touch-aware text.
- New localStorage key 'fs-tut' = done|skip. Start card has a "Show tutorial" checkbox; Skip button on the line.
- HQ panel: "Queue Miner parts" button (during tutorial) uses queueFor(cost), which queues all workbench crafts a cost needs, ingredients first. Reusable for blueprints.
- Fixed: HQ "Take for ghosts" ignored unbuilt modules; now includes them.
- While the tutorial shows, #info/#mm/#fps shift down under the HUD.

## v1.13 — blueprints
- js/24-blueprints.js (before 15-loop). New localStorage key 'fs-bp' (max 16). Each blueprint registers PRESET/DEF/FP/BH/BIG under 'bp<id>' (PRESET[..].bp=1, .set = saved settings fin/fout/pr/ar/sw/pri).
- Frame panel: "Save as blueprint" (built frames with modules) → saves canonical layout (inverse of canon()), selects the Blueprint tool. Identical layouts are not duplicated.
- Toolbar "Blueprint": click = current, click again = next. #bpl list (right side) while active: pick, rename (inline input), Queue parts (queueFor), delete. Deleting clears b.preset on placed copies.
- canPlace for blueprints uses the frame's rules (ore OK); parts are paid when welding (like presets).
- Preset/blueprint ghost previews now draw the frame with its modules (prevFrame) instead of the old building models.
- Fixed: tutorial glow stayed on the Zapper when the tutorial was turned off on the start card.
- Tests: dev/bp.js (save, 4 rotations identical + legal, settings carried, works, reload, rename, delete). fuzz.js now saves/places/deletes blueprints.

## v1.14 — rotate/flip, port preview, hands-on tutorial
- js/25-flip.js: M / Flip button mirrors presets & blueprints when placing (preview too). Placed frames: Rotate now carries modules (was refused), new Flip (mirror) in the frame panel / M in Inspect. Layout kept in canonical coords (frameLayout/applyLayout); refused with a toast if any module rule would break. Mirrors u→1-u, swaps right/left port faces, fans recomputed.
- js/25-flip.js: frames (and drill blueprints) snap over an ore node within 1 tile, like the Miner preset.
- js/26-portview.js: port markers on the belt tile of each in/out port (pad + post + animated arrows at 1.7 m, above the grass): blue = input, yellow = output, green = a belt there is lined up, red = wrong way / blocked. Shown on the placement preview, ghost frames, unwelded ports, and all nearby frames while the Conveyor tool is held. Preview range ring now follows gun/arc modules.
- Tutorial rewritten (user: presets confuse new players): 9 steps — zap ore, queue parts, Take miner parts, place a 1×1×1 Frame on ore, weld it, fit Drill / Power hookup / Output port (quick-pick chips in the tutorial line), weld modules, power, belt. Ends by suggesting saving it as a blueprint.
- Tests: dev/flip.js (all presets mirrored × 4 rotations legal + ports work; rotate×4 and flip×2 are identity), dev/tutorial-test.js updated.
- User decision: presets stay unlocked during the tutorial (v1.14).

## v1.15 — tower frame
- New frame fr5 "Frame 1×1×2" (tower): 2×2×4 slots, 1 tile footprint, 2 frame kits, 300 HP. Cycles after 1×2×2 on the Frame button. Made for tall shapes (furnace with chimney, upright repair kit).
- Design pages: Module shape editor (artifact 2222f4c1…, db collection `shapes`) holds the user's edited module shapes (not yet applied in game); Module reference picker (artifact 4495427f…, db `picks`) holds approved references.
- Pending decisions before applying shapes: arc posts orientation + reserved arc gap, arm swing space beside its column, explicit tip-over rotation key, whether to reshape plain 2×2 modules (store, drill, gun).

## v1.16 — module shapes from the shape editor
- js/27-shapes.js applies the user's shapes: arc (2×3 slab + 2 posts, gap kept clear), arm (2×2×2 base + 2-high column, swing space beside the column), dish (pedestal + 2×3×2 head), drawer (L, a lathe), filter (2×3×2, outer), furnace (stepped + chimney, 3 tall), gencore (step), repair (3-slot mast). Rules: power, switch and beacon now just "outer face" (no facing).
- Rules changed (19/21): a module is rigid — supported if any slot rests on the floor or another module (overhangs OK); "top" = the module's top reaches the frame top; reserved space (armSwing) = empty top-layer slots inside the module's own footprint, for arm and arc.
- Arm, arc, dish and furnace keep upright orientations only. R turns a module about the vertical axis (cycles a port's facing); M / Flip button tips it over in the Module tool. Rotate/Flip buttons now call the current handlers (the Rotate button could not turn modules before).
- Presets rebuilt: smelter → tower frame (fr5); asm/arm, tesla (fr2), scrub, uplink, press (L drawer), gen re-laid; power ports have no facing.
- Ports: one model for both (portModel): door frame, half-open roll-up door, hazard posts, belt tongue, lift chute when raised. Input = blue markings, chevrons moving in; output = yellow, moving out. Body colour is the same steel for both.
- Tests: dev/rules-test.js. Old saved blueprints keep their own module layouts.

## v1.17 — module models
- js/28-models.js: one model per module (all 22), authored in the module's own slot space and turned/mirrored to any of 48 orientations (frames lay presets out mirrored, so mirror images are needed). modR finds the transform; modKit gives box/cyl/cone/sph helpers in local space; wFace handles face-mounted parts (power, armour, switch, louvres). Cached per module (vx identity), so cost is ~1 ms per 40 machines.
- Designs from the user's reference picks: power = junction box with LED ring socket; store = ribbed container with fill gauge; armour = layered plates with rivets, darkens with damage; drill = housing + spiral screw bit into the ground; furnace = brick, stepped, chimney, glowing firebox; press = H-frame with moving ram; drawer = lathe; fan = housing + shroud ring (blades from before); gun = base ring + turntable (head from before); gencore = engine block, pumping pistons, drum with red glow rings; speed = finned motor; arm = cabinet + yellow robot arm that swings and grips; relay = insulator stack with glowing cap; battery = power cell with charge strips; switch = lever + lamp; repair = mast with a docking drone that orbits while healing; beacon = caged lantern; arc = deck + two copper Tesla posts with lightning between; filter = air handler with louvres, top fan, smog drawn in; dish = pedestal, yoke, white dish, beam when sending.
- Status lamps on working modules: green working, amber powered/idle, red knocked out. Ghost modules keep the see-through block; knocked-out modules draw dark and still.
- Old per-module extras in 19/21/22 are skipped when a model exists.
- Tests: dev/models-test.js (every preset × 4 rotations × mirrored, every orientation matched), dev/perf-test.js.

## v1.18 — playtest fixes
- Playtest (dev/playtest2.js, player actions): miner → belt → smelter tower → belt → HQ delivers ~13.5 plates/min; hand-built 1×2×1 frame takes press, lathe, power and both ports by aiming; turret loads and holds wave 1.
- Fixed: a module whose current turn doesn't fit where you aim (e.g. the press across a 1-wide frame) now tries its other turns automatically (same tip) instead of failing; your own R choice wins when it fits.

## v1.19 — pinned needs list, slim toolbar, workbench, input fixes
- js/29-needs.js: pinned "Needed for N ghosts" list under the minimap: per part Need / Pack / HQ (green = packed, amber = at the HQ, red = must be crafted), workbench status, "Craft missing" (C key) queues the shortfall on the HQ workbench from anywhere, "Pack them" near the HQ, and walking into HQ range packs ghost parts automatically. Collapsible (localStorage 'fs-needs', new key). Hidden while the blueprint list shows.
- Toolbar: preset buttons hidden (Miner, Smelter, Assembler, Generator, Turret, Coil, Scrubber, Uplink, Press, Pole); presets remain in code for blueprints/tests. Hotkeys 1–7 follow the bar: Conveyor, Frame, Module, Blueprint, Wall, Router, Junction. Mouse wheel cycles the visible tools (it skipped Frame/Module/Blueprint before). Tutorial key hints updated; tutorial end tells how to hand-build a turret.
- js/30-workbench.js: queueing any craft also queues the ingredients it lacks (e.g. a Frame kit queues its 4 rods); a blocked front item steps aside for the first item that can be built; queueFor counts pack items only for top-level parts (ingredients must be at the HQ).
- Fixed: mouse lock gave up for the whole session after one refused request (browsers refuse a re-lock for ~1 s after Esc) → now retries on the next click, falls back to right-drag only after 4 refusals.
- Fixed: clicks on panel buttons were lost when the panel redrew mid-click (HQ panel redraws as the workbench % changes) → panel buttons act on press.
- Tests: dev/needs-test.js, dev/wb-test.js, dev/clk-test.js.

## v1.20 – alien flora replaces shell grass (user approved, Dec 19)
16-grass.js rewritten: shell grass is gone. Six alien kinds (FLORA: glass needles, tube worms, copper coil moss, ribbon fronds (toned down per user), lantern pods, ash coral) grow in mixed clusters with bare soil between, each kind one GPU-instanced mesh (drawArraysInstanced, 6 draw calls). Cluster centres are fixed per map seed (GRS.clusters per hectare x Visuals flora slider, GRS.csize m); plants are scattered per cluster (82% its own kind) and dropped where grassMaskData() forbids growth or on grassFootData() mineral/rock footprints (same rebuild-on-signature logic as before). floraCull() copies instances within GRS.dist+4 m into the draw buffers whenever the player moves >3 m; plants shrink to nothing at the draw-distance edge. Shader behaviours by mode: needles/ribbons tilt away from the player, tube worms retract, coils bounce, pods glow up and pulse at night, coral shivers and greys. Glow is mostly at night (bloom picks it up). Ground: the flat grass tint is replaced by floraStain(): soft radial soil stains under each cluster. Grass tab now: plant size, plants per cluster, clusters/ha, cluster size, draw distance, brightness, glow, wind, sky; settings key 'fs-grass' reset once (look:'alien'). Concept page: artifact "Alien ground cover ideas".
Then per user (Dec 19): defaults size 2, 95% plants/cluster, 81 clusters/ha, cluster size 6.2 m, sway .03, gust 0.

## v1.21 – textured steel modules (user approved, Dec 19)
- js/31-textured-data.js: meshes of 27 pieces (22 modules, frame, belt, curve, router, junction) packed as 16 bytes per corner, made by dev/togame.py in Blender. js/32-textured.js: own shader (normal, roughness, metal, glow maps), instanced, flushed right after the main opaque pass. tx/<piece>_{c,n,m}.jpg = colour, normal xy + roughness, metal/glow/AO; made by dev/maps_game.py.
- frame3 and bld3 are wrapped: until all pictures a frame needs have loaded, or with the L key, the old models draw. Ghosts and previews keep the old see-through blocks.
- txR finds how a module is turned (upright first, front facing out). Moving parts are a second mesh group: gun turret, fan blades, drill bit, press ram, arm head, belt surface.
- MOD.arm is now a 2x3x2 gantry with a free gap under it; the assembler preset's output moved to layer 2. Raised ports get a belt lift. Relay cables and router items use the new heights.
- Scripted playthrough and dev/data, ports, models-test, rules-test pass. 60 machines on an RTX 2080 Super: 22-32 fps against 14-17 with the old models.

## v1.22 – liquid-metal enemies (user approved, Dec 19)
- js/33-enemies-data.js: Stalker, Wraith, Colossus and Fabricator from Blender, 4 detail levels each, every animation frame's bone matrices baked; made by dev/pack-enemies.mjs. js/34-enemies.js: own shader (mirror of sky, land.webp and sun), one instanced draw per kind and level, texture unit 5.
- It wraps enemy3, fab3, drawGrass (enemies draw just before the plants) and raySph (aim matches the new bodies), and sets EH.brute 1.9, EH.crawl .65. Health, damage and speed are unchanged. Walk loops advance by distance covered, so feet stay planted.
- If it fails to start, the old box-built enemies draw. FOE.off=true in the console shows them for comparison.
- 60 enemies on an RTX 2080 Super: 0.8 ms a frame against 1.4 ms with the old ones. Not tested on phones.

## v1.23 – half-size belts and a build menu (user asked, Dec 19)
- Belts, routers and junctions are 1 m wide on their own lane grid LG (LW x LH = 288 x 192), so an input and an output port fit on one side of a frame. js/35-lanes.js holds placing, aiming, sweeping, deleting; the flow code is in 03, 05, 06 and 19. Lanes carry lx,ly; x,y,fw,fh stay in tiles, as halves. grid[] keeps one lane of each tile so enemies, walking, plants and the minimap still see it as taken.
- laneAt(lx,ly) = lane, or the building on that tile. portLane(frame,module) = lane in front of a port. accept(target,item,sx,sy) takes LANE numbers of the source. place('belt',x,y) takes tiles in halves.
- BS is now 2 lanes/s: same 2 m/s as before, but items sit 1 m apart, so a belt carries 120/min (was 60). One iron plate still lays 2 m (beltHalf). Belt rubble marks the spot but never blocks building. A belt beside an output port bends away from it.
- js/36-buildmenu.js: Build button, 3 or B. Families on the left (BM_FAM, the locked colours), pieces on the right; number keys work for both steps. E now steps within the family. tx/icons.webp is drawn by dev/icons.mjs with the game's own shader, in BM_ICON order: rerun it after adding a module.
- dev/lanes.js tests both. ports, playtest, flip, fuzz and tutorial-test now use lanes.

## v1.24 – the HQ is a landed dropship (user approved, Dec 19)
- js/37-hq-data.js (meshes) and js/38-hq.js (everything else), tx/hqhull_* and tx/hqbay_*. Made in Blender by `hq_pavilion/scripts`: ship_game.py builds and bakes, pack_game.py writes the game files. Positions are stored at half size and drawn at scale 2 with the shader of 32-textured.js. Half the hull, one pod, one intake and two door panels are stored; the rest are mirrored or repeated copies. About 22,000 triangles on screen; frame time measured the same as with the old HQ.
- Same 6x6 tiles. The grid still holds it as one building, so placing, enemies and the minimap work as before, but walking and aiming use the boxes in HQB (metres from the centre). Change the model and you must change HQB.
- Belts: accept() for the HQ goes through hqTake(); only the six lanes of hqLanes() count (two on each open side, two at the tail). With the Conveyor tool arrows mark them, and a belt aimed at a hood snaps to its lane. A belt stuck against the hull elsewhere gets a toast.
- Guns: two turrets on the spine (hq.tl), each with its own target, each at half the old rate, so total damage and ammo use are unchanged. gun() has no line-of-sight check, so they also hit drones right against the hull.
- Doors: six panels a side nest inside the roof lip (telescoping pocket doors), so nothing sticks out under the turrets. They shut when a drone is within 22 m and open for you within 11 m on your side. Looks only: they do not block anything.
- updEnemy wrapper: while you are in the bay only Stalkers (crawl) follow you in, and only through an open side; others attack the hull.
- 32-textured.js: the fourth number of m2 (vO) is now the strength of baked lamp light from the blue channel of the _m picture; above 1.2 also means indoors. Modules leave it at 0.
- Test: dev/hq.js (walking, aiming, intakes, turret cover at 72 spots, drones, doors). playtest and tutorial-test now route belts to an intake.

## v1.25 – dark ports (user asked, Dec 19)
- The tunnels of input and output ports, and the six HQ intakes, fade to black over the first 42 cm. js/39-dark.js explains it: port models darken in the shader of 32-textured.js (instance flag m3.w = 2, set by txPut for port_in0/port_out0), items in the shader of 07-gl.js (set DK around item3(), see put() in 08-geom.js).
- Items start and stop 0.7 m behind the mouth, so nothing pops up or vanishes in view. Looks only: belt timing and storage are unchanged. Ports above ground level (with a lift) have the dark tunnel, but items still appear at the foot of the lift.

## v1.26 – the Halo zapper (user approved, Dec 19)
- js/42-zapper-data.js (meshes), js/43-zapper.js (everything else), tx/zapper_*. Made in Blender by `zapper/scripts` (halo2.py shapes and poses, bake.py, pack.py). The old five boxes in 11-render.js only draw until the pictures have loaded, or with the L key.
- Purely mechanical, by the user's wish: a geared ring with a motor, four hinged arms with pistons, a turntable under each plate, and a tentacle cable that runs off screen. Nothing on it floats (that belongs to the enemies), and no part of the player's body shows. It is tinted by nothing; a small painted tab in the family colour pops up instead.
- Poses (ZP.SH, the user's choice): idle = closed claw, mine = barrel, shoot = plates thrown wide, weld = two plates against two like a wrench with a thin laser from each tip, build = folded plates, for every placing tool and Delete. zapWant() picks the pose: with the Zapper it follows what is under the crosshair (zapSee, same order as fire()), then falls back to idle.
- A change takes ZP.DUR = .55 s and can be interrupted. Looks only: fire() still hits at once, at the same rate and damage. fire() tells zapFire() what it did, which replaces the tracer.
- Weld lasers are amber because ghosts are bright cyan. Ghost frames and modules were made more see-through so the lasers show.
- 32-textured.js: txDraw() is split out of flush so the tool can be drawn after the depth buffer is cleared.
- On narrow screens the tool is smaller and nearer the middle.

## v1.29 – the waiting hand (Dec 19)
- With the Zapper in hand, anything a click would open (clickTarget() in 44-click.js: the HQ bench, built frames, machines) puts the tool in the 'hand' pose: a thumb and three fingers that fidget until you click. Belts and walls need a longer look (.4 s) so the tool does not change all the time while you look around a factory. Enemies in front still win. Ghosts, unfinished frames and frames with knocked-out modules show the weld pose instead (v1.30, the user meant built frames), although a click opens them too.
- 43-zapper.js: joints are now per arm ({r, nz, a:[[arm, pitch, turntable, slide] x4]}). zHold('hand') makes whichever arm is nearest the thumb's place (ZP.TH) the thumb; the two outer fingers slide round the ring toward the middle one.
- v1.34 (the user picked option A, impatient tapping): an overhand pose, palm down and seen from above. zTap() runs the fingers through 1 to 3 times, little finger first, then zapFidget() rests for a moment. The outer fingers' turntables are turned 12 degrees so the curled fingers stay side by side; without that they cut into each other. A click presses with the index finger instead of shooting (ZP.tap, first .22 s); holding goes on to the weld or shoot pose as before.
- zapParts() holds the hinge's stop: a plate folds at most 41 degrees against its arm. All changes to and from the hand and all gestures were checked for parts passing through each other.

## v1.33 – new minerals, chiselled stone and painted surfaces (user picked the looks, Dec 19)
- Shapes: iron = crossed plates of an iron meteorite, coal = stacked graphite leaves, copper = smooth body cut by winding folds, blocking stone = 12 clusters of chiselled chunks after a picture the user sent (worn light edges, cracks). Shapes 0-5 are low, 6-11 tall; 01-world.js puts tall ones mostly inside rock patches. Each has a light version `rockN_l` beyond 45 m.
- js/40-minerals-data.js (meshes), js/41-minerals.js (loader, look per mineral), tx/min_<stone|io|co|coal>_{c,n,m}.jpg. Made by models/minerals: bake_minerals.py (Blender: shapes, layout, bakes), then paint_minerals.py (plain Python with numpy and Pillow: colours, cracks, wear). The 07-gl.js shader reads the pictures from texture units 10-12 when uMoss is on.
- Growth (moss, rust, patina, ash bloom) is NOT in the pictures: matOf() ties it to the Rocks sliders for amount, patch size and facing. The relief and edge burnish sliders also still work on minerals. The old generated minerals in 08-geom.js and the "Rock smoothing angle" slider are gone; old presets still load.
- Walking heights of rocks and ores come from MESH[..].top.
- Every picture loader sets crossOrigin='anonymous': the githack play links redirect pictures to another address, and WebGL refuses those without it.
- Close up (within 24 m) a small repeating picture per mineral, tx/min_*_d.jpg from models/minerals/paint_detail.py, adds fine grain and slope, and makes worn edges and growth end crisply (user: the textures were blurry). matOf() dt = repeats per metre and depth. It replaces the calculated bumps on minerals, which were slower.

## v1.42 – faster first load (user asked, Dec 20)
- v1.41 took about 40 s to open in a fresh browser on Windows: 37 s of it compiling the main shader, where the ground's layer code was inlined 18 times (6 layers x 3 sample points). Now about 8 s.
- 07-gl.js builds two programs from one source (FSof): `prog`/`U` for everything, `progG`/`UG` for the ground draw only (#define GROUND). Uniforms the ground needs are set on UG in 11-render.js, so a new ground or lighting uniform must be set there too.
- gnd() samples its 3 height points in a loop with a uniform limit (uN). Keep it that way, and don't use fwidth/dFdx or implicit-mip texture() inside lay(): they force the compiler to unroll.
- Looks the same as v1.41 (compared pixel by pixel), and draws faster.

## v1.44 – backpack you can see (user: "have backpack be a visible thing like Satisfactory", "use Blender to make it a 3D UI", "match style to multitool")
46-pack-data.js + 47-backpack.js, pictures tx/pack_*. Tab / I / clicking the Pack chip: the pack swings up into view, doors open on pistons, the 5x4 rack slides out; each bay = one stack (pack item -> stacks of STACK). Item icons are HTML (#bpk) placed over the bays with proj(). Drawn in the zapper's view layer by wrapping zapDraw; the zapper dips down/right while the pack is up (temporary offset on ZP.AT). Blender source: models/backpack.
- v1.45: the zapper grips the top handle (hand pose forced via a zapWant wrapper while BP.v>0 and BP.r<1), swings the pack in over .5 s on an arc while the doors start opening, then lets go (BP.r) and dips. Closing reverses it.

## v1.46 – ore chunks on belts (user: "make the mined ores on belts look like chunks broken off the mineral assets; they can bump and jostle slightly")
41-minerals.js breakChunk(): at load, 4 chunks per ore (m_iok0-3, m_cok0-3, m_coalk0-3), each from one of that ore's mineral models. A faceted block (6 tilted box sides + 1-2 corner cuts) is placed just under the mineral's surface, subdivided (~750-900 tris), and every point is ray-cast from the block's middle: if the ray leaves the mineral first, the point moves there (mineral surface, its own pictures and normals); otherwise it stays on the cut = fresh break. Shrink-wrapping is used because the mineral models are open shells (cross-section capping failed). Breaks get u+2: shader (07-gl.js, fr) uses the flat face normal, no painted direction, slightly lighter. Rest pose (MESH.rest) lays each chunk on its flattest side via put() angles, not baked, so object-space normal pictures stay right.
Items carry iv (0-1): set in accept(), handed on by give(b,item,dir,iv) through IVC, so a chunk keeps its shape belt to belt (belts, routers, junction lanes, router swap). item3(it,x,z,y,iv): picks the chunk, turn, size; bump and rock come from distance travelled ((x+z)), so stopped chunks sit still. Plates/ammo/circuits unchanged.

## v1.50 – tutorial rewritten to lead up to an ammo line (user: "rewrite tutorial from scratch to lead player up to producing ammo step by step. rule: tutorial must reflect any new changes")
- RULE (user): the tutorial must reflect every new change. When a module, cost, recipe, tool or control changes, update js/23-tutorial.js and run dev/tutorial-test.js.
- 22 steps in 6 chapters: By hand (zap 5 ore, Queue/Take miner parts) → First miner (1×1×1 frame on ore, weld, chips for drill/power/output, weld, power, belt to HQ) → Second ore (save blueprint, copy on the other ore, belt it to the HQ too) → Smelter (1×1×2 tower, "Lay them out for me" ghosts the preset modules, weld, blueprint a second smelter: one per ore) → Assembler (1×2×2, lay out preset with 2 inputs, weld; recipe Ammo) → Ammo line (move the miner belts from the HQ to the smelters, each smelter into its own assembler input, 8 ammo made, 8 ammo belted into the HQ for the roof guns).
- Counters: hand-mined ore, ore/ammo belted into the HQ, plates made by furnaces, ammo made by arms (stAdd wrapper, not counting belt input). Roles found by module content, not presets.
- localStorage 'fs-tut': 'done2' = this tutorial finished, 'skip'; an old 'done' shows the new tutorial again.
- Game fixes found by the playtest: frames whose work needs two ingredients (furnace io/co, arm fe+cu) give each ingredient an equal share of input room (frameIns), so a pile of one can't lock out the other; a furnace pauses an ore whose plate can't leave (>= cap/8 waiting) and smelts the other.
- dev/tutorial-test.js plays the whole tutorial with player actions (waves held off): PASS in ~1000 game seconds (~17 min).
- v1.52 (was v1.46 on the backpack branch; user: claw should hold the black handle, and keep holding: it can't float): handle rebuilt as a chunky bar (radius .44 pack dm, centre z 3.25) sized to the claw. New zapper pose 'carry' (SH.carry = weld-like pliers: two plate pairs). The zapper dips out of view, comes back up with the pack (.5 s) and keeps holding it while open; the pack hangs rigidly from the claw (BP.TOFF = pack->tool, grip at tool (3.4,0,0)), so it sways with the tool. The path pins ZP.pf to our point each frame. Test hook: override window.bpStep to freeze BP.v/o.

## v1.53 – sound, batch 1: player, volume panel, zapper (user: "studio quality sounds" for "every conceivable thing in the game")
- Plan: docs/superpowers/plans/2026-12-21-sound-batch-1.md. Order of batches: 1 player + zapper (this), 2 player/building/menus, 3 machines/belts/power, 4 enemies/guns/damage, 5 HQ/moments/world, 6 final balance.
- 48-sound.js: `snd(name,{at,vol,rate})` one take, `sndLoop(id,name,on,{...})` a loop while on is true. Add a sound = one line in SFX + `snd/<name>_<take>.mp3`. Buses Zapper, Machines, Enemies, World, Menus; volumes in localStorage 'fs-snd'. Pause mutes the game buses, not Menus. 32 voices (16 on touch), lowest pri gives way. Any failure = silence.
- Loop files carry .25 s of their own start at the end; sndSeam() finds the match and blends it, because MP3 adds silence at both ends.
- 49-sound-zapper.js only wraps zapFire, hurt, fire, zapGo, setTool, render.
- 45-/47-/48-/49- scripts all count in the loading bar: NS in index.html = number of game scripts.
- Raw recordings are NOT in this repo (licence: Sonniss GDC bundle 2.0 forbids passing on the sounds as sounds). Only finished mixes in snd/.
- Test: `node dev/sound-test.js . player` and `node dev/sound-test.js . zapper` (env GPU=d3d11 on Windows is much faster).
- Live game = GitHub Pages from main: https://myrmecbruh.github.io/Foundrysiege/ (the claude.ai artifact is still v1.42).

## v1.54 – sound, batches 2 to 6: everything else (131 more sounds, 242 files)
- 50-sound-list.js: the list with volumes, written by the making scripts (outside the repo). Extra fields: `ref` (metres before fading starts), `far` (skipped beyond), `in` (clear inside the closed HQ, not muffled). Name prefixes: p you, c building, u menus, m machines, b belts, n power, h HQ, g guns, d damage, e enemies, w moments and world.
- 51-sound-actions.js (body, backpack, building, menus), 52-sound-works.js (machines, belts, power, HQ), 53-sound-fight.js (guns, drones, damage, moments, weather). They only wrap functions and watch state. Their render guards keep the last error in AC.err, WK.err, FG.err: look there if something is silent.
- One loop per machine kind, placed at the distance-weighted centre of the near ones (`wkAdd`, `wkLoops`); same for drones. 44 voices, 24 on touch. With the HQ doors shut the world is dulled (`sndMuffle`).
- w_win and w_lose are on the Menus bus because the game buses go silent when the shift is over.
- A toast plays u_msg or u_warn unless its event has a sound of its own: add new ones to the `own` pattern in 51.
- New building, module or enemy kinds need: a line in WK_LOOP (loop), FG_KIND (enemy), files in snd/ and a line in the list.
- Tests: `node dev/sound-world-test.js . actions|works|fight` triggers every sound in the real game; `node dev/sound-cost-test.js` measures time per frame (120 machines, 900 belts, 60 drones: about 0.1 ms). dev/sound-test.js `fabricator` can fail on a map where something stands in the line of fire: run it again.

## v1.55 – unusable items leave through output ports
- 19-frames.js frameUses(b): inputs the frame's built modules consume with current settings (press recipe, assembler recipe, etc.). Output ports now push products AND anything in storage that nothing uses (e.g. raw ore fed to a press/assembler frame), so a wrong item can't jam storage. Frames with no work modules still push everything.

## v1.56 – sound mixer (user: "need a sound mixer")
- 54-sound-mixer.js: 🔊 panel > Open mixer. Every sound has play, volume 0 to 200% (squared, like the group sliders), mute and solo; group sliders with meters on top; "Playing now" keeps a sound listed for ten seconds. Saved in localStorage 'fs-mix'. "Copy settings" gives text the user can paste to Claude: turn it into new defaults in the volumes of 48 and 50.
- All volumes go through sndV(name) in 48. A new sound needs a plain name in MIX_L, or it lands in the group Other under its file name.
- Test: `node dev/mixer-test.js`.

## v1.57 – no footsteps: the player's body stays ambiguous (user: "footsteps are implying a bipedal anatomy of player character. I want PC to be ambiguous")
- RULE: nothing about the player may suggest a body plan: no steps, no even beat while moving, no heartbeat, breath or voice, no walking bob.
- 51: acGo() runs one ground loop (p_go_soil, _steel, _belt, _rock) plus p_go_whirr, louder and faster with the real speed; p_creak and p_clink (cable, backpack) come at random distances. Jump and landing are a spring, low health is a failing motor. The zapper drifts slowly instead of rocking in step (43, 11).

## Ground plants in habitats (v1.58) – user: "use all of them, but somewhat segregated (like real-world plant life concentrations) rather than everything everywhere all at once"
- 18 kinds: the six old ones remade in look D (lit tips) plus twelve new ones. Meshes and 3 detail levels come from Blender: `blender -b --factory-startup -P dev/flora/pack_game.py -- js/55-flora-data.js`. Lighter models take over at 13 m and 27 m (`FLOD`).
- 16-grass.js: `FLORA` (one entry per kind), `HAB` (five communities with shares), `habAt()` picks the community: salt field near ore, rock garden near stone, the rest by slow noise. Clusters blur the borders; a second noise makes stands of one kind. Tune sizes with the noise scales in `habAt` and `floraClusters`.
- `floraClusters()` entries keep x, z, rad, ty (ground, stain and sound code use them) and gained h (community).
- Big kinds have `gap` (keep-clear radius) so they do not grow through each other. The gap is claimed before the building check, so building never shifts other plants.
- Surfaces: 56-flora-patterns.js works out 22 procedural patterns once at start-up into a texture array on unit 15. No pictures, one plant shader for all kinds.
- Feet: each plant stands on a low root mound and turns see-through towards the soil along a ragged line (`fade`), so the real ground shows. Harp strings are exempt (`threads`).
- `node dev/flora-test.js [dir] [outdir] [name]` with GPU=d3d11: first load in a fresh profile, frame time and triangles at fixed spots, pictures; HOUR=11, CLOSE=1 for a close-up of every kind. On an RTX 2080 SUPER: first load 8.2 s before and after, frame time 7.9 ms before and 7.7 ms after, triangles about 1.3 M before and 0.4 M after.

## v1.59 – loud bang at the start of every loop in Firefox, fixed (user: "there is a loud bang whenever you start moving")
- Firefox ignores `gain.value=0` when a fade (setTargetAtTime) follows a cancelScheduledValues, and starts from 1. RULE: before fading a new gain in, call `gain.setValueAtTime(0,now)`. The other tests run in Chromium and cannot see this.
- `node dev/firefox-sound.js` records the game in real Firefox and fails on any jump. Run it after every change to 48-sound.js.

## v1.60 – alien plants only swish (user: "just the swishing")
- w_plant: the two bell layers are gone, only cloth, basket and air noise is left. No bells or chimes on plants.

## v1.61 – the Fabricator hum only carries 60 m (user agreed)
- It used to reach 190 m, so it was always on. Now silent beyond 60 m, full at 30 m (53). The one-minute raid throb (e_warn) still carries 190 m on purpose.

## v1.63 – Zapper bolts hit the ground and props (user: "let zapper hit ground and other props, with appropriate hit effects")
js/64-zap-hits.js (was 57-zap-hits.js) wraps fire(): zhPick() picks what a shot stops on (soil, rock, ore, plant, steel = machine/HQ, wreck). Plants are ray-tested against floraAll (cylinders, sizes ZH_SZ from the LOD 0 meshes); the ground is caught at y=0 even when doAim steps past it. A stand-in aim is set only for the plant/ground case and restored after fire(); machines, wrecks or ore within 20 m keep the real aim (press, weld, mine unchanged). zhHit() spawns debris/sparks/puffs into fx plus its own glows and 8 s ground scorch marks, drawn by zhDraw() from 11-render.js. Nothing is damaged. Sounds z_hit_soil/rock/plant (made with ffmpeg from z_hit_hard + z_chip_coal / w_plant), mixer rows in the Zapper group; z_hit_hard is now steel only.

## v1.66 – last leftovers of the old models gone (user: "we do not need to bloat load with old assets as backups")
- 08-geom.js no longer builds the old creature, grass, belt-curve and screen shapes at load; bld3() in 09-models.js draws only the wall. RULE: no old model stays in the game as a backup.

## v1.69 – belt items and wall remade in Blender (user's picks)
- 10 crafted items: 59-items-data.js + tx/items_*, drawn by 60-items.js (itPut). They point along the belt (itDir) and fade in port darkness (mode 3 in 32-textured.js). Sources: models/belt_items.
- Wall = mix of options A and C (sloped body, big overlapping plates, red panels in the trim): 61-wall-data.js + tx/wall_*, drawn by 62-wall.js. The shape follows the walls next to it (WLT: neighbour pattern -> shape + quarter turns). Looks only: size, health, cost unchanged. Sources: models/wall (wall.py, wall_bake.py, wall_pack.py).
- The old item and wall blocks are gone; no fallback. The toolbar and pack icons are still the old drawings.
## v1.70 – hit effects remade as real assets (user: "use blender and PS for this", standing rule: new visual assets come from Blender + Photoshop)
Debris meshes from Blender: models/hit_fx/debris.py (run headless) -> debris.json, packed into js/63-hit-fx-data.js (int16 pos /16000 + int8 normal), meshes hfx_soil0-2, hfx_stone0-2, hfx_shred0-2, hfx_sliver0-1, made on the first frame (zhReady: needs gl + IB). Ore hits throw the mineral chunk meshes m_<ore>k*.
Sprites from Photoshop: tx/fx_spark|flash|spore (additive) and fx_dust|scorch (alpha), sources models/hit_fx/*.psd + scripts/*.jsx. Drawn by zhSprites() in 64-zap-hits.js after the see-through pass (flush hook), own small shader on texture unit 9; billboards, streaks along velocity (sparks), flat ground decals (scorch, 8 s).

## v1.72 – frames over ore on legs, tilting guns, blocked shots
- js/68-stilts.js. A frame whose footprint covers an ore tile gets b.up (3 m) and b.hole in mk(); slot numbers still start at 0, so placement rules don't change. slotW, frameRay, txMod, wrModA and everything using BH add b.up. Ports use the lift belt down to the ground.
- Ore crystals never shrink. The drill bit extends on three shaft sections to the crystal's top (drillDepth) and folds up when it stops.
- gun(): barrels tilt (b.pit), shots leave the barrel tips, findTarget only returns targets sees() can see. Walls, modules, legs, rock, crystals and the HQ block; belts, ghosts and the gun's own machine don't. b.blk shows a hint in the panel. HQ guns ignore their own hull. Arc towers are unchanged.
- Test: dev/stilts-test.js.

## Power range, welding order, drill rule, invasion blinker (v1.73)
js/69-power-range.js: yellow markers (Blender, models/range) outline powered ground while a frame, blueprint, relay or hookup is held; labels and a toast say how many metres an unpowered relay or hookup is short. Its reach maths must match buildNets (21-gaps.js).
modNext (19-frames.js) picks the ghost module to weld: aimed at, then started, then any with parts. A drill needs ore under all of it (modFit, bpDrills). hotNests (11-render.js) returns one fabricator, the next to launch; startWave makes them launch in turn so that stays true.
Check: `node dev/placement-test.js . [screenshot prefix]`.

## v1.74 – workbench, storage and machine screens show the products (user: "workbench improved model and animation and show product", "storage module: show contents", "screens dynamically placed to show upcoming product")
- js/70-fab.js, meshes js/69-fab-data.js + tx/fab_*, screen pictures tx/scr_*. The storage bay replaced the old one inside 31-textured-data.js (tx/store_*) and 59-wreck-data.js. Looks only, no rule changed. Sources: models/fab.
- Workbench: benchDraw() is called by hqDraw. Bench space is decimetres (x along, y away, z up). Product grows by height (mode 4 in 32-textured.js); the last four made wait on the rollers until they leave the stock. The old bench is gone from 37-hq-data.js.
- Storage: stoPlan() deals the frame's stock over all its bays, 4 cells of 50 each; stoShow() piles it up. Only the top layer beyond 18 m, nothing beyond 90 m.
- Machine screens: scrSpot() picks a top corner clear of guns, relays, taller neighbours and other screens, near an output. The head swivels to the player and the picture fills from below with progress (mode 5). Two products (press + drawer) take turns every 3 s. Dark without power.
- Picture sheet order: SCR_CELL. New item = new cell in models/fab/icons.py + screens.jsx.

## v1.78 – the nerves short out (user: "some other effect for the pink nerves to flare out like energy sparking")
- Looks only. In the enemy shader (34) surges race along the glowing corners of a dying body, swell them outward and burn white (vE, uSw).
- efNerves/efArc (72): arcs jump nerve to nerve, to the soil or into the air. Ends are real glow corners (FOE.K[k].seams) moved on the CPU by the same baked bones (efSeam), so they stay attached while the body collapses. Sprite mode 'ab' in zhSprites (64) stretches a picture from q.p to q.b.
- Pictures from Photoshop: tx/fx_arc0-3 (both ends at mid height), fx_flare; sources models/enemy_fx/fx_arc.jsx, make_arcs.ps1.
- dev/sound-test.js expected the steel sound for a shot at bare ground; since v1.63 that is z_hit_soil (or z_hit_plant) on purpose, so the test was updated.

## v1.75 – enemy footprints, step dust, downwash and deaths (user: "enemy walking particles & footprints & dustoff", "enemy death animations")
- Looks only: a killed enemy leaves `enemies`/`nests` at once, as before. js/72-enemy-fx.js keeps the body in EF.dead and draws the fall, the melt, a puddle (stays 9-34 s, then soaks in) and a stain. hurt() is wrapped; the old burst() cubes are muted there.
- Deaths: models/enemy_fx/deathsim.py drops every bone chain as a soft rope (limbs let go one by one, KIND.go), death.py runs it headless in Blender, keys the rigs (deaths.blend), models puddles along the fallen body and the droplets, and exports; pack.py -> js/71-enemy-death-data.js. The frames sit in each kind's bone texture after the walk loop; instance value iC.y = progress 0..1 (below 0 = loose mesh without bones, size -iC.y, squash iB.x). `hits` in the data = when and where a body slaps the ground (dust, clods, droplets).
- Footprints: prints.py presses the real foot into a soil mesh in Blender (normal, hollow, mask), fx_print.jsx packs them in Photoshop: tx/fx_print_* (RG normal, B hollow, A mask). Drawn before the enemies as multiply decals that re-light the ground; ring of 1600, fade after 16 s (Stalker) / 45 s (Colossus). EF_FEET = touchdown spots and phases, from the gait in bodies.py: change the gait and you must change them.
- Wraiths blow dust outward from under them. No prints or dust on built tiles.
- Test and stills: `node dev/enemyfx-test.js . /tmp/x crawl|fly|brute|nest|walk`. 40 walkers cost about 0.2 ms a frame, 40 deaths 0.1 ms.

## v1.76 – music (user: "just put in whatever you come up with and we'll rework later as needed. do a tense pre-raid track and a active raid track")
- 73-music.js: calm (building), tense (wave under 1 minute) and raid (drones out or queued, plus 8 s) loops crossfade; own Music group in the mixer (48: SND_BUS.mu).
- Files snd/mu_<name>_1.mp3 = loop + 2 s repeating the start; played from two <audio> elements per track that crossfade at `len` (streamed: no big decoded buffers on phones).
- Made in REAPER with Surge XT from scripts in foundry-siege-audio/music (calm.py, tense.py, raid.py, song.py, rp.py). Drafts: the user will rework them later.

## v1.77 – turrets sound powerful (user: "I want turrets to be more powerful and SOUND like it too")
- g_shot and g_hq remade (make/r_fight.py): deep thump, harder crack, mid bark, recording pitched lower, longer room tail (.9 s); louder (-15/-17) and carry further (ref 9). Kept mid-heavy so small speakers still hear the punch.

## v1.79 – light from flashes and enemies, muzzle flashes, stronger turrets (user: "muzzle flashes with real colored lighting for multitool functions and turrets. have enemies cast light from their magenta things. I want turrets to be more powerful")
- 06-lights.js: up to 10 point lights a frame (5 on touch screens), added in every world shader through DL_GLSL (ptL) and dlSet(uniforms): 07 main + ground, 16 plants, 32 textured, 34 enemies. No shadows. dlFlash(p, r, colour, strength, seconds) for a flash, dlHold(...) each frame for a steady glow. Lights are ranked by strength and distance and fade out by rank. A new world shader needs DL_GLSL, the three uniforms and dlSet too.
- Enemy glow: DL_FOE (height, reach, strength), in step with foeGlow, so it stutters when badly hurt; a dying body's light follows its glow, and its shorting nerves flash real light too, in 72-enemy-fx.js.
- 75-flashes.js: gun() only sets b.tf / b.fl; the shot is drawn from the barrels in the gunTilt wrapper (left and right pair take turns, recoil .2 m). mfArc = lightning, mfZap = Zapper (weld amber, mine cyan with amber at the ore, shoot blue, build green, disassemble red), drawn after the tool through MF.vm.
- Turret numbers live in TUR (00-core.js). Gun 14 dmg x 4/s, 24 m -> 45 x 2.5/s, 30 m (56 -> 112 a second, 240 -> 150 ammo a minute). Ship guns 7 -> 14 a shot. Arc 30 -> 60, 16 -> 20 m.
- Pictures (since v1.81): white fx_mz_jet/star/arc/shot from Photoshop (models/flash/*.jsx, make_flash.ps1), tinted in the game; shell casing from Blender (casing.py -> casing.json, pack.py -> js/74-flash-data.js).
- Test and stills: node dev/flash-test.js . /tmp/x night|day.

## v1.82 – conveyor lifts on raised ports (user: "make belts that run vertically into conveyor lifts that use the same blades as the belts almost like elevators, and merge into them seamlessly; make sure each item sits on one blade elevator")
- js/77-lift.js, parts js/76-lift-data.js + tx/lift_* (models/lift, Blender). Every raised port (upper slot or a frame on legs) gets one; it replaces the vertical belt strip in txMod.
- One number line u per lift: blades sit every .25, pass at belt speed and stay in step with `time*BS`, so the lift's blades are the belt's blades where they meet. lfPath() turns u into a place; the column runs at twice belt speed, which spreads the blades to .5 m. In a lane with a lift the belt leaves its own blades out (liftLane) and lfDraw draws them all.
- Lane shapes (lfShape): straight belt, turning belt, or 'drop' = hopper over a passing belt, router, junction or bare ground.
- Items really travel now (before, they jumped between port and belt): m.lf.q holds them, each tied to one blade. Items on the way up count as stored (frameTakes, lfTransit). If the first one can't get off, the whole lift stops. Taking the port apart puts them back in the machine. Throughput is still a full belt, 120 a minute.
- A port facing straight into another machine still hands over directly, without a lift.
- Test and stills: `node dev/lift-test.js . [picture prefix] [names]`.

## v1.84 – saving and loading (roadmap phase 1)
js/78-save.js, localStorage 'fs-save1', one saved game. Format and the rules for new fields are in the comment on top of that file: live objects are written generically, so new fields on machines, modules, enemies are saved by themselves; name a field with a leading '_' (or add it to SV_SKIP) when it must not be saved. New game-wide `let`s that matter have to be added to SV_W (world) or svPlayer (player). World and players are kept apart for multiplayer later (co-op first, versus as an option; user, Dec 22).
Autosaves each minute while no drones are about (after 5 min regardless), on pause, on leaving the page; not after the HQ fell, so Continue goes back to before the last wave. Unreadable saves are kept under 'fs-save1-bad'. #go is still 'new game' and asks twice when a save exists; #cont continues.
Test: node dev/save-test.js (saves a mixed factory, reloads, compares every field, runs both 30 s on).

## v1.85 – endless world (roadmap phase 1)
js/01-chunks.js (read its head comment first). Land is made in 48x48-tile chunks from mapSeed, loaded round every point of chFocus() and dropped behind you unless something is built there. The old 144x96 map is the starting area (HW, HH), made by newGame() as before, never dropped, HQ and fabricators unchanged.
RULES for new code: W is only the stride of tile numbers (1<<20). grid, rock, ore, LG are TileMaps: .get(i) / .set(i,v), never [i]. Get x,y back with tX(i), tY(i) (lanes: lX, lY), never % or /. Metres to tiles with Math.floor, never |0, since places can be negative; for picking a variant from a place use mod(a,n), not %. No bounds checks: there is no edge. Don't loop over all tiles; loop over blds, nodes (loaded ones only) or chunks. Ore next to a tile: nodeBy(x,y). Clearing stone: rockClear(x,y).
Nothing new lives out there yet: the same stone, plants and three ores as at home. Fabricators, waves and drone paths stay round the starting area (flow field = home + 24 tiles; further out drones go straight for the HQ).
Drawing: groundTick() (06) keeps a wrapping 7x7-chunk texture, one chunk redrawn a frame; floraTick() (16) grows plants a few ms a frame. Rocks near you are in rocksL, all loaded ones in rockB (rocksBy()). Minimap follows the player.
Saves: terrain holds the starting area plus `wild` = ore amounts that differ from the seed, and `gen` = GEN_V. If chunk generation changes, raise GEN_V and keep the old generator for older saves, or buildings end up in rock. v1.84 saves load. Far beyond about 30 km drawing may start to shake (32-bit floats in the shaders): then shift the drawing origin.
Test: node dev/world-test.js [dir] [screenshot prefix].

## v1.86 – beams, lightning, wall wreck, bursts, fire and smoke are real assets (user: "find remaining non-blender/PS assets including particle effects", "Proceed" on items 1 to 5)
- No effect is drawn with boxes or spheres any more: the `fx` list, `tracer()`, `zLine()` and the box rubble are gone.
- Beams (75-flashes.js mfB, mfTrail): Photoshop strips fx_beam_mine, fx_beam_weld and fx_bead (weld seam) repeat along the beam and slide; white, tinted in the game. fx_bolt0-2 = Zapper shot (blue), fx_arcv0-2 = arc tower (violet), same painter as the enemy arcs (enemy_fx/fx_arc.jsx). Sprites with crk jump to another picture 25 times a second. Sources and make_beams.ps1: models/beams (layered PSDs on Gladiator, Z:\Claude_playground\foundry-siege-models\effects\beams).
- The Zapper's barrel points at the spot under the crosshair in the mine, weld and shoot poses (43-zapper.js, ZP.al, ZP.ad), so beams leave straight along it; within 2.6 m the tool pulls back. effects-test.js prints the angle between barrel and beam.
- Destroyed wall: 78-wall-wreck-data.js, made by models/wall/scripts/wall_wreck.py from the wall's own meshes; it keeps the shape the tile had when it fell (b.wlf). Drawn in 62-wall.js / 58-wrecks.js with lighter soot (10.3) and little fire.
- burst(x, y, h, n, kind, speed) in 80-bursts.js: kinds blast, ko, hit, armor, spark, scrap, rubble, built, drill, ember. Scraps from models/bursts/scraps.py.
- Fire and smoke: tx/fx_fire.webp and fx_smoke.webp, 6 x 6 frames of a Blender gas simulation (models/fire/fire_sim.py, then fire_pack.py). Needs a full Blender: pip's bpy crashes on gas. A particle plays the strip once. Working generators smoke again (wfxChimney).
- Test and stills: `node dev/effects-test.js . /tmp/x day|night [names]`.

## v1.87 – power cables with physics, world markers, enemy shadows (user: "Proceed"; "Give cables physics too with grass wind and disturbances like passing collidables, building damage, and destruction (they should fall and spark when connection gets destroyed)")
- 82-cables.js: every link of pnLinks (21-gaps.js; nodes now also carry their module m) is a Verlet chain, stepped at 1/60 s of game time in cbTick(), called from drawCables(). Looks only: power still comes from buildNets. Nothing is saved; cables are hung again after loading.
- Forces: weight, cbGust() = the plants' wind formula with GRS.sway/gust/wdir, cbPushers() = you and the enemies (body plus the air they drag along), cbKick() when damage() hits a machine at either end, blasts from destroy(). cbDrop() lets go of dead ends: whip back, sparks for up to 7 s while the other end has power, gone after CB_LIFE s or when the link comes back. A knocked-out or disassembled relay drops its cables too. Loose cables rest on terrH() ground or on machine tops (cbFloor).
- Cable parts (hose, collar, plug): models/cable cable.py -> Photoshop cable_ps.jsx -> cable_pack.py -> 81-cable-data.js, tx/cable_c/n/m.jpg. The weave repeats once per piece. 24 poles = 89 cables cost about 2 ms a frame on a slow cloud CPU; beyond CB_NEAR (75 m) they hang still.
- 83-markers.js: markRing (turret range), portSign (port and HQ intakes: arrows ride a rail on a post), markNest (invasion ring and light pillar), markBox (disassemble clamps; the target also turns red through MKD), mkPics (pillar and enemy shadows). Models: models/markers/markers.py -> 81-marker-data.js, plain colour as before. Pictures: fx_pillar.jsx, enemy_fx/shadows.py + fx_shadow.jsx, all run by models/markers/make_markers.ps1.
- The box, disc, ring and rod shapes are gone from 08-geom.js; only 'box' is left, for the plate under the world.
- Test and stills: `node dev/cable-test.js . /tmp/x day|night [move,gone,perf,hang,plug,hqplug,snap,fall,down,ports,ring,del,delbelt,nest,shade]`.

## v1.88 – the starting plateau with small raids (roadmap phase 2; user: "Endless, small raids on plateau", then "First two options": small capped raids on the plateau, plus attacks that grow with every machine built below)
- js/01-plateau.js (read its head comment first): the starting area stands 12 m above the land on cliffs with 3 ramps, shaped from mapSeed. RULE for new code: heights (P.y, belts, machines, drones, effects) are counted from the ground right below; gY(x, z) is that ground's own height, added by the shaders (LIFT_GLSL, dlSet sets uLft from LV). Anything that works with straight lines through the air (aiming, sight, cables) must use true heights = height + gY. Effects born at a true place: SPT=1 while making them. Cables (82) are true heights and drawn with no lift; so are the cliff pieces (LV=0).
- Tiles: plK 0 flat, 1 cliff (closed for walking and building), 2 ramp (belts and walls only), 3 kept clear of rock and ore. Flow field and plateau map reach FM=48 tiles past the starting area.
- You can jump down (no fall damage) and walk up ramps; walking drones use the ramps, Wraiths fly over. One fabricator stands at each ramp's foot; every third raid adds one until there is one per ramp.
- Raids: RAID in 04-enemies.js. Points: Stalker 1, Wraith 3, Colossus 4. First 4, at most 12 (+6 with heavy smog) while you stay up here, plus 1 per finished machine below (raidLow), at most 60. Machines-below is a stand-in until fabricators out in the world react by themselves (phase 4).
- Saves: terrain.gen 2. Older saves get the plateau too, with their fabricators moved to the ramps, unless something is built where cliffs, ramps or fabricators go: then terrain.flat keeps their land flat (plFree, plAdopt).
- Cliff rock: 84-cliffs.js places four Blender pieces along the edge (looks only, walking goes by the height map). Sources models/cliffs: make_cliffs.ps1 runs it all (Blender sculpt and bake -> paint_cliffs.py -> Photoshop cliff_ps.jsx -> finish_cliffs.py). bake_cliffs.py also runs with pip's bpy, for drafts: size 256, cell .012 takes 20 s.
- Test: `node dev/plateau-test.js . [screenshot prefix]`.

## v1.89 – directions readable at eye level (user: "Can't tell in Or our arrows apart at eye level", "Make direction of belt ghosts more obvious")
- portSign(x, z, d, colour, T, busy, out): the rail slopes 40 degrees, high end with an open gate at the machine. Input arrows climb into it, output arrows slide down out of it. Flat arrows on a level rail at 1.46 m were edge-on for eyes at 1.7 m.
- beltArrow() in 83-markers.js: a big solid arrow over the conveyor preview, white, red where it can't go. It leans towards the camera up to 57 degrees, so it is never seen edge-on.
- Stills: `node dev/cable-test.js . /tmp/x day pfront,pside,pslant,baway,btoward,bacross`.

## v1.90 – belt drags lay a straight line (user: "When clicking and dragging a belt, they should stay in a straight line")
- 35-lanes.js doPaint for the Conveyor: the way is settled by the drag's first steps and kept until release; the line only grows, and stops with a message at rock, ore, wrecks, cliffs or when plates run out (silently at a machine). Crossing belts still become junctions, routers are passed over. Corner: let go, drag again from the last belt. Walls still follow the crosshair.
- Test: `node dev/belt-line-test.js . [screenshot]`.

## v1.96 – liquid metal (user, Dec 23: "resources dropped by enemies"; picked "Liquid metal, a new material")
- js/87-liquid.js, item key lm. A killed drone leaves a heap once its body has melted (LQ.L, saved as world.liquid). Within 3.2 m it flows into the backpack; Store all puts it in the HQ. It cannot ride belts and has no recipe yet: the production chain decides its uses.
- Claude's numbers: as much as the drone cost in Threat (1, 3, 4), 15 for a fabricator; heaps closer than 1.6 tiles merge, 300 heaps at most, they never vanish. lqSpot moves a heap off buildings, rock and cliffs.
- Meant to be fetched later by the player's own drones [gospel]: LQ.L is the list they need.
- Drawn by the enemies' mirror shader (foeAdd 'lm'). Sources models/liquid_metal. Test: `node dev/liquid-test.js . [screenshot prefix]`.

## v1.95 – Taunt (user, Dec 23: "add 'taunt wave' button to call in next raids")
- taunt() in js/04-enemies.js starts the next raid now; button #bT under Threat, key N. It can be pressed again while a raid is still running. The timer starts over each time. With several raids out at once, the best counts the largest one, not their sum.

## v1.93 – Threat replaces smog as what draws raids (user, Dec 23: starts at 6, always under the minimap, a score to survive, one point one grunt)
- js/04-enemies.js: RAID (numbers), thOf(b), thCalc(), threat(). A raid's budget is exactly Threat: Stalker 1, Wraith 3, Colossus 4. Raid number alone no longer makes raids bigger. The formula is Claude's proposal:
  6 + plateau (half of each finished machine, 6 at most together) + below (each machine 1 + its smoke/4, times 1 + distance past the ramp foot / 200 m). Turret machines, empty frames, belts, walls and blueprints are free; a running air filter counts -1.
- threat() is cached for half a game second; call thCalc() for a fresh value. TH = {v, home, out, raid, best}; best is kept in localStorage fs-best across games and only rises when a raid's last drone is gone (thCheck).
- pollution still exists for looks and sound: haze() (old threat()). The separate smog raids (raidT, raidNest, w_raid) are gone.
- At most RAID.alive (150) drones are out at once; the rest wait in spawnQ, and launches take longer from 40 drones up.
- HUD: #thr under #mm. Test: `node dev/threat-test.js . [screenshot prefix]`.

## v1.91 – breeding fabricators, first version (user picked "Breeding fabricators" on a card, Dec 23)
- js/85-evolve.js. Each fabricator keeps a family (n.ev), drones carry genes (e.g: shell, limb, app; e.fam = family number). Numbers in EV and the gene list are Claude's proposal.
- Score of a drone = damage done to the factory (walls .2, belts .5, ghosts 0) plus how close it came to the HQ. A family breeds when its last drone of a raid is gone, or at the next raid's start.
- Raids are too small to breed from alone, so each family also tries 40 made-up drones against what it remembers: damage taken per weapon and how each appetite paid off (evTough, v.pay). Memory fades, so changing weapons undoes shells.
- Limits: a gene may reach .25 + .12 per generation, one drone in five is plain, raid sizes are untouched.
- hurt(target, damage, source): source is 'gun', 'arc' or 'zap'. New weapons must pass one. moveTo uses e.sp (speed factor). hurtPlayer(damage, enemy).
- Looks: 34-enemies.js has a 12-float instance; iD.x stretches legs (Wraith: limbs outwards), iD.y swells the shell along the normals, FOE_SET.gene = belly height and swelling in metres. Bodies keep their shape while dying.
- A message names the fabricator by compass side and what changed (evTell). In a test on paper, against guns only, shells reach about .16 after 3 raids, .35 after 6 and .75 after 10.
- Test: `node dev/evolve-test.js . [screenshot prefix]`.

## v1.92 – six alien regions beyond the plateau (roadmap phase 3; user on the six concept pictures: "those look great. begin building them all")
- js/01-regions.js: past the plateau map the world is split into regions about 300 m across (RG.C tiles between middles). Near ring: Parasol Reef, Giants' Rest, Glass Surf; next: Brine Stairs, Lodestone Thicket; Ember Columns further out, then everything mixed. Places, borders and sizes are Claude's choices, easy to change (rgCell, RG_RING1, RG_FAR). rgW(x, y) = share of each region at a tile place; everything regional blends by it.
- Table mountains, one or two tiers of 7 m, each with ramps: rgBlock (one large in 2 x 2 chunks, or small ones), rgMake (heights and tiles). Each keeps inside its own chunks, so they never touch and nobody gets shut in. plK and gY answer for them as for the plateau, so all height rules from v1.88 hold. rgLand is cached and warmed one ring ahead (rgWarm), so walking stays smooth.
- Heights reach the shaders in one wrapping picture (RG.tex, unit 4) of the 7 x 7 chunks round you, plateau included. RG.t1/t2 (units 6 and 2) hold the region shares, brine level (rgWet) and glowing cracks (rgHot) for the ground shader (RG_GLSL).
- Light and air: js/85-region-air.js wraps skyState and tints the painted mountains. Plants: one community per region at the end of HAB in 16-grass.js, none in brine pools. Stones and cliff rock take a regional tint.
- Landmarks: js/86-landmarks.js. rgMarks(cx, cy) places them on level ground, clear of ore; feet are rock tiles (no building) and circles nobody walks through (terrH). RG_KIND = kinds, numbers, sizes. Drawn at true heights (LV=0) through the minerals' painted-surface path (matOf), pictures fetched when a region first comes into view. In tx/rg*_m.webp, 1 - alpha is glow.
- Sources models/regions: make_regions.ps1 runs grow_*.py (Blender, a letter a sheet; since v2.20 bake_regions.py is only shared steps) and region_ps.jsx (Photoshop), then finish_regions.py. bake_regions.py also runs with pip's bpy: `python3 bake_regions.py -- work 3 512 draft` takes 15 s.
- No new ores yet: the region materials come with the production chain rework.
- Saves: terrain.gen 3. Older saves get the regions unless something is built beyond the plateau map; then RG.on stays false and their land stays flat.
- Test: `node dev/regions-test.js .` (half a minute).

## v1.94 – the slab under the world (user's screenshot: dark untextured ground near Brine Stairs)
- The 1200 m slab under everything (11-render.js) was drawn with the ground's height added per corner. About 600 m from home a corner lay over the plateau, went up 12 m and tilted the slab through the ground, or over the sky. It now has its own layer 'base', drawn at true height (LV = 0). Anything much larger than a tile must be drawn that way.

## v1.97 – rock LODs retopologised (user: "can you do a smart retopo on rock LODs?")
- Fault: the light versions of cliffs, boulders and lodestone were the close-up models run through Decimate with their texture layout attached. Every seam (cliff0 has 532 pieces) tore, so blocks became stretched shards.
- models/lod/retopo_lods.py (Blender, also runs with pip's bpy, 15 s a set) reads the close-up models from the game's own data files, welds them, melts gaps narrower than a set width (voxel remesh), reduces them as one skin, lays them out afresh and carries the finished pictures over by looking up the spot in front of each texel. Lodestone needles are rebuilt one by one as plain spikes. finish_lods.py writes tx/cliff_l_*, tx/min_stone_l_*, tx/rg5_l_*.
- Run: `blender -b --factory-startup --python models/lod/retopo_lods.py -- <game> <work> <cliff|stone|rg5> write`, then `python models/lod/finish_lods.py <game> <work> cliff stone rg5`. ALWAYS run it again after rebaking models/cliffs, models/minerals or models/regions: those still write the old kind of light version.
- Cliffs: `_l` 900 triangles, new `_f` 280 (CL_LOD, CL_LODR in 84-cliffs.js: from 45 and 95 m, table mountains 28 and 60 m; was 70 and 36 m). Boulders `_l` 230. Light versions use their own sheet: matOf in 41-minerals.js, RG_LOW in 86-landmarks.js.
- bmesh remove_doubles and dissolve_degenerate hang on some of these meshes in pip's bpy 5.3.1; the weld is done in numpy.

## v1.98 – region fixes after the user's first look (Dec 23)
- Dark ground, second cause: the slab under everything lay 5 cm below the ground, and rounding in triangles that large let it through at some spots. It now lies 3 m down (11-render.js).
- Ghost frames and previews are see-through and write no depth, so they must come after everything solid: txDraw(1) draws the solid parts, txDraw(2) the ghosts, called after drawGrass. Before, landmarks, cliffs, plants and enemies painted over them.
- Ember Columns ground (user: "they should interact more with the ground layer, perhaps in bump height? also make hexagons very irregular"): rgH gives irregular slabs (warped Voronoi) with the distance and direction to the nearest edge. Cracks are 20 cm deep: the view ray is followed to the floor or the far wall. Width and heat vary along the way.
- Salt mounds can be climbed: rgTop reads a height map from the model itself, terrH uses it. Their tiles still count as stone, so nothing is built on them.
- Watertight: `python models/regions/check_tight.py .` shoots rays at all 17 models. Salt mounds ended above the ground on some sides, columns missed side walls, the lip of the glass waves crossed itself; sets 3, 4 and 6 were baked again.
- Glass waves now use a light version from models/lod too (set rg3; run it again after baking set 3).

## v1.99 – fullscreen map with fog of war on M (user, Dec 23: "reassign M to a fullscreen map. add fog of war to that")
- js/87-map.js, #map in style.css. M or a tap on the minimap opens it, M / Esc / Close shuts it. Drag, wheel or pinch. The game keeps running. Flip moved from M to H.
- Fog: MP.seen, 12 x 12 cells of 4 tiles for each chunk. A player uncovers 48 tiles (96 m, the minimap's height), a finished building 14 tiles; both numbers are Claude's choice. Uncovered places out of sight are darker and show no drones; fabricators show once their place is uncovered. The minimap has no fog.
- Saved with the world as SV_W.seen. Older saves start with the land round their buildings.
- Land is drawn from the seed (mpTile), so dropped chunks show too. New land features need a line there if they should be on the map.
- chColour (06-ground2d.js) now blends region colours smoothly, also on the minimap.
- Pictures: models/map. Test: `node dev/map-test.js . [screenshot prefix]`.

## v1.99.1 – magma seeps into the ground's cracks (user, Dec 23: "shouldn't magma seep into the coal-ground cracks? thats what i meant")
- The ground layers tell how far the nearest crack of their own is: `gCk` in js/07-gl.js (xy = metres to it in the ore crust and between the stones, zw = how much of each layer is here), set in lay()/gnd().
- js/01-regions.js: `gMag` = how far magma has come from a vein (1 at its edge, 0 after 0.25 to about 1.5 m, uneven). `rgSeep()` fills a crack by that level: narrower, redder, then dark. Bare slabs get fine cracks of their own (Voronoi), so there is always something to seep into.
- A new ground texture with cracks near Ember Columns should also set a crack distance and go through rgSeep().

## v2.00 – mineral ground, and everything sits in the soil (user, Dec 23: "make ground textures for each mineral deposit looking at real reference to create procedural ground textures. blend all mineral deposits and nature props into the ground seamlessly")
- js/06-mineral-ground.js. Ground of iron, copper and coal: tx/gr_<ore>_c.webp (colour, height in alpha) and _n.webp (direction, shine), repeating every 3 m; the ground shader mixes two shifted samples so no repeat shows. Stones that stand out reach furthest, so the edge is loose gravel.
- What the reference photos showed: iron = red clay with dark ironstone and pale chips; copper = grey-brown rubble with malachite crusts and a little azurite; coal = black slack and shale chips with rusty yellow stains.
- A new ore needs its two pictures, a kind in models/ground/bake_ground.py, a place in MG_K and one in MG_DUST. The map of where ores lie has one colour channel per ore, so a fourth needs a second map.
- Soft feet: GC keeps a picture of the ground from above round the player (near 48 m, far 192 m), drawn by the ground shader itself, a few squares a picture. To blend something: set GB = metres of its foot to blend before put(), 0 again after; its own shader needs gcSet(U) after anything that uses texture units 5, 8 or 9.
- Soil heaps (models/ground/heaps.py) stand at the foot of deposits and boulders, drawn by the ground shader just before the ground; none where something is built or on rock. mgRubble and mgStones scatter loose pieces. Looks only: nothing blocks or can be mined.
- Never let gcTick run while pictures are loading: redrawing it for each one made loading five times slower in the software renderer. Now it loads as before, and a picture costs about 10% more there.
- Sources models/ground: make_ground.ps1 (Blender, then Photoshop), then finish_ground.py. Ground lab sliders (js/45-ground-dbg.js): min, minM, rub, heap, feet.

## v2.01 – game menu and options (user, Dec 23: "add standard options menus")
- Esc or the cog: Resume, Options, Save, Save and quit to title; it pauses. The start and end cards have Options too. Debug moved from the cog to ` and Options > Game.
- js/00-options.js (settings 'fs-opt', key layer, loaded second) and js/88-options.js (menu, #om in style.css).
- Own keys: a capture listener turns the player's key into the standard key and sends that on, so game code keeps testing for the standard letters. RULE: a new hotkey needs a line in KEYS, and its letter in texts must be written with KL('x') (text) or KH('x') (HTML that updates itself).
- Browsers swallow the Esc that frees a grabbed mouse: losing the lock without document.exitPointerLock having been called counts as Esc. Esc closes an open panel first.
- Field of view: use fovT(), never tan(35 degrees). Canvas size: gc.width includes OPT.res, the 2D overlay does not.
- Test: `node dev/options-test.js . [screenshot prefix]`. mixer-test and sound-test time out without a GPU (also before this version): drawing starves the sound loading.

## v2.02 – steel, region materials and their parts (user's ticks on the Production chain page and card, Dec 23: "Region materials and steel first")
- Items (js/18-parts.js): RAWS sap, shell, quartz, salt, lode, ember; MADE steel, resin, lam (shell plate), cell, proc, servo (heavy motor), core. MATS = both. All old recipes are unchanged. Amounts are Claude's proposal.
- Furnace setting b.fu: 'plate' (ore to plates, default), 'steel' (2 iron plates + 1 coal), 'resin' (2 sap): FURN in js/19-frames.js, saved in blueprints. Five new assembler recipes at the end of REC (saves store the index, so only append).
- Generator core burns resin before coal: 8 s instead of 4, half the pollution.
- Deposits: any ore type named like a RAWS key works with the ordinary drill (30/min). They are NOT in the world yet; the node meshes `m_<key>0..2` and grounds come with the regions. On belts these six use the models of js/88-materials.js unless meshes `m_<key>k*` exist (item3 in 09-models.js).
- The parts have no use yet (better walls, batteries, turrets, drills, late generator need new modules). The HQ bench can't make them.
- Port filters list more than the basic items only when the machine holds, uses or makes them (portItems).
- Looks: js/88-materials(-data).js, tx/mats_*, tx/ic_*.webp, second screen sheet tx/scr2_* (SCR_CELL from SCR_ONE on). Sources: models/region_items. Test: `node dev/materials-test.js . [screenshot prefix]`.

## v2.03 – the regions' own deposits (materials ticked by the user, Dec 23; ground after the v2.00 rule)
- Parasol Reef sap, Giants' Rest shell, Glass Surf quartz, Brine Stairs salt, Lodestone Thicket lodestone, Ember Columns ember crystal (RG_ORE in js/01-regions.js). The first deposit of a chunk that lies more than 70% in a region becomes that region's mineral [Claude's choice]; every other deposit, rock and landmark stays where it was.
- GEN_V = 4. RG.dep = false is the old mix; RG.keep = chunks that keep it. Saves from gen 3 get the new deposits everywhere except in chunks where something was already built (svApply), so no running drill changes what it digs.
- js/89-deposits.js: surfaces, pictures fetched when a deposit first comes near (dpReady), light versions beyond 45 m. Loose pieces are m_<key>r0-1, never k: item3 would put k pieces on belts, and these items have belt models of their own. Use orePc(type, j) for a loose piece of any ore.
- Ground: the ore map has one colour channel per ore, all three in use. Region ores are painted white there and the shader takes the layer that belongs to the region at that spot, so MG_K continues in the order of the regions. Their two pictures are fetched when first needed (mgWant); until then it is plain dust.
- The map (M) lists a region mineral in its legend once you have seen a deposit of it.
- Sources: models/deposits (make_deposits.ps1, needs models/regions beside it) and models/ground (-Kinds sap,shell,quartz,salt,lode,ember). References were stock photo previews, viewed only: amber on bark, crushed shell beds, quartz pebbles on sand, salt crust and pink halite, magnetite octahedra and black sand ripples, volcanic cinder.
- Test: node dev/regions-test.js . (20 s) also covers the deposits and the older saves.

## v2.04 – landmarks block their true shape (user, Dec 23: "Make sure they all have accurate build collision")
- rgSolid(m) in js/86-landmarks.js cuts the model itself into level slices (0.5 m cells) at its real size, turn and tilt. A tile with less than 2.5 m of room counts as stone (rgFoot, RG_WALK); above that a machine fits as far as its height BH allows (rgRoom, rgLow in canPlace). Walking uses the same cells (wl), so the salt mounds' own height map (rgTop) is gone. New landmark models need no hand-written shape; K.f circles are now only for spacing.
- rgFits: all a landmark blocks lies in its own chunk, on level land, 3 tiles clear of ore. The map draws the blocked tiles.
- Landmarks under RG_WALL (2.4 m) block nothing and disappear while something is built on them, like plants.
- GEN_V 5: RG.spare = what was already built out there when an older save is loaded; no landmark may reach into it.
- dev/regions-test.js compares the blocked tiles with the models' triangles for every kind.

## v2.05 – Parasol Reef grown from seeds (user, Dec 23: use all four shapes, smaller variations, full and alive, buildable glades, natural bottlenecks, hidden seams; whole variants made in Blender)
- models/regions/growlib.py (shared) + grow_reef.py (recipes): a model is a list of patches P(u, v). The fine one is baked onto the coarse one; near, far (_l) and furthest (_f) are drawn from the same patches with the same layout, so nothing is decimated and one picture serves all. Sheets: p parasols, c corals, v vase sponges, t shelf towers, k clutter (third letter of the model's name). New variant = a new seed at the end of grow_reef.py and its letter in RG_KIND. Corals are melted into one skin (weld) before baking: those pieces must be closed.
- Baking misses show as black spots: raise that model's `cage`.
- Run: make_regions.ps1 -Sets p,c,v,t,k (Blender ~1 min a sheet, Photoshop ~40 s), then finish_regions.py; it keeps the models of sheets that aren't in the work folder.
- Placement (js/86-landmarks.js): rgOpen(x, z) = metres to the edge of the open ground: a glade every RG_GL.C metres, ways to its neighbours, narrowest halfway. Kinds with `open`/`in` stand only so far from that edge. Any region can use it by giving its kinds `open`.
- rgSeam: growth, rocks and rubble along the line where a landmark meets the soil, read from its solid; RG_SEAM lists the models per region.
- GEN_V 6; older saves: RG.spare again keeps what is built free of new landmarks.
- dev/regions-test.js checks that glades are free and the thickets beside them dense.

## v2.06 – Giants' Rest grown anew (user, Dec 23: shells good but too neat and posed; no backbone, it would have collapsed; megamassive ribs, hints of skulls mostly buried)
- models/regions/grow_giants.py, sheets s shells (A-C coiled, D-F spired, G-I valves), b bones (ribs A-C whole, D-F snapped, S-U skulls), j shards. `make_regions.ps1 -Sets s,b,j` (from another script call it with -Command: -File hands the list over as one word), then finish_regions.py. The old rg2 models and pictures are gone.
- Nothing is posed by hand: rgPose(model, how, n) in js/86-landmarks.js turns a model over and buries it (a kind's `pose`: t how far it may turn, at round what, in the share of its height under the ground, up a fixed raise, n how many ways). Few ways per model, because rgGrid works out each one's solid once; RG_TODO does that one a frame. A shell's middle is its origin; ribs and skulls stand at z = 0. Any region can use it.
- `row` (rgRow): one rib brings more in two broken rows, middle ones largest, some gone. Sizes up to 46 m.
- RG_SEAM `bank`: rgBank heaps soil against them, before the ground is drawn.
- GEN_V 7; older saves as in v2.05.
- check_tight.py says BAD for rgsD_f (9%): the furthest model of the tall spire, 12 whorls with 7 corners each; only seen beyond 160 m.
- dev/regions-test.js: solids of tumbled landmarks are checked too; glades and thickets of both regions. dev/world-test.js "walking loads land smoothly" is borderline in the cloud (120-200 ms worst, also before this version).
- Timed on Gladiator (RTX 2080 Super, 2534 x 1347): the giants add 2.9-3.6 ms a frame, 9.3-10 ms in all.

## v2.07 – view modes (user, Dec 24: "Add 'View Modes'", confirmed as factory overlays such as power, belt flow and ore; then: look at a frame in Power view and be told why it is not working)
- V or the buttons beside the minimap: Normal, Power, Belts, Ore. js/90-views.js. Touch and small screens get one button that steps through them.
- The world goes grey in the last step of 17-bloom.js: every pixel with alpha 1. What a view is about writes alpha 0: in txPut set VMT (a colour of VM_C, 1 = own colours), in put VMP = true (adds 2 to the glow number). Blended things over it go grey again. New shaders must write alpha 1.
- A new view: a line in VM_L, its colouring in the bld3/put wrappers, its labels in the overlay wrapper, its legend in vmLegend, and a check in dev/views-test.js.
- vmWhy(b) = [colour, headline, advice] for the machine under the crosshair (Power view). A new reason a machine can stand still belongs there or in vmIdle.
- Belts keep _vl, _vr, _vw (last handover, rate, standing still since); names with _ are not saved. Rates fade over 12 s, so they swing by a few a minute.
- No new art: the arrows, rings and range markers are the Blender ones of v1.73 and v1.87.
- Test: `node dev/views-test.js . [screenshot prefix]` (2-4 min in the cloud; don't run more than two tests at once there, pages time out loading).

## v2.09 – power range tile by tile (user, Dec 24: like the network view of Desynced; "Any time you're building in our game we should be able to see if frame is in power range, tile-by-tile")
- js/91-power-tiles.js. With a frame, blueprint or module in hand: each tile within 42 m is tested with pwGap at its four slots. Yellow = a hookup anywhere on it links, striped = on part of it, red (only round the spot you aim at) = none. The footprint of what you place is green, amber or red. The Power view shows the yellow ones too.
- Holding a relay, or a blueprint with one, uses the relay's longer reach. The text under the crosshair stays the final word for a blueprint, because it knows where its hookup is.
- Tiles are skipped where a frame can't stand. Rebuilt when you change tile or the powered nodes change.
- Test: `node dev/power-tiles-test.js . [screenshot prefix]`.

## v2.10 – one recipe per item, every machine its own job (user's ticks "one" and "job" on the Production chain page)
- Circuit = 1 iron plate + 3 wire everywhere (was 2 copper plates in the assembler); 1 iron plate = 2 rods everywhere, the bench too.
- Rods, gears and armour come from the press, wire from the drawer, both twice as fast as before: 60 rods, 30 gears, 20 armour, 60 wire a minute. The assembler only joins two or more different things. Its old single-input recipes stay in REC with `old` (saves store the index): setOpt refuses them, a machine already set to one carries on and its panel says so.
- A new recipe: give it to one machine only, and add the same one to WB if the bench may make it. dev/materials-test.js compares them all.
- Bug fixed: the Parts press and Power pole presets were not in BIG, so their parts were taken when placed and again while welding.
- Next (user, Dec 24): pipes, and also gas tanks and charged batteries on belts as an option; a temperature for every machine; water, steam, oxygen, nitrogen; liquid metal for piercing rounds, self-healing armour and the ember core.

## v2.11 – Glass Surf grown anew (user, Dec 24: an ancient ocean of an exotic liquid, frozen into glass in an instant by a solar flare; rolling and crashing waves, splash spikes, whirlpool holes, tides all running about the same way, dirt and sand filled in between; "real pits"; "can glass be SSS or equivalent")
- models/regions/grow_surf.py, sheets w waves (A-D rolling, E-H breaking), h splashes (a thin sheet thrown up, its edge tearing into threads with drops), o whirlpools, g shards, drops, drifts. The old rg3 models, pictures and light sheets are gone.
- rgTide = which way the sea ran (from the seed, bends a little); a kind's `tide` = how far it may stray from it, `front` = metres between the fronts its waves are drawn to (rgFront).
- Hollows: tile kind 4 (walk, don't build). rgPit(cx,cy) picks one for a chunk without a table mountain and presses it into the heights (rgSink), below the plain at -PL.H. rgMesh draws land below the plain too and the big flat square leaves a hole there (uPit, js/07-gl.js). Valleys and ponds (later) can use the same: put heights below -PL.H into rgLand's h and 4 (or 0 for a floor to build on) into k. The slab under everything lies 15 m down now, so keep hollows shallower than that.
- Light through glass (uSS, matOf's `ss`): the glow channel holds how thin the glass is, baked in Blender by rays into the body (AmbientOcclusion inside). Thin glass passes sun from behind, some all round, and shows a tinted sky behind it; mirroring grows at a slant. No extra passes. Not real see-through: what stands behind isn't drawn.
- growlib: q['half'] for sheets that go up outside and down inside. Offset such a sheet along its own normal, never along the radius: leaning walls cross themselves otherwise (black shards).
- GEN_V 8; older saves as in v2.05, and no pit in a chunk where something is built.
- When a view jumps far (tests, pictures), the from-above ground pictures lag for some 60 frames and feet look brown until then.
- Timed on Gladiator (RTX 2080 Super, 2534 x 1347): the glass adds 0.3-1.9 ms a frame (9.6-12.4 ms in all); the light through it costs nothing that can be measured.

## v2.12 Enemies without classes
- [gospel, Dec 24]: no enemy classes, enemies made dynamically; several designs in every raid so survival can be compared; every trait costs Threat, fabricators spend on what worked and save on what did not; results persist but fade continuously ("don't do steps, keep it flowing"); bodies are procedural liquid grown between raids. "I really want an alife evolution".
- [slop], all in js/85-evolve.js: the 16 genes, prices (evParts), effects (evStats), EV: half 900 s, about 6 kinds, 25% for the experiment, dearest design 40% of a share, up to 1 point saved.
- A design is an entry of EN/EH under its own name (d1...), with cost, fly, like ('crawl' | 'brute' | 'fly': whose sound, shadow, puddle, map mark it borrows), hr (hit ball), tall (highest slot it reaches), gun/arc (damage let through). New code: use EN[e.t].fly and enS(e.t), never e.t==='fly'. The three old kinds stay for older saves and as stand-ins until a body is ready.
- Results: n.ev.obs = {t,g,a,W,A}: Threat spent and achievement, both fading each step. evGuess compares by likeness, pulled to the family average; plus what armour would have done against remembered weapons.
- Bodies: js/88-grow.js (page, worker and node). foeGrown/foeFree in 34-enemies.js; walk 24 frames, dying 32 frames made from the same skeleton. Bodies no longer used are freed by evTidy.
- Saved: world.designs (evDesigns/evRestore). Tests: node dev/evolve-test.js . , threat-test, plateau-test.

## v2.13 – pipes, water cooling and machine temperature (user's ticks on the Production chain page: pipes, "every machine has a temperature", water; order picked Dec 24; amounts [slop])
- js/93-pipes.js. A pipe is a BELTY lane piece (t 'pipe'), so everything that walks BELTY must decide about it. Joined pipes and machines are one network N with one amount N.vol (FLN.list, b._fl), rebuilt by flBuild once a second and whenever something is placed, removed or a frame changes (FLN.dirty). Each member's share is b.vol: that is what gets saved. flGive / flTake / flHas for machines.
- b.hop {way: lanes} = an arch over up to 3 belts, on both ends. flLay lays a dragged line, flDuck lifts a pipe when a belt is dragged across it.
- A pipe at 0 health becomes b.brk = 1 (torn, leaks FL.leak a second), never a wreck. Enemies walk over it (enB in 02-flow.js). The Zapper welds it through frameNeedsWork / modWeld.
- Modules: pport (rule port, bottom layer), cond (30 water a minute, 20 MW), pump (240, only on rgPool tiles), jacket. A frame with any of them is a member of a network even without a port, so a condenser can feed a jacket in its own frame.
- One kind of fluid for now. For a second one give N a kind and let flSide refuse to join different ones.
- js/94-heat.js. m.T of furnace and gencore: 0 cold, 1 the limit. Cooling m._c: f fan (.5), w jacket with water (.35, 1.5 times the speed), n none (1.2). Full speed up to .6, half at 1, above that 2 health a second until knocked out. m.m0 = the speed from frameCalc, m.mult = m0 with heat. Replaces "half speed without a fan". Older saves: uncooled machines start cold and a message warns.
- New hooks in 32-textured.js: TXPORT (mouth flush with the frame), txLook, txTurn, txHeat. A module set made with setInit can stand in for TXM entries, see the end of the looks part in 93.
- Art: models/pipes (Blender + Photoshop), tx/fluid_*, js/92-pipes-data.js. Test: `node dev/fluid-test.js . [screenshot prefix]` (1 min).
- Next: gas tanks and charged batteries on belts, steam, oxygen and nitrogen, liquid metal.

## v2.14 – bottles of water and charged cells on belts (user: canisters on belts beside pipes, "don't forget liquid bottles", batteries as an option beside wires; amounts and recipes [slop])
- js/95-bottles.js. Items bot, botw, cell, celc; machines fill, drain, charg, sock (BOT_K: what goes in, what comes out, BOT: amounts). Nothing is used up: every full one turns into an empty one that has to travel back. New item: bottle (1 iron + 1 copper plate, assembler or bench). The power cell from v2.02 is the battery, so it has a use now.
- m.held = the one a machine holds, m.p its progress, m.e MJ left in a socket's cell. btWork is the shared take, work, give back. modGrind returns what is held.
- fill and drain are members of the pipe network of their frame (FLM_K), with or without a port. drain works without power.
- Sockets add to b.fsup in a wrap of powerStep: only what generators leave open, before batteries. An idle network with a charged cell gets .001 MW, because a network with sup 0 and nothing stored counts as dead and its machines would never start.
- MATS (18-parts.js) got three more entries: they take the last places of the second screen sheet (tx/scr2_c.jpg is full now, the next item needs a third sheet).
- An uncharged cell is drawn dark (glow .1 in itPut and fabItem).
- Art: models/bottles (Blender + Photoshop), tx/bott_*, js/95-bottles-data.js. Test: `node dev/bottles-test.js . [screenshot prefix]`.
- Gas tanks come with the first gas (oxygen, nitrogen): same machines, a second kind in BOT_K and a kind on the network N. After that: burner and heat lines (only steel and hotter recipes need heat [gospel]), steam, air, liquid metal.

## v2.15 – screen layout for phones and big screens (user, Dec 24: force landscape on mobile, no overlaps, readable on PC and phone)
- lay() in index.html sets SCR: W x H in layout units, ui (big PC screens are enlarged, 1.29 at 3440 x 1290), rot (touch screen held upright: the body is turned 90 degrees, because an iPhone page can't lock its orientation). VW, VH stay screen pixels = SCR.W, SCR.H x SCR.ui.
- Rules for new UI: pointer positions through evP(e), never clientX / clientY; offsetTop / offsetHeight, never getBoundingClientRect; in CSS no @media sizes, vw, vh or env(), but html.ph / .low / .mid / .nar, var(--W), var(--H), var(--st/sr/sb/sl). Text drawn on the picture: fpx(size).
- js/96-layout.js uiPlace() stacks the panels (5 times a second and on resize). A new panel gets its place there. Body classes: ip / io machine or blueprint panel open, lp left side taken, rp sound panel open, pk backpack open, tt tutorial on.
- Phone (html.ph, at most 500 high): the machine panel takes the toolbar's place, the parts list starts folded, one-line help is cut at 3 lines and hidden in the tutorial; sound and save are in the menu.
- Tests: node dev/ui-audit.js . [picture prefix] [size] (every screen at 6 sizes: overlaps, off screen, small text and buttons), node dev/turn-test.js (touches while turned). Run both after any UI change. Not tested on a real iPhone.

## v2.16 – Brine Stairs grown anew (user, Dec 24: 4A pools, 4B chimneys, 4D arch refined; 4F heaved crust and 4G salt blades in place of 4C)
- models/regions/grow_brine.py, sheets m hills of pools (A-C large, D E low), y chimneys A-C and arches D-F (F has fallen in), f heaved crust A-C and salt blades D-F, q crumbs, chips and drifts. The old rg4 models, pictures and recipe are gone.
- The hills are climbed by jumping (1.28 m): no step may come out higher at the largest size in RG_KIND (dh and steps in stairs()). regions-test climbs a large one from four sides.
- A kind's `gate`: an arch may span a way as long as both feet stay this far out of it (metres in rgOpen), on ground of one height. That is what makes the gates over the narrow ways.
- Salt (matOf's ss below 0, uSS < 0 in 07-gl.js): warm light through thin edges, and a shoulder on bright light, so that pale salt in full sun keeps its bands instead of burning out. No extra passes.
- "room to build" in regions-test now allows 22% under landmarks (was 18): hills are solid but climbable, and the glade checks look at the room itself.
- Densities, sizes and which arches stand over ways are [slop]. GEN_V 9; older saves as in v2.05.
- Timed on Gladiator (RTX 2080 Super, 2534 x 1347): the region adds 0.7-4.8 ms a frame (7-11 ms in all). Soil heaps, not triangles, were what cost most (up to 3.7 ms), so RG_SEAM's `bank` is now the size in metres from which a landmark gets them.

## v2.18 – Lodestone Thicket grown anew (user, Dec 24: the urchin, "more ferro fluid type stuff", "reverse gravity drips", "strange sound vibration pattern type walls"; natural antigravity is accepted here and nowhere else)
- models/regions/grow_lode.py, sheets u urchins A-D and masses hanging over their mirror image E F, d drips that fall upwards, n sound walls (two standing waves across each other), r rings of teeth A-C and labyrinths D-F (walkable inside when large), e needles, beads, ringed sand; e F is the rising drop. The old rg5 models, pictures, light sheets, recipe and models/lod entry are gone.
- rgRise: drops leave the ground among the drips and climb out of sight, or into the hanging mass. Drawn only, nothing is simulated or blocked.
- RG_THIN: models of needles and strands are drawn two cells wider into the collision grid, or bodies slip between the places rgSolid looks at. An open pipe end above the ground spoils that grid (it fills whole rows), so close both ends of a strand; dev/regions-test.js finds it ("what is blocked is what is drawn").
- "room to build" allows 24% under landmarks over the whole map (labyrinths and rings count with their walls); the glades themselves stay under 1% blocked.
- GEN_V 10. Densities and sizes are [slop].
- Timed on Gladiator (RTX 2080 Super, 2534 x 1347): the region adds 0.6-2.2 ms a frame (11 ms in all).

## v2.19 – burner, steam turbine, oxygen and nitrogen, gas tanks, liquid metal uses (user's picks on the Production chain page; only steel and hotter recipes need heat [gospel]; all amounts [slop], in GAS)
- js/96-gases.js, data js/96-gases-data.js, models/gases. Modules burn, turb, sep, harm; items tank, tanko, tankn, botl, amp. Test: node dev/gases-test.js
- 93-pipes.js: a line carries one of FLUID (water, heat, oxy, nit, lm). FLU says what a module makes (mk), uses (us) or takes of anything (any). A machine has one tank per kind: b.fv saved, b._fk[kind] = its network; pipes save vol and fk. flNet, flGive, flTake, flHas take the kind, water if left out. Lines with different contents touch without joining. Port setting m.fk, options pk0, pk1.
- An empty line takes the kind of the maker at its port; the i-th port nobody has set gets the i-th thing made (separator: oxygen, then nitrogen). Two of its pipes side by side would join and carry only the first.
- Recipes that need a fluid: fl (a piece) and bo (doubles the speed while there is some) in FURN and REC; flUse limits the step. A frame holds 20 things, so a recipe's k and in must stay well under that.
- Bottles hold liquids, tanks gases (CAN in 95-bottles.js). Heat travels only in pipes. m.fk of a filler or emptier = what the held one is for.
- HQ: a pipe that ends head-on at the hull draws liquid metal, two a second (flHq).
- amp goes before am; its hits are called 'pierce' in hurt, so 85-evolve.js neither weakens them nor lets enemies learn from them. Healing armour is a shield like armour: use isArm(m), not m.k==='armor'.
- Screen pictures: third sheet tx/scr3 (cells 29 to 44, 5 used). Saves with steel furnaces and no burner get a message when loaded.

## v2.20 – Ember Columns grown anew (user, Dec 24: "only option B is OK maybe two lava pools and volcanic vents and stuff and other configurations of those hexagonal towers")
- models/regions/grow_ember.py: a column caves A B, cliffs with a gap C D, winding stairs E F; i toppled stands A B, stands still up C-E; l lava pools; x vents; z clutter. Three small models were all that was left of the old way: rg6 is gone, bake_regions.py now only holds the baking steps bake_deposits.py uses.
- cells() bends a honeycomb and gives each column the ground nearest to it, so no two are alike and none leaves a gap; stand() takes a height for each place (and a hollow under it), column() gives hidden sides hardly any picture. Slim columns and fine marks read as basalt; broad ones with strong bands look like sandstone.
- Lava pools stand above the reach of the ground blend (GB is smaller for them in rgLmDraw), otherwise the ground is painted over the lava.
- GEN_V 11: saves from before keep clear what is built out there. Lava does nothing to whoever walks in it.
- Timed on Gladiator (2560x1440): adds 2.8 to 3.7 ms a frame, 13 to 19 ms in all, before bank went from 6 to 9 m (heaps were 0.7 to 1.2 ms of it).
- world-test's walk now includes plTick: it works out the land ahead (rgWarm), as in every real frame. Without it the test timed a whole row of chunks at once.

## v2.21 – after the novice playthrough (user, Dec 24: junction ghosts go in by themselves when belts cross, router ghosts too; raids should encourage building turrets and add tension; 12-minute day, new games start in the morning; aiming at a deposit shows its name; the long last message becomes short steps)
- Junctions and routers are ghosts (LGH in 35-lanes.js): no parts needed to place them, .8 s of welding [slop]. Over a belt b.und keeps that belt's way: its items keep running under the ghost, a crossing belt waits. In tests, set b.ghost=0 after place('junc' or 'split').
- The assembler arm: when plates filled the storage and there was no room for the product, it stopped for good. It now makes one batch as long as none of its product is stored.
- HQ roof guns: TUR.hq.R 7 tiles (14 m, was 28) [slop]. With 28 m raids 1 to 3 never touched anything with or without a turret; with 14 m they scratch the HQ (up to 150 of 3000) unless a turret stands.
- Raid warnings at 3 minutes and 1 minute, and they say when no loaded turret stands (raidGuard in 05-sim.js).
- Tutorial: 29 steps. New: tuf, tufit, tuweld, tuload after the second miner; tufeed (router), coal (power), goal (tier 2) at the end. Coal no longer counts as ore in step 1.
- Day: GRS.daylen 720, DAWN 7.5 h. Saves keep the hour (SV_W.hour); a stored 480 is replaced once.
- dpAim() in 90-views.js: the deposit under the crosshair, shown in the same box as the Power view's text.
- Test: node dev/lane-ghost-test.js . [picture prefix]

## v2.22 – tracks, dust and voices from the body (user, Dec 24: "appropriate footprints", "particle dust to their steps as appropriate per biome", "dynamic sounds by tuning based on traits", "find assets that are no longer called")
- 72-enemy-fx.js: evBody fills EF_SET[design] (pr print size, load 0..1 weight on a foot, sink, step, puddle). One atlas tx/fx_prints.webp: light foot, heavy pointed foot, trail for the legless (models/enemy_fx: prints2.py in Blender, make_prints2.ps1 in Photoshop, pack_prints.py). EF_GR = what each ground does: dust colour and amount, clods, how clear a print stays, an extra (spores, glints, splash, filings, embers) and the step sound. efGround(x,z) looks for ore first, then the region. A new region or ore needs a line there.
- 53-sound-fight.js: fgVoice(design) = speed, loudness and filters worked out once from the genes; fgSay plays attack, hurt, death and notice with it; fgStep is a footfall. Movement loops are one per design (en_<design>, three at most, two on phones; ed_ = dragging), swelling at the gait's own rate. No new sound files: SFX entries with f borrow another sound's recordings. snd and sndLoop take eq and am. Which trait does what is [slop].
- The three modelled bodies (Stalker, Wraith, Colossus) are out of 33-enemies-data.js and 71-enemy-death-data.js (1.9 MB); sources stay in models/enemies. A design whose body isn't grown yet is drawn as a drop. Old saves: evModern turns the three into designs.
- Looked for other files nothing uses: none left in tx, snd or the data files (shot.png is not loaded by the game).
- dev/enemyfx-test.js grows the three starting families itself.

## v2.23 – open-ended evolution (user, Dec 24: "open threads for all and begin work as slop"; everything here is [slop])
- A genome is a flat number array: 19 genes (GROW.GENES; the last three are behaviour), then any number of free parts of 8 numbers (GROW.PKEY). evO(g) gives {gene: value, x: [parts]}. Genomes with 16 genes from older saves are filled up by evFix.
- Free parts (88-grow.js, live() and the loop over X in limbs()): kind = segments, head, leg or limb with a blade; `on` = the trunk (0) or the n-th part, so parts grow on parts. sym: one on the midline, a pair, or one side only. At most 14 parts and 120 extra bones, for speed. Below size .15 a part is hidden: free, no effect, still inherited, and it can come back.
- Children (evLimbs in 85-evolve.js): parts come from one parent; EV.add / dup / del are the chances that one is new, copied or lost; `on` links are repaired when one is lost.
- Prices and effects: evSum, evParts, evStats. Segments give health and slow a little, heads and limbs bite, limbs reach further, legs give speed, less from the fourth pair on.
- Behaviour, all paid for and nothing below .3: pack (evPacks: e.sp, those ahead slow down, those behind hurry, until 20 tiles from the HQ; never a stop), wary (e.shy, decided at birth: a second buildFlow with 3 extra per tile in turret range; flyers and walkers far out steer round), hunt (foeSee(e): how near you must be, 3 or 5 tiles plus up to 12). New code: use foeSee(e), never 3 or 5.
- Every foot, extra legs too, is in b.feet. GROW.plan(o): xl = extra leg pairs, X = the live parts, walk = has legs that carry it.
- Tests: node dev/evolve-parts-test.js . (movement, children, prices, breeding, saves), dev/evolve-test.js. Pictures: node dev/evolve-look.js . out.jpg [seed] [parts or 'made'].

## v2.24 – ground cover of the six regions, big props checked for holes (user, Dec 24: "Add all"; "Check big props for water tightness")
- 24 new plants, four a region: meshes dev/flora/region_geo.py, packed by `python3 dev/flora/pack_game.py -- js/55-flora-data.js regions` (keeps the 18 others; a list of kinds works too). Looks are the FLORA lines in js/16-grass.js, who grows where is HAB 5 to 10. No pictures: patterns from js/56-flora-patterns.js.
- floraH: in a region its own kinds grow everywhere, also round stone and ore; the plateau's kinds no longer mix in.
- `tide` on a kind turns it the way the frozen sea ran (rgTide), give or take that much: Glass Surf's blades, drops and wavelets.
- `fade` is the height over which a foot melts into the soil. Low kinds need a small one (.01 to .02 m), or they vanish as a whole.
- Holes: models/regions/check_tight.py now looks at every model, the light and the far ones too (434). Models for the far distance (_f, never seen from nearer than about 55 m) may have up to 10% of rays end inside, the others 6% as before; the highest far one is a shell's open mouth (rgsD_f, 9.3%).
- Real faults found: the vase sponges' inner wall cut through the flared rim (grow_reef.py, now under .4%), and three breaking waves whose foot hung over a whirlpool or slope by up to 5.8 m (rgRests in js/86-landmarks.js turns such places down).
- `python3 models/regions/finish_regions.py <dir> . mesh` swaps in new meshes and leaves the pictures alone.
- Error fixed (since v2.18, the frame broke off half drawn): the rising drops of Lodestone Thicket (rgRise) were drawn before their picture (rge) was asked for, 45 to 75 m from a pool. Whatever is drawn with another letter's model must ask rgPics for that letter first.
- Timed on Gladiator (RTX 2080 Super, 2534 x 1347): the plants of a region cost .2 to .4 ms a frame (11 to 20 ms in all at one spot in each region).
- Two tests sit near their limits on random maps, with and without this version: regions-test's rgtA (small model, few tiles) and world-test's worst frame while walking (110 to 180 ms in the cloud).

## v2.25 – farming (user: "farming" as a future resource [gospel]; how it works, all amounts and all looks are [slop])
- js/97-farm.js, data js/97-farm-data.js, models/farm. Module bed (Grow bed, top layer); items sdp, sdm, sdg (seeds). Test: node dev/farm-test.js
- Plants give what the ground gives (sap, copper ore, quartz): no new product, no recipe changed. CROP and FARM hold the amounts. One seed plants a bed for good; every 4th harvest leaves another seed, a machine keeps 3.
- Bed: m.cr = its seed, m.p = growth, m.n = harvests (saved). 10 water a minute through FLU.bed. Day is skyState(time).day above FARM.day; otherwise 4 MW of lamps, only through a power hookup. Dry or dark: it stands still, nothing dies.
- Seeds count as used by the frame (frameUses), so output ports leave them alone unless set to a seed. A seed in store plants itself in an empty bed before the ports run, or an empty frame would send it straight out again. frameTakes lets in one seed per empty bed.
- Wild plants: zhPlant now also returns x and z; fmHit counts hits, fmPick sets the plant's size to 0 in its chunk. Not saved, so plants are back after loading. Lantern pod seeds come from polyp (Parasol Reef), glass needle seeds from tide (Glass Surf); bulb and needle on the plateau only say where to look (dry). Sap and quartz still have to be found first. With ground plants switched off in the options there is nothing to pick.
- Two crop meshes each: young (scaled up to 80%), then ripe. Six a bed, drawn up to 60 m. Their glow is kept near 0.2, or bloom turns the pods white.
- Option pictures A, B, C of the bed and the seeds: farm.py with all=1. finish_farm.py puts the screen pictures into the shared sheet tx/scr3_c.jpg (places 5 to 7, counted from 0).

## v2.26 – player drones (user [gospel]: collecting what enemies drop is a top job of player drones; look, numbers and rules are [slop])
- js/97-drones.js, data js/97-drones-data.js, models/drone. Module bay (Logistics, tier 2, slab in the top layer, open sky, 6 MW). Test: node dev/drones-test.js . [picture prefix]
- One drone per bay, in m.dr, saved with the module. States dock, go, load, give, back. Numbers in DR: reach 80 m, 8 aboard, 10 m/s, flies 150 s on a 30 s charge.
- It takes heaps from LQ.L (q._by = the module that claimed it) and pours into inv.lm at the HQ. Stays 16 m from living enemies; enemies ignore it. Heaps under a landmark's roof are left to the player.
- drTop(x,z) = true height of whatever stands there, landmarks included. The drone climbs first, then crosses.
- Drone meshes stand at true heights: keys that begin with 'drone' get _lf 0 in 32-textured.js, like cables.
- A bay that is lost drops its drone's load as a heap. The hum is m_fan played faster; it has no recording of its own.
- New jobs for drones: add a state beside go/load in drOne, and a reason in W_ for the Power view.
- dev/icons.mjs draws the bay with its drone on it.

## v2.27 – flamethrower (user asked for a "fueled flamethrower" [gospel]; turret, resin, numbers and look are [slop], three looks wait on the model picker)
- 97-flame.js: module flame, top layer like the gun (motor 2, steel 4, copper 4, 2 MW). Burns resin from the machine's storage: m.fuel = seconds left of the piece in use (saved), only while it fires. Numbers in TUR.flame: 12 m, cone, 70 a second to everything in it, then 14 a second for 4 s (e.burn). Walls block it (sees).
- Damage kinds 'fire' and 'burn': 85-evolve.js knows neither, so armour and spikes don't help and enemies don't learn from it. fltHurt keeps the white hit flash off, it would stay lit.
- isTur(m) in 00-core.js: gun, arc or flame. Use it wherever turrets are counted.
- Resin rides belts in by itself (frameUses, frameIns); by hand with the Zapper up to 20 pieces, as ammo.
- Stream and burning enemies use the fire strips of 58-wrecks.js; c of a fire sprite now tints it, c[3] = how far along the strip it starts.
- Art: models/flame (A is in the game; flame.py holds B and C). Sound: g_flame (loop), g_flame_on, scripts/sounds.py.
- Test: node dev/flame-test.js . [picture prefix] [day|night]. In test pages `look` is the game's own function, don't name a helper that.

## v2.28 – less to load before the start, smoother walking (user, Dec 24: "find assets that are no longer called and make sure player doesn't have to load them", performance pass; amounts [slop])
- Loading: the loading screen waits only for what stands there at the start (TXL.first in 32-textured.js): 44 MB instead of 124 MB. The rest comes while you play, two sets at a time, and at once when something wants to draw it (txOK asks txWant).
  A new set of pictures: setInit or txSet, nothing else to do; module names that differ from their set go in TXL.of. A big data file: leave it out of index.html and call txLateJs(file, init) (wrecks do). Never read such data outside init. txPic(url, cap, unit) makes one texture; late ones are decoded off the main thread.
  A saved game's own machines count as first. The address with ?all waits for everything, as before v2.28: every test uses it, except dev/load-test.js, which tests the late loading and lists files nobody asks for.
- Region shapes (86-region-data.js) are unpacked on first draw (minLazy, 41-minerals.js). The file itself (7.6 MB as gzip) is still needed at the start: rgGrid reads it to know what landmarks block.
- Land ahead: rgMakeG, rgLandG, rgMarksG, rgWarm and floraClG are generators; rgTick and groundTick give them 2 to 3 ms a frame. rgRun(g) does one in one go. Anything slow added to the land should yield every millisecond or so. The land comes out exactly as before, so GEN_V stays.
- RG.land was thrown away whole at 700 entries, a few hundred metres apart, and all of it worked out again (up to 0.2 s). Now rgTick forgets only what is far behind.
- The outermost ring of chunks loads one a frame (chQ, 01-chunks.js); ground pictures are drawn a third of a chunk a frame.
- Raids: 100 enemies cost 0.3 ms of thinking a frame; above 40 the lighter models start nearer (FOE.crowd, 34-enemies.js).

## v2.29 – lakes, ponds, valleys and streams (user, Dec 24: "we'll want pits (and valleys, ponds later to-do)", "bodies of water/liquids", "begin work as slop": every shape, size, name and rule here is Claude's choice)
- js/01-water.js = the land, js/97-water.js = moving, building, looks, map. All from the seed, only beyond the plateau map.
- A block of 2 x 2 chunks is a valley ('v', wtBlock, slow noise so that they join), a lake ('l', WT.lake) or table mountains; a chunk with nothing in it may hold a pond (WT.pond). wtDigG(cx,cy), a generator as v2.28 asks, gives rgLand's h and k, plus e (metres inside the shore), lv (true height of the surface), wet, dig.
- Valleys: 6 m deep (WT.deep), flat floor of kind 0 (ore, landmarks and machines as on the plain), sides mostly kind 2, so belts and pipes go down. Links between blocks are drawn from the shared edge, so both sides agree. A stream runs down the middle. Total depth must stay under 14 m (the slab under everything).
- New tile kind 5 = shallows: flat, .25 m of liquid, built on like 0. Deep liquid is 4. All shallows of lava are 4.
- rgLiq(x,z) = metres of liquid at a place in metres; rgLiqKind(x,y) = number in WLQ at a tile (by region: 1 Reef water, 2 Bone milk, 3 Old sea, 4 Brine, 5 Ferrofluid, 6 Lava). 1 to 4 pump as plain water (wtPump). rgPool is now true for any liquid (plants, map).
- Swimming: terrH counts the surface less WT.float as ground where it is deeper; wtSlow slows you in it. The eye never goes under.
- RG.tex has two channels now: height and e (gSho in the ground shader: silt, wet edge, scorched round lava).
- Surface: one sheet per chunk, blended over the ground after the plants; it knows its depth from RG.tex and its liquid from the region pictures, so borders between liquids need no mesh. Tiles tx/liq_waves, liq_ferro, liq_lava: models/water (Blender ocean and meshes, Photoshop, finish_water.py).
- GEN_V 12: older saves keep every block they had built in (RG.spare). svSetTerrain now clears the land cache: loading another save of the same seed kept the old land.
- rgRise waits for its picture sheet (it could stop a frame with an error near Lodestone Thicket).
- Lava does nothing to whoever wades in it, as with the lava pools. Not timed on Gladiator yet.
- regions-test "made quickly" (landmarks, 95% under 20 ms) is borderline in the cloud, also before this version.
- Test: node dev/water-test.js . (1 min)

## v2.30 – small fixes from the second novice playthrough
- Tutorial: the turret step wants 20 ammo [slop] (10 ran out in raid 1). tutWrong(t) adds a hint to the frame steps when an empty frame of another shape stands around, or a 1×1×1 stands on ore.
- 22-convert.js: gunEmpty(b); a toast when a turret fires its last round (at most one per 8 s) and when you zap an empty one without ammo at hand. raidGuard() also counts empty turrets when others are loaded.
- 35-lanes.js: a belt drag of one lane across the arrow counts on release if held over 300 ms (DRAG_HELD). If a held drag lays nothing, the belt it started on gets its old way back. A quick click still turns a belt.
- 30-workbench.js: wbHave(c) says whether parts are still in the HQ, on the workbench or in the pack, instead of "You already have them".
- HQ panel buttons grow with two-line names (style.css .seg).
- Open, not changed: the HQ smelts 15 ore/min, the longest wait in the tutorial.
- Test: node dev/novice-test.js . and three new cases in dev/belt-line-test.js.

## v2.31 – elevated belts (user [gospel]: elevated belts replace the vertical belts of raised ports; heights, slopes, controls, look and every rule here are [slop])
- A belt has `lv` (metres above the ground where items get on) and `sl` (+1 climbs, -1 drops 1 m over its lane). evIn/evOut/evLow/evHigh, evLst, laneIn/laneOut(x,y,height), laneNb(b,way), laneOn/laneOff: 03-buildings.js, 06-ground2d.js. The rest: js/97-elevated.js.
- LG and grid hold only what touches the ground (evLow 0). A belt wholly above it is in EVL (lane number -> list). Code that wants "the belt at this port" must ask laneIn/laneOut with portH(b,m), never LG alone. blds has them all.
- Nobody builds ramps: evConnect() (each buildOrder) takes the line at a raised port (evPath: up to a merge, router, junction or machine) and bends its straight belts nearest the port (evFit). Corners stay level. Not enough straight belt or something in the way: EVB.far, told at the end of a drag.
- By hand: E, or Conveyor again, sets a height (EVB.z); evLay lays the next lane at it. Highest level 6 m (EVMAX). Routers and junctions stay on the ground, a ramp is never swapped for one.
- evErr = what fits where. canPlace refuses buildings that would reach a belt overhead. Supports are drawn only (evMasts) and block nothing being built; you bump into them.
- Older saves (no world.ev): evAdopt turns lifts into ramps; where there is no room the lift stays (m.lift, js/77-lift.js) and changes as soon as there is. New ports never get one.
- Look: models/elevated, support A with girder and hinge B (user's picks, v2.35); round parts need 14 sides or more to shade smooth. Since v2.33 baked at 2048 and finished in Photoshop on the PC (layered file there: foundry-siege-models/elevated/ps/elev.psd).
- Test: node dev/elevated-test.js . (30 s). tutorial-test.js takes a map seed as second argument.

## v2.32 – HQ guns back to 28 m (user, Dec 24: "Early raid should be early warnings. No need to lower range")
- TUR.hq.R is 14 tiles again, undoing the 14 m of v2.21. Early raids are warnings [gospel], they don't need to hurt the HQ. Start card and turret step say so.

## v2.34 – flamethrower smoothed (user, Dec 24: picked look A; "a lot of those need face smoothing")
- models/flame/scripts/flame.py: smooth(me) = smooth faces, edges over 40 degrees sharp. A round part with 8 sides or fewer turns 45 degrees at each side and stays faceted, so hoses, rods, knobs and rings now have 10 to 24. 3244 -> 4620 triangles.

## v2.36 – picked farm looks, smooth faces (user, Dec 24: picks, and "a lot of those need face smoothing")
- Picks: grow bed A, sdg A, sdm C, sdp = A's pod with C's leaf. The old ones are sdp_A and sdm_A in models/farm/scripts/farm.py.
- smooth_ in farm.py: edges between faces of round things (lathe, rod, sweep, ball, shell) are soft up to 75 degrees, blocks stay crisp from 40, glass needles always. It runs before triangulating; farm_look.py uses it too, so previews shade like the game.
- shell(grid, depth): one closed skin instead of rows of hulls, for leaves and husks. Rows of hulls never shade smoothly and show seams.

## v2.37 – picked looks for pipes, bottles, gases and region items (user, Dec 24: picks, and "a lot of those need face smoothing")
- Built from the picks: pport B with the wheel on the front, cond B, pump B, sep C with A's turbine, burn A with a round mouth, charg B, sock C, tank C with frames tight to the spheres; sap B, quartz B and ember A without crystals growing through each other, lode B, steel C, resin C, lam B. The rest stays A. salt, harm and turb had no pick: their old looks, smoothed, stay until the second round (picker, keys salt2, harm2, turb2) is answered.
- zt.py: part() shades smooth with edges over 40 degrees sharp; fine() gives round things of more than 6 sides more of them. mats.py: pile() lays pieces by an exact test so none cuts another; melt() needs its wide smoothing, or dents show in the gloss.
- Moving parts: the pump's beam rocks (js/93-pipes.js), the separator's wheel turns about the frame's depth (js/96-gases.js). Centres are in slots: after changing a model, change both.
- tx/scr3_c.jpg is shared with the farm (places 6-8): paste only places 1-5 from models/gases.

## v2.38 – tri-copter and bay B (user's picks, Dec 24: bay B; drone "tri-copter with folding hybrid landing gear/pickup claw (no suction cup)", then version A, the orange peel; "a lot of those need face smoothing")
- models/drone look D: body, three ducts and rotors, three legs (curved shells). DR_P in 97-drones.js places them; drPut's `claw` 0 = standing on the shells' points, 1 = shut into a bowl round the load (piece liq, scaled evenly).
- Claw: open over a heap and to land, shut otherwise, half open to pour. The drone now hovers right above its heap (no probe in front).
- Bay piece 1 is the plug in the middle: it rises .25 m into the parked drone's belly.
- Smooth surfaces: turned shapes have 24 sides or more, edges under 32 degrees are shaded smooth.

## v2.39 – second round of looks: steam turbine, healing armour, salt (user's picks, Dec 24)
- turb: option A "with turbine visible inside cylinder": the drum is a cage of staves, open between them (module pictures have no transparency, so no panes); m_turb1 = ball, nozzles, shaft and both bladed wheels, axis y .5, z .57 in slots (js/96-gases.js).
- harm: option B. salt: the user linked grown table salt crystals; terrace() in mats.py builds clear blocks that touch, never cut, each other. They only look clear: the vertex layer `tint` makes faces dim in the middle and bright at the edges.

## v2.40 – frames and their power (user, Dec 24: a playtester didn't see that frames side by side share no power; "2&3 - experienced players can move or delete the hookup if needed before welding"; "color-code ghosts")
- The rule stays: every frame needs its own hookup. js/98-hookups.js.
- place() by the player (not quiet) of a frame, preset or blueprint beside a frame that has power, or will have once its ghosts are welded, adds a power hookup ghost where it links (ahPlan). If no slot reaches, the neighbour gets one too (m.for = 'x,y' of the new frame) and loses it when that frame or its hookup goes. Nothing is added when what it has already links, or when none of its modules use power.
- m.auto: until paid it moves when you click elsewhere with Module > Power hookup (in an unwelded frame too), steps aside for other modules, and Disassemble takes it off. Code that asks "is this frame empty" must allow for it: b.mods.every(m=>m.auto).
- Ghost colours: txFam(k) = tint number of the family, colours in the shader of 32-textured.js. In hand it is still green = fits, red = doesn't. Built ghost frames are steel. New families need a line in GHF and a colour in the shader.
- No power: ahScan lists built frames without power and why; an open plug (models/plug, Blender + Photoshop) hangs on two corner posts, at the seam to a powered neighbour, its lamp blinks (ahBlink; relays and hookups without power blink too), and a line says what to do. An empty frame only counts beside a powered one.
- models/plug/scripts: plug.py uses cable.py's materials and bake; make_plug.ps1 runs all (needs cable.py, cable_pack.py, cable_ps.jsx beside it). Layered file on the PC: foundry-siege-models/plug/ps/plug.psd.
- Which slot, the plug's look, words and colours' exact shades are [slop].
- Test: node dev/hookup-test.js . [screenshot prefix] (40 s).

## v2.41 – the Conveyor lift as a part (user [gospel], Dec 24: "keep conveyor lifts as unlockable tech"; tier 2, its cost and how it is fitted are [slop])
- Ramps stay the default. MOD.lift (js/97-liftpart.js, Logistics, tier 2, 1 motor 2 gears 2 iron plates, no power) is fitted by aiming at an input or output port above the ground.
- While waiting for the Zapper it is a ghost module {k:'lift'} in the port's own slot; fOcc skips it, so the slot still belongs to the port. Welded, it stops being a module and its port gets m.lift = 2. m.lift = 1 is a lift of an old save, which evLifts still turns into a ramp when there is room.
- portH is 0 for a port with a lift, so belts meet it on the ground. On welding, evFit(line, ports, 1) lets the old ramp down; where something is below, the line keeps its height and a message says so.
- Disassemble takes the lift first, then the port. Blueprints list the lift as a part of its own. Wrecks and frames taken apart give its parts back.
- Test: node dev/liftpart-test.js . [picture prefix]. dev/icons.mjs draws its icon.

## v2.42 – stuck joystick on iPhone (user, Dec 24, Firefox on iOS)
- iOS can lose the pointerup of a finger. touchSync (js/14-input.js) compares `touches` with the native TouchEvent list on every touch event and drops fingers that are gone; FIRE and the map too. Test: node dev/turn-test.js (it swallows pointerup on purpose). The cause on the real phone is inferred, not reproduced.

## v2.43 – faster on phones (user, Dec 24: "15-20fps on iPhone 13 pro", 100 on the PC; how it is solved is [slop])
- Before: 1.7 million triangles a frame, in every direction and down to rocks of a dot or two. Now camSees (js/10-camera.js) is asked by put(), txPut() and the plants (floraSee): nothing outside the picture or under about 2 dots wide is drawn. Same picture on the PC. A model needs its reach for it: MESH[..].R (names in mesh(), js/08-geom.js) or TXR.R (txReach); without one it is always drawn. Never move a vertex further than R*1.3+.5 m in a shader.
- Rocks of 7 dots or less use name+'_f' (rockFar, js/41-minerals.js), banks of soil further off name+'_l' (mgLight).
- The sky is drawn after everything solid, before plants and see-through things. New see-through passes must come after drawSky (js/11-render.js).
- Phones and tablets only (pointer: coarse): js/06-lean-ground.js draws the ground from the pictures of it (GC, now three rings and one for what glows) instead of working it out for every dot; new squares are drawn after the frame, 3 near ones at most. Anything new in the ground shader shows up there by itself if it changes colour, relief, shine or glow (o1 to o3 in js/07-gl.js), but nothing in it can move with time. ?lean=1 shows it on a PC, ?lean=0 the full one on a phone.
- Also there: lighter models from half the distance (LODK), two layers of noise on rocks, 2x edge smoothing as the standard, and autoStep: under 27 a second for 3 seconds makes the 3D picture coarser, twice at most.
- Not measured on a real phone. Software rendering of the same two views: 1210 -> 450 ms and 1514 -> 800 ms.

## v2.44 – uses for heavy motor, processor, power cell, ember core (user, Dec 25: work on the to-do list) [slop]
- js/98-upgrades.js, UPG: a part fitted into a standing module by a button in the machine's panel. Heavy motor: drill, press, drawer at 2x speed and 2x power. Processor: assembler arm 2x, gun mount reach 30 -> 40 m (gunR(b), use it instead of TUR.gun.R). Power cell: battery 400 -> 1200 MJ. Multiplies with the speed motor.
- m.up on the module: saved, handed back when taken out or disassembled, lost with the module, not in blueprints. No model change: nothing to pick.
- Ember core: fuel of the generator core, burnt before resin and coal: 120 MW for 10 minutes, no smoke (m.co, CORE_T). It heats the generator as coal does.
- Test: node dev/upgrades-test.js .

## v2.45 – the HQ smelts faster early on: TAKEN OUT again, see "HQ smelting back to 15" [gospel]
- It was 30 ore a minute until tier 2.
- tutorial-test.js on map 1234567: 947 game seconds instead of 1709, waits for belt plates 100 s instead of 310 s.
- Maps 42 and 7654321 fail in tutorial-test.js with and without this change: "no ramp: far" and "no route" in the copper belt.

## v2.46 – the first ending: the enemy core (roadmap phase 7; user [gospel]: destroy the enemy core, repair the dropship and leave, or expand without end, all three open; everything about how it plays is [slop])
- js/99-endings.js. The core stands about 1.2 km from the HQ (coreAt(), tiles; the direction comes from the seed) in a block of 2 x 2 chunks kept flat and free. No GEN_V change: rgBlock, wtBlock, rgPit, wtPond, chNodes, chRock and rgMarksDo are wrapped. Saves from before put it where nothing is built (terrain.ck = which place).
- Three wells feed it. While one stands the core is shut and can't be hurt. Within CORE.wake tiles it sends guards (.35 of Threat, at least 10, own family, e.gd) and lashes at the nearest machines and at you. Left alone for 30 s it mends.
- The core and wells carry nest:1 and core:1/2 but are NOT in `nests`. Whatever aims or draws targets runs inside coreIn(f), which adds them for that moment. New weapons that loop over `nests` outside upd() need it too.
- When it falls, all fabricators and enemies die, the next raid is 20 minutes off, endShow('core') shows the card, and the game goes on in the same world (END.dead).
- The Uplink no longer ends the game: win() marks the core on the compass, minimap and map (endMarks()). Walking within 220 m of it does too.
- Saved: world.ending = END {known, dead, hp, w: wells, won}. Model: models/core/core.py (Blender or pip's bpy) writes js/99-core-data.js: bodies, nerve lines and bone frames for shut, opening, open, dying. The first look is [slop], options for the picker are to come.
- Test: node dev/endings-test.js . [picture prefix] (1.5 min).

## v2.52 – power cell in a relay, heavy motor on a belt (user, Dec 25: work on the to-do list) [slop]
- Relay with a power cell (`m.up`): reach 24 m instead of 12. `relR(m)` in 21-gaps.js; a link holds when it is within the larger reach of the two ends. `pwNodes` gives the reach (or 0 for a hookup) as its third value, `pwSources` as `r`; `pwGap`'s `relay` is that reach, `true` counts as 12.
- Belt with a heavy motor (`b.drv = 1`, saved; handed back by the button and on disassembly, lost if destroyed): drives the belts up to 20 m ahead and behind, round bends, up ramps, not through routers, junctions or machines. `b._fast = 2` on every driven belt, worked out twice a second by `drvScan`, never saved. 240 items a minute: a fast belt passes on the rest of its step. Lifts run as fast as the belt they meet. No model yet: the plates visibly run faster.
- Test: dev/upgrades-test.js. The tutorial test fails on maps 18318844 and 273173543 with and without this change.

## v2.47 – the collector drone has its own hum (was the fan sound)
- m_drone (make/r_liquid.py): three ducted rotors over a sped-down quadcopter recording; 97-drones.js plays it at vol 1, rate from speed and climb. Mixer: Machines, "Collector drone".
- NOTE for sound work: 50-sound-list.js is now also edited by hand by other threads (aliases with f:, w_raid removed). Do not regenerate it whole with levels.py; add or change single lines.

## v2.48 – toolbar pictures (the user's standing rule: every picture from Blender + Photoshop; the choice of view, arrows and size is [slop])
- One sheet, tx/tools.webp, cell order TBI in js/98-tool-icons.js; made by models/tool_icons (README there). The code drawings (drawB, the callbacks of mkTool) are gone. Rotate has a picture for each of the 4 directions, Flip is mirrored while it is on.
- Build still shows the chosen module from tx/icons.webp. Hidden preset buttons have no picture.
- 38 px on a PC, 28 px on phones (style.css .tb canvas). A new toolbar tool needs a cell in tools.py, tools.jsx and TBI.

## v2.49: numbers and milestones, playing without end (js/99-stats.js) [slop how it works]
- Esc > Statistics. ST_TR = the four tracks (Threat survived, enemies destroyed, land explored, distance) with their steps; past the last listed step a track doubles, so it never ends. A milestone is only said and dated, it gives nothing.
- Counted in END.st, saved inside world.ending. Saves from before take the steps they already have without a message. endRows() (also on the card of an ending) lists the numbers.
- Test: node dev/stats-test.js . [picture prefix] (1 min).

## v2.50 – sounds of liquids
- js/99-water-sound.js: 4 times a second it samples land already made within 42 m (never builds land) and runs one loop per kind: w_lap (lakes and ponds), w_stream (valleys), w_lava, w_ferro (by region kind 6 and 5), heard from where most of it is (wkLoops, 2 at most).
- p_splash on going in; p_wade, one unbroken loop that follows WTW.k (no strokes: the body stays a mystery); acFloor gives null under the surface so ground loops stop.
- Recipes: make/r_liquid.py. Test: dev/water-sound-test.js.

## v2.51 – belts that stall at a raised port (found by the tutorial test on maps 42 and 7654321)
- A belt climbs 1 m per metre of straight belt, corners don't count, and junctions and routers end the stretch. Too short, it stalled after one 3 s toast. evFarAt(b), evFarTxt(r) in 97-elevated.js: the machine's panel and the tutorial's ore step keep saying it.
- tutorial-test.js routes straight runs into raised inputs and keeps the way into both smelters open. Maps 42, 7654321 and 1234567 pass.

## v2.55 – ruins and artifacts (roadmap phase 5: that they exist is [gospel], everything else here [slop])
- js/99-ruins.js, placed by ruPlace from rgMarksDo before the landmarks: one ship or outpost in every 2 x 2 chunks, a pod in 10% of the others; room for the hatch is kept free. GEN_V 13; older saves get them except where something was built.
- Hold the Zapper on the lamp: 6 s (pod 3 s), once. Ship: shcoil, shnav or shnoz, the one found least (for the endings; ruMarks() lists the sites). Outpost: one of six artifacts, afterwards goods. Pod: goods. Ship and outpost: +1 Threat each.
- An artifact near the HQ is studied in 60 s and sets a factor in BOON (00-core.js): drill 1.25, gun 1.15 (all turrets' reach), weld 2, pow 1.25, map 2, run 1.2. New code for these must multiply by BOON.
- Seen within 75 m: green marks on map, minimap and compass (lower left glyph of tx/compass.jpg).
- Drawing: ruDraw queues with txPut and rgLmDraw flushes at once. Left to the next flush they would be drawn with LV=0, hanging in the sky.
- Art: models/ruins (make_ruins.ps1: Blender bake, Photoshop finish), tx/ruwreck_*, rupost_*, relic_*. The ground plane must not be selected while baking.
- Test: node dev/ruins-test.js . [screenshot prefix] (1 min).

## v2.53 – shore plants (user, Dec 25: "Work on todo list"; the design is [slop])
- Six kinds, one a liquid: reed (reef water), lash (bone milk), spray (old sea), shelf (brine), bristle (ferrofluid), wick (lava). Meshes dev/flora/shore_geo.py, packed by `python3 dev/flora/pack_game.py -- js/55-flora-data.js shore` (bpy 5.3.1). Looks are the last six FLORA lines in js/16-grass.js.
- `shore: n` = the number in WLQ. They belong to no HAB: floraGrow() places them last, from L.e (metres inside the shore), 3 m up the bank to 1.1 m in, in stands by slow noise. +x of the model is turned towards the liquid.
- floraGrow's check for things in the way is now taken(x,z,R).
- Not timed on Gladiator. Test: node dev/water-test.js .

## v2.54 – uses for ferrofluid and lava (user, Dec 25: "Work on todo list"; rules and amounts are [slop])
- No new module: the pump (now just "Pump") draws what is there, 240 a minute. wtPump(x,y) in js/01-water.js gives 'water', 'ferro', 'heat' or null for a tile; flPumpK(b,m) keeps the answer in m._pk.
- Lava: the pump stands on the bank, at most 2 tiles from lava, and gives heat into the same lines a burner fills (as much as two burners, no coal, no smoke, 10 MW).
- Ferrofluid (FLUID.ferro) goes only into water jackets: machines run at 2 times instead of 1.5 (HEAT.wet), 10 a minute. A jacket's port takes water or ferrofluid, whatever its line carries (flJack, flPortK, flTakes); fillers and emptiers don't take it.
- Wading in lava still does nothing.
- Tests: dev/water-test.js (what a pump draws), dev/fluid-test.js (jacket).

## v2.56: leaving with the dropship (js/99-ship.js) [slop how it works]
- Parts shnoz, shcoil, shnav come only from ruins (99-ruins.js); without those items in IT the panel stays hidden. Fitted at the HQ panel (hqAction shfit), saved in END.fit.
- Engines (END.eng = seconds left, 0 ready, null off): warm up SHP.warm s; every SHP.gap s the six nearest fabricators send SHP.lo..hi of the Threat (shpWave, not counted as raids; the raid timer waits). Leave from the bay: shpFly().
- The flight is only a picture: step, movePlayer, fire and damage stand still while SHP.fly; render() moves P to the camera for that one frame and back. Everything hqDraw puts goes through txPut and is moved by SHP.off. New HQ parts drawn by other means need the same.
- "Keep playing" goes on as if you had stayed; parts stay fitted. Test: node dev/ship-test.js . [picture prefix] (1.5 min).

## v2.57 – ammo through a junction counts, sound tests brought up to date
- Tutorial: deliveries into the HQ counted only from a belt. With a junction or router as the last piece, the ammo step never ended (map 273173543). Now every kind of lane piece counts.
- tutorial-test.js looks for the router spot past junctions too (map 18318844).
- dev/nodraw.js switches off the draw calls in tests that don't look at the picture: loading no longer runs out of time. sound, mixer, water-sound, sound-cost and sound-world tests use it. Run them one at a time: together they run out of memory, and held-trigger checks flicker.
- Those tests knew an older game: a saved game asks before a new one starts, aim must add gY() out in the regions, the menu button pauses, raised inputs need IVH, the ending is endShow().

## v2.58 – HQ smelting back to 15 a minute
- User [gospel] (Dec 25): "HQ cannot smelt faster." 15 ore a minute at every tier; don't speed it up again.

## v2.59: how hard the endings are [slop, all numbers]
- dev/endings-play.js plays both with a scripted player (Zapper hits half the time, turrets always loaded, families learnt over four raids). It prints numbers, no pass or fail. Run at most three at a time (memory).
- Enemy core: each pack of guards is stronger than the last (CORE.rage, up to CORE.rageMax times) until everyone has been gone for 12 s. Results: 0 turrets fail at Threat 30 and 60 (before: a sure win in 20 minutes), 3 turrets failed, 6 win in about 2 minutes of fire and lose 3, 10 to 12 win and lose 3.
- Launch: SHP.lo..hi of the Threat a wave is now .6 to 2 (was .2 to .55), at least 12 and at most 150 points. Before, HQ guns and Zapper alone held it unhurt. Now, at Threat 30: 0 turrets lose the HQ after 4.5 minutes, 3 hold and fire 380 rounds (a usual raid: 40). Threat 100: 3 turrets hold with a scratch, 1300 rounds. Threat 6 stays easy.
- Not covered: turrets running dry, factories standing outside the turrets' reach, enemies that have specialised over hours.

## v2.60 – looks B and C of the ruins (user picked "All" of the three looks each, Dec 25 [gospel])
- wrC hauler, wrD flying wing, poB domed house with tank, poC drill station, podB ball with petals, podC dart. RU_ALT in js/99-ruins.js lists the kinds; a site draws one evenly. A long ship that finds no room gives way to a smaller one (wrB, poB).
- models/ruins/more.py holds the shapes, sets wreck2 and post2, tx/ruship2_*, rupost2_*. looks.py only makes picker pictures.
- GEN_V 14: sites get new kinds in older saves; what was searched stays searched, and nothing appears where somebody built.

## v2.61 – weld sound through stutters
- The beam loops (js/49-sound-zapper.js) stop .45 s after the last zap instead of .24: zaps come every .17 s, so one slow frame played "weld stops" and "weld starts". Letting go of the trigger still stops it at once.

## v2.62: fabricator territory (js/99-territory.js, last of roadmap phase 4) [slop from the roadmap; gospel only that spawns can be killed and that spreading brings pushback]
- Wild fabricators out in the regions, at most one in every 3 x 3 chunks, placed by the seed (trFind, pure), 92 tiles or more from the starting map's edge and 115 from the core. No GEN_V change: they pick spots that are free anyway.
- Each holds a round piece of land: 36 m radius, growing to 80 m in two hours (trR), not for 5 minutes after a hit. You or a machine on it brings guards every 60 s: 12% of the Threat, 3 to 40 points, at most 10 alive.
- Destroying one: land free for good, parts and liquid metal by the size of its land. When the core falls they all go.
- They send no raids and don't count for Threat. The three at the ramps are as before and hold no land, so the plateau is no more dangerous.
- They are in TR.p, not in `nests`: aiming code runs inside trIn(). Guards: gd:2 (core guards 1, raiders none); mending at home and autosave ignore both kinds.
- Off: Options > Game > Fabricator territory, or OPTDEF.terr = 0 in js/00-options.js. To remove it, drop the script tag (and NS by one).
- Test: node dev/territory-test.js . [screenshot prefix] (2 min).

## v2.63: three looks for the enemy core [gospel: the user wants all three; slop: how they are shared out]
- One look per world, picked by the map's seed: coreLook() gives 'a' (horns), 'b' (ring) or 'c' (splash). Set CORE.look to force one while testing. The wells have the look of the same letter.
- Shapes, bones and movements of b and c: models/core/core_bc.py (python3 core_bc.py b|c <out .js> [folder for .blend]), a: core.py. Kinds in the game: core_s, core_o and well + the letter.
- Each look is its own file (js/99-core-data.js, -b-, -c-) and is fetched within 320 tiles of the core, so a world never loads the other two. With /?all all three load. dev/load-test.js knows they may stay unused.

## v2.64 – the ground on PCs, and what recent additions cost (user, Dec 25: "Work on todo list")
- `python dev/gpu_serve.py . "do=liquid,shore,foes,core,pass,walk,check"` on a PC with a graphics card times the game in a headless Edge (dev/gpu-time.js; SIZE=3440,1530 for the user's screen). `pass` = ms by shader program from the card's own clock.
- Timed on Gladiator (RTX 2080 Super, 2534 x 1347), ms a frame: liquids .1 to .5, shore plants under .1, 40 grown enemies .8 close by and .35 at 20 to 62 m, the enemy core .4 close by. A new body takes 1 to 2 ms once, when it arrives from the worker. Nothing to speed up there.
- The ground shader was 60 to 70% of a frame. It is now drawn after all that stands on it, and its depth first (GPRE, 07-gl.js; not on phones), so it only runs where ground shows. The vertex shader's gl_Position is `invariant` for that: keep it so. Whatever is solid and covers ground should be drawn before ground() in render().
- Gladiator at 3414 x 1437, before -> after: the ground 8.1 -> 6.0 ms on average over 8 places (9.5 -> 3.0 where hills stand behind hills, about the same on open plain); a frame while walking along a shore 13.7 -> 11.3 and 16.8 -> 12.1 ms (script and card one after the other, so more than in play).
- What is left in the ground is mostly the relief close by (layers worked out three times within 35 m, about a third of its cost).
- world-test's "running never stutters" fails in the cloud on one frame of 1500 (about 70 ms), also in v2.59.
- vor, h2 and vn work out shared parts once: same numbers, less work.
- Gladiator's screen runs at 100 Hz, so 100 fps is the most it can show.

## v2.65 – belt motor is its own piece (user, Dec 25) [gospel, tentative: review it at the end of the roadmap]
- User: "an item you build like a junction or router, but it must highlight the affected belts during placement. Once active, those belts must have an indicator light on them so player can find gaps." Replaces the "Fit a part" button on belts (v2.52). Numbers stay [slop]: 20 m each way, twice as fast, one heavy motor, ground belts only.
- js/98-beltmotor.js. Tool `bmot` (key 9): only a ghost has that type, it lies over a belt like a router ghost (laneSwap, b.und) and the belt runs on under it; welded it is a belt again with b.drv = 1, so older saves and all belt code stay as they were. drvErr says why a belt can't take one.
- Highlight: `drvLit`, the belts of drvLine tinted green with VMT while aiming and while a ghost waits. Lights: a pair on every belt with b._fast, one on the outer rail of a bend. Picks [gospel]: motor B; light "like B but thinner. Have them blink in sequence": bmBlink runs a flash down the line with the flow (b._li = place in the line), faint in between. The motor itself has none, so a gap is any belt without a light.
- Disassemble on a motor or its ghost gives the heavy motor back and leaves the belt.
- Models: models/beltmotor (README), tx/bmot_*. Toolbar picture: models/tool_icons/scripts/bmot_icon.py. Test: dev/beltmotor-test.js . [screenshot prefix].

## v2.72 – Structures: floors, walls, ramps, roofs, a factory in storeys [gospel]
- User (Dec 25): "structure building like satisfactory, etc"; chose "Multi-storey factory" (frames and belts stand on floors as well as the ground); picked floor B, all three walls, ramp B, roof C. Everything else is [slop]: sizes, costs (iron plates only), instant placing, full refund, key 0.
- Code: js/99-structures.js (its head explains the model), test dev/structures-test.js, pictures dev/structures-shots.js, models/structures.
- Storey = 5 m (STH): 4 m free + 1 m floor and girder. Pieces cover 2 x 2 tiles, live in STR.L, not in blds. Lookups: STR.F floors, STR.R ramps, STR.C roofs by stK(l,x,y); STR.E walls by edge; STR.U machines on upper floors.
- RULES for new code: a machine upstairs has b.sto (storey) and b.up = 5 * sto and is in STR.U, NEVER in grid: find it with stMach(x,y,height). b.hole marks legs over ore, so test that, not b.up, for legs. Belts upstairs are elevated belts with lv = 5 * storey (evLst, laneIn/laneOut). Place something on a storey from code: STR.pl = l; place(...); STR.pl = null.
- Where a tool goes: the floor or machine under the crosshair (aim.fl, aim.st = piece aimed at). Pieces: your storey; aim at a wall or ramp for the next one up; E one up.
- Not on upper floors: drills, pipes, belt motors. Pieces only on level ground. Machines destroyed upstairs leave no wreck. Posts are looks only. Shapes from STNEAR (38 m) on are simple boxes.

## v2.69 – glass in the steam turbine (user, Dec 25: "The steam turbine remakes didn't get windows as requested") [gospel]
- See-through glass on machines: txGlass(key, A, brightness) in 32-textured.js queues a pane with the ghosts, which are drawn after all that is solid. In the shader hit -20.5 means glass: it mirrors sky and sun, more at a slant, lightly tinted; the blue of picture m is how dense the dirt on it is, c the colour of that dirt.
- The turbine's panes: js/96-glass-data.js, tx/glass_*, made by models/gases/scripts/turb_glass.py (bake) and turb_glass.jsx (Photoshop). A ghost turbine shows them in its ghost colour, a broken one dark.
- Another machine: add its pane to GLM and call txGlass next to its txPut.

## v2.66: a destroyed fabricator raises Threat
- User (Dec 25): "I assume destroying a fabricator will raise threat" [gospel]. How much is [slop]: TR.thr (3) times the size of its land, 3 to 7, kept in TR.st[key].thr. The ones at the ramps add nothing: they come back.

## v2.67 – foundation under frames on bare ground (user, Dec 25: "frames on bare ground get a foundation"; look A picked)
- js/68-foundation.js, js/67-foundation-data.js, tx/found_*; sources models/foundation. Looks only: no cost, no rule, not saved, you walk over it [slop].
- onBare(b) = does this frame get one (not over ore, those have stilts). Anything new a frame can stand on, such as built floors, is added there.
- Made of 1 m edges and outer corners along the frame's own tiles, 29 cm outwards, top 13 cm. An edge is left out where laneAt, a ground port, stone, ore, a slope or deep liquid is (fndFree). fndOf(b) keeps the list for a quarter second. Not drawn beyond 70 m.
- Test: node dev/foundation-test.js .

## v2.68 – landscape from the first picture (user, Dec 25: "Force landscape first, during load screen")
- The loading screen was turned only once lay() knew the size, and an iPhone can report 0 at first and send no resize event while the page is busy loading. Now style.css turns an upright touch screen by itself until then, and layNew() in index.html looks at the size after every file and 10 times a second until the loading screen is gone.
- Not seen on a real iPhone; dev/turn-test.js plays a page that starts with size 0.



## v2.70 – ruins further out (user, Dec 25: "Further out!" [gospel]; the metres are [slop])
- RU.from in js/99-ruins.js: no ship or outpost within 800 m of the HQ, no pod within 450 m (before: from about 300 m). GEN_V 15: in older saves the nearer ones go, what was found in them stays. The way to a hatch (ruWay, 9 x 3 m) is kept free of landmarks and boulders.

## v2.71: fabricators all over, only some wake for a raid
- User (Dec 25) [gospel]: "Fabricators should be placed all over but only some activate for raids", with Desynced as the example. How it works is [slop]. This replaces the spacing, land sizes and "they send no raids" of v2.62.
- js/99-territory.js: up to one in every 2 x 2 chunks (about 85%), land 28 m growing to 60 m in two hours. trPlan() picks 1 + raids / 3, at most 4, by chance among the k + 2 nearest to any of your machines or the HQ. With nothing built below, that is always the ramps' own.
- Awake = also in `nests` until the raid is judged (trRise, trRest); asleep, the family's results are kept in TR.st[key].ev without fading.
- The ramps' own no longer come back when destroyed, and add 3 Threat, like the others. Only without wild ones (core destroyed, switched off, flat old maps) do new ones land there as before.
- Raiders outside the way-finding map (02-flow.js) use trMarch: machines within 40 tiles first, else to the HQ, round landmarks.
- Places are looked for a little every step (trWarm, 1.5 ms). Tests that need them at once call trWarm(1e6).
- Saves of v2.62 to v2.69: freed land stays free, the others are placed anew, never where something is built.
- trReveal(x,y,R) puts the living ones within R tiles on the map (for a radar): places not looked at yet are searched for a little every step, so call it again now and then. trAt() does it at once and can take 20 ms.

## v2.73 – ore in clusters (user, Dec 25: "cluster ore nodes (except starting 3)" [gospel]; the numbers are [slop])
- clBlockG in js/01-chunks.js: every block of 2 x 2 chunks has two clusters in two of its chunks, 3 to 6 deposits of the region's mineral and 4 to 8 of iron, copper or coal, neighbours 7.5 to 10.5 tiles apart (ORC). About 2.2 deposits a chunk as against 2.4 before. The chunk that may hold a ruin is taken last. rgWarm works out the land of the whole block ahead of time.
- The plateau (cluster() in js/01-world.js): two clusters of three iron, one of five copper, one of three coal; the three beside the HQ as before.
- GEN_V 16: older saves keep their plateau and every chunk where something is built, a known fabricator stands or a ruin was seen (RG.solo, made by chSolo as before); clusters everywhere else. RG.built keeps new landmarks off what is built.
- Test: node dev/cluster-test.js . [folder of an older game] [screenshot prefix] [stats|save|shot].

## v2.74 – nested build menus (user, Dec 25: "Nest construction menus so the interface stays manageable" [gospel]; how they are grouped is [slop])
- js/99-toolbar.js, TG.G: the bar has 9 buttons; Belts, Frame and Structure open a row (#tray) with their tools' own buttons above the bar. A new tool: make its button with mkTool, keep it in tbs, and add its key to a group in TG.G instead of to the bar. All hotkeys pick a nested tool directly, as before.
- PC: the row shows as long as a tool of the group is in hand. Phone: from a tap on the group until a tool or the world is tapped; meanwhile the fire button, the view's legend and Threat are hidden (body.tr).
- Build menu (js/36-buildmenu.js): family, group, piece. Groups are in BM_SUB. A new module still goes into BM_FAM; name it in BM_SUB too, or it lands in a last group, More. Families without an entry (Frames, Research, Control) show everything at once. Keys: three numbers, Backspace goes one level back.
- uiPlace() counts the row as part of the bar's height.
- Test: node dev/menu-test.js . (every tool and module by click and by keys, PC and phone).

## v2.75 – radar (user, Dec 25: "radar (reveals map, indicates enemies on compass)") [gospel: those two things; all numbers and that it is a module are slop]
- js/99-radar.js, module `radar` (Research, tier 2, top layer, open sky, 12 MW). Reach m.r grows 28 to 300 m in two minutes and is saved; no power = blind at once, the map stays uncovered.
- MP.eyes (87-map.js) = more places in sight on the map; rdMarks puts one small red mark per 15 degrees on the compass (65-compass.js, CP.MAX 40, cpMark takes a size). The next raid's mark stays the big blinking one. Fabricators come from trReveal (99-territory.js), once a second; never call trAt for a whole range, it is slow.
- Test: node dev/radar-test.js . [screenshot prefix] (70 s). Look B, the slab of eyes [gospel]; models/radar.

## v2.76 – the Anvil, the Hammer and the Tide (user, Dec 25 [gospel]: names, story, both looks "B"; how it plays is [slop])
- The Anvil (pod, light corrugated sheet) is the HQ in place of the landed dropship: js/38-hq.js (boxes HQB, one mirrored side, doors and intakes as before), js/37-hq-data.js, tx/hqhull_*. Six belt lanes, guns, bench and bay did not move. The blue of tx/hqhull_m is shade, not lamp light, so hqPut gets lamp 0 for the hull.
- The Hammer (dropship) and the arm: js/99-hammer.js, js/99-hammer-data.js + tx/hammer_*, js/99-tide-data.js. A pose is {p, yaw, pitch, roll, k, main, dm}; drawn at TRUE heights (32-textured.js gives the key 'hammera' uLft 0). Damage 12..13 in vA.w = a big ship with wide soot (10..11 = machines).
- Opening: hamIntro, 18.5 s, called by begin() for a new game only, not with /?all (tests) unless /?all&intro. Any key or tap skips it. The scene engine is SHP.fly (flyStart/flyStop in js/99-ship.js), shared with the flight at the end; the world stands still meanwhile. Without a saved game its files load before the start, otherwise in the background.
- Crash site: hamAt(), about 800 m out, never near the core's direction; its block of 2 x 2 chunks is kept flat and free (same wraps as the core's). terrain.hk = which place; older saves pick one where nothing stands. Smoke shows the way (hamTick), marked once seen (220 m).
- Guards: gd 2, tr 'ham', hired with 22% of Threat (7 to 45); beaten they stay away for 15 minutes. Then the three ship parts are fitted there with the Zapper from the backpack (END.fit); with all three END.ham.up = 1, it flies to orbit. Saves with all three fitted at the HQ have it in orbit at once.
- Leaving: "Call the Hammer" at the HQ takes the place of warming up the engines (same five minutes, same waves), then it hovers over the Anvil; leave from the bay.
- Models: python3 models/hq/game.py <work> anvil|hammer, models/structures/scripts/st_ps.jsx in Photoshop, models/hq/hq_pack.py <work>; models/hq/tide.py js/99-tide-data.js for the arm.
- Tests: node dev/hammer-test.js . [prefix], dev/ship-test.js, dev/hq.js (its line "damage a second as before" fails since before this version).

## v2.77 – Rovers: ground drones that carry and build (user, Dec 25) [gospel]; every number is [slop]
- User: "Desynced style. (Ground pathing till upper tiers, they hold a charge within power range, module(s) on their backs). To compensate, items in your pack cannot stack - drones carry most resources. Belts get ghosts, drones drag build items to them." Orders: "Own work, plus your orders". Look C (rover) of three. Still to come: hauler and back modules, then flight at tier 3 (design doc in the project).
- js/99-crew.js: CW.L the drones, CW.P heaps of parts, CW.gh ghosts that lack something. cwPath (A* over tile and storey), cwEdge (one step: walls, ramps, belts), cwReach (can a drone get there, kept on the ghost as o._cw), cwThink (picks work), cwJob, cwOrder. A drone hands parts over from 2.9 m aside and up to 6 m up or down.
- Everything placed is a ghost now. CW_SELF (belt, pipe, junction, router, belt motor, wall, structures) finishes by itself once paid; frames and modules wait for the Zapper. New buildings: decide which of the two. Code that looks at neighbours must leave ghosts out: laneNb already does, for structures use stB() and stFlB().
- Parts that go back to the player: partsBack(k,n,o), never packAdd or inv by hand. What doesn't fit goes to the HQ stock near it, else on a heap at o. What a ghost or a module still lacks: ghostOwed(b), modOwed(m); m.got holds what was already brought.
- STACK is 1: the pack holds 20 single items. Old saves: the overflow goes to the HQ stock, two Rovers are waiting.
- ?built in the address: the old rules for tests (everything finished at once, no drones, stacks of 50). All tests but crew, tutorial, save, turn, load, ui-audit and menu use it.
- Tests: node dev/crew-test.js, dev/tutorial-test.js; pictures: node dev/crew-shots.js prefix.

## v2.78 – the opening waits for its models
- With a saved game in the browser, the Hammer and the arm load after the loading screen (txLateJs). A new game started before they were there played the opening without them after 9 s (seen in Firefox on an iPhone). Now they come first in the queue, the scene stays dark with "Loading the opening" until `hamHere()`, for a minute at most, and is left out if they never come. A tap while it loads skips it.

## v2.79 – the Hammer remodelled after the user's picture [gospel]
- "Remodel hammer" with a picture of a smooth armoured gunship; then "make real trim, don't need to use primitives like that around edges". Shape: models/hq/options/round3.py (H3). Edges are `sweep`/`line`: one profile drawn along a rounded path on the shell, never rows of bars. `pane` = a window, hatch or door with round corners in its own bead. The open sides fit the Anvil; no letters or graffiti.
- The game model comes from the same code with fewer corners (game.py, class Lite; `s.lean`). Rockets, jets, smoke and the solid balls of the wreck (HAM_LIFT, HAM_JET, HAM_SOLID in js/99-hammer.js) follow the new shape: lifting rockets under the four pods, two main engines in the tail.

## v2.80 – what a drone is made of (user, Dec 26: "Drones need health, power, etc. dupe roles from Desynced (we will reskin, rename)", the Rover is the equivalent of its Worker [gospel]; metres, MW and seconds are [slop])
- CWT in js/99-crew.js: one entry per kind of drone, cwT(d) = the kind of this one (d.k, saved, 'rover' in older saves). New roles are new entries there.
- In power range each draws mw, plus chg while its charge fills (cwMW, on the HQ's grid). A brownout slows charging. cwEyes = what they see on the map, in whole map cells, like the radar.
- Built where Desynced builds it: recipe CWR in REC (assembler, 1 circuit + 5 iron plates, 7 s), no longer on the HQ workbench. The finished one leaves the machine by itself (cwOut). [gospel]: only the Runner's counterpart, not in the game yet, is buildable at the Anvil. Two Rovers at the start and the free one after losing all stay until then.
- Fixed: two Rovers fetching at once could push each other off the same spot at the HQ for ever, and all building stopped (tutorial-test map 7). Near the last spot for 1.5 s counts as there (d._cl in cwDrive).

## v2.81 – the Rover is called Dwarf ([gospel] name, user, Dec 26)
- Only what the player reads changed. In the code, files and saves it is still `rover`. Also named by the user: Imp (Runner), Golem (Rock), Knocker (Miner Drone), Gremlin (Defense Drone).

## v2.82 – overhead build mode (user, Dec 26: "an overhead build mode that requires one of said pieces of equipment" [gospel]; how it plays, keys and numbers are [slop])
- js/99-overhead.js. Locked by eqHas('overhead') (true = the piece is owned and worn; from the player equipment). Without it no button, key, tutorial line or entry in Controls; /?all has it for tests.
- Q or the Overhead button. You stay where you stand; the view goes up to 40 m round you, 12 to 60 m away. PC: free cursor, WASD, wheel, right-drag turns, middle-drag moves. Phone: drag, pinch, twist, the cross in the middle aims. Page up / down = storey you work on, everything above it is hidden. No Zapper from above; a hit on you brings you back.
- How: OH.on makes eye() and fwd() those of the view and the cursor, P.yaw / P.pitch are the view's. RULES: an aiming reach goes through aimR(metres); the middle of the screen as aim is OH.mx, OH.my while OH.on; ohHid(o) = above the storey you work on.
- Test: node dev/overhead-test.js . [screenshot prefix]

## v2.83 – player equipment, the Spotter first (user, Dec 26: "player equipment, researchable and craftable" and recipes learned from ruins [gospel]; Spotter look B, the Lantern, picked [gospel]; pieces, slots, costs and numbers are [slop])
- js/99-equipment.js. The first supply pod and every ship and outpost teach the next recipe of EQ_L (eqDue counts searched ruins, so older saves catch up). Made at the HQ workbench, picked up by being near the HQ, takes no room in the pack. One piece a slot; the slots stand under the open backpack (number keys or a tap).
- EQ_NOW = the pieces players get: all six since v2.84 (picked Dec 26 [gospel]: Drill head B rock bit, Stride drive B springs, Prospector C coil loop, Shield plates C petals, Lift pack A twin fans). A new piece: entry in EQ_L, icon tx/ic_<key>.webp, three looks on the picker, then its key in EQ_NOW. /?all shows it before that.
- Other files ask eqHas('overhead') and the like, never for a piece. WB entries of equipment are not enumerable until known, so the bench does not list them.
- Art: models/equipment (icon = spotB_f.png of spot.sh, 96 px). Test: node dev/equipment-test.js . [screenshot prefix]

## v2.85 The Imp, and one item per claw

- [gospel] (user, Dec 26): drones never stack, they visibly hold one item per claw; of all kinds only the Imp (Desynced's Runner) can be built at the Anvil; look A of three, the scorpion. Its numbers come from Desynced's ratios (5 health, 9.75 m/s, sees 12 m, 1 MW); the price (3 iron and 3 copper plates, 3 s), two Imps at the start, 24 drones at most, and an Imp as the free replacement are [slop].
- js/99-crew.js: `CWT[k]` holds each kind's numbers, `CWT[k].rec` what is given back when one is too many. `cwNew(x,z,k)`. Anything in `inv` named after a kind turns into a drone at the HQ. A new kind needs: CWT, IT name, `tx/<k>.webp`, a shadow in js/83-markers.js and MK_SH, a draw function (cwDraw branches on d.k), and its key in the two name checks of js/32-textured.js.
- `cwPutImp(A,rs,rl,u,f,…)`: u 0..1 stretches the tail to the ground, f opens the fingers; it returns the wrist, and `cwLoad(C,ld,at)` hangs the item there.
- Saves from before the Imp get two of them (`crew.imp` marks newer ones).
- A Route now moves one item a trip, so it is a stopgap, not a belt.
- Tests: dev/crew-test.js, dev/tutorial-test.js (new step `imp` after the second ore), pictures dev/imp-shots.js.

## v2.86 – the Rock bit on the Zapper (Drill head look B, picked Dec 26 [gospel]; how it sits on the tool is [slop])
- js/99-bit.js wraps zapParts: with eqHas('mine') the nozzles are left out and a head with three rolling cones stands on a telescope in the core's bore, drawn in between the arms, run out to mine. BIT.IDLE and BIT.MINE replace ZP.SH.idle and .mine while it is worn, so new poses must leave 1.25 dm of room round the axis up to x = 2.8.
- Art: models/equipment/scripts/bit.py, bit_bake.py (on the CPU, 70 s), bit_pack.py, then bit.jsx in Photoshop on the PC; tx/eqbit_c/n/m.jpg, js/99-equipment-data.js.

## The Hammer's engines (v2.87)
- [gospel] "Do engines turn realistically to control dropship's motion? Make way bigger jet blasts and dust." How they do it is [slop].
- The four thruster boxes are meshes of their own (hammerb front, hammerc rear; `part` in models/hq/options/round3.py), each on a round bearing at the end of its arm, axis across the ship. HAM_POD holds the bearings: change them with the model.
- hamSteer(q, dt) in js/99-hammer.js works the swing (HAM.st.tl, + pushes forward) and throttle (HAM.st.th) out of how the pose really moves: speeding up + weight + drag, left and right apart to turn, harder on one side or end to roll or pitch. Any new flight only has to move the pose and call hamJets. A jump in place starts it afresh. Wreck: HAM_HANG.
- Flames: tx/fx_plume0..2.png, a gas volume rendered in Blender (models/plume/plume.py) and finished in Photoshop (plume.jsx). hamFlame sprites carry `ham` and are replaced on every picture, so brightness does not depend on the frame rate.
- Dust: every blast that meets the ground drives puffs out in a ring (hamDust, `d` in a WFX puff = how fast it slows down). Less on phones, while it hovers over the Anvil, towards the camera, and in the opening before the arm strikes (pose.haze).

## The opening from space (v2.88)
Asked for by the user: a massive mothership, a few shots of entering the atmosphere with turbulence, no turn before the Anvil is cleared, full afterburner only when the turn is almost done, an arm that is far bigger, further away and only grazes the Hammer, and sounds. The shots, times and looks are Claude's.
- js/99-mothership.js draws the first MSH.len = 25 s itself (F.space in 99-ship.js returns true, the world is not drawn). MSH.cut are its cuts, MSH_CUE its sounds. Over the ground times count from F.sp.
- While the opening waits for its models and sounds, the landing place is drawn behind the black (F.warm), so that the cut to the ground does not stutter. When the wait ends F.t is put back to 0.
- The mothership: models/mothership/mothership.py (`pack <js>`), hull detail tile.py, clouds cloud.py, finished in Photoshop (tile.jsx, make_tile.ps1). `outward()` turns every piece to its open side by casting rays: use it when pieces are built from loose faces.
- The ground part (99-hammer.js): hamUpW(t) is the path, HAM_HIT the moment of the graze, HAM_ARMK the size of the arm, HAM_ARMP where its flank passes the Hammer. FOGK thins the fog while the view goes far up; anything that sets it must put it back to 1.
- Sounds: models/mothership/sound/r_intro.py, a recipe file for the sound tools (kit.py, make.py, render.py on the PC). Only the finished mixes are in snd/. `late:1` in SFX loads a sound last; sndNow(names) fetches some ahead of all others.
- dev/hammer-test.js runs the opening with the drawing switched off between pictures and checks the order of the sounds, where the turn starts and when the afterburner is full.

## The mothership, second design (v2.89)
Asked for by the user: "too close to a Heighliner - cross it with Nostromo and WH40k cathedral ship. Bigger", and the Anvil was missing from some shots.
- models/mothership/mothership.py is new: 1 unit = 250 m, 15 km long, the great door at x = XM (50). Materials: 0 hull, 1 trim, 2 dark, 3 inside of the door, 4 lamps and windows, 5 bronze roofs, 6 ribs inside the door. Solids made with `conv=True` face away from their middle, all other pieces are turned by outward(): a surface that others cover closely must be a conv one, or it turns inside out and looks black.
- The hull shader makes the windows: storeys and bays with lights of their own, blended to an even glow far away. The hull tile is used twice, at 160 m and at 825 m.
- MSH.len is 28 s with one more shot (MSH.cut), so everything over the ground comes 3 s later. Times there count from F.sp / MSH.len, never from F.t.
- mshAnvil(q) puts the HQ's own parts into the Hammer's hold in space and in the air. The Anvil's doors stayed open during the landing because their time was counted from F.t; fixed.

## The mothership, third design, and phones (v2.91)
Asked for by the user: "mix what you have with the two things I mentioned" (the armoured barrel of v2.88 with the Nostromo and a cathedral ship), "Closest to nostromo". The opening had also stopped iPhones: the page loaded anew over and over, most likely out of memory (not proven; v2.90 was the quick fix).
- models/mothership/mothership.py: 1 unit = 400 m, about 21 km long, mouth at x = XM (40.5). `pack <js> lite` makes the light version for phones (js/99-mothership-lite.js, 69k triangles against 177k). Change the shape, then pack both. A count that differs in LITE (NR, the points of a ring) must be used in the angle too.
- The first shot is the whole ship, the second flies along its left side to the mouth. The shadow map covers 11.4 km each way around [-5800,900,0].
- On SMALL: shadow map 1024, one sister ship, a plainer hull shader, and mshFree() gives everything back when the opening is over. A second new game on the same page then starts over the landing place (MSH.gone).
- Crash mark (hamMark, 'fs-intro' in localStorage): set while the opening runs, taken away at its end or on pagehide. One crash: the next start leaves out the space part. Two: no opening. HAM_MV is part of the mark; raise it when the opening changes much, so that everyone gets another try.

## The Droneworks, the tier 2 drones and modules on backs (v2.92)
- [gospel] (user, Dec 26 and 27): the name in one word, its shape (14 slots, bottom 2x3, upper 2x4, the overhang is the back), looks: Droneworks B (sleek shell, turbine in the slanting back), Journeyman A, Salamander C, Pig A; one visible item per claw; modules on the drones' backs dictate what a drone does, armed ones fight, unarmed ones run. All numbers, prices, which module fits where and what each one does are [slop].
- js/99-tier2.js: kinds `salam`, `journ`, `pig` in CWT, their recipes in CWT[k].rec (not in REC). T2 holds the joints of each. t2Part draws one that is still being built.
- js/99-works.js: module `works`, rule `gate`. b.dw is the kind it builds (saved, in BP_SET). It drives the finished one out itself (wkExit) and never puts a drone into its storage. 1x2x1 frames hold it, both ways round.
- js/99-backs.js: see v2.95.
- A new top-level const must not share a name with one in another file (WK is js/52-sound-works.js): the whole file is dropped with an empty error.
- /?all&built switches drones off (CW_OFF); tests of drones use /?all.
- Tests: dev/works-test.js, dev/backs-test.js (each also makes pictures), dev/tier2-shots.js. dev/icons.mjs needs all textures loaded, or late models come out in their old shape or blank.
- Art: models/drone (works_game.py, tier2_game.py, letters W and S of run_all.py).

## Second set of player equipment (js/99-gear.js, js/99-heads.js), ten live in v3.01, the last four in v3.05
- Eleven pieces, a fifth slot `belt` and three one-use items are lines of `EQ_L` in js/99-equipment.js. A key joins `EQ_NOW` when its look is picked and `tx/ic_<key>.webp` exists; `/?all` has them all, with the Spotter's icon as a stand-in.
- Numbers are in `GR`. `use:1` in `EQ_L` = a belt item: made in twos, `EQ.n[key]` of them carried, `EQ.MAX` at most.
- Keys z (hook), j (belt item), k (decoy) are added to `KEYS` only when the piece is in the game. Touch buttons: `#grb`.
- Riding Imps are ordinary drones with `d.rk` 1 (on board) or 2 (out); `cwOne` hands them to `rkOne`. They work from the backpack, not from the HQ.
- Lava hurts without the Heat jacket, but only once `eqheat` is in the game.
- Looks picked by the user (Dec 27): winch C, wide welder C, arc splitter A, harpoon A, rangefinder A, fault finder C, heat jacket C, repair charge A, mine A, flare A. Glider, Drone rack, Power tap and Decoy were sent back with notes; the second round (gear4.py) was picked the same day: Glider A, Drone rack A, Power tap A, Decoy C. All 20 pieces are in the game.
- js/99-heads.js: the three Zapper heads (they ride on the Rock bit's telescope and unfold for their work), mines, the winch's claw. Data js/99-heads-data.js is loaded late. What is drawn with txPut has its height above the ground, the hook's rope (cbDraw) its true height.
- Co-op: grMark(b) before changing machines you don't aim at, grTell(...) for what only the host may do (NT_DO dr, hm, mi, pq in js/99-net.js); mines travel in NT_W.mines; grOwn(dt) is called by step() and by ntGuest().
- Test: `node dev/gear-test.js`. Art: models/equipment/scripts/gear2.py and gear3.py, `sh gear2.sh 600 20`.
- js/99-band.js draws the Decoy (three legs with IK, feet that stand still on the ground; its beat is eight counts of BD_BEAT: clash clash clash rest clash honk ...), your own Glider wings and the Power tap's cable. Data js/99-band-data.js (band.py). Other players' wings are not drawn, since other players have no body yet: when they get one, GR.gl has to be sent along.
- The Decoy marches ahead (grMarch, GR.DV m/s) until something is in the way (grWay) or GR.DW metres are reached, then turns; on a floor above ground it marks time.
- Rack, tap and decoy work on the host for every player: a guest tells what it wears and carries (grSay, op eg), the host answers with pk (items out of or into the guest's pack). GR.D = everybody's decoys (o = whose, GR.d = yours), GR.T = machines on taps, d.rw = whose rack an Imp rides.
- The Decoy's horn and cymbals are made by models/equipment/scripts/sounds.py (sines and noise, no recordings).

## Belt height button (v2.93)
The user, on an iPhone: "I accidentally build a raised belt somehow". Tapping Belts, then Conveyor while the Conveyor was in hand raised it 1 m, and that is also how one picks the Conveyor.
- evBtn (js/97-elevated.js) sits beside the Conveyor in the Belts row and cycles the height; E does the same. The Conveyor button always sets it back to "by itself". While a height is set, the Belts button shows it in place of the tool's name.
- Phones: an open tool row hides the hint; uiPlace keeps the label under the crosshair (#vmw) above the hint; the belt's height stands above the crosshair.
- No text can be selected outside text fields (style.css, end of js/14-input.js): iPhone browsers opened their own menu over the game after a long or double tap. Tested in Chromium only.

## The flamethrower's liquid jet (v2.94)
The user [gospel]: "make sure it's liquid fuel: coherent jet of burning liquid rather than a short puff of gas". All numbers and the exact look are [slop].
- js/97-flame-jet.js: 60 parcels of fuel a second fly in an arc and are drawn as one ribbon. It leaves dark, catches fire, breaks up, splashes off enemies, machines and ground (drops, puddles that burn on). The puddles are looks only and hurt nobody; damage stays in js/97-flame.js.
- The jet reaches only as far as it has flown: s.fr limits the damage in fltHit. The lance tilts to the arc (fjPitch) and starts at FLT.mz, the muzzle in the model's own metres: change it when the model changes.
- Light: up to four along each jet, the strongest where it lands, plus the three biggest puddles; about half as strong by day.
- fjFlame's flames are partly solid, so many over one another stay orange instead of turning white. A picture row passed to the shader as a whole number needs a little added before floor(), or it flips between rows and speckles.
- Pictures: models/flame/jet (Blender, then Photoshop). Film it: dev/flame-film.js. Test: dev/flame-test.js; its check of the cone sometimes fails at night, also before this version: something hits every enemy there for 28, not found yet.

## Modules on drones are the frame's own (v2.95)
- [gospel] (user, Dec 27): "Like Desynced, Modules should be the same cost and process and effect as when built in a frame. They are literally the same object." This replaced the drone panel's buttons, fitting at the HQ and effects of their own (v2.92).
- d.mods holds frame module records plus `dk`, the deck. Ghosts go through modCandidate, modPlace, cwScan, cwGive, modWeld and frameCalc, all of which know drones now. Never write a price, time or strength for drones: read MOD, TUR.gun, 21-gaps.js. If you change a module's effect in a frame, change it here too.
- A battery holds 400 MJ next to the drone's own (T x mw). Modules at work draw their MW from the drone. The repair kit heals its own drone and eats the iron plates in its claws. The gun has the turret's damage, rate and reach.
- [slop]: which module fits on which deck (BK_AT, BKM), the drone's 20 round magazine, when armed drones attack, and that a drone holds still while its parts arrive or you stand beside it.
- Saves of v2.92 (bk, bw, ac) are turned into records when loaded.
- Test: dev/backs-test.js.

## Playing together (v2.96)
[gospel] (user, Dec 27): co-op; one player hosts and friends join by a link; up to four; one shared factory (HQ, storage, research), everyone with their own pack and equipment; one Threat number that does not grow with the number of players. How it works and all numbers are [slop]. Versus: not decided, not built.
- js/99-net.js; its header says how it works and what new code must do. In short: state in a building's own fields or in a key of NT_W; what happens by itself inside step(), what a player does outside it; allP() and pNear() for "is a player near"; svAt for saved references.
- Menu: Invite friends gives a link (#join=CODE). The code stays the same in one browser. Guests need the same version of the game.
- The matchmaker is PeerJS's free public one (0.peerjs.com): no account, no promises. The players' browsers talk directly; on some strict networks that fails, and only a relay of our own (an account, may cost money) would cure it.
- Only the host saves. Guests' places, packs and equipment are kept in the host's save by the id in the guest's browser.
- Other players: one of twelve cloaked wanderers (below), a name tag, a dot on the map and a mark on the compass.
- Test: PEER=<folder>/node_modules/peer node dev/net-test.js (npm i peer@1 there): four browsers and a local matchmaker. The real one cannot be reached from the cloud container.
- The lost gears (fixed in v2.99): the host's end of a PeerJS connection now and then says 'open' twice (1 of 672 joins idle, 22 of 608 on a busy machine). The handlers were then hung on it twice, and everything that guest did counted double. Always c.once('open'). dev/net-test.js now makes every connection do it.

## The row of puffs behind the Hammer (v2.97)
The user saw "visibly repeating main thruster smoke puffs behind the descending Hammer". It was vapour drawn off its shoulders: six cloud pictures in a line on each side, always the same three. Taken out. The tail engines are off during the descent (main: 0) and stay off: they point back, the four pods carry its weight. Cloud banks are mirrored and stretched at random, so that the three pictures are harder to recognise.

## Belts by picking a start and an end (v2.98)
Asked for by the user (Dec 27): "I do really like the idea of just picking the start and ends. This would make it much more convenient for player but keep as much control as the player wants". Free curves are on hold. How it plays is [slop].
- js/99-belt-route.js. A press lays or turns a belt as before, because a drag needs that; letting go without having dragged takes it back and makes the place the start (BLR.s). The next press lays the way shown. A port, intake, router or belt ends the line, open ground is a corner to go on from, the same place again ends it (on a fresh start: lays that one belt).
- blrPick: aiming at a machine takes its nearest port of the right kind, ghosts included. blrFind: A* over lane, height and way; BLR_C holds what it avoids (metres of belt). It crosses level belts with junctions, climbs over what is lower, and keeps out of lanes where other belts or ports would load onto the line.
- R (Rotate) while picking: the corner the other way round. Height setting: the line keeps to that height. Right click, another tool, the Conveyor button or Esc cancels.
- A line that goes on already is no start: the player is told to put a router on it. Dragging from it still turns it.
- Test: node dev/belt-route-test.js . [picture]; a guest doing it in co-op: dev/net-test.js

## The mothership's hull is procedural, and five more shapes (v3.00)
The user asked for "6 options for the mothership" and "procedural textures so that repeating is not visible. (Spec and normals also)".
- hullSkin() in js/99-mothership.js works out colour, bumps, roughness, metal and small lights per dot; tx/mother_* is gone. Plates of four sizes in rows of uneven height and width (cel, plate); every size fades out before it gets smaller than a dot (px). Every piece of the model has a number (last byte of a corner) that shifts its pattern and picks its colour.
- Materials + 8 are round pieces: their pattern runs round the barrel. The rest is laid on from the side it faces.
- Shine is one GGX highlight of the sun plus a faint mirror of planet and sky.
- models/mothership/options.py makes B to F (`opt=B`), all with the same barrel and mouth, so that the shots fit. PAL holds the hull's colours; they go into the data file (h.pal, without it MSH_PAL). When one is picked: pack it and its lite version, look at the first two shots.

## The Lab and research (v3.02)
[gospel] (user, Dec 27): "Probably a mix of all 3. Bring stuff from ruins to lab, unlock themed packages of a few upgrades together"; the plan with 16 packages was picked on a card; its 12 slots are from the shape editor; look: "Microscope arm from B. Coil column from A. Take sled column from A and extend the tunnel out further, and keep tunnel integrated with main box body". What is in which package, costs, times, power and the free pick per tier are [slop].
- js/99-research.js: LBP is the list of packages (theme, tier, modules, equipment, fitted parts, bonus). Names of things that aren't in the game yet may stand there; they join when they are, also for players who did the package before. A package with nothing in it is hidden and gives no artifact.
- New module, piece of equipment or fitted part: name it in a package, or leave it free. Pieces of equipment nobody names go to `hands`.
- Whether a module can be built is asked with modLock(k) (19-frames.js), a fitted part with upLock(k) (98-upgrades.js). Never compare MOD[k].tier yourself.
- Ruins hand out artifacts for themes that still have packages (lbWant). ruStudy is gone, RU.st is only read from old saves; those are turned over in lbOld and keep all they had (LB.keep).
- Playing together: LB is one key of NT_W and only the host changes it. A guest's doings go through lbSend(what, ...) to NT_DO.lb; lbStep runs in ntGuest too.
- Model: js/99-lab-data.js (lab0 fixed, lab1 sled, lab2 lenses, lab3 column head), made by models/lab (README there). The sled carries the find's own model.
- The tests' /?all has no research locks, /?all&lab has them. Tests: dev/research-test.js, dev/net-test.js.

## Modules that rise out of the frame (v3.03)
[gospel] (user, Dec 27): the modules that need the open sky pop up "when powered and active" and tuck in the rest of the time; every module stays inside its frame's footprint at all times, because frames stand side by side; lifts are heavy, closed, believable, and no two modules share one. Looks picked by the user: gun C, flame A, radar C, relay B, bay A, bed B, arc A with jackets that turn like screws, dish B. What counts as active, all times and the pause before firing are [slop].
- js/99-popup.js; its header has the rules. puP(b, m) is how far one is out (0 to 1), worked out from the game's clock when asked, never saved or sent. puUp says whether a turret may fire. Settings in PU.
- Turrets rise when loaded and an enemy is within reach + 10 tiles; then they need 1.2 to 1.3 s before the first shot. Tests that count damage must wait for that (see dev/flash-test.js).
- The new steel is one set of pictures (tx/popup_*); the heads keep their old ones. Meshes: js/99-popup-data.js, written by models/popup/scripts/game.py. How to change a lift: models/popup/README.md.
- A longer frame's beam across the top is left out where a module rises through it (puTile). Drones' backs and the ship still draw the gun without its lift.
- Test: dev/popup-test.js . [picture prefix]: every corner of every part, tucked, rising and turning, stays over its frame. Speed: dev/gpu_serve.py with do=popup.

## Surface maps (v3.04)
Every picture was checked for normal and shine maps; the gaps worth filling are filled (user: "Proceed with adds"). Sources and steps: models/surface_maps/README.md.
- Sprites: a picture with a tx/fx_*_n.jpg in ZH.nt is lit in zhSprites (zhLit: ground marks against flat soil plus shine, puffs wrapped round). The buffer other files fill for ZH.P keeps its 9 numbers a corner; uLit is 0 outside zhLit. Smoke: smoke_n in 58-wrecks.js.
- zhDim: dust, scorch marks and stains have no light of their own, so new ones made with a raw colour need it at night.
- Screens: scr*_n.jpg is one glass for all three sheets, blue = roughness. scr*_m.jpg stays blank on purpose (no metal, no glow map).
- v3.06: scorch and stain first had cracked, glassy surfaces; the user called that the wrong idea. Now matte ash with streaks, and smooth dried metal. No cracks there.
- 13 steel sets: normals made 4 to 12 times as steep from the raw bakes on the PC. After a new bake of one of them run steel.py again.
- Stills: node dev/surface-maps-shots.js [game dir] [prefix] [night|day] [names].

## Twelve looks for co-op (v3.07)
[gospel] (user, Dec 27): "Make 12 variations like C: cloaked wanderers. Players can choose their look"; all twelve were picked. Their names, the sway, where the player's colour goes and the numbers are [slop]. Anatomy stays ambiguous: no steps, legs, face or hands.
- js/99-wander.js. A look (js/99-wander-<a..l>-data.js, about 0.8 MB, and four pictures tx/wander<a..l>_*.jpg) is fetched only when somebody in the game wears it; until it is there, the name tag stands alone. Don't add those data files to index.html.
- The colour picture is baked with white where the player's colour belongs; _k is the mask. wdTint multiplies NT_C in once per player and look.
- Three pieces: wbody, warm (the Zapper on its arm, turned up and down with the player's view round WD_AT) and wfar (all of it, beyond WD.far metres).
- The choice is kept as fs-look in the browser (without one, the player's id decides), travels in the hello and in the roster, and goes round again when it is changed while playing ({t:'look'}).
- Chooser: Esc, Your look; also on the card of a friend's link. Portraits: tx/wander.webp, 6 by 2, cut from the Blender stills.
- Test: node dev/wander-test.js . [picture prefix] [looks, e.g. abc]; who looks like what among four players: dev/net-test.js.

## The Welder and the Mender (v3.08)
[gospel] (user, Dec 28): "Add a module that welds. Primarily used to allow drones to weld", also in frames; "a small cheap self-repair module (redo shape and model) called Mender, and a bigger ranged build-and-repair module called Welder"; their shapes (Module shape editor), looks (Welder C, Mender A) and "remember color coding". Reach, prices, power, speed, package and what a drone does first are [slop].
- js/99-welder.js; its header has the rules. wldNeed(o): 1 damaged, 2 a ghost with all its parts. wldStep is one step of a Welder, in a frame or on a drone; WLD.force makes modNext take the module the Welder means, not the one the player aims at.
- Repairs: 5 health a second, one plate per 25, as the Mender. Building: half as fast as a player with the Zapper. Damage comes first; without plates it only builds.
- On a drone: job {t:'weld', o, q}, before hauling; work list WLD.L, made in cwScan. One drone per machine. On the rear of a Journeyman's two decks it looks backwards.
- The Mender is still `repair` in the code. Kits of three slots in older saves and wrecks are cut to two in svApply (wldOld); blueprints go through bpUpgrade.
- The old kit's meshes stay unused inside 31-textured-data.js and 59-wreck-data.js (their entries are gone), its pictures are deleted.
- Looks: models/welder/README.md. Test: node dev/welder-test.js . [picture prefix].

## Test fixes after v3.08 (no change to the game)
- tutorial-test.js: the first plates belt could run across the second smelter's output (maps 101 and 115: "start lane blocked"). That lane is now kept free.
- sound-world-test.js fight: the gun check waits for the gun to rise out of its frame (v3.03), and "new fabricator" is checked with Options > Game > Fabricators everywhere off, because raids add none while it is on (v2.71).
- In the cloud container run at most two browser tests at a time. With more, memory runs out and the page crashes, or shaders fail with an empty "Error" in sh(). That is not a fault in the game.

## Small Battery and Mender in one block (v3.09)
[gospel] (user, Dec 28): "Make battery and mender 1 block instead", "(Rename to Small Battery)". Cost, 400 MJ, repair speed and the drones' slot rules are as before.
- Both are `[[0,0,0]]` (js/21-gaps.js, 27-shapes.js, TXV in 32-textured.js). The bottle and cell modules, which used the battery's shape, keep two slots by their own list in js/95-bottles.js.
- Batteries and Menders of more slots in older saves and wrecks keep their lowest slot (wldOld, js/99-welder.js); blueprints go through bpUpgrade.
- Looks: the same designs refitted, one set of pictures (tx/small_*, js/99-small-data.js), made by models/welder (small_game.py). The old battery's meshes stay unused in 31-textured-data.js and 59-wreck-data.js, its pictures are deleted.

## Slot sizes on drones' backs (v3.11)
[gospel] (user, Dec 28, on a card): small = a module of 1 block, medium = up to 4, large = up to 8, and the Welder (3 blocks) on the Pig only for now.
- BKS and the fifth number of each deck in BK_AT (js/99-backs.js). bkFits compares it with MOD[k].v.length, so a module that changes shape changes slot by itself; bkNote writes the line in its description.
- Every module may go on a drone if it fits, except power hookup, input and output [gospel] (Dec 28).
- Drones saved with a module that no longer fits lose it on loading; its parts go to the HQ.
- Tests: dev/backs-test.js, dev/welder-test.js (its drone is a Pig now).

## Cleaner pictures for the Small Battery and Mender (v3.12)
Picked by the user from old, current and touch-up side by side. models/welder/scripts/weld_bake.py now bakes without Blender's margin and adds its own (`edge`): with several objects in one picture, the margin of one part was painted over the islands of the part before it (red specks on the Mender's foot). Bake with res=1536 mar=.002.
- [gospel] (user, Dec 28): "Clear stuff like this with me first next time". Refits and touch-ups of models are shown before release too.

## Relay, radar, armour and flamethrower on drones (v3.14)
[gospel] (user, Dec 28): "All modules should be allowed if they have space". These five can work as in a frame; power hookup, input and output never go on a drone [gospel] (Dec 28): drones charge without a cable, and claws do the ports' work.
- js/99-backs-frame.js: bkBody(d, 'net' or 'work') is a stand-in frame that sits where the drone is, so buildNets, pwSources, rdScan and frameUpd run the frames' own code on it. bkFrames lists them; loops over blds that should see drones' modules take [...blds, ...bkFrames(kind)].
- A new module for drones: an entry in BKM (99-backs.js), its kind in BKF if frame code must run it, bkOn and bkSay for the panel, its light in bkPut. BKW: what a weapon shoots; d.mg counts it.
- Armour on a drone takes the whole hit until it breaks (cwHurt), the Zapper or a Welder mends it (bkWorn).
- [slop]: no cable is drawn to a drone's relay, a drone's flamethrower holds 20 resin fuel, radar is blind under a roof.
- Test: dev/backs-frame-test.js . [picture prefix].

## Every module on a drone, storages, outputs first (v3.16)
[gospel] (user, Dec 28): all modules may go on a drone if they fit; "The drone counts as their frame"; press and drawer need no parking; no power hookup, input or output; "belts should be off limits to drones. They can access resources waiting in storages"; "outputs get priority over drones when it comes to moving resources".
- js/99-backs-work.js: press, drawer and cell charger turn the load into something else while it drives (d.ld.q = what lies in the claws half done, d.pr = what a press makes on a Route); drill parks at the ore (job 'mine', or where a Go there points at an ore); Storage bay +4 visible items (cwT().cap); Drone bay's collector lands on its Pig; cell socket keeps one charged cell for outside power range. BKX = modules that fit but have nothing to work with, BKNO = why ports and hookup don't go on.
- js/99-crew.js: cwFree(b, k, own) = what a drone may take from a machine. 0 while an output port moved something in the last 2 s (b._ot, set in frameUpd), else all but one. cwFrom picks the HQ or a storage (a machine with a Storage bay) for its own work; j.src is where a haul starts. Take from machines only through these.
- [slop]: own work never takes what the storage's machine works with; the drill digs what the HQ has least of; the 2 s and the one item left; a press with two claws makes rods or gears, not armour plates (3 iron).
- Test: dev/backs-work-test.js . [picture prefix] [modules].

## Tracks, dust and worn paths (v3.17)
[gospel] (user, Dec 28): "Add tracks and dust up for each drone, player, enemy, all moving things - as appropriate per movement method and terrain"; "high traffic kills grass/ground cover dynamically so we will see high traffic areas". Which mark, how deep, how long and every number are [slop].
- js/99-tracks.js; its header says what a new mover needs. Enemies' feet and trails stay in 72-enemy-fx.js, and EF_GR there decides what each ground does for everybody. New there: EF_WET (no print in liquid, it splashes in the liquid's colour, lava spits embers) and no prints on hot Ember ground.
- Tracks: TK_K has a line per drone (where its wheels are, width, metres a strip covers). A strip grows with the wheel, so no gap behind it. Players and friends leave a brushed band of cloth, never feet or wheels (anatomy stays ambiguous). The Decoy leaves small prints of its three feet, the collector blows dust outward while low.
- Pictures: the four strips are place 3 of tx/fx_prints.webp, which was empty, so no new texture. models/enemy_fx: prints3.py (Blender), make_prints3.ps1 (Photoshop), pack_prints.py.
- Wear: WR.m, a byte per square metre and chunk, only where something went. Plants shrink and go one by one (wrKeeps in floraCull), the soil turns packed and pale through the fourth channel of the splat map (1 = untouched); the ground seen from above (gcTick) redraws the 12 m blocks that changed. Saved as world.wear. WR.BACK = seconds per step of growing back, 0 = never.
- Looks only, worked out in every browser by itself: nothing goes over the net.
- Test and pictures: node dev/tracks-test.js . [prefix] [check,soil,sap,shell,quartz,salt,lode,ember,path,dust,player]; PHONE=1 for the phones' ground.

## Cleaner menus (v3.18)
[gospel] (user, Dec 28): clean up the menus, research first; picked "All five screens" from the mockups (https://claude.ai/artifact/RH6U9jidRp4YLztfvbN1oP). Details not in the mockups are [slop].
- js/99-menus.js; its header has the rules. Keep it the last UI script: it sorts what the others put in the toolbar, the panels and the pause menu.
- Main screen: a new permanent chip or button needs a good reason. Materials show where they are spent, health only while hurt, View and Threat open a list (muPop).
- Toolbar: six buttons. Tools of any other file end up in a hidden box; what is placed comes from the build menu (BM_FAM, bmTool) and shows its card (muHold) instead of the bar.
- Build menu: touch selects, Place or a second tap takes; a mouse click takes at once. Number keys: family, heading, piece, as before; Structures is 9.
- Panels: framePanel, hqPanel and wrappers write HTML as before. muInfo sorts by heading (muTab); data-tab and data-foot choose a tab by hand. All tabs are in the page, the others hidden, and only changed parts are redrawn, so a list keeps its scroll. Drone panels are not touched.
- Problems: vmWhy(b) feeds the strip on top. Don't add a second line about power to framePanel.
- Tests: dev/menu-test.js, dev/ui-audit.js, dev/turn-test.js. ui-audit still reports the start card with Continue as too tall on small screens; it was before, too.

## Power cables as a tree, no hookups (v3.21)
[gospel] (user, Dec 28): "Remove power hookups from the game. Cables should now run from the Hammer or nearest Relay to the closest upper corner of frames needing power ... a branching tree of power cables from sources of power to the consuming frames being the 'leaves'." "Hammer" is read as the Anvil, the HQ. Reach is unchanged: HQ 34 m, relay 12 m (24 with a power cell).
- buildNets (js/21-gaps.js): the HQ and the relays are joined by the shortest cables without rings; every frame with a module that takes or gives power (pwNeeds, pwLeaf) hangs on the nearest one. Frames conduct nothing, so a frame no longer passes power to its neighbour or from relay to relay. A new module that needs power needs `pow` above 0, or a place in pwNeeds.
- F.power is always true now; b.npf > 0 says whether a frame has power.
- Reach is measured to the nearest edge of the footprint (pwRect, pwGapB); for a relay module from its slot, as before (pwGap). pwMust: frames that say "No power" when out of reach.
- [slop]: a frame with a relay in it needs no cable of its own; generators, sockets and batteries hang on the tree like machines, and a generator needs a relay (or the HQ) in reach to share; a drone's relay reaches frames without a visible cable, and is the last choice; when a nearer relay takes a frame over, its old cable just goes, without falling.
- Older games (pwAdopt, js/98-unpowered.js): hookups are taken out, 2 wire and 1 iron each go to the HQ. Where a hookup had passed power on and something would go dark, it becomes a relay. Blueprints lose theirs in bpLoad.
- The first cell of tx/icons.webp still shows the hookup; BM_ICON keeps its place. Its meshes stay unused in 31-textured-data.js and 59-wreck-data.js, its pictures are deleted.
- Test: node dev/cable-tree-test.js . [picture prefix] (replaces hookup-test.js).
- Failing before this change too: gases-test "nitrogen: 1.5 times as fast", load-test "no file lies there unused" (the wanderer files), sound-world-test "moving over the deck" and "inside the ship".

## Max speeds, brakes and moving bodies of drones (v3.22)
[gospel] (user, Dec 28): max speeds of 5 m/s per point of Desynced's, 12 m to reach them, 6 m to stop; "lots of bumping, swaying, acceleration & deceleration squat, and other secondary motion to give them character".
- Speeds: cwSpd(kind) in js/99-crew.js knows all 15 kinds, also those not in the game yet. A new kind takes v:cwSpd('porter').
- cwRoll drives in steps of at most 0.3 m and brakes for the end and for corners. What sets d.v=0 anywhere else doesn't stop a drone at once: js/99-ride.js lets it roll out over 6 m.
- cwRide(d, A, D) in js/99-ride.js: springs for the body (heave, pitch, roll) and for what hangs in the claws. A = the wheels' place, the result = the body's. A new kind needs a line in RIDE and must draw wheels, treads or feet with A, the rest with the result. Looks only.
- Cost for 24 drones, measured in Chromium with its CPU slowed 6 times as a stand-in for a phone: springs 0.37 ms a frame, cannon-es 3.9 ms, Rapier 2.7 ms (and 1.6 MB more to load), before any machine or belt is a collider.
- Known: at 20 m/s stopping in 6 m is 3.4 g, at 30 m/s it will be 7.7 g.
- Test: node dev/ride-test.js .

## Button flashes, standing drones, start sound (v3.25)
- [gospel] (user, Dec 28): "add button flashes to tell player click was successful". js/99-menus.js, .bfl in style.css: one listener for all buttons, nothing to do for new ones.
- A drone that nobody drives (cwRoll not called in a step) runs its speed down to 0 in js/99-ride.js. Before, what was left from rolling out stayed in d.v for ever, and the wheels and the motor sound with it.
- u_start (acStart, js/51-sound-actions.js) waits until the opening is over.
- Test: node dev/feedback-test.js .

## Small playtest fixes (v3.26)
[gospel] (user, Dec 30), from the playtest of v3.25.
- Automatic build queue (wbAuto, js/30-workbench.js): "Automatic but slow". A new ghost queues what all ghosts still lack; no limit on the queue; the bench is no faster. Clear stays cleared until the next new ghost. C still queues by hand. Since v3.69 a part that arrives another way is dropped from the queue.
- Number keys: 1 belts, 2 build menu, 3 blueprints, 4 frame, 5 wall, 6 router, 7 junction, 8 pipe, 9 belt motor, 0 structures. The wheel goes along the bar, with the belt row in its place.
- Minimap: 99-territory.js and 99-endings.js left the canvas in screen coordinates for whatever drew after them, the drones. A wrapper of minimap() that changes the transform has to restore it.
- beltBack (js/03-buildings.js): items on a belt, router or junction are given back by remove(). Whoever swaps one piece for another sets it.it to null first.
- Relay reach was 12 m already and is unchanged.
- Test: node dev/playtest-fixes-test.js .

## Pig at the Assembler, keys, fairer machines (v3.27)
[gospel] (user, Dec 30) unless marked.
- The Pig's recipe is also in REC (js/99-tier2.js). Keep REC in order, saves hold the index. A recipe of more than 14 parts gives its frame room for two loads [slop].
- Esc is always the menu (omShut closes what is open first), Alt frees the mouse and takes it back (altKey), P and Pause pause. Esc no longer ends a belt line or leaves the overhead view: right click and Q do.
- frameTakes: only what the next 2 crafts need (frameCraft). Frames with a Storage module are left out [slop].
- Furnace on Plates: both ores in turns (m.ck). Before, by the bigger pile, so a belt that kept iron topped up starved the copper.
- Presses in one frame no longer start on the same plates (rs in frameUpd); a waiting bar shows how many of the parts are there (pgVal).
- A frame that gets a relay of its own moves its cable there; it no longer tears (cbLive).
- Drones fetch liquid metal within CW.R of the HQ or in reach of the network; armed ones with rounds go near enemies too.
- Not reproduced: a press changed in one copy of a blueprint changing the other; "Ore nearby" standing still.

## Small signs (v3.28)
- Relay in hand: power tiles by the square metre (ptCells). Frames keep whole tiles: one metre in reach is enough for them.
- ghFull, ghA (js/32-textured.js): a ghost with all its parts pulses. bmSize (js/36-buildmenu.js): module sizes, the same limits as BKS.
- Relay lamp: green, slow yellow in a brownout, red at 3 a second without a link (not faster, for people sensitive to flashes).
- packWarn (js/99-crew.js), bpDrop (js/47-backpack.js), lowPlates (js/29-needs.js). Dropping and the plates hint are [slop] in how they work.
- Test: node dev/signs-test.js .

## Beacon colours (v3.30)
- BC, bcOf, bcRow in js/21-gaps.js; `bc` on the frame or the drone, saved with it and in blueprints. Lamp codes 4 to 9 of the textured shader (bcC) are these colours. Beacons now cast light (bcLight). Test: node dev/beacon-test.js .

## Glow for the next raid (v3.31)
- raidGlow in js/11-render.js, only for hotNests() and only while that fabricator is off the minimap. Test: node dev/raid-glow-test.js .

## Order of ghosts (v3.32)
- txDraw (js/32-textured.js) sorts ghost copies far to near over all models; the nearest TX_NEAR (80) first write their depth, so each shows one layer. Frames count as 2 m further. TXR.C: middle of each mesh. Test: node dev/ghost-order-test.js . [picture]

## Drones drive out of the Anvil (v3.33)
- cwOutRoll (js/99-crew.js) moves them during the opening (hamIntro calls it with its own clock); d._away = still inside, not drawn. Skipping puts them outside. Test: node dev/roll-out-test.js . [picture prefix]

## The Anvil's ports work both ways (v3.34)
- js/99-hq-ports.js: HQO.p (setting per port), HQO.q (on its way out), HQO.o (went out by belt; coming back it doesn't count for the tier again). Co-op: NT_W.hqo, message hp2. Panel tab Ports. Test: node dev/hq-ports-test.js . [picture]

## v3.35: every module picks its own product
- User: "each module picks its own product", "they should not have a default setting and warn they need assignment" [gospel]. m.mk (js/19-frames.js, top): item for furnace and press, REC number for the assembler, null = nothing picked (stands still), missing = built before v3.35, follows b.fu, b.pr, b.ar. Always read through mRec(b,m), mOut(b,m), mPlates(b,m), mUnset(b,m); never b.fu, b.pr or b.ar. New modules: spread mkNew(k). The Droneworks uses mk null the same way, but its kind stays in b.dw.
- Warnings [slop]: toast when welded, amber lines in the panel, words over the frame within 45 m, slow yellow blink on the module.
- A product another module in the same frame uses: 2 crafts' worth stays in before the ports send it on [slop].
- Blueprints carry the pick as the 4th entry of a module. Test: node dev/product-test.js .

## v3.36: plan modules inside ghost frames
- User note 20 [gospel]. modCandidate, the lift part and tutLay no longer refuse a ghost frame; the rest worked already, as pasted blueprints are ghost frames with ghost modules. The ghost's panel lists what is planned and lets you pick products. Test: node dev/plan-test.js .

## v3.37: the opening keeps time with its sounds
- User: the Hammer goes silent near landing, a bug [gospel]. Cause: a step of the game is .05 s at most, so under 20 fps the picture fell behind while the sounds ran on, and i_come (6.8 s) ended before touchdown. dtLag (js/15-loop.js) holds what was left out, up to .5 s a picture; flights with intro add it. A freeze longer than .5 s still delays the picture. Test: node dev/opening-clock-test.js .

## v3.38: alert tray
- User, Dec 30: "make absolutely sure the player knows when a node is running out"; mockup approved, "Collapse it until tapped" [gospel]. js/99-alerts.js: alOre, alRaid, alPower, alIdle each push {k, lv, red, ic, x, y, h, s}, once a second (alTick). A closed alert comes back only with a higher lv, or after its cause was gone. It never opens by itself.
- Limits in ALR are [slop]: ore at 30 and 5 minutes, two minutes of standing still, 20 s without ammo. Machines stopped by a full storage are left out on purpose.
- A new kind of alert: one more function in alTick. Placed by uiPlace. Test: node dev/alerts-test.js . ; ui-audit steps 5b and 5c.

## v3.39: tipping a module
- User asked how to tip a module [gospel]; hint and button only show for what can be tipped: modTips (js/27-shapes.js). The hold card's Flip button is called Tip then. Test for v3.39 to v3.43: node dev/batch-test.js .

## v3.40: future power range
- User note 22 [gospel]. pwFuture (js/69-power-range.js) lists the relays in hand that would link; blue markers and blue tiles (state 3 in 91-power-tiles.js) show what they would add.

## v3.41: liquid metal follows slopes
- User's screenshot note [gospel]. Loose pieces of the foe shader (iC.y < 0) lying on the ground take the height under each corner; flat sprites (mode fl) tilt with the land.

## v3.42: the arm always runs off screen
- User's screenshot note [gospel]. js/43-zapper.js: rings go to the end of the curve, and its end moves out with the screen's width.

## v3.43: items slide through routers
- User [gospel]: items should move in and out, not disappear and reappear. Drawing only: spPos, spOut, spGive (js/03-buildings.js); _rt on the belt that got the item.

## v3.44: heat on ore, flickering frames, right-click
- All [gospel] (user's playtest notes 4b, 19, 9). Mined ore keeps blue spots that cool in 5 s ([slop]: size, time, colour): MF.ht, mfHeat, mfHeatDraw in js/75-flashes.js, drawn with the dust picture.
- Frames: the outer face of the eight splice plates lay in one plane with the brace under it. The braces are now 6 mm lower, in the frame and its three roof tiles (data files only, not in the Blender model). After a new bake of either run `node dev/flush-faces.js fix`.
- The browser's menu only opens in text fields (js/14-input.js). Custom cursor: needs art.
- Test: dev/batch-test.js sections 6 and 7 (7 is a picture of a frame).

## v3.45: turrets turn and their shots fly
- User approved the plan (Dec 31) [gospel]: turning speed, shots with flight time that aim ahead, arc towers undodgeable, raids about as hard as before. Numbers [slop]: TUR.gun and TUR.hq turn (rad/s) and v (m/s); damage 45 to 50 and 14 to 16 makes up for the misses.
- js/99-shots.js: gsLead (where to aim), gsFire, gsStep (in step(): speeds of enemies e._vx/_vy, flight, hits). gun() (js/03-buildings.js) only turns and fires; a shot hurts the first enemy it meets, with src gun or pierce. The streak and the sparks follow the shot (mfShot, mfLand in js/75-flashes.js).
- New guns: call gun() or gsFire(), never hurt() from afar, or nothing can dodge them.
- Test: node dev/shots-test.js . [rounds] [picture.jpg]; it also fights raids with the old aimbot next to the new guns. TUNE='TUR.gun.v=60' tries other numbers.

## v3.46: dodging
- [gospel] (Dec 31): dodgers dodge anything they can get away with; found by chance, paid with Threat. Gene 20, dodge (js/88-grow.js), price 'dodging' in evParts, code dgWatch, dgGo at the end of js/99-shots.js. Reaction time, dart and rest are [slop], in DG.
- Lightning can't be dodged. The Zapper and flames are only dodged after the first hit. Nobody dodges while biting.
- A NEW GENE goes at the end of GENES and evFix must learn the old length: free parts come right after the genes, so the length alone tells which version a design is from. Works until (new - old) is a multiple of 8.
- Test: node dev/shots-test.js .

## v3.47: saving up for giants
- [gospel] (Dec 31): giants come from Threat saved over several skipped raids; no limit to size; "It's quiet. Too quiet." and the Threat bar overloading; only real Threat is spent. All in js/85-saving.js (its header explains it). [slop]: one fabricator saves at a time, 3 to 4 raids, 1 chance in 5 after a raid from the fourth on, more or less by how well its giants did; destroying it destroys the pot.
- startWave() buys through suRaid(). TH.raid (and so your best) counts what really came. An empty raid has no siren.
- Size gene: no upper limit for walkers; flyers stay at 1, because their height is fixed. Beyond 3.4 times a first crawler each step costs more (evParts). The body grid grows with the size (88-grow.js).
- Giants still walk and bite like big normal enemies: stomping, breaking apart and carcasses are not built.
- In the test world (?built) SU.p is 0, so raids are regular. Test: node dev/saving-test.js . [picture prefix].

## v3.48: game over
- [gospel]: the run ends when the Anvil falls, final Threat is the score, the save is deleted (Dec 28); no leaderboard or list of best runs, too early (Dec 31). lose() in js/05-sim.js, svDrop() in js/78-save.js (only the save of this same world, never a guest's own). [slop]: the card, a warning at 40% (js/29-needs.js).
- Test: node dev/gameover-test.js . [picture].

## v3.49: the user's enemy sheets
- User (Dec 31): "put this into a spreadsheet that I can modify on my own that the game draws from." balance/enemy_traits.csv (a row per trait, a column per effect, every column works for every trait) and balance/enemy_rules.csv. js/84-enemy-sheet.js reads them at every start, checks each cell and keeps the built-in number for a bad one; the welcome card names it (#esbad).
- RULE: the numbers in balance/ are the user's. Never overwrite them. A new trait needs its row in the CSV and in the copy in 84-enemy-sheet.js, an entry in evHas and one in EV_PR (85-evolve.js).
- The numbers equal v3.48 (4,000 random designs compared, speed and reach within 0.04 %). If a test about balance fails, look first whether the user changed a number. Test: node dev/sheet-test.js .

## v3.50: climbing, and the combat visor
- Visor [gospel] (user's playtest note 11): "highlights enemies nearby, stats when pointed at". [slop]: it is part of the Rangefinder, which did the first half already, so no new art. grStats, grCard in js/99-gear.js; not in the overhead view.
- Climbing [gospel] (Dec 31): over walls and cliffs, by chance, paid with Threat; the higher, the longer they are slow. Spiked wall tops: later, need art. js/99-climb.js, its header explains it. Gene 21, climb; row "Climbing" in the traits sheet, "Climbing speed" and "Climbing speed gained" in the rules sheet.
- evFix now works for any number of genes missing (less than 8), no longer only one. New genes still go at the END.
- How high an enemy's middle is: eH(e), never EH[e.t], or climbers are aimed at where they aren't.
- Cliffs: climbers go up the outside of the rock models (clFace reads their shape); walking on the height map would hide them inside the rock. Table mountains out in the regions are not climbed.
- Guards don't climb. Machines are not climbed, only walls.
- Test: node dev/climb-test.js . [picture prefix].

## v3.51: the user's stats sheet
- User (Dec 31): "create another spreadsheet that is editable and the game draws from, that lists all gameplay stats for buildings, drones, players etc". balance/game_stats.csv, a number or a cost a row (Group, Thing, Stat, Value, Unit, Built-in). js/99-stats-sheet.js lists what can be edited (GT.L) and puts the values in place before the game starts; bad cells keep the built-in number and are named on the welcome card (#gsbad). A changed number is added to the description of its module or building.
- RULE: the Value column is the user's. Never change it. After adding a module, recipe, drone, piece of equipment or a stat line: node dev/stats-sheet.js . (adds rows, keeps values).
- RULE: numbers that were typed in several places now live in BAL (js/00-core.js): player, Anvil, drill, furnace, drawer, generator, battery, Mender. Use BAL.x; a module's power is MOD[k].pow, its health modMax. RELAY_R, HQ_R and BS can change before the game starts, so don't copy them into constants at load.
- Not in the sheet: Threat and raids, land generation, shapes of modules. Test: node dev/stats-sheet-test.js .

## v3.52: backpack by hand, recipe prices, ships on the minimap
- User's playtest batch of Dec 31 [gospel]; how each works is [slop]. Test: dev/pack-test.js.
- Backpack (js/47-backpack.js): opening it frees the mouse. A click drops one stack, a drag takes all you carry of the kind: into a machine (bpInto, bpFits: only what it uses, more than the 2 crafts a belt brings), onto its open panel, the HQ, or the ground. Heaps you dropped stay down until you were 4 m away (BP.no, bpLeft).
- Recipe buttons of assemblers and presses show their prices (pr in mkRows). Searched and unsearched ruins on the minimap (js/99-ruins.js). Artifacts and ship parts come first in the HQ's stock, with a message where they belong (ruStored).
- Cliffs: a second piece under each upper step that hangs over (clChunk).
- "Defenders at crash sites are invisible" was NOT reproduced: guards at the Hammer drew at every Threat and after loading. foeAdd now draws a drop for any enemy whose body is missing.
- Tier goals count only what belts bring to the HQ, on purpose since the parts rework; the goal line now says so.

## v3.60: the speed ladder: legs and treads
- [gospel] (user, Dec 28 and Jan 1): 10 m/s drones walk, 15 m/s run on treads, 20 and up on wheels; the looks (Dwarf on two legs, Pig on two shoes swung by cranks, Imp on two three-cornered treads, Journeyman light like a Mars rover), and claws behind shutters for the older drones too. [slop]: all movement.
- js/99-ladder.js draws rover, imp, pig, journ and salam (LGT: mounts, feet or treads of each). lgFeet: two feet planted in the world, prints and dust where they come down (TK_K foot:1); lgLeg the Dwarf's three links; lgShoe the Pig's discs, rods and shoe; lgTail: the Imp carries what it holds over its head, empty the tail is in. Claws are t3Claws (99-tier3.js); a mount's 4th entry is where it reaches: right, forward, up.
- Gone: js/99-crew-data.js, tx/rover_*, cwPut, cwPutImp, t2Draw. 99-imp-data.js stays for the claw of all drones, 99-tier2-data.js for the Salamander's wheels.
- Decks moved (BK_AT), springs (RIDE) and tracks (TK_K) follow the new bodies.
- Tests: dev/ladder-test.js; pictures: dev/ladder-shots.js out [kinds] [walk [m/s]].

## v3.53: six tier 3 drones
- Porter, Ram, Mule, Golem, Pilot, Overseer, built in the Droneworks from tier 3 on (DWK.tier, wkLock). [gospel] (user, Dec 28): the looks, the Golem as a crab, the speeds, claws on tentacles behind shutters. Health, claws, recipes and the rest accepted "for playtesting". [slop]: tier lock, turning, all movement. The Tinker is missing: it waits for its legs (`tnl` on the picker).
- js/99-tier3.js: kinds, T3 (wheels, mounts, lamp of each), t3Claw (one claw; d._cu per mount: -1 shut, 0 holding at its mount, 1 out), t3Feet (the Golem's six feet: planted in the world, two groups of three, they make their own prints and dust, TK_K.golem.foot), t3Tread, the Mule's three carts (d._bd is the bend). Data and pictures come after the start (txLateJs); always ask txOK.
- Backs: Porter, Ram (also a small one), Overseer medium, Pilot small, Golem large (up to 8 blocks), Mule none. bkWho(k) names who can carry a module. New on a Golem, each doing what it does in a frame: furnace (ore to plates on a Route; not steel or resin), generator core (4 coal aboard, charges its drone where no power reaches it), arc emitter (armed, no rounds; draws its 20 MW only with enemies near). Condenser and air separator do nothing there, no pipe reaches a drone. All [slop].
- Their rows are in balance/game_stats.csv.
- Tests: dev/tier3-test.js; works-test builds all nine. Known: backs-work-test's "press" line already failed in v3.52.

## v3.54: the tier goal says that only belts count
- [gospel] (user, Jan 1): "Belts only for tier goal, but that must be said". Said in the goal line, in the HQ's Craft tab and in the tutorial's Next goal step. Test: dev/pack-test.js.

## v3.55: what fabricators have not spent
- [gospel] (Dec 31, Jan 1): the Tide is stronger further out, out of the Threat rules; attacking a fabricator calls a wave, paid with all it has, and its neighbours spend some of theirs. All numbers [slop], five new rows in balance/enemy_rules.csv.
- thCalc no longer counts a machine more the further out it stands (RAID.far is gone). A rich fabricator adds part of its savings to its raid instead, and SU.out carries that into the raid's Threat.
- js/99-hoard.js, its header explains it. hoGet(n) = what one has, hoPay(n, x) = it spends x. Anything a fabricator sends must be paid that way; use hoBuy and hoOut for guards.
- One that was saving for a giant spends the pot on the wave too.
- Tests: node dev/hoard-test.js .

## v3.56: the mouse cursor
- [gospel] (user, Jan 1): the armour arrow "as a hologram", always blue. style.css `--cu` (at rest) and `--cd` (dragging: backpack, big map, sliders); use these two for any new cursor. Hotspot 2 1. Overhead mode still hides it. Sources: models/cursor.

## v3.57: the Tinker
- Legs [gospel] (user, Jan 1, picker `tnl`): "Option B but lose the decorative arms on the ring". Built in the Droneworks from tier 3. Claws and legs were turned apart so that they don't cross ([slop], shown to the user).
- js/99-tier3.js: T3[k].legs is the leg plan (T3_L Golem, T3_LT Tinker: links, feet, step, print); t3Feet and t3Leg take it. The Tinker has a third link (e) and steps with crosswise pairs. Its ring turns while the module under it works. Data js/99-tier3c-data.js, pictures tx/tier3v_*, letter V of run_all.py (1024 px).
- "Works 3 times faster": CWT.tinker.x, used by cwX in frameUpd (stand-in frames, b.dr), bkHeal and bkGun. On its one-block deck only the Mender gains from it today (15 health a second).
- Shadows of the Golem and Tinker (tx/fx_shade_*): the dark dots of their feet were painted out after the bake, because the feet move and the picture does not. Do it again after a new bake.

## v3.59: families that split, two memories, levels
- [gospel] (user, Jan 1): no limit on families per fabricator, they split by themselves upon varied successes when the population allows; no fixed numbers, emergent systems; dual-channel evolution; everything evolves, no roles; traits smooth, shown as levels 1 to 6. The rest is [slop].
- What killed us: every enemy counts the fire spent on it by weapon (evFire, shots that missed it too: gsMiss), a design keeps Threat lost and fire taken per weapon (o.K). evGuess favours designs whose like took more fire per Threat from the weapons that kill their like. The fixed bonus for plates against guns and spikes against arcs is GONE: don't bring it back, no trait is named as an answer anywhere. v.mem is no longer used.
- Families: evPick gives each bit of Threat to the design that promises most, less the more its like already got. evRoom = how many fills there are: EV.kinds at 100 Threat, with the root of Threat. Mating is among the like (evMate), and small families get children too (c.p). q.w = part of the Threat, q.f = family; e.grp = the family of an enemy, packs keep to it.
- On paper: 2 families at 12 Threat, 5 at 100, 12 at 400, 19 at 1000; after 14 raids 1.4 to 1.6 times the fire per Threat. Against guns they mostly get bigger, sometimes plated. A body takes 0.12 s and 0.4 MB.
- Levels: evAmt, evLv, evMean in js/85-evolve.js; in the raid messages and the Rangefinder. Packs are left out of the messages on purpose.
- To try numbers: node dev/evolve-lab.js . gun 24 6 30 "EV.kill=1".

## v3.60: drone wrecks
- User (Dec 31): "What happens when drones die? I think i want them to be fixable wrecks like frames"; card (Jan 1): "Tow it home first: another drone drags the wreck to the Anvil, where it is repaired for half its parts. Slower, but you never go out yourself." Everything else is [slop] and listed at the top of js/99-drone-wrecks.js.
- CW.W is the list of wrecks. A dead drone goes there from cwStep through cwWreck (99-crew.js). Job 'tow' (wkTow) in cwJob; d._tow = the wreck on its hose, cwT then gives the pace of its team: P/(P+W) by size (wkSize, the blocks of the decks), [gospel] (user, Jan 1): "speed should be affected by relative size (slot size?) and several can team up if available". w.by leads, w.hs help (wkHelp, wkSide), three at most. wkPull lets the wreck follow the crumbs of its tower's way. wkMend repairs beside the HQ.
- Drawing: a wreck is drawn by its kind's own CW_DR as a drone without charge; while that runs, txPut is swapped for one that puts soot on everything (lampS 10 and up, the shader's damage). cwRide tilts it. A NEW KIND needs nothing, except by (and cart) in its table, for the length of the hose.
- The claw that pulls: cwTowAt picks the mount that looks most at the wreck; t3Claws and lgTail send that one there.
- Saved as SV_W.cww; co-op NT_W.cww (wkNet): while towed only the place where it began is sent, the guest drags it along itself.
- Test: node dev/drone-wrecks-test.js . [picture prefix] [kinds]

## v3.61: what the Tide values
- [gospel] (card, Jan 1): the user's ranking, Anvil 100, drones 50, buildings 25, you 10, closeness 20; five rows in balance/enemy_rules.csv, in the code EVW as multiples of a building. Assists (15) wait for the radar ping. An end counts as 25 damage more for a building, 50 for a drone [slop].
- Enemies still only hurt drones they touch; none goes looking for them yet.
- Retreating [gospel] (card, Jan 1): gene 22, flee; js/99-flee.js, its header explains it. Row "Retreating" in the traits sheet. It walks back along its own marks, so walls built since may shut the way: then it fights on. Test: node dev/flee-test.js .

## v3.62: hunting drones, fleeing drones, healing
- [gospel] (user, Jan 1): "Yes, and unarmed drones flee (armed ones engage and try to maintain range)". js/99-hunt.js, its header explains it. Enemies get 'drones' as one more taste (EV_APP); flyers only hurt drones if they have it. All distances [slop].
- Unarmed: home if the way is clear, else the best of 16 directions away. A drone under your orders only when an enemy is within 10 m; after that it goes on with its order. Charge, rounds and orders come first as before.
- Armed: backs off when an enemy is closer than 3/4 of its best distance (17 m for the Gun mount), still shooting.
- Healing [gospel] (card, Jan 1: "Themselves and others"): gene 23, heal; js/99-heal.js. Row "Healing" in the traits sheet, five "Healing" rows in the rules sheet, which need their limits in ES.S (84-enemy-sheet.js) or the sheet fails to load. One on its way home that is well again turns round.
- Test: node dev/hunt-test.js . Without ?built, which turns the drones off.

## v3.70: the Hammer's landing gear
- Look B of three (models/hq/options/gear.py), picked by the user [gospel]. js/99-hammer-gear.js moves it: a pose's `g` is 0 folded to 1 down. The opening and the pick-up set it; a pose without `g` has its doors shut.
- HAM_CORN and HAM_HINGE must match gear.py (CORN) and what game.py prints as "RES hinges". Every part is drawn by txPut; new letters go in HAM_GEAR, which the space part needs too (js/99-mothership.js keys).
- Down, the shoes hang .45 m lower than the Anvil's floor and the rods give way on the ground (hamLeg, sink).
- round3.py finish(): the exact cutter sometimes leaves the cutting block in place. It is now also caught when the block hangs below the hull.

## Power connectors on the Anvil's corners (v3.64)
- [gospel] (user, Dec 28): "power connectors on each corner of Anvil"; picked look A, the insulator post (Jan 1): "but only extends up when connected, otherwise retracts inside"; no lids, its own cap plugs the hole (card, Jan 1). [slop]: speed (1.1 s), the door sound.
- js/83-hqplug.js draws base and post on the four corners (one mesh set, mirrored) and moves HPL.t (0 sunk, 1 up). A loaded game starts with the right ones up. Looks only, nothing saved or synced: every player works it out from the cables.
- js/82-cables.js: a cable of the HQ starts at the corner on the side it goes to (hqCorner), at one of eight sockets (hqPlug), and rides up with the post. HQ_PLUG holds the places. Reach is still measured from the middle of the HQ.
- The post sinks into the solid end blocks of the hull, not into the bay. In the opening they are down (mshAnvil).
- Model and bake: models/hqplug. anvil_live.py there rebuilds the Anvil in Blender as the game draws it.
- Test: node dev/cable-tree-test.js . [picture prefix] (pictures 5 to 7).

## v3.65: the combat visor drops over your eyes
- [gospel] (user, Jan 1): "combat visor drops on automatically when engaging enemies in combat, with visuals (glass dropping down over eyes, red lights on zapper)"; look A, drop plate, picked on a card. [slop]: it comes with the Rangefinder; what counts as a fight; the sounds (old ones, faster).
- js/99-visor.js, its header explains it. Nine pictures tx/visor1-9.webp, drawn on their own canvas #vis between the world and the HUD, only when something changes. models/visor: visor.py (kit), looks.py (A, B and C), frames.sh. The lip rests on the toolbar (vsLip).
- ZP.red turns the Zapper's lights red (43-zapper.js). Test: node dev/visor-test.js . [picture prefix]
- js/99-moods.js is live since v3.74, see there.

## v3.67: the module pole
- [gospel] (user, Dec 30): a standalone pole of 1 x 1 m for one single-block module, for long power lines without dozens of relay frames, dragged out in a row. Look: "Pole a, but twice as tall, retain girth" (Jan 1), so the slot is 4 m up. [slop]: 2 rods and 1 iron plate, 80 health, one every 12 m (the relay's reach in the stats sheet), a relay goes up with it unless E, R or Rotate picks another module or none, at most 24 in one drag.
- js/99-pole.js; its header explains the code. In the build menu under Frames. A pole is a frame (FR.mpole, mods) that stands in a lane like a belt (BELTY, LG), its x and y are halves of a tile. So BELTY[b.t] with b.mods is a pole: code about moving items asks BELTY[b.t]&&!b.mods, code about what stands in a lane just BELTY[b.t].
- A drag that begins at a relay, on a pole or in a frame, carries its line on. Each pole stands as far along as the relay reaches and steps aside where something is in the way (plRow). Nothing is built before you let go; right-click or another tool cancels.
- Poles stand on the ground only, not on upper floors. Belts fit beside one in the same tile, raised belts pass over it from 5 m.
- A relay up there does not rise (99-popup.js): it has no frame to rise out of.
- Model: models/pole (README). Test: node dev/pole-test.js . [picture prefix].
- Mesh zero is 2 m above the ground (plMx, pole_pack.py): a corner holds 4 m at most either way. Look out for the names of js/01-plateau.js (plMake, plErr, plCross): they begin with pl too.

## v3.72: relays reach twice as far
- [gospel] (user, Jan 1): "Double relay range". 12 m became 24 m, in balance/game_stats.csv (the value the game reads) and RELAY_R (js/21-gaps.js). A power cell still doubles it: 48 m. It holds for relays in frames, on poles and on drones, and a dragged pole line puts one pole every 24 m. The HQ's 34 m is unchanged.
- The tests take their distances from RELAY_R where they can. Older notes above still say 12 m.
