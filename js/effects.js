(() => {
const KEY = 'dp-fx:' + location.pathname.replace(/index\.html$/, '');
let on = true;
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}
const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const hash = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1640531527);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
const wrap = (v, p) => p ? (v % p + p) % p : v;
const noise = (x, y, z, px, py) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const x0 = wrap(xi, px), x1 = wrap(xi + 1, px), y0 = wrap(yi, py), y1 = wrap(yi + 1, py);
  const a = mix(mix(hash(x0, y0, zi), hash(x1, y0, zi), u), mix(hash(x0, y1, zi), hash(x1, y1, zi), u), v);
  const b = mix(mix(hash(x0, y0, zi + 1), hash(x1, y0, zi + 1), u), mix(hash(x0, y1, zi + 1), hash(x1, y1, zi + 1), u), v);
  return mix(a, b, w);
};
const fbm = (x, y, z, n, px, py) => {
  let s = 0, a = .5, t = 0;
  for (let i = 0; i < n; i++) { s += noise(x, y, z, px, py) * a; t += a; a *= .5; x *= 2; y *= 2; z *= 2; px *= 2; py *= 2; }
  return s / t;
};
const active = () => on && !(window.DPQuality && DPQuality.mode === 'low');

class Ribbon {
  constructor(n) { this.n = n || 14; this.x = new Float32Array(this.n); this.y = new Float32Array(this.n); this.len = 0; this.head = 0; }
  push(x, y, gap) {
    if (this.len) {
      const i = this.head, d = Math.abs(this.x[i] - x) + Math.abs(this.y[i] - y);
      if (d > (gap || 60)) this.len = 0;
      else if (d < .3) { this.fade(); return; }
    }
    this.head = (this.head + 1) % this.n;
    this.x[this.head] = x; this.y[this.head] = y;
    if (this.len < this.n) this.len++;
  }
  fade() { if (this.len) this.len--; }
  clear() { this.len = 0; }
  draw(g, ox, oy, width, color, alpha) {
    if (this.len < 3 || !active()) return;
    const n = this.n, X = this.x, Y = this.y, L = this.len, ga = g.globalAlpha, op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = color;
    let px = 0, py = 0, qx = 0, qy = 0;
    for (let k = 0; k < L; k++) {
      const i = (this.head - k + n) % n, a = (this.head - Math.max(0, k - 1) + n) % n, b = (this.head - Math.min(L - 1, k + 1) + n) % n;
      let dx = X[a] - X[b], dy = Y[a] - Y[b];
      const d = Math.sqrt(dx * dx + dy * dy) || 1, w = width * .5 * (1 - k / (L - 1));
      dx = dx / d * w; dy = dy / d * w;
      const cx = X[i] - ox, cy = Y[i] - oy, ax = cx - dy, ay = cy + dx, bx = cx + dy, by = cy - dx;
      if (k) {
        g.globalAlpha = ga * alpha * (1 - k / L);
        g.beginPath(); g.moveTo(px, py); g.lineTo(ax, ay); g.lineTo(bx, by); g.lineTo(qx, qy); g.fill();
      }
      px = ax; py = ay; qx = bx; qy = by;
    }
    g.globalAlpha = ga; g.globalCompositeOperation = op;
  }
}

const streak = (g, x, y, vx, vy, len, w, color, alpha) => {
  if (!active()) return;
  const d = Math.sqrt(vx * vx + vy * vy);
  if (d < .001) return;
  const ux = vx / d, uy = vy / d, ga = g.globalAlpha, op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const l = len * (1 - i * .3), h = w * .5 * (1 - i * .22);
    g.globalAlpha = ga * alpha * .45;
    g.beginPath(); g.moveTo(x - uy * h, y + ux * h); g.lineTo(x + uy * h, y - ux * h); g.lineTo(x - ux * l, y - uy * l); g.fill();
  }
  g.globalAlpha = ga; g.globalCompositeOperation = op;
};

let kicked = -1e4, blur = 0, bx = .5, by = .5, small = null, sg = null, acc = null, ag = null;
const kick = (p, x, y) => { const now = performance.now(); if (calm || !active() || now - kicked < 1500) return; p *= .45; if (p >= blur) { kicked = now; blur = Math.min(.45, p); bx = x === undefined ? .5 : clamp(x, 0, 1); by = y === undefined ? .5 : clamp(y, 0, 1); } };
let last = 0;
const rise = (v, lo, hi, x, y) => { if (v > last + (hi - lo) * .05 && v >= lo) kick(.4 + .6 * clamp((v - lo) / (hi - lo), 0, 1), x, y); last = v; };
const radial = (g, cv, x, y, w, h) => {
  if (blur < .03 || !active()) { blur = 0; return; }
  x = x || 0; y = y || 0; w = w || cv.width; h = h || cv.height;
  const sw = Math.max(1, Math.round(w * Math.min(.5, 480 / Math.max(w, h)))), sh = Math.max(1, Math.round(sw * h / w));
  if (!small) { small = mk(sw, sh); sg = small.getContext('2d'); acc = mk(sw, sh); ag = acc.getContext('2d'); }
  if (small.width !== sw || small.height !== sh) { small.width = acc.width = sw; small.height = acc.height = sh; }
  sg.drawImage(cv, x, y, w, h, 0, 0, sw, sh);
  ag.globalAlpha = 1; ag.clearRect(0, 0, sw, sh); ag.globalAlpha = .3 * blur;
  for (let i = 1; i <= 5; i++) {
    const s = 1 + i * .022 * blur;
    ag.drawImage(small, -sw * bx * (s - 1), -sh * by * (s - 1), sw * s, sh * s);
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.globalCompositeOperation = 'source-over';
  g.drawImage(acc, x, y, w, h);
  g.restore();
  blur *= .8;
};

const glow = (r, col, ring) => {
  const c = mk(r * 2, r * 2), g = c.getContext('2d'), d = g.createRadialGradient(r, r, 0, r, r, r), k = col.join(',');
  if (ring) { d.addColorStop(0, 'rgba(' + k + ',.10)'); d.addColorStop(.72, 'rgba(' + k + ',.16)'); d.addColorStop(.86, 'rgba(' + k + ',.5)'); d.addColorStop(1, 'rgba(' + k + ',0)'); }
  else { d.addColorStop(0, 'rgba(' + k + ',1)'); d.addColorStop(.18, 'rgba(' + k + ',.5)'); d.addColorStop(.5, 'rgba(' + k + ',.12)'); d.addColorStop(1, 'rgba(' + k + ',0)'); }
  g.fillStyle = d; g.fillRect(0, 0, r * 2, r * 2);
  return c;
};
const flares = {};
const GH = [[.35, .16, 0], [.62, .08, 1], [1.25, .22, 1], [1.55, .11, 0], [1.9, .34, 1]];
const flare = (g, x, y, size, cx, cy, alpha, color) => {
  if (!active() || alpha < .02) return;
  color = color || '#ffe9b0';
  let f = flares[color];
  if (!f) {
    const c = hex(color), s = mk(256, 16), q = s.getContext('2d'), l = q.createLinearGradient(0, 0, 256, 0), k = c.join(',');
    l.addColorStop(0, 'rgba(' + k + ',0)'); l.addColorStop(.5, 'rgba(' + k + ',.8)'); l.addColorStop(1, 'rgba(' + k + ',0)');
    q.fillStyle = l; for (let i = 0; i < 8; i++) { q.globalAlpha = .16; q.fillRect(0, i, 256, 16 - i * 2); }
    f = flares[color] = { a: glow(64, c), b: glow(48, [c[0] * .7 | 0, c[1] * .9 | 0, 255], true), c: glow(48, c, true), s };
  }
  const ga = g.globalAlpha, op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = ga * alpha; g.drawImage(f.a, x - size, y - size, size * 2, size * 2);
  g.globalAlpha = ga * alpha * .5; g.drawImage(f.s, x - size * 1.9, y - size * .06, size * 3.8, size * .12);
  const dx = cx - x, dy = cy - y;
  for (let i = 0; i < GH.length; i++) {
    const h = GH[i], r = size * h[1];
    g.globalAlpha = ga * alpha * .3;
    g.drawImage(h[2] ? f.b : f.c, x + dx * h[0] - r, y + dy * h[0] - r, r * 2, r * 2);
  }
  g.globalAlpha = ga; g.globalCompositeOperation = op;
};

const BR = [.0487, .1134, .278], BM = .025;
let skyC = null, skyK = '';
const sky = (g, w, h, sun) => {
  const s = clamp(Math.round(sun * 48) / 48, -.3, 1), k = String(s);
  if (!skyC) skyC = mk(1, 96);
  if (k !== skyK) {
    skyK = k;
    const c = skyC.getContext('2d'), im = c.createImageData(1, 96), d = im.data, se = Math.max(s, -.08), ms = 1 / (se + .15 * Math.pow(Math.max(.3, 93.9 - Math.acos(clamp(se, -1, 1)) * 57.3), -1.253)), night = Math.pow(clamp((s + .3) / .34, 0, 1), 1.6), low = clamp(1 - s / .35, 0, 1);
    for (let y = 0; y < 96; y++) {
      const v = Math.max(.02, 1 - y / 96), mv = 1 / (v + .06), cs = v * Math.max(0, s) + Math.sqrt((1 - v * v) * (1 - Math.min(1, s * s))) * .8;
      const pr = .75 * (1 + cs * cs), pm = .28 / Math.pow(1.36 - 1.12 * Math.min(1, cs), 1.5);
      for (let i = 0; i < 3; i++) {
        const b = BR[i] + BM, sc = (BR[i] * pr + BM * pm) / b * (1 - Math.exp(-b * mv * 1.5));
        const L = sc * Math.exp(-(BR[i] + BM * .5) * Math.min(14, Math.max(1, ms)) * (.55 + low * .4)) * (2.1 + low * 1.9) * night;
        d[y * 4 + i] = 255 * clamp(Math.pow(1 - Math.exp(-L * 1.7), .72) + [.022, .03, .085][i] * (1.6 - v), 0, 1);
      }
      d[y * 4 + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  }
  const sm = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = true; g.drawImage(skyC, 0, 0, 1, 96, 0, 0, w, h); g.imageSmoothingEnabled = sm;
};

const clouds = {};
const cloud = (id, lit, dark) => {
  const key = id + (lit || '') + (dark || '');
  let c = clouds[key];
  if (c) return c;
  const W = 144, H = 60, D = 9, a = hex(lit || '#ffffff'), b = hex(dark || '#8fa3c4'), s = id * 17.3;
  c = clouds[key] = mk(W, H);
  const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const den = (x, y, z) => {
    const ex = x * 2 - 1, ey = (y - .62) * 2.3, ez = z * 2 - 1, r = ex * ex + ey * ey * (ey > 0 ? 3.2 : 1) + ez * ez * .7;
    if (r > 1) return 0;
    return Math.max(0, fbm(x * 5.2 + s, y * 3.4 + s, z * 2.4, 3) * 1.55 - .34 - r * .62) * 3.4;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let T = 1, L = 0;
    for (let z = 0; z < D && T > .04; z++) {
      const u = x / W, v = y / H, q = den(u, v, z / D);
      if (q < .01) continue;
      const o = den(u - .02, v - .09, z / D) + den(u - .045, v - .2, z / D), st = Math.exp(-q * .62);
      L += T * (1 - st) * (Math.exp(-o * .75) * .86 + .14); T *= st;
    }
    const A = 1 - T, k = A > .01 ? clamp(L / A, 0, 1) : 0, i = (y * W + x) * 4;
    d[i] = mix(b[0], a[0], k); d[i + 1] = mix(b[1], a[1], k); d[i + 2] = mix(b[2], a[2], k); d[i + 3] = 255 * clamp(A * 1.12, 0, 1);
  }
  g.putImageData(im, 0, 0);
  return c;
};

const flow = (cols, size, frames, scale) => {
  const n = size || 64, F = frames || 12, p = scale || 4, C = cols.map(hex), out = [];
  const fx = new Float32Array(n * n), fy = new Float32Array(n * n), e = .05;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * 2, v = y / n * 2, h = fbm(u, v, 7, 2, 2, 2);
    fx[y * n + x] = (fbm(u, v + e, 7, 2, 2, 2) - h) / e; fy[y * n + x] = -(fbm(u + e, v, 7, 2, 2, 2) - h) / e;
  }
  for (let f = 0; f < F; f++) {
    const c = mk(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), d = im.data, a = f / F, b = (a + .5) % 1, w = Math.abs(1 - 2 * a);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, u = x / n * p, v = y / n * p, k = .85;
      const s = mix(fbm(u - fx[i] * a * k, v - fy[i] * a * k, 1, 2, p, p), fbm(u - fx[i] * b * k, v - fy[i] * b * k, 3, 2, p, p), w);
      const t = clamp((s - .24) * 1.95, 0, .999) * (C.length - 1), m = t | 0, q = t - m, j = i * 4;
      for (let z = 0; z < 3; z++) d[j + z] = mix(C[m][z], C[m + 1][z], q);
      d[j + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    out.push(c);
  }
  return out;
};

const hills = (seed, w, h, near, far, amp) => {
  const c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, A = hex(near), B = hex(far), P = 6, Z = 54;
  const H = (x, z) => { const v = fbm(x, z, seed, 4, P, 0); return v * v * 1.6; };
  for (let x = 0; x < w; x++) {
    let top = h;
    const u = x / w * P;
    for (let k = 0; k < Z && top > 0; k++) {
      const q = k / Z, z = .3 + q * 3.4, hh = H(u, z), y = Math.round(h * (.98 - q * .42) - hh * h * (amp || .75) * (.3 + q * .75));
      if (y >= top) continue;
      const lx = H(u + .04, z) - hh, lz = H(u, z + .04) - hh, li = clamp(.8 - lx * (2 + q * 4) + lz * 3, .5, 1.15), f = q * .9;
      for (let t = Math.max(0, y); t < top; t++) {
        const i = (t * w + x) * 4;
        for (let n = 0; n < 3; n++) d[i + n] = mix(A[n] * li, B[n], f);
        d[i + 3] = 255;
      }
      top = Math.max(0, y);
    }
  }
  g.putImageData(im, 0, 0);
  return c;
};

const aos = {};
const ao = (m, size) => {
  if (!m) return null;
  const n = size || 16, key = m + '_' + n;
  let c = aos[key];
  if (c) return c;
  c = aos[key] = mk(n, n);
  const g = c.getContext('2d'), im = g.createImageData(n, n), d = im.data, S = (x, y) => {
    const a = x < 0 ? 0 : x < 1 ? 1 : 2, b = y < 0 ? 0 : y < 1 ? 1 : 2;
    return a === 1 && b === 1 ? 0 : m >> [7, 0, 1, 6, 0, 2, 5, 4, 3][b * 3 + a] & 1;
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + .5) / n, v = (y + .5) / n;
    let o = 0;
    for (let k = 0; k < 16; k++) for (let r = 1; r <= 4; r++) if (S(u + Math.cos(k * .3927) * r * .17, v + Math.sin(k * .3927) * r * .17)) { o += 1.25 - r * .25; break; }
    d[(y * n + x) * 4 + 3] = 255 * clamp(o / 16 * .85, 0, .62);
  }
  g.putImageData(im, 0, 0);
  return c;
};
const aoMask = (solid, x, y) => (solid(x, y - 1) ? 1 : 0) | (solid(x + 1, y - 1) ? 2 : 0) | (solid(x + 1, y) ? 4 : 0) | (solid(x + 1, y + 1) ? 8 : 0) | (solid(x, y + 1) ? 16 : 0) | (solid(x - 1, y + 1) ? 32 : 0) | (solid(x - 1, y) ? 64 : 0) | (solid(x - 1, y - 1) ? 128 : 0);

window.DPFX = {
  get on() { return active(); },
  Ribbon, streak, kick, rise, radial, flare, sky, cloud, flow, hills, ao, aoMask,
  row: { tab: 'screen', type: 'toggle', label: '특수 효과', hint: '끄면 더 가볍게 움직입니다. 해상도가 낮음이면 꺼집니다', get: () => on, set: v => { on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} } }
};
})();
