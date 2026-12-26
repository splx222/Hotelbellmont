# Decisions

## Where things stand

**All phases, 0 to 10, are built and tested by machine.** The owner's recordings are in (phase 7D, 24 December 2026). Missing: the test by five people (phase 8), and the owner's own playthrough and word that it is finished (phase 10). Pictures: `docs/pictures/`.

## Phase 0, 23 December 2026

- **Project folder:** the working folder itself (`Hotel Bellmore'`) is the project root that F7.2 calls `hotel-bellmont/`. `CLAUDE.md` is an exact copy of the owner's file.
- **The Third Voice** is in the folder `horror` on the owner's PC. Copy from it, never edit it.
- **Copied from it:** `engine/player.js`, `engine/input.js`, `audio/dsp.js` as files (changes are listed at the top of each) · the collision maths, now `world/collision.js` · the footstep recipe, in `audio/engine.js` · the structure of the renderer · the stand-in mouse lock for tests, in `index.html`.
- **Movement is the same as there,** including its speeds (walk 1.95, run 3.9, crouch 1.05 m/s). `tools/tests/third-voice-movement.json` is a recording of the original player; the unit test compares every frame with it.
- **Open for phase 7C:** D3.2 assumes the player walks 1.9 and runs 4.2 m/s, but phase 0 asks for the feel of The Third Voice. Kept 1.95 and 3.9. If the run changes, change `data/tuning.js` and record that test anew on purpose.
- **View angle** is 62° (D4.2), not 72° as in The Third Voice.
- **Picture:** 448 lines, scaled up softly. No PS2 effects before phase 5.
- **Versions are pinned:** three 0.188.0, three-mesh-bvh 0.10.1 (not used yet), vite 8.4.5, playwright-core 1.66.1 (drives the installed Chrome, no browser download). `@gltf-transform/cli` comes with the first models.
- **Port 5174**, fixed, because saves belong to an address. The Third Voice uses 5173.
- **Saves:** three slots, `version: 1`, in localStorage. When the shape changes: raise `VERSION` in `systems/saves.js` and add a step to `MIGRATE`. A save from a newer version, or a damaged one, is shown as such and never deleted.
- **Scenes** are listed in `story/scenes.js`. Each one builds its whole world in `setup()`. An unknown `?scene=` opens the first scene and says so.
- **The empty room** (`world/testroom.js`) is a test place, not a hotel room. Its Russian menu words are interface, not story text.

## Phase 1, 23 December 2026

**How the map is made**

- **One source.** `src/world/floors/*.js` describes each floor in a few words per room. `npm run rooms` checks it and writes `src/data/rooms.json` (F7.2) and the printed plan `docs/plan/plan.html`. The game, the plan, the Guest's routes and the tests all read `rooms.json`. Never edit that file by hand.
- **Measures:** metres, x east, y up, z south. Floors are 6.5 m apart. Floor 11 lies at -65, Floor Zero at -78. Walls are 20 cm; each room draws only its own half, so no two faces can share a plane.
- **Look:** one grey material, tones per surface, walls a little darker towards the floor, no textures. Numbers on doors, floor numbers at lifts.
- **Loading:** the floor of the player and its neighbours are built a few milliseconds per frame. Only what can be seen through openings is drawn.
- **Lifts really move** through their shafts. All stops work for now.

**Choices where the brief left room**

- **Extra rooms** that only connect or serve (service corridors, a servery on floor 6, bathrooms) were added so that every door has a reason.
- **713 and 714 on floor 7** exist but are missing from the plan (B1). The door 713 on floor 3 (2.5) is a door with wall behind it.
- **Stair A** is walled up below floor 6. **The welded door** at the end of B-12 never opens, not even with the debug key.
- **Passenger lift, floor 7:** the button works until the key switch exists (phase 4). The blank plate below 9 is there.
- **The pool** is dry until phase 3, with steps out of it.
- **The cavity:** the way in is a ledge with a rail, 8 m above the ground. The old lift's tower stands on the ledge.
- **Floor Zero** is a chain of six corridor pieces, two ahead and two behind the player; what is out of sight is exchanged. The way back is never longer than six pieces, then the lift comes. 418 is offered at the third piece, 713 at the fifth, so nobody walks forever.
- **Scene numbers** (`?scene=3.4`) open the place of the scene and say that the scene itself does not exist yet.
- **Camera sway:** a counter copied from The Third Voice grew without end and made the view shake for a second after long walks. It is now wrapped. Movement is unchanged and still compared with the recording.

**Checked by tests:** the points of G2, phase 1. A bot with real keys walks from the car to Floor Zero and back. **Not checkable by tests:** that a person with only the plan finds room 408. The owner should try that.

## Phase 2, 23 December 2026

**The map is frozen.** Fingerprint of `rooms.json`: `53be1a74fdd07a90`. A test compares it. Whoever changes a room from now on writes here what changed and why, then puts the new fingerprint into this line (the test prints it). Changes the owner asks for after walking the hotel are welcome and go the same way.

**What changed**

- **Bends:** the long straight corridors of floors 2, 3, 4, 5, 7 and 10 were broken up. Longest stretch with several doors on both sides: 17 m (it was 30). No two doors stand right opposite each other. Longer views stay where a scene needs them. `npm run measure` lists every stretch.
- **Shortcuts:** floor 1, staff corridor to the office behind the desk · floor 2, trolley room between lift hall and dish room · floor 3, a passage across the ring · floor 10, a side way back to the service lift. Its door has `bolt: 'long'`: phase 4 must let it open only from the long corridor, or players could walk round scene 5.4. Today it opens from both sides.
- **MAP-4** (C1.4): the door on floor 4 that is on no plan, and its corridor to the linen room, now exist (`f4/unplanned`, `extra`, left out of the printed plan like 713 and 714).
- **Room 422** stood among 401-409. It now follows 421.
- **Pool:** the west and south deck lie 45 cm lower, so water can stand knee high in part of the hall (4.1). The children's room lies on the low side.
- **Lobby:** front desk, key board, clock at 22:43, four columns that leave the desk in view from the entrance.
- **713 on floor 7:** the corridor now leads straight up to its door.
- **Landmarks:** 1 desk and clock · 2 round buffet · 3 sun mirror · 4 screen of slats · 5 reception window with a cross · 6 ticket kiosk · 7 basin between two pillars, a tree in the garden · 8 shell fountain, diving tower · 9 three risers with a valve wheel · 10 punch clock · 11 pit props on the way that leads on.
- **Trim** (`world/trim.js`): skirting, rails and door surrounds, different on every floor. Only built-in parts were added; loose furniture is phase 3.

**Measured against the notes in part E** (`tools/tests/spaces.test.mjs`): 0.3 desk in view at 10.9 m · 7.3 19 m · 1.7 14.8 m and a corner · 2.4 14.6 m · 3.3 22 m, two niches · 4.2 13.6 m across the water · 5.3a room for 70 people, 30 needed · 5.4 18.8 m · E10.2 5.3 m to the door · back to reception at a run: at most 90 s, 100 s from floor 11.

**Scene 6.7:** the chase needs 140 m, that is 7 pieces of Floor Zero. Outside the chase the way back stays at 6 at most. Phase 7C has to allow 7 for the chase.

**Nobody gets lost** (`npm run test:lost`): a simulated guest without a map, walking, looks for every room of floors 1 to 4, six times each. Lost means time beyond the direct walk. Longest: 117 s. It is a model, not a person.

## Phase 3, 23 December 2026

**What exists now.** 123 kinds of rooms are furnished (floors 1 to 11, outside, Floor Zero), each with its own story, things that react, something found or honestly nothing, a second state and a word on its ceiling.

- **Where it lives:** `src/world/rooms/f01.js` to `f11.js`, `out.js`, `f00.js`. One entry per room: `who`, `find`, `what`, `second`, `up`, and `f(F)`, which places the things. The map (`rooms.json`) was not touched: same fingerprint as phase 2. Furniture and things are built in code (`furnish.js`, `pieces.js`, `fixtures.js`, `things.js`); nothing was downloaded.
- **The five points of C3.2** are counted per bedroom together with its bathroom. Corridors have a lesser standard: one thing that reacts and a second state. Finds: 27 useful, 56 a piece of a story, 40 neither.
- **Second state:** a room changes once, when Daniel has left it and nobody can see it. The save keeps it. Room 408 is the exception the text asks for: nothing changes but the bathroom light, when he looks back.
- **Found things** could be seen but not taken in phase 3. Since phase 4 they can.
- **Light:** each room has a plain level (full, lamps only, dark, night outside, deep, zero). This stands in for the real light of phase 5. Floor 11 has no ceiling lamps, only what the camp left.
- **Floor Zero:** taps squeak and give no water, while the speakers play (A4.4). Sleepers are only shapes under blankets until phase 6.
- **Water** on floor 8 stands knee high on the low side and slows walking. Its reflection is phase 5.
- **Outside** it rains, and the windows of the front are lit.
- **Sound** is made in code (`src/audio/`), partly with recipes from The Third Voice: 133 sounds, a room tone for each floor, echoes, muffling through walls, far-off steps and doors from places that really exist. No score.
- **Signs** hang where E12 puts them. The reception computer shows only its normal screen; the other messages belong to later scenes.

**Errors found while checking, all mended:** the numbers on all doors were black on black · on the causeway the sky was grey and the whole hotel was drawn, because its walls end below eye level · taps, radios and televisions were silent on floors 3 and deeper · one doorway each on floors 6 and 10 was blocked by furniture.

**Checked by tests:** `furnish.test.mjs` (points, copies, signs, sounds, door numbers, and for every single piece: not in a doorway, not in another piece, no flicker, can be reached), the walks of phases 1 and 2 through the furnished hotel, and a sound check in the hidden browser. Room tone lies between -34 and -50 dB. **Not checkable by tests:** whether ten minutes on a floor are never boring, and whether the sounds are pleasant to a human ear.

**Speed:** 139 to 144 FPS on the RTX 3050 Ti at 1920x1080, at most about 100 draw calls. In the first 0.7 s after opening a scene it falls to about 47, while neighbouring floors and sounds are still being made: phase 9.

## Phase 4, 23 December 2026

**What exists now.** The hotel can be played from the car to the old lift on floor 11, with no story and no monster.

- **Where it lives:** `src/systems/` (daniel, body, hands, noise, steam), `src/map/` (truth, shown, paper), `src/ui/` (folder, look), `src/data/` (progress, items, spots, documents). `rooms.json` was not touched: locks, keys and things that move lie beside it.
- **The eight rings (B3)** are locks, keys and power in `progress.js`. Lower panel: light on 2, 3, 4. Main panel: lift to 5, 6, 8, and B-12. Pump station: the water falls. Old lift: the button 0. Each repair also starts something else (C4).
- **The extra key of SAFE-1** lies on the front desk once floors 5, 6 and 8 have been seen and the water is down. The rest of SAFE-1 to 5 is phase 7A.
- **Tunnel door on floor 10** opens after the photograph room, in place of scene 5.5.
- **The plan** draws a room when he enters it, in crayon colours, with his own marks (60 at most) and layers for electricity and ventilation. It tells the truth: it keeps "true" and "shown" apart already, but nothing makes them differ before phase 7A.
- **Red** on the plan is not used yet, because it needs an encounter.
- **Short E and long E.** A short press opens, takes, switches. Holding E is the quiet or second way: open slowly, look through the keyhole, put a chair under the handle, hide.
- **Things to throw** are bolts from his bag. The brief names none.
- **One thing hurts:** the leaking joint in the boiler room. It hisses and shows wisps for a second before it blows. Without it nothing in phase 4 could cause a wound. It never does worse than a light one.
- **Collapse (C5.4):** he wakes in the hospital with a clean dressing. Nobody is sent back to a save.
- **Flashlight** is a part of every surface's own shader, so no light is added. The real one with a shadow is phase 5.
- **Saves:** the game writes its own slot («Само») beside the three. Old saves still open, and he gets what his floor needs. `?scene=` gives him what he would have by then. `?free` and the key O of `?debug` open everything.
- **Documents:** 36 are readable now. Added texts keep to the brief; his short thoughts and errands in his own words are `[ДОБАВЛЕНО]`, for the owner to change.

**Errors found while checking, all mended:** seven things in cupboards could not be reached · the water did not fall after the pumps were repaired · keys were black · the photograph of the pool could not be turned over · a trolley left too narrow a gap in the treatment room · a test scene stopped with an error · the steam could be heard but not seen.

**Checked by tests:** `play.test.mjs` plays from the car to the old lift three times, with floors 2, 3, 4 and 5, 6, 8 in three different orders, and takes or reads all 81 things and papers by hand. `rules.test.mjs`: 400 random orders are never stuck, every text equals `CLAUDE.md` letter for letter. `browser.mjs`, part "holding": the same with real keys and mouse in both versions.

**Not checkable by tests:** whether it is fun, and which order people would choose. The computer took three orders because it was told to.

**Length:** the computer needs 12 to 13 minutes, because it knows the way and reads nothing.

**Speed:** 139 FPS or more on every floor at 1920x1080, about 48 in the first 0.7 s of a scene.

## Phase 5a, 23 December 2026: the PS2 picture, floor 3 first

**Owner:** start phase 5 with one finished corridor and room on floor 3, to be approved. Also: the game must feel realistic, "every corner thought of", with many different assets and "not the same chair everywhere".

- **Picture:** `src/engine/renderer.js`. 448 lines, soft upscaling, bloom, a short trail, colour per floor, film noise, faint dither, vignette. Every strength stands in `src/data/look.js`.
- **Light:** worked out per corner of every surface when a room is built, in four groups of lamps (`src/world/light.js`). Switching or flickering a lamp only changes a colour. The flashlight throws a real shadow.
- **Surfaces:** a painted skin for each material (`surfaces.js`), one sheet of prints (`atlas.js`).
- **Variety:** seats, beds, lamps, baths, doors, curtains and most other pieces have several versions per floor, chosen by the room's own chance, so a room always looks the same but not like the next one.
- **Every corner:** `finish.js` hangs sockets, radiators, detectors, sprinklers, bells, pictures and so on where a wall is free, and adds worn paths, scuffs, paler patches and contact shadows. The hotel is kept: worn, never dirty. Floor 4 has water stains, floor 9 rust.
- **By hand:** the ring corridor of floor 3 and room 302. The other floors have the look and the variety, but not yet this care: phase 5c.
- **Long rooms are drawn in stretches,** so what is round the corner costs nothing.
- **Settings:** «Телевизор», «Меньше вспышек», and a test picture for brightness.
- Nothing was downloaded.

## The world outside the windows, 23 December 2026

**Owner:** the view must not be a picture but a real 3D world, and the view from one window must fit the view from the next. **This replaces "a backlit photo of sea or hills" in B1.** The brief itself was not edited.

- **There is one world** (`src/world/vista.js`): an island at night with pines, lamps, a terrace, a ruined chapel and field walls. South: the causeway, the village on the mainland and the moon over the sea. East: the jetty with boats and a boathouse. North: the lighthouse with its turning beam. Waves, trees, boats, a ship and clouds move.
- **How it fits together:** it lies in the same metres as the hotel and is drawn once per picture, from the player's own eye. A pane only shows the part behind it. So neighbouring rooms, and floors above each other, agree by themselves, and the view shifts correctly when he walks past.
- **Height:** the hotel goes down, so floor 2 looks from 60 m above the sea and floor 7 from under 30 m, just over the trees. From inside it seems to be a tower. That can't be, because the hotel lies in the rock. Nobody in the game explains it.
- **Always night,** as the clocks say 22:43. The dusk and daylight pictures are gone. The light that falls in is moonlight now.
- **Not the same place as the forecourt** he arrives at: that one is at floor 1, in the rain.
- **Floor Zero, the pool window and the lit front** are unchanged. The pool window looks into the pool hall.
- **Test:** `browser.mjs`, part "windows", stands in front of all 21 windows with a known landmark behind them and checks that it appears where the one world puts it.

## Phase 5b, 23 December 2026: mirrors and water

- **Real reflections** (`src/world/reflect.js`): mirrors, the steel wall of Floor Zero, lift walls, the pool, the other water and the puddles outside. One reflecting surface per picture, the one that takes up most of it; the change to another one fades. Every strength stands in `look.js` (`REFLECT`).
- **Daniel in the mirror** is a stand-in (`figure.js`) until his model exists in phase 6.
- **For the story:** layer 2 holds what is seen only in reflections, layer 3 what is seen only directly. The Mother, room 206, 5.5, 6.6 and 7.1a will use them.

## The slow decay, 23 December 2026 `[ADDED]`

**Owner:** "right now it looks to peacful and clam. Also does not really look like it was abandoned for 9 eyars", then agreed to a slow decay.

- **Four stages** (`src/world/decay.js`), set by progress: the beginning, main power back (`main`), floor 7 open (`seven`), the tunnel (`tunnel`). Never backwards. A floor changes only while he is away from it.
- **What changes:** dead and flickering lamps, dust, damp and mould, peeling paper, cobwebs, sheets over chairs, wilted flowers, doors left ajar. No room ever loses its last lamp.
- **How it fits the script:** the lobby has no dust and fresh flowers when he arrives (0.3, 0.5), floor 3 is well kept in 2.1, the pool stays clear in 4.1. After Floor Zero the lobby is exactly as at the start, as 7.2 asks. Out-of-the-way rooms are worse from the first minute.
- This softens "the hotel is being kept" in B1 for the later chapters. The brief itself was not edited.

## Phase 5c, 23 December 2026: all other floors

- **Light, fog and colour** for each floor (`look.js`). Slow fog sheets (`mist.js`) on floors 8, 9 and 11, in two rooms of floor 10 and on the causeway.
- **On the walls:** 47 kinds of fittings (`dressing.js`), given out room by room in `src/data/dress.js`: what the people who worked there would have hung up.
- **In the middles of large rooms:** 22 larger pieces (`bigger.js`), set by hand in `rooms/more.js`. The winter garden has a real tree instead of the grey-box one.
- `rooms.json` is unchanged. Nothing was downloaded.
- **Found by the tests and mended:** boxes that blocked the cable in the survey camp · frames beside shut doors that were not drawn from one side · the fog's shader, which was made only on floor 8.
- **Measured** at 1920x1080 on the owner's laptop: 144 FPS on the slowest floor. On the main route at most 210 draw calls and 127,000 triangles.
- **Not explained:** the photo tool (`look.mjs`) hung once while taking nine pictures. The same nine went through right after, and it has not happened again. The tool now stops after 65 s and names the picture.

## Detail and variety, 23 December 2026 `[ADDED]`

**Owner:** "focus on making the game feel realistic, like every corner was thought of … Many many different assets, so for example not the same chair model everywhere". Done for all floors before phase 6. Nothing was downloaded, `rooms.json` is unchanged.

- **How variety works:** a piece rolls its shape, material and colour from its place (`dice`, `among` in `shapes.js`), and `furnish.js` tints each one a little. So a room always looks the same, but not like the next one. Chairs alone have 16 shapes (`seats.js`).
- **Who has what:** `src/data/clutter.js` and `src/data/dress.js` say which small things and wall pieces belong to which kind of room. `clutter.js` puts them only where there is space.
- **By hand:** the middles of large rooms (`rooms/middles.js`), the rock floors and the outside (`wild.js`), building parts such as sockets, wedges and door stops (`finish.js`, `fittings.js`).
- **The cavity (6.0):** the guests' things hang on the rock sorted by kind: hats, umbrellas, handbags, gloves, ties, watches, keys, glasses, letters, dolls.
- **What it costs, and how it is paid:** every room's triangles are sorted into four ranks (building, tall, furniture, small). Far rooms, mirrors and the flashlight's shadow draw fewer ranks. Very small mirrors are skipped. In a moving lift the floors behind the closed doors are drawn thinly.
- **Budget:** `heavy.mjs` looks for the dearest view of every room. The flashlight's shadow is **not** in the 150,000: with it on, the dearest views are higher (`heavy.mjs torch` shows them).
- **Guard:** two pieces with the same name now stop the build instead of silently replacing each other.
- **Counted** (`variety.mjs`): 4,261 things of 321 kinds in 3,210 looks before, 8,657 things of 487 kinds in 8,185 looks after.
- **Measured** at 1920x1080 on the owner's laptop: slowest place 81 FPS (arrival, floor 3) in the speed test. In the five dearest spots with the flashlight on, 144 FPS. Without the flashlight no view is over 150,000 triangles or 217 draw calls. With it the dearest is about 219,000 (ledge, floor 11).

## Phase 6A, 23 December 2026: items, machines, hotel kit

- **All in code,** nothing was downloaded. `rooms.json` is unchanged.
- **The viewer page** `index.html?models` (`src/viewer.js`, list in `src/data/models.js`) shows every model of F2.2 with its triangle count.
- **Items he holds** (`items.js`, `labels.js`, `photos.js`): about 300 to 900 triangles as F2.2 asks, a few a little more. The same thing lying far off or as decoration is drawn simpler (`K.fine`).
- **Machines** (`machines.js`) and the rest of the kit (`kit2.js`), shared parts in `parts.js`.
- **One place only** (`places.js`): front desk, the hotel's front with porch, the tower of the old lift. The hotel's name now stands on the edge of the porch, because the porch hid the old sign from near by. `[ADDED]`
- **The three lifts** differ: the guests' lift has walnut and brass, the service lift painted tin, the old one rust. Kept from the brief: the key switch beside 7, the blank plate below, the speaker over the door (1.1).
- **Drawn less where nobody can see it** (`hotel.js`): the hotel's front from indoors, pieces of a long room beside the opening it is seen through, low furniture of another room beyond 15 m (18 before), the floors that pass a closed lift.
- **Checked:** all unit suites and browser parts, every room at the first and the last stage of decay, 191 rooms within 150,000 triangles and 250 draw calls (flashlight shadow not counted, as before).
- **Measured** at 1920x1080 on the owner's laptop: slowest place 139 FPS (81 before this phase).
- **Still a stand-in:** Daniel in the mirrors. That is 6B.

## Recording lists (asked for before phase 6B)

- `recording/index.html` holds every spoken line by voice and 199 sounds, made by `node tools/make-recording.mjs` from this brief (parts D8 and E). Lines are never typed twice.
- 737 lines, 24 voices, and one file with Daniel's breathing. 643 labelled lines of part E, 76 free lines of D8 (6 that stand in two lists are recorded once), the lines the brief gives only in quotation marks, and one new line.
- **New line `[ДОБАВЛЕНО]`, the owner may change it:** Sara on the radio before floor 7: «Даниэль, люк для белья на седьмой этаж открыт. Я загляну на минуту и сразу вернусь.» E6 describes it without words.
- Imitations are in the file of the person who is imitated. The hotel, lift, loudspeakers and television are the Registrar's voice (F4). Robert is the unknown voice on the telephone, the tape of 1994 and the old radio.
- Numbers and Latin letters are written out for the speaker only (B-12 becomes «бэ-двенадцать»). Subtitles keep the brief's spelling.
- Finished recordings go into `recording/finished/`. They are cut and wired in phase 7D.

## Phase 6B, 23 December 2026: people

- **Built from the owner's own characters** of The Third Voice (free CC0 MakeHuman parts) by scripts in `assets-src/people/pipeline/`. Nothing was downloaded. That project was only read.
- **Who:** Daniel, Sara, Sara on the ceiling, Thomas, Elliot, the Registrar, the Duty, the man in 412, Daniel's double, 6 bodies and 8 heads for crowds. Triangles are in the viewer, `index.html?models=people`: 3,344 to 4,485 for a person. F2.1 asks for 3,500 for Thomas and Elliot (3,416 and 3,758) and for 1,200 for crowd bodies; ours have 876 to 935 and their heads about 370.
- **How they move** (`src/people/rig.js`): poses blend, hands and feet are placed on points, eyes and head follow, eyelids and mouth are separate. The Registrar can be told not to blink.
- **Light:** a person takes the light of the lamps where they stand, from six sides. Sleepers and crowds are one still mesh for a room, and all breathe together.
- **In the game already:** Daniel in the mirrors (his stand-in is gone) and the thirteen beds of Floor Zero. Room z12 holds the real Sara, not marked in any way (Q4).
- **Everyone asleep has painted closed lids.** Their heads are too light for lids that move.
- **Sara on the ceiling** has arms long enough to hang nearly to the floor of 713 (E6: "почти касаются пола").
- **Not yet:** nobody stands, talks or walks in the hotel. The scenes come in phase 7B, the standing people of 5.3a too.
- **Small known flaw:** a dark speck of a few millimetres on Thomas's right lapel, seen only from very near.
- **Checked:** `tools/tests/people.mjs` (new, also part of `npm test`): 60 s of talking without a blink, feet that stay where they stand, hands that reach their points, a head on every pillow near the lift, Daniel only in mirrors. All unit suites, browser parts and every room at the first and last stage of decay.
- **Found by the tests and mended:** Daniel was drawn into mirrors that could not show him, which took the entrance hall over the limit (151,411 triangles, now 146,926). The browser test now ignores one harmless message: a picture still being unpacked when the test leaves the page.
- **Measured** at 1920x1080 on the owner's laptop: slowest place 117 FPS (139 before this phase).

## Phase 6C, 23 December 2026: the Guest, the Listener, the Mother

- **Made from nothing** by scripts in `assets-src/creatures/` (Blender): shape, skeleton, painted skin. Nothing was downloaded. Library added to the game: three-mesh-bvh (MIT), as F7.1 plans.
- **Triangles:** the Guest 7,626 (75 bones), the Listener 2,500 (60), the Mother 4,096 (79). F2.1 asks for 7,000 to 8,000, 2,500 and 4,500.
- **Pictures:** the Guest has one of 768x512 with 256 colours instead of 512x512 and 256x256 (D1), so that it is drawn in one go. The other two have 512x256 each.
- **The Guest's movement is worked out live** (`src/creatures/`): `surface.js` knows everything solid, `track.js` lays a smooth way, the spine follows it like a train, hands and feet look for holds one at a time (`crawler.js`). There is no recorded walk. Ten shapes in `guestposes.js`, among them all of D2.
- **It can be told apart from a painting:** plaster dust falls where a spur bites, ceiling tiles give up to 1.6 cm, lamps it touches swing, soft shadows lie where it presses (`touch.js`).
- **The Listener** uses the same live limbs. Each ear turns by itself, a moment before the head. Its face has no eyes and no sockets, only skin.
- **The Mother** drifts and never walks. Hair in 12 strips and the gown are small chains that arrive late. There is a head under the hair, kept too dark to describe. Whether her mouth moves cannot be seen, so she needs none for humming.
- **Two of her** (D7): the true one on layer `SHOWN`, seen only in the water, the figure on layer `REAL`, seen only directly. The player's camera now sees layer 3. Whoever exists only in the water comes through it more strongly than walls do (`haunt` in `materials.js`), because the rule of the pool depends on it.
- **Test rooms only** (`src/world/lab.js`, `?scene=guest`, `listener`, `mother`). They belong to no floor, are not in `rooms.json`, and are built only when asked for. None of the three is anywhere in the hotel yet.
- **The test** `crawl.mjs` steps the Guest through a round at each speed (150, 70 and 40 s): hands that hold move 0.0 mm, 30 degrees of bend and 9 of twist at most in a joint (35 and 15 allowed), spine and neck never through anything, the crown of the head touches the duct for a few frames at the two higher speeds. A limb that holds cuts an edge 0.3 to 1.0% of the time.
- **Found by the tests and mended:** the Listener's ears snapped back when they had to turn too far.
- **Checked:** the new `crawl.mjs` and `creatures.mjs` (both part of `npm test`), all unit suites, all browser parts, the people test, and the double-click version of all three rooms with real keys.
- **Measured** at 1920x1080 on the owner's laptop: slowest place in the hotel 139 FPS. The test rooms with their creature take 9 to 11 ms a picture in a hidden window.
- **To be judged by people:** whether somebody who doesn't know it takes the Guest for a person at 12 m in half light (D1). The picture is there (`phase6c-guest.jpg`, last one), no outsider has looked yet.

## Phase 7A, 24 December 2026: the map starts to lie, the hotel starts to act

- **One director** (`src/systems/director.js`): nothing in the hotel starts by itself. Events, lies and later the creatures ask it, and each answer keeps its reason. With `?debug` one sees the last answer, what has already happened, and both records of the floor side by side: as it is, and as his sheet shows it.
- **Every one of the 41 things can be started by hand** (`?debug`: `[` and `]` choose, `\` starts). Each also comes by itself: the test plays the condition of every lie, event and safe place.
- **C9 as numbers** (`DIRECTOR` in `tuning.js`): 90 s between two events, 60 s after a meeting, 20 s after a scene begins, never in a talk, over a paper, during a repair or in a safe room. One free voice in 8 minutes. The seed decides how often a condition must come true before it counts, so two games differ and one seed repeats.
- **The map keeps two records** (`Shown.lie`). Only MAP-1 to MAP-8 may make them differ. A test compares every door, room and mark before and after each lie: nothing is ever hidden.
- **MAP-6 needs an empty place behind the wall.** `behindWall` looks for one, so the drawn room never covers a real one. 30 rooms on ten floors have a seat where it can happen.
- **713 on the third floor** is gone once he has seen it and left the floor (2.5): wallpaper and a paler rectangle.
- **EV-1's floor** (`src/world/elsewhere.js`) is built for one ride, lies between two real floors, and is taken down afterwards. A save made there puts him on the floor he wanted to reach. A brass lattice keeps him in the cabin.
- **EV-3 opens a closed room** that is furnished only then, one of the "closed" ones of the plan.
- **Voices are a murmur for now.** The words stand below with the name of whoever is imitated (D3.4). Recordings come in 7D.
- **Two notes about each creature can be wrong** (C2). A wrong one is struck out when he sees the proof, without a word.
- **Beds without a sleeper can be sat on** (press E). Hiding under them is now the held E.
- **Added lines `[ДОБАВЛЕНО]`:** «Сиденье тёплое.», «Пальто Томаса. Сухое.», «Горячий.», and his own card at the doctor's (SAFE-5).

**Checked** by `acts.test.mjs`: every lie, event and safe place by hand and by its own condition, and that no lie hides or removes anything that is true. **Not checked by people:** whether a lie is noticed, and from when on the map is doubted (C1.5).

## Phase 7B, 24 December 2026: the story

- **The words come from the brief by script** (`tools/make-lines.mjs` writes `src/data/lines.json`). 737 lines with speaker, place, condition and kind. `make-lines.mjs check` compares them with `CLAUDE.md` letter by letter and is part of `npm test`.
- **One engine for all scenes** (`src/story/story.js`). A scene says what must have happened before, where he has to be, and when it is over. Order of importance as in C10.2: story, what he comes across, small talk, voices. Whoever walks away from a talk stops it; it goes on once when he is back.
- **A line stands as long as reading it aloud would take** (0.6 s and 0.06 s for each letter) until its recording comes in 7D.
- **Small talk keeps quiet** in 2.4, 5.5, E6, E10.1 and E10.2 (`quiet` in the scene).
- **Every scene opens by itself** with `?scene=`, from the opening (`0.0`) to `7.3`. What came before counts as done, with the things he would have by then.
- **Opening** (`src/story/montage.js`): 72 s. Photographs and film clips are pictures of the game's own rooms as they were with guests, made by `tools/make-album.mjs` (2.1 MB). Space skips it from the second time on. Nothing strange is in it.
- **The drive** (0.1) is a moving car on a real causeway, about four minutes. The picture stays a picture of the game: the car's light is the one flashlight.
- **Sara** (`src/companion/sara.js`) keeps 1.5 to 3 m, waits at doors, has something to do in each room, and is silent most of the time. Between scenes she and Elliot stand at their posts (`posts.js`).
- **The lamps fail round the Guest** in 1.7, 2.4 and 7.3 `[ADDED]`: one place in the shader where light gets weaker, with no lamp more or less. At 14 m one sees that somebody stands there before one sees what.
- **In the last scene** it stands about nine metres away on open floor, not at the far wall, where the furniture hid it.
- **713 on Floor Zero, 418 and the steel wall** are put together while he walks. 418 comes two pieces deep, 713 after it.
- **Waits for 7C:** the body that chases him in 6.7 (its voices, the dark behind him and the sleepers who sit up are there), and what the man in 412 does if one stays.
- **Waits for 7D:** all recordings, six sounds that are still replaced by others (its second laugh, the shifting tile, the Mother's own humming, a child crying, thirty people breathing in, a key in a lock).
- **Added lines `[ДОБАВЛЕНО]`** are only those the brief already marks so.
- **Found by the tests and by looking, and mended:** the pool's inner wall was black or glaring white (dirt grew without limit below the floor) · all walls could turn black for good when Chrome lost the graphics card for a moment: the painted textures now live in ordinary memory and come back · the lift in 7.1a never opened when the scene was started by itself · the man in 412 sat inside his mattress · in 5.5 the glass showed nothing · Sara's small talk came into 713.
- **The test** (`tools/tests/story.test.mjs`, five parts) plays 71 stretches of the game with a walking player. All 664 lines of the scenes, E10 and E11 are heard, in the order of the brief, none twice. The lines of D8 and D4.4 belong to 7C.
- **Mended last:** 713 on the third floor was drawn beside its painted number, not under it · the strange figure on the monitor of 3.5 glowed; it is as dark as its corridor now (`dim`).
- **The false Sara** throws a shadow a little too long (B5). That, no wet prints and touching nothing are all her signs.
- **Own keys** (C11): title and pause menu, page «Клавиши». Kept in the settings, one key for one thing.
- **Checked:** all browser parts (playthrough, walls and scenes, held things, the route, windows, sound, keys, what is visible), units, events, the story's five parts, the text test, the double-click version. No error in the console.
- **Measured** at 1920x1080 on the owner's laptop: every floor 110 FPS and more, the slowest floor 2 with 119.

## Phase 7C, 24 December 2026: the creatures' minds

- **The Guest has one real place in the building** at every moment (`src/creatures/mind.js`). What he hears above him is above him. It travels inside the ducts and comes out only for something: to look, to meet him, rarely to take hold of him. Each time it asks the director first.
- **The body** (`flesh.js`) is one for the whole game. It is laid along its way piece by piece while nobody sees it.
- **Six outcomes when it has found him** (C5.2), with the weights of the brief, never the same twice in a row. All end by themselves, and standing still is always a safe answer.
- **A danger** (C5.3, D3.5) starts with three joints and 2.5 seconds. Each one is logged with its reasons. The nights test compares every entry with the rules.
- **Nothing is ever loaded.** A wound, something missing from the bag (it lies elsewhere, on the map in another handwriting), or he wakes in another part of the hotel. From the critical state he wakes on floor 5, dressed.
- **One more line in the register** for each collapse: `MORROW, DANIEL — WARD, BED n — RESTING`, six at most. C5.4 asks for a line, the words are `[ADDED]`.
- **Waking up elsewhere** starts with his eyes on his own shoes beside the bed, so that he sees them.
- **The lamps weaken round its body** `[ADDED]` whenever it is out of the ducts, as in 1.7. That hides the little faults of a body so near, and tells before one sees it.
- **The Mother's touch leaves a damp ring** on the plan, as D7 asks.
- **It comes out of painted grilles.** The hotel rooms have no real holes yet, so it always appears out of the dark behind something, never out of a grille he looks at.

**Measured** in four simulated evenings of two hours, with a player who walks all floors: 10 to 15 sightings, 5 or 6 contacts, two dangers at most, no save ever loaded. `npm test` plays them again. (First it was 7 to 10 sightings and up to 8 contacts; the pauses between them in `MIND` were changed for that.)

**Not checked by people:** whether the pool's rule is understood without help, and whether a newcomer takes the Guest for a person at 12 m. Both need somebody who hasn't read the brief.

## Phase 7D, 24 December 2026: sound

- **Every sound of `recording/sounds.txt` exists,** made in code, and has its place in the game. `sounds.test.mjs` makes each of them and compares the list with the code. A recording of the same name takes its place (`tools/import-sounds.mjs`).
- **The Guest is silent** except for joints, scratching where the script says so, its breath within four metres, metal under its hands on floors 9 to 11, and a lamp it has touched.
- **Loudness is measured in the running game** (`tools/tests/loud.mjs`): see the numbers below.
- **The sounds are made on a thread of their own** (`maker.worker.js`). Before, making them held the picture up for as much as half a second in the first six seconds of every scene. A sound that is wanted before it exists starts a moment later.
- **Voices:** `tools/import-voices.mjs` finds the lines of a long take by itself, cuts them and packs them. Tried with made-up recordings, also inside the game, through each of the eight ways a voice can come.
- **Music** only out of things: the car radio, a set behind the front desk, the loudspeakers of floor 8 and floor 0.

**Open:** the recordings themselves. Until they come, the words stand as subtitles for as long as reading them aloud would take. "In a blind test people point upward" also needs people.

## Phase 8, 24 December 2026: stress testing

Two new tools: `tools/tests/stress.mjs` (without a picture: `saves`, `seeds`, `leave`, `poor`) and `tools/tests/rough.mjs` (in the real browser: `long`, `slow`, `window`, `focus`, `card`, `edge`). `npm test` runs a short form of all but `long`.

**Found and mended**

- **A dead end for the hasty.** Each scene waits for the one before. Whoever drained the pool without going near the water never got 4.2 to 4.5, so Thomas never confessed (5.2) and the way to floor 11 never opened. Now, once he is clearly past a point (on floor 7 with its key, on floor 10, in the photograph room, on floor 11, on Floor Zero), the scenes the next ones wait for count as over, with all they leave behind (`passed()` in `story.js`). Scenes nobody waits for stay open.
- **Floor Zero could be left at once.** He could ride straight back up and miss the double, Sara and the chase. The upper buttons work only after 6.6 now, and his notes have a goal down there: «Нулевой этаж. Найти семьсот тринадцатый.» `[ДОБАВЛЕНО]`, and «Кнопка не нажимается.» `[ДОБАВЛЕНО]`.
- **The finale broke** when he went down two floors before the desk's telephone rang. It waits for him now.
- **A save in a moving lift** during a scene could skip the scene. It now stands where the ride began.
- **1.3's tape and 6.0's clock** were lost by a save in the middle.
- **The first signs of 0.2** could be missed by walking straight in.
- **Shapes piled up:** the lit door leaves of a floor were never thrown away, about eight a minute. After three hours there were four times as many as at the start.
- **`?scene=7.2`** showed the decayed lobby. In a played game it was right: as at the beginning.
- **Recorded sounds** took over only from the second time a sound was played. Now they are all ready before the first (`recorded.mjs` checks it).
- **A tiny window** (480 × 270) cut off the plan's floor buttons.

**Passed**

| What | Result |
|---|---|
| 50 evenings, 50 seeds, rings 2 and 4 in random order, listening to nobody | 50 of 50 reach the old lift |
| Every part of the script with three saves opened in the middle, four different runs | Nobody lands nowhere, nothing breaks. A line can be missing when the test itself doesn't pick the telephone up a second time |
| Left in the middle of every talk, never coming back | After at most 33 s nothing waits for him any more |
| Three hours without a break, memory watched | 0 errors. Memory level, 400 to 700 MB |
| Processor six times slower | 28 pictures a second, walking and lifts work |
| Windows from 480 × 270 to 2560 × 1080, lost focus, another tab, graphics card lost for a moment, Edge | Pass |

**Needs people, not done:** five testers who haven't read the brief, and whether they can say what the Guest did.

## Phase 9, 24 December 2026: optimisation

**Measured first** (double-click version, 1920 × 1080): walking never held the picture up. Lift rides did, 52 to 81 ms once or twice each, because a room was put up in one go. Now walls, furniture, small things and shape are separate steps (`Furnished.fill`), the longest about 33 ms.

| Asked | Now | Tool |
|---|---|---|
| Slowest place 60 FPS | 127 at the screen's own pace, 500 and more without that limit. On the laptop's built-in Intel chip 249 and more | `browser.mjs speed` |
| No pause over 50 ms | None on any floor, walking, in lifts, on Floor Zero | `pauses.mjs` |
| First loading under 15 s | Title 5.5 s, scenes 2.1 to 3.4 s | `pauses.mjs start` |
| Under 120 MB | 13 MB without the owner's recordings | |
| No folder over 25 MB | The largest is 18 MB (the reference pictures) | |
| Pictures unchanged | 380 of 380 | `pictures.mjs` |
| 150,000 triangles, 250 calls | At most 143,696 and 214 in 191 rooms | `heavy.mjs` |

- **`pictures.mjs` is new** (F7.4): two pictures of every room, kept in `tools/tests/base`, compared with now. After a wanted change: `pictures.mjs base f3` for that floor.
- **Left alone:** simpler doors far away, and fewer triangles in the flashlight's shadow (up to 189,000 with it). Even the weak chip has four times the speed needed, so it would only cost looks.

## Phase 10, 24 December 2026: final playthrough

**`tools/tests/evening.mjs` is new:** the whole game in one go, from the car to the last screen, with the hands of a player: walks, opens, reads, repairs, waits for each talk. No picture. It moves without hesitation, so a person takes longer.

| Player | Length | Scenes | Sightings, contacts, dangers |
|---|---|---|---|
| Hasty (3 seeds) | 25 min | 15 of 48 left out, 9 more passed over; the end is reached | 0 to 1, 1, 0 |
| Careful (3 seeds) | 1 h 43 | All but 1.7, which may be missed | 3 to 4, 3, 0 |
| Curious (2 seeds: every room, papers, four things in each) | 4 h 10 | All | 9 to 11, 7 to 8, 0 to 1 |

**Found and mended**

- The two telephone switchboards (floors 1 and 7) couldn't be used: their own frame was in the way. New test `reach.mjs`: 1,037 things, all within reach.
- A door that stands ajar was shut by the first E. Now it opens.

**Balance:** left as it is. Careful and curious players end with 4 spare batteries (the most that fit) and a painkiller. Nothing was cut (G4).

**G5, point by point**

| Point | Shown by |
|---|---|
| Every scene, in order, and by `?scene=` | `evening.mjs`, `story.test`, `stress.mjs saves` |
| Nothing strange in the montage | `phase7b-prologue.jpg` and the pictures made for it (phase 7B) |
| Every line, document and sign as written; Russian | `make-lines.mjs check`, `rules.test` |
| Five points of C3.2 | `furnish.test`, `check-rooms.mjs`, `reach.mjs` |
| The map: draws, keeps marks, lies only by MAP-1 to MAP-8 | `acts.test` |
| Found, but never a loading screen; at most five dangers, one chase | `night.test` |
| The Guest never slides, passes a wall or appears in view; really there in E-CRAWL | `crawl.mjs`, `mind.test` |
| One free line in 8 minutes, at most four loud scares | `night.test` |
| The Mother's reflection is her true place | `others.test`, `creatures.mjs` |
| Three knocks; own voice once; no score, no gasp | The code: one recording for all knocks (dry one at the end), one line with the own voice (7.1a-04) |
| Nobody says which Daniel is real | No added line does |
| 60 FPS; Continue; double click | `browser.mjs speed`, `stress.mjs saves`, ghost-test and `pauses.mjs` on the double-click version |
| $0 and listed | `ASSET_CREDITS.md` |

**Only people can say:** whether it frightens, whether the Guest is first taken for a person at 12 m, whether "above" is heard as above, whether the pool's rule is understood, and whether the mirror trick is seen coming.

**Last test run:** 47 parts passed together; the browser part was run after them by itself and passed too. In the run before, that part had hung for two hours, unnoticed. The cause isn't known (sources were being edited while it ran); it didn't come back in three more runs. A part that hangs is now reported as failed after four minutes.

## Animations and transitions, 24 December 2026

The owner asked for every animation and transition to be realistic and smooth. Measured at 60 pictures a second: "jerk" is the biggest change of speed from one picture to the next, in % of the top speed. 100 % is a thing that starts or stops dead.

| What moves | Before | Now |
|---|---|---|
| Walking off, stopping | 68 % | 13 % |
| Walk to run | 116 % | 18 % |
| Leaning when he steps sideways | 100 % | 18 % |
| Stairs | 97 % | 12 % |
| Sitting down, getting up | 100 % | 3 % |
| A door turned back half way | 200 % | 24 % |
| Hands of the Guest | turned over by up to 179° within one picture | at most 38° (63° in a danger) |
| Bone jumps of the Guest in 40 s of following | 142 | about 45, all of them the fast reaching that D2 asks for |

**How it is done:** `src/engine/motion.js`. `Soft` follows something and arrives without swinging past; `Weight` is a thing a hand sets going and brakes (doors, drawers, lift doors). The game's logic is unchanged and acts at once; only what is seen travels.

- **Player:** the view moves with his steps, crouches, sits and climbs softly. The flashlight follows the eyes a little late.
- **Doors:** the handle goes down first, then the leaf swings. A locked one gives two short jolts. A door is open after 0.83 s (0.55 before). First it was 0.97 s, but the test for getting lost missed its two minutes by 0.2 s, so it was made brisker.
- **Things:** what is picked up comes from where it lay. A chair is carried and leaned under the handle, and set down beside the door. Furniture is pushed in three shoves and stays where he lets go.
- **People:** elbows bend, the weight goes from foot to foot, they brake before they arrive, turn round in small steps; eyes first, then the head, then the body. The Registrar and the Duty stand without shifting: that is what is wrong with them.
- **The Guest:** hands turn over the short way, elbows give way before an edge comes, the neck has a weight. It still passes every rule of `crawl.mjs`. Its limbs still take 0.10 to 0.14 s for a step, and it still stops all at once (D2).
- **Lamps:** a wire glows on for a blink. A room is lit by its four nearest lamps; the fourth fades before another takes its place, where one used to vanish while he walked.
- **Paper and menus:** sheets turn, windows come and go in 0.1 to 0.3 s.

**Left sudden on purpose:** everything the script times (the blink in 713, the flash of E-CRAWL, lamps that die), the Duty and the Registrar, who are never seen to move, and small things that snap (bells, switches, typewriter keys).

**Tests changed:** two in `unit.test.mjs` demanded the stiff head movement of The Third Voice; they now demand the soft one. The hiding test in `rules.test.mjs` looks after 1.5 s instead of 0.5 s, because he now climbs in. **New:** `smooth.test.mjs` (in `npm test`), and for looking: `motion.mjs`, `jolts.mjs`, `gait.mjs`.

**Found on the way:** with a window just beside or behind him, the whole landscape was drawn although no glass was in the picture (16,000 triangles for nothing). Now only when glass is really seen. Two tests were mended: the walking player called a lift from a floor where it does not stop, and the map test clicked while the folder was still sliding open.

Pictures: `docs/pictures/animations-people.jpg`.

## A narrator in the opening, 24 December 2026

The owner wanted a separate narrator who tells who Daniel is and what the hotel was. Seven sentences (`0.0-02` to `0.0-08`, voice `NARRATOR`), marked as added in E1 of the brief.

- **Each sentence has its picture:** the opening over the photographs, the rooms over the films, 1994 over the newspaper, Daniel over the house in 2003, the group over the car. The film is no longer than before (72 s).
- **The dispatcher speaks later:** his line is unchanged, but it comes while the car drives, no longer from the newspaper on.
- **Daniel is 34,** as in the brief. The card of 1994 (SAFE-5) says 34 too, and now the player has heard it at the start.
- **Nothing strange is said:** the opening stays an ordinary story.
- A slow recording pushes the next sentence back, so nobody talks over anybody. Behind the words the picture gets darker, or they could not be read on the newspaper.

## The owner's recordings, 24 December 2026 (phase 7D)

26 voice recordings (`recording/Voices`) and 198 sounds (`recording/sounds`) are in the game. The originals are untouched; everything can be made again from them.

- **Voices:** all 747 pieces of speech are cut (`recording/cuts.json` says where each stands). The line numbers read aloud in Daniel's file are cut out. Speech recognition (Vosk, on this PC) read the finished lines: 706 match their text; the other 41 are names, numbers and very short words it mishears. `recording/check.html` plays every line beside its text.
- **Level of the voices:** -21 LUFS each, with the intention kept: a whisper 4 dB below, a shout 3.5 above, tired or quiet lines 1.5 to 2.5 below (`tools/voice-direction.json`).
- **The same line over the wireless, the telephone, a wall … came out up to 11 dB louder or 9 dB softer than in the room,** differently for each voice. `tools/level-voices.mjs` measures each line through each way and stores what it needs. A wall and a vent stay about 2 dB quieter on purpose.
- **Sounds:** 291 sounds of the game from 198 files (`tools/sound-cuts.mjs` holds every cut). Each is as loud as the made sound it replaces, because all volumes in the game were set for those. Steps have eight variants now. Sounds are cut to the movement they belong to (lift doors 1.2 s, wiper 0.6 s each way, grille 6 s, battery 2.5 s).
- **New places for recordings:** the map unfolding, the car stopping, iron doors, and Daniel's own breath after running or a contact (breathing only, never a gasp).
- **The car was too loud:** rain, engine and tyres stood 4 dB below the talk. Now 6 to 8 dB below. `tools/tests/spoken.mjs SCENE` measures each spoken line against what sounds around it.
- **The dispatcher** speaks his four pieces as one, as he was recorded. The words below still change with the pieces.
- **Weak recordings,** mixed with the made sound or rebuilt: `vent_grille` (a steady buzz), `multimeter` and `computer_message` (no beep in them), `music_zero` (almost only noise), `moth` (a hum), `power_up`, `tv_on`, `blink_713`, `klak_fast` (put together from single cracks), `spanner_kick` (distorted). `lift_stop` was not recorded: at the owner's wish it is made from `lift_start`, the same motor running down, with the made brake's clunk quietly under it.
- **Her lullaby** is the melody of the recording, not note for note the tune of D7. Before 4.4 its last note is missing, as the brief wants.
- **Not checked by ear.** Everything was measured, looked at as pictures of the sound, and read by speech recognition. How it feels needs the owner's ears.

## Hands, things to do, no cuts, 24 December 2026

The owner wanted a very interactive hotel, small particles, and a real movement for everything: no paper that simply pops up, no black picture, no jump to another place.

- **His own hands.** A model of its own (`src/arms/`), two arms with fifteen finger joints each. They stay out of sight while he walks (A2) and come up only for a deed. Every finger closes until it touches the thing (`shapes.js`), so nothing hovers in the hand or is cut by it.
- **E is done by a hand** (`touch.js`): it finds the real handle, knob or switch, and what happens happens when the hand has arrived.
- **The plan is an object now.** He takes the folder out of the bag, unfolds it, holds it, folds it up again. The room can be seen round it and goes on. Letters and photographs are held the same way. The brief asked for this in C1.2; until now it was a page laid over the picture. The rule that nothing dangerous begins while he reads (D3.5) still holds.
- **Things to do** (`systems/moves.js`, `data/handy.js`): 128 kinds of small things can be taken, turned, put back or thrown (glass and china break), 17 kinds are carried, 46 are pushed, 21 on the walls answer his hand. Where something was left is kept in the save.
- **Setting down never fails for good.** If there is no room in front of him, he looks for the nearest free place round him, also turned. Only if there is none does he say so and keep it. It is never set down in his own legs or in a doorway.
- **No black picture during play.** The linen shaft and the kitchen lift are real rides, falling and waking happen with his own eyelids, and he turns and pushes the car door open to get out. The dark stays only where it is no transition: the film at the start, loading, skipping the ride with Space, and the darkness that belongs to the script.
- **Still sudden, on purpose:** the blink in 713, E-CRAWL, lamps that die, and that nobody ever sees the Duty or the Registrar move.
- **Particles** (`world/dust.js`): motes in the beam, dust from chairs and drawers, plaster, sparks, drops, splinters, steam, breath in the cold.
- **The first time he took out the plan the picture stood still for 312 ms.** The shaders and the page are now drawn once behind the title. Now 20 ms. `tools/tests/doing.mjs` checks this for all his deeds, `tools/tests/moves.test.mjs` moves about 150 things and looks where they end up.
- **The other people's hands** (`people/grip.js`): the same rule for them. Fingers close round the thing until they lie on it, and the thumb comes from its own side. Sara writes with a pencil whose point stands on the page, Thomas holds the multimeter out on his open hand, the Duty carries a tray and offers the key 713 on his glove, Daniel in the mirror closes his fist round the flashlight. `people.mjs` measures the fingers and the point of the pencil.
- **A bug found on the way:** in 5.4 the Duty was to hold out a key that had never been made for his hand. The scene would have stopped there in the real game; the tests without a picture could not see it. An unknown thing in a hand now shows as an error in every browser test.

## Menu, guide, settings, meters, 24 December 2026

The owner: few words, clean, black, and small meters without words top left.

- **The name stays HOTEL BELLMONT.** It is on every sign, form and screen of the script and in the recorded voices.
- **Title:** black, the name, four lines. What cannot be used isn't shown. One thing else: the key 713 hangs from the upper edge. After the ending (7.3) only its cord is left; before, the key was missing from a key board.
- **Guide:** after «Новая игра», nine keys with a word each, as he has them set. A click, Enter or Space begins; Esc goes back. It is left out with `?scene=`.
- **Settings:** one page from title and pause: Звук, Картинка, Управление. Everything works at once: full screen without going back to the game, sliders of sound play a sample when let go (a line of the Registrar, a latch), and in the pause the right side of the picture stays open, so brightness, sharpness and «Телевизор» are seen on the game itself.
- **Clicks in the menus** have a sound beside the game. Before, they were kept back in the pause and all came at once when the game went on.
- **Noise meter** (`ui/hud.js`): nine bars, the real distance in metres at which he is heard (C7), 14 m is full.
- **The body:** seen from behind, like himself. Every wound now has a place (`systems/body.js`, `marks`): the Guest takes his arm, later his ribs, the Listener and the Mother a leg, steam his right arm. Yellow light, red serious, red and slowly pulsing critical. The words «Лёгкое ранение» are gone.
- **The dressing** goes to the part that is hurt. The turns of the bandage were hidden inside the sleeve; now they lie on it.
- **Notices** stand without a box. What holding E does is named the first four times, then no more.

## Small effects and shadows, 24 December 2026

The owner: look closely at the small effects, and make sure there are shadows.

- **Shadows under lamps were missing.** The flashlight has always thrown real ones. The light of the room is painted into its corners, so whoever walked there threw none, and furniture on a rug stood on nothing. Now (`world/shade.js`) every person and creature has a soft shadow at the feet and one for each of the two lamps that do most there. It falls away from the lamp, grows with the distance and climbs the wall where the floor ends. No lights were added.
- **Furniture** throws soft shadows from the two nearest working lamps (`world/finish.js`), on rugs too, lighter under what stands on legs. A chair or bed he moves takes its shadow along.
- **The Guest on the ceiling** throws none on the floor: the lamps hang below it. Its dark blob on the ceiling (F1.2) is as before.
- **The false Sara** still has a shadow a little too long (B5), now in the right direction.
- **Dust, drops, splashes** were each looked at from near. They are lit by the room's lamps now, the floor no longer cuts them in half, and water leaves a ring. The haze fades out before a wall instead of ending in a hard line.
- **Pushing a bed or cupboard:** he walks along with his hands on it. Before, it rolled off by itself. If there is no room for him at its end he says «С этой стороны не сдвинуть.» (new line, subtitle only).
- **The sleeve** goes on to the shoulder, so its cut end can't be seen when he looks down.
- **A bug found on the way:** the first picture of the game could carry a time of about minus 2.5 s, and small clocks stood still that long.

## Firefox and Zen, 24 December 2026

- **The opening was a black screen in Zen, with the sound going on.** Firefox knows only the older way of telling where the listener stands (`setPosition`), so the sound threw an error in every picture, just before it was drawn. Both ways work now, and a fault in the sound can no longer stop the picture.
- Everything had only been tested in Chrome and Edge. `tools/tests/firefox.mjs` now opens the double-click version in a hidden Zen or Firefox, and is part of `npm test`.

## The car and the outside, 24 December 2026

The owner: there is a hole in the car, and water and grass outside do not look real. "Better quality graphics overall."

- **The car** (`world/cabin.js`) is closed all round: side panels beside the back seat, wheel arches, the inside of the tailgate, posts, sills, the seam at the roof. Checked by painting everything outside pink and looking for it from the seat.
- **The ground** (`world/nature.js`): turf, heather, shingle, cliff, dry-stone wall, tar, concrete and stone are painted textures laid over each other at two sizes, with soft borders that follow noise, slope and height above the water. Real tufts of grass, heather and bracken stand on it and move in the wind.
- **The sea:** waves in four sizes, the sky and the moon in them, surf that knows how far the shore is, a wet edge and a line of weed on the beach. The same water is used on the drive, from the forecourt and from the hotel windows.
- **The drive** (`world/road.js`): new coast, wall, village, street lamps, causeway. It rains, so the clouds are closed and the stars hidden (`overcast`).
- **The forecourt and the last stretch** (`world/yard.js`) had a grey box for a hill and a flat black sea. Now there is a cliff with pines, a shore, boulders, and the hotel has side walls, a roof and chimneys. It is drawn with the sea and sky of the windows, in the same depth as the rooms. `rooms.json` is untouched: `build.js` only leaves the old hill and sea out. The rooms lie where the cliff would be, so nothing of it is drawn inside the house.
- **720 lines instead of 448, with smoothed edges** (F1.2 said 448). The menu offers 448, 720 and 1080. The textures, the 256 colours, noise, trail and glow are as before. The glow keeps its old width.
- **Slow computers** (`engine/pace.js`): under 53 pictures a second the game first drops the smoothed edges, then lines, in three steps. A step that doesn't help is taken back. It is remembered. **Zen and Firefox draw with the small Intel chip on this laptop**, not with the NVIDIA card, so this matters.
- **Three photographs of the opening** (the house, the house in 2003, the team) were taken again with the new surroundings (`tools/make-album.mjs`, with an overcast day only for the photograph).
- **Elliot:** the trousers came through the jacket when he sat, and his fingers went into it when he stood.
- With the front door open the forecourt draws about 200,000 triangles and 260 calls, over the budget of F1.4. It takes about 4 ms on the NVIDIA card, so it stays.

## The owner's second list, 24 and 25 December 2026

Forty points, kept with their state in `docs/owner-list-2.md`. The owner's words win over the brief, so these places of `CLAUDE.md` no longer hold: "no normal maps, Lambert only", 256 colours per texture, the triangle limits of the people, "at most four loud scares", "no score" (there is a low hum now), how rare encounters are, how long the scares of 412 and 713 take, and Sara walking along (C10.3).

**Car and arrival**

- The car has a bonnet, wings and lamps, and one model for driving, stopping and standing parked (`world/car.js`, `world/cabin.js`). Its windows can be seen through from outside. Lamps and beams belong to the car, so nothing stays behind in the air.
- **A narrow rock tunnel takes the place of the wave** that hid the change from road to forecourt (`world/tunnel.js`). The forecourt lies in a hollow of the rock that the tunnel opens into, without a jump.
- Houses of the village stand on the ground, each on its own base; their colours are stone and lime now.
- Voices in the car are told from the car's own place, so they no longer trail behind it. Measured: Elliot 34° left of ahead, Thomas 16° right.

**People**

- Finer models (up to about three times the triangles) with 2048 textures, made with the same free parts. Elliot's cord is gone.
- Everyone has a walk of their own, feet stay where they stand, turning goes through the eyes, head, chest and then the feet. Arms are kept outside the body. Everybody has something to do where they wait (`companion/doing.js`).
- **Sara no longer walks along.** She leaves after 1.2, stands in the rest room in 1.5, speaks by radio in 2.1, and waits at the edge of the pool in chapter 4. All her lines stay. The false Sara of chapter 6 still follows.

**Rooms**

- **A room counts as searched** when its drawers, cupboards, cases, papers and things to take have been seen to. Pictures, taps and small things don't count.
- Doors, lids and drawers swing only as far as there is room. Furniture was moved in 408, 412, 418, 701 and the manager's office. `rooms.json` is unchanged.
- The lift is faster and prepares the next floor while it rides: the doors open 0.23 s after it stops.
- The pictures on the walls are painted anew by scripts in Blender (`assets-src/art`), no download.

**Look**

- One shader does all twelve things the owner named: procedural noise, normal maps, roughness, ambient occlusion, soft shadows with a direction, light under the skin, reflection in floors and water, caustics at the pool, a rim of light, fog with volume, glow of lamps, ACES tones.
- The lamps are about a third darker, and some are broken: each has its own fault (dies, strikes, buzzes, half on), and it can be heard.
- `engine/pace.js` now has five steps for slow computers.

**Fear**

- `creatures/frights.js`: six new frights. The lamps die one after another towards him; it stands there for one blink; the flashlight fails; it hangs over him; all handles turn; it stands behind him in a mirror. Several end with the creature in his face. In two hours a player meets about ten.
- Encounters, voices and signs are more frequent (`data/tuning.js`).
- **412:** he twitches, dark, one blink with the creature in the room and Sara screaming in the doorway, dark, gone. About four seconds. He takes no wound there any more.
- 713: longer blink, a hit and a cry. E-UP and E-CRAWL can end with the creature jumping at him.
- «Меньше вспышек» keeps all of it without quick changes of light.

**Sounds**

- 53 sounds are still made by the game itself. `recording/new-sounds.txt` lists them with a text for each. A picture put straight and a wardrobe have sounds of their own now.

**The pass over every room (25 December)**

- All 380 pictures of rooms were looked at one by one. What still looked blocky was built anew: the aquarium (glass, green water, dead fish), glass cases and the telephone booth (real panes instead of solid blocks), the bust, the meat in the cold store, washing sacks, dress forms, bunk beds, all plants, round pillars (smooth, with foot and head).
- Pictures drawn in code are finer: `world/charts.js` (anatomy, butterflies, sampler, X-rays, posters, three plates of plants), and an engraving of a ship from Blender. The poster «A tidy shop» no longer hangs in guests' bathrooms.
- Crowds, sleepers, the ward and the dining hall are built in slices of a few milliseconds, so preparing a floor no longer stops the picture.
- F1.4: 200,000 triangles indoors (300,000 out of doors with people). At 1920×1080 every floor holds more than 120 FPS on the owner's laptop.
- A room that is drawn and lit lets its building lists go (`Mesher.slim`): a floor takes 32 MB of memory instead of 315, and the pause while the browser cleared up during lift rides is gone.

## 25 December 2026, the owner's third list

- **Car.** The photograph in his hands was set before the car had moved in the same picture, so it jumped. It is set last now: no slip at any frame rate. The black ring in the sky was a power of a number just below zero in the beam of the lighthouse; the same fault is closed in all shaders.
- **Notes on the screen** come in pencil, top right, only for two reasons: a new task (after the thing that gave it is over) and a useful thing he has seen and left behind. Nearly all remarks of the kind "it holds" or "it is locked" are gone or come once. Tasks start with what was really said or tried (`told:`, `tried:` in `data/progress.js`).
- **The yellow mark** has one rule: something useful that he has seen still lies there, or something he has read points there. The thing is drawn small at its place on the plan and crossed out when he takes it. A click tells its name. The cover sheet has a yellow dot at each floor where something waits.
- **Sara** was put into the door of 412 on purpose, as the one who screams there. She is out: she stays where she is and calls by radio afterwards.
- **It comes when looked at** (`creatures/rush.js`). Hanging in the open, looked at or towards (29° round it, 19 m) for about half a second: a scream, then 9.5 m/s over the ceiling or on all fours, and one consequence of C5.4. A shut door, a safe place, hiding, or looking away at once and standing still save him. Then 80 s of peace. Scenes of the script are left alone. It is not one of the five dangers. Changes D3.2, "Seeing it is never punished".
- **Lights out is black.** What used to be "left with everything off" is only there as far as a lamp, a window, a television or an open door gives light (`world/light.js`). His flashlight throws a little back in the room he is in. Replaces "dark is fine, unreadable is not" for rooms without a light. Bulbs go dark in a blackout too. In the dark without a light he is told the key once.
- **Fear.** Frights come about twice as often and from the end of chapter 1. New: it drops from the ceiling and leaps, it stands behind a door he opens, it is there when he folds the map away or turns round quickly, it gallops overhead when he runs. Before a fright everything that hums falls silent. The picture jumps closer. His heart is heard when it is near. The Guest's skin is bruised and dirty. The Listener, the Duty and the Mother are quicker. "Меньше вспышек" softens all of it. Daniel still doesn't gasp.
- **Smoother.** Noise in the shaders comes from a small picture instead of being worked out, and the picture size follows what the graphics chip can do in even steps (`engine/pace.js`).

## 25 December 2026, his next message: shorter drive, new sounds, more fear

- **Drive.** About 3 min 25 s instead of about 4½ min. Every line of the main talk is there; of the two optional talks only one plays, and the pauses are shorter.
- **Second delivery of sounds.** 52 files from `recording/new sounds`, cut and levelled by `tools/import-sounds.mjs` (list in `tools/sound-cuts.mjs`). Loudness measured in the game: only the four big scares are above -10 dB.
- **The Maid** (`creatures/maid.js`, model `assets-src/people`, MakeHuman parts, CC0). A creature with one rule of its own, as D5 asks: she weeps with her face to the wall, and light, running or coming nearer than 2 m makes her turn her head right round, fall over backwards and run on hands and feet at 5.4 m/s. A shut door, a safe place or hiding saves him; light off again at once does, too. One light wound at most. From chapter 2 on floors 2, 3, 4, 5, 7 (after 713) and 10, about every 7 minutes. Her body and her wardrobes also serve five frights: she charges down a corridor, crosses it, hangs down before his face, stands behind him, stands in a wardrobe he opens.
- **Noises nobody makes** (`creatures/noises.js`): 37 kinds, each from a real place, from every 24 to 50 s in chapter 1 to every 8 to 21 s in chapter 6; after seven of them about a minute of nothing. None during speech, reading, an encounter or in a safe place, and the same kind only after nine others. Never three knocks: those belong to somebody else. This replaces "at least 90 s between any two" of C9 for noises only; the events of C9 keep it.
- **The Duty** smiles wider the nearer he has come, and in the end his jaw opens further than a jaw can.
- **Speed in Zen.** The hidden Zen of the tests copies each picture with the processor and never gets past about 40, so its number says nothing about the real window. Measured instead: 7 ms of the game's own work a picture, 6 to 12 ms on the Intel chip.

## 25 December 2026, his next message: much more fear, it vanishes, it is faster, wounds that show, light that seeps in

- **It comes, or it is gone** (`creatures/dread.js`, `vanish`). Looked at while it hangs in the open, it attacks about six times in ten. The other times the lamps blink and it is not there. Then: nothing, or it breathes behind him until he turns, or it gallops to the place above his head, or his flashlight fails and it stands two to four metres before him. Never gone three times running.
- **The attack** (`rush.js`): 19 m/s instead of 9.5, at full speed after a fifth of a second. Ten metres take less than a second. Looking away counts from the scream on, so it can still be escaped. From chapter 3 a shut door is not always the end: four times in ten it comes over the top. The Maid 8.5 instead of 5.4 m/s, danger 7.5 instead of 4.2, the chase in 6.7 in its fast parts 7.5 instead of 4.7; that one still can't be lost.
- **Wounds that show** (`systems/body.js`, `ui/hud.js`). Every attack by the Guest, the Maid, the Listener, the Duty (a scratch, for who keeps staring at him up close) and the Mother hits a definite part of the body, also those that cost something else. Claw marks tear over the whole picture, the drawing top left grows for four seconds, the part burns red with three cuts and stays yellow or red. If he lay on the floor, it is shown as he comes to. «Меньше вспышек» makes it weaker. A scratch never makes an existing wound worse.
- **Light.** With nothing on, a room is black. Light from next door falls in as a wedge through an open door, as a strip under a shut one and as a band over it, with the shadows of whoever stands there. The room as a whole gets a little brighter, the more the door is open.
- **Rooms without light** (`world/decay.js`, `unlit`). About a quarter of the rooms on floors 2 to 7 and 10 start dark in chapter 2, a third in chapter 6; in half of them the small lamps are off as well. The switch works. Never rooms of the script, safe places, corridors.
- **New frights.** `feet`: steps come to his door, two feet stand in the strip of light, the handle turns. `shade`: a long shadow falls through the open door, and in the doorway stands nobody. `under`: something takes his leg from under the bed. `blackout`: all lamps of the floor fail for half a minute, and it comes nearer in the dark; at most every seven minutes. All frights come about a third more often.
- **Found on the way.** If the body had not been made ready for the room, a leap played without anything to see. It is made ready first now. In a dark room the lamp flares up for that moment.
- **Tests.** `tools/tests/dread.test.mjs`. In the two-hour tests the rush at a look now counts as an attack beside the "danger" of C5.3.
- **What the full test run found.** (1) Carried off by the Guest, he could wake in room 317 behind a lock whose key he had not found yet: a way to be stuck for good. The door he was carried through is unlocked now and stays so, also after loading (`creatures/danger.js`, `Daniel.lock`). (2) A fright that only gathers (power failure, feet at the door, steps behind him) held the story back for as long as it lasted; now the story goes on and ends it, and only the leap itself is finished first. (3) The first switching on of the flashlight in a floor with people stopped the picture for 50 to 60 ms, because the shader for their shadows was made then; it is made beforehand now. (4) The speed test opens a new tab every five floors: fifteen reloads in one tab ran the browser out of memory, though the game itself keeps nothing (750 to 900 MB on every floor).

## 25 December 2026, his next message: the map keeps quiet, wounds by body part, noise that counts, a ceiling that shows it

- **Map** (`map/shown.js`). Yellow: something that holds things is still shut there, or a paper or a thing to take still lies there. Green: nothing left. A room he has been in is never white. The map no longer says what is there or where, on no sheet; the notes "still to do" and the pencil note after a loss are gone too. Five containers that can't be reached don't count (`FAR`).
- **Black rooms with a wide opening** (floor 4, lounge). Light from the corridor now falls in along the whole opening (`world/light.js`, `gather`). It fades with distance, so the far end stays dim.
- **The drive** can't be skipped. The film before it still can, after the first time.
- **Wounds** (`systems/body.js`). Six parts, each white, yellow, red or broken (red with black stripes). Legs: slower. Arms: reaching and working take longer. Head: the picture swims (`engine/renderer.js`, `swim`; weaker with «Меньше вспышек»). Body: the next blow costs one state more. How much goes with the state (`BODY` in tuning.js). Where a blow lands is chance, a whole part twice as likely as a hurt one.
- **Dressings** heal one part by one state. He chooses which on the drawing in the bag. 26 instead of 9, on every floor; he carries 6 instead of 3. **The painkiller** was needed for the worst wound. Every wound can be dressed now, so it does something else: for four minutes all wounds hamper him one state less.
- **Noise** (`systems/noise.js`). Doors, drawers, wardrobes, switches, machines, taking things, sitting down and standing up are heard, each as loud as it is. Several at once add up. The bars turn red from 10.2 m on: running on tile, or two loud things together. Running on carpet alone doesn't.
- **It listens** (`creatures/mind.js`, `heed`; `creatures/heard.js`). Quiet slows its clocks by a third, noise runs them up to four times as fast. After five seconds of real din it comes over the ceiling, stops above his head and listens for about four seconds. Stand still, and it goes on. Move or make a noise, and it attacks. At most every 80 s.
- **What the ceiling shows** (`creatures/above.js`). The old sign pressed a tile down by 2 cm for a moment. Nobody could see that. Now, wherever it goes above a room he can see, four hands press from above, one after the other, up to 20 cm: tiles and grilles bend, dust falls, lamps swing. Hard ceilings only drop dust. A new sign crosses the room before his eyes.
- **`sight`** (`creatures/dread.js`). While he walks: dark, half a second of light with it on the ceiling before him, dark, gone, light. At most ten times a game. It does nothing to him.
- **Standing up** has his own recording (`recording/new sounds/stand_up.mp3`): from a chair or a bed, and a longer piece from the floor.
- **Tests.** `tools/tests/heard.test.mjs` (noise, listening, ceiling, `sight`), `meters.test.mjs` (body, dressings), `rules.test.mjs` (map colours).

## 25 December 2026, later: flashlight, seventh floor, fewer scares

- **Flashlight in the hand** (`arms/arms.js`, `arms/work.js`). F and then the map at once left the lamp in his left hand for good, on top of the sheet. Whatever wants that hand now, the lamp goes down into the bag first.
- **Lift doors in the dark** (`world/light.js`, `lightWing`). The doors of every landing had the light of the cabin and shone in a black room. They have the light of the room they stand in now.
- **Floor 7** still opens with the key tagged 713, which lies on the front desk after the pool (ring 5, C8). The spare keys behind the desk looked like the right ones, and a note sent him to reception too early. Now he says that they don't fit, and the note says: the other floors first. `[ДОБАВЛЕНО]`
- **Fewer scares** (`tuning.js`, `fright`; `mind.js`, `shock`). Frights every 75 to 155 s instead of 55 to 120, those that answer to what he does every 65 to 145 s instead of 45 to 110. New: after any scare, whichever it was, 60 s without another; and a room that had one has no second for five minutes. Exceptions: who looks at the Guest is still attacked, and the five dangers of C5.3 keep their own rules. Noises (`noises.js`) are unchanged.

## 25 December 2026, his next wish: every thing of the story can be found, taken and used

New test `tools/tests/items.test.mjs`: a player with the real keys tries every lock without and with what it wants, every button of the lifts, every repair, both photographs, dressing, painkiller, battery, bolt, screwdriver, the papers of Floor Zero, the clues; and takes every thing and reads every paper once more in the rooms as they are late in the story. What it found:

- **The two photographs could not be used at all** (`systems/daniel.js`, `aim`). "Приложить фотографию" was only looked for when he looked at something else, and then dropped. It shows now when he stands within 3 m of the place and looks the right way (before 1.8 m).
- **The bolt of the shortcut on floor 10** (`f10:331`) was called `bolt`, like the bolts he throws. One of those in the bag opened it from the wrong side. It is called `slid` now; old saves are carried over.
- **A tape that was already running** when he came back stopped at the first press, unread. The first press plays it now (`Daniel.use`).
- **The key the Duty gives him** (5.4) was never of any use. At the door of 713 on Floor Zero the lock clicks and he says: «Ключ от вашего номера. Подошёл.» `[ДОБАВЛЕНО]`, once.
- **Thomas's office** (`f01.js`, admin3): the desk is a little narrower. The gap beside it was 61 cm, and one could get stuck there.
- In the two-hour test one attack is enough now, no longer two: scares are rarer, and G2 (7C) asks for "one or two dangers".
- **Nine evenings in nine orders of the floors** (`stress.mjs seeds 1-9`), story on, real keys: all reach the old lift. When the Guest carries the bot off while it reaches for something, it now walks back and goes on. Once, before that, the passenger lift did not start from floor 6 to 8 after its button was pressed; it never came back in some sixteen runs. The bot presses again now and says what held him (`SHOW=1`).

## 25 December 2026, his next wish: scares half as often, noises three times as often, quiet sends it away

Counted in four simulated evenings of about two hours, before and after (`tools/tests/night.test.mjs` prints both and keeps them in bounds).

- **Scares** (`tuning.js`, MIND). Before 62 to 74 an evening. Frights every 200 to 410 s (75 to 155), those that answer to what he does every 170 to 360 s (65 to 145), two minutes of peace after any scare (one). Glimpses and the Maid come about half as often, too, meetings and the Duty a third less often (at half, some evenings had no meeting at all). Not changed: the rush when he looks at it, the few dangers of C5.3, the scenes.
- **Noises** (`tuning.js`, NOISES, and SOUND.far for the life far off). Before 210 to 248 an evening. A third of the time between two; the long nothing comes after twelve instead of seven; thirteen others before one is repeated.
- **Quiet** (`creatures/mind.js`, heed; `creatures/leaving.js`). Within 6 m over him it now stops and listens. Is he quiet for 9 to 16 s (standing or crouching, nothing opened), it gives up: a joint, its steps go off over the ceiling, and for two to four minutes it is far away and does nothing. The same after it came because of his noise and found nothing. Noise brings it back sooner. He writes it down: «Стоит надо мной и слушает. Если не шуметь, уходит.» `[ДОБАВЛЕНО]`

## 25 December 2026, once more: scares half as often again

Four simulated evenings: 15 to 18 scares each, before 33 to 38, and 62 to 74 before his two wishes. This replaces the numbers of the section above.

- `tuning.js`, MIND: frights every 420 to 840 s, those that answer to what he does every 650 to 1300 s, four minutes of peace after any scare. Glimpses, the Duty and the Maid are rarer, too.
- **A bug that made them too frequent:** after a scare the clock for the next one kept the 20 s it had been given at its start, so only the peace after a scare held it back (`mind.js`, scare).
- **Meetings come first** (`mind.js`, meeting). When one is due, the small frights wait up to five minutes for it. Otherwise they always came before it and some evenings had none. Now three or four an evening.

- **Whole test run on the uploaded version** (8c0328b): both complete evenings, careful and hasty, reach the last screen. Four random ones, floors in any order, phones and talks ignored, reach the old lift on floor 11, which is as far as that test goes. Two checks were out of date and are corrected: the number of field notes (one was added), and the reference pictures, which were older than the light through doors.

## 25 December 2026: shut in the last lift

The owner got into the old lift after the chase, pressed 1 himself, and stood behind shut doors on floor 1 for ever. Scene 7.1 holds the doors and waited for a lift that stood still, while the button had already sent it past the third floor. No test had pressed a button there: they all waited, as the scene expects.

- During 7.1 and 7.1a the scene steers the lift, also when it is moving already, and the buttons only click (`lifts.js`, `deaf`; `finale.js`).
- A save made in the lift that stood shut goes on from the start of the ride.
- `tools/tests/lastride.test.mjs`: six ways of pressing buttons, and saves from five moments of the ride. Both tests fail with the old code.
