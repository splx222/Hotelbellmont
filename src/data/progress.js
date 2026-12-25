// How the hotel opens (B3): what each lock wants, what each repair gives and what else it starts, and what Daniel means to do
// next. rooms.json is frozen, so all of this lies beside it. A fact is a word in Daniel's `facts` (systems/daniel.js): 'lower' = the lower panel works.

// doors by the id of their link. need: a fact or an item; deaf doors have no power, the others want a key
const K = (need, why) => ({ need, why });
export const LOCKS = {
  'f2:38': K('lower', 'power'), 'f3:120': K('lower', 'power'), 'f4:189': K('lower', 'power'),
  'f5:208': K('main', 'power'), 'f6:223': K('main', 'power'), 'f8:290': K('main', 'power'), 'f9:315': K('main', 'power'),
  'f9:309': K('card', 'card'), 'f9:310': K('card', 'card'), 'f9:311': K('card', 'card'), 'f9:312': K('card', 'card'), 'f9:313': K('card', 'card'),
  'f2:29': K('keys-desk', 'key'), 'f3:97': K('keys-desk', 'key'), 'f4:152': K('keys-desk', 'key'), 'f7:241': K('keys-desk', 'key'),
  'f3:116': K('keys-maid', 'key'), 'f4:146': K('keys-maid', 'key'), 'f7:260': K('keys-maid', 'key'),
  'f5:201': K('keys-pharmacy', 'key'), 'f10:347': K('keys-manager', 'key'), 'f10:341': K('keys-manager', 'key'), 'f10:342': K('keys-tape', 'key'),
  'f8:284': K('water', 'water'), 'f10:345': K('tunnel', 'dead'), 'f10:331': K('slid', 'bolt'), /* not 'bolt': those he throws are called so, and one in the bag would count */
};
export const WHY = {
  power: 'Замок электрический. Тока нет.', card: 'Нужна карта персонала.', key: 'Заперто. Нужен ключ.', water: 'Вода держит дверь. Не открыть.',
  dead: 'Не поддаётся.', bolt: 'Засов с другой стороны.', closed: 'Заперто.',
};
// lift stops: what a button wants. No entry: it always works.
export const STOPS = {
  P: { f2: 'lower', f3: 'lower', f4: 'lower', f5: 'main|ward', f6: 'main', f8: 'main', f7: 'keys-seven' },
  S: { f2: 'lower', f5: 'main|ward', f10: 'keys-manager' },
  O: { f11: 'old', f0: 'old', f1: 'scene:6.6', f3: 'scene:6.6' },
};
export const NOLIFT = { 'scene:6.6': 'Кнопка не нажимается.', lower: 'Кнопка не горит. На этаже нет тока.', main: 'Кнопка не горит. На этаже нет тока.', 'main|ward': 'Кнопка не горит. На этаже нет тока.', 'keys-seven': 'Рядом с кнопкой замочная скважина.', 'keys-manager': 'Рядом с кнопкой замочная скважина.', 'other keys': 'Запасные ключи не подходят. Для седьмого нужен другой.', old: 'Мёртвый. Кабель перетёрт, предохранитель чёрный.', zero: 'Не нажимается.' };

// repairs: the device that carries each, the steps in order, what they need, and what the end sets off.
// step: do = the word shown, sec = how long, need = item, use = item that is used up, open = which kind of note when it is missing
const measure = { do: 'Измерить напряжение', sec: 1.6, need: 'multimeter', no: 'Мультиметр остался на стойке. Без него не полезу.', noise: 1 };
const fuse = { do: 'Поставить предохранитель', sec: 2.6, use: 'fuse', no: 'Предохранитель сгорел. Нужен другой.', noise: 2 };
export const REPAIRS = {
  lower: { room: 'f9/switch', dev: 'main lever', name: 'Нижний щит', steps: [{ ...measure, said: 'Ввод живой, выход мёртвый. Предохранитель.' }, { ...fuse, said: 'Стоит. Теперь рубильник.' }], gives: 'Свет на этажах 2, 3 и 4.' },
  main: { room: 'f9/b12door', dev: 'main lever', name: 'Главный щит', steps: [{ do: 'Открыть крышку картой', sec: 0.8, need: 'card', no: 'Крышка на магнитном замке. Нужна карта персонала.', noise: 2, said: 'Щёлкнуло.' }, { ...measure, said: 'Тока нет. Предохранитель рассыпался.' }, { ...fuse, said: 'Стоит. Один рубильник на лифт и на B-12.' }], gives: 'Лифт идёт на 5, 6 и 8. И B-12 тоже открыт.' },
  water: { room: 'f8/pump', dev: 'main lever', name: 'Насосная', steps: [{ do: 'Сорвать вентиль', sec: 3, need: 'pliers', no: 'Вентиль прикипел. Нужны плоскогубцы.', noise: 8, said: 'Пошёл.' }], gives: 'Вода уходит.' },
  old: { room: 'f11/cavity', dev: 'main lever', name: 'Старый лифт', steps: [{ ...measure, said: 'Ноль. Кабель перетёрт.' }, { do: 'Соединить кабель', sec: 4, use: 'cable', no: 'Нужен кабель.', noise: 2, said: 'Держится.' }, { ...fuse, said: 'Теперь рубильник.' }], gives: 'В кабине загорелся свет.' },
  hoist: { room: 'f6/servery', dev: 'hatch', name: 'Кухонный подъёмник', steps: [{ do: 'Соединить кабель', sec: 4, use: 'cable', no: 'Подъёмник стоит: оборван кабель.', noise: 2, said: 'Загудел.' }], gives: 'Подъёмник ходит между кухней и этажами 3, 4, 6 и 7.' },
};
export const FANS = ['f9/fan']; // what the main panel starts besides

// what makes a floor open: used by the rings, the shafts and the starting points of ?scene=
export const OPEN = { f1: [], f9: [], f2: ['lower'], f3: ['lower'], f4: ['lower'], f5: ['main', 'ward'], f6: ['main'], f8: ['main'], f7: ['keys-seven'], f10: ['keys-manager'], f11: ['tunnel'], f0: ['old'] };
// the state a game has when it starts in ring n (B3): everything needed for the rings before it
export const RINGS = [
  { ring: 1, facts: [], items: [] },
  { ring: 2, facts: ['folder', 'lower'], items: ['folder', 'multimeter', 'battery-1', 'bolt-1', 'bolt-2'], gone: ['fuse-switch'] },
  { ring: 3, facts: [], items: ['card', 'fuse-421', 'keys-desk', 'battery-2', 'bandage-1'] },
  { ring: 4, facts: ['main'], items: ['pliers', 'bandage-2'], gone: ['fuse-421'] },
  { ring: 5, facts: ['water', 'seven'], items: ['keys-seven', 'battery-5', 'painkiller-2'] },
  { ring: 6, facts: [], items: ['keys-manager'] },
  { ring: 7, facts: ['tunnel', 'slid'], items: ['battery-9'] },
  { ring: 8, facts: ['old'], items: [], gone: ['cable-camp', 'fuse-camp'] },
];
// the ring a scene starts in; an old save without any of this starts with everything its floor needs
export const ringOf = (id, saved) => { const y = saved?.player?.y; if (saved && id !== 'test') return RING_OF[y < -70 ? 'f0' : 'f' + Math.max(1, Math.min(11, Math.round(-y / 6.5) + 1))]; if (id === 'arrival') return 1; if (AT[id]) return AT[id]; const a = /^\d{3}$/.test(id) ? 'f' + id[0] : id; return RING_OF[a] ?? 1; };
export const RING_OF = { f1: 1, f9: 1, f2: 2, f3: 2, f4: 2, f5: 4, f6: 4, f8: 4, f7: 5, f10: 6, f11: 7, f0: 8, out: 1 };

const AT = { '1.7': 1, '2.1': 2, '2.2': 2, '2.3': 2, '2.4': 2, '2.5': 2, '3.1': 3, '3.2': 3, '3.3': 4, '3.4': 4, '3.5': 3, '3.6': 4, '4.1': 4, '4.2': 4, '4.3': 4, '4.4': 5, '4.4a': 4, '4.5': 5, '5.1': 6, '5.2': 6, '5.3': 6, '5.3a': 6, '5.4': 6, '5.5': 6, '6.0': 7, '6.1': 7, '6.2': 7, '6.3': 8, '6.4': 8, '6.5': 8, '6.6': 8, '6.7': 8, '7.1': 8, '7.1a': 8, '7.2': 8, '7.3': 8, E6: 5, 'E10.1': 2, 'E10.2': 2, 'E10.3': 3, 'E10.4': 4, 'E10.5': 6 };

// rooms that something he has read points to: they turn yellow on the plan before he has been there. The words are for whoever reads this file
export const HINTS = [
  { room: 'f9/switch', text: 'наряд', when: 'read:order', done: 'lower' }, { room: 'f4/421', text: 'электрик: предохранители', when: 'read:mackay', done: 'fuse-421' }, { room: 'f2/staff', text: 'карта персонала?', when: 'read:shift', done: 'card' },
  { room: 'f9/b12door', text: 'главный щит', when: 'read:shift|tried:main', done: 'main' }, { room: 'f9/workshop', text: 'плоскогубцы?', when: 'read:valve', done: 'pliers' }, { room: 'f8/children', text: 'когда спадёт вода', when: 'read:valve', done: 'room:f8/children' },
  { room: 'f1/lobby', text: 'ключ от 7-го?', when: 'read:seventh', done: 'keys-seven' }, { room: 'f7/701', text: 'управляющий: ключ', when: 'read:tenth', done: 'keys-manager' }, { room: 'f11/camp', text: 'кабель, предохранитель', when: 'read:oldlift', done: 'old' },
];

// what he means to do, in his own words. on: when it appears, done: when it is crossed out. The list never lies (C1.5). Nothing stands here
// before it has happened (the owner, 25 Dec 2026): somebody has told him to (told: a line of the script), he has found or read something,
// or he has tried a thing and knows what it wants (tried: a repair, a lift button, a door)
export const GOALS = [
  { id: 'folder', text: 'Папка со схемой на стойке техобслуживания, первый этаж. Там же мультиметр.', on: ['told:0.4-01'], done: ['folder', 'multimeter'] },
  { id: 'lower', text: 'Девятый этаж, нижняя щитовая. Дать свет на 2, 3 и 4.', on: ['told:0.5-03|read:order'], done: ['lower'] },
  { id: 'light', text: 'Свет есть на втором, третьем и четвёртом. Осмотреть все три.', on: ['lower'], done: ['been:f2', 'been:f3', 'been:f4'] },
  { id: 'panel', text: 'Главный щит на девятом заперт. Нужна карта персонала.', on: ['tried:main'], done: ['card|main'] },
  { id: 'card', text: 'Карту персонала сдают в раздевалку официантов, этаж 2.', on: ['read:shift'], done: ['card|main'] },
  { id: 'fuse', text: 'Остальные предохранители у электрика, номер 421.', on: ['read:mackay'], done: ['fuse-421|main'] },
  { id: 'main', text: 'Карта персонала есть. Она открывает главный щит на девятом, у двери B-12.', on: ['card'], done: ['main'] },
  { id: 'burnt', text: 'В главном щите рассыпался предохранитель. Нужен новый.', on: ['tried:fuse'], done: ['fuse|main'] },
  { id: 'ring4', text: 'Есть ток на пятом, шестом и восьмом. Осмотреть все три, в любом порядке.', on: ['main'], done: ['been:f5', 'been:f6', 'been:f8'] },
  { id: 'water', text: 'Вода держит дверь у бассейна. Спустить её в насосной, вентиль без плоскогубцев не взять.', on: ['read:valve|tried:water'], done: ['water'] },
  { id: 'child', text: 'Посмотреть, что за комната открылась у бассейна.', on: ['water'], done: ['room:f8/children'] },
  { id: 'desk', text: 'Осталось подняться на ресепшен. На седьмой пускают с ключом, и выдают его там.', on: ['seven'], done: ['keys-seven'] },
  { id: 'other', text: 'На седьмой нужен свой ключ. Запасные с ресепшена не подходят. Сначала остальные этажи.', on: ['read:seventh|tried:keys-seven'], done: ['seven'] },
  { id: 'seven', text: 'Ключ с биркой 713. Он подходит к скважине в лифте, у кнопки «7».', on: ['keys-seven'], done: ['been:f7'] },
  { id: 'manager', text: 'Ключ от десятого управляющий держит у себя, в номере 701.', on: ['read:tenth|tried:keys-manager|scene:E6'], done: ['keys-manager'] },
  { id: 'sara', text: 'Сара не отвечает. Найти её.', on: ['scene:E6'], done: ['scene:6.1'] },
  { id: 'ten', text: 'Ключ управляющего. Десятый этаж: лестница B или служебный лифт.', on: ['keys-manager'], done: ['room:f10/manager'] },
  { id: 'tunnel', text: 'В кабинете есть карта пещер под отелем. Вниз должен вести ход, где-то в конце десятого.', on: ['room:f10/manager', 'read:diary|scene:5.2'], done: ['tunnel'] },
  { id: 'down', text: 'Дверь в тоннель открыта. Спуститься.', on: ['tunnel'], done: ['room:f11/cavity'] },
  { id: 'old', text: 'Старый лифт мёртв. Нужны кабель и предохранитель.', on: ['read:oldlift|tried:old'], done: ['old'] },
  { id: 'camp', text: 'Запас для лифта лежит в лагере, в ящике под столом.', on: ['read:oldlift'], done: ['cable|old', 'fuse|old'] },
  { id: 'zero', text: 'В старом лифте появилась кнопка «0».', on: ['old'], done: ['zero'] },
  { id: 'room713', text: 'Нулевой этаж. Найти семьсот тринадцатый.', on: ['told:6.3-08'], done: ['scene:6.5'] },
];
