// Pages of the map. Every place has as many pages as it needs, 15 levels on each, and every page gets its own road.
import { PLACES } from '../levels/index.js';
import { W } from './stage.js';

export const PER_PAGE = 15;
// One road with 15 stops: along the bottom to the right, around the bend, and back along the middle.
const SHAPE = [[196, 566], [326, 606], [462, 574], [590, 512], [736, 530], [880, 584], [1024, 556], [1132, 474], [1056, 376], [908, 360], [762, 392], [612, 356], [464, 394], [322, 362], [214, 262]];

// The road of a page: which = 0, 1, 2 ... over all pages, count = how many stops it needs.
// Turned around, upside down, and with other bends each time, so no two pages next to each other look the same.
export function roadOf(which, count) {
  const mirror = which % 3 === 1, flip = which % 3 === 2, bend = Math.floor(which / 3);
  return SHAPE.slice(0, Math.max(1, Math.min(PER_PAGE, count))).map(([x, y], i) => {
    const wave = bend ? Math.sin(i * 1.9 + bend * 2.3) * 13 : 0;
    return [mirror ? W - x : x, flip ? 852 - y + (i > 11 ? -26 : 0) + wave : y + wave];
  });
}

// All pages in the order you play them: { key, place, part, which, from, to, count, spots }
export function pagesOf(places = PLACES) {
  const list = [];
  places.forEach((place, at) => {
    const parts = Math.max(1, Math.ceil((place.to - place.from + 1) / PER_PAGE));
    for (let part = 0; part < parts; part++) {
      const from = place.from + part * PER_PAGE, to = Math.min(place.to, from + PER_PAGE - 1), which = at + part * 3;
      // The second page of a place keeps its side of the map, and gets other bends
      list.push({ key: place.id + part, place, part, which, from, to, count: to - from + 1, spots: roadOf(which, to - from + 1) });
    }
  });
  return list;
}
export const PAGES = pagesOf();
export const pageOf = n => PAGES.find(p => n >= p.from && n <= p.to) || PAGES[PAGES.length - 1];
export const pageName = (page, lang) => page.place.name[lang] + (page.part ? ' ' + (page.part + 1) : '');
