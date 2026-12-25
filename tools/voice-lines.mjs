// Reads every spoken line of the brief (CLAUDE.md, parts D and E). The brief is the only source: nothing is typed here twice.
// Used by make-voice-scripts.mjs now and by the scenes in phase 7B later.
import { readFileSync } from 'node:fs';
const clean = (t) => t.replace(/`\[[^`]*\]`/g, '').replace(/\*\*/g, '').trim();
// who speaks with whose voice: the script's name for the speaker, sometimes only in one scene ('scene|name')
export const VOICE = {
  'Даниэль': 'DANIEL', 'Даниэль, тихо': 'DANIEL', 'Даниэль по рации': 'DANIEL', 'Телевизор, голос Даниэля': 'DANIEL', 'Голос Даниэля': 'DANIEL', '7.3|Постоялец': 'DANIEL', '2.2|Телевизор': 'DANIEL',
  'Двойник Даниэля': 'DOUBLE', 'Двойник': 'DOUBLE',
  'Сара': 'SARA', 'Сара, шёпотом': 'SARA', 'Сара по рации': 'SARA', 'Настоящая Сара': 'SARA', 'Настоящая Сара по рации': 'SARA', 'Голос Сары': 'SARA', 'Голос Сары из вентиляции': 'SARA', 'Сара голосом Сары': 'SARA', 'Сара голосом Постояльца': 'SARA', 'Постоялец голосом Сары': 'SARA',
  'Томас': 'THOMAS', 'Томас по рации': 'THOMAS', 'Томас, запись': 'THOMAS', 'Голос Томаса': 'THOMAS', 'Голос Томаса по рации': 'THOMAS', 'Постоялец голосом Томаса': 'THOMAS',
  'Эллиот': 'ELLIOT', 'Эллиот по рации': 'ELLIOT', 'Голос Эллиота': 'ELLIOT', 'Постоялец голосом Эллиота': 'ELLIOT',
  'Регистратор': 'REGISTRAR', 'Регистратор, шёпотом': 'REGISTRAR', 'Голос из динамика': 'REGISTRAR', 'Голос из динамика, почти неслышно': 'REGISTRAR', 'Телевизор': 'REGISTRAR', 'Голос лифта': 'REGISTRAR', 'Голос отеля': 'REGISTRAR',
  'Дежурный': 'DUTY', 'Мать': 'MOTHER', 'Женщина тихо напевает': 'MOTHER', 'Слушатель': 'LISTENER', 'Слушатель, шёпотом': 'LISTENER',
  '2.3|Человек': 'MAN_311', '2.3|Голос': 'MAN_311', '2.3|Голос за спиной': 'MAN_311', 'E10.2|Человек': 'MAN_412',
  '1.2|Неизвестный голос': 'ROBERT', '1.4|Неизвестный голос': 'ROBERT', '5.3|Неизвестный голос': 'ROBERT', '5.3|Голос': 'ROBERT',
  '2.5|Неизвестный голос': 'STRANGER', '2.1|Голос из комнаты': 'STRANGER', '2.1|Голос': 'STRANGER',
  'Женский голос по радио': 'ANNOUNCER', '0.1|Женский голос': 'ANNOUNCER',
  'Исследователь': 'RESEARCHER', '3.4|Голос из коридора': 'TAPE_VISITOR', '3.4|Голос': 'TAPE_VISITOR',
  '4.4|Женский голос': 'TAPE_WOMAN', '4.4|Мужской голос': 'TAPE_MAN', '4.4|Ребёнок': 'TAPE_CHILD', 'Сотрудник': 'POOL_WORKER', 'Другой голос': 'POOL_COLLEAGUE',
};
// lines the brief gives in «» without a speaker's name in front: [scene, the text as it stands there, voice, name]
const QUOTED = [
  ['0.0', 'Объект не использовался почти девять лет. Ваша задача — провести первичное обследование, проверить состояние инженерных систем и подготовить здание к демонтажу', 'DISPATCHER', 'Диспетчер по рации'],
  ['0.0', 'Отель «Беллмонт» открылся в 1968 году на острове у берегов Шотландии', 'NARRATOR', 'Рассказчик'],
  ['0.0', 'Одиннадцать этажей под землёй: ресторан, бассейн, кинотеатр, восемьдесят шесть номеров', 'NARRATOR', 'Рассказчик'],
  ['0.0', 'Сюда приезжали, чтобы забыть о внешнем мире', 'NARRATOR', 'Рассказчик'],
  ['0.0', 'В 1994 году отель внезапно закрылся', 'NARRATOR', 'Рассказчик'],
  ['0.0', 'Вас зовут Даниэль Морроу', 'NARRATOR', 'Рассказчик'],
  ['0.0', 'Вам тридцать четыре года, вы инженер', 'NARRATOR', 'Рассказчик'],
  ['0.0', 'Сегодня ночью вы едете туда в составе группы из четырёх человек', 'NARRATOR', 'Рассказчик'],
  ['0.4', 'Так, всё, я выхожу', 'DANIEL', 'Даниэль'],
  ['D4.4', 'Почему ты перестал смотреть наверх?', 'DANIEL', 'Постоялец голосом Даниэля'],
  ['E6', 'Даниэль, пожалуйста, зайди', 'SARA', 'Сара (ненастоящая)'], ['E6', 'Я нашла выход. Он здесь, за окном. Подойди, посмотри', 'SARA', 'Сара (ненастоящая)'], ['E6', 'Ты ведь слышал, как оно разговаривает моим голосом?', 'SARA', 'Сара (ненастоящая)'],
  ['E6', 'Слышал. Несколько раз', 'DANIEL', 'Даниэль'], ['E6', 'А ты знаешь, как оно разговаривает моим голосом, когда я не здесь?', 'SARA', 'Сара (ненастоящая)'], ['E6', 'ДАНИЭЛЬ! НЕ ОТКРЫВАЙ!', 'SARA', 'Настоящая Сара за дверью'],
  ['E6', 'Как думаешь, кто из нас настоящий?', 'SARA', 'Сара (ненастоящая)'], ['E6', 'Даниэль, пожалуйста…', 'SARA', 'Голос Сары снаружи'], ['E6', 'Оно уже научилось открывать двери', 'SARA', 'Голос Сары снаружи'],
  ['5.3a', 'Не буди остальных', 'STANDING', 'Один из стоящих'], ['6.5', 'Ты не должен был выходить', 'DOUBLE', 'Двойник'],
  ['7.1a', 'Даниэль! Ты выбрался!', 'SARA', 'Сара (ненастоящая)'], ['7.1a', 'Что ты делаешь?', 'SARA', 'Сара (ненастоящая)'], ['7.1a', 'Пожалуйста, не оставляй меня здесь', 'SARA', 'Сара (ненастоящая)'], ['7.1a', 'Благодарю за проживание', 'GUEST', 'Постоялец, свой голос'],
  ['E10.1', 'Даниэль? Ты здесь?', 'ELLIOT', 'Голос Эллиота'], ['E10.1', 'Даниэль, пожалуйста, помоги мне', 'ELLIOT', 'Голос Эллиота'], ['E10.2', 'Ты ведь тоже здесь остановился?', 'MAN_412', 'Человек'],
  ['E10.3', 'Не пускайте его наверх', 'ROBERT', 'Старая рация'], ['E10.3', 'Он уже наверху', 'STRANGER', 'Голос из старой рации'],
];
// D8: whose voice says a free line. Lines that stand in two lists are recorded once (D8), so the double is left out
const FREE = { 'Слушатель': 'LISTENER', 'Дежурный': 'DUTY', 'Мать': 'MOTHER', 'Голос Даниэля': 'DANIEL', 'Голос Сары': 'SARA', 'Голос Эллиота': 'ELLIOT', 'Голос неизвестного человека': 'STRANGER', 'Необычные фразы': 'DANIEL' };
const FREE_ONE = { 'Ты меня слышишь?': null, 'Я здесь.': null, 'Не оставляй меня.': null, 'Открой дверь.': null, 'Даниэль, подожди.': null, 'Я нашёл выход.': null, 'Помоги мне.': 'ELLIOT', 'Я тоже хочу домой.': 'ELLIOT', 'Ты можешь мне доверять.': 'THOMAS', 'Почему ты не отвечаешь?': 'SARA', 'Сколько вас пришло?': 'STRANGER' };
// what the brief describes without giving the words: [scene, text, voice, name, after which line of the scene it comes]
const NEW = [['4.5', 'Даниэль, люк для белья на седьмой этаж открыт. Я загляну на минуту и сразу вернусь.', 'SARA', 'Сара по рации']];
export function readLines(file = new URL('../CLAUDE.md', import.meta.url)) {
  const L = readFileSync(file, 'utf8').split(/\r?\n/), find = (s) => L.findIndex((l) => l.startsWith(s)), from = find('# PART E'), to = find('# PART F'), out = []; let scene = '', who = '', cue = '';
  const add = (o) => out.push({ order: 0, cue: '', added: false, ...o });
  for (let i = from; i < to; i++) {
    const l = L[i], h = l.match(/^### (?:Scene )?(\d+\.\d+a?|E10\.\d)/); if (h) scene = h[1]; else if (/^### Opening/.test(l)) scene = '0.0'; else if (/^## E6/.test(l)) scene = 'E6'; else if (/^## E11/.test(l)) scene = 'E11'; else if (/^## E12/.test(l)) scene = 'E12';
    if (scene === 'E11') { const t = l.match(/^> \*\*(САРА|ТОМАС|ЭЛЛИОТ) /); if (t) who = { САРА: 'SARA', ТОМАС: 'THOMAS', ЭЛЛИОТ: 'ELLIOT' }[t[1]]; const d = l.match(/^> — (.+)/); if (d) add({ scene, voice: who, name: { SARA: 'Сара', THOMAS: 'Томас', ELLIOT: 'Эллиот' }[who], text: clean(d[1]), at: i + 1, cue }); else if (/^> При /.test(l)) cue = clean(l.slice(2)); continue; }
    const m = l.match(/^>\s*\*\*([^*]+?):\*\*\s*—\s*(.+)$/); if (!m) { if (/^>\s*\S/.test(l) && !/^>\s*\*\*/.test(l) && !/^>\s*[«*]/.test(l)) cue = clean(l.slice(1)); continue; }
    const voice = VOICE[`${scene}|${m[1]}`] ?? VOICE[m[1]]; if (!voice) throw new Error(`line ${i + 1}: nobody speaks for "${m[1]}" in ${scene}`);
    add({ scene, voice, name: m[1], text: clean(m[2]), at: i + 1, cue, added: /ДОБАВЛЕНО/.test(m[2]) }); cue = '';
  }
  const body = L.slice(0, find('# PART H')); let near = 0;
  for (const [scene, text, voice, name] of QUOTED) { const all = body.flatMap((l, i) => (l.includes(`«${text}`) ? [i] : [])), i = all.find((q) => q >= near && q >= from && q < to) ?? all[0]; if (i == null) throw new Error('not in the brief: ' + text); const end = body[i].slice(body[i].indexOf(text) + text.length).match(/^[.…!?]/)?.[0] ?? '.'; add({ scene, voice, name, text: /[.…!?]$/.test(text) ? text : text + end, at: i + 1, added: /ДОБАВЛЕНО/.test(body[i]) && !/^>/.test(body[i]) }); }
  // D8: free lines of the creatures
  const a = find('## D8'), b = find('# PART E'); let list = ''; for (let i = a; i < b; i++) { const h = L[i].match(/^> (?:\*\*)?(Имитация человеческих голосов|Необычные фразы|Слушатель|Дежурный|Мать|Голос Даниэля|Голос Сары|Голос Эллиота|Голос неизвестного человека)/); if (h) list = h[1]; const t = L[i].match(/^> \* «(.+?)»([.!?…]?)/); if (t) add({ scene: 'D8', list, name: list, text: /[.…!?]$/.test(t[1]) ? t[1] : t[1] + (t[2] || '.'), at: i + 1 }); }
  for (const [scene, text, voice, name] of NEW) out.push({ scene, voice, name, text, at: Math.max(...out.filter((q) => q.scene === scene).map((q) => q.at)) + 0.5, added: true, isNew: true, cue: '' });
  const PLACE = { 2902: 2866, 2903: 2871 }; // lines of E6 that stand in its build notes
  const all = out.filter((q) => { if (q.scene !== 'D8') return true; if (/Имитация|Необычные/.test(q.list) && q.text in FREE_ONE) q.voice = FREE_ONE[q.text]; else q.voice = FREE[q.list]; return q.voice; }).map((q) => ({ ...q, at: PLACE[q.at] ?? q.at })).sort((a, b) => (/^D/.test(a.scene) - /^D/.test(b.scene)) || a.at - b.at), n = {};
  for (const q of all) { n[q.scene] = (n[q.scene] ?? 0) + 1; q.id = `${q.scene}-${String(n[q.scene]).padStart(2, '0')}`; } return all;
}
