// Phones from before 2022 can't draw round corners by themselves. This teaches them. Newer ones never use it.
function roundRect(x, y, w, h, r = 0) {
  const c = Math.max(0, Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2));
  this.moveTo(x + c, y);
  this.arcTo(x + w, y, x + w, y + h, c); this.arcTo(x + w, y + h, x, y + h, c);
  this.arcTo(x, y + h, x, y, c); this.arcTo(x, y, x + w, y, c);
  this.closePath();
}
for (const kind of [CanvasRenderingContext2D, Path2D]) if (!kind.prototype.roundRect) kind.prototype.roundRect = roundRect;
