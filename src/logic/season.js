// What the street looks like today: December is Christmas, 15 January to the end of February is Tết.
export function season(month, day) {
  if (month === 12) return 'xmas';
  if ((month === 1 && day >= 15) || month === 2) return 'tet';
  return null;
}
