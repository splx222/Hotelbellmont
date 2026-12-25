// The sounds the game still makes in code, for the owner to replace: [file name, key in the game, seconds, L = loop, prompt, where it is heard, how much it matters 1–3].
// node tools/new-sounds.mjs writes recording/new-sounds.txt. import-sounds.mjs takes a file of this list whole, without the silence at both ends.
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const L = 1, _ = 0;
export const NEW = [
  ['SCARES', [
    ['guest_shriek', 'guest_shriek', 2, _, 'A tall inhuman creature shrieks straight into your face, sudden, torn, half scream half animal, wet throat, very close, no echo', 'When the creature jumps at you out of the dark, room 713'],
    ['sara_scream', 'sara_scream', 2, _, 'A woman screams in pure terror, one long scream, small hotel room, real, not theatrical', 'Room 412: Sara in the doorway. Your voice for Sara would fit best'],
    ['low_hit', 'low_hit', 3, _, 'Deep dark cinematic impact, a huge low boom with a metallic edge that you feel in the chest, short tail', 'Under every jump scare'],
    ['lamp_dies', 'lamp_dies', 1, _, 'All lamps of a corridor go out at once: a heavy electric clunk, a short spark, the hum dies', 'The lights go out in a scare'],
    ['lamp_strike', 'lamp_strike', 1, _, 'A broken fluorescent tube strikes and fails: two or three small electric ticks and a very short buzz', 'Broken lamps flicker'],
  ]],
  ['THE HOTEL IN THE DARK', [
    ['dread', 'dread', 20, L, 'Very low uneasy drone, almost only felt, slow beating between two deep tones, distant air, no melody, no music', 'Under everything, louder the deeper the story goes'],
    ['far_groan', 'far_groan', 6, _, 'Far away in a huge old building something groans, half building, half throat, through many walls', 'Now and then, from nowhere'],
    ['far_scream', 'far_scream', 3, _, 'A distant human scream several floors away, muffled through walls and air shafts, long echo', 'Now and then, from chapter 2'],
    ['far_drag', 'dragFar', 4, _, 'Something heavy is dragged over a floor above, two pulls, then it is dropped, muffled through the ceiling', 'Now and then, from above'],
    ['far_murmur', 'murmur', 6, L, 'Several people talk quietly behind a wall, no word can be understood', 'Behind some doors'],
    ['far_murmur_short', 'murmurShort', 2, _, 'One man says a short sentence behind a wall, no word can be understood', 'Behind some doors'],
    ['far_murmur_polite', 'murmurPolite', 3, _, 'A polite hotel clerk says one sentence out of a broken loudspeaker, no word can be understood', 'Dead loudspeaker'],
  ]],
  ['DOORS, FURNITURE, HANDS', [
    ['picture_straight', 'picture_straight', 1, _, 'A framed picture on a wall is pushed straight by hand: wood slides softly over wallpaper and touches the wall once, very quiet, close', 'Straightening a picture'],
    ['wardrobe_scary_open', 'wardrobe', 3, _, 'An old heavy hotel wardrobe door opens very slowly, a long deep unsettling creak, the empty inside answers', 'Opening a wardrobe. Replaces your first one'],
    ['wardrobe_scary_close', 'wardrobeShut', 2, _, 'An old heavy wardrobe door creaks shut and knocks once against the frame, hollow', 'Closing a wardrobe. Replaces your first one'],
    ['iron_door_creak', 'metalCreak', 3, _, 'A rusty steel door moves on its hinges, long low metal groan', 'Technical doors'],
    ['case_creak', 'creak', 1, _, 'A wooden lid opens with a short dry creak', 'Cases, boxes, chests'],
    ['stand_up', 'stand_up', 2, _, 'A person stands up: clothes, the weight goes to the feet, one step', 'Daniel gets up from a chair, a bed or the floor'],
    ['wood_touch', 'wood', 1, _, 'A small wooden thing is moved on a wooden table, short, dull, dry', 'Small wooden things, boxes'],
    ['latch', 'latch', 1, _, 'A small metal latch snaps open, close, dry', 'Suitcase locks, door bolts, the car door'],
    ['castor_squeak', 'squeak', 1, _, 'Old rubber castors squeak once as a trolley is pushed a little', 'Trolleys, wheelchair, a door that closes by itself'],
    ['till_open', 'till', 1, _, 'An old mechanical cash till rings and its drawer springs open', 'Cash till'],
    ['typewriter_key', 'typekey', 1, _, 'One key of an old typewriter is struck', 'Typewriter'],
    ['billiard_hit', 'billiard', 1, _, 'Two billiard balls touch, one rolls and knocks on the cushion', 'Billiard room'],
    ['piano_note', 'piano', 3, _, 'One low note on an old piano that is slightly out of tune, it rings for a while', 'Piano'],
    ['match_strike', 'match', 1, _, 'A match is struck and catches fire, close, dry', 'Candles, lanterns'],
    ['candle_blow', 'blow', 1, _, 'A short breath blows a candle out', 'Candles, lanterns'],
    ['glass_break', 'glassBreak', 2, _, 'A drinking glass falls and breaks on a hard floor, pieces scatter', 'Something thrown or dropped'],
    ['bolt_hit', 'boltHit', 1, _, 'A steel bolt is struck once with a tool, dull', 'Repairs'],
  ]],
  ['MACHINES', [
    ['lamp_hum', 'hum', 8, L, 'Low steady electric hum of a transformer', 'Switch rooms, old devices'],
    ['tube_hum', 'tubeHum', 8, L, 'Quiet buzzing of fluorescent tubes, steady', 'Light boxes'],
    ['motor_run', 'motorRun', 8, L, 'An old electric motor runs steadily in a workshop', 'Workshop, floor 9'],
    ['engine_stop', 'engineStop', 3, _, 'A big diesel generator is switched off and runs down', 'Generator'],
    ['steam_rise', 'steamRise', 3, _, 'Steam pressure rises in a pipe until it hisses loudly', 'Valves on floor 9'],
    ['gas_ring_on', 'gasOn', 1, _, 'A gas ring of a kitchen stove is lit with a soft whump', 'Kitchen'],
    ['gas_ring', 'gas', 6, L, 'A gas flame burns quietly on a kitchen stove', 'Kitchen'],
    ['fire', 'fire', 10, L, 'A small fire burns in an iron stove, quiet crackling', 'Stoves'],
    ['fridge_open', 'fridge', 1, _, 'An old refrigerator door is pulled open, rubber seal and rattling bottles', 'Kitchen, bars'],
    ['fridge_close', 'fridgeShut', 1, _, 'An old refrigerator door falls shut, bottles rattle', 'Kitchen, bars'],
    ['fridge_hum', 'fridgeHum', 8, L, 'An old refrigerator hums and trembles', 'Kitchen, bars'],
    ['needle_down', 'needle', 1, _, 'The needle of a gramophone is put on a dusty record', 'Gramophone'],
    ['needle_up', 'needleOff', 1, _, 'The needle of a gramophone is lifted off a record, short scratch', 'Gramophone'],
    ['radio_music', 'radioMusic', 20, L, 'Old dance band music from a small weak radio, no singing', 'Radios in the rooms'],
    ['tv_tone', 'tvTone', 5, L, 'Steady test tone of a television after the end of the programme', 'Televisions'],
  ]],
  ['WATER AND THE CAR', [
    ['bath_run', 'bathRun', 8, L, 'Water runs into a half full bath', 'Baths'],
    ['pool_lap', 'lap', 10, L, 'Small waves lap quietly against tiles in a huge empty swimming hall', 'Pool'],
    ['car_tyres', 'carTyres', 10, L, 'Car tyres on a wet narrow road, heard from inside the car', 'The drive'],
    ['rain_roof', 'rainRoof', 10, L, 'Heavy rain on the roof of a car, heard from inside', 'The drive'],
  ]],
  ['BETTER SECOND TRIES (you gave these, they came out weak or short)', [
    ['multimeter', 'multimeter', 1, _, 'A multimeter beeps once, short and thin', 'Measuring'],
    ['computer_message', 'computer_message', 1, _, 'A 1990s computer shows a message with one dull beep', 'Computers'],
    ['vent_grille', 'grilleRattle', 2, _, 'A loose metal air grille rattles as something passes behind it', 'Vents'],
    ['moth', 'moth', 3, _, 'A moth flutters against a glass lamp', 'Lamps'],
    ['music_zero', 'music_zero', 30, L, 'Very quiet old hotel waltz, slightly too slow, from many small ceiling speakers along an endless corridor, no singing', 'Floor Zero'],
    ['spanner_kick', 'clank', 3, _, 'A heavy steel spanner is kicked over a metal floor, loud clatter in a narrow pipe corridor', 'B-12'],
  ]],
];
export const flat = NEW.flatMap(([, l]) => l);
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const n = flat.length, head = `HOTEL BELLMONT: SOUNDS STILL TO COME (${n})\n\nThe game made these itself. Each one works already, yours will simply take its place.\nSave each file under the name given, as mp3 or wav, in the folder recording/sounds. Not all are needed: any you leave out stays as it is.\nThe most important ones stand first. LOOP = it goes round and round, so it should stay even.\nVolume doesn't matter, it is set when they go in.\n\n\n`;
  fs.writeFileSync(fileURLToPath(new URL('../recording/new-sounds.txt', import.meta.url)), head + NEW.map(([g, l]) => `${g}\n\n` + l.map(([f, , s, loop, p, w]) => `${f}.mp3   ${s} s${loop ? '   LOOP' : ''}\n${p}${/music|tune|waltz/.test(p) ? '' : ', no music'}.\nUsed: ${w}`).join('\n\n')).join('\n\n\n') + '\n'); console.log(n, 'sounds → recording/new-sounds.txt');
}
