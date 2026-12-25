// The empty room of phase 0. It is not a room of the hotel: it is a place to feel the movement and to test the engine.
// Floor and walls carry a 1 m grid, so distance and speed can be judged by eye.
import * as THREE from 'three';

export const SIZE = { x: 8, z: 6, h: 2.8 }; // half width, half depth, height

function grid(base, line) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 2; return t;
}

export function buildTestRoom(G) {
  const { x: X, z: Z, h: H } = SIZE, root = new THREE.Group();
  const plane = (w, h, tex, pos, rot) => {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); // one texture tile = one metre
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })); m.position.set(...pos); m.rotation.set(...rot); root.add(m);
  };
  const floor = grid('#8a7f72', '#5f564c'), wall = grid('#b3a78f', '#978b75'), ceil = grid('#a19a8c', '#8b8477'), Q = Math.PI / 2;
  plane(2 * X, 2 * Z, floor, [0, 0, 0], [-Q, 0, 0]);
  plane(2 * X, 2 * Z, ceil, [0, H, 0], [Q, 0, 0]);
  plane(2 * X, H, wall, [0, H / 2, -Z], [0, 0, 0]);
  plane(2 * X, H, wall, [0, H / 2, Z], [0, Math.PI, 0]);
  plane(2 * Z, H, wall, [-X, H / 2, 0], [0, Q, 0]);
  plane(2 * Z, H, wall, [X, H / 2, 0], [0, -Q, 0]);
  root.add(new THREE.HemisphereLight(0xfff1dc, 0x6a5f55, 2.2));
  const sun = new THREE.DirectionalLight(0xffe2bd, 1.1); sun.position.set(3, 5, 2); root.add(sun);

  const W = G.world, t = 0.5;
  W.floor(-X, -Z, X, Z, 0, 'concrete');
  W.box(-X - t, 0, -Z - t, X + t, H, -Z); W.box(-X - t, 0, Z, X + t, H, Z + t);
  W.box(-X - t, 0, -Z, -X, H, Z); W.box(X, 0, -Z, X + t, H, Z);
  return root;
}
