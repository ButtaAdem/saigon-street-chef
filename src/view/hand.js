// The white pointing hand from the mockup. Drawn once into its own small picture.
let art = null;
const SIZE = 96, K = 3;

function make() {
  art = document.createElement('canvas');
  art.width = art.height = SIZE * K;
  const g = art.getContext('2d');
  g.scale(K, K);
  g.translate(16, 10);
  g.lineJoin = g.lineCap = 'round';
  const shape = () => {
    g.beginPath();
    g.moveTo(9, 3);                                   // fingertip
    g.quadraticCurveTo(15, 0, 18.5, 7);
    g.lineTo(27, 27);
    g.quadraticCurveTo(29, 21.5, 34, 24);
    g.quadraticCurveTo(37.5, 26, 38.5, 30);
    g.quadraticCurveTo(41, 25.5, 45.5, 28.5);
    g.quadraticCurveTo(48.5, 30.6, 49.4, 34.6);
    g.quadraticCurveTo(52, 31.5, 55.5, 34.5);
    g.quadraticCurveTo(61, 41, 61, 50);
    g.quadraticCurveTo(61.5, 60, 55, 66);
    g.lineTo(34, 72);
    g.quadraticCurveTo(24, 66, 12, 51);
    g.quadraticCurveTo(5, 43, 8.5, 39.5);
    g.quadraticCurveTo(13, 36.5, 21, 42.5);
    g.lineTo(6.5, 12);
    g.quadraticCurveTo(3.8, 5.6, 9, 3);
    g.closePath();
  };
  g.save(); g.translate(3, 5); shape(); g.fillStyle = 'rgba(60,25,8,.3)'; g.fill(); g.restore();
  shape(); g.fillStyle = '#fff'; g.fill();
  g.save(); shape(); g.clip();
  g.fillStyle = '#d9e2ee';
  g.beginPath(); g.moveTo(61, 40); g.quadraticCurveTo(52, 62, 30, 64); g.lineTo(34, 80); g.lineTo(72, 70); g.closePath(); g.fill();
  g.restore();
  shape(); g.strokeStyle = '#3c2a22'; g.lineWidth = 3.6; g.stroke();
  g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(38.5, 30); g.lineTo(41, 37); g.moveTo(49.4, 34.6); g.lineTo(51.5, 41); g.moveTo(27, 27); g.lineTo(30, 34); g.stroke();
}

// x, y = where the finger points. press 0 to 1 = how far it is down.
export function drawHand(g, x, y, s = 1, press = 0) {
  if (!art) make();
  if (press > 0) {
    g.globalAlpha = press * 0.8;
    g.strokeStyle = '#fff3b8'; g.lineWidth = 4;
    g.beginPath(); g.arc(x, y, 14 + press * 12, 0, 7); g.stroke();
    g.globalAlpha = 1;
  }
  const k = s * (1 - press * 0.1), lift = (1 - press) * 10;
  g.drawImage(art, x - 26 * k + lift * 0.5, y - 14 * k + lift, SIZE * k, SIZE * k);
}
export const warmHand = () => { if (!art) make(); };
