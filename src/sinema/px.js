// Pustaka piksel: semua digambar tanpa anti-aliasing pada grid 1:1.

const cache = new Map();
export function rgb(c) {
  if (Array.isArray(c)) return c;
  let v = cache.get(c);
  if (!v) {
    const h = c.slice(1);
    v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? parseInt(h.slice(6, 8), 16) : 255];
    cache.set(c, v);
  }
  return v;
}
export const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export function mix(a, b, t) { const x = rgb(a), y = rgb(b); return hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Parser path gaya SVG (M L H V Q C Z, absolut) -> titik poligon
export function flatten(d, T = (x, y) => [x, y]) {
  const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+/g); let i = 0, x = 0, y = 0, sx = 0, sy = 0, cmd = ''; const subs = []; let cur = null;
  const n = () => parseFloat(tok[i++]);
  const push = (a, b) => { cur.push(T(a, b)); x = a; y = b; };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { x = n(); y = n(); sx = x; sy = y; cur = [T(x, y)]; subs.push(cur); cmd = 'L'; }
    else if (cmd === 'L') push(n(), n());
    else if (cmd === 'H') push(n(), y);
    else if (cmd === 'V') push(x, n());
    else if (cmd === 'Q') { const a = n(), b = n(), c = n(), e = n(), x0 = x, y0 = y; for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; push(u * u * x0 + 2 * u * t * a + t * t * c, u * u * y0 + 2 * u * t * b + t * t * e); } }
    else if (cmd === 'C') { const a = n(), b = n(), c = n(), e = n(), f = n(), g = n(), x0 = x, y0 = y; for (let k = 1; k <= 16; k++) { const t = k / 16, u = 1 - t; push(u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * f, u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * g); } }
    else if (cmd === 'Z' || cmd === 'z') { x = sx; y = sy; }
    else throw new Error('path? ' + cmd + ' ' + d);
  }
  return subs;
}

export class Img {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h * 4); this.clip = null; }
  set(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    const i = (y * this.w + x) * 4;
    if (this.clip && !this.clip(x, y)) return this;
    const v = rgb(c);
    if (v[3] === 255) { this.d[i] = v[0]; this.d[i + 1] = v[1]; this.d[i + 2] = v[2]; this.d[i + 3] = 255; }
    else if (v[3] > 0) {
      const a = v[3] / 255, b = this.d[i + 3] / 255, o = a + b * (1 - a);
      for (let k = 0; k < 3; k++) this.d[i + k] = (v[k] * a + this.d[i + k] * b * (1 - a)) / o;
      this.d[i + 3] = o * 255;
    }
    return this;
  }
  a(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  at(x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
  erase(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[(y * this.w + x) * 4 + 3] = 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  box(x, y, w, h, fill, line) { this.rect(x, y, w, h, line); return this.rect(x + 1, y + 1, w - 2, h - 2, fill); }
  line(x0, y0, x1, y1, c, t = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (; ;) { if (t === 1) this.set(x0, y0, c); else this.rect(x0 - (t >> 1), y0 - (t >> 1), t, t, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    return this;
  }
  ell(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; if (a * a + b * b <= 1) this.set(x, y, c); } return this; }
  polys(subs, c) {
    let y0 = 1e9, y1 = -1e9; for (const s of subs) for (const p of s) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(this.h - 1, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const yc = y + .5, xs = [];
      for (const s of subs) for (let i = 0, j = s.length - 1; i < s.length; j = i++) { const a = s[j], b = s[i]; if ((a[1] <= yc) !== (b[1] <= yc)) xs.push([a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), a[1] < b[1] ? 1 : -1]); }
      xs.sort((p, q) => p[0] - q[0]); let w = 0;
      for (let i = 0; i < xs.length - 1; i++) { w += xs[i][1]; if (w) for (let x = Math.max(0, Math.ceil(xs[i][0] - .5)); x + .5 <= xs[i + 1][0] && x < this.w; x++) this.set(x, y, c); }
    }
    return this;
  }
  path(d, c, T) { return this.polys(flatten(d, T), c); }
  stroke(d, c, t = 1, T) { for (const s of flatten(d, T)) for (let i = 1; i < s.length; i++) this.line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, t); return this; }
  // gambar hanya di atas piksel yang sudah terisi
  inside(fn) { const snap = this.d.slice(), w = this.w, old = this.clip; this.clip = (x, y) => snap[(y * w + x) * 4 + 3] > 0; fn(this); this.clip = old; return this; }
  map(x, y, rows, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) this.set(x + i, y + j, c); } }); return this; }
  outline(c) {
    const s = this.d.slice(), w = this.w, h = this.h, A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[(y * w + x) * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!A(x, y) && (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1))) this.set(x, y, c);
    return this;
  }
  // hilangkan piksel yatim & bolongan tunggal supaya siluet bersih
  clean() {
    const s = this.d.slice(), w = this.w, h = this.h, A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[(y * w + x) * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = !!A(x - 1, y) + !!A(x + 1, y) + !!A(x, y - 1) + !!A(x, y + 1); if (A(x, y) && n === 0) this.erase(x, y); }
    return this;
  }
  blit(o, dx = 0, dy = 0, flip = false) { dx = Math.round(dx); dy = Math.round(dy); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = (y * o.w + x) * 4; if (o.d[i + 3]) this.set(dx + (flip ? o.w - 1 - x : x), dy + y, [o.d[i], o.d[i + 1], o.d[i + 2], o.d[i + 3]]); } return this; }
  crop(x, y, w, h) { const r = new Img(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (this.a(x + i, y + j)) r.set(i, j, this.at(x + i, y + j)); return r; }
  scale(k) { const r = new Img(this.w * k, this.h * k); for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) { const i = ((y / k | 0) * this.w + (x / k | 0)) * 4, j = (y * r.w + x) * 4; r.d[j] = this.d[i]; r.d[j + 1] = this.d[i + 1]; r.d[j + 2] = this.d[i + 2]; r.d[j + 3] = this.d[i + 3]; } return r; }
  recolor(f) { for (let i = 0; i < this.d.length; i += 4) if (this.d[i + 3]) { const v = f(this.d[i], this.d[i + 1], this.d[i + 2]); this.d[i] = v[0]; this.d[i + 1] = v[1]; this.d[i + 2] = v[2]; } return this; }
}
