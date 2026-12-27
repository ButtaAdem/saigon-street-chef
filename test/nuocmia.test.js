import test from 'node:test';
import assert from 'node:assert/strict';
import { kitchen, guest, order, ladle } from './help.js';

const place = (options = {}) => kitchen([guest('tourist', [order('nuocmia')])], { day: 22, ...options });
const press = (hold, options) => { const k = place(options); ladle(k, hold, 'cane'); return k; };

test('let go in the green, and the glass lands on the tray', () => {
  for (const [hold, how] of [[0.4, 'short'], [0.68, 'short'], [0.7, 'good'], [0.9, 'good'], [1.1, 'good'], [1.12, 'long'], [1.5, 'long']]) {
    const k = press(hold), e = k.last('plated');
    assert.deepEqual([e.from, e.to, e.quality], ['cane', 'tray0', how], hold + ' s');
    assert.equal(k.tray[0].kind, 'nuocmia');
    assert.equal(k.tray[0].bad, how === 'good' ? 0 : 1);
  }
});
test('right is 100 at full patience, a bad hold is one bad timing', () => {
  for (const [hold, want] of [[0.9, 100], [0.4, 85], [1.4, 85]]) {
    const k = press(hold);
    k.seats[0].left = k.seats[0].total;
    k.tap('tray0');
    assert.equal(k.last('served').score, want, hold + ' s');
    assert.equal(k.last('served').base, 15000);
  }
});
test('hold it forever and it stops by itself, too long', () => {
  const k = place(); k.press('cane'); k.wait(3);
  assert.equal(k.ladle, null);
  assert.equal(k.last('plated').quality, 'long');
});
test('while you hold, the view can read where the green is', () => {
  const k = place(); k.press('cane');
  assert.deepEqual([k.ladle.at, k.ladle.from, k.ladle.to], ['cane', 42, 66]);
  assert.equal(k.last('ladle').at, 'cane');
  assert.equal(k.press('pot'), false, 'one hand');
});
test('a quick tap presses nothing, a full tray neither', () => {
  const k = press(0.1);
  assert.equal(k.tray[0], null);
  assert.equal(k.last('no').why, 'hold');
  assert.equal(k.tap('cane'), false);
  const j = kitchen([guest('tourist', [order('nuocmia')], 50)], { day: 22 });
  for (let i = 0; i < 4; i++) ladle(j, 0.9, 'cane');
  assert.equal(j.press('cane'), false);
  assert.equal(j.last('no').why, 'full');
});
test('the motor: green from 0.5 to 1.4 s', () => {
  const up = { upgrades: { cane: 1 } };
  for (const [hold, how] of [[0.48, 'short'], [0.5, 'good'], [1.4, 'good'], [1.42, 'long']]) assert.equal(press(hold, up).last('plated').quality, how, hold + ' s');
});
test('speed chili makes any hold good', () => {
  for (const hold of [0.3, 1.5]) {
    const k = place({ boosters: { chili: 1 } }); k.useBooster('chili');
    ladle(k, hold, 'cane');
    assert.equal(k.last('plated').quality, 'good', hold + ' s');
  }
});
test('a pause gives the press back', () => {
  const k = place(); k.press('cane'); k.wait(0.5); k.keepPour();
  assert.equal(k.ladle, null); assert.equal(k.tray[0], null);
  k.wait(2);
  ladle(k, 0.4, 'cane');                // 0.5 + 0.4 is in the green
  assert.equal(k.last('plated').quality, 'good');
  ladle(k, 0.9, 'cane');
  assert.equal(k.last('plated').quality, 'good', 'the next one starts at zero');
});
test('it stands where the jug is, so the level has no trà đá', () => {
  const k = place();
  assert.equal(k.corner.drink, 'nuocmia');
  assert.equal(k.tap('jug'), false);
  assert.equal(k.last('no').why, 'away');
});
