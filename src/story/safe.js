// The three places he takes for safe (C8), the notes on the creatures that prove themselves wrong, and everything else in the rooms
// that changes with the story and not with him. All of it happens where he can't see it.

export const SAFE_LIST = [['SAFE-1', 'Лишний ключ на стойке'], ['SAFE-2', 'Кресло сдвинуто'], ['SAFE-3', 'Компьютер: RECEPTION — OCCUPIED'], ['SAFE-4', 'Две горячие чашки'], ['SAFE-5', 'Карточка в кабинете врача']].map(([id, name]) => ({ id, name }));
const READ = 'f1/reading', REST = 'f9/rest', DOC = 'f5/doctor';
const device = (X, room, kind) => X.H.layout.rooms.get(room)?.things?.devices.find((d) => d.kind === kind) ?? null;
// what a computer shows (E12). null: it stays as it is
const shows = (X) => { const D = X.D; return { [READ]: D.facts.has('zero') ? 'out' : X.flags.plan ? 'plan' : D.been['f7/713'] ? 'guests' : 'main', 'f9/monitor': D.facts.has('old') || D.been['f10/corridor'] ? 'warning' : 'main' }; };
export function dressed(X, T) {
  const id = T.R.id, set = T.devices.find((d) => d.kind === 'computer'); if (set) { const p = shows(X)[id] ?? 'main'; if (set.pic !== p) { set.pic = p; set.pose(); } if (id === READ && X.flags.chair && !X.flags.plan && !set.touched && set.state) set.set(false, true); if (id === READ && (X.flags.plan || p === 'out') && !set.touched && !set.state) set.set(true, true); }
  if (id === 'f9/monitor') { const m = T.devices.find((d) => d.kind === 'monitors'), p = X.flags.cam04 ? 'taken' : 'main'; if (m && m.pic !== p) { m.pic = p; m.pose(); } }
}
const redress = (X, room) => { const T = X.H.layout.rooms.get(room)?.things; if (T) dressed(X, T); };
// a few times a second: what may change now that nobody looks
export function quietly(X) {
  const D = X.D, H = X.H, a = H.area, here = X.cell?.room.id, f = X.flags, away = (room) => !X.sees(room), late = D.taken.has('keys-seven');
  // 713 on the third floor: he has seen it, he has gone, it was never there (2.5)
  if (!f.seen713 && a === 'f3' && (D.read.has('card713') || X.tries['f3:100'] || X.looks(-3, H.layout.links.get('f3:100').Y0 + 1.2, 20.85, 0.4, 7))) f.seen713 = 1; if (f.seen713 && !f.gone713 && a !== 'f3' && away('f3/ring')) X.turn('gone713');
  // Thomas's coat (EV-8): after the pool, until floor 7
  const coat = !!D.been['f8/pool'] && !D.been['f7/713']; if (coat !== !!f.coat && !f.coatDone && away('f1/cloakroom')) X.turn('coat', coat); if (f.coat && here === 'f1/cloakroom' && !X.used['EV-8']) X.count('EV-8');
  // the reading corner: one change for each time he has been away (SAFE-2, SAFE-3)
  if (late) { if (a !== 'f1' && away(READ)) f.off = 1; if (here === READ && !X.used['SAFE-1']) { X.count('SAFE-1'); f.off = 0; } if (f.off && away(READ) && a !== null) { if (!f.chair) { X.turn('chair'); redress(X, READ); f.off = 0; } else if (f.chair && f.sawChair && !f.plan) { X.turn('plan'); redress(X, READ); f.off = 0; } } if (here === READ) { if (f.chair && !f.sawChair) { f.sawChair = 1; X.count('SAFE-2'); } if (f.plan && !X.used['SAFE-3']) { X.count('SAFE-3'); X.play?.('computer_message', { vol: 0.3, delay: 1.5 }); } } }
  // two cups, both hot (SAFE-4)
  if (D.taken.has('keys-manager') && !f.cups && away(REST)) X.turn('cups'); if (f.cups && here === REST && !X.used['SAFE-4']) X.count('SAFE-4'); if (D.falls > 0 && here === DOC && !X.used['SAFE-5']) X.count('SAFE-5');
  for (const id of [READ, 'f9/monitor']) { const d = device(X, id, 'computer'), p = shows(X)[id]; if (d && (d.pic ?? 'main') !== p && away(id)) redress(X, id); }
  // proofs that a note was wrong (C2)
  if (D.read.has('tapePool')) X.field.cross('mother', 'child'); if (X.field.has('duty', 'closer')) X.field.cross('duty', 'staff');
}
// by hand
export function force(X, id) {
  const D = X.D, H = X.H, go = { 'SAFE-1': 'f1/lobby', 'SAFE-2': READ, 'SAFE-3': READ, 'SAFE-4': REST, 'SAFE-5': DOC }[id]; if (id === 'SAFE-1') D.facts.add('seven'); if (id === 'SAFE-2') { X.turn('chair'); X.turn('plan', false); X.flags.sawChair = 1; } if (id === 'SAFE-3') { X.turn('chair'); X.turn('plan'); X.flags.sawChair = 1; } if (id === 'SAFE-4') X.turn('cups'); if (id === 'SAFE-5') D.falls = Math.max(1, D.falls);
  X.count(id); X.put(go); D.refresh(); for (const r of [READ, 'f9/monitor']) redress(X, r); return H.cell?.room.name;
}
