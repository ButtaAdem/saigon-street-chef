import { SCORE, ROUND_TO, DISH_SCORE, STAMPS, GOAL } from '../data/balance.js';

export function accuracy(badTimings, badToppings) {
  const a = 1 - SCORE.badTiming * badTimings - SCORE.badTopping * badToppings;
  return Math.max(SCORE.lowest, Math.round(a * 100) / 100);
}

// 0 to 100: the right toppings, the timing, and how much patience was left (0 to 1).
export function dishScore(asked, badToppings, badTimings, patienceLeft) {
  const right = asked ? Math.max(0, asked - badToppings) / asked : 1;
  const time = Math.max(0, 1 - DISH_SCORE.badTiming * badTimings);
  return Math.round(DISH_SCORE.toppings * right + DISH_SCORE.timing * time + DISH_SCORE.patience * patienceLeft);
}
export const stampOf = score => STAMPS.find(([from]) => score >= from)[1];

// Payments come in whole thousands.
export const pay = amount => Math.round(amount / ROUND_TO) * ROUND_TO;

// The tip for one dish: all of it for a score of 100, half for 50.
export const dishPay = (tip, score) => pay(tip * score / 100);

// ---- goals

export const roundDown = n => Math.floor(n / GOAL.roundTo) * GOAL.roundTo;
export const roundNear = n => Math.round(n / GOAL.roundTo) * GOAL.roundTo;

// The share of the good cook's money that one star needs: 50% on level 1, up in a straight line to 70%.
export const firstShare = n => GOAL.first + (GOAL.last - GOAL.first) * Math.min(1, (n - 1) / (GOAL.rampTo - 1));

// good = what the good cook earns, slow = the least a slow cook earns, relaxed = what a relaxed person makes often enough.
export function goalsFrom(good, slow, n, relaxed = Infinity) {
  const one = Math.min(roundNear(good * firstShare(n)), roundDown(slow * GOAL.slow));
  return spread(one, roundNear(good * GOAL.three), relaxed);
}
// One star comes down to what a relaxed person makes. Two and three stay, unless the first gap gets silly.
export function spread(one, three, relaxed = Infinity) {
  const two = roundNear((one + three) / 2), first = Math.min(one, roundDown(relaxed));
  return [first, two - first > GOAL.spread * (three - two) ? roundNear((first + three) / 2) : two, three];
}
// What somebody makes in this part of all tries: 0.9 = nine of ten make at least this much.
export function often(tries, part) {
  const list = tries.slice().sort((a, b) => a - b);
  return list[Math.min(list.length - 1, Math.floor((1 - part) * list.length + 1e-9))];
}

export const cosyGoals = goals => goals.map(g => roundNear(g * GOAL.cosy));

// "One more customer would do it": how many, or null when it's more than three.
export function moreGuests(missing, money, customers) {
  if (missing <= 0 || customers < 1 || money <= 0) return null;
  const n = Math.ceil(missing / (money / customers));
  return n <= GOAL.moreGuests ? n : null;
}
