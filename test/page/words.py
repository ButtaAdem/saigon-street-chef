"""T134. Every letter is in our font, no English in Vietnamese, and no text is wider than its box."""
import re
from common import *

ok = []

# A letter our font has looks the same whatever comes after it in the font list. A missing one doesn't.
MISSING = '''(letters) => {
  const g = document.createElement('canvas').getContext('2d'); g.canvas.width = g.canvas.height = 80;
  const look = (font, c) => { g.clearRect(0, 0, 80, 80); g.font = font; g.fillText(c, 10, 60); return g.measureText(c).width + '|' + g.getImageData(0, 0, 80, 80).data.join(); };
  return letters.filter(c => look('700 48px "Baloo 2", monospace', c) !== look('700 48px "Baloo 2", serif', c));
}'''

TOUR = '''async (lang) => {
  const { app, drawn, render } = __game, seen = new Map();
  const { Bot } = await import('./src/logic/bot.js'), { LEVELS } = await import('./src/levels/index.js'), { PAGES } = await import('./src/view/road.js'), { REGULAR_IDS } = await import('./src/logic/regulars.js'), { BADGES } = await import('./src/logic/badges.js');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // This test reads words, it never looks at a picture. So nothing gets painted, and there is no warm-up before a level.
  const P = CanvasRenderingContext2D.prototype, off = ['drawImage', 'fill', 'stroke', 'fillRect', 'fillText', 'strokeText'], real = off.map(k => P[k]); off.forEach(k => { P[k] = () => {}; }); __game.PRACTICE.ms = 0;
  app.today = '2026-10-10'; app.setLang(lang); drawn.on = true;
  const note = where => { for (const d of drawn.list) { const k = d.str + '|' + d.max, was = seen.get(k); if (!was) seen.set(k, { ...d, where }); else if (d.px > was.px) was.px = d.px; } };
  // While playing, the rules run every step and every 20th picture is drawn. A line stays up much longer than that.
  const look = (n, where) => { for (let i = 0; i < n; i++) { if (n > 100 && i % 20) { app.scene.update(1 / 60); if (app.over.length) break; } else { render(1 / 60); note(where); } } };
  const go = async f => { f(); do { render(1 / 30); await wait(1); } while (app.wipe); };
  const friends = Object.fromEntries(REGULAR_IDS.map((id, i) => [id, { stars: 5 - i % 2 * 2, top: 5, visits: 7 + i }]));
  const full = { day: 46, stars: Array(45).fill(3), cosy: Array(45).fill(0), money: 12340000, up: { pot: 1, fire: 2 }, decor: { bulbs: true }, boost: { chili: 2, tea: 3, cash: 1 }, best: { kitchen: 1234000, ride: 872000 }, regulars: friends, badges: Object.fromEntries(BADGES.slice(0, 9).map(b => [b.id, '2026-10-01'])) };
  const none = { day: 1, stars: Array(45).fill(0), up: {}, decor: {}, regulars: {}, badges: {} };
  Object.assign(app.save, full, { learned: {} });
  await go(() => app.toTitle()); look(40, 'title');
  await go(() => app.toMap());
  const places = where => { for (const p of PAGES) { app.scene.page = p; app.scene.make(); look(4, 'map ' + p.key + where); } };
  places('');
  for (let n = 1; n <= LEVELS.length; n++) { app.card(n); look(3, 'card ' + n); if (n % 9 === 5) { app.over[0].cosy = true; look(2, 'card, cosy'); } app.over.length = 0; }
  app.card(0, true); look(3, 'card, daily'); app.over.length = 0;
  const pages = (n, where) => { app.open(n); look(20, n + where); for (const b of app.over[0].buttons.filter(b => /^tab/.test(b.id) || n === 'badges' && b.id !== 'close')) { b.onTap(b); look(2, n + ' ' + b.id + where); } app.over.length = 0; };
  for (const n of ['friends', 'badges', 'book', 'settings', 'credits', 'pause']) pages(n, '');
  await go(() => app.toShop()); const tabs = where => { for (const id of ['kitchen', 'decor', 'boost']) { app.scene.tab = id; app.scene.make(); look(3, 'shop ' + id + where); } }; tabs('');
  for (const w of ['shop.thanks', 'shop.poor', 'shop.look']) { app.scene.words = w; look(3, 'shop'); }
  Object.assign(app.save, { up: { pot: 2, grill: 2, banhmi: 2, coffee: 2, dochua: 1, fan: 1, trada: 1, fire: 5, rice: 1, cane: 1 }, decor: { cloth: true, wood: true, neon: true } }); tabs(', bought');
  Object.assign(app.save, none); tabs(', all closed');
  await go(() => app.toShop('banhmi', () => {})); look(5, 'shop, first time');
  await go(() => app.toMap()); places(', all closed'); app.scene.page = PAGES[0]; app.scene.make(); app.scene.said = { n: 7, at: app.scene.now }; look(4, 'map, closed level');
  for (const n of ['friends', 'badges', 'book']) pages(n, ', empty');
  Object.assign(app.save, full);
  const play = async (n, more, time, wrong) => { await go(() => app.play(n, more)); const s = app.scene; app.learned = {}; app.save.learned = {};
    s.bot = s.k ? new Bot(s.k, { wrongEvery: wrong ? 9 : 0 }) : {};
    if (s.k) { drawn.list.length = 0; s.view.build(); note('signs, level ' + n); }       // the signs are painted once, up front
    look(time, 'level ' + n); app.over.length = 0; };
  Object.assign(app.save, { up: {} });
  for (const n of [1, 2, 3, 5, 6, 7, 9, 13, 15, 16, 18, 22, 24, 29, 33, 37, 43, 45]) await play(n, {}, 1500, n % 2);
  for (const n of [4, 12, 42]) await play(n, {}, 2400);
  await play(0, { endless: 'kitchen' }, 1500, true); await play(0, { endless: 'ride' }, 1500); await play(24, { cosy: true }, 2400); await play(30, { cosy: true }, 2400);
  // Two players, all three streets
  app.open('duo'); look(5, 'two players, card'); app.over.length = 0;
  for (const n of [1, 2, 3]) { await go(() => app.playDuo(n)); const s = app.scene; app.learned = {}; s.bot = n < 3 ? { cook: new Bot(s.d.k), rider: {} } : { rider: {} }; look(2600, 'two players ' + n); app.over.length = 0; }
  Object.assign(app.save, full);
  // Every friend tells every story, and a badge pops in
  await go(() => app.play(13)); { const v = app.scene.view; for (const id of REGULAR_IDS) for (const n of [1, 3, 5]) { v.regular({ id, seat: 1, stars: n, change: 1, story: n, photo: false }); look(70, 'story'); } for (const b of BADGES) { v.badge.at = -99; v.gotBadge(b.id); look(30, 'badge pop'); } }
  // Nobody cooks: everybody gets worried and leaves
  await go(() => app.play(16)); app.scene.bot = null; look(5200, 'nobody cooks'); app.over.length = 0;
  const r = { n: 7, won: true, ride: false, endless: false, cosy: false, daily: false, duo: false, stars: 3, money: 1535887, goals: [450000, 900000, 1240000], score: 97, dishes: 13, ordered: 13, customers: 11, walkouts: 0, bestCombo: 5, best95: 8, more: null, tip: null, regulars: [{ id: 'na', change: 1, stars: 3, story: 3, photo: false }], counts: { pho: 4 }, seconds: 70 };
  const show = (x, where) => { app.finish(x); for (let i = 0; i < 90; i++) render(1 / 12), note(where); app.over.length = 0; };
  show(r, 'results'); show({ ...r, stars: 2, money: 930000 }, 'results, two stars'); show({ ...r, stars: 0, won: false, money: 20000 }, 'results, lost');
  show({ ...r, daily: true, n: 0 }, 'results, daily'); show({ ...r, duo: true, n: 1, boxes: 8, guests: 8, heat: 91, wallet: 384000 }, 'results, duo'); show({ ...r, endless: true, n: 0, stars: 0, money: 9999000 }, 'results, endless');
  Object.assign(app.save, { day: 15, stars: Array(45).fill(0).map((_, i) => i < 14 ? 3 : 0), badges: {}, regulars: {} }); show({ ...r, n: 15, regulars: [{ id: 'tuan', change: 0, stars: 5, story: null, photo: true }] }, 'results, new place'); Object.assign(app.save, full);
  const ride = { ...r, n: 8, ride: true, stops: 3, heat: 81, crashes: 1, potholes: 2, longWays: 0, seconds: 83, stars: 2, regulars: [] };
  show(ride, 'results, ride'); show({ ...ride, stars: 0, won: false, heat: 0, money: 90000 }, 'results, cold');
  for (const k of Object.keys((await import('./src/data/text.js')).TEXT.en).filter(k => k.startsWith('tip.'))) show({ ...r, stars: 0, won: false, money: 90000, tip: k }, 'results, ' + k);
  for (const m of [1, 2, 3]) show({ ...r, stars: 0, won: false, money: 390000, more: m }, 'results, close');
  show({ ...r, stars: 0, won: false, money: 90000, offerCosy: true }, 'results, cosy offer');
  app.finale(); look(30, 'finale'); app.over.length = 0;
  // Switch the language in the middle of things: nothing may stay behind in the old one
  app.setLang(lang === 'vi' ? 'en' : 'vi');
  await go(() => app.play(13)); app.scene.begin?.(); look(30, 'old language');
  app.open('pause'); app.open('settings'); look(3, 'old language');
  for (const k of [...seen.keys()]) if (seen.get(k).where === 'old language') seen.delete(k);
  app.setLang(lang); app.over[1].make(); drawn.list.length = 0; app.scene.view.build(); look(3, 'switched'); app.over.pop(); look(3, 'switched'); app.over.pop(); look(30, 'switched');
  drawn.on = false; off.forEach((k, i) => { P[k] = real[i]; });
  return [...seen.values()];
}'''

with game() as (page, log):
    texts = page.evaluate('async () => (await import("./src/data/text.js")).TEXT')
    for lang in ('en', 'vi'):
        page.set_default_timeout(400000); lines = page.evaluate(TOUR, lang)
        letters = {c for d in lines for c in d['str']}
        odd = page.evaluate(MISSING, sorted(letters - set(' \u00a0')))
        ok.append(say(len(lines) > 600 and not odd, f'{lang}: {len(lines)} lines drawn, letters missing from the font: {odd}'))
        wide = [d for d in lines if d['max'] and d['w'] > d['max'] + 0.6]
        ok.append(say(not wide, f'{lang}: 0 lines wider than their box {[(d["str"], d["where"]) for d in wide[:3]]}'))
        tiny = [d for d in lines if d['size'] < d['asked'] * 0.6]
        ok.append(say(not tiny, f'{lang}: 0 lines squeezed under 60% {[(d["str"], round(d["size"], 1), d["asked"], d["where"]) for d in tiny[:4]]}'))
        little = [d for d in lines if d['size'] < 11]
        ok.append(say(not little, f'{lang}: nothing is written smaller than 11 {[(d["str"], round(d["size"], 1), d["where"]) for d in little[:4]]}'))
        # On an 844 x 390 phone one unit is 0.516 px. Sentences must stay readable there: 18 units or more (9.3 px), short names of 4 or 5 words 16.4 (8.5 px)
        thin = [d for d in lines if len(d['str'].split()) >= 4 and d['size'] < (17.9 if len(d['str'].split()) > 5 else 16.4) and ' • ' not in d['str'] and not (re.match(r'\d+\. ', d['str']) and d['size'] >= 16.9)]      # ticket titles are shorter and bigger on a phone, see phone.py
        ok.append(say(not thin, f'{lang}: no sentence smaller than 18 units {[(d["str"][:40], round(d["size"], 1), d["where"]) for d in thin[:12]]}'))
        if lang == 'vi':
            ok.append(say(any(d['str'] == 'RÁC' for d in lines), 'vi: the bin says RÁC'))
            same = set(texts['vi'].values())
            rules = []
            for k, v in texts['en'].items():
                if v == texts['vi'][k] or v in same or k in ('game.name', 'game.sub'):
                    continue
                for part in v.split('|'):
                    rules.append((k, re.compile('^' + re.sub(r'\\\{\w+\\\}', '.+', re.escape(part)) + '$')))
            english = [(d['str'], k) for d in lines for k, r in rules if r.match(d['str']) and not re.fullmatch(r'[\W\d.x]+', d['str'])]
            english = [e for e in english if not any(re.fullmatch('^' + re.sub(r'\\\{\w+\\\}', '.+', re.escape(v)) + '$', e[0]) for v in same)]
            ok.append(say(not english, f'vi: 0 English lines {english[:5]}'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))

# The same tour on a phone, now in real pixels of the glass. What you need while you play: 10 px or more. Everything else: 8.5 px or more.
with game(844, 390, dpr=2, touch=True) as (page, log):
    page.set_default_timeout(400000)
    for lang in ('en', 'vi'):
        lines = [d for d in page.evaluate(TOUR, lang) if 'two players' not in d['where'] and 'duo' not in d['where']]      # phones are too small for two
        play_ = [d for d in lines if re.match(r'level|signs|nobody|story|badge pop', d['where'])]
        low = sorted((round(d['px'], 1), d['str'][:34], d['where']) for d in play_ if d['px'] < 9.95); tiny = sorted((round(d['px'], 1), d['str'][:34], d['where']) for d in lines if d['px'] < 8.45)
        ok.append(say(len(play_) > 150 and not low, f'{lang}, phone: {len(play_)} lines while playing, all 10 px or more {len(low)} {low[:9]}'))
        ok.append(say(len(lines) > 600 and not tiny, f'{lang}, phone: {len(lines)} lines in all, none under 8.5 px {len(tiny)} {tiny[:9]}'))
        wide = [d for d in lines if d['max'] and d['w'] > d['max'] + 0.6]; ok.append(say(not wide, f'{lang}, phone: 0 lines wider than their box {[(d["str"], d["where"]) for d in wide[:3]]}'))
    ok.append(say(not log['errors'], f'phone: 0 errors {log["errors"][:3]}'))
finish(ok)
