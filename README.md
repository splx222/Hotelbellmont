# Hotel Bellmont («Не смотри на потолок»)

Browser horror game. The complete brief is `CLAUDE.md`; what has been decided on the way is in `docs/decisions.md`.

**Play:** double-click `index.html`. Or, while developing, `npm install` once and then `npm run dev`.

| Command | Does |
|---|---|
| `npm run dev` | Starts the game at http://127.0.0.1:5174 and reloads it on every change |
| `npm run build:file` | Rebuilds `standalone/game.js`, the double-click version. **Needed after every change**, or the double-click version stays old |
| `npm run build` | The same, plus `dist/` for a web server |
| `AGE=3 sh tools/check-all.sh` | Checks every room for things that stand in each other, flicker or stick out. `AGE` 0 to 3 is the stage of decay |
| `node --no-warnings tools/plan.mjs f2/kitchen` | Draws a room from above in letters, to see where there is space |
| `npm run rooms` | After a change in `src/world/floors/`: rebuilds `rooms.json` and the plan. The map is frozen since phase 2: note the change in `docs/decisions.md` |
| `npm run measure` | Lists every straight stretch of corridor with its doors |
| `npm test` | Rebuilds the double-click version and tests everything, also in a hidden, muted Chrome (about a quarter of an hour) |
| `npm run test:play` | Plays from the car to the old lift in three orders, with keys and fuses (half a minute) |
| `node tools/check-rooms.mjs f3` | Checks every piece of furniture on a floor |
| `sh tools/check-all.sh` | The same for all floors at once |
| `node --no-warnings tools/weigh.mjs f3` | Triangles of every room and piece on a floor |
| `node tools/tests/look.mjs out.jpg "302+torch" "408"` | Pictures of places on one sheet; more in the head of the file |
| `node tools/tests/people.mjs out.jpg` | The people: triangles, blinking, feet, hands, sleepers, mirror |
| `node --no-warnings tools/tests/crawl.mjs` | The Guest goes round its test room at three speeds: no hand slides, nothing goes through anything (`SPEED=follow` for one speed) |
| `node tools/tests/creatures.mjs` | The three creatures in the real game: shapes, ears, leap, hair, who is seen in the water |
| `node tools/tests/creature.mjs out.jpg guest "pose=4,t=3"` | Pictures from a test room; more in the head of the file |
| `node tools/tests/sheet.mjs out.jpg f1/office 302 f7 zero` | Many rooms on one contact sheet; `f7` = a whole floor, `room!` = from its far side |
| `node --no-warnings tools/tests/evening.mjs careful` | The whole game in one go, also `hasty` and `curious`, and a number for another evening |
| `node --no-warnings tools/tests/reach.mjs [f3]` | Can everything that E is meant for be reached by hand? |
| `node tools/tests/pictures.mjs compare [f3]` | Two pictures of every room against the kept ones. `base` keeps the new ones after a wanted change |
| `node tools/tests/pauses.mjs [start] [f1]` | Opening times, and every pause over 50 ms while walking and riding. Run it alone |
| `node --no-warnings tools/tests/stress.mjs seeds 1-10` | Random evenings. Also `saves 1/3`, `leave 1/3`, `poor` |
| `node tools/tests/rough.mjs long 180` | Three hours in the real browser, faster than the clock, memory watched. Also `slow`, `window`, `focus`, `card`, `edge` |
| `node tools/tests/heavy.mjs [f1] [torch]` | The dearest view of every room against 150,000 triangles and 250 draw calls |
| `node --no-warnings tools/variety.mjs [f1]` | Counts things, kinds, shapes and looks, and names what repeats or is bare |
| `node tools/tests/film.mjs out.jpg 2.4 "12:0:0" "30:1.2:0"` | Pictures of a scene while it plays: seconds, turn, up or down; more in the head of the file |
| `node tools/tests/motion.mjs [door]` | How smoothly doors, drawers, lifts and the player move: time, top speed, jerk |
| `node --no-warnings tools/tests/jolts.mjs follow` | Whether a bone of the Guest or the Listener jumps from one picture to the next |
| `node tools/tests/gait.mjs out.jpg walk` | Somebody walking, running, turning or stopping, step by step on one sheet |
| `node tools/tests/meet.mjs out.jpg down stand` | Pictures of the creatures as he meets them in the hotel. Without names: all of them |
| `NIGHT=0 node --test tools/tests/night.test.mjs` | Two hours of play by a walking player, in about a minute: counts what is seen, met and dangerous. `SHOW=1` lists it |
| `node tools/make-lines.mjs check` | Compares every spoken line with `CLAUDE.md`, letter for letter. Without `check` it writes `lines.json` again |
| `node tools/import-voices.mjs [NAME]` | Cuts the recordings in `recording/Voices/` (NAME.mp3 or .wav) into lines as `recording/cuts.json` says, levels and packs them, then runs `level-voices.mjs`. Afterwards `recording/check.html` plays each line beside its text |
| `node tools/level-voices.mjs` | Makes each line as loud over the wireless, a telephone or a tape as in the room |
| `node tools/import-sounds.mjs [name]` | Cuts the sounds in `recording/sounds/` as `tools/sound-cuts.mjs` says and packs them; without a file the game keeps its own |
| `node tools/tests/spoken.mjs 0.1` | How loud each spoken line of a scene is against what sounds around it. `film 75`: the opening |
| `node tools/tests/doing.mjs` | Takes out the plan, takes and carries things, rides down a shaft and falls, at full size: no picture may take longer than 50 ms |
| `node tools/tests/menu.mjs FOLDER` | Pictures of the menu, the guide, the settings and the small meters |
| `node tools/tests/browser.mjs setup` | Every setting does what it says, the guide, the meters. Other parts by name: playthrough, keys, route, speed … |
| `node tools/tests/loud.mjs` | How loud each floor, step, scare and voice is in the running game |
| `node tools/make-album.mjs` | Makes the photographs and film clips of the opening again |
| `node tools/rooms-list.mjs f3` | Lists the rooms of a floor with their positions |
| `node tools/tests/ghostwalk.mjs f3` | Walks a floor in real time, silently. Needs ghost-test |

**Keys** (all but the mouse can be changed in the settings, page «Управление»)**:** mouse and WASD · Shift run · C crouch · **E** use, **hold E** for the quiet or second way (open slowly, keyhole, hide) · **Tab** or **M** plan, notes, papers and bag · **F** flashlight, wheel changes its mode · **R** new battery, or turn a paper over · **Q** throw a bolt, or the thing he holds · Esc pause. With **E** he also takes small things, carries chairs and boxes and pushes heavy furniture; **E** again puts them down.

In the address: `?scene=3.4` opens a scene, `?debug` shows position, speed and frame rate (also the key left of 1), `?seed=77` fixes chance. They can be joined: `?debug&scene=test`. `?nostory` is the hotel without its script and its creatures.

**Places:** `?scene=f8` a floor, `?scene=408` a room, `?scene=3.4` the place of a scene, `?scene=arrival` the car. With `?debug` the key **O** opens all doors, **J** jumps one ring ahead, **H** wounds him. **[** and **]** choose one of the 41 events, map lies, changes of the safe rooms and field notes, **\\** starts it. `?free` starts with nothing locked.

**The models:** `index.html?models` shows every model with its triangle count. `?models=creatures`, `people`, `items`, `machines`, `kit` or `built` opens one page, `&only=car,phone` picks some. `node tools/tests/models.mjs out.jpg machines` makes a picture of a page.

**The people** are built by Blender scripts: `cd assets-src/people/pipeline`, then `sh run.sh sara duty` writes `src/people/models/*.glb`. Poses are in `src/people/poses.js`, who sleeps where in `src/world/rooms/f00.js`.

**The creatures' test rooms** (phase 6C, nothing there thinks yet):

| Address | What one sees | Keys |
|---|---|---|
| `?scene=guest` | The Guest makes its round: floor, wall, ceiling, pipes, vent, door gap | **1** to **0** ten shapes, **G** back to the round, G again: the next speed |
| `?scene=listener` | The Listener in a corner | **1** listens, **2** crawls, **3** sits and breathes, **4** leaps, **T** a noise where you look |
| `?scene=mother` | A pool. The true Mother is only in the water, the figure stands elsewhere | **1** to **4** shapes, **5** goes under |

Their models are built by Blender scripts: `cd assets-src/creatures`, then `sh run.sh guest listener mother`.

**Recording:** open `recording/index.html` for every line by voice and the list of sounds. Finished files go into `recording/Voices/` and `recording/sounds/`. After an import, run `npm run build:file` for the double-click version. `node tools/make-recording.mjs` writes the lists again from `CLAUDE.md`.

**The world outside the windows** is `src/world/vista.js`: one island for all of them. The strengths of the picture are in `src/data/look.js`.

**The plan** of all floors: open `docs/plan/plan.html`.

Saves live in the browser. The double-click version and the `npm run dev` version have separate saves.
