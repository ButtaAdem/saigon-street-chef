// The whole kitchen as rules. No drawing, no sound, no real clock in here.
// The view (or a test, or the bot) calls press/release/tap/drop/swipe and step().
import { COOK, LADLE, CANE, CUSTOMERS, REGULARS, SERVICE, SCORE, BOOST, UPGRADE, ENDLESS, FILLINGS, WALK, LINE, NO_TWINS, GAUGE, BOSS, COMBO_PAY, PRICE, sec } from '../data/balance.js';
import { startCook, stepCook, cookState, cookQuality } from './cooking.js';
import { accuracy, dishPay, dishScore, stampOf, cosyGoals, moreGuests } from './money.js';
import { PLAIN, NOTES, endlessCustomer, missing, badToppings } from './orders.js';
import { visit } from './regulars.js';
import { kitchenTip } from './tips.js';
import { levelAt, guestList, opensOn } from '../levels/index.js';
import { favOf } from '../levels/build.js';
import { makeRng } from './rng.js';

const BOOSTS = ['chili', 'tea', 'cash'];
export { opensOn };

// Which dish a spot belongs to, so closed stations don't react.
const STATION = {
  noodles: 'pho', basket: 'pho', pot: 'pho', beef: 'pho', bowl: 'pho',
  oven: 'banhmi', pate: 'banhmi', mayo: 'banhmi', chalua: 'banhmi', dochua: 'banhmi', cucumber: 'banhmi', cilantro: 'banhmi', bread: 'banhmi',
  pork: 'buncha', grill: 'buncha', plate: 'buncha', bun: 'buncha', herbs: 'pho',
  chop: 'comtam', rice: 'comtam', egg: 'comtam',
  milk: 'caphe', phin: 'caphe', ice: 'caphe', jug: 'trada', cane: 'nuocmia',
  paper: 'goicuon', shrimp: 'goicuon', mat: 'goicuon',
  chili: 'custom', lime: 'custom',
};
// Two dishes share the grill corner and two share the drink spot. These spots are gone when the other one is on the menu.
const NOT_WITH = { comtam: ['pork', 'bun', 'paper', 'shrimp', 'mat'], buncha: ['chop', 'rice', 'egg'], nuocmia: ['jug'], trada: ['cane'] };

// The level a spot opens. 0 = always there (customers, trash).
export function targetOpensOn(target) {
  const name = target.replace(/\d+$/, '');
  return STATION[name] ? opensOn(STATION[name]) : 0;
}

// Mom and kid like the two big tables best.
const SEATS = [0, 1, 2, 3], MOM_SEATS = [0, 1, 3, 2];
// Endless is like level 13, but it has no number.
const endlessLevel = () => ({ ...levelAt(ENDLESS.like), n: 0, guestsNamed: [], goals: [0, 0, 0] });
const COUNTS = ['banhmi', 'trada', 'pho', 'caphe', 'buncha', 'goicuon', 'comtam', 'nuocmia'];

const HELPS = new Set(['start', 'plated', 'add', 'flip', 'roll', 'drip', 'ladle', 'served', 'collect', 'trash', 'boost']);

export class Kitchen {
  // level = one full level. upgrades, boosters, decor and regulars come from the save.
  // boxes: two players. The seats are takeaway boxes: they never lose patience, they wait for the rider when they are packed.
  // day: 13 is short for level: levelAt(13).
  constructor({ level = null, day = 0, upgrades = {}, boosters = {}, decor = {}, regulars = {}, cosy = false, boxes = false, endless = false, seed = ENDLESS.seed, list = null, onEvent = null } = {}) {
    const lv = name => upgrades[name] || 0;
    this.level = level = endless ? endlessLevel() : level || levelAt(day || 1);
    this.day = level.n;
    this.endless = endless;
    this.cosy = cosy = cosy && !endless;
    this.boxes = boxes;
    this.calm = cosy || boxes;   // nobody runs out of patience
    this.version = 0;            // goes up with every change, so others know when to look again
    this.useful = 0;             // when you last did something that helps
    this.emit = e => { this.version++; if (HELPS.has(e.type) && !e.self && !e.auto) this.useful = this.time; if (onEvent) onEvent(e); };
    this.kind = !endless && level.known < SERVICE.walkoutsFromDay;
    this.corner = { grill: level.menu.comtam ? 'comtam' : 'buncha', drink: level.menu.nuocmia ? 'nuocmia' : 'trada' };
    this.gone = new Set([...NOT_WITH[this.corner.grill], ...NOT_WITH[this.corner.drink]]);

    // Upgrades change times and slots here and nowhere else.
    const fire = 1 - UPGRADE.fireFaster * lv('fire');
    this.times = {
      noodles: COOK.noodles * fire * (lv('pot') >= 1 ? UPGRADE.potFaster : 1),
      bread: COOK.bread * fire * (lv('banhmi') >= 1 ? UPGRADE.ovenFaster : 1),
      pork: COOK.pork * fire * (lv('grill') >= 2 ? UPGRADE.grillFaster : 1),
      coffee: COOK.coffee * (lv('coffee') >= 2 ? UPGRADE.coffeeFaster : 1),
    };
    const pretty = Object.values(decor).filter(Boolean).length;
    this.patienceUp = 1 + (lv('fan') ? UPGRADE.fanPatience : 0) + (lv('trada') ? UPGRADE.tradaPatience : 0) + pretty * UPGRADE.decorPatience;
    this.freeTea = lv('trada') > 0;
    this.auto = { banhmi: lv('dochua') ? ['dochua'] : [], comtam: [...(lv('rice') ? ['rice'] : []), ...(lv('dochua') ? ['dochua'] : [])] };
    this.caneGreen = lv('cane') ? [sec(UPGRADE.caneFrom), sec(UPGRADE.caneTo)] : [sec(CANE.from), sec(CANE.to)];

    this.basket = null;
    this.bowls = Array(lv('pot') >= 2 ? 2 : 1).fill(null);
    this.oven = null;
    this.breads = Array(lv('banhmi') >= 2 ? 2 : 1).fill(null);
    this.grill = Array(lv('grill') >= 1 ? 4 : 2).fill(null);
    this.plates = [null];
    this.mats = [null];
    this.phins = Array(lv('coffee') >= 1 ? 3 : 1).fill(null);
    this.tray = Array(SERVICE.traySpots).fill(null);
    this.ladle = null;           // what you hold right now: the pot or the cane press
    this.pressed = 0;            // a cane glass you were pressing when the game paused
    this.selected = null;

    this.seats = Array(endless ? 4 : level.seats).fill(null);
    this.arrived = 0;
    this.queue = endless ? [] : (list || guestList(level)).map((c, i) => this.walker(c, i + 1));
    this.gauges = regulars;
    this.regularNews = [];
    this.looks = [];             // endless: who came last, so nobody looks like them
    this.line = [];              // who is on the way or waiting for a seat, next one first
    this.told = 0;               // the last one we sent `coming` for
    this.rng = makeRng(seed);
    this.lastSeated = -1e9;

    this.time = 0;
    this.closeAt = endless || this.calm ? Infinity : level.close;
    if (endless) this.queueEndless(null);
    this.fillLine();
    this.closed = false;
    this.over = false;

    this.boosters = cosy ? { chili: 0, tea: 0, cash: 0 } : { chili: 0, tea: 0, cash: 0, ...boosters };
    this.boostLeft = { chili: 0, tea: 0, cash: 0 };

    this.money = 0;
    this.spent = 0;              // for food thrown away
    this.goals = cosy ? cosyGoals(level.goals) : level.goals;
    this.stars = 0;              // goals passed so far
    this.combo = 0;
    this.comboLeft = 0;
    this.nextId = 1;
    this.stats = { dishes: 0, ordered: 0, customers: 0, walkouts: 0, perfect: 0, wrong: 0, trashed: 0, late: 0, toppings: 0, bestCombo: 0, accuracy: 0, score: 0 };
    this.stats.guests = this.queue.length;
    this.stats.ordered = this.queue.reduce((n, c) => n + c.orders.length, 0);
    this.counts = { bread: 0, trash: 0, chili: 0, best95: 0 };
    for (const d of COUNTS) this.counts[d] = 0;
  }

  isOpen(dish) { return !!this.level.knows[dish]; }
  targetOpen(target) {
    const name = target.replace(/\d+$/, '');
    if (this.gone.has(name)) return false;
    if (name === 'grill' || name === 'plate') return this.isOpen(this.corner.grill);
    return !STATION[name] || this.isOpen(STATION[name]);
  }

  // ---- time -------------------------------------------------------------

  step() {
    if (this.over) return;
    this.time++;
    const instant = this.boostLeft.chili > 0;

    if (this.basket) this.heat(this.basket, instant, 'basket');
    if (this.oven) this.heat(this.oven, instant, 'oven');
    for (let i = 0; i < this.grill.length; i++) {
      if (this.grill[i]) this.heat(this.grill[i].cook, instant, 'grill' + i);
    }
    for (let i = 0; i < this.phins.length; i++) {
      const cup = this.phins[i];
      if (cup && cup.drip >= 0 && cup.drip < cup.dripFull) {
        cup.drip = instant ? cup.dripFull : cup.drip + 1;
        if (cup.drip >= cup.dripFull) this.emit({ type: 'dripped', at: 'phin' + i });
      }
    }
    if (this.ladle && ++this.ladle.t >= sec(this.ladle.at === 'cane' ? CANE.spill : LADLE.spill)) this.letGo();

    for (let i = 0; i < this.seats.length; i++) if (this.seats[i]) this.stepCustomer(i);
    this.seatNext();
    this.fillLine();
    this.tellLine();

    if (this.comboLeft > 0 && --this.comboLeft === 0) this.endCombo('time');
    for (let i = 0; i < BOOSTS.length; i++) {
      const b = BOOSTS[i];
      if (this.boostLeft[b] > 0 && --this.boostLeft[b] === 0) this.emit({ type: 'boostEnd', name: b });
    }
    if (!this.closed && this.time >= this.closeAt) {
      this.closed = true;
      this.queue.length = 0;
      this.line.length = 0;
      this.emit({ type: 'closing' });
    }
    let empty = !this.boxes && !this.queue.length;           // with boxes, the ride decides when it's over
    for (let i = 0; empty && i < this.seats.length; i++) if (this.seats[i]) empty = false;
    if (empty) {
      this.over = true;
      this.emit({ type: 'over' });
    }
  }

  heat(cook, instant, at) {
    const before = cookState(cook);
    stepCook(cook, instant, this.cosy);
    const now = cookState(cook);
    if (now !== before) this.emit({ type: 'cook', at, state: now });
  }

  stepCustomer(i) {
    const c = this.seats[i];
    c.age++;
    if (c.state === 'waiting') {
      if (c.age > sec(SERVICE.slideIn) && this.boostLeft.tea === 0 && !this.calm && c.left > 0) {
        const mood = moodOf(c);
        c.left--;
        if (moodOf(c) !== mood) this.emit({ type: 'mood', seat: i, mood: moodOf(c) });
      }
      if (c.left <= 0 && (!this.kind || this.closed)) this.walkOut(i);
    } else if (c.state === 'eating') {
      if (--c.timer <= 0) {
        c.state = 'money';
        c.timer = sec(SERVICE.moneyWaits);
        this.emit({ type: 'moneyOut', seat: i, amount: c.earned, id: c.id, who: c.who, reg: c.reg, score: c.score });
      }
    } else if (c.state === 'money') {
      if (--c.timer <= 0) this.collect(i, true);
    } else if (c.state === 'leaving' && --c.timer <= 0) {
      this.seats[i] = null;
    }
  }

  // ---- the way in

  // A guest with their number and when they start to walk. at = when they want to sit.
  walker(c, id) {
    return { ...c, id, reg: c.reg || null, came: c.at - sec(WALK[c.reg || c.who] || 0), wish: c.at, seat: -1 };
  }

  // Up to three people walk in or stand in line. Rules only, the seat times don't depend on it.
  fillLine() {
    const { line, queue } = this;
    if (this.boxes) return;
    while (line.length < LINE && line.length < queue.length) {
      const c = queue[line.length];
      if (this.time < c.came) break;
      // The line was full at their time, so they start now.
      if (this.time - c.came > 1 && this.time > 0) { c.came = this.time; c.at = Math.max(c.wish, this.time + sec(WALK[c.reg || c.who])); }
      line.push(c);
    }
    // Which free seat each of them would get right now. One loop, no new lists.
    let kept = 0;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      c.seat = this.freeSeat(c.who, kept);
      if (c.seat >= 0) kept |= 1 << c.seat;
    }
  }

  tellLine() {
    for (let i = 0; i < this.line.length; i++) {
      const c = this.line[i];
      if (c.id <= this.told) continue;
      this.told = c.id;
      this.emit({ type: 'coming', id: c.id, who: c.who, reg: c.reg });
    }
  }

  // The first free seat, but never at the table of somebody with the same look (2 and 3 share one), and best not next to them, while there is another.
  freeSeat(who, kept = 0) {
    const order = who === 'mom' ? MOM_SEATS : SEATS;
    let best = -1, least = 9;
    for (let n = 0; n < order.length; n++) {
      const i = order[n];
      if (i >= this.seats.length || this.seats[i] || kept & (1 << i)) continue;
      const cost = this.boxes ? 0 : (this.sitsAt(i - 1, who) ? (i === 3 ? 3 : 1) : 0) + (this.sitsAt(i + 1, who) ? (i === 2 ? 3 : 1) : 0);
      if (cost < least) { best = i; least = cost; }
    }
    return best;
  }
  sitsAt(i, who) {
    const c = i >= 0 && i < this.seats.length ? this.seats[i] : null;
    return !!c && c.who === who && (c.state === 'waiting' || c.state === 'eating');
  }

  seatNext() {
    const next = this.queue[0];
    if (!next || this.time < next.wish || this.time - this.lastSeated < sec(SERVICE.nextSeatGap)) return;
    const seat = this.freeSeat(next.who);
    if (seat < 0) return;
    this.queue.shift();
    if (this.line[0] === next) this.line.shift();
    this.lastSeated = this.time;
    this.arrived++;
    const total = this.boxes ? 1 : sec((REGULARS[next.reg] || CUSTOMERS[next.who]).patience * this.patienceUp * this.level.patience * (next.patience || 1));
    const known = next.reg && this.gauges[next.reg];
    this.seats[seat] = {
      id: next.id, who: next.who, reg: next.reg, state: 'waiting', age: 0, timer: 0, total, left: total, earned: 0,
      orders: next.orders.map(o => ({ ...o, served: false, score: null })), score: null,
      stars: (known && known.stars) || 0, fav: next.reg ? favOf(next.reg, this.level.menu) : null, boss: !!next.boss,
    };
    if (next.id > this.told) { this.told = next.id; this.emit({ type: 'coming', id: next.id, who: next.who, reg: next.reg }); }
    this.emit({ type: 'arrive', seat, who: next.who, tea: this.freeTea, id: next.id, reg: next.reg });
    if (this.endless) this.queueEndless(next);
  }

  queueEndless(last) {
    if (last) { this.looks.push(last.who); if (this.looks.length > NO_TWINS) this.looks.shift(); }
    const c = endlessCustomer(this.rng, this.level, this.arrived, last, this.looks);
    const w = this.walker({ ...c, at: this.time + (last ? c.gap : sec(0.4)) }, this.arrived + 1);
    if (last) w.came = Math.max(w.came, this.time);      // nobody appears in the middle of the street
    this.queue.push(w);
    this.stats && (this.stats.ordered += c.orders.length);
  }

  walkOut(i) {
    const c = this.seats[i];
    c.state = 'leaving';
    c.timer = sec(SERVICE.leave);
    this.money += c.earned;                   // they still pay for what they ate
    this.stats.walkouts++;
    this.endCombo('walkout');
    this.emit({ type: 'walkout', seat: i, who: c.who, id: c.id, reg: c.reg });
    this.checkGoals();
    if (c.reg) this.goodbye(c, 0);
    if (this.endless && this.stats.walkouts >= ENDLESS.walkouts) {
      this.over = true;
      this.emit({ type: 'over' });
    }
  }

  // ---- hands ------------------------------------------------------------

  // Finger down on a spot. Only the pot and the cane press care how long you hold.
  press(target) {
    if (this.over) return false;
    if (target === 'pot' || target === 'basket') {
      if (!this.isOpen('pho')) return this.no(target, 'locked');
      if (target === 'basket' && this.basket) return this.takeNoodles();
      if (this.ladle) return false;
      const bowl = this.oldest(this.bowls, d => !d.parts.includes('broth'));
      if (bowl) {
        this.ladle = { t: bowl.poured || 0, at: 'pot', from: sec(LADLE.from), to: sec(LADLE.to) };
        this.emit({ type: 'ladle', at: 'pot' });
        return true;
      }
      if (this.basket) return this.takeNoodles();
      return this.no(target, 'nothing');
    }
    if (target === 'cane' && this.targetOpen('cane')) {
      if (this.ladle) return false;
      if (!this.tray.includes(null)) return this.no('cane', 'full');
      this.ladle = { t: this.pressed, at: 'cane', from: this.caneGreen[0], to: this.caneGreen[1] };
      this.pressed = 0;
      this.emit({ type: 'ladle', at: 'cane' });
      return true;
    }
    return this.tap(target);
  }

  release() { if (this.ladle) this.letGo(); }

  // Paused in the middle of a hold. The bowl or glass keeps what it has, the next hold goes on from there.
  keepPour() {
    if (!this.ladle) return;
    if (this.ladle.at === 'cane') this.pressed = this.ladle.t;
    else {
      const bowl = this.oldest(this.bowls, d => !d.parts.includes('broth'));
      if (bowl) bowl.poured = this.ladle.t;
    }
    this.ladle = null;
    this.version++;
  }

  // The end of a hold: too short, good or too long.
  letGo() {
    const { t, at, from, to } = this.ladle;
    this.ladle = null;
    if (t < sec(LADLE.ignoreUnder)) return this.no(at, 'hold');
    const how = t < from ? 'short' : t <= to ? 'good' : 'long';
    return at === 'cane' ? this.fillGlass(this.boostLeft.chili > 0 ? 'good' : how) : this.pour(how);
  }

  pour(how) {
    const bowl = this.oldest(this.bowls, d => !d.parts.includes('broth'));
    if (!bowl) return false;
    if (how !== 'good') bowl.bad++;
    bowl.parts.push('broth');
    this.emit({ type: 'add', part: 'broth', from: 'pot', to: this.slotOf(bowl), how });
    return true;
  }

  fillGlass(how) {
    const spot = this.tray.indexOf(null);
    if (spot < 0) return this.no('cane', 'full');
    this.tray[spot] = this.newDish('nuocmia', how === 'good' ? 0 : 1);
    this.emit({ type: 'plated', from: 'cane', to: 'tray' + spot, quality: how });
    return true;
  }

  tap(target) {
    if (this.over) return false;
    const m = /^([a-z]+?)(\d*)$/.exec(target);
    const name = m[1], i = +m[2] || 0;
    if (this.gone.has(name)) return this.no(target, 'away');
    if (!this.targetOpen(name)) return this.no(target, 'locked');
    switch (name) {
      case 'noodles': return this.dropNoodles();
      case 'basket': case 'pot': return this.basket ? this.takeNoodles() : this.no(target, 'nothing');
      case 'oven': return this.useOven();
      case 'pork': case 'chop': return this.dropMeat(name);
      case 'grill': return this.useGrill(i);
      case 'milk': return this.pourMilk();
      case 'phin': return this.usePhin(i);
      case 'ice': return this.addIce();
      case 'jug': return this.pourTea();
      case 'cane': return this.no('cane', 'hold');
      case 'paper': return this.wetPaper();
      case 'mat': return this.mats[i] && !this.mats[i].rolled ? this.roll(i) : this.useDish(target);
      case 'bowl': case 'bread': case 'plate': case 'tray': return this.useDish(target);
      case 'seat': return this.useSeat(i);
      case 'trash': return this.selected ? this.trash(this.selected) : this.no('trash', 'nothing');
      default: return this.addPart(name);
    }
  }

  no(target, why) { this.emit({ type: 'no', target, why }); return false; }

  newDish(kind, bad = 0) {
    return { id: this.nextId++, kind, parts: [], bad, rolled: false, swipes: 0 };
  }

  // ---- phở

  dropNoodles() {
    if (this.basket) return this.no('noodles', 'full');
    this.basket = startCook(this.times.noodles);
    this.emit({ type: 'start', from: 'noodles', to: 'basket' });
    return true;
  }

  takeNoodles() {
    if (cookState(this.basket) === 'raw') return this.no('basket', 'raw');
    const i = this.bowls.indexOf(null);
    if (i < 0) return this.no('basket', 'full');
    const q = cookQuality(this.basket);
    const dish = this.newDish('pho', q === 'good' ? 0 : 1);
    dish.soggy = q === 'burnt';
    this.basket = null;
    this.bowls[i] = dish;
    this.emit({ type: 'plated', from: 'basket', to: 'bowl' + i, quality: q === 'burnt' ? 'soggy' : q });
    return true;
  }

  // ---- bánh mì

  useOven() {
    if (!this.oven) {
      this.oven = startCook(this.times.bread);
      this.emit({ type: 'start', from: 'bread', to: 'oven' });
      return true;
    }
    const s = cookState(this.oven);
    if (s === 'raw') return this.no('oven', 'raw');
    const q = cookQuality(this.oven);
    if (q === 'burnt') { this.oven = null; this.counts.bread++; return this.pay('oven', 'bread'); }
    const i = this.breads.indexOf(null);
    if (i < 0) return this.no('oven', 'full');
    const dish = this.newDish('banhmi', q === 'good' ? 0 : 1);
    this.oven = null;
    this.breads[i] = dish;
    this.emit({ type: 'plated', from: 'oven', to: 'bread' + i, quality: q });
    this.addByItself(dish, 'bread' + i);
    return true;
  }

  // Đồ chua and rice, once you have the box and the cooker.
  addByItself(dish, slot) {
    for (const part of this.auto[dish.kind]) {
      dish.parts.push(part);
      this.emit({ type: 'add', part, from: part, to: slot, auto: true });
    }
  }

  // ---- bún chả and cơm tấm: pork or a chop, the grill works the same

  dropMeat(what) {
    const i = this.grill.indexOf(null);
    if (i < 0) return this.no(what, 'full');
    this.grill[i] = { what, side: 1, cook: startCook(this.times.pork), bad: 0 };
    this.emit({ type: 'start', from: what, to: 'grill' + i });
    return true;
  }

  useGrill(i) {
    const meat = this.grill[i];
    if (!meat) return this.no('grill' + i, 'nothing');
    const s = cookState(meat.cook);
    if (s === 'raw') return this.no('grill' + i, 'raw');
    const q = cookQuality(meat.cook);          // read it before anything is cleared
    if (q === 'burnt') { this.grill[i] = null; return this.pay('grill' + i, meat.what); }
    if (meat.side === 1) {
      if (q !== 'good') meat.bad++;
      meat.side = 2;
      meat.cook = startCook(this.times.pork);
      this.emit({ type: 'flip', at: 'grill' + i, quality: q });
      return true;
    }
    const p = this.plates.indexOf(null);
    if (p < 0) return this.no('grill' + i, 'full');
    const dish = this.newDish(meat.what === 'chop' ? 'comtam' : 'buncha', meat.bad + (q === 'good' ? 0 : 1));
    this.grill[i] = null;
    this.plates[p] = dish;
    this.emit({ type: 'plated', from: 'grill' + i, to: 'plate' + p, quality: q });
    if (dish.kind === 'comtam') this.addByItself(dish, 'plate' + p);
    return true;
  }

  // ---- gỏi cuốn

  wetPaper() {
    const i = this.mats.indexOf(null);
    if (i < 0) return this.no('paper', 'full');
    this.mats[i] = this.newDish('goicuon');
    this.emit({ type: 'start', from: 'paper', to: 'mat' + i });
    return true;
  }

  swipe(target = 'mat0') {
    const i = +target.slice(3) || 0;
    if (this.over || !this.mats[i] || this.mats[i].rolled) return false;
    return this.roll(i);
  }

  roll(i) {
    const d = this.mats[i];
    if (d.parts.length < PLAIN.goicuon.length) return this.no('mat' + i, 'notyet');
    d.swipes++;
    if (d.swipes >= 2) d.rolled = true;
    this.emit({ type: 'roll', at: 'mat' + i, done: d.rolled });
    return true;
  }

  // ---- drinks

  pourMilk() {
    const i = this.phins.indexOf(null);
    if (i < 0) return this.no('milk', 'full');
    const cup = this.newDish('caphe');
    cup.drip = -1;
    cup.dripFull = sec(this.times.coffee);
    this.phins[i] = cup;
    this.emit({ type: 'start', from: 'milk', to: 'phin' + i });
    return true;
  }

  usePhin(i) {
    // Any phin starts the oldest cup that waits.
    const at = this.oldestIndex(this.phins, c => c.drip < 0);
    if (at < 0) return this.no('phin' + i, this.phins[i] ? 'raw' : 'nothing');
    this.phins[at].drip = 0;
    this.emit({ type: 'drip', at: 'phin' + at });
    return true;
  }

  addIce() {
    const at = this.oldestIndex(this.phins, c => c.drip >= c.dripFull);
    if (at < 0) return this.no('ice', this.phins.some(c => c) ? 'raw' : 'nothing');
    const spot = this.tray.indexOf(null);
    if (spot < 0) return this.no('ice', 'full');
    const cup = this.phins[at];
    cup.parts.push('ice');
    this.phins[at] = null;
    this.tray[spot] = cup;
    this.emit({ type: 'plated', from: 'phin' + at, to: 'tray' + spot, quality: 'good', part: 'ice' });
    return true;
  }

  pourTea() {
    const spot = this.tray.indexOf(null);
    if (spot < 0) return this.no('jug', 'full');
    this.tray[spot] = this.newDish('trada');
    this.emit({ type: 'plated', from: 'jug', to: 'tray' + spot, quality: 'good' });
    return true;
  }

  // ---- toppings: the oldest open dish that needs it

  addPart(part) {
    let best = null, bestScore = 0;
    for (const d of this.openDishes()) {
      const s = this.needs(d, part);
      if (s > bestScore || (s === bestScore && s > 0 && d.id < best.id)) { best = d; bestScore = s; }
    }
    if (!best) return this.no(part, 'nothing');
    best.parts.push(part);
    this.emit({ type: 'add', part, from: part, to: this.slotOf(best) });
    return true;
  }

  openDishes() {
    return [...this.bowls, ...this.breads, ...this.plates, ...this.mats].filter(d => d && !d.rolled);
  }

  // 0 = can't take it, 1 = takes it but nobody asked, 2 = needs it
  needs(d, part) {
    if (d.parts.includes(part)) return 0;
    const extra = part === 'chili' || part === 'lime';
    if (d.kind === 'banhmi') {
      if (!FILLINGS.includes(part) && part !== 'chili') return 0;
    } else if (!PLAIN[d.kind].includes(part) && !(NOTES[d.kind] || []).includes(part)) return 0;
    if (d.kind === 'goicuon') return 2;
    const orders = this.waitingFor(d.kind);
    if (!orders.length) return extra || d.kind === 'banhmi' ? 1 : 2;
    return orders.some(o => o.order.want.includes(part)) ? 2 : 1;
  }

  waitingFor(kind) {
    const out = [];
    this.seats.forEach((c, seat) => {
      if (!c || c.state !== 'waiting') return;
      for (const order of c.orders) if (order.kind === kind && !order.served) out.push({ seat, order, left: this.calm ? c.id : c.left });     // nobody in a hurry: first come, first served
    });
    return out;
  }

  oldest(list, test) { return list[this.oldestIndex(list, test)]; }
  oldestIndex(list, test) {
    let at = -1;
    list.forEach((d, i) => { if (d && test(d) && (at < 0 || d.id < list[at].id)) at = i; });
    return at;
  }

  // ---- finished dishes

  places() { return { bowl: this.bowls, bread: this.breads, plate: this.plates, mat: this.mats, phin: this.phins, tray: this.tray }; }

  dishAt(slot) {
    const m = /^([a-z]+?)(\d+)$/.exec(slot || '');
    const list = m && this.places()[m[1]];
    return (list && list[+m[2]]) || null;
  }

  slotOf(dish) {
    const p = this.places();
    for (const name in p) { const i = p[name].indexOf(dish); if (i >= 0) return name + i; }
    return null;
  }

  clearSlot(slot) {
    const m = /^([a-z]+?)(\d+)$/.exec(slot);
    this.places()[m[1]][+m[2]] = null;
    if (this.selected === slot) this.selected = null;
  }

  // Could this go to a customer at all?
  servable(d) {
    if (d.kind === 'goicuon') return d.rolled;
    if (d.kind === 'caphe') return d.drip >= d.dripFull;
    return true;
  }

  // Finished = it has everything one waiting order asks for.
  finished(d) {
    if (!this.servable(d)) return false;
    if (d.kind === 'trada' || d.kind === 'nuocmia' || d.kind === 'goicuon') return true;
    const orders = this.waitingFor(d.kind);
    if (orders.length) return orders.some(o => missing(d, o.order).length === 0);
    return d.kind !== 'banhmi' && PLAIN[d.kind].every(p => d.parts.includes(p));
  }

  // Best fit first, then who has the least patience.
  bestSeat(d) {
    let best = null;
    for (const o of this.waitingFor(d.kind)) {
      const bad = badToppings(d, o.order);
      if (!best || bad < best.bad || (bad === best.bad && o.left < best.left)) best = { seat: o.seat, bad, left: o.left };
    }
    return best ? best.seat : -1;
  }

  useDish(slot) {
    const d = this.dishAt(slot);
    if (!d) return this.no(slot, 'nothing');
    if (this.finished(d)) {
      const seat = this.bestSeat(d);
      if (seat >= 0) return this.serve(slot, seat);
      // Nobody ordered it. It's picked up all the same, so the next tap can be the bin.
      if (this.selected !== slot) this.no(slot, 'nobody');
    }
    this.selected = this.selected === slot ? null : slot;
    this.emit({ type: 'select', slot: this.selected });
    return true;
  }

  useSeat(i) {
    const c = this.seats[i];
    if (!c) return false;
    if (c.state === 'money') return this.collect(i, false);
    if (this.selected && c.state === 'waiting') return this.serve(this.selected, i);
    return this.no('seat' + i, 'poke');
  }

  // A dish dragged onto a customer or the trash.
  drop(slot, target) {
    if (this.over || !this.dishAt(slot)) return false;
    if (target === 'trash') return this.trash(slot);
    const m = /^seat(\d)$/.exec(target || '');
    const c = m && this.seats[+m[1]];
    if (!c || c.state !== 'waiting') return false;
    return this.serve(slot, +m[1]);
  }

  serve(slot, seat) {
    const d = this.dishAt(slot), c = this.seats[seat];
    if (!this.servable(d)) return this.no(slot, 'notyet');
    let order = null, bad = 99;
    for (const o of c.orders) {
      if (o.served || o.kind !== d.kind) continue;
      const b = badToppings(d, o);
      if (b < bad) { bad = b; order = o; }
    }
    if (!order) return this.wrong(slot, seat);

    const acc = accuracy(d.bad, bad), share = this.calm ? 1 : c.left / c.total;
    const good = acc >= SCORE.goodDish - 1e-9;
    if (!this.cosy) {
      if (good) this.combo = Math.min(SCORE.comboMax, this.combo + 1);
      if (this.combo > 0) this.comboLeft = sec(SCORE.comboSeconds);
    }
    order.served = true;
    order.score = dishScore(order.want.length, bad, d.bad, share);
    let sum = 0, eaten = 0;
    for (const o of c.orders) if (o.served) { sum += o.score; eaten++; }
    c.score = Math.round(sum / eaten);
    const done = eaten === c.orders.length, fav = !!c.fav && d.kind === c.fav;

    // What they pay: the dish, a tip for how good it was, and more for a row of good ones.
    const base = PRICE[d.kind], bonus = good ? COMBO_PAY[this.combo] : 0;
    const tip = this.boxes ? 0 : c.boss ? (done && c.score >= BOSS.needs ? BOSS.tip : 0)
      : dishPay((REGULARS[c.reg] || CUSTOMERS[c.who]).tip * (fav ? GAUGE.favTip : 1) * (c.stars >= GAUGE.max ? GAUGE.friendTip : 1), order.score);
    const money = (base + tip + bonus) * (this.boostLeft.cash > 0 ? 2 : 1);
    c.earned += money;
    if (this.boxes) Object.assign(order, { bad, late: d.bad, bonus });       // the rest of the score comes at the door

    this.stats.dishes++;
    this.stats.accuracy += acc;
    this.stats.score += order.score;
    if (acc >= 1) this.stats.perfect++;
    if (d.bad) this.stats.late++;
    if (bad) this.stats.toppings++;
    this.stats.bestCombo = Math.max(this.stats.bestCombo, this.combo);
    this.counts[d.kind]++;
    if (order.score >= 95 && !this.boxes) this.counts.best95++;
    if (order.note === 'chili' && d.parts.includes('chili')) this.counts.chili++;
    this.clearSlot(slot);

    if (done) {
      c.state = this.boxes ? 'packed' : 'eating';
      c.timer = sec(SERVICE.eat);
      this.stats.customers++;
    } else {
      c.left = Math.min(c.total, c.left + Math.round(c.total * SERVICE.refill));
    }
    this.emit({ type: 'served', slot, seat, kind: d.kind, dish: d, acc, money, combo: this.combo, done, score: order.score, stamp: stampOf(order.score), base, tip, bonus, fav });
    if (done && c.reg) this.goodbye(c, c.score);
    return true;
  }

  // A regular is done, or walked out (score 0). The gauge moves by one at most.
  goodbye(c, score) {
    const before = this.gauges[c.reg] || { stars: 0, top: 0 };
    const news = { id: c.reg, ...visit(before, score) };
    this.regularNews.push(news);
    this.emit({ type: 'regular', seat: this.seats.indexOf(c), ...news });
  }

  // Passing a goal lights a star, and it stays lit.
  checkGoals() {
    if (this.endless) return;
    while (this.stars < 3 && this.money >= this.goals[this.stars]) {
      this.stars++;
      this.emit({ type: 'goal', star: this.stars, money: this.money });
    }
  }

  wrong(slot, seat) {
    const c = this.seats[seat];
    c.left = Math.max(0, c.left - sec(SERVICE.wrongDish));
    this.stats.wrong++;
    this.selected = null;
    this.endCombo('wrong');
    this.emit({ type: 'wrong', slot, seat, id: c.id, reg: c.reg });
    return false;
  }

  collect(i, self) {
    const c = this.seats[i];
    this.money += c.earned;
    this.seats[i] = null;
    this.emit({ type: 'collect', seat: i, amount: c.earned, self, id: c.id, who: c.who, reg: c.reg });
    this.checkGoals();
    return true;
  }

  trash(slot) {
    const d = this.dishAt(slot);
    if (!d) return false;
    this.clearSlot(slot);
    this.counts.trash++;
    return this.pay(slot, d.kind);
  }

  // Throwing food away costs a little, but never more than you made here: a small kid keeps the savings.
  // A star you have stays lit, so the money doesn't fall back under its goal either.
  pay(from, what) {
    const floor = this.stars ? this.goals[this.stars - 1] : 0;
    const cost = this.boxes ? SERVICE.trashCost : Math.min(SERVICE.trashCost, Math.max(0, this.money - floor));
    if (!this.boxes) this.money -= cost;          // with two players it comes out of the pot, see duo.js
    this.spent += cost;
    this.stats.trashed++;
    this.emit({ type: 'trash', from, what, cost });
    return true;
  }

  endCombo(why) {
    if (this.combo > 1) this.emit({ type: 'comboEnd', why, combo: this.combo });
    this.combo = 0;
    this.comboLeft = 0;
  }

  useBooster(name) {
    if (this.over || !(this.boosters[name] > 0) || this.boostLeft[name] > 0) return false;
    this.boosters[name]--;
    this.boostLeft[name] = sec(BOOST[name]);
    this.emit({ type: 'boost', name });
    return true;
  }

  // ---- the end

  result() {
    const s = this.stats, { level } = this;
    const { stars } = this;
    const r = {
      n: level.n, day: level.n, ride: false, endless: this.endless, cosy: this.cosy, daily: level.daily, date: level.date || null, duo: false, won: stars > 0,
      money: this.money, goals: this.goals, stars, ...s,
      accuracy: s.dishes ? s.accuracy / s.dishes : 0,
      score: s.dishes ? Math.round(s.score / s.dishes) : 0,
      seconds: Math.round(this.time / 60),
      regulars: this.regularNews, counts: { ...this.counts },
    };
    r.more = this.endless || stars ? null : moreGuests(this.goals[0] - this.money, this.money, s.customers);
    r.tip = this.endless || stars >= 3 ? null : kitchenTip(r);
    return r;
  }
}

export function moodOf(c) {
  if (c.state === 'eating') return 'eat';
  const p = c.left / c.total, m = SERVICE.mood;
  return p > m.happy ? 'happy' : p >= m.wait ? 'wait' : p >= m.worried ? 'worried' : 'angry';
}
