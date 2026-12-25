// Field notes on the creatures (C2), one page each, in Daniel's hand. wrong: a conclusion that doesn't hold; it is struck out when he
// sees the proof, and nobody says a word about it. The owner's five notes about the Guest stand here letter for letter; the others are
// [ДОБАВЛЕНО]. What makes him write each: systems/director.js and story/events.js, and from phase 7C the creatures themselves.
export const FIELD = {
  guest: { name: 'Постоялец', notes: {
    up: 'Перемещается преимущественно по верхним поверхностям.', rooms: 'Был замечен в номерах 711 и 713.', voice: 'Может воспроизводить голоса людей.', react: 'Реагирует на присутствие игрока не всегда.', dark: 'Предпочитает тёмные помещения.', look: 'Не смотреть на него. Бросается.', quiet: 'Стоит надо мной и слушает. Если не шуметь, уходит.',
    light: { wrong: 'Боится яркого света.' } } },
  listener: { name: 'Слушатель', notes: { noise: 'Идёт на шум.', breath: 'Повторяет дыхание.', blind: { wrong: 'Слепой, значит, безопасен.' } } },
  duty: { name: 'Дежурный', notes: { staff: { wrong: 'Просто сотрудник.' }, closer: 'Подходит ближе, когда на него не смотрят.' } },
  maid: { name: 'Горничная', notes: { wall: 'Стоит лицом к стене и плачет.', light: 'Не светить на неё.', back: 'Ходит спиной вниз. Быстрее, чем я.' } }, // [ДОБАВЛЕНО], the owner's wish of 25 Dec 2026
  mother: { name: 'Мать', notes: { child: { wrong: 'Ищет ребёнка.' }, water: 'Видна в воде там, где никто не стоит.' } },
};
export const FOOT = 'Записи Даниэля. Информация получена в ходе исследования.';
export const textOf = (c, k) => { const n = FIELD[c].notes[k]; return n.wrong ?? n; };
export const wrong = (c, k) => !!FIELD[c].notes[k].wrong;
