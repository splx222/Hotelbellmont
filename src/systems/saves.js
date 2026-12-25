// Three save slots in the browser's localStorage. Every save carries a version number: when the shape of a save changes,
// raise VERSION and add MIGRATE[old] = (save) => newer save, so old saves keep working.
// Slot 0 is the one the game writes by itself.
export const SLOTS = [0, 1, 2, 3], VERSION = 2, MIGRATE = { 1: (s) => s /* before phase 4: nobody had a bag yet; game.js gives him what his floor needs */ };
const key = (slot) => `hotel-bellmont.save.${slot}`;
const num = (v) => typeof v === 'number' && Number.isFinite(v);

// raw text -> { state: 'empty' | 'ok' | 'damaged' | 'newer', data }
export function decode(raw, version = VERSION, migrate = MIGRATE) {
  if (raw == null) return { state: 'empty' };
  let d; try { d = JSON.parse(raw); } catch (e) { return { state: 'damaged' }; }
  if (!d || typeof d !== 'object' || !Number.isInteger(d.version)) return { state: 'damaged' };
  if (d.version > version) return { state: 'newer' }; // made by a later version of the game: never guess, never delete it
  try { while (d.version < version) { const from = d.version; d = migrate[from](d); d.version = from + 1; } } catch (e) { return { state: 'damaged' }; }
  const p = d.player;
  if (typeof d.scene !== 'string' || !num(d.playtime) || !num(d.savedAt) || !num(d.seed) || !p || ![p.x, p.y, p.z, p.yaw, p.pitch].every(num)) return { state: 'damaged' };
  return { state: 'ok', data: d };
}

export class Saves {
  constructor(store) { this.store = store ?? (() => { try { return window.localStorage; } catch (e) { return null; } })(); }
  read(slot) { let raw = null; try { raw = this.store.getItem(key(slot)); } catch (e) { return { state: 'empty' }; } return decode(raw); }
  // true only if the save is really there afterwards (the browser may refuse: storage full or switched off)
  write(slot, data) {
    if (!SLOTS.includes(slot)) throw new Error('no such save slot: ' + slot);
    const raw = JSON.stringify({ ...data, version: VERSION, savedAt: Date.now() });
    try { this.store.setItem(key(slot), raw); return this.store.getItem(key(slot)) === raw; } catch (e) { return false; }
  }
  list() { return SLOTS.map((slot) => ({ slot, ...this.read(slot) })); }
  latest() { return this.list().filter((s) => s.state === 'ok').sort((a, b) => b.data.savedAt - a.data.savedAt)[0] || null; }
}
