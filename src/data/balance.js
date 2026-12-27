// Every balance number in the game lives here. Times are in seconds.

export const STEPS_PER_SECOND = 60;
export const sec = s => Math.round(s * STEPS_PER_SECOND);

export const COOK = {
  noodles: 3.2,          // in the basket
  bread: 2.6,            // in the oven
  pork: 3,               // each side, the chop too
  coffee: 5,             // the phin drips by itself
  ruinAfter: 3,          // from perfect to ruined
  warnBefore: 1.5,       // still good, but the warning blinks
  rawPart: 0.4,          // before this part of the time you can't take it out yet
};

export const LADLE = { from: 0.7, to: 1.1, spill: 1.7, ignoreUnder: 0.15 };
export const CANE = { from: 0.7, to: 1.1, spill: 1.7 };      // hold the press, let go in the green

// The teaching hand on day 1: always for the first dishes, later only when you stand still this long.
export const HAND = { dishes: 2, idle: 2.5 };

export const CUSTOMERS = {
  student: { patience: 28, tip: 8000 },
  office: { patience: 26, tip: 12000 },
  driver: { patience: 22, tip: 6000 },
  tourist: { patience: 34, tip: 25000 },
  mom: { patience: 30, tip: 12000, dishes: 2 },
};

// The six who come back. fav = favourite dish, the first one that's on today's menu.
export const REGULARS = {
  na: { patience: 28, tip: 8000, fav: ['nuocmia', 'trada'] },
  tuan: { patience: 25, tip: 10000, fav: ['banhmi'] },
  hoa: { patience: 28, tip: 12000, fav: ['pho'] },
  minh: { patience: 25, tip: 14000, fav: ['caphe'] },
  ben: { patience: 34, tip: 22000, fav: ['goicuon'] },
  tu: { patience: 32, tip: 12000, fav: ['comtam', 'buncha'] },
};
export const GAUGE = { max: 5, up: 80, down: 60, stories: [1, 3, 5], favTip: 2, friendTip: 1.5 };
export const BOSS = { needs: 80, tip: 100000 };      // Ông Tư as the last guest

// How long the walk to the stool takes, by person. They start this much before their time.
export const WALK = { driver: 1.4, tuan: 1.4, minh: 1.8, office: 1.9, na: 2.2, student: 2.4, hoa: 2.6, mom: 3, tourist: 3.2, ben: 3.4, tu: 4.5 };
export const LINE = 3;               // people on their way or waiting for a seat
export const NO_TWINS = 3;           // nobody looks like one of the last three who walked in

export const PRICE = {
  pho: 45000, banhmi: 30000, buncha: 50000,
  goicuon: 35000, caphe: 25000, trada: 5000,
  comtam: 55000, nuocmia: 15000,
};

export const ROUND_TO = 1000;      // nobody pays 214,728đ
export const START_MONEY = 300000;
export const COMBO_PAY = [0, 0, 5000, 10000, 20000, 35000];      // more for a good dish at x2, x3, x4, x5

// Stars come from money. three = share of what the good cook earns. one goes up from first to last until level `rampTo`,
// but never over `slow` of what the slow cook earns, and never more than a relaxed person makes in this part of all tries.
// Two stars is halfway. When one star had to come down a lot, two comes along: spread = the most the first gap may be of the second.
export const GOAL = {
  three: 0.88, first: 0.5, last: 0.7, rampTo: 45, slow: 0.95, roundTo: 5000, cosy: 0.6, moreGuests: 3, spread: 2,
  relaxed: { breather: 0.9, easy: 0.9, normal: 0.8, rush: 0.6, boss: 0.5 },
};
// The special is worked out on your own device, so only the good and the slow cook play it. relaxed = the part of the
// slow cook's money that a relaxed person makes often enough, as measured on the 36 kitchens.
export const DAILY = { gift: 100000, slowTries: 2, relaxed: { breather: 0.62, easy: 0.62, normal: 0.68, rush: 0.7 } };
export const COSY_AFTER = 2;         // lost this often in a row on one level: offer cosy
// The two test cooks. good sets the pace and three stars, slow has to get one star everywhere.
export const COOKS = { good: { tap: 0.45 }, slow: { tap: 0.75, wrongEvery: 15 } };

export const SERVICE = {
  slideIn: 0.3,
  eat: 1.5,
  moneyWaits: 4,          // then it collects itself
  leave: 0.5,
  refill: 0.25,           // patience back for one dish of two
  wrongDish: 3,           // seconds lost
  walkoutsFromDay: 3,     // days 1 and 2 are kind
  fourthSeatDay: 6,
  trashCost: 5000,
  barGreen: 0.5, barYellow: 0.25,
  mood: { happy: 0.75, wait: 0.5, worried: 0.25 },
  traySpots: 4,
  nextSeatGap: 0.6,
};

export const SCORE = {
  badTiming: 0.2, badTopping: 0.15, lowest: 0.1,
  goodDish: 0.8, comboSeconds: 5, comboMax: 5,
};

// Every dish out of 100, and what the stamp says from which score on.
export const DISH_SCORE = { toppings: 40, timing: 30, patience: 30, badTiming: 0.5 };
export const STAMPS = [[95, 'perfect'], [80, 'ngon'], [60, 'ok'], [0, 'hmm']];

export const FILLINGS = ['pate', 'mayo', 'chalua', 'dochua', 'cucumber', 'cilantro'];
export const CUSTOM = { fromDay: 10, chance: 0.45 };

// What a pace means. busy = how much of the time a good cook's hands should be busy, and the band the tests allow.
// waves = [share of the customers, gap compared to the middle]. A level can also set its waves by hand.
export const PACE = {
  breather: { busy: 0.47, band: [0.38, 0.55], two: 0.15, waves: [[0.3, 1.05], [0.4, 0.95], [0.3, 1]] },
  easy: { busy: 0.53, band: [0.45, 0.6], two: 0.25, waves: [[0.2, 1.1], [0.45, 0.95], [0.35, 1]] },
  normal: { busy: 0.67, band: [0.6, 0.75], two: 0.3, waves: [[0.2, 1.15], [0.35, 0.92], [0.15, 1.15], [0.3, 0.92]] },
  rush: { busy: 0.83, band: [0.75, 0.92], two: 0.35, waves: [[0.17, 1.2], [0.33, 0.9], [0.12, 1.35], [0.38, 0.88]] },
  boss: { busy: 0.83, band: [0.75, 0.92], two: 0.4, waves: [[0.15, 1.2], [0.3, 0.9], [0.1, 1.35], [0.45, 0.9]] },
};
// Seconds of work a dish needs from a good cook, from the first tap to the last. Sets the gaps for a new level.
export const WORK = { banhmi: 3.4, pho: 3.8, buncha: 2.7, goicuon: 3.2, caphe: 1.8, trada: 0.9, comtam: 3.2, nuocmia: 1.8, money: 0.45 };
export const CLOSING = { slack: 1.15, after: 45 };     // the door closes this long after the last customer is due

// opensOn = level number. with = opens on the level that teaches this dish, wherever it stands. shop.js fills in the number.
export const SHOP = {
  pot: { with: 'pho', price: [800000, 1600000] },
  grill: { with: 'buncha', price: [1200000, 2400000] },
  banhmi: { opensOn: 1, price: [500000, 1000000] },
  coffee: { with: 'caphe', price: [350000, 700000] },
  dochua: { opensOn: 1, price: [400000] },
  fan: { opensOn: 1, price: [600000] },
  trada: { with: 'trada', price: [750000] },
  fire: { opensOn: 6, price: [300000, 600000, 1200000, 2400000, 4800000] },
  rice: { with: 'comtam', price: [1800000] },
  cane: { with: 'nuocmia', price: [1500000] },
};
// Pretty things. Each one makes everybody wait a little longer.
export const DECOR_FROM = 3;
export const DECOR = [
  { id: 'cloth', price: 300000 }, { id: 'wood', price: 500000 }, { id: 'plants', price: 800000 }, { id: 'board', price: 1200000 },
  { id: 'bulbs', price: 1800000 }, { id: 'lanterns', price: 2500000 }, { id: 'bamboo', price: 3500000 }, { id: 'neon', price: 5000000 },
];
export const UPGRADE = {
  potFaster: 0.65, grillFaster: 0.75, ovenFaster: 0.6, coffeeFaster: 0.75,
  fanPatience: 0.2, tradaPatience: 0.25, decorPatience: 0.02,
  fireFaster: 0.04,                // each step, for everything on the heat
  caneFrom: 0.5, caneTo: 1.4,      // the green part with the motor
};

export const BOOST = {
  price: 60000, max: 3,
  chili: 8, tea: 8, cash: 10,
};

export const ENDLESS = {
  walkouts: 3, seed: 777, like: 13, ride: 15,      // the dishes and people of level 13, the street of level 15
  firstGap: 5, lastGap: 1.6, gapDrop: 0.94,
  patienceDrop: 0.982, patienceLow: 0.2, two: 0.35,
};

// Two players: one cooks, one rides. Streets in metres.
export const DUO = {
  boxes: 3, dishes: [3, 4],              // boxes on the counter at once, dishes in one
  street: [110, 130], start: 165,        // the first way to the stall is longer, so the cook has time for a first box
  loading: 0.8, close: 300,
  // One star = this share of what two good bots make. But never more than two relaxed people make in this part of
  // all rounds (by level), and never over noCombo of what they make without mistakes and without a combo.
  tip: 40000, first: 0.6, relaxed: { 1: 0.9, 2: 0.8, 3: 0.6 }, noCombo: 0.8,
  wallet: 0.25,                          // stars look at the whole pot, this part of it is yours to keep
};

// Metres and seconds. The road runs from x = -3.3 to 3.3, right-hand traffic.
export const RIDE = {
  cruise: 12, boostSpeed: 18.5, turnSpeed: 9, accel: 7, brake: 15,
  steerSpeed: 5.4, steerAccel: 26, edge: 2.9, startX: 1.2,
  hit: 0.82,                      // your half width + theirs
  lanes: [-2.6, -1.3, 0, 1.3, 2.6],
  rowGap: { 4: 27, 8: 24, 12: 22 },      // up to this level, later ones ride like 12
  crowd: { 4: 0.42, 8: 0.5, 12: 0.56 },
  turnRadius: 6.2, turnSide: 0.35, longWay: 96,
  stopBefore: 10, stopAfter: 5, stopSpeed: 2.2, handOver: 1.5,
  creepSpeed: 5, creepFrom: 45,   // stopped short of the zone: roll on slowly
  boostTime: 2.2, boostRecharge: 6.5,
  crashHeat: 8, potholeHeat: 4, crashSpeed: 0.3, potholeSpeed: 0.7, safeAfterHit: 1.1,
  coolPerSecond: 0.24,
  tip: { alley: 40000, market: 60000, river: 80000 },      // for a hot box, by place
  stars: [0.05, 0.55, 0.76],      // average heat when handed over
  endless: { cruiseUp: 0.45, coolUp: 0.13, refill: 22, rowGap: 25, rowGapDrop: 0.6, rowGapLow: 17, crowd: 0.45, crowdUp: 0.02 },
};
