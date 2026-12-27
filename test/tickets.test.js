import test from 'node:test';
import assert from 'node:assert/strict';
import { ticketOf, barColor, cardX, CARD, RAIL } from '../src/logic/tickets.js';
import { kitchen, guest, order } from './help.js';

test('a card says what the customer ordered', () => {
  const bread = order('banhmi', ['dochua', 'mayo', 'cilantro', 'chili']); bread.note = 'chili';
  const k = kitchen([guest('mom', [bread, order('trada')])]);
  const card = ticketOf(k.seats[0]);
  assert.equal(card.who, 'mom');
  assert.deepEqual(card.dishes.map(d => d.kind), ['banhmi', 'trada']);
  assert.deepEqual(card.dishes[0].fillings, ['dochua', 'mayo', 'cilantro']);
  assert.equal(card.dishes[0].note, 'chili');
  k.tap('jug'); k.tap('tray0');
  assert.deepEqual(ticketOf(k.seats[0]).dishes.map(d => d.served), [false, true]);
});
test('bar colors at 51, 50, 25 and 24%', () => {
  assert.deepEqual([0.51, 0.5, 0.25, 0.24].map(barColor), ['green', 'yellow', 'yellow', 'red']);
});
test('all four cards fit between 320 and 1046 and never touch', () => {
  for (const seats of [3, 4]) {
    let end = RAIL.from - 1;
    for (let i = 0; i < seats; i++) {
      const x = cardX(i, seats);
      assert.ok(x > end, `card ${i} starts after the last one`);
      end = x + CARD.w;
      assert.ok(x >= 320 && end <= 1046.001);
    }
  }
});
