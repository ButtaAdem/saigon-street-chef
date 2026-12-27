// Why wasn't it one star more? For the results card: the biggest reason, as a text key.

export function kitchenTip(r) {
  const missed = r.ordered - r.dishes, many = r.dishes * 0.2;
  if (missed >= Math.max(2, r.ordered * 0.12)) return r.walkouts * 2 >= missed ? 'tip.walkouts' : 'tip.slow';
  if (r.late >= many && r.late >= r.toppings) return 'tip.late';
  if (r.toppings >= many) return 'tip.toppings';
  return r.cosy ? 'tip.toppings' : 'tip.combo';           // clean work, so only the combo is left
}

export function rideTip(r) {
  return r.longWays ? 'tip.longWay' : r.crashes + r.potholes >= 3 ? 'tip.bumps' : 'tip.boost';
}
