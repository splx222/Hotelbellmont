// Takes every document, sign and screen text out of CLAUDE.md, letter for letter, into src/data/documents.json.
//   node tools/extract-documents.mjs          writes the file       (the unit test compares it with CLAUDE.md every time)
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
// id, title in Daniel's list, heading it stands under, first line, last line, more: kind (paper | print | tape | photo | sign), added = not the owner's
const D = [
  ['nopower', 'Надпись на щите', '### Scene 1.2', 'DO NOT RESTORE POWER TO B-12.', null, 'sign'],
  ['log', 'Журнал обслуживания, 14 октября 1994', '### Scene 1.3', 'BELLMONT HOTEL', '22:17 — Номер 713 отсутствует в системе регистрации.', 'print'],
  ['logback', 'Записка на обороте журнала', '### Scene 1.3', 'НЕ ОТВЕЧАЙТЕ, ЕСЛИ ВАШ ГОЛОС ЗОВЁТ ВАС ИЗ ДРУГОЙ КОМНАТЫ.', null, 'hand'],
  ['notes311', 'Личные заметки сотрудника', '### Scene 2.3', 'ЛИЧНЫЕ ЗАМЕТКИ СОТРУДНИКА', 'Вчера я проснулся и увидел, что одеяло лежит на мне, хотя я стоял возле двери.', 'hand'],
  ['card713', 'Карточка у двери 713', '### Scene 2.5', '713', 'ПОЖАЛУЙСТА, НЕ БЕСПОКОЙТЕ ГОСТЯ.', 'sign'],
  ['b12', 'Надпись на двери B-12', '### Scene 3.2', 'B-12', 'DO NOT ENTER', 'sign'],
  ['bell1', 'Проект BELL', '### Scene 3.4', 'PROJECT: BELL', 'Объект способен воспроизводить речь, интонации и дыхание.', 'print'],
  ['bell2', 'Наблюдение 17', '### Scene 3.4', 'OBSERVATION 17', 'Возможно, объект слышит разговоры через стены.', 'print'],
  ['bell3', 'Наблюдение 29', '### Scene 3.4', 'OBSERVATION 29', 'Мы не понимаем, откуда он получает эти записи.', 'print'],
  ['bell4', 'Внутренний отчёт', '### Scene 3.4', 'Внутренний отчёт.', 'Он не просто повторяет звуки. Он изучает их.', 'print'],
  ['tapeArchive', 'Кассета из архива', '### Scene 3.4', '**Исследователь:** — Мы думали, что он копирует голоса.', 'Запись заканчивается.', 'tape'],
  ['elliot', 'Записка Эллиота', '### Scene 3.6', 'Я слышал свой голос из лифта.', 'Я не всегда буду собой.', 'hand', { story: '3.6' }],
  ['drawing', 'Детский рисунок', '### Scene 4.4', 'МАМА И ДРУГ.', null, 'hand'],
  ['tapeChild', 'Кассета из детской', '### Scene 4.4', '**Женский голос:** — Он снова видел её.', 'Запись заканчивается.', 'tape'],
  ['poolback', 'Фотография старого бассейна', '### Scene 4.4a', 'Не позволяйте ей петь после выключения света.', 'Если она спросит о ребёнке — не отвечайте.', 'photo'],
  ['tapePool', 'Кассета из комнаты наблюдения', '### Scene 4.4a', '**Сотрудник:** — Она появляется только в воде. Мы пытались осушить бассейн, но вода возвращается.', '**Сотрудник:** — Господи… она опять здесь.', 'tape'],
  ['diary', 'Дневник управляющего', '### Scene 5.1', '3 июня 1971 года.', 'Моя жена умерла двенадцать лет назад.', 'hand'],
  ['strip', 'Оторванная полоска', '### Scene 5.1', 'Оно больше не нуждается в пище, как мы предполагали.', null, 'hand'],
  ['lastpage', 'Последняя страница дневника', '### Scene 5.1', 'Если вы читаете это, не пытайтесь найти выход.', 'Выход — это то, что оно вам показывает.', 'hand'],
  ['tape1994', 'Кассета, 14 октября 1994', '### Scene 5.3', '**Томас, запись:** — Это Томас Рид. Четырнадцатое октября 1994 года.', 'Запись заканчивается.', 'tape'],
  ['guest418', 'Карточка гостя', '### Scene 6.4', 'GUEST: ELLIOT GRAY', 'STATUS: RESTING', 'sign'],
  ['plate713', 'Табличка на двери', '### Scene 6.5', 'DANIEL MORROW', 'ROOM 713', 'sign', { story: '6.5' }],
  ['teamphoto', 'Фотография команды', '### Scene 6.5', '14 OCTOBER 1994', null, 'photo'],
  ['register1', 'Книга регистрации', '### Scene 0.3', 'MORROW, DANIEL — ROOM 713 — OCCUPIED', null, 'hand', { story: '0.3' }],
  ['register2', 'Книга регистрации, запись', '### Scene 7.2', 'GUEST: DANIEL MORROW', 'STATUS: OCCUPIED', 'print', { story: '7.2' }],
  ['register94', 'Книга регистрации, старая страница', '### Scene 7.2', '14 OCTOBER 1994', 'T. REID — CHECKED OUT', 'hand', { story: '7.2', added: true }],
  ['rules', 'Правила для персонала', '### Extra documents', 'BELLMONT HOTEL', '7. Не оставайтесь в помещении, если слышите собственный голос из пустой комнаты.', 'print'],
  ['security', 'Отчёт охраны', '### Extra documents', 'NIGHT SECURITY REPORT', '03:05 — Камеры продолжают показывать сотрудника.', 'print'],
  ['letter', 'Письмо управляющего', '### Extra documents', 'Я построил этот отель, чтобы люди могли забыть о внешнем мире.', 'А некоторые гости вообще никогда не приезжали.', 'hand'],
  ['lastnote', 'Последняя записка', '### Extra documents', 'Если вы нашли эту записку, значит, вы уже слышали его.', 'Самое страшное — то, что вы можете услышать его голос и не понять, что это уже не вы.', 'hand'],
  ['n1', 'Приказ о выезде, 1994', '**N1.', 'Группа обследования, 13 октября 1994 года.', 'Сопровождающий исследователь: д-р Хейл.', 'print', { added: true }],
  ['n2', 'Итоговый отчёт, официальная копия', '**N2.', 'Прибыло: пять. Вернулось: два.', 'Подпись старшего группы вымарана.', 'print', { added: true }],
  ['n3', 'Блокнот Сары', '**N3.', 'Мама уехала сюда 13 октября. В отчёте два имени, которые я знаю.', 'Спросила Даниэля, работал ли он на таких объектах. Он сказал: «Не на таких». Он не врёт. Он правда не помнит.', 'hand', { added: true, story: 'E6' }],
  ['n4', 'Письмо владельцу, 1968', '**N4.', /\*«(.+)»\./, null, 'hand', { added: true }],
  ['n5', 'О защите, 1993', '**N5.', /\*«(.+)»\./, null, 'hand', { added: true }],
  ['n6', 'Карта больного, 1994', '**N6.', /\*«(.+)»\./, null, 'print', { added: true }],
];
export const plain = (l) => l.replace(/^>\s?/, '').replace(/\s*`\[[^\]]*\]`/g, '').replace(/\*\*/g, '').replace(/^\* /, '').trimEnd();
export function documents(brief) {
  const L = brief.split(/\r?\n/), out = {};
  for (const [id, title, head, first, last, kind, more = {}] of D) {
    const h = L.findIndex((l) => l.startsWith(head) && !l.startsWith('|')); if (h < 0) throw new Error(`${id}: no heading ${head}`); let text;
    if (first instanceof RegExp) text = [L[h].match(first)[1] + '.']; else { const a = L.findIndex((l, i) => i > h && l.startsWith('>') && plain(l) === plain(first)); if (a < 0) throw new Error(`${id}: first line not found`); const b = last ? L.findIndex((l, i) => i >= a && plain(l) === plain(last)) : a; if (b < 0 || b - a > 60) throw new Error(`${id}: last line not found`); text = L.slice(a, b + 1).map(plain).filter((l, i, q) => l || (i && q[i - 1])); }
    out[id] = { title, kind, ...more, text };
  }
  // the last page of the book is told in a sentence of 7.2, not in a block of its own
  const m = brief.match(/today's: \*\*(T\. REID — B-12 — OCCUPIED)\*\*, and under it \*\*(S\. MILLER)\*\*/); if (!m) throw new Error('registerlast: not found'); out.registerlast = { title: 'Книга регистрации, последняя страница', kind: 'hand', story: '7.2', added: true, text: [m[1], m[2]] };
  return out;
}
// the signs and the messages on screens of E12
export function texts(brief) { const a = brief.slice(brief.indexOf('**Таблички отеля**'), brief.indexOf('| Text | Where')); return a.split(/\r?\n/).filter((l) => /^>\s/.test(l)).map(plain).filter((l) => l && !/:$/.test(l) && !/^(Таблички|Сообщения)/.test(l)); }
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) { const brief = fs.readFileSync(root + 'CLAUDE.md', 'utf8'), d = documents(brief); fs.writeFileSync(root + 'src/data/documents.json', JSON.stringify({ documents: d, texts: texts(brief) }, null, 1) + '\n'); console.log(Object.keys(d).length, 'documents'); if (process.argv[2]) for (const [k, v] of Object.entries(d)) console.log(`\n[${k}] ${v.title}\n${v.text.join('\n')}`); }
