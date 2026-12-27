// Small cards on top of something else: pause, settings, the songs, and the end of the story.
import { Panel, panel } from '../view/ui.js';
import { W } from '../view/stage.js';
import { spriteFit, has } from '../view/sprites.js';
import { C, write, writeLines, box, icon } from '../view/draw.js';
import { Fx } from '../view/fx.js';
import { rays, ribbon } from '../view/show.js';
import { LAST, PLACES } from '../levels/index.js';
import { SONGS } from '../audio/songs.js';
import { t, getLang } from '../data/text.js';

export class Pause extends Panel {
  constructor(app) {
    super(app);
    this.name = 'pause';
    const rows = [['resume', 'pause.resume', 'green', 'play', () => app.close()], ['restart', 'pause.restart', 'orange', 'again', () => app.restart()], ['book', 'book.title', 'orange', 'book', () => app.open('book')], ['settings', 'settings.title', 'orange', 'gear', () => app.open('settings')], ['quit', 'pause.quit', 'red', 'map', () => app.toMap()]];
    rows.forEach(([id, key, look, ic, go], i) => this.add(id, W / 2, 218 + i * 93, 360, 76, look, t(key), go, { icon: ic, size: 29, hit: [360, 90] }));
  }
  draw(g) { this.shade(g); panel(g, 442, 138, 460, 542, t('pause.title'), 38); this.drawButtons(g); }
}

export class Settings extends Panel {
  constructor(app) { super(app); this.name = 'settings'; this.make(); }
  make() {
    const { app } = this, { save } = app;
    this.buttons = [];
    const x = 806, y0 = 210, gap = 88, hit = [220, 88], on = v => (v ? 'green' : 'gray');
    this.rows = ['settings.lang', 'settings.music', 'settings.sound', 'settings.calm'];
    this.add('lang', x, y0, 220, 72, 'orange', t(save.lang === 'vi' ? 'lang.vi' : 'lang.en'), () => { app.setLang(save.lang === 'vi' ? 'en' : 'vi'); this.make(); }, { size: 25, hit });
    this.add('music', x, y0 + gap, 220, 72, on(save.music), t(save.music ? 'on' : 'off'), () => { app.setSound('music', !save.music); this.make(); }, { size: 27, hit });
    this.add('sound', x, y0 + gap * 2, 220, 72, on(save.sound), t(save.sound ? 'on' : 'off'), () => { app.setSound('sound', !save.sound); this.make(); }, { size: 27, hit });
    this.add('calm', x, y0 + gap * 3, 220, 72, on(app.calm), t(app.calm ? 'on' : 'off'), () => { app.setCalm(!app.calm); this.make(); }, { size: 27, hit });
    if (app.canFull()) {
      this.rows.push('settings.full');
      this.add('full', x, y0 + gap * 4, 220, 72, on(app.isFull()), t(app.isFull() ? 'on' : 'off'), () => app.full(() => this.make()), { icon: 'full', size: 27, hit });
    }
    this.add('credits', 530, y0 + gap * 5 + 8, 250, 72, 'cream', t('settings.credits'), () => app.open('credits'), { size: 25, hit: [250, 88] });
    this.add('close', x, y0 + gap * 5 + 8, 250, 72, 'orange', t('back'), () => app.close(), { icon: 'left', size: 28, hit: [250, 88] });
  }
  draw(g) {
    this.shade(g);
    panel(g, 382, 126, 580, 590, t('settings.title'), 38);
    this.rows.forEach((k, i) => write(g, t(k), 424, 210 + i * 88, 28, C.ink, 'left', 260, 800));
    this.drawButtons(g);
  }
}

// Where the music comes from
export class Credits extends Panel {
  constructor(app) { super(app); this.name = 'credits'; this.add('close', W / 2, 640, 250, 76, 'orange', t('back'), () => app.close(), { icon: 'left', size: 28, hit: [250, 90] }); }
  draw(g) {
    this.shade(g);
    panel(g, 332, 132, 680, 560, t('credits.title'), 38);
    writeLines(g, t('credits.line'), W / 2, 204, 21, C.inkSoft, 'center', 600, 1.2, 700);
    Object.values(SONGS).forEach((s, i) => {
      const y = 262 + i * 76;
      box(g, 376, y - 32, 592, 66, 14, '#ffeec2', '#e6c48a', 2);
      spriteFit(g, has('fx_note') ? 'fx_note' : 'coin', 412, y, 36, 40);
      write(g, s.name, 446, y - 9, 25, C.ink, 'left', 500, 800); write(g, s.region[getLang()], 446, y + 16, 18.5, C.inkSoft, 'left', 500, 700);
    });
    write(g, t('credits.old'), W / 2, 574, 18, C.inkSoft, 'center', 600, 700);
    this.drawButtons(g);
  }
}

export class Finale extends Panel {
  constructor(app) {
    super(app);
    this.name = 'finale';
    this.fx = new Fx(app.calm); this.next = 0;
    this.add('map', W / 2, 628, 280, 84, 'green', t('map'), () => app.toMap(), { icon: 'map', size: 30, hit: [280, 92] });
    app.sound.play('win');
  }
  update(dt) { super.update(dt); this.fx.update(dt); this.next -= dt; if (this.next <= 0) { this.next = 0.9; this.fx.confetti(300 + Math.random() * 744, 420, 22, 300, 480); this.app.sound.play('glint'); } }
  draw(g) {
    this.shade(g, 0.6);
    if (!this.app.calm) rays(g, W / 2, 330, 1050, this.now, 'rgba(255,226,140,.34)', 16);
    panel(g, 322, 150, 700, 510, null);
    ribbon(g, W / 2, 150, t('end.title'), 40, this.now / 0.35, 1.7);
    rays(g, W / 2, 318, 150, this.now); spriteFit(g, has('badge_20') ? 'badge_20' : 'trophy', W / 2, 318, 200, 210);
    writeLines(g, t('end.text', { n: LAST, p: PLACES.length }), W / 2, 484, 28, C.ink, 'center', 580, 1.25, 700);
    this.drawButtons(g);
    this.fx.drawParts(g, false);
  }
}
export { icon };
