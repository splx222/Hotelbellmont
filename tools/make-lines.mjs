// Writes src/data/lines.json: every spoken line of the brief once, for the scenes to say by its number (C10.2).
//   node tools/make-lines.mjs          writes it
//   node tools/make-lines.mjs check    only compares (the text test does the same)
// who = the name under the picture (an imitation carries the name of whoever is imitated, D3.4) · type = story | context | random | imitation
// via = person | radio | vent | door | phone | television | speaker | tape · if = when, in the brief's own words · once = only once in a game
import { readFileSync, writeFileSync } from 'node:fs';
import { readLines } from './voice-lines.mjs';

const before = (s, list) => list.includes(s), WITH_SARA = ['0.1', '0.2', '0.3', '0.4', '0.5', '1.1', '1.3', '1.4', '1.5', '1.6', '2.1', '4.1', '4.2', '4.3', '4.4', '6.1', '6.2', '6.3', '6.6'], LOBBY = ['0.1', '0.2', '0.3', '0.4', '0.5'];
const NAMES = { 'Женский голос': 'Женский голос', 'Голос из динамика': 'Голос из динамика', 'Двойник Даниэля': 'Двойник', 'Женщина тихо напевает': 'Мать', 'Человек': 'Человек', 'Сара (ненастоящая)': 'Сара', 'Постоялец, свой голос': 'Постоялец', 'Старая рация': 'Рация', 'Голос из старой рации': 'Рация', 'Голос лифта': 'Голос лифта', 'Голос отеля': 'Голос отеля', 'Один из стоящих': 'Голос', 'Голос из комнаты': 'Голос', 'Голос за спиной': 'Голос', 'Голос из коридора': 'Голос', 'Диктор': 'Голос', 'Голос неизвестного человека': 'Неизвестный голос', 'Женский голос по радио': 'Женский голос' };
const PERSON = { DANIEL: 'Даниэль', SARA: 'Сара', THOMAS: 'Томас', ELLIOT: 'Эллиот' };
export function who(q) { if (q.name === 'Постоялец') return 'Постоялец'; if (NAMES[q.name]) return NAMES[q.name]; if (q.name === 'Диспетчер по рации') return 'Диспетчер'; return PERSON[q.voice] ?? q.name.replace(/, .*$/, '').replace(/ по .*$/, ''); }
function via(q) {
  const { scene: s, name: n, voice: v, id } = q, num = +id.split('-').at(-1); if (s === 'D8') return /Слуш|Дежур|Мать/.test(n) ? 'person' : 'vent'; if (v === 'NARRATOR') return 'person'; if (s === '0.0' || /рация|по рации/i.test(n)) return 'radio'; if (/по радио/.test(n) || (s === '0.1' && v === 'ANNOUNCER')) return 'speaker'; if (/Телевизор/.test(n)) return 'television'; if (/вентиляц/.test(n)) return 'vent';
  if (/динамика|лифта|отеля/.test(n) || (s === '1.1' && v === 'REGISTRAR')) return 'speaker'; if (['5.3', '4.4a'].includes(s) || (s === '4.4' && /TAPE/.test(v)) || (s === '3.4' && v !== 'DANIEL')) return 'tape'; if (s === '1.2' && v === 'ROBERT') return 'phone'; if (s === '1.4' && v === 'ROBERT') return num >= 12 ? 'radio' : 'phone'; if (s === '7.2' && v === 'REGISTRAR') return 'phone';
  if (s === '2.5' && /Голос|Неизв/.test(n)) return 'door'; if (s === '2.1' && /Голос/.test(n)) return 'door'; if (s === 'E6') return num === 6 || num > 7 ? 'door' : 'person'; if (s === '1.6' && /Голос/.test(n)) return num < 8 ? 'door' : 'vent'; if ((s === '1.7' || s === '2.4') && n === 'Голос Сары') return 'vent'; if (s === 'E10.1') return 'door'; if (s === '3.6') return 'radio';
  if (v === 'DANIEL' || !PERSON[v]) return 'person'; if (LOBBY.includes(s)) return 'person'; if (v === 'ELLIOT') return s === '6.4' ? 'person' : 'radio'; if (v === 'THOMAS') return s === '5.5' && n !== 'Томас' ? 'person' : 'radio'; if (v === 'SARA') return before(s, WITH_SARA) || s === '7.1a' || s === '6.7' ? 'person' : 'radio'; return 'person';
}
const FALSE_ELLIOT = ['4.1', '4.5', '6.3', '6.7', 'E10.1'];
function type(q, r) {
  const { scene: s, name: n, voice: v, id } = q, num = +id.split('-').at(-1); if (s === 'D8') return /Слуш|Дежур|Мать/.test(n) ? 'random' : 'imitation'; if (s === 'E11' || (s === '0.1' && num > 12 && num < 19)) return 'random'; if (/ненастоящая|^Голос (Сары|Эллиота|Томаса|Даниэля)|Постоялец|голосом|голос Даниэля/.test(n) && !/по рации/.test(n)) return 'imitation'; if (v === 'ELLIOT' && (FALSE_ELLIOT.includes(s) || s === '3.6')) return 'imitation';
  if ((s === '6.1' || s === '6.2' || s === '6.3' || s === '6.6') && v === 'SARA') return 'imitation'; if (s === 'E10.3') return 'story'; return r.cond ? 'context' : 'story';
}
export function lines() {
  const out = {}; let r = { scene: '', cond: '' }; for (const q of readLines()) {
    if (q.scene !== r.scene) r = { scene: q.scene, cond: '' }; const c = q.cue; if (/^(Если|При |После длительной|Другой вариант)/.test(c)) r.cond = c.replace(/[:.]$/, ''); else if (/^(Условие|Место|Игрок|Дани|Камера|Они|Двери|Машина|Из |Пауза|Слыш)/.test(c) && /^(Условие|Место|Они|Двери|Машина|Условие)/.test(c)) r.cond = '';
    (out[q.scene] ??= []).push({ id: q.id, who: who(q), voice: q.voice, text: q.text, type: type(q, r), via: via(q), ...(r.cond && { if: r.cond }), ...(q.added && { added: true }) });
  } return out;
}
export const FILE = new URL('../src/data/lines.json', import.meta.url);
export const text = () => { const L = lines(); return '{\n' + Object.entries(L).map(([s, l]) => ` ${JSON.stringify(s)}: [\n` + l.map((q) => '  ' + JSON.stringify(q)).join(',\n') + '\n ]').join(',\n') + '\n}\n'; };
if (process.argv[1]?.endsWith('make-lines.mjs')) { const t = text(); if (process.argv[2] === 'check') { const same = readFileSync(FILE, 'utf8') === t; console.log(same ? 'lines.json is the brief' : 'lines.json differs from the brief'); process.exit(same ? 0 : 1); } writeFileSync(FILE, t); const n = {}; for (const l of Object.values(lines())) for (const q of l) { n[q.type] = (n[q.type] ?? 0) + 1; n[q.via] = (n[q.via] ?? 0) + 1; } console.log(Object.keys(lines()).length, 'scenes', n, (t.length / 1024).toFixed(0) + ' kB'); }
