// Short moments of the kitchen: the sign turns around, friends talk, a badge pops in. Methods of the kitchen view.
import { W, H, stage, pixelScale } from './stage.js';
import { spriteFit } from './sprites.js';
import { C, write, box, ease, clamp, mix, textWidth, Kept } from './draw.js';
import { STOOL } from '../data/layout.js';
import { BADGES } from '../logic/badges.js';
import { storiesOf } from '../logic/regulars.js';
import { t } from '../data/text.js';

const TALK = 5, SHORT = 1.9;       // seconds a friend talks, or just shows the stars
export const BAND = { y: 165, h: 33, size: 19, words: 880 };      // tickets end at 164, faces start at 200, also when somebody jumps
const STEP = 21;

export const Moments = {
  startMoments() {
    this.friend = { id: 0, reg: '', seat: 0, at: -99, life: 0, stars: 0, change: 0, text: '', x: 0, n: 0, w: 0, h: 0, first: 0, nameW: 0, textW: 0, head: 0, rang: false };
    this.keptFriend = new Kept(-600, -4, 1200, 42);
    this.paintFriend = g => this.friendBox(g);
    this.badge = { id: null, at: -99, wait: [] };
    this.closing = 0; this.openAt = -99; this.closedSaid = false;
    this.sayAgain();
  },
  sayAgain() { this.signText = [t('win.open'), t('win.closed')]; this.friend.n++; if (this.badge.id) this.badge.words = t('badge.' + this.badge.id); },
  // The stall opens: the sign comes down, turns to OPEN and goes back up
  begin() { this.openAt = this.now; },

  // ---- friends
  // A regular is done: the stars move by one, and sometimes there is something new to tell
  regular(e) {
    this.talk(e.id, this.k.seats[e.seat] ? this.k.seats[e.seat].id : 0, e.seat, e.stars, e.change, e.story ? t(`story.${e.id}.${e.story}`) : '', e.story || e.change ? 0.75 : 0.9);
    if (e.photo) this.fx.sparkle(722, 420, 10, 60);
    this.told = e.change > 0 ? 1 : 0;
  },
  // Cosy: friends tell one of their stories every time they sit down
  chat(e) {
    if (!this.k.cosy || !e.reg) return;
    const list = storiesOf(this.app.save, e.reg); if (!list.length) return;
    const r = this.app.save.regulars[e.reg];
    this.talk(e.reg, e.id, e.seat, r.stars, 0, t(`story.${e.reg}.${list[(r.visits || 0) % list.length]}`), 0.4);
  },
  talk(reg, id, seat, stars, change, text, wait) {
    const f = this.friend, g = this.keptFriend.canvas.getContext('2d');
    f.reg = reg; f.id = id; f.seat = seat; f.stars = stars; f.change = change; f.text = text; f.at = this.now + wait; f.life = text ? TALK : SHORT; f.n++; f.x = 0; f.rang = false;
    // Everything on one line: picture, name, stars, words. Without words just the five stars.
    f.h = BAND.h;
    if (!text) { f.w = 132; f.first = -f.w / 2 + 24; return; }
    f.nameW = Math.min(110, textWidth(g, t('reg.' + reg), 18, 800)); f.textW = Math.min(BAND.words, textWidth(g, text, BAND.size, 700));
    f.w = 52 + f.nameW + 12 + STEP * 5 + 10 + f.textW + 20; f.first = -f.w / 2 + 52 + f.nameW + 12 + STEP / 2;
  },
  drawFriend(g) {
    const f = this.friend, a = this.now - f.at;
    if (a < 0 || a > f.life) return;
    if (!f.rang) { f.rang = true; if (f.change) this.app.sound.play(f.change > 0 ? 'regular' : 'hmm'); }
    // It hangs right under the tickets and over the heads, so it never covers a face
    const p = this.crowd.find(f.id), sits = this.k.seats[f.seat] && this.k.seats[f.seat].id === f.id, head = sits ? STOOL[f.seat] + (f.seat === 3 ? -8 : 28) : p ? p.x : f.head || STOOL[f.seat];
    f.head = head;
    const half = f.w / 2, want = clamp(head, Math.max(stage.left, 0) + half + 10, Math.min(stage.right, W) - half - 10);
    f.x = f.x ? f.x + (want - f.x) * 0.14 : want;
    const s = ease.back(clamp(a / 0.22)) * ease.out(clamp((f.life - a) / 0.16));
    if (s <= 0.01) return;
    g.save(); g.translate(f.x, BAND.y + f.h / 2); g.scale(s, s); g.translate(0, -f.h / 2);
    if (sits || p) {
      const tail = clamp(head - f.x, -half + 26, half - 26);
      g.fillStyle = '#fffdf6'; g.strokeStyle = C.line; g.lineWidth = 3; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(tail - 10, f.h - 3); g.lineTo(tail, f.h + 9); g.lineTo(tail + 10, f.h - 3); g.fill(); g.stroke();
      this.keptFriend.show(g, pixelScale(), f.n, this.paintFriend);
      g.fillRect(tail - 8.4, f.h - 6, 16.8, 5);
    } else this.keptFriend.show(g, pixelScale(), f.n, this.paintFriend);
    // The star that changes
    const q = clamp((a - 0.3) / 0.35), first = f.first, y = f.h / 2;
    if (f.change > 0 && q > 0) { const z = 1 + (1 - ease.out(q)) * 1.6; spriteFit(g, 'star', first + (f.stars - 1) * STEP, y, 24 * z, 24 * z, Math.min(1, q * 3)); }
    if (f.change < 0 && q < 1) { g.save(); g.translate(first + f.stars * STEP, y + q * q * 40); g.rotate(q * 1.4); spriteFit(g, 'star', 0, 0, 24, 24, 1 - q); g.restore(); }
    g.restore();
  },
  friendBox(g) {
    const f = this.friend, w = f.w, h = f.h, y = h / 2, kept = f.change > 0 ? f.stars - 1 : f.stars;
    g.beginPath(); g.roundRect(-w / 2 + 1.5, 1.5, w - 3, h - 3, 15); g.fillStyle = '#fffdf6'; g.strokeStyle = C.line; g.lineWidth = 3; g.fill(); g.stroke();
    for (let i = 0; i < 5; i++) spriteFit(g, i < kept ? 'star' : 'star_empty', f.first + i * STEP, y, 21, 21);
    if (!f.text) return;
    spriteFit(g, 'photo_' + f.reg, -w / 2 + 25, y, 38, 38);
    write(g, t('reg.' + f.reg), -w / 2 + 52, y + 0.5, 18, C.ink, 'left', 110, 800);
    write(g, f.text, w / 2 - 20, y + 0.5, BAND.size, C.ink, 'right', BAND.words, 700);
  },

  // ---- a badge while you play
  gotBadge(id) { const b = this.badge; if (this.now - b.at < 2.6) { b.wait.push(id); return; } b.id = id; b.at = this.now; b.words = t('badge.' + id); b.pic = 'badge_' + (PIC[id] || 1); this.app.sound.play('badge'); },
  drawBadge(g) {
    const b = this.badge, a = this.now - b.at;
    if (a > 2.6) { if (b.wait.length) this.gotBadge(b.wait.shift()); return; }
    const q = a < 0.35 ? ease.back(a / 0.35) : a > 2.3 ? 1 - ease.out((a - 2.3) / 0.3) : 1, y = mix(-60, 214, q), w = 300;
    box(g, W / 2 - w / 2 + 2, y - 27, w, 62, 31, 'rgba(48,22,8,.35)', null); box(g, W / 2 - w / 2, y - 31, w, 62, 31, '#fff0c4', C.line, 3.4);
    spriteFit(g, b.pic, W / 2 - w / 2 + 34, y, 72, 72); write(g, b.words, W / 2 + 30, y, 23, C.ink, 'center', w - 96, 800);
  },

  // ---- open and closed
  // It gets darker, the sign comes down on its two ropes and turns around once
  drawSign(g) {
    const calm = this.app.calm, q = this.closing;
    if (q > 0) {
      const dark = 0.4 * ease.out(clamp(q / 0.45));
      g.fillStyle = `rgba(30,14,30,${Math.round(dark * 100) / 100})`; g.fillRect(stage.left - 4, stage.top - 4, stage.right - stage.left + 8, stage.bottom - stage.top + 8);
      if (q > 0.36 && !this.closedSaid) { this.closedSaid = true; this.app.sound.play('close'); }
      this.sign3(g, mix(-150, 318, ease.back(clamp(q / 0.32))), clamp((q - 0.36) / 0.36), calm ? 0 : Math.sin(clamp((q - 0.7) / 0.3) * Math.PI * 2) * 0.03, 0, 1);
      return;
    }
    const a = this.now - this.openAt;
    if (a < 1.25) { const y = a < 0.25 ? mix(-150, 300, ease.back(a / 0.25)) : a > 0.95 ? mix(300, -160, ease.inOut((a - 0.95) / 0.3)) : 300; this.sign3(g, y, clamp((a - 0.25) / 0.3), 0, 1, 0); }
  },
  // turn 0 to 1: from one side to the other, like a card on a rope
  sign3(g, y, turn, lean, from, to) {
    const c = Math.cos(turn * Math.PI), side = c > 0 ? from : to, sx = Math.max(0.04, Math.abs(c)), open = side === 0, w = 300, h = 104;
    g.save(); g.translate(W / 2, y - 60); g.rotate(lean); g.translate(0, 60);
    g.strokeStyle = C.line; g.lineWidth = 6; g.beginPath(); g.moveTo(-94 * sx, -h / 2); g.lineTo(-62, -H); g.moveTo(94 * sx, -h / 2); g.lineTo(62, -H); g.stroke();
    g.strokeStyle = '#c9a06a'; g.lineWidth = 2.6; g.stroke();
    g.scale(sx, 1);
    box(g, -w / 2 + 3, -h / 2 + 8, w, h, 20, 'rgba(30,12,4,.4)', null);
    box(g, -w / 2, -h / 2, w, h, 20, '#c98d48', C.line, 5); box(g, -w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 13, open ? '#4f9a45' : '#c9402e', C.line, 3);
    box(g, -w / 2 + 18, -h / 2 + 17, w - 36, 12, 6, 'rgba(255,255,255,.22)', null);
    write(g, this.signText[side], 0, 3, 46, '#fff8e6', 'center', w - 56, 800, C.line, 9);
    g.restore();
  },
};
const PIC = Object.fromEntries(BADGES.map(b => [b.id, b.pic]));
