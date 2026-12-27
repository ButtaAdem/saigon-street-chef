// One thing on the heat: raw, cooking, perfect, burning, burnt.
import { COOK, sec } from '../data/balance.js';

export function startCook(perfectSeconds) {
  return { t: 0, perfect: sec(perfectSeconds) };
}

const RUIN = sec(COOK.ruinAfter);
const WARN = sec(COOK.ruinAfter - COOK.warnBefore);

export function cookState(item) {
  const { t, perfect } = item;
  if (t < perfect * COOK.rawPart) return 'raw';
  if (t < perfect) return 'cooking';
  if (t < perfect + WARN) return 'perfect';
  if (t < perfect + RUIN) return 'burning';
  return 'burnt';
}

// Read this before the spot is cleared.
export function cookQuality(item) {
  const s = cookState(item);
  if (s === 'perfect' || s === 'burning') return 'good';
  if (s === 'burnt') return 'burnt';
  return 'early';
}

// 0 to 1 until perfect
export const cookProgress = item => Math.min(1, item.t / item.perfect);

// 0 to 1 while the warning blinks
export function burnWarning(item) {
  const over = item.t - item.perfect - WARN;
  return over < 0 ? 0 : Math.min(1, over / (RUIN - WARN));
}

// instant = speed chili: jump to perfect and stay there. cosy = it waits for you when it's perfect.
export function stepCook(item, instant, cosy = false) {
  if (instant) { if (item.t < item.perfect) item.t = item.perfect; return; }
  if (item.t < item.perfect + (cosy ? 0 : RUIN)) item.t++;
}
