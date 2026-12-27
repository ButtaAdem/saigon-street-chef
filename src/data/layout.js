// Where everything is in the kitchen, in world units (1344 x 756), and how big each tap area is.

// Middle of each thing: items fly from and to here.
export const SPOT = {
  noodles: [70, 624], beef: [168, 637], herbs: [258, 637], basket: [262, 487], pot: [184, 492],
  bowl0: [363, 622], bowl1: [412, 522],
  pork: [495, 652], bun: [575, 652], plate0: [655, 650],
  oven: [770, 605], bread0: [884, 612],
  pate: [747, 516], mayo: [813, 516], chalua: [877, 516], dochua: [942, 512], cucumber: [965, 568], cilantro: [990, 632],
  milk: [1010, 505], ice: [1137, 485], jug: [1222, 485],
  mat0: [1080, 634], shrimp: [1166, 590], paper: [1166, 655],
  tray0: [1249, 628], tray1: [1298, 628], tray2: [1247, 667], tray3: [1301, 667],
  chili: [560, 462], lime: [640, 468], trash: [1005, 722],
  seat0: [295, 330], seat1: [625, 330], seat2: [930, 330], seat3: [1090, 330],
};
// Cơm tấm stands where pork, bún and the plate are, the cane press where the jug is. A level has one or the other.
Object.assign(SPOT, { chop: [483, 652], rice: [545, 652], egg: [607, 652], cane: [1222, 485] });
const TAM_PLATE = { ...SPOT, plate0: [672, 650] };
export const spotsFor = k => (k.corner.grill === 'comtam' ? TAM_PLATE : SPOT);
export const GRILL2 = [[534, 556], [640, 556]];
export const GRILL4 = [[512, 556], [562, 556], [612, 556], [660, 556]];
export const BREAD2 = [[884, 588], [884, 642]];
// Bottom of the glass
export const PHIN1 = [[1062, 548]];
export const PHIN3 = [[1046, 514], [1066, 538], [1088, 561]];
// Where a dish or money lies on the table of each seat.
export const TABLE = [[376, 344], [688, 344], [1000, 345], [1048, 347]];
// Stools: where each customer sits, and the kid next to mom.
export const STOOL = [281.5, 594, 916, 1092.5];
export const KID_STOOL = [459, 766, 838, 1188];

// Tap areas: x, y, width, height. They touch but never overlap.
const FIXED = {
  noodles: [8, 584, 111, 104], beef: [119, 600, 94, 88], herbs: [213, 600, 91, 88],
  pot: [104, 424, 118, 160], basket: [222, 424, 124, 160],
  bowl0: [304, 584, 136, 104],
  pork: [452, 616, 83, 88], bun: [535, 616, 80, 88], plate0: [615, 616, 92, 88],
  oven: [714, 564, 86, 124],
  pate: [714, 454, 66, 100], mayo: [780, 454, 65, 100], chalua: [845, 454, 64, 100], dochua: [909, 454, 64, 87],
  cucumber: [924, 541, 87, 59], cilantro: [944, 600, 91, 86],
  milk: [974, 440, 56, 100], ice: [1095, 424, 83, 134], jug: [1178, 424, 88, 134],
  mat0: [1035, 566, 89, 122], shrimp: [1124, 558, 88, 63], paper: [1124, 621, 88, 67],
  chili: [505, 428, 90, 70], lime: [595, 428, 90, 70],
  trash: [950, 688, 110, 66],
  seat0: [225, 192, 220, 226], seat1: [545, 192, 220, 226],
};

const TAM_CORNER = { chop: [452, 616, 62, 88], rice: [514, 616, 62, 88], egg: [576, 616, 62, 88], plate0: [638, 616, 69, 88] };

export function zonesFor(k) {
  const z = { ...FIXED };
  if (k.corner.grill === 'comtam') { delete z.pork; delete z.bun; Object.assign(z, TAM_CORNER); }
  if (k.corner.drink === 'nuocmia') { z.cane = z.jug; delete z.jug; }
  if (k.bowls.length > 1) z.bowl1 = [346, 470, 128, 102];
  const n = k.grill.length, w = 228 / n;
  for (let i = 0; i < n; i++) z['grill' + i] = [474 + i * w, 500, w, 114];
  if (k.breads.length > 1) { z.bread0 = [800, 555, 124, 60]; z.bread1 = [800, 615, 124, 73]; } else z.bread0 = [800, 555, 124, 133];
  z.phin0 = [1030, 420, 65, 144];
  z.tray0 = [1213, 558, 65, 86]; z.tray1 = [1278, 558, 66, 86]; z.tray2 = [1213, 644, 65, 86]; z.tray3 = [1278, 644, 66, 86];
  if (k.seats.length > 3) { z.seat2 = [858, 192, 146, 226]; z.seat3 = [1004, 192, 160, 226]; } else z.seat2 = [858, 192, 240, 226];
  return z;
}

// The spot under a finger. A near miss still counts, and the closest one wins.
export function hitZone(zones, x, y, slop = 26) {
  let best = null, close = slop * slop;
  for (const name in zones) {
    const [zx, zy, w, h] = zones[name];
    const dx = x < zx ? zx - x : x > zx + w ? x - zx - w : 0;
    const dy = y < zy ? zy - y : y > zy + h ? y - zy - h : 0;
    const d = dx * dx + dy * dy;
    if (d === 0) return name;
    if (d < close) { close = d; best = name; }
  }
  return best;
}
