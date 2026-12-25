// Draws a piece of the page on a canvas the way the browser lays it out: boxes, borders, lines of writing, pictures. That is how a list or
// a letter comes onto the paper Daniel really holds (arms/page.js). Only what the pages of index.html use; no outside help, no picture of the screen.
const clear = (c) => !c || c === 'transparent' || /, 0\)$/.test(c);
let fibre = null; // the grain of paper, laid over everything once
function grain(g) { if (!fibre) { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 256; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 1500; i++) { q.strokeStyle = `rgba(${r() < 0.6 ? '120,100,70' : '70,60,50'},${0.015 + r() * 0.05})`; q.lineWidth = 0.5 + r(); const x = r() * 256, y = r() * 256, a = r() * 6.3, l = 2 + r() * 9; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); } fibre = c; } return g.createPattern(fibre, 'repeat'); }

// also: what lies on top of it (the slip with his notes)
// root: the element; g: the canvas; k: points of the canvas for one of the page
export function copy(root, g, k, also = []) {
  const R = root.getBoundingClientRect(), z = R.width / Math.max(1, root.offsetWidth || R.width), range = document.createRange(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(k / z, 0, 0, k / z, (-R.left * k) / z, (-R.top * k) / z); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const words = (n, s) => { // one piece of writing: line by line, as it was broken
    const t = n.data; if (!t.trim()) return; range.selectNodeContents(n); const L = range.getClientRects(); if (!L.length) return; g.font = `${s.fontStyle} ${s.fontWeight} ${parseFloat(s.fontSize) * z}px ${s.fontFamily}`; g.fillStyle = s.color; const up = g.measureText('Дg').fontBoundingBoxAscent, cut = /line-through/.test(getComputedStyle(n.parentElement).textDecorationLine);
    const line = (a, b, r) => { const w = t.slice(a, b).replace(/\s+/g, ' ').trim(); if (!w) return; const m = g.measureText(w); g.fillText(w, r.left, r.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + up); if (cut) { g.fillRect(r.left, r.top + r.height * 0.55, m.width, Math.max(1, 1.6 * z)); } };
    if (L.length === 1) return line(0, t.length, L[0]); const W = /\S+/g; let m, a = 0, at = null; while ((m = W.exec(t))) { range.setStart(n, m.index); range.setEnd(n, m.index + 1); const r = range.getBoundingClientRect(); if (!at) { at = r; a = m.index; } else if (r.top > at.top + at.height * 0.5) { line(a, m.index, at); at = r; a = m.index; } } if (at) line(a, t.length, at);
  };
  const walk = (e, alpha) => {
    if (e.hidden) return; const s = getComputedStyle(e); if (s.display === 'none') return; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const a = e === root ? 1 : alpha * +s.opacity; g.globalAlpha = a; const rad = parseFloat(s.borderTopLeftRadius) * z || 0, foot = parseFloat(s.borderBottomLeftRadius) * z || 0;
    if (!clear(s.backgroundColor)) { g.fillStyle = s.backgroundColor; g.beginPath(); if (rad) g.roundRect(r.left, r.top, r.width, r.height, [rad, rad, foot, foot]); else g.rect(r.left, r.top, r.width, r.height); g.fill(); }
    for (const [n, x, y, w, h] of [['Top', 0, 0, 1, 0], ['Bottom', 0, 1, 1, 0], ['Left', 0, 0, 0, 1], ['Right', 1, 0, 0, 1]]) { const q = parseFloat(s[`border${n}Width`]) * z; if (!(q > 0) || s[`border${n}Style`] === 'none' || clear(s[`border${n}Color`])) continue; g.fillStyle = s[`border${n}Color`]; g.fillRect(r.left + (x ? r.width - q : 0), r.top + (y ? r.height - q : 0), w ? r.width : q, h ? r.height : q); }
    if (e.classList.contains('hot') && e.tagName !== 'CANVAS' && !e.disabled) { g.strokeStyle = '#b8862c'; g.lineWidth = 2.2 * z; g.strokeRect(r.left - 2 * z, r.top - 2 * z, r.width + 4 * z, r.height + 4 * z); }
    const box = s.overflowX !== 'visible' || s.overflowY !== 'visible'; if (box) { g.save(); g.beginPath(); g.rect(r.left, r.top, r.width, r.height); g.clip(); }
    if (e.tagName === 'CANVAS') { const b = parseFloat(s.borderTopWidth) * z || 0; let x = r.left + b, y = r.top + b, w = r.width - 2 * b, h = r.height - 2 * b; if (s.objectFit === 'contain') { const q = Math.min(w / e.width, h / e.height); x += (w - e.width * q) / 2; y += (h - e.height * q) / 2; w = e.width * q; h = e.height * q; } g.imageSmoothingQuality = 'high'; if (w > 0) g.drawImage(e, x, y, w, h); }
    else if (e.tagName === 'INPUT') { const p = parseFloat(s.paddingLeft) * z, t = e.value || e.placeholder || ''; g.font = `${parseFloat(s.fontSize) * z}px ${s.fontFamily}`; g.fillStyle = s.color; g.globalAlpha = a * (e.value ? 1 : 0.5); const m = g.measureText(t); g.fillText(t, r.left + p, r.top + r.height / 2 + m.fontBoundingBoxAscent / 2 - m.fontBoundingBoxDescent / 2); g.globalAlpha = a; if (document.activeElement === e) g.fillRect(r.left + p + (e.value ? g.measureText(e.value).width + 1 : 0), r.top + r.height * 0.2, Math.max(1, 1.4 * z), r.height * 0.6); }
    else for (const n of e.childNodes) { if (n.nodeType === 3) { g.globalAlpha = a; words(n, s); } else if (n.nodeType === 1) walk(n, a); }
    if (box) g.restore();
  };
  walk(root, 1); for (const e of also) if (e && !e.hidden) walk(e, 1); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = grain(g); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over';
}
