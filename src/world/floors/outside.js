import { Floor } from './common.js';
// The causeway, the forecourt and the façade. The way in is at x = 14.
const F = new Floor('out', 'Остров', 0, { ceil: 'sky' }); export default F;
const win = []; for (let i = 0; i < 9; i++) if (i !== 4 ) win.push({ t: 'box', b: [2 + i * 3 - 0.7, 1.1, 21.02, 2 + i * 3 + 0.7, 2.9, 21.16], shade: 'lamp' }); for (let i = 0; i < 9; i++) win.push({ t: 'box', b: [2 + i * 3 - 0.7, 5, 21.02, 2 + i * 3 + 0.7, 7, 21.16], shade: 'lamp' });
F.room('forecourt', 'Двор перед отелем', 'Здесь останавливается машина; отсюда впервые виден весь фасад.', [0, 21, 28, 43, { h: 9, edge: { n: 9, s: 1.1, w: 1.1, e: 1.1 } }], {
  scenes: ['0.2'], props: [...win,
    { t: 'box', b: [10, 3.3, 21.1, 18, 3.6, 24], shade: 'trim' }, { t: 'box', b: [10.2, 0, 23.5, 10.5, 3.3, 23.8], shade: 'trim', solid: true }, { t: 'box', b: [17.5, 0, 23.5, 17.8, 3.3, 23.8], shade: 'trim', solid: true }, // porch
    { t: 'box', b: [17.2, 0.35, 33, 19, 0.95, 37.4], shade: 'dark', solid: true }, { t: 'box', b: [17.35, 0.95, 34, 18.85, 1.5, 36.6], shade: 'trim', solid: true }, // the car
    { t: 'box', b: [-40, -3, 12, 0, 12, 20.9], shade: 'rock' }, { t: 'box', b: [28, -3, 12, 70, 13, 20.9], shade: 'rock' }, { t: 'box', b: [0, 9, 12, 28, 15, 20.7], shade: 'rock' }, // the hill
    { t: 'box', b: [-90, -3.2, 21, 120, -3, 220], shade: 'dark' }] }); // the sea
F.room('causeway', 'Дорога по дамбе', 'Единственная дорога с берега на остров.', [10, 43, 18, 150, { h: 1.1, edge: { n: 1.1, s: 1.1, w: 0.7, e: 0.7 } }], { scenes: ['0.1'] });
F.open('causeway', 'forecourt'); F.door('f1/hall', 'forecourt', 14, { w: 2.2, h: 2.5, into: 'a' });
