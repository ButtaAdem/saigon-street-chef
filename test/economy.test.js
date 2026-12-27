// Money over the whole game: feel rich after level 1, be broke after the first buy, always want something.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, DUO } from '../src/levels/index.js';
import { GOALS } from '../src/levels/goals.js';
import { freshSave, finishDay } from '../src/logic/save.js';
import { UPGRADES, DECOR, buy, canBuy, priceOf, nextWish } from '../src/logic/shop.js';
import { career } from '../tools/career.mjs';
import { at } from './help.js';
import { playDuo } from '../src/logic/duo.js';

const EVERYTHING = [...UPGRADES, ...DECOR.map(d => d.id)];

test('a new game starts with 300,000', () => assert.equal(freshSave().money, 300000));
test('whoever wins level 1 can buy the first upgrade, and then nothing else', () => {
  assert.ok(300000 + GOALS[1][0] >= 500000, 'even with one star');
  for (const cook of ['good', 'slow']) {
    let after = null;
    career(LEVELS.slice(0, 1), { cook, buys: false, each: (l, r, save) => { after = structuredClone(save); } });
    console.log(`after level 1 the ${cook} cook has ${after.money}`);
    assert.ok(after.money >= 500000);
    assert.equal(canBuy(after, 'banhmi'), 'ok');
    assert.ok(buy(after, 'banhmi'));
    if (cook === 'good') {
      assert.ok(after.money < 400000, `${after.money} left`);
      assert.deepEqual(EVERYTHING.filter(id => canBuy(after, id) === 'ok'), [], 'nearly broke');
    }
  }
});
test('there is always a next thing to save for, never more than five levels away', () => {
  let wait = 0;
  career(LEVELS, { each: (l, r, save, bought) => {
    wait = bought.length ? 0 : wait + 1;
    if (l.n <= at(34)) {
      assert.ok(nextWish(save), `nothing to want after level ${l.n}`);
      assert.ok(wait <= 4, `level ${l.n}: ${wait} levels without a buy`);
    }
    if (l.n === at(31)) assert.ok(EVERYTHING.some(id => priceOf(save, id) !== null), 'something left after 30');
  } });
});
test('one round with two players on a new save buys the oven, but not a second upgrade', () => {
  for (const { n } of DUO) {
    const save = freshSave();
    finishDay(save, playDuo({ n }, { cook: { tap: 0.45 }, rider: {} }));
    console.log(`after two players, level ${n}: ${save.money}`);
    assert.ok(buy(save, 'banhmi'));
    assert.deepEqual(EVERYTHING.filter(id => canBuy(save, id) === 'ok'), [], `level ${n}: ${save.money} left`);
  }
});
test('the slow cook buys along too', () => {
  const save = career(LEVELS, { cook: 'slow', seed: 2 });
  assert.ok(Object.keys(save.up).length >= 7, JSON.stringify(save.up));
});
