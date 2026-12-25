// Player's settings, kept between visits.
const KEY = 'hotel-bellmont.settings';
export const settings = { sens: 100, volume: 80, voices: 100, effects: 100, bright: 100, lines: '720', v: 2, fullscreen: true, tv: false, calm: false, subs: true, keys: {} }; // percent (sens, volume, voices, effects, bright), lines of the picture (the owner's wish, 24 December 2026: finer than the 448 of the first version), v = which version wrote them, yes/no; tv = «Телевизор», calm = «Меньше вспышек»
try { const s = JSON.parse(localStorage.getItem(KEY)) || {}; if (s.v !== 2) { delete s.lines; s.v = 2; } /* before, 448 was only the standard, not a choice */ for (const k in settings) if (typeof s[k] === typeof settings[k]) settings[k] = s[k]; } catch (e) {}
export function set(k, v) { settings[k] = v; try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {} }
