// Everything Daniel can pick up (C4). A room file puts one down by writing '@' and its id where a thing's name would stand:
// '@fuse-421' lies there as a fuse, '@d:diary' as a paper that can be read. The kind is the part before the first '-'.
// thing: what is drawn. wide: how far beside it the look may be (m). each: picked up more than once, so only the first is shown.
export const KINDS = {
  folder: { name: 'Карта отеля', thing: 'folder', wide: 0.2, about: 'Папка со схемой. Половины помещений на ней нет.' },
  multimeter: { name: 'Мультиметр', thing: 'multimeter', about: 'Показывает, есть ли ток.' },
  torch: { name: 'Фонарик', thing: 'torch', about: 'Три режима: ближний, дальний, приглушённый.' },
  screwdriver: { name: 'Отвёртка', thing: 'screwdriver', about: 'Решётки вентиляции и крышки щитов.' },
  pliers: { name: 'Плоскогубцы', thing: 'pliers', wide: 0.13, about: 'Прикипевшие вентили.' },
  medbag: { name: 'Медицинская сумка', thing: 'medbag', about: 'Повязки и сильное обезболивающее.' },
  battery: { name: 'Запасные батарейки', thing: 'battery', each: true, max: 4 },
  bandage: { name: 'Повязки', thing: 'bandage', each: true, max: 6 },
  painkiller: { name: 'Сильное обезболивающее', thing: 'pills', opt: { c: '#8a2030' }, each: true, max: 3 },
  fuse: { name: 'Предохранители', thing: 'fuse', each: true, max: 5 },
  cable: { name: 'Электрический кабель', thing: 'cable', wide: 0.15, each: true, max: 2 },
  bolt: { name: 'Болты', thing: 'bolt', each: true, max: 6, about: 'Можно бросить, чтобы звук был не там, где я.' },
  photo: { name: 'Фотография', thing: 'photo', wide: 0.12, ring: true, opt: { w: 0.16 }, prints: { 'photo-corridor': 'corridorphoto', 'photo-dinner': 'dinner' } },
  card: { name: 'Карта персонала', thing: 'staffcard', ring: true },
  keys: { ring: true, thing: 'bunch' },
};
export const KEYS = {
  'keys-desk': 'Запасные ключи с ресепшена', 'keys-maid': 'Ключи горничных', 'keys-pharmacy': 'Ключ от аптеки',
  'keys-seven': 'Ключ с биркой 713', 'keys-own': 'Ключ от вашего номера: 713', 'keys-manager': 'Ключ управляющего', 'keys-tape': 'Ключ от комнаты записи', 'photo-corridor': 'Снимок коридора', 'photo-dinner': 'Снимок ресторана',
};
export const START = ['torch', 'screwdriver', 'medbag'];
export const kindOf = (id) => id.split('-')[0];
export const nameOf = (id) => KEYS[id] ?? KINDS[kindOf(id)]?.name ?? id;

// where each one lies. The tests compare this with the rooms, so neither can lose one.
export const PLACED = {
  'folder': 'f1/counter', 'multimeter': 'f1/counter', 'battery-1': 'f1/counter', 'bolt-1': 'f1/counter', 'bolt-2': 'f1/counter',
  'keys-desk': 'f1/office', 'bandage-1': 'f1/admin3', 'battery-2': 'f2/bar', 'card': 'f2/staff',
  'keys-maid': 'f3/housekeeping', 'bandage-2': 'f3/linen', 'battery-3': 'f3/306', 'fuse-421': 'f4/421', 'battery-4': 'f4/421',
  'keys-pharmacy': 'f5/doctor', 'bandage-3': 'f5/ward', 'bandage-4': 'f5/treatment', 'bandage-5': 'f5/treatment', 'bandage-6': 'f5/dispensary', 'bandage-7': 'f5/dispensary', 'painkiller-1': 'f5/dispensary', 'painkiller-2': 'f5/treatment',
  'fuse-projector': 'f6/projection', 'battery-5': 'f6/cloakroom', 'painkiller-3': 'f7/701', 'keys-manager': 'f7/701',
  'battery-6': 'f8/changing1', 'fuse-pump': 'f8/pump', 'fuse-switch': 'f9/switch', 'battery-7': 'f9/store', 'battery-8': 'f9/store', 'bandage-8': 'f9/rest', 'pliers': 'f9/workshop', 'cable-shop': 'f9/workshop', 'bolt-3': 'f9/workshop',
  'battery-9': 'f10/dorm1', 'battery-10': 'f10/tunneldoor', 'keys-tape': 'f10/manager', 'battery-11': 'f11/descent', 'battery-12': 'f11/grips', 'bandage-9': 'f11/camp', 'battery-13': 'f8/towels', 'bolt-4': 'f9/store', 'photo-corridor': 'f4/427', 'photo-dinner': 'f10/laundry', 'fuse-camp': 'f11/camp', 'cable-camp': 'f11/camp',
  // more dressings, on every floor (the owner, 25 Dec 2026: enough of them, now that each heals one part by one state)
  'bandage-10': 'f1/cloakroom', 'bandage-11': 'f1/office', 'bandage-12': 'f2/pantry', 'bandage-13': 'f2/bar', 'bandage-14': 'f3/317', 'bandage-15': 'f3/housekeeping', 'bandage-16': 'f4/421', 'bandage-17': 'f4/404', 'bandage-18': 'f6/projection', 'bandage-19': 'f6/billiard', 'bandage-20': 'f7/701', 'bandage-21': 'f7/705', 'bandage-22': 'f8/lifthall', 'bandage-23': 'f8/towels', 'bandage-24': 'f9/store', 'bandage-25': 'f10/dorm1', 'bandage-26': 'f10/tunneldoor',
};
// 'keys-seven' lies on the front desk only from the moment daniel.js says so (C8, SAFE-1)

// documents: where each can be read, and how it looks in the room
export const PAPERS = {
  log: ['f9/records', 'ledger', 0.44], notes311: ['f3/311', 'letter'], card713: ['f3/ring', 'occupied'], nopower: ['f9/switch', 'nopower'], b12: ['f9/b12door', 'b12'],
  bell1: ['f9/archive', 'report', 0.2], bell2: ['f9/archive', 'report', 0.2], bell3: ['f9/archive', 'report', 0.2], bell4: ['f9/archive', 'typed', 0.2], tapeArchive: ['f9/archive', 'tape'],
  drawing: ['f8/children', 'drawing', 0.3], tapeChild: ['f8/children', 'tape'], poolback: ['f8/observation', 'poolphoto'], tapePool: ['f8/observation', 'tape'],
  diary: ['f10/manager', 'book'], strip: ['f10/manager', 'letter', 0.12], lastpage: ['f10/manager', 'letter'], tape1994: ['f10/recording', 'tape'], n1: ['f10/manager', 'typed', 0.2],
  rules: ['f9/rest', 'rules'], security: ['f9/monitor', 'report', 0.2], letter: ['f7/701', 'letter'], lastnote: ['f11/camp', 'letter'],
  n2: ['f5/records', 'report', 0.2], n4: ['f1/office', 'letter'], n5: ['f10/defences', 'typed', 0.2], n6: ['f5/doctor', 'chart', 0.2], card94: ['f5/doctor', 'chart', 0.2],
  register1: ['f1/lobby', 'ledger', 0.4], register2: ['f1/lobby', 'ledger', 0.4], elliot: ['f1/lobby', 'letter'], n3: ['f7/corridor', 'letter', 0.2], guest418: ['f0/418', 'guestcard', 0.2], plate713: ['f0/713', 'plate713', 0.2], teamphoto: ['f0/713', 'teamphoto', 0.2],
  order: ['f1/counter', 'typed', 0.2], mackay: ['f9/switch', 'letter'], shift: ['f9/b12door', 'typed', 0.2], valve: ['f8/pump', 'letter'], seventh: ['f6/lifthall', 'typed'], tenth: ['f5/service', 'typed'], oldlift: ['f11/cavity', 'letter'],
};
