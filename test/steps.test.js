import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { StepClock } from '../src/logic/clock.js';
import { Kitchen } from '../src/logic/kitchen.js';
import { Ride } from '../src/logic/ride.js';
import { Bot } from '../src/logic/bot.js';
import { drive } from '../src/logic/driver.js';
import { the } from './help.js';


const RATES = [30, 60, 144];

test('10 seconds is 600 steps at any picture rate', () => {
  for (const fps of RATES) {
    const clock = new StepClock();
    let steps = 0;
    for (let i = 0; i < fps * 10; i++) steps += clock.advance(1 / fps);
    assert.equal(steps, 600, fps + ' fps');
  }
});

test('the same taps end the same at 30, 60 and 144', () => {
  const ends = RATES.map(fps => {
    const k = new Kitchen({ level: the(24) }), bot = new Bot(k), clock = new StepClock();
    while (!k.over) for (let n = clock.advance(1 / fps); n > 0 && !k.over; n--) { bot.step(); k.step(); }
    return JSON.stringify(k.result());
  });
  assert.equal(ends[0], ends[1]);
  assert.equal(ends[1], ends[2]);
  const rides = RATES.map(fps => {
    const r = new Ride({ day: 8 }), clock = new StepClock();
    while (!r.over) for (let n = clock.advance(1 / fps); n > 0 && !r.over; n--) { drive(r); r.step(); }
    return JSON.stringify(r.result());
  });
  assert.equal(rides[0], rides[1]);
  assert.equal(rides[1], rides[2]);
});

test('the rules know nothing about the page, the clock or luck', () => {
  const bad = /\b(document|window|canvas|localStorage|requestAnimationFrame|setTimeout|setInterval|performance|AudioContext|navigator|fetch)\b|Math\.random|Date\.now|new Date/;
  for (const folder of ['logic', 'levels', 'data']) {
    const dir = new URL(`../src/${folder}/`, import.meta.url);
    for (const f of readdirSync(dir)) {
      const code = readFileSync(new URL(f, dir), 'utf8').replace(/\/\/.*$/gm, '');
      assert.doesNotMatch(code, bad, f);
    }
  }
});

test('the test hook only exists with ?test=1', () => {
  const src = new URL('../src/', import.meta.url);
  const files = readdirSync(src, { recursive: true }).filter(f => f.endsWith('.js'));
  const uses = files.filter(f => /__game/.test(readFileSync(new URL(f, src), 'utf8')));
  assert.deepEqual(uses, ['main.js']);
  assert.match(readFileSync(new URL('main.js', src), 'utf8'), /get\('test'\) === '1'/);
});
