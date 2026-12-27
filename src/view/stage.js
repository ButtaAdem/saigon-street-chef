// One canvas over the whole page. The world is 1344 x 756 and always fits, with margins if the screen is wider or taller.
export const W = 1344, H = 756;

export const stage = {
  canvas: null, g: null,
  cssW: 0, cssH: 0,          // page size in css pixels
  dpr: 1, dprCap: 2,         // drops to 1 on slow devices
  scale: 1, ox: 0, oy: 0,    // world to css pixels
  left: 0, right: W, top: 0, bottom: H,   // what you can see, in world units
  resized: 0,
  small: false,              // a phone: everything is drawn at about half size
};

export function setupStage(canvas) {
  stage.canvas = canvas;
  stage.g = canvas.getContext('2d', { alpha: false });
  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', fit);
}

export function fit() {
  const w = Math.max(200, innerWidth), h = Math.max(120, innerHeight);
  const dpr = Math.min(stage.dprCap, window.devicePixelRatio || 1);
  Object.assign(stage, { cssW: w, cssH: h, dpr, small: Math.min(w, h) < 560 });
  stage.scale = Math.min(w / W, h / H);
  stage.ox = (w - W * stage.scale) / 2;
  stage.oy = (h - H * stage.scale) / 2;
  stage.left = -stage.ox / stage.scale;
  stage.right = W + stage.ox / stage.scale;
  stage.top = -stage.oy / stage.scale;
  stage.bottom = H + stage.oy / stage.scale;
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (stage.canvas.width !== pw || stage.canvas.height !== ph) { stage.canvas.width = pw; stage.canvas.height = ph; }
  stage.resized++;
}

// Pixels per world unit in the canvas itself.
export const pixelScale = () => stage.scale * stage.dpr;

export function worldTransform(g, x = 0, y = 0, s = 1) {
  const k = stage.scale * stage.dpr;
  g.setTransform(k * s, 0, 0, k * s, (stage.ox + x * stage.scale) * stage.dpr, (stage.oy + y * stage.scale) * stage.dpr);
}

export const toWorldX = cx => (cx - stage.ox) / stage.scale;
export const toWorldY = cy => (cy - stage.oy) / stage.scale;

// 44 css pixels in world units, the smallest a button may be.
export const finger = () => 44 / stage.scale;

// Watches how long pictures take. If they stay slow, the canvas goes from 2x to 1x, once.
const slow = { bad: 0, seen: 0 };
export function watchSpeed(ms) {
  if (stage.dpr <= 1 || document.hidden || ms > 500) return;
  slow.seen++;
  if (ms > 24) slow.bad++;
  if (slow.seen < 90) return;
  if (slow.bad > 45) { stage.dprCap = 1; fit(); }
  slow.seen = 0; slow.bad = 0;
}
