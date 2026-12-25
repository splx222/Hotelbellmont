// The thread that makes the sounds, so that the picture never waits for one: all of them in turn, the ones asked for first.
import { generate, keys } from './sounds.js';
const first = [], done = new Set(); let rest = [];
const go = () => { const k = first.shift() ?? rest.shift(); if (k === undefined) return postMessage({ over: true }); if (!done.has(k)) { done.add(k); const d = generate(k, true); postMessage({ k, d }, d ? [d.buffer] : []); } setTimeout(go, 0); };
let on = false; onmessage = ({ data }) => { if (data.want) { if (!done.has(data.want)) first.push(data.want); } else { const l = new Set(data.first ?? []); rest = [...l, ...keys().filter((k) => !l.has(k))]; } if (!on) { on = true; setTimeout(go, 0); } };
