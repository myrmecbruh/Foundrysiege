# Player drone and Drone bay

Three looks, all [slop]: A twin-duct gunship (in the game until v2.37), B one great ring round a tank, C flat beetle with four ducts.

Second round (user, Dec 24: "tri-copter with folding hybrid landing gear/pickup claw (no suction cup)", bay B, "face smoothing"): D orange-peel grab, E talons, F ladles, on the picker as `drone2` A, B, C. The user picked D, in the game since v2.38 with the bay of B. Stills: `designs=drone.py extra=drone_look.py tri=1 looks=D,E,F`. Turned shapes have at least 24 sides and `shade()` keeps only edges over 32 degrees sharp.

1. `scripts/drone.py` builds the pieces (body, duct, rot, probe, liq, bay, bay1). `python3 -W ignore -I scripts/zt.py -- key=val…` with `whole=1` also gives the drone on its bay and the drone alone.
2. `scripts/drone_bake.py`, `drone_pack.py` in Blender, then `make_drone.ps1` (runs `drone.jsx` in Photoshop).
3. Results (in out_D): `97-drones-data.js` to js/, `drone_c/n/m.jpg` to tx/. Redraw `tx/icons.webp` with `dev/icons.mjs`.
4. Shadow: `scripts/drone_shade.py`, then `models/enemy_fx/fx_shadow.jsx`, to `tx/fx_shade_drone.png`.

To put another look in the game: bake it with its letter, and change `DR_P` in js/97-drones.js to that look's SPEC (places of the ducts and the probe).

## Ground drone (user, Dec 25: "Desynced style")

`scripts/walker.py` holds three looks, on the picker as `walker` A mule, B crab, C rover: `designs=walker.py extra=walker_look.py looks=A,B,C views= m=` gives stills of each, empty (`walk`) and with a battery and goods (`load`). Pieces are drawn at their joints, ready to be moved by the game. Waiting for a pick, not baked, not in the game.

Picked: C, the Rover (in the game since v2.75). `scripts/rover.py` is its low poly version, `run_all.py R` bakes and packs it (body, two arms, wheel, and a simple shape of each for far away), `make_shadow.ps1` finishes the shadow in Photoshop. Results: js/99-crew-data.js, tx/rover_c/n/m.jpg, tx/fx_shade_rover.png. The workbench picture tx/rover.webp is walker_look.py's `walkC_f.png`, cropped to 96 px.
## Imp

`scripts/imp.py` holds three looks of the Imp (A scorpion, B hopper, C pup), on the picker as `imp`: `designs=imp.py extra=walker_look.py looks=A views= m= px=560 spp=16 dn=1`. Its `skin`, `hoop`, `horn` and `claw_` make lofted shells with drawn trim; reuse them for the other drones. Picked by the user (Dec 26): A, the scorpion.

`scripts/imp_game.py` is its low poly version, cut into body, wheel, three tail links, claw and finger, and a simple shape for far away. `run_all.py I` on the PC bakes, packs and finishes it, shadow included. Results (out_I): js/99-imp-data.js, tx/imp_c/n/m.jpg, tx/fx_shade_imp.png. tx/imp.webp is walker_look.py's still of `whole=1`, cropped to 96 px. Pictures in the game: dev/imp-shots.js.

## Tier 2 (Dec 26, waiting for picks)

`scripts/tier2.py` holds three looks each of the Salamander, Journeyman and Pig, `scripts/works.py` three of the Droneworks that builds them; on the picker as `salam`, `journ`, `pig`, `works` (pics39.json). Reuse `arm`, `wheel3`, `track`, `slot`, `fender` and `flame` for the tier 3 drones.

Second round (user, Dec 26): the shape of the Droneworks was drawn by the user (2 wide, 3 long below, 4 long above, so its front hangs over the gate): `scripts/works2.py`, stills with works_look.py and `low=1`. Journeyman A is picked. Salamander "Option B but trike" and Pig "Tank treads but no face": `scripts/tier2b.py`. On the picker as `works2`, `salam2`, `pig2` (pics40.json).

`scripts/tier2_game.py` is the game version of the tier 2 drones (Salamander, Journeyman, Pig; looks from tier2.py and tier2b.py): bodies, wheels, a tread link, the two links every arm is made of, and simple versions for far away, all on one set of pictures. `run_all.py S` on the PC bakes, packs and finishes it with the three shadows. Results (out_S): js/99-tier2-data.js, tx/tier2_c/n/m.jpg (from drone_c/n/m.jpg), tx/fx_shade_salam/journ/pig.png. Their claws are the Imp's. tx/salam.webp and so on are walker_look.py's stills of `whole=s`, `j`, `p`. Drawn by js/99-tier2.js; pictures in the game: dev/tier2-shots.js.

## Tier 3 on the ground (Dec 28, picked)

`scripts/tier3.py` holds three looks each of the Porter, Ram, Mule, Golem, Pilot, Tinker and Overseer, on the picker as `porter`, `ram`, `mule`, `golem`, `pilot`, `tinker`, `overseer` (pics-porter.json and so on). The game versions are in tier3_game.py (below). The modules on their backs are the game's own models: pass `set=` the path of battletech_chosen_set.blend (project files). `deck` draws a clamp deck for a small, medium or large slot (`SM`, `MD`, `LG` = half its width in dm: 1.75, 2.7, 3.7), `leg` a walking leg, `tread` a tread of any outline, `screw` a mud screw, `coil` a curled horn, `cog` an open gear, `tool` a thin service arm.

In the game since v3.53, all but the Tinker: `run_all.py T` (Porter, Ram, Mule, shutters, hose) and `run_all.py U` (Golem, Pilot, Overseer) on the PC, a few minutes each, without the Blender add-on. Results: js/99-tier3-data.js and js/99-tier3b-data.js, tx/tier3t_* and tx/tier3u_* (from drone_c/n/m.jpg), tx/fx_shade_*.png. tx/porter.webp and so on are cropped from the cloud stills of `whole=por` st=i. Drawn by js/99-tier3.js.

Picked by the user (Dec 28): Porter A, Ram B, Mule C, Golem B, Pilot A, Tinker C, Overseer B.

## Claws on retracting tentacles (Dec 28, picked: D)

User: "I think we need them to be on retracting tentacles that suck into the mounts when idle or holding. Show me 6 options on the mule". `scripts/tentacle.py` holds the six (A side ports, B top cups, C winches, D shutters, E cargo wells, F trumpets), each idle, holding and reaching; on the picker as `claw`.

Picked by the user (Dec 28, "Just do D"): D, shutters in a smooth hull with a braided hose behind each. `scripts/tier3t.py` puts them on the seven picked tier 3 drones (`MT` = the mounts of each), `scripts/tier3_game.py` is the game version of all seven (bodies, wheels, the Golem's legs, the Tinker's ring and turning forks, shutter, blade, hose, simple versions for far away; `whole=por st=ihr` puts one together). The Tinker's wheels stand on turning forks, since wheels fixed to the arms could not all roll forward. Waiting for the user's yes to the pictures; not baked, not in the game.

Changed on Dec 28 after the user asked to "check for clipping on claw ports like Pilot": the hull came up through nearly every port. The mounts in `MT` (tier3t.py) and in `ten_d` moved clear of decks, struts and each other, and `cut` (tentacle.py) opens the hull behind each one. The Golem is redesigned after the user's crab sketch: `gol_d` in tier3.py (a deep bowl, two clusters of four ports in front, six arched legs). Both approved (Dec 28, 17:50). The light Golem in `tier3_game.py` is done: `gbody` holds the hip barrels, `gthigh` (3.4 dm) and `gshin` (9.15 dm, tip included) are two links placed by `knee`; the foot points at 0. Nothing here is baked with the new ports yet. Next, after Jan 1: the Tinker on legs (strict ladder: 10 m/s legs, 15 treads, 20 and up wheels), then bake T and U and write js/99-tier3.js.

## The strict ladder: legs and treads (Jan 1)

User (Dec 28): "strict ladder": 10 m/s drones walk, 15 m/s run on treads, 20 and up on wheels. `scripts/ladder.py` holds three looks each: `dwl` Dwarf, `pgl` Pig and `tnl` Tinker on legs, `imt` Imp and `jot` Journeyman on treads, all with the picked shutter claws. On the picker under those keys (pics-legs.json, pics-treads.json). Picked (Jan 1): Dwarf B, Imp A; Pig "Option B but lose the center pylon thing" (`pgl_d`); Journeyman "A but Lighter like mars rover rather than a tank" (`jot_d`), then crosswise with both slots side by side, lower, on a low chassis between the treads (`jot_g`, his pick B); the Tinker is made with tier 3. `sll_a` is the Salamander with the new claws. Game version: `scripts/ladder_game.py`, one set for these five; on the PC `run_all.py L`, results in out_L: 99-ladder-data.js to js/, drone_c/n/m.jpg to tx/ladder_*, fx_shade_*.png to tx/. It prints mounts, tread lines and leg lengths (RES LD), which js/99-ladder.js holds as numbers. Icons: stills of `whole=dw,pg,jy,sa` and of imtlA, 96 px. `limb` draws a leg of any number of links, `port` cuts and fills a claw mount, `works_ring` is the Tinker's toothed ring.

**The Tinker (letter V).** Legs picked by the user on Jan 1 (`tnl`, "Option B but lose the decorative arms on the ring"): `tnl_b` in `scripts/ladder.py`. The light version is `tbody tring thip tshin tfoot tsole` in tier3_game.py; `run_all.py V` bakes it at 1024 px, packs js/99-tier3c-data.js and makes the pictures (tx/tier3v_*) and its shadow (tx/fx_shade_tinker.png).

## Eyes show the tier (Jan 2)

User (Jan 2): "drones: number of eyes indicate tier". `eyes_n` in imp.py sets one, two side by side or three in a triangle on one plate. Dwarf: one wide eye (`eyes1`); Pig and Salamander: two; all of tier 3: three; the Imp and the Journeyman already fitted. The Overseer's ring on top is dark now and the Tinker's eyes sit on its front post, so that the count is clear. Needs new bakes of the letters L, T, U and V once the user has said yes to the picture.

Then (user): "6 tiers, unique eye configurations (and sometimes shapes) for each drone (dwarf, imp, journeyman, pilot, porter, mule already okay)", "put journeyman eyes on opposite ends of the body", "replace antennae on Imp with two little bump knobs, like cute dull horns", "a flexible antenna on the back of each drone with a light at the tip" (green in the network, yellow on battery, red dead). Tiers [slop], so that eyes and tier agree: 1 Imp, Dwarf; 2 Salamander, Journeyman, Pig, Pilot; 3 Porter, Ram, Moth; 4 Mule, Tinker; 5 Golem, Knocker; 6 Overseer, Gremlin. `eyes_p`, `eye_o`, `knobs_` in imp.py, `eyes3_` in drone.py; antenna: `antfoot`, `anttip`, `ANT` (places; heights printed as RES ANT) in tier3_game.py. Stills: whole=..., tip=ok|low|dead; the Moth: tri=1 looks=D ant=1. In the game the whip and the tip are to be pieces of their own, bent and coloured there. To bake: D, L, T, U, V. The Ram's body is being redesigned elsewhere.

Eye shapes (user, Jan 2, 16:26): "salamander eyes were better before, i meant to say preserve them. i meant try shapes other than circles on some". So the Salamander keeps two round ones; Pig two half-moons, Moth three hexagons, Tinker four diamonds, Golem five slits, Overseer six wedges (`eye_s` with any convex outline). After a D bake the steel pass of models/surface_maps/scripts must run on tx/drone_n.jpg again.
