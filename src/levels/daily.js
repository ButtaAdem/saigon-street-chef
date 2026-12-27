// The daily special: one kitchen level made from the date. Same date and same open levels, same special.
import { fill, DISHES, DRINKS } from './build.js';
import { REGULARS } from '../data/balance.js';
import { makeRng, pick, shuffle } from '../logic/rng.js';

// The dish of the day gets most of the orders, and the name.
const TITLES = {
  banhmi: { en: 'Bánh Mì Day', vi: 'Ngày hội bánh mì' }, trada: { en: 'Trà Đá Day', vi: 'Ngày trà đá mát lạnh' },
  pho: { en: 'Phở Day', vi: 'Hôm nay ăn phở' }, caphe: { en: 'Coffee Day', vi: 'Hôm nay uống cà phê' },
  buncha: { en: 'Bún Chả Day', vi: 'Hôm nay thèm bún chả' }, goicuon: { en: 'Gỏi Cuốn Day', vi: 'Ngày cuốn mỏi tay' },
  comtam: { en: 'Cơm Tấm Day', vi: 'Hôm nay ăn cơm tấm' }, nuocmia: { en: 'Nước Mía Day', vi: 'Ngày ngọt như mía' },
};
const NEWS = [
  { en: 'Every day another dish gets its turn.', vi: 'Mỗi ngày tới phiên một món.' },
  { en: "Cô Ba's idea. She says it will be busy.", vi: 'Ý của cô Ba đó. Cô nói sẽ đông lắm.' },
  { en: 'A little something for today.', vi: 'Một chút vui cho hôm nay.' },
];
const OTHER_CORNER = { comtam: ['buncha', 'goicuon'], buncha: ['comtam'], goicuon: ['comtam'], trada: ['nuocmia'], nuocmia: ['trada'] };

// Days since long ago, without gaps between months. March comes first, so 29 February is the last day of a year.
function dayNumber(y, m, d) {
  const year = m > 2 ? y : y - 1, month = (m + 9) % 12;
  return 365 * year + Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400) + Math.floor((153 * month + 2) / 5) + d;
}

// open = the next level without a star (save.day), so you know everything before it.
// levels and places come from index.js.
export function makeDaily(date, open, { LEVELS, PLACES }) {
  const known = Math.max(1, Math.min(LEVELS.length, open - 1));
  const knows = LEVELS[known - 1].knows;
  const [y, m, d] = date.split('-').map(Number);
  const day = dayNumber(y, m, d), seed = Math.imul(day ^ (day >>> 5), 2654435761) % 999983 >>> 0;
  const rng = makeRng(seed);
  const dishes = DISHES.filter(k => knows[k]);
  // The dishes take turns, so everyone gets its day and two days in a row never feel the same. Drinks join once you know five dishes.
  const stars = dishes.filter(k => dishes.length > 4 || !DRINKS.includes(k)), star = stars[day % stars.length];
  const menu = { [star]: 4 };
  for (const k of shuffle(rng, dishes)) {
    if (menu[k] || Object.keys(menu).length >= 5) continue;
    if ((OTHER_CORNER[k] || []).some(o => menu[o])) continue;
    menu[k] = DRINKS.includes(k) ? 1 + Math.floor(rng() * 2) : 2;
  }
  if (!Object.keys(menu).some(k => !DRINKS.includes(k))) menu.banhmi = 2;
  const places = PLACES.filter(p => p.from <= known), place = pick(rng, places);
  const skies = ['day', 'day', known >= 9 ? 'night' : 'day', place.id === 'river' ? 'sunset' : 'day', place.id === 'river' && knows.rain ? 'rain' : 'night'];
  const paces = known < 6 ? ['easy'] : ['easy', 'normal', 'normal', 'rush'];
  const pace = pick(rng, paces);
  const raw = {
    n: 0, title: TITLES[star], news: pick(rng, NEWS), menu, pace, seed,
    guests: { easy: 11, normal: 15, rush: 19 }[pace], sky: known < 9 ? 'day' : pick(rng, skies), families: known >= 11 && rng() < 0.15,
  };
  const level = fill(raw, { place: place.id, i: 0, known, knows });
  level.daily = true;
  level.date = date;
  const friends = shuffle(rng, Object.keys(REGULARS).filter(id => knows['reg:' + id])).slice(0, 2);
  level.guestsNamed = friends.map((id, i) => ({ id, at: 4 + i * 4 }));
  return level;
}
