// The shopfront walls of the ride, drawn by the graphics card. Each wall is one flat picture in true perspective,
// so roofs, awnings and signs run in clean lines and far shops stay calm.
// No WebGL 2 on this device, or the card gives up: drawWalls() in street.js cuts slices like before.
let gl = null, canvas = null, off = false, at = null, buffer = null, lost = false, slow = null;
const textures = new Map(), MOST = 90, SIZE = 8;
const data = new Float32Array(MOST * 6 * SIZE);

const VERT = `#version 300 es
in vec4 pos; in vec4 more; out vec4 m; void main() { m = more; gl_Position = pos; }`;
const FRAG = `#version 300 es
precision mediump float;
in vec4 m; uniform sampler2D pic; uniform vec4 fog; out vec4 color;
void main() {
  vec4 p = texture(pic, m.xy, -0.6);
  if (p.a < 0.04) discard;
  float far = clamp((m.w - 16.0) / 120.0, 0.0, 1.0);
  vec3 c = p.rgb * m.z * mix(0.8, 1.0, smoothstep(1.0, 0.95, m.y));
  color = vec4(mix(c, fog.rgb * p.a, sqrt(far) * fog.a), p.a);
}`;

function start() {
  if (gl || off) return !off;
  try {
    canvas = document.createElement('canvas');
    // A computer that would only play graphics card in software is faster with the slices
    gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, failIfMajorPerformanceCaveat: true });
    if (!gl) throw 0;
    canvas.addEventListener('webglcontextlost', () => { off = lost = true; gl = null; textures.clear(); });
    const prog = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw 0;
    gl.useProgram(prog);
    at = { fog: gl.getUniformLocation(prog, 'fog') };
    buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    const pos = gl.getAttribLocation(prog, 'pos'), more = gl.getAttribLocation(prog, 'more');
    gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 4, gl.FLOAT, false, SIZE * 4, 0);
    gl.enableVertexAttribArray(more); gl.vertexAttribPointer(more, 4, gl.FLOAT, false, SIZE * 4, 16);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  } catch { off = true; gl = null; }
  return !off;
}

// Puts a picture on the card, once. Only day or night stays there.
export function loadWall(name, img) {
  if (!img || !start()) return false;
  if (textures.has(name)) return true;
  if (Math.max(img.width, img.height) > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return false;
  for (const [k, old] of textures) { gl.deleteTexture(old); textures.delete(k); }
  // Over a canvas, so see-through edges come out the same in every browser
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
  const tex = gl.createTexture(), more = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); c.width = 0;
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(more.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  textures.set(name, tex);
  return true;
}
export const wallReady = name => !off && !slow && textures.has(name) && !gl.isContextLost();
// Some computers play graphics card in software and don't say so. So we time it, behind the closed wipe, at the size of the real screen:
// a real card hands the picture over in no time, a pretended one takes 20 ms and more. Then the slices are faster.
const TOO_SLOW = 7;
let timedAt = '';
export function timeWalls(name, w, h) {
  const key = w + 'x' + h; if (off || !textures.has(name) || timedAt === key) return; timedAt = key;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { alpha: false }), T = [1, 0, 0, 1, 0, 0], cam = { cx: w / 2, cy: h / 2, hy: h / 2, f: w / 2 }, times = [];
  const wall = { xa: -6, xb: 0, za: 0, zb: 1, p0: 1, p1: 90, u0: 0, u1: 2, shade: 1 }, other = { ...wall, xa: 6 };
  for (let i = 0; i < 5; i++) { const t = performance.now(); drawWallsGl(g, name, [wall, other], 2, cam, 8, -1.6, T, [1, 1, 1, 0]); times.push(performance.now() - t); if (i === 1 && Math.min(...times) > 20) break; }
  times.sort((a, b) => a - b); slow = times[times.length >> 1] > TOO_SLOW; c.width = 0;
}
// For the page tests: 'gl' = the card, whatever it costs, 'slices' = never the card
export function forceWalls(way) { slow = way === 'slices'; timedAt = way === 'gl' || way === 'slices' ? stageKey() : ''; }
const stageKey = () => { const c = document.getElementById('game'); return c.width + 'x' + c.height; };
export const wallState = () => ({ off, lost, slow, on: [...textures.keys()] });

// walls = { xa, xb, za, zb, p0, p1, u0, u1, shade } far ones first. up, down = top and bottom edge over your eyes, in metres.
// T = how the canvas is turned right now, six numbers, so the walls land on the same pixels as the rest.
const NEAR = 0.2, FAR = 230, A = (FAR + NEAR) / (FAR - NEAR), B = -2 * FAR * NEAR / (FAR - NEAR);
// One corner of a wall: end = 0 or 1, high = 1 for the roof. All numbers stay in lists, so nothing is left to throw away.
const M = new Float64Array(10); let at_ = 0;
function corner(o, cam, end, high) {
  const p = end ? o.p1 : o.p0, z = o.za + p * o.zb, x = o.xa + p * o.xb, X = cam.cx * z + cam.f * x, Y = cam.hy * z - cam.f * M[8 + 1 - high];
  data[at_++] = (M[0] * X + M[2] * Y + M[4] * z) * M[6] - z; data[at_++] = z - (M[1] * X + M[3] * Y + M[5] * z) * M[7]; data[at_++] = A * z + B; data[at_++] = z;
  data[at_++] = end ? o.u1 : o.u0; data[at_++] = 1 - high; data[at_++] = o.shade; data[at_++] = z;
}
export function drawWallsGl(g, name, walls, n, cam, up, down, T, fog) {
  const w = g.canvas.width, h = g.canvas.height;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  n = Math.min(n, MOST); at_ = 0; M[0] = T[0]; M[1] = T[1]; M[2] = T[2]; M[3] = T[3]; M[4] = T[4]; M[5] = T[5]; M[6] = 2 / w; M[7] = 2 / h; M[8] = up; M[9] = down;
  for (let i = 0; i < n; i++) { const o = walls[i]; corner(o, cam, 0, 1); corner(o, cam, 0, 0); corner(o, cam, 1, 1); corner(o, cam, 1, 1); corner(o, cam, 0, 0); corner(o, cam, 1, 0); }
  const k = at_;
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(at.fog, fog[0], fog[1], fog[2], fog[3]);
  gl.bindTexture(gl.TEXTURE_2D, textures.get(name));
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, k);
  gl.drawArrays(gl.TRIANGLES, 0, n * 6);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(canvas, 0, 0);
}
