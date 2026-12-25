// Daniel as mirrors show him: the real one (src/people). He is only on the layer that reflections draw, so he never gets into his
// own sight. He walks as fast as the player, crouches with him, turns his head with the eyes, and holds the flashlight when it is on.
import { Matrix4, Sphere, Vector3 } from 'three';
import { Person } from '../people/people.js';
import { SHOWN } from './reflect.js';
import { beam } from './materials.js';
import { Soft, wrap } from '../engine/motion.js';

export class Figure {
  constructor() { this.turn = new Soft(0, 0.3); this.P = new Person('daniel', { layer: SHOWN }); this.group = this.P.group; this.P.ready.then(() => { this.lamp = this.P.hold('R', 'flashlight'); this.lamp.visible = false; this.round(); }).catch(() => {}); }
  // a ball round him, in the space of his mesh: a mirror that cannot show him does not draw him
  round() { const m = this.P.mesh, to = new Matrix4(); this.group.updateMatrixWorld(true); to.copy(m.matrixWorld).invert().multiply(this.group.matrixWorld); m.boundingSphere = new Sphere(new Vector3(0, 0.95, 0), 1.3).applyMatrix4(to); m.frustumCulled = true; }
  update(P, light, hidden, dt) {
    const g = this.group, r = this.P.rig; g.visible = !hidden; if (hidden) return; const low = P.eye < (P.eyeStand + P.eyeCrouch) / 2, on = beam.value.y > 0, pose = low ? 'crouch' : on ? 'torch' : 'stand', v = Math.hypot(P.vel.x, P.vel.z);
    if (r.poseName !== pose) r.pose(pose, 0.3); if (this.lamp) this.lamp.visible = on && !low; const to = P.yaw + Math.PI; if (Math.abs(wrap(to - this.turn.x)) > 2.6 || !(dt > 0)) this.turn.set(to); const was = this.turn.x; g.rotation.y = this.turn.turn(to, dt || 0); /* the head turns first, the shoulders and feet come after it */ g.position.set(P.pos.x, P.pos.y, P.pos.z); g.position.x -= Math.sin(g.rotation.y) * 0.08; g.position.z -= Math.cos(g.rotation.y) * 0.08; /* the eyes are in front of the neck */
    const spin = Math.abs(this.turn.x - was); if (v < 0.15 && dt > 0 && spin / dt > 0.5) r.shuffle(spin); else r.walk(v > 0.15, low ? 0.3 : Math.min(0.84, 0.26 + 0.15 * v)); if (r.ready) r.phase += r.stride_(v * dt); r.head.pitch = -P.pitch * 0.8; r.head.yaw = Math.max(-1, Math.min(1, wrap(to - this.turn.x))); this.P.update(dt, light);
  }
}
