// Places in the rooms that can be used with the hands (C7, C3.3), by room and kind of furniture. n = which one of its kind.
// two or three hiding places on every floor
export const HIDES = { 'f1/counter': 'desk', 'f1/admin3': 'desk', 'f2/203': 'wardrobe', 'f2/206': 'wardrobe', 'f3/302': 'wardrobe', 'f3/306': 'wardrobe', 'f3/324': 'bed', 'f4/404': 'wardrobe', 'f4/421': 'wardrobe', 'f4/427': 'bed', 'f5/ward': 'sickbed', 'f5/doctor': 'desk', 'f6/billiard': 'billiards', 'f6/cloakroom': 'table', 'f7/701': 'wardrobe', 'f7/705': 'bed', 'f7/711': 'wardrobe', 'f8/pump': 'workbench', 'f8/towels': 'table', 'f9/records': 'desk', 'f9/workshop': 'workbench', 'f10/dorm1': 'bunk', 'f10/dorm2': 'bed', 'f10/manager': 'desk', 'f11/camp': 'tent' };
export const SEATS = ['chair', 'armchair', 'sofa', 'bench', 'stool'];
// furniture on castors and the way it goes, leg by leg [dx, dz] in m. bars: the door it stands before afterwards
export const PUSHES = {
  'f10/uniforms': { name: 'cupboard', n: 0, way: [[0, -1.1]], label: 'Отодвинуть шкаф', back: 'Задвинуть шкаф' },
  'f5/ward': { name: 'sickbed', n: 7, way: [[0, -0.6], [3.1, 0]], bars: 'f5:203', label: 'Придвинуть кровать к двери', back: 'Отодвинуть кровать' },
};
// grilles that show the room behind the wall: where the eye goes
export const VIEWS = { 'f5/xray': { x: 20.5, z: 0.25, up: 1.75, yaw: Math.PI } };
// the leaking joint in the boiler room: it blows every so often, and one hears it coming
export const STEAM = [{ room: 'f9/boiler', x: 2.0, z: 16.2, from: { x: 2.0, y: 1.4, z: 16.75, dx: 0, dz: -1 }, r: 0.75, every: 7, warn: 1.1, blow: 1.6 }];
