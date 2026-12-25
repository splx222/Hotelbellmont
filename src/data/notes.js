// Notes that write themselves (C3.3): two things that belong together. need: what he must have read, been told or found.
export const CLUES = [
  { id: 'fourteenth', need: ['read:log', 'read:diary'], text: '14 октября 1994. Последняя запись в журнале обслуживания и последняя в дневнике управляющего.' },
  { id: 'phone713', need: ['read:log', 'read:card713'], text: 'Из 713 звонили, хотя такого номера в системе нет. На двери третьего этажа висит карточка: 713 занят.' },
  { id: 'b12', need: ['read:nopower', 'read:b12'], text: 'B-12 просили не включать. Он на одном рубильнике с лифтом.' },
  { id: 'voices', need: ['read:bell2', 'read:tapeArchive'], text: 'Наблюдение 17 и плёнка из архива об одном. Он повторяет не слова, а людей.' },
  { id: 'child', need: ['read:tapeChild', 'read:tapePool'], text: 'На одной плёнке говорит ребёнок. На другой сказано, что ребёнка там не было.' },
  { id: 'reid', need: ['read:tape1994', 'read:n1'], text: 'Голос на плёнке 1994 года и первая фамилия в наряде: Т. Рид.' },
  { id: 'returned', need: ['read:n1', 'read:n2'], text: 'В наряде пять фамилий. В отчёте вернулись двое.' },
  { id: 'strip', need: ['read:strip', 'read:diary'], text: 'Оторванная полоска подходит к записи от 4 февраля 1975 года.' },
  { id: 'mesh', need: ['read:n5', 'read:bell1'], text: 'Сетку ставили от того, что нашли в полости.' },
];
// photographs that can be held up to the place where they were taken. x, z, yaw: where one has to stand; ring: what he circles
export const PHOTOS = [
  { id: 'corridor', item: 'photo-corridor', print: 'corridorphoto', room: 'f4/north', x: 4.4, z: -2, yaw: -Math.PI / 2, ring: [0.5, 0.46, 0.09], text: 'Снято отсюда. На снимке в конце коридора стоят. Сейчас там никого.' },
  { id: 'dinner', item: 'photo-dinner', print: 'dinner', room: 'f2/dining', x: -4.6, z: 4.6, yaw: -Math.PI / 2, ring: [0.78, 0.7, 0.14], text: 'Ресторан, вечер. На снимке на один стол больше.' },
];
