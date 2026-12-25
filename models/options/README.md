Options B and C for the looks of the pipe, heat and gas modules (v2.13 to v2.19) and the belt items since v2.02, for the page "Foundry Siege model picker". Option A is what the game has.
scripts/opt_mods.py: modules, pipes, bottles, tanks, power cells, rounds. scripts/opt_items.py: steel, region materials, parts. scripts/opt_look.py renders front and back (Cycles, no graphics card needed):
python zt.py -- extra=opt_look.py views=st designs=opt_mods.py out=/folder (with the pip package bpy). For the option A pictures: designs=../../gases/scripts/gases.py ren=m_burn:burn_A,...
These are drafts to choose from: not unwrapped, not baked, moving parts not split off.

Picked on Dec 24 and built into the game's own sources (pipes/scripts/fluid.py, bottles/scripts/bottles.py, gases/scripts/gases.py, region_items/scripts/mats.py). Those now hold the picked looks, so the first option A pictures can only be drawn again from the history before v2.37.
Second round (turbine, healing armour, salt): scripts/opt2_mods.py and scripts/opt2_salt.py.
Picked Dec 24: turb2 A (wheel visible in the drum), harm2 B, salt after the user's own reference; built into gases.py and mats.py for v2.39.
Belt motor (Dec 25, waiting for a pick, not in the game): scripts/opt_drive.py with scripts/opt_drive_look.py, drawn on three metres of the game's own belt; picker pictures pics27.json, key `bdrv`. The light on driven belts: scripts/opt_lamp.py with the same look script and lanes=5, key `blamp`.
