// Writes the folder recording/: one text per voice to paste into ElevenLabs, the list of sounds, and one page with everything and copy buttons.
// node tools/make-recording.mjs
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { readLines } from './voice-lines.mjs';
import { SOUNDS } from './sound-list.mjs';
const DIR = new URL('../recording/', import.meta.url), how = JSON.parse(readFileSync(new URL('./voice-direction.json', import.meta.url), 'utf8'));
// file name, Russian name, who, a description to find or design the voice with, the voice's plain manner (v4 tag after a line with a special one), what to know
const CAST = [
  ['DANIEL', 'Даниэль Морроу', 'Male, 34', 'A 34-year-old man, an engineer. Low, dry, slightly tired voice, precise and calm. Speaks quietly and close to the microphone. When he is afraid he gets quieter, never louder.', 'calm, tired', 'The player. The creature copies his voice, so some lines here are the creature: same voice, same settings. You hear him most, so make this voice the best one.'],
  ['SARA', 'Сара Миллер', 'Female, 31', 'A 31-year-old woman, a researcher. Warm, quick, precise voice, attentive and calm, natural speech without theatrics.', 'natural, warm', 'Real Sara, false Sara and her imitated voice are all in this one file. Never use another voice or other settings for the false one: the player must not be able to tell by sound.'],
  ['THOMAS', 'Томас Рид', 'Male, 52', 'A 52-year-old man, leader of the expedition. Dry, tired authority, slightly rough voice, short sentences. He is hiding something.', 'dry, calm', 'The line that says "Это Томас Рид. Четырнадцатое октября…" is from 1994, nine years younger. The same voice is fine.'],
  ['ELLIOT', 'Эллиот Грей', 'Male, 29', 'A 29-year-old man, radio and camera technician. Light, fast, joking voice with nerves underneath.', 'casual', 'The creature uses his voice from scene 1.6 on. In scene 6.4 he is half asleep, slow and content.'],
  ['REGISTRAR', 'Регистратор', 'Male, ageless (sounds about 50)', 'An ageless man, receptionist of a grand old hotel. Perfect manners, smooth, even voice, every word weighted the same, never any emotion.', 'polite, even', 'The hotel\'s one voice: the man at the desk, the lift, the loudspeakers and the television.'],
  ['DOUBLE', 'Двойник Даниэля', 'Male, 34. The same voice as Daniel', 'Use exactly the voice you made for DANIEL. He is rested, completely calm, almost friendly. No fear at all.', 'rested, calm', 'Scene 6.5. Same voice as DANIEL, generated separately because he sounds rested.'],
  ['MOTHER', 'Мать', 'Female, about 35', 'A woman of about 35. Very soft, slow, breathy, extremely close voice, sad and gentle, wrong in its calm.', 'soft, slow', 'The being in the pool. "Спи, малыш… спи…" is sung very quietly.'],
  ['LISTENER', 'Слушатель', 'No gender, whisper only', 'A whispering creature. Only breath and whisper, no voiced sound, slow, neither man nor woman.', 'breathy whisper', 'Every line is whispered.'],
  ['DUTY', 'Дежурный', 'Male, about 60', 'A man of about 60, an old-fashioned hotel page. Polite, soft, smiling voice, a different man from the receptionist.', 'polite, even', 'Must not sound like REGISTRAR.'],
  ['ROBERT', 'Роберт, «Неизвестный голос»', 'Male, 40', 'A 40-year-old man, far away and exhausted. Weak, pleading, breath in the voice.', 'faint, tired', 'Thomas\'s brother: the voice on the telephone, on the tape of 1994 and on the old radio.'],
  ['STRANGER', 'Неизвестный человек', 'Male, about 45', 'An ordinary man of about 45, a hotel guest who has been lost for a long time. Polite, confused, quiet.', 'quiet, confused', 'Voices behind doors. The whispers in the cave are made from these lines too.'],
  ['MAN_311', 'Человек в номере 311', 'Male, 60', 'A 60-year-old man, very hoarse, weak, speaks with effort, almost a whisper.', 'hoarse, quiet', 'Only a voice under a blanket.'],
  ['MAN_412', 'Человек в номере 412', 'Male, 70', 'A 70-year-old man, gentle, slightly hoarse, talkative and friendly, a little absent.', 'gentle, hoarse', 'A different old man from 311. The last line is no longer human: slow and cold.'],
  ['RESEARCHER', 'Исследователь (доктор)', 'Male, about 55', 'A 55-year-old scientist dictating to a tape recorder at night. Educated, tired, frightened underneath.', 'tired', 'Old tape, scene 3.4.'],
  ['TAPE_VISITOR', 'Голос из коридора', 'Male, about 40', 'A friendly man of about 40, calm, almost too calm.', 'calm, friendly', 'The one who comes to the doctor\'s door on the same tape.'],
  ['TAPE_WOMAN', 'Женщина на кассете', 'Female, about 40', 'A 40-year-old nurse of the 1970s, worried, speaks low.', 'low, worried', 'Tape in the children\'s room, scene 4.4.'],
  ['TAPE_MAN', 'Мужчина на кассете', 'Male, about 50', 'A 50-year-old man in charge, short, firm, impatient.', 'firm', 'The same tape.'],
  ['TAPE_CHILD', 'Ребёнок на кассете', 'Child, about 6', 'A small child of about 6, clear, serious, not frightened. If your plan has no child voice, take a light young female voice.', 'innocent', 'The same tape.'],
  ['POOL_WORKER', 'Сотрудник', 'Male, about 45', 'A 45-year-old maintenance worker, tired, plain speech, becomes horrified in the last line.', 'tired', 'Tape in the observation room, scene 4.4a.'],
  ['POOL_COLLEAGUE', 'Другой голос', 'Male, about 30', 'A 30-year-old colleague, curious, quiet.', 'quiet, curious', 'The same tape.'],
  ['ANNOUNCER', 'Женский голос по радио', 'Female, about 40', 'A 1970s radio announcer, woman of about 40, warm, perfectly polite, slightly old-fashioned.', 'warm, polite', 'The strange signal in the car, scene 0.1.'],
  ['NARRATOR', 'Рассказчик', 'Male, about 60', 'A 60-year-old man, narrator of a documentary film. Low, warm, unhurried voice, clear and calm, close to the microphone. He knows the place well and gives nothing away. Not a horror trailer voice.', 'calm, warm', 'The narrator at the very beginning, over the old photographs. Read slowly, with quiet pauses. Must not sound like REGISTRAR or DISPATCHER.'],
  ['DISPATCHER', 'Диспетчер', 'Male, about 50', 'A 50-year-old dispatcher on a radio, calm, official, a little bored.', 'calm, official', 'The voice in the opening film.'],
  ['STANDING', 'Один из стоящих', 'Male, any age', 'A man who whispers without moving, almost no breath.', 'whispers', 'One of the thirty people who face the wall, scene 5.3a.'],
  ['GUEST', 'Постоялец, его собственный голос', 'Not human. Very deep male', 'Something enormous that learned to speak. Extremely deep, very slow, no emotion, every syllable separate, still easy to understand.', 'very slow, very deep', 'Heard once in the whole game, scene 7.1a. Please make four or five takes. I add stone and joints underneath.'],
];
const EXTRA = ['DANIEL_BREATH', 'Даниэль без слов', 'Male, 34. The same voice as Daniel', 'Use exactly the voice you made for DANIEL. Only breath and pain, no words.', '', 'Only Eleven v4 can do this. If it sounds silly, leave it out and I make these sounds in code.'];
const BREATH = ['breathes calmly through the nose, close to the microphone', 'breathes hard after running, slowly calming down', 'holds his breath, then lets it out quietly', 'short quiet grunt of light pain', 'sharp grunt of pain through clenched teeth', 'heavy pain, breath knocked out of him', 'walks with a wounded leg, short strained breaths'];
// numbers and Latin letters are written out for the speaker only. The subtitles keep the brief's spelling
const SAY = [[/В 1968 году|в 1968 году/g, 'в тысяча девятьсот шестьдесят восьмом году'], [/^В 1994 году/, 'В тысяча девятьсот девяносто четвёртом году'], [/B-12/g, 'бэ-двенадцать'], [/04B/g, 'ноль-четыре-бэ'], [/713/g, 'семьсот тринадцать'], [/306/g, 'триста шесть'], [/октября 1994 года/g, 'октября тысяча девятьсот девяносто четвёртого года'], [/октябре? 1994 года/g, '$&'], [/фотографии 1994 года/g, 'фотографии тысяча девятьсот девяносто четвёртого года'], [/Четырнадцатое октября 1994 года/g, 'Четырнадцатое октября тысяча девятьсот девяносто четвёртого года']];
const say = (t) => { for (const [a, b] of SAY) t = t.replace(a, b); return t.replace(/^бэ/, 'Бэ').replace(/[«»]/g, ''); };
const PLACE = { '0.0': 'Opening film', D8: 'Free lines, used at any time', 'D4.4': 'Looking up', E6: 'Room 713', E11: 'Extra talk', 'E10.1': 'Room 206', 'E10.2': 'Room 412', 'E10.3': 'Old radio' };
const lines = readLines(), all = [], json = {}, copied = /Голос (Даниэля|Сары|Эллиота|Томаса)|голос Даниэля|голосом|ненастоящ|Имитация|Необычные/;
const fake = (q) => q.name !== 'Голос Томаса по рации' && (copied.test(q.name) || (q.scene === '7.3' && q.name === 'Постоялец') || (q.scene === '2.2' && q.name === 'Телевизор') || (q.voice === 'SARA' && ['6.1', '6.2', '6.3', '6.6'].includes(q.scene)) || (q.voice === 'ELLIOT' && ['4.1', '4.5', '6.3'].includes(q.scene)) || (q.voice === 'ELLIOT' && q.scene === '3.6'));
for (const [file, ru, who, voice, plain, note] of CAST) {
  const mine = lines.filter((q) => q.voice === file); let was = '';
  const v4 = mine.map((q) => { const h = how[q.id] ?? '', tag = h || (was ? plain : ''); was = h; return (tag ? `[${tag}] ` : '') + say(q.text); });
  all.push({ file, ru, who, voice, note, lines: mine.map((q, i) => ({ id: q.id, at: PLACE[q.scene] ?? q.scene, text: q.text, how: how[q.id] ?? '', fake: fake(q), added: q.added, isNew: !!q.isNew, v4: v4[i], v2: say(q.text) })) });
  json[file] = mine.map((q) => ({ id: q.id, scene: q.scene, name: q.name, text: q.text, say: say(q.text) }));
}
all.splice(1, 0, { file: EXTRA[0], ru: EXTRA[1], who: EXTRA[2], voice: EXTRA[3], note: EXTRA[5], lines: BREATH.map((b, i) => ({ id: `breath-${i + 1}`, at: '', text: `(${b})`, how: '', v4: `[${b}]`, v2: '' })) });
json.DANIEL_BREATH = BREATH.map((b, i) => ({ id: `breath-${i + 1}`, text: b }));
const GAP4 = '\n\n[long pause]\n\n', GAP2 = '\n<break time="2.5s" />\n';
// Multilingual v2 takes 10,000 characters at once: longer voices come in parts that end after a whole line
const parts = (list, key, gap, max) => { const out = [[]]; let n = 0; for (const l of list) { const c = l[key].length + gap.length; if (n + c > max) { out.push([]); n = 0; } out.at(-1).push(l[key]); n += c; } return out.map((p) => p.join(gap)); };
for (const c of all) { c.t4 = parts(c.lines, 'v4', GAP4, 90000); c.t2 = c.file === 'DANIEL_BREATH' ? [] : parts(c.lines, 'v2', GAP2, 9500); c.small = c.lines.length > 60 ? parts(c.lines, 'v4', GAP4, 3200) : []; }
rmSync(new URL('voices/', DIR), { recursive: true, force: true }); for (const d of ['voices/v4/', 'voices/v2/', 'finished/voices/', 'finished/sounds/']) mkdirSync(new URL(d, DIR), { recursive: true });
const put = (f, t) => writeFileSync(new URL(f, DIR), t);
for (const c of all) { c.t4.forEach((t) => put(`voices/v4/${c.file}.txt`, t + '\n')); c.t2.forEach((t, i) => put(`voices/v2/${c.file}${c.t2.length > 1 ? '_' + (i + 1) : ''}.txt`, t + '\n')); }
put('lines.json', JSON.stringify(json, null, 1));
const sounds = SOUNDS.flatMap(([g, l]) => l.map((s) => ({ g, name: s[0], sec: s[1], loop: s[2], prompt: s[3] + (/no music|music|waltz|tune/.test(s[3]) ? '' : ', no music'), where: s[4] })));
put('sounds.txt', SOUNDS.map(([g]) => `${g.toUpperCase()}\n\n` + sounds.filter((s) => s.g === g).map((s) => `${s.name}.mp3   ${s.sec} s${s.loop ? '   LOOP' : ''}\n${s.prompt}.\nUsed: ${s.where}`).join('\n\n')).join('\n\n\n') + '\n');
put('characters.txt', all.map((c) => `${c.file}\n${c.ru}. ${c.who}. ${c.lines.length} lines\nVoice: ${c.voice}\nNote: ${c.note}\n\n` + c.lines.map((l, i) => `${i + 1}. ${l.text}${l.how ? `   (${l.how})` : ''}`).join('\n')).join('\n\n\n----------------------------------------\n\n\n') + '\n');
const total = (k) => all.reduce((n, c) => n + c[k].reduce((a, t) => a + t.length, 0), 0), sum = { voices: all.length, lines: lines.length, v4: total('t4'), v2: total('t2'), sounds: sounds.length, seconds: sounds.reduce((n, s) => n + s.sec, 0) };
put('index.html', readFileSync(new URL('./recording-page.html', import.meta.url), 'utf8').replace('/*DATA*/', () => 'const DATA=' + JSON.stringify({ all, sounds, groups: SOUNDS.map((g) => g[0]), sum }).replace(/</g, '\\u003c')));
console.log(sum, all.map((c) => `${c.file} ${c.lines.length} lines, v4 ${c.t4.join('').length}, v2 ${c.t2.map((t) => t.length)}, small ${c.small.length}`).join('\n'));
