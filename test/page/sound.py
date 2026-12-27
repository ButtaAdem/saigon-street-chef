"""T25. Silent before the first tap, every sound and every song measured, mute is kept."""
import glob
from common import *

SRC = [os.path.relpath(f, os.path.join(ROOT, 'src')) for d in ('view', 'screens', '.') for f in sorted(glob.glob(os.path.join(ROOT, 'src', d, '*.js')))]

ok = []
with game() as (page, log):
    page.wait_for_timeout(800)
    ok.append(say(page.evaluate('__game.app.sound.ctx') is None, 'nothing before the first tap'))
    press(page, 'settings'); page.wait_for_timeout(400)
    ok.append(say(page.evaluate('__game.app.sound.ctx && __game.app.sound.ctx.state') == 'running', 'running after it'))
    page.evaluate('__game.app.close()')

    made = page.evaluate('''async () => {
      const { RECIPES, LOOPS } = await import('./src/audio/recipes.js');
      const { Music, MIXES } = await import('./src/audio/music.js'), { mixer } = await import('./src/audio/sound.js');
      const { stock, work, shelf } = await import('./src/audio/instruments.js');
      const measure = async (seconds, play) => {
        const c = new OfflineAudioContext(1, 44100 * seconds, 44100), lim = c.createDynamicsCompressor(), out = c.createGain();
        lim.threshold.value = -10; lim.knee.value = 12; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.16; out.gain.value = 0.9;
        lim.connect(out); out.connect(c.destination); play(c, lim);
        const d = (await c.startRendering()).getChannelData(0);
        let peak = 0, sum = 0; for (const x of d) { peak = Math.max(peak, Math.abs(x)); sum += x * x; }
        return { peak, rms: Math.sqrt(sum / d.length) };
      };
      const list = {};
      for (const n in RECIPES) list[n] = await measure(1.6, (c, o) => RECIPES[n](c, o, 0.02, 2));
      for (const n in LOOPS) list['loop ' + n] = await measure(2, (c, o) => LOOPS[n](c, o)(1, 0, true));
      // The songs, the way the game plays them: same mixer, same player
      const song = async (name, seconds, busy, combo, effects, only) => {
        const c = new OfflineAudioContext(2, 44100 * seconds, 44100); stock(c); while (!work(1000)) ;
        const s = { ctx: c, ready: true, ...mixer(c) }, m = new Music(s); s.room.buffer = shelf.room; m.busy = busy; m.combo = combo; m.solo = only ? [only] : null; m.play(name); m.update();
        for (let t = 0.05; t < seconds; t += 0.05) c.suspend(t).then(() => { m.update(); c.resume(); });
        if (effects) for (let t = 1; t < seconds - 1; t += 0.4) { RECIPES.served(c, s.fxBus, t, 5); RECIPES.coin(c, s.fxBus, t + 0.1, 4); RECIPES.flip(c, s.fxBus, t + 0.2); }
        const b = await c.startRendering(); let peak = 0, sum = 0, quiet = 0, run = 0;
        for (const ch of [0, 1]) for (const x of b.getChannelData(ch)) { peak = Math.max(peak, Math.abs(x)); sum += x * x; }
        const d = b.getChannelData(0); for (let i = 22050; i + 2205 < d.length; i += 2205) { let e = 0; for (let k = 0; k < 2205; k++) e = Math.max(e, Math.abs(d[i + k])); run = e < 0.003 ? run + 0.05 : 0; quiet = Math.max(quiet, run); }
        return { peak, rms: Math.sqrt(sum / b.length / 2), quiet };
      };
      list['tune, day'] = await song('day', 6, 0.8, 0); list['tune, night'] = await song('night', 6, 0.8, 0);
      for (const n in MIXES) list['song ' + n] = await song(n, 12, 0, 0);
      list['song and effects, busiest'] = await song('rush', 12, 1, 5, true);
      // What comes in when: the loudness of one layer alone, at three speeds of the kitchen and three combos
      list.layers = {};
      for (const layer of ['lead', 'bass', 'wood', 'drum', 'second', 'flute', 'full', 'bell']) list.layers[layer] = (await Promise.all([[0, 0], [0.35, 0], [0.8, 0], [0, 2], [0, 3], [0.8, 5]].map(([b, k]) => song('day', 8, b, k, false, layer)))).map(x => x.rms > 0.0002);
      list.band = { mb: shelf.bytes / 1e6, step: shelf.slowest };
      return list;
    }''')
    band = made.pop('band')
    layers, want = made.pop('layers'), {'lead': '111111', 'bass': '111111', 'wood': '011001', 'drum': '111111', 'second': '001111', 'flute': '000011', 'full': '000001', 'bell': '000001'}
    got = {k: ''.join('1' if x else '0' for x in v) for k, v in layers.items()}
    ok.append(say(got == want, f'layers at busy 0, 0.35, 0.8, then combo 2, 3, 5: {got if got != want else "each comes in when it should"}'))
    ok.append(say(band['mb'] < 30, f'all instruments together {band["mb"]:.1f} MB'))
    songs = {n: m for n, m in made.items() if n.startswith('song ')}
    ok.append(say(len(songs) == 8 and max(m['peak'] for m in songs.values()) <= 0.89 and max(m['quiet'] for m in songs.values()) < 0.3, f'{len(songs) - 1} songs: never over -1 dB (loudest {max(m["peak"] for m in songs.values()):.2f}, with all effects on top), longest hole {max(m["quiet"] for m in songs.values()):.2f} s'))
    for name, m in made.items():
        good = 0.03 < m['peak'] <= 0.99 and m['rms'] > 0.0008
        if not good or name.startswith(('loop', 'tune', 'song')):
            ok.append(say(good, f'{name}: loudest {m["peak"]:.2f}, average {m["rms"]:.4f}'))
    ok.append(say(len(made) >= 40, f'{len(made)} sounds measured, loudest {max(m["peak"] for m in made.values()):.2f}, quietest {min(m["peak"] for m in made.values()):.2f}'))
    need = ['mmm', 'step', 'stomp', 'hop', 'cat', 'uhuh', 'trombone', 'camera', 'badge', 'glint', 'press', 'stool', 'bubble', 'gift', 'stamp', 'shutter', 'fly', 'land', 'win', 'star', 'regular', 'unlock', 'open', 'close', 'loop rain', 'sizzle', 'splash', 'add', 'bell', 'coin', 'warn', 'horn', 'loop engine', 'loop market', 'loop pot', 'loop grill', 'tune, day']
    ok.append(say(all(n in made for n in need), 'all the sounds from the plan are there'))
    used = page.evaluate('''async files => { const names = new Set(); const { RECIPES } = await import('./src/audio/recipes.js');
      for (const f of files) { const s = await (await fetch('src/' + f)).text(); for (const m of s.matchAll(/play\\('(\\w+)'/g)) names.add(m[1]); }
      return [...names].filter(n => !(n in RECIPES)); }''', SRC)
    ok.append(say(not used, f'the game asks for no sound that is missing {used}'))

    # The real player in the real game: it plays, changes song without a second one under it, and steps back for big moments
    page.wait_for_function('__game.app.music.deck', timeout=30000)
    songs = page.evaluate('''async () => { const m = __game.app.music, s = __game.app.sound, wait = ms => new Promise(r => setTimeout(r, ms)), out = {}; m.log = [];
      m.play('day'); await wait(2500); m.play('easy'); await wait(2500); out.decks = m.old.length; out.names = [...new Set(m.log.map(b => b.song))]; out.first = m.log.find(b => b.song === 'easy').bar;
      const at = m.log.findIndex(b => b.song === 'easy'); out.clean = m.log.slice(at).every(b => b.song === 'easy');
      s.play('star', 0); await wait(250); out.low = s.dipper.gain.value; await wait(900); out.back = s.dipper.gain.value; m.log = null; return out; }''')
    ok.append(say(songs['names'][-2:] == ['day', 'easy'] and songs['clean'] and songs['decks'] == 0 and songs['first'] == 0, f'one song at a time, the new one starts at a bar line {songs["names"]}'))
    ok.append(say(0.44 <= songs['low'] < 0.57 and songs['back'] > 0.95, f'music dips to {songs["low"]:.2f} under a star and is back at {songs["back"]:.2f}'))

    # The warning ticks in the last 1.5 s before food burns, faster and faster, and not before
    play(page, 13)
    warn = page.evaluate('''async () => { const { COOK } = await import('./src/data/balance.js'); window.requestAnimationFrame = () => 0;
      const s = __game.app.scene, at = []; s.k.queue.length = 0; s.k.queue.push({ who: 'tourist', at: 0, orders: [{ kind: 'banhmi', want: ['pate'], note: null }] });
      const step = n => { for (let i = 0; i < n; i++) s.update(1 / 60); }; step(60); s.k.tap('oven');
      let t = 0; const play_ = __game.app.sound.play.bind(__game.app.sound); __game.app.sound.play = (n, x) => { if (n === 'warn') at.push(t); play_(n, x); };
      const burnt = COOK.bread + COOK.ruinAfter; for (; t < burnt + 1; t += 1 / 60) step(1);
      __game.app.sound.play = play_; return { at, from: burnt - COOK.warnBefore, burnt }; }''')
    a = warn['at']; gaps = [y - x for x, y in zip(a, a[1:])]
    ok.append(say(len(a) >= 6 and a[0] >= warn['from'] - 0.05 and a[0] <= warn['from'] + 0.1 and a[-1] <= warn['burnt'] + 0.05 and gaps[-1] < gaps[0], f'{len(a)} warning ticks from {a[0] if a else 0:.2f} to {a[-1] if a else 0:.2f} s, burnt at {warn["burnt"]:.2f} s'))

    page.evaluate("() => { __game.app.setSound('sound', false); __game.app.setSound('music', false); }")
    page.wait_for_timeout(300)
    ok.append(say(page.evaluate('__game.app.sound.fxBus.gain.value < 0.01 && __game.app.sound.musicBus.gain.value < 0.01'), 'mute is quiet'))
    page.reload(); page.wait_for_function('window.__game && __game.app.scene')
    ok.append(say(page.evaluate('!__game.app.save.sound && !__game.app.save.music'), 'mute stays after a reload'))
    page.mouse.click(5, 750); page.wait_for_timeout(300)
    ok.append(say(page.evaluate('__game.app.sound.fxBus.gain.value < 0.01 && __game.app.sound.musicBus.gain.value < 0.01'), 'and it is still quiet after the first tap'))
    ok.append(say(not log['errors'], f'0 errors {log["errors"][:3]}'))
finish(ok)
