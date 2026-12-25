// Copied from The Third Voice (src/engine/input.js). Changed here: the wheel, keys are let go when the mouse lock ends, and Tab, Space and arrows work normally in the menus.
// Keyboard / mouse (pointer lock) input.
export class Input {
  constructor(canvas) {
    this.canvas = canvas; this.keys = new Set(); this.pressedSet = new Set(); this.releasedSet = new Set();
    this.dx = 0; this.dy = 0; this.locked = false; this.enabled = true; this.sens = 0.0022; this.mouseDown = new Set(); this.mousePressed = new Set();
    this.roll = 0; this.onLockChange = null; this.holdTime = {}; this.kbLocked = false;
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) { this.kbLocked = false; try { navigator.keyboard && navigator.keyboard.unlock && navigator.keyboard.unlock(); } catch (e) {} } });
    this.own = {}; // keys he has chosen himself: { what the game calls the key: what is pressed }
    const plain = (e) => this.mean(e.code);
    window.addEventListener('keydown', (e) => {
      if (this.locked && (e.code === 'Tab' || (e.code.startsWith('F') && e.code !== 'KeyF' && /^F\d+$/.test(e.code) === false))) e.preventDefault();
      if (this.locked && ['Space', 'ArrowUp', 'ArrowDown', 'ControlLeft'].includes(e.code)) e.preventDefault();
      if (e.ctrlKey && ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyT', 'KeyN', 'KeyR'].includes(e.code)) e.preventDefault(); // honoured only under Keyboard Lock
      const c = plain(e); if (!this.keys.has(c)) { this.pressedSet.add(c); this.holdTime[c] = 0; }
      this.keys.add(c);
    });
    window.addEventListener('keyup', (e) => { const c = plain(e); this.keys.delete(c); this.releasedSet.add(c); });
    window.addEventListener('blur', () => { this.keys.clear(); this.mouseDown.clear(); });
    document.addEventListener('mousemove', (e) => { if (this.locked) { this.dx += e.movementX; this.dy += e.movementY; } });
    window.addEventListener('mousedown', (e) => { this.mouseDown.add(e.button); this.mousePressed.add(e.button); });
    window.addEventListener('mouseup', (e) => { this.mouseDown.delete(e.button); });
    window.addEventListener('wheel', (e) => { if (this.locked) this.roll += e.deltaY; }, { passive: true });
    window.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; if (!this.locked) { this.keys.clear(); this.mouseDown.clear(); } this.onLockChange && this.onLockChange(this.locked); });
  }
  // Fullscreen + Keyboard Lock: the only way a page may receive Ctrl+W / Ctrl+T / Ctrl+N instead of the browser acting on them.
  async enterFullscreen() {
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { return false; }
    try { if (navigator.keyboard && navigator.keyboard.lock) { await navigator.keyboard.lock(); this.kbLocked = true; } } catch (e) { this.kbLocked = false; }
    return true;
  }
  lock() { const p = this.canvas.requestPointerLock && this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); }
  unlock() { if (document.exitPointerLock) document.exitPointerLock(); }
  // a pressed key by the name the game knows it by; one that was given up means nothing
  mean(code) { for (const k in this.own) if (this.own[k] === code) return k; return code in this.own ? 'own:' + code : code; }
  down(code) { return this.keys.has(code); }
  pressed(code) { return this.pressedSet.has(code); }
  released(code) { return this.releasedSet.has(code); }
  mouse(btn) { return this.mouseDown.has(btn); }
  mouseP(btn) { return this.mousePressed.has(btn); }
  take() { const r = [this.dx, this.dy]; this.dx = 0; this.dy = 0; return r; }
  wheel() { return this.roll; }
  endFrame(dt) { this.roll = 0; for (const k of this.keys) this.holdTime[k] = (this.holdTime[k] || 0) + dt; this.pressedSet.clear(); this.releasedSet.clear(); this.mousePressed.clear(); }
  held(code) { return this.keys.has(code) ? this.holdTime[code] || 0 : 0; }
}
