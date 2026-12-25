// The pictures of the opening (E1): photographs, short films, the newspaper and the house in 2003. They are taken in the game's own rooms
// (tools/make-album.mjs) and handed over by main.js, so that the tests can do without them.
import * as THREE from 'three';

let files = {}; const imgs = new Map(), tex = new Map();
export const giveAlbum = (f) => { files = f; };
export const names = () => Object.keys(files);
export const picture = (k) => { if (!files[k] || typeof Image === 'undefined') return null; let i = imgs.get(k); if (!i) { i = new Image(); i.src = files[k]; i.ready = i.decode().then(() => true, () => false); imgs.set(k, i); } return i; };
export const texture = (k) => { let t = tex.get(k); if (!t) { const i = picture(k); t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.userData = { shared: true }; if (i) i.ready.then(() => { t.image = i; t.needsUpdate = true; }); tex.set(k, t); } return t; };
// the old photograph of the hotel that lies in the car: 18 x 13 cm, with a white rim
export function photograph(k = 'house') {
  const g = new THREE.BufferGeometry(), w = 0.09, h = 0.064, r = 0.006, P = [], U = [], C = [], ix = [], q = (x0, y0, x1, y1, z, c, u) => { const b = P.length / 3; P.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z); U.push(...(u ?? [0, 0, 0, 0, 0, 0, 0, 0])); for (let i = 0; i < 4; i++) C.push(...c, u ? 1 : 0); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  q(-w, -h, w, h, 0, [0.82, 0.78, 0.68]); q(-w + r, -h + r, w - r, h - r, 0.0004, [1, 1, 1], [0, 0, 1, 0, 1, 1, 0, 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('tint', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(ix);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: texture(k) }, light: { value: 0.34 } }, vertexShader: 'attribute vec4 tint; varying vec2 vP; varying vec4 vC; void main() { vP = uv; vC = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D map; uniform float light; varying vec2 vP; varying vec4 vC; void main() { vec3 c = vC.rgb; if (vC.a > 0.5) c *= texture2D(map, vP).rgb; gl_FragColor = vec4(c * light, 1.0); }' }));
}
