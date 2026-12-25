// The walk of phase 1's first "Done when" point, for Node and for the page.
export function mainRoute(B, say = () => {}) {
  const G = B.G, H = G.hotel, stop = (l, n) => l.stops.find((s) => s.n === n), at = (n) => (c) => c.room.id === n, t0 = B.time, note = (s) => say(`${String(Math.round(B.time - t0)).padStart(5)} s  ${s}`);
  if (!H.cell && !H.locate()) throw new Error('not outside'); note('beside the car'); B.go('f1/lobby'); note('reception');
  B.go('f9/lifthall'); note('floor 9 by the passenger lift'); B.go('f9/corridor'); B.go('f10/corridor', '', (w) => w.kind === 'lift'); note('floor 10 by stair B'); B.go('f10/photographs'); note('photograph room'); B.go('f11/tunnels'); note('through the tunnel to floor 11'); B.go('f11/cavity'); note('the cavity');
  const O = H.lifts.O; if (O.at.n !== 11) O.put('f11', false); const L = O.at.L; B.walk(() => B.spot(L, L.A, 1), { what: 'the old lift' }); B.press(L.fixed + L.dir * 0.11, L.Y0 + 1.1, L.hi + 0.22, 'call'); B.until(() => O.state === 'idle' && O.open === 1, 30, 'old lift'); B.enter(O, stop(O, 0)); note('Floor Zero');
  const pieces = new Set(), rooms = new Set(); let far = 0; const seeRooms = () => { for (const b of H.built.values()) for (const R of b.A.rooms) if (R.number && b.A.id[0] === 'z') rooms.add(String(R.number)); };
  const onward = (d) => { const P = H.zero.pieces, i = P.findIndex((p) => p.area === B.H.locate().area || (p.type === 'hall' && B.H.locate().area === 'f0')), n = P[i + d]; if (!n) throw new Error('the corridor ends at ' + B.here()); B.go((c) => c.room.id === n.area + '/way'); pieces.add(n.area); far = Math.max(far, n.depth); seeRooms(); };
  for (let k = 0; k < 11; k++) onward(1); note(`${pieces.size} pieces of the corridor further, counted as ${far} deep`); if (!rooms.has('418') || !rooms.has('713')) throw new Error('418 or 713 never came: ' + [...rooms]);
  let back = 0; while (H.zero.pieces.find((p) => p.area === B.H.locate().area)?.type !== 'hall') { onward(-1); if (++back > 9) throw new Error('the way back does not end'); } note(`turned round, the lift came after ${back} pieces`);
  const M = O.at.L; if (O.at.n !== 0) throw new Error('the old lift has gone'); void M; B.enter(O, stop(O, 1)); note('up with the old lift'); B.go(at('f1/lobby')); note('reception again'); return { pieces: pieces.size, back, moved: H.moved ?? 0 };
}
