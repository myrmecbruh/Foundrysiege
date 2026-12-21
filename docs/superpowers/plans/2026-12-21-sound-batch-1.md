# Sound Batch 1 (player, volume panel, zapper) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The game plays sound for the first time: a sound player, a volume panel and every zapper sound.

**Architecture:** `js/48-sound.js` owns Web Audio (loading, buses, voices, loops, pause, panel). `js/49-sound-zapper.js` only wraps game functions and calls it. Sounds are MP3 files in `snd/`, mixed outside the repo from synthesis plus licensed recordings in REAPER.

**Tech Stack:** plain JS + Web Audio; Python (numpy, scipy, soundfile) and REAPER 7 for making sounds; headless Chromium over CDP for tests.

**Spec:** Claude Doc "Foundry Siege sound design", https://claude.ai/artifact/LcKGfhSTmchEWVKQRVdbJe (approved 21 Dec 2026)

Tags: [gospel] = the user's own idea or decision. [slop] = Claude's call, free to change.

## Global Constraints

- [gospel] Studio quality; a sound for every conceivable thing in the game as it stands.
- [gospel] Recordings plus synthesis (option 1). Approved changes go straight into the live game; send a playable link on every repo update.
- [gospel] The tutorial must reflect gameplay changes. Sound changes no step, so this batch leaves its steps alone.
- [slop] Max 32 voices, 16 on phones. Priority: danger > zapper > enemies > machines > belts.
- [slop] Buses: Master, Zapper, Machines, Enemies, World, Menus, plus mute; remembered in localStorage `fs-snd`.
- [slop] Pause silences the world, not the menus. Total sound download under 12 MB, in the background. Any failure = silent game, never a broken one.
- [slop] Each file: true peak at or below -1 dB, no clicks at ends or loop joins, takes that differ, at least 3 layers for the shot, hits, weld and mining.
- Licence: only finished, layered mixes go in the public repo. Raw pack files never do. Pack files are never used to train AI.
- Plain JS, one global scope, functions extended by wrapping, no build step, no new libraries.

## Review Focus

- Tab hidden or phone locked while a loop plays: the loop must stop, and come back on return.
- A sound file missing or undecodable: no console exception, everything else still plays.
- Player dies, pauses or swaps tool while holding fire: weld and mining loops end within 0.3 s.
- Browser refuses audio until a gesture: sound starts at the next click or tap, not never.
- Corrupt or old `fs-snd` value: falls back to default volumes.

---

### Task 1: Sound player and volume panel

**Files:** Create `js/48-sound.js`, `dev/sound-test.js`; modify `index.html` (scripts, loader count, `bV` button), `style.css`.

**Interfaces, produces:**
- `SFX`: `{name:{n:takes, bus:'z'|'m'|'e'|'w'|'u', pri:0-4, vol:0-1, pit:0-0.2, max:n, loop?:1}}`; files are `snd/<name>_<i>.mp3`, i from 1.
- `snd(name,{at?:[x,y,z],vol?,rate?})` returns the voice or null; never repeats the last take.
- `sndLoop(id,name,on,{at?,vol?,rate?})` call every frame or on change; fades 60 ms.
- `sndFrame()` once per frame: listener, pause, voice clean-up. `SND` holds `{ctx,vol,mute,voices,loops,buf,log}`.

- [ ] Write `dev/sound-test.js` (CDP, headless, `--autoplay-policy=no-user-gesture-required`) asserting: all files decode; no page errors; 60 `snd()` calls leave at most 32 voices and a priority-4 sound still gets in; same name never plays the same take twice running; pausing takes the world bus to 0 and leaves menus at their level; slider values and mute survive a reload; a corrupt `fs-snd` gives defaults; a missing file returns null without an exception; hiding the page suspends the context.
- [ ] Run it: fails with `SND is not defined`.
- [ ] Implement. Run again: PASS.

### Task 2: Zapper hooks

**Files:** Create `js/49-sound-zapper.js`; extend `dev/sound-test.js`.

**Interfaces, consumes:** Task 1. Wraps `zapFire`, `fire`, `hurt`, `zapGo`, `setTool`, `render`.

- [ ] Tests, driving real `fire()`: shooting a drone logs `z_shot` and `z_hit_drone`; a fabricator logs `z_hit_fab`; the ground logs `z_hit_hard`; open sky logs only `z_shot`; iron ore logs `z_chip_io` and every third hit `z_ore`, with loop `mine` on; a ghost turns loop `weld` on with `z_weld_on`, and stopping gives `z_weld_off`; tool swap logs one `z_pose_*`; death, pause and tool swap end loops within 0.3 s.
- [ ] Run: fails. Implement. Run: PASS.

### Task 3: The zapper sounds

**Files:** `snd/z_*.mp3` (45); making scripts stay outside the repo in `foundry-siege-audio/make`.

| File | Takes |
| --- | --- |
| `z_shot` | 4 |
| `z_hit_drone`, `z_hit_fab`, `z_hit_hard` | 4, 3, 4 |
| `z_weld` (loop), `z_weld_on`, `z_weld_off` | 1, 1, 1 |
| `z_mine` (loop) | 1 |
| `z_chip_io`, `z_chip_co`, `z_chip_coal` | 3 each |
| `z_ore` | 3 |
| `z_pose_idle`, `_mine`, `_weld`, `_shoot`, `_build`, `_carry` | 1 each |
| `z_tap` | 4 |
| `z_cable` | 3 |

- [ ] Write `make/check.py`: fails on true peak above -1 dB, start or end above -50 dB on one-shots, loop join step larger than the loop's own normal steps, takes correlating above 0.95, silence before the attack over 10 ms, or loudness more than 3 dB off within a set.
- [ ] Choose recordings, build layers, mix in REAPER, slice, encode, run the check until it passes.

### Task 4: Ship

- [ ] Run every game test that this touches plus `dev/sound-test.js`; listen-through reel for the user.
- [ ] Bump the version, add a section to `dev/NOTES.md`, push to `main`, publish to the live game, reload it and confirm files are served, send the link.
