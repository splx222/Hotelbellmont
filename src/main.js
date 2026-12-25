// Entry point, for both versions: served by Vite, and the double-click one (standalone/game.js).
import { Game } from './game.js';
import { viewer } from './viewer.js';
import { FILES } from './people/files.js';
import { give } from './people/people.js';
import { ARM } from './arms/file.js';
import { giveArm } from './arms/model.js';
import { PICTURES } from './story/album/files.js';
import { giveAlbum } from './story/album.js';
import { ART } from './world/art/files.js';
import { giveArt } from './world/atlas.js';

give(FILES); giveArm(ARM); giveAlbum(PICTURES); giveArt(ART); const Q = new URLSearchParams(location.search), G = Q.has('models') ? viewer(Q) : new Game(Q); window.G = G; // ?models: all models by themselves
// leaving the page by accident (Ctrl+W, closing the window) asks first while a game is running
window.addEventListener('beforeunload', (e) => { if (G?.started && !G.allowUnload && !window.__fakeLock) { e.preventDefault(); e.returnValue = ''; } });
