// Which pictures there are and when they are fetched. Everything a level needs is ready before it starts.
import { loadAtlas, loadPicture, images, dropPicture } from './sprites.js';

// Files that exist. A name that isn't in here is never asked for, so there are no failed requests.
export const SHEETS = ['kitchen', 'people', 'regulars', 'fx', 'gear', 'decor', 'food2', 'props'];
export const RIDE_SHEETS = ['delivery', 'riders'];
const LAYERS = new Set([
  'street-alley-day', 'street-alley-night', 'street-market-day', 'street-market-night', 'street-river-day', 'street-river-sunset', 'street-river-night',
  'stall-day', 'stall-night', 'awning-day', 'awning-night', 'furniture-day', 'furniture-night', 'furniture-bamboo-day', 'furniture-bamboo-night',
]);

const url = name => `assets/${name}`;
const sheet = name => loadAtlas(name, url(name));
const layer = name => (LAYERS.has(name) ? loadPicture(name, url(name) + '.webp') : null);

// The street behind the stall for a level. Rain uses the day street of its place until it has an own one.
export function streetName(place, sky) {
  for (const s of [sky, sky === 'night' ? 'night' : 'day', 'day']) if (LAYERS.has(`street-${place}-${s}`)) return `street-${place}-${s}`;
  return place === 'alley' ? null : streetName('alley', sky);
}
let kept = [];
// Only two streets stay in memory: the one you play and the one before.
function keep(street) { if (street && !kept.includes(street)) { kept.push(street); if (kept.length > 2) dropPicture(kept.shift()); } return street && layer(street); }
export function levelArt(place = 'alley', sky = 'day', bamboo = false) {
  const night = sky === 'night', street = streetName(place, sky), part = night ? 'night' : 'day';
  return Promise.all([
    ...SHEETS.map(sheet), keep(street), layer(`stall-${part}`), layer(`awning-${part}`), layer(bamboo ? `furniture-bamboo-${part}` : `furniture-${part}`),
  ]);
}
// A ride along the river shows the city on the other side, and that comes from the street picture
export const rideArt = (place = 'alley', night = false) => Promise.all([
  place === 'river' ? keep(`street-river-${night ? 'night' : 'day'}`) : null,
  ...RIDE_SHEETS.map(sheet), sheet('kitchen'), loadPicture('cockpit', url('cockpit.webp')),
  ...['facade-day', 'facade-night', 'sky-day', 'sky-night'].map(n => loadPicture(n, url(n) + '.webp')),
]);
// For the menus: shop back wall, map houses, dishes
export const menuArt = () => Promise.all([loadPicture('title', url('title-clean.webp')), levelArt('alley', 'day')]);
export const shopArt = () => loadPicture('shop-room', url('shop-room.webp'));
export { images };
