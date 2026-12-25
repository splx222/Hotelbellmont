// The materials: one shader for everything solid (F1.2, F1.3). The light of the room is already in the corners, as four
// groups of lamps; the shader multiplies each group by its colour, so a lamp goes on, off or flickers without a real light.
// On top come, per pixel: the relief of what a thing is made of (normal, roughness and occlusion map in one), the lamps that glint
// in it, the four small lights nearest to the player, and the flashlight with its soft shadow; light that goes into skin, the bright
// rim of a body, light that dances over water. Nothing here ever changes the number of anything, so nothing is compiled in the middle of a walk.
import * as THREE from 'three';
import { paint, hang } from './atlas.js';
import { paintLayers, SIZE, SMALL, LAYER_COUNT } from './surfaces.js';
import { GLOSS, TORCH_LOOK } from '../data/look.js';

const V3 = (...a) => new THREE.Vector3(...a), V4 = () => new THREE.Vector4(0, 0, 0, 1);
let map = null, skins = null, relief = null, gleam = null;
const browser = typeof document !== 'undefined', canvas = () => document.createElement('canvas');
export function picture() { if (!map && browser) { const sheet = paint(canvas()); map = new THREE.CanvasTexture(sheet); hang(sheet, () => { map.needsUpdate = true; }); map.colorSpace = THREE.SRGBColorSpace; map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 2; map.userData = { shared: true }; } return map; }
function surfaces() { if (!skins && browser) { const P = paintLayers(canvas()), T = (d, n) => { const t = new THREE.DataArrayTexture(d, n, n, LAYER_COUNT); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }; skins = T(P.colour, SIZE); skins.colorSpace = THREE.SRGBColorSpace; relief = T(P.relief, SMALL); } return skins; }
const reliefs = () => (surfaces(), relief);
// the painted highlight: what a shiny thing seems to mirror. A window high up, a lamp, a paler floor
function highlight() { if (!gleam && browser) { const c = canvas(), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 64; g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); const blob = (x, y, a, b, v) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(255,250,240,${v})`); q.addColorStop(0.45, `rgba(255,246,230,${v * 0.45})`); q.addColorStop(1, 'rgba(255,240,220,0)'); g.save(); g.translate(x, y); g.scale(a, b); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }; blob(24, 15, 13, 9, 0.95); blob(43, 23, 8, 8, 0.4); blob(32, 56, 34, 13, 0.24); blob(52, 40, 6, 20, 0.16); gleam = new THREE.CanvasTexture(c); gleam.colorSpace = THREE.SRGBColorSpace; } return gleam; }

export const beam = { value: V3(0, 0, 0) }; // the flashlight: cosine of its half angle, reach in m, strength
// shared by every material: where the flashlight is, what its shadow map sees, the air
export const air = { torchMap: { value: null }, torchM: { value: new THREE.Matrix4() }, torchP: { value: V3() }, torchD: { value: V3(0, 0, -1) }, fogC: { value: V3(0.1, 0.09, 0.07) }, fogN: { value: new THREE.Vector2(5, 0.02) }, // and what the mirror of the moment shows (reflect.js): its picture, where it lies, its plane, how much of it
  mirrorT: { value: null }, mirrorM: { value: new THREE.Matrix4() }, mirrorP: { value: V4() }, mirrorOn: { value: 0 }, flat: { value: 0 }, fine: { value: 2 }, /* 2 = everything, 1 = simpler shadows, 0 = the plain picture for slow computers (engine/pace.js) */ time: { value: 0 }, wade: { value: V4() }, age: { value: 0 },
  // what a creature touches gives way: four hands on the ceiling (place, how far it is pulled out), two hanging lamps (x, ceiling, z, radius) and how they swing
  gloom: { value: V4(0, 0, 0, 1) }, gloomK: { value: 0 }, /* lamps fail round one place: where, how far, how much */ touch: { value: 0 }, press: { value: [V4(), V4(), V4(), V4()] }, lampAt: { value: [V4(), V4()] }, lampBy: { value: [new THREE.Vector2(), new THREE.Vector2()] } };
const pairs = () => [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)];
// who stands in the light that falls through a door: x, z, how wide, how tall (hotel.js, shine)
export const bodies = { value: pairs() };
export const roomLight = () => ({ /* two doors that let light in from next door (light.js, gates): place and how deep the room is behind it; direction and the gap beside the leaf; how high the leaf and the opening are, how shut, half its width; the lamp behind it; colour */ gateP: { value: pairs() }, gateN: { value: pairs() }, gateH: { value: pairs() }, gateL: { value: pairs() }, gateC: { value: pairs() }, worn: { value: V4() }, kept: { value: V4() }, /* dust, damp, floor, ceiling (decay.js); a spot without dust */ wet: { value: V4() }, /* water: how high, how strongly it throws light about; how wet the floor is */ lampP: { value: [V4(), V4(), V4(), V4()] }, lampC: { value: [V3(), V3(), V3(), V3()] }, /* the lamps that glint in things: where, how strong; colour */ uMain: { value: V3(1, 1, 1) }, uA: { value: V3() }, uB: { value: V3() }, uW: { value: V3() }, uAmb: { value: V3(0.3, 0.3, 0.3) }, liveP: { value: [V4(), V4(), V4(), V4()] }, liveC: { value: [V3(), V3(), V3(), V3()] } });

const VERT = `uniform float touch; uniform vec4 press[4], lampAt[2]; uniform vec2 lampBy[2]; attribute vec4 surf, lamps; varying vec3 vW, vE, vN, vC, vL; varying vec2 vUv2; varying vec4 vS; uniform vec3 uMain, uA, uB, uW, uAmb; uniform float held;
void main() { vec4 w = modelMatrix * vec4(position, 1.0);
  float ring = 0.0; vec2 lean = vec2(0.0); /* what presses from above (creatures/above.js): the ceiling hangs through there, and its slope is darker */
  if (touch > 0.0) { for (int i = 0; i < 4; i++) if (press[i].w > 0.0) { float deep = step(0.021, press[i].w); if (abs(w.y - press[i].y) < 0.05 + 0.07 * deep) { vec2 o = w.xz - press[i].xz; float d = length(o), R = 0.62 + 0.2 * deep, q = clamp((d - 0.1) / (R - 0.1), 0.0, 1.0); w.y -= press[i].w * (1.0 - q * q * (3.0 - 2.0 * q)); float g = deep * press[i].w * 6.0 * q * (1.0 - q) / (R - 0.1); ring += g; lean -= o / max(d, 0.02) * g; } } for (int i = 0; i < 2; i++) { float h = lampAt[i].y - w.y; if (h > 0.03 && h < 1.7 && distance(w.xz, lampAt[i].xz) < lampAt[i].w) w.xz += lampBy[i] * h; } }
  vW = w.xyz; vN = mat3(modelMatrix) * normal; vN.xz += lean * step(vN.y, -0.5) * 1.6; vN = normalize(vN); vec4 e = viewMatrix * w; vE = e.xyz; vC = color; vUv2 = uv; vS = surf;
  vL = uAmb * (0.8 + 0.2 * vN.y) + lamps.x * uMain + lamps.y * uA + lamps.z * uB + lamps.w * uW;
  if (held > 0.0) { vec3 n = normalize(normalMatrix * normal); vL = vec3(0.42 + 0.3 * n.y) + max(0.0, dot(n, vec3(0.45, 0.6, 0.66))) * vec3(0.75, 0.68, 0.56); vL *= held; }
  vL *= 1.0 - min(0.62, ring * 2.1); gl_Position = projectionMatrix * e; }`;
// people (src/people): a skeleton moves the corners, the pattern is their own picture, and the light of the room is measured in six
// directions where they stand (cube). A crowd stands or lies still: its light is in its corners like that of furniture, only its chests move
const SKIN_PARS = '#include <common>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\n', SKINNED = `vec3 objectNormal = normal, transformed = position;
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinnormal_vertex>
#endif
#include <morphtarget_vertex>
#include <skinning_vertex>
`;
const BODY = `${SKIN_PARS}varying vec3 vW, vE, vN, vC, vL; varying vec2 vUv2; varying vec4 vS; uniform vec3 uMain, uA, uB, uW, uAmb; uniform float held, shine, time;
#ifdef CROWD
attribute vec4 lamps, swell;
#else
uniform vec4 cube[6];
#endif
void main() { ${SKINNED}
#ifdef CROWD
  transformed += swell.xyz * (0.5 - 0.5 * cos(time * 1.12 + swell.w));
#endif
  vec4 w = modelMatrix * vec4(transformed, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal); vec4 e = viewMatrix * w; vE = e.xyz; vC = vec3(1.0); vUv2 = uv; vS = vec4(0.0, 0.0, 0.0, shine);
#ifndef CROWD
  vec3 k = vN * vN; vec4 lamps = (vN.x > 0.0 ? cube[0] : cube[1]) * k.x + (vN.y > 0.0 ? cube[2] : cube[3]) * k.y + (vN.z > 0.0 ? cube[4] : cube[5]) * k.z;
#endif
  vL = uAmb * (0.8 + 0.2 * vN.y) + lamps.x * uMain + lamps.y * uA + lamps.z * uB + lamps.w * uW;
  if (held > 0.0) { vec3 n = normalize(mat3(viewMatrix) * vN); vL = vec3(0.42 + 0.3 * n.y) + max(0.0, dot(n, vec3(0.45, 0.6, 0.66))) * vec3(0.75, 0.68, 0.56); vL *= held; }
  gl_Position = projectionMatrix * e; }`;
const FRAG = `precision highp sampler2DArray; uniform vec4 gateP[2], gateN[2], gateH[2], gateL[2], gateC[2], bodies[2]; uniform sampler2D map, gleam, torchMap, mirrorT; uniform sampler2DArray skins, relief; uniform vec4 gloom, mirrorP, wet; uniform float gloomK, mirrorOn, fine, time, flesh; uniform mat4 torchM, mirrorM; uniform vec3 beam, torchP, torchD, fogC; uniform vec2 fogN; uniform vec4 liveP[4], lampP[4]; uniform vec3 liveC[4], lampC[4]; uniform float gloss, held; uniform vec4 worn, kept;
varying vec3 vW, vE, vN, vC, vL; varying vec2 vUv2; varying vec4 vS;
uniform sampler2D grit;
float seed(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// soft noise, from a small picture of chance numbers: one look instead of four sums (most of what a wall cost on a small chip was this)
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return textureLod(grit, (i + f + 0.5) / 256.0, 0.0).r; }
float cloud(vec2 p) { return noise(p) * 0.58 + noise(p * 2.7 + 3.1) * 0.28 + noise(p * 7.3 + 9.7) * 0.14; }
#ifdef CLEAR
uniform float opacity;
#endif
#ifdef PERSON
uniform float haunt; // 1: whoever exists only in the water is told to it through the alpha of the mirror's picture, and is seen better than the walls
#endif
#ifdef WATER
uniform vec4 wade; uniform float age;
// how steep the surface is here: a slow swell, small crossing ripples and rings round whoever wades in it
vec2 slope(vec2 p) { vec2 s = vec2(0.0); float a = 0.6, f = 2.1; for (int i = 0; i < 5; i++) { float t = float(i) * 2.4 + 0.4; vec2 d = vec2(cos(t), sin(t)); s += d * cos(dot(d, p) * f + time * (0.5 + 0.23 * f)) * a; a *= 0.72; f *= 1.75; } vec2 v = p - wade.xy; float r = length(v); if (wade.w > 0.0) { s *= 0.25; for (int k = 0; k < 2; k++) { vec2 g = p * (k == 0 ? 4.3 : 6.1) + float(k) * 0.37, i = floor(g); float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), u = time * 1.25 + h, a = fract(u); vec2 c = fract(vec2(h * 57.3, h * 91.7) + floor(u) * vec2(0.37, 0.71)) * 0.5 + 0.25, q = fract(g) - c; float d = length(q), w = d - a * 0.42; s += q / max(d, 0.02) * sin(w * 46.0) * exp(-w * w * 260.0) * (1.0 - a) * 3.2; } } /* rain falls into it */
  return s * 0.32 + v / max(r, 0.05) * cos(r * 13.0 - time * 8.0) * exp(-r * 0.9) * wade.z * 2.4; }
#endif
// light that water has bent: a net of bright lines that moves over whatever is near it
float caustic(vec2 p) { float t = time * 0.42 + 23.0, c = 1.0; vec2 q = mod(p * 2.4, 6.28318) - 250.0, i = q; for (int n = 0; n < 4; n++) { float u = t * (1.0 - 3.5 / float(n + 1)); i = q + vec2(cos(u - i.x) + sin(u + i.y), sin(u - i.y) + cos(u + i.x)); c += 1.0 / length(vec2(q.x / (sin(i.x + u) / 0.005), q.y / (cos(i.y + u) / 0.005))); } c = 1.17 - pow(c / 4.0, 1.4); return min(1.6, pow(abs(c), 8.0)); }
// the flashlight's shadow: sharp where a thing touches what is behind it, soft the farther it is away (a lamp is not a point)
float shade(vec3 p) { vec4 q = torchM * vec4(p, 1.0); if (q.w <= 0.0) return 1.0; vec2 c = q.xy / q.w * 0.5 + 0.5; float far = length(p - torchP), s = 0.0, b = 0.02 + far * 0.012; const float t = ${(1 / TORCH_LOOK.map).toFixed(6)};
  if (fine > 1.5) { float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.28318, near = 0.0, n = 0.0; for (int i = 0; i < 6; i++) { float r = sqrt((float(i) + 0.5) / 6.0) * 7.0, a = float(i) * 2.4 + turn; float z = texture2D(torchMap, c + vec2(cos(a), sin(a)) * r * t).r; if (z < far - b) { near += z; n += 1.0; } } if (n < 0.5) return 1.0; near /= n;
    float wide = clamp((far - near) / near * 26.0, 0.9, 8.0); for (int i = 0; i < 12; i++) { float r = sqrt((float(i) + 0.5) / 12.0) * wide, a = float(i) * 2.4 + turn; s += step(far - b * (1.0 + wide * 0.12), texture2D(torchMap, c + vec2(cos(a), sin(a)) * r * t).r); } return s / 12.0; }
  vec2 f = fract(c * ${TORCH_LOOK.map.toFixed(1)}) - 0.5; for (int i = 0; i < 9; i++) { vec2 o = (vec2(float(i - (i / 3) * 3), float(i / 3)) - 1.0 - f * 0.5) * t * 1.1; s += step(far - b, texture2D(torchMap, c + o).r); } return s / 9.0; }
// light from the next room. It comes through the gap beside a door that stands open, through the opening above every door, and under a shut one;
// the lamp behind it draws the shape of that gap on floor and wall, and whoever stands in the way is a shadow in it
float inside(float v, float a, float b, float w) { return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)) * min(1.0, (b - a) / (2.0 * w)); }
float hides(vec3 from, vec3 to, float ground) { float k = 1.0; vec2 d = to.xz - from.xz; for (int j = 0; j < 2; j++) { vec4 b = bodies[j]; if (b.z <= 0.0) continue; float t = clamp(dot(b.xy - from.xz, d) / max(dot(d, d), 0.001), 0.0, 1.0), y = mix(from.y, to.y, t) - ground, off = length(from.xz + d * t - b.xy), soft = 0.03 + 0.16 * (1.0 - t), h = b.w - y; float r = b.z * (h < 0.27 ? 0.46 : h < 0.36 ? 0.27 : mix(0.6, 1.0, clamp(y / (b.w - 0.36), 0.0, 1.0))); k *= 1.0 - (1.0 - smoothstep(r - soft, r + soft, off)) * smoothstep(-0.02, 0.06, h) * step(0.02, t) * step(t, 0.985); } return k; }
vec3 gates(vec3 p, vec3 n) { vec3 sum = vec3(0.0); for (int i = 0; i < 2; i++) { vec4 C = gateC[i]; if (C.r + C.g + C.b < 0.0005) continue; vec4 P = gateP[i], N = gateN[i], H = gateH[i], L = gateL[i]; vec2 u = abs(N.yx), q = p.xz - P.xz; float s = dot(q, N.xy), v = dot(q, u), y = p.y - P.y; if (s < 0.0 || s > P.w) continue; float glow = 0.0;
    for (int j = 0; j < 2; j++) { float a = j == 0 ? N.z : -H.w, b = j == 0 ? N.w : H.w, c = j == 0 ? 0.0 : H.x, e = j == 0 ? H.x : H.y, area = max(0.0, b - a) * max(0.0, e - c); if (area < 0.004) continue; vec3 d = vec3(u.x * (a + b) * 0.5 - q.x, (c + e) * 0.5 - y, u.y * (a + b) * 0.5 - q.y); float r2 = dot(d, d) + 0.01; glow += area * s / sqrt(r2) * (0.25 + 0.75 * max(0.0, dot(n, d) / sqrt(r2))) / (3.14 * r2 + area); }
    if (L.w > 0.0) { float a = dot(L.xz - P.xz, N.xy), t = -a / max(0.05, s - a); vec3 h = mix(L.xyz, p, t); float hv = dot(h.xz - P.xz, u), hy = h.y - P.y, w = 0.012 + 0.11 * (1.0 - t), in0 = N.w - N.z > 0.01 ? inside(hv, N.z, N.w, w) * (1.0 - smoothstep(H.x - w, H.x + w, hy)) : 0.0, in1 = H.y - H.x > 0.02 ? inside(hv, -H.w, H.w, w) * inside(hy, H.x, H.y, w) : 0.0; if (in0 + in1 > 0.001) { vec3 l = L.xyz - p; float r2 = dot(l, l), k = clamp(1.0 - r2 / 100.0, 0.0, 1.0); glow += (in0 + in1) * hides(L.xyz, p, P.y) * max(0.0, dot(n, l) / sqrt(r2)) * k * k / (0.34 + 0.36 * r2) * L.w; } }
    if (H.z > 0.0 && y < 0.05) { float k = exp(-s * 5.5) * (1.0 - smoothstep(H.w - 0.04, H.w + 0.05 + s * 0.4, abs(v))), w = 0.02 + s * 0.12; for (int j = 0; j < 2; j++) if (bodies[j].z > 0.0) { vec2 b = bodies[j].xy - P.xz; float bs = dot(b, N.xy), bv = dot(b, u); if (bs < 0.0 && bs > -0.75) for (int f = 0; f < 2; f++) k *= 1.0 - 0.96 * (1.0 - smoothstep(0.05 - w * 0.5, 0.05 + w, abs(v - bv - (f == 0 ? 0.105 : -0.105)))) * smoothstep(-0.75, -0.35, bs); } glow += k * H.z * 1.5; }
    sum += C.rgb * glow; } return sum; }
// how brightly a light glints in a surface so rough (GGX), without the light itself
float glint(vec3 n, vec3 eye, vec3 l, float rough) { vec3 h = normalize(eye + l); float nh = max(0.0, dot(n, h)), lh = max(0.1, dot(l, h)), a = rough * rough, a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return min(9.0, a2 / (d * d) * 0.25 / (lh * lh * (rough + 0.5))) * max(0.0, dot(n, l)); }
void main() { vec4 ink = texture2D(map, vUv2); vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), n = N, light = vL, eye = normalize(cameraPosition - vW); float far = length(vE), dull = 1.0, open = 1.0, uneven = 0.5, damp = 0.0;
#ifdef PERSON
  if (ink.a < 0.5) discard; vec3 skin = vec3(1.0);
  if (flesh > 0.9) { /* the Guest: bruised, dirty, with veins under it (the owner, 25 Dec 2026) */ float a = noise(vUv2 * 9.0) * 0.6 + noise(vUv2 * 23.0) * 0.4, b = noise(vUv2 * vec2(90.0, 56.0) + 7.0), v = 1.0 - smoothstep(0.0, 0.08, abs(noise(vUv2 * 15.0 + 31.0) - 0.5)); ink.rgb *= mix(vec3(0.9), vec3(0.3, 0.215, 0.2), smoothstep(0.4, 0.74, a) * 0.9) * mix(vec3(1.0), vec3(0.42, 0.36, 0.46), v * 0.6) * (0.68 + 0.32 * b); }
  // cloth, hair and pores: the picture of a person is its own relief
  if (fine > 0.5 && far < 5.0) { vec2 ux = dFdx(vUv2), uy = dFdy(vUv2); vec3 px = dFdx(vW), py = dFdy(vW), rx = cross(py, N), ry = cross(N, px); float h = dot(ink.rgb, vec3(0.3, 0.6, 0.1)), hx = dot(texture2D(map, vUv2 + ux).rgb, vec3(0.3, 0.6, 0.1)) - h, hy = dot(texture2D(map, vUv2 + uy).rgb, vec3(0.3, 0.6, 0.1)) - h, det = dot(px, rx); vec3 g = sign(det) * (hx * rx + hy * ry) * 0.0065 * (1.0 - smoothstep(2.5, 5.0, far)); float q = abs(det) + 1e-9, m = length(g) / q; g *= min(1.0, 0.7 / max(m, 0.001)); n = normalize(N - g / q); }
#else
  float layer = floor(vS.z + 0.5); vec3 skin = texture(skins, vec3(vS.xy, layer)).rgb * 2.0;
  if (fine > 0.5) { vec4 re = texture(relief, vec3(vS.xy, layer)); vec3 px = dFdx(vW), py = dFdy(vW), rx = cross(py, N), ry = cross(N, px); vec2 ux = dFdx(vS.xy), uy = dFdy(vS.xy); vec3 T = rx * ux.x + ry * uy.x, B = rx * ux.y + ry * uy.y; float m = max(dot(T, T), dot(B, B)), near = 1.0 - smoothstep(7.0, 16.0, far); vec2 b = (re.rg * 255.0 - 128.0) / 127.0 * near; if (m > 1e-20) n = normalize(N + (T * b.x + B * b.y) / sqrt(m)); uneven = re.b; open = mix(1.0, re.a, near); }
#endif
  vec3 paint = vC * ink.rgb * skin; float shiny = vS.w;
#if !defined(CLEAR) && !defined(PERSON)
  // nine years: dust on whatever faces up, damp that comes down the walls and up from the skirting
  if (worn.x > 0.02 && held == 0.0) { vec3 N = normalize(vN); float up = smoothstep(0.55, 0.9, N.y), high = worn.w - vW.y, foot = max(0.0, vW.y - worn.z), clean = kept.w * (1.0 - smoothstep(kept.z * 0.45, kept.z, distance(vW.xz, kept.xy)));
    float q = 0.55 * cloud(vW.xz * 1.1 + vW.y * 2.0) + 0.45 * cloud(vW.xz * 5.3 + 4.0), d = up * worn.x * (1.0 - clean) * (foot < 0.03 ? 0.3 + 0.62 * smoothstep(0.32, 0.68, q) : 0.55 + 0.6 * q); vec3 dust = vec3(0.3, 0.275, 0.235); paint = mix(paint, dust, min(0.82, d)); dull = 1.0 - min(1.0, d * 1.6);
    float side = 1.0 - smoothstep(0.35, 0.7, abs(N.y)), along = dot(vW.xz, vec2(N.z, -N.x)); vec2 p = N.y < -0.6 ? vW.xz * 0.8 : vec2(along * 0.75, vW.y * 0.5); float s = cloud(p + 17.0) + (N.y < -0.6 ? 0.06 : side * (0.34 * exp(-max(0.0, high) * 1.9) + 0.2 * exp(-foot * 4.5) + (noise(vec2(along * 7.0, vW.y * 0.35)) - 0.5) * 0.2)), t = 1.06 - worn.y * 0.6, in1 = smoothstep(t, t + 0.05, s), rim = in1 * (1.0 - smoothstep(t + 0.03, t + 0.13, s)), deep = smoothstep(t + 0.16, t + 0.4, s);
    if (up < 0.5) { paint *= mix(vec3(1.0), vec3(0.74, 0.66, 0.52), in1 * 0.62 * (0.5 + worn.y * 0.5)) * (1.0 - 0.3 * rim); paint = mix(paint, vec3(0.075, 0.08, 0.06), deep * 0.55 * worn.y * smoothstep(0.35, 0.75, noise(p * 19.0))); paint *= 1.0 - 0.28 * worn.x * side * exp(-foot * 5.0); dull *= 1.0 - 0.5 * in1; damp = deep * worn.y; } }
  // water that stands in the low places of a floor
  if (wet.z > 0.0 && N.y > 0.9 && held == 0.0) { float t = 1.0 - wet.z * 0.62, s = smoothstep(t, t + 0.09, cloud(vW.xz * 0.62 + 31.0) * 0.8 + cloud(vW.xz * 2.3) * 0.32 - (1.0 - open) * -0.12); s *= 1.0 - smoothstep(0.03, 0.05, abs(vW.y - worn.z)); damp = max(damp, s); n = normalize(mix(n, N, s * 0.92)); open = mix(open, 1.0, s); uneven = mix(uneven, 0.1, s); }
  paint *= 1.0 - 0.36 * damp; shiny = max(shiny, damp * 0.5); dull = mix(dull, 1.0, damp);
#endif
  float rough = clamp(mix(0.86, 0.2, sqrt(clamp(shiny, 0.0, 1.0))) + (uneven - 0.5) * 0.55 + (1.0 - dull) * 0.35 - damp * 0.2, 0.16, 1.0); vec3 F0 = mix(vec3(0.04), paint, smoothstep(0.55, 0.75, shiny)), glow = vec3(0.0);
#ifdef PERSON
  float isSkin = max(flesh, smoothstep(0.3, 0.42, ink.r) * smoothstep(0.42, 0.55, ink.g / max(ink.r, 0.01)) * (1.0 - smoothstep(0.8, 0.9, ink.g / max(ink.r, 0.01))) * smoothstep(0.24, 0.4, ink.b / max(ink.r, 0.01)) * (1.0 - smoothstep(0.72, 0.86, ink.b / max(ink.r, 0.01)))); rough = mix(0.72, 0.46, isSkin); vec3 into = vec3(0.42, 0.17, 0.1) * isSkin; // how far each colour goes on under the skin, past the edge of the light
#endif
  if (fine > 0.5) { vec3 L = vec3(0.0); float all = 0.0, lit = smoothstep(0.03, 0.4, max(vL.r, vL.g)); for (int i = 0; i < 4; i++) { if (lampP[i].w <= 0.0) continue; vec3 d = lampP[i].xyz - vW; float r2 = dot(d, d), k = 1.0 - r2 / 100.0; if (k <= 0.0) continue; d *= inversesqrt(r2); k *= k * lampP[i].w / (0.5 + 0.2 * r2); L += d * k; all += k; if (held == 0.0) glow += lampC[i] * k * lit * glint(n, eye, d, rough) * 1.5; }
    if (all > 0.0005) { float firm = length(L) / all; L = normalize(L); light *= mix(1.0, clamp((0.2 + 0.8 * max(0.0, dot(n, L))) / (0.2 + 0.8 * max(0.0, dot(N, L))), 0.25, 1.9), firm * 0.85); } light *= open; }
  for (int i = 0; i < 4; i++) { vec3 d = liveP[i].xyz - vW; float r = length(d), k = clamp(1.0 - r / liveP[i].w, 0.0, 1.0); if (k <= 0.0) continue; d /= max(r, 0.001); k = k * k / (0.35 + r * r); light += liveC[i] * k * (0.3 + 0.7 * max(0.0, dot(n, d))); if (fine > 0.5) glow += liveC[i] * k * glint(n, eye, d, rough) * 1.6; }
  if (held == 0.0) light += gates(vW, n) * mix(1.0, open, 0.5);
#ifndef CLEAR
  if (wet.y > 0.0 && fine > 0.5 && held == 0.0) { float up = vW.y - wet.x; vec2 p = abs(N.y) > 0.6 ? vW.xz : vec2(dot(vW.xz, vec2(N.z, -N.x)), vW.y * 0.8); float k = wet.y * (up < 0.0 ? 1.0 : exp(-up * 0.42) * 0.62 * (N.y > 0.6 ? 0.25 : 1.0)); light += (vL * 0.9 + min(vL, vec3(0.025))) * vec3(0.82, 1.0, 0.97) * caustic(p * (up < 0.0 ? 0.8 : 0.5) + n.xz * 0.05) * k; }
#endif
  if (gloomK > 0.0 && held == 0.0) { float k = 1.0 - (gloomK > 1.0 ? gloomK - 1.0 : gloomK) * (1.0 - smoothstep(gloom.w * (gloomK > 1.0 ? 0.9 : 0.3), gloom.w, distance(vW, gloom.xyz))); light *= k; glow *= k; }
  float torch = 0.0;
  if (beam.y > 0.0) { vec3 d = vW - torchP; float r = length(d); d /= r; float a = dot(d, torchD), edge = smoothstep(beam.x, mix(beam.x, 1.0, ${TORCH_LOOK.edge.toFixed(2)}), a), k = clamp(1.0 - r / beam.y, 0.0, 1.0), ring = acos(clamp(a, -1.0, 1.0)) / acos(beam.x), nl = dot(n, -d);
    float full = beam.z * edge * k * (2.0 - k) / (1.0 + r * r * 0.02) * (0.9 + 0.1 * cos(ring * 9.0) + 0.35 * exp(-ring * ring * 14.0)); if (full > 0.002) { float s = shade(vW + N * 0.012); full *= mix(0.06, 1.0, s);
      torch = full * (0.16 + 0.84 * max(0.0, nl)) * mix(1.0, open, 0.6); vec3 on = vec3(torch);
#ifdef PERSON
      on = mix(on, full * (0.1 + 0.9 * max(vec3(0.0), (nl + into) / (1.0 + into))), isSkin); on += full * isSkin * vec3(0.5, 0.12, 0.06) * pow(max(0.0, dot(eye, d)), 3.0) * pow(max(0.0, 1.0 - abs(dot(N, eye))), 1.5);
#endif
      light += vec3(${TORCH_LOOK.tint.map((v) => v.toFixed(2)).join()}) * on * (1.0 - 0.55 * min(1.0, max(vL.r, max(vL.g, vL.b)))); if (fine > 0.5) glow += vec3(${TORCH_LOOK.tint.map((v) => v.toFixed(2)).join()}) * full * glint(n, eye, -d, rough) * 1.7; } }
  float slant = 1.0 - max(0.0, dot(n, eye)), F = slant * slant * slant; vec3 c = paint * light + glow * (F0 + (1.0 - F0) * F * F * 0.6) * (1.0 - 0.55 * (1.0 - dull)) * gloss * 1.8;
#ifdef PERSON
  c += light * (0.05 + 0.22 * F) * F * mix(vec3(0.75, 0.8, 0.9), vec3(1.0, 0.72, 0.6), isSkin) * (0.35 + 0.65 * max(0.0, N.y * 0.5 + 0.5)); // the rim of light round a body
#endif
  if (shiny > 0.0) { vec3 v = normalize((viewMatrix * vec4(reflect(-eye, n), 0.0)).xyz); vec3 g = texture2D(gleam, v.xy * 0.46 + 0.5).rgb; c += (g * (1.15 - rough) + F * 0.16) * shiny * dull * gloss * (0.25 + 0.75 * vC) * skin * light * (0.7 + 2.0 * torch / (1.0 + torch)); }
#if !defined(CLEAR) && !defined(PERSON)
  // a polished or wet floor gives back the room (reflect.js), clearer the flatter one looks along it
  if (mirrorOn > 0.0 && mirrorP.y > 0.99 && N.y > 0.95 && held == 0.0 && shiny > 0.02 && abs(dot(vW, mirrorP.xyz) + mirrorP.w) < 0.012) { vec4 q = mirrorM * vec4(vW, 1.0); vec2 p = q.xy / q.w + (n.xz - N.xz) * 0.05; float w = rough * 0.022 / (1.0 + far * 0.15), j = seed(gl_FragCoord.xy) - 0.5; vec3 m = vec3(0.0); for (int i = 0; i < 5; i++) m += texture2D(mirrorT, p + vec2((float(i - (i / 2) * 2) - 0.5) * 0.5, float(i) - 2.0 + j) * w).rgb; c = mix(c, m * 0.2, mirrorOn * min(0.85, (0.07 + 0.93 * F * slant) * (1.15 - rough) * mix(0.8, 1.5, damp)) * dull); }
#endif
  if (held == 0.0) c = mix(c, fogC, 1.0 - exp(-max(0.0, far - fogN.x) * fogN.y));
#ifdef WATER
  { vec2 s = slope(vW.xz); vec3 w = normalize(vec3(-s.x * 0.05, 1.0, -s.y * 0.05)); float up = max(0.0, dot(w, eye)), f = 0.16 + 0.84 * pow(max(0.0, 1.0 - up), 3.2), calm = 1.0 / (1.0 + far * 0.12); vec4 q = mirrorM * vec4(vW, 1.0); vec2 p = q.xy / q.w + s * vec2(0.0075, 0.011) * calm; float here = mirrorOn * step(abs(dot(vW, mirrorP.xyz) + mirrorP.w), 0.05) * step(0.99, mirrorP.y);
    vec4 seen = texture2D(mirrorT, p); vec3 m = mix(fogC * 1.15, seen.rgb, here); f = max(f, 0.72 * here * smoothstep(3.5, 7.5, seen.a)); float film = smoothstep(0.5, 0.95, texture(skins, vec3(vW.xz * 0.11 + vec2(time * 0.002, 0.0), 0.0)).r * 0.9 + 0.32 * sin(vW.x * 0.9 + sin(vW.z * 0.7) * 1.6) * sin(vW.z * 1.1 - 0.4)) * (0.05 + age * 0.5);
    c = mix(c * (1.0 + 0.5 * (s.x + s.y) * 0.12), m * vec3(0.9, 0.98, 0.97), f * (1.0 - film * 0.6)); c = mix(c, vL * vec3(0.16, 0.17, 0.12), film * 0.7);
    if (beam.y > 0.0 && fine > 0.5) { vec3 d = vW - torchP; float r = length(d); d /= r; c += vec3(${TORCH_LOOK.tint.map((v) => v.toFixed(2)).join()}) * beam.z * smoothstep(beam.x, mix(beam.x, 1.0, 0.5), dot(d, torchD)) * max(0.0, 1.0 - r / beam.y) * glint(w, eye, -d, 0.22) * 0.4; }
    gl_FragColor = vec4(mix(c, fogC, 1.0 - exp(-max(0.0, far - fogN.x) * fogN.y)), clamp(opacity + age * 0.25 + f * 0.7 + film * 0.5, 0.0, 1.0)); }
#elif defined(CLEAR)
  gl_FragColor = vec4(c, ink.a * opacity);
#elif defined(PERSON)
  gl_FragColor = vec4(c, 1.0 + haunt * 8.0);
#else
  gl_FragColor = vec4(c, 1.0);
#endif
}`;
// 256 x 256 chance numbers, always the same ones
let gritty = null; const chance = () => { if (gritty) return gritty; const n = 256, d = new Uint16Array(n * n); let s = 4711; for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; d[i] = THREE.DataUtils.toHalfFloat((s >>> 8) / 16777216); } gritty = new THREE.DataTexture(d, n, n, THREE.RedFormat, THREE.HalfFloatType); gritty.wrapS = gritty.wrapT = THREE.RepeatWrapping; gritty.magFilter = gritty.minFilter = THREE.LinearFilter; gritty.needsUpdate = true; return gritty; };
const common = () => ({ grit: { value: chance() }, map: { value: picture() }, skins: { value: surfaces() }, relief: { value: reliefs() }, flesh: { value: 0 }, gleam: { value: highlight() }, beam, bodies, ...air, gloss: { value: GLOSS }, held: { value: 0 } });
const solid = (light, o = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, uniforms: { ...common(), ...light, ...(o.clear && { opacity: { value: o.clear } }) }, ...(o.clear && { defines: { CLEAR: '', ...(o.water && { WATER: '' }) }, transparent: true, depthWrite: false }) }); m.userData.shared = true; m.isRoom = true; return m; };
export const materialsOf = (light) => ({ solid: solid(light), water: solid(light, { clear: 0.42, water: true }), stain: solid(light, { clear: 1 }) });
export const litMaterial = (light) => solid(light);
// one for each person: u = the light of the room, cube = how much of each lamp group comes from six sides
export const personMaterial = (tex, u, { crowd = false, held = false, shine = 0.22 } = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: BODY, fragmentShader: FRAG, side: THREE.DoubleSide, defines: { PERSON: '', ...(crowd && { CROWD: '' }) }, uniforms: { ...common(), ...u, map: { value: tex }, shine: { value: shine }, haunt: { value: 0 }, ...(!crowd && { cube: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0.45, 0, 0, 0)) } }) } }); if (held) { m.uniforms.held = { value: 1 }; m.uniforms.beam = { value: V3(0, 0, 0) }; } m.userData.shared = true; return m; };
const mats = new Map(), make = (k, f) => { let m = mats.get(k); if (!m) { m = f(); m.userData.shared = true; mats.set(k, m); } return m; };
export const evenLight = roomLight(); // for what belongs to no room
export const greyMaterial = () => make('plain', () => solid(evenLight)); export const ownMaterial = () => solid(roomLight()); /* a thing with a light of its own: a lift's cabin */ export const heldMaterial = () => make('held', () => { const m = solid(roomLight()); m.uniforms.held.value = 1; m.uniforms.beam = { value: V3(0, 0, 0) }; return m; });
export const stainMaterial = () => make('stain', () => solid(evenLight, { clear: 1 })), waterMaterial = () => make('water', () => solid(evenLight, { clear: 0.42, water: true }));
// what shines by itself (screens, false windows, lamp shades), and the shine around a lamp
const GLOW = 'uniform vec4 gloom; uniform float gloomK; varying vec3 vC; varying vec2 vUv2; varying float vF; void main() { vec4 e = modelViewMatrix * vec4(position, 1.0); vF = length(e.xyz); vC = color * (1.0 - 0.94 * (gloomK > 1.0 ? gloomK - 1.0 : gloomK) * (1.0 - smoothstep(gloom.w * (gloomK > 1.0 ? 0.9 : 0.3), gloom.w, distance((modelMatrix * vec4(position, 1.0)).xyz, gloom.xyz)))); vUv2 = uv; gl_Position = projectionMatrix * e; }';
export const glowMaterial = () => make('glow', () => new THREE.ShaderMaterial({ vertexColors: true, uniforms: { map: { value: picture() }, ...air, power: { value: 1.35 } }, vertexShader: GLOW, fragmentShader: 'uniform sampler2D map; uniform vec3 fogC; uniform vec2 fogN; uniform float power; varying vec3 vC; varying vec2 vUv2; varying float vF; void main() { gl_FragColor = vec4(mix(vC * texture2D(map, vUv2).rgb * power, fogC, 1.0 - exp(-max(0.0, vF - fogN.x) * fogN.y * 0.6)), 1.0); }' }));
export const shineMaterial = () => make('shine', () => new THREE.ShaderMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { map: { value: picture() }, gloom: air.gloom, gloomK: air.gloomK }, vertexShader: GLOW, fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying vec2 vUv2; void main() { vec4 t = texture2D(map, vUv2); gl_FragColor = vec4(vC * t.rgb, t.a); }' }));
// what the flashlight's shadow map draws: how far away everything solid is. Solid things are on layer 1 as well
export const depthMaterial = () => make('depth', () => new THREE.ShaderMaterial({ uniforms: { torchP: air.torchP }, vertexShader: `${SKIN_PARS}varying vec3 vW; void main() { ${SKINNED} vec4 w = modelMatrix * vec4(transformed, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`, side: THREE.DoubleSide, fragmentShader: 'uniform vec3 torchP; varying vec3 vW; void main() { gl_FragColor = vec4(length(vW - torchP), 0.0, 0.0, 1.0); }' }));
export const cast = (m) => { m.layers.enable(1); return m; };
