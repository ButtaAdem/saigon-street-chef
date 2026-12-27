// "Turn your phone" when a phone is held upright. The game stands still behind it. You can close it and play anyway.
import { stage } from '../view/stage.js';
import { C, write, box, plate, card } from '../view/draw.js';
import { t } from '../data/text.js';

export class TurnNote {
  constructor(app) { this.app = app; this.closed = false; this.now = 0; }
  get shown() { return !this.closed && stage.cssH > stage.cssW * 1.05 && stage.cssW < 700; }
  spot() { const w = stage.cssW, h = stage.cssH; return { x: w / 2, y: h / 2 + 128, w: Math.min(230, w - 60), h: 54 }; }
  down(x, y) {
    if (!this.shown) return false;
    const b = this.spot();
    if (Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.h / 2) { this.closed = true; this.app.sound.play('tap'); }
    return true;
  }
  draw(g, dt) {
    if (!this.shown) return;
    this.now += dt;
    const w = stage.cssW, h = stage.cssH, b = this.spot();
    g.setTransform(stage.dpr, 0, 0, stage.dpr, 0, 0);
    g.fillStyle = 'rgba(52,24,10,.86)'; g.fillRect(0, 0, w, h);
    card(g, w / 2 - Math.min(170, w / 2 - 14), h / 2 - 180, Math.min(340, w - 28), 356, 24);
    const q = (this.now * 0.6) % 1, a = -Math.PI / 2 * (q < 0.5 ? Math.min(1, q * 3.2) : Math.max(0, 1 - (q - 0.7) * 4));
    g.save(); g.translate(w / 2, h / 2 - 86); g.rotate(this.app.calm ? -Math.PI / 2 : a);
    box(g, -32, -56, 64, 112, 13, '#4a2a16', C.line, 3); box(g, -26, -46, 52, 92, 6, '#f39c3a', '#fff0cf', 2); box(g, -26, 6, 52, 40, 6, '#c98d48', null);
    g.restore();
    write(g, t('note.turn'), w / 2, h / 2 + 34, 23, C.ink, 'center', Math.min(300, w - 60), 800);
    write(g, t('note.turnSub'), w / 2, h / 2 + 66, 18, C.inkSoft, 'center', Math.min(300, w - 60), 700);
    plate(g, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h - 4, 'green', 16);
    write(g, t('note.anyway'), b.x, b.y - 2, 21, '#fff', 'center', b.w - 24, 800, '#2f5d18', 4);
  }
}
