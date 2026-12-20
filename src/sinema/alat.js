// Perkakas adegan: telepon, cetakan foto, belah layar, judul, gambar pena.
import { atur, K, pas, VW, INK, PAPER, FONT, o, man, clamp, mix, keluar, lentur, dunia, orang, huruf, lebarHuruf, teks, kotakIsi, tempel, ke, isi } from './mesin.js';

export const A = (id, x, q = {}) => ({ id, x, ...q }), pilih = (u, ...L) => { let r = L[0]; for (let i = 1; i < L.length; i += 2) if (u >= L[i]) r = L[i + 1]; return r; };
// Loncatan kecil berulang, dipakai waktu tertawa atau bersorak.
export const girang = (g, k = 2, t = 3) => { const p = (g / k % 1 + 1) % 1; return -Math.sin(p * Math.PI) * t; };
export const bulat = (x, y, w, h, r, c, s = K) => { o.save(); o.setTransform(s, 0, 0, s, 0, 0); o.fillStyle = c; o.beginPath(); o.roundRect(x, y, w, h, r); o.fill(); o.restore(); };
export const campur = (a, b, k) => { const q = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), p = q(a), r = q(b); return `rgb(${p.map((v, i) => Math.round(mix(v, r[i], k))).join()})`; };

// ---------- telepon genggam ----------
const ukur = (s, u) => { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.font = `600 ${u * 10}px ${FONT}`; const w = o.measureText(s).width / 10; o.restore(); return w; };
const baris = (s, u, w) => { const r = []; let b = ''; for (const k of s.split(' ')) { const n = b ? b + ' ' + k : k; if (ukur(n, u) > w && b) { r.push(b); b = k; } else b = n; } r.push(b); return r; };
function muka(id, x, y, r) { const c = ke(24, 24, () => { isi(man.chars[id].color); orang(0, id, 12, { z: .55, y: 25, sampai: 64, diam: 1, kedip: 0 }); }); o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.beginPath(); o.arc(x, y, r, 0, 7); o.clip(); o.drawImage(c, x - r, y - r, r * 2, r * 2); o.restore(); }
/** pesan: [kotak muncul, 'in'|'out', teks]. ketik: [mulai, selesai] gelembung titik tiga dari lawan bicara. tulis: [mulai, kirim, teks]. */
export function hp(g, x, y, id, nama, jam, pesan, { status = 'online', ketik = [], tulis } = {}) {
  const w = 112, h = 196; bulat(x + 2, y + 3, w, h, 13, '#12101c66'); bulat(x, y, w, h, 13, '#221f31'); bulat(x + 3.5, y + 3.5, w - 7, h - 7, 10, '#f5f2ea');
  o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.beginPath(); o.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, 10); o.clip();
  kotakIsi(x + 3, y + 3, w - 6, 25, '#2c3d73'); muka(id, x + 17, y + 16, 8); teks(nama, x + 29, y + 15, 7.4, '#ffffff', { tebal: 700 }); teks(status, x + 29, y + 22.5, 5, '#c9d2ee', { tebal: 550 }); teks(jam, x + w - 10, y + 14, 5.6, '#ffffff', { rata: 'right', tebal: 600 });
  const bawah = Math.min(h - 34, 180 - y - 33), dasar = y + bawah, U = 7, L = []; let Y = 0;
  for (const [at, arah, s] of [...pesan, ...ketik.map(([a]) => [a, 'ketik', ''])].sort((p, q) => p[0] - q[0])) {
    if (g < at) continue; const tt = arah === 'ketik', akhir = tt ? ketik.find(k => k[0] === at)[1] : 1e9; if (g >= akhir) continue;
    const q = tt ? [] : baris(s, U, 72); L.push({ arah, q, e: keluar((g - at) / 1.6), H: tt ? 13 : q.length * 9 + 7, W: tt ? 22 : Math.max(...q.map(b => ukur(b, U))) + 13 });
  }
  for (const b of L.reverse()) {
    Y += (b.H + 4) * b.e; const X = b.arah === 'out' ? x + w - 9 - b.W : x + 9, yy = dasar - Y; if (yy + b.H < y + 24) break;
    o.save(); o.beginPath(); o.rect(x, y + 28, w, h); o.clip(); o.globalAlpha = b.e; bulat(X, yy, b.W, b.H, 5, b.arah === 'out' ? '#cfe8c9' : '#ffffff');
    if (b.arah === 'ketik') for (let i = 0; i < 3; i++) { o.fillStyle = '#8b90a3'; o.beginPath(); o.arc(X + 6.5 + i * 4.6, yy + 6.5 + Math.sin(g * 1.6 - i) * 1.1, 1.5, 0, 7); o.fill(); }
    else b.q.forEach((s, i) => teks(s, X + 6.5, yy + 10 + i * 9, U, '#2a2438', { tebal: 600, alpha: b.e })); o.restore();
  }
  const fy = dasar + 5; kotakIsi(x + 3, fy, w - 6, 60, '#e9e4d8'); bulat(x + 9, fy + 5, w - 33, 14, 7, '#ffffff');
  if (tulis) { const n = Math.floor(clamp((g - tulis[0]) / (tulis[1] - tulis[0] - 1)) * tulis[2].length), s = g < tulis[1] ? tulis[2].slice(0, n) : ''; teks(s, x + 14, fy + 14.3, 5.6, '#2a2438', { tebal: 600 }); if (Math.floor(g) % 2) kotakIsi(x + 14.5 + ukur(s, 5.6), fy + 8.5, .6, 7, '#2c3d73'); }
  bulat(x + w - 21, fy + 5, 14, 14, 7, '#2c3d73'); o.fillStyle = '#fff'; o.beginPath(); o.moveTo(x + w - 17.4, fy + 8.6); o.lineTo(x + w - 9.6, fy + 12); o.lineTo(x + w - 17.4, fy + 15.4); o.lineTo(x + w - 15.6, fy + 12); o.fill(); o.restore();
}

// ---------- cetakan foto ----------
export const FW = 136, FH = 92;
export const foto = (fn, w = FW, h = FH) => ke(w + 10, h + 18, () => { isi(PAPER); const c = ke(w, h, fn); o.setTransform(K, 0, 0, K, 0, 0); o.drawImage(c, 5, 5, w, h); });
/** Foto jatuh ke meja: e 0 = baru dilepas, 1 = mendarat. */
export const taruh = (c, x, y, e, r, w = FW, h = FH) => {
  if (e <= 0) return; const s = 1 + (1 - keluar(e)) * .5, W = w + 10, H = h + 18; o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.translate(x + 2 + (s - 1) * 14, y + 3 + (s - 1) * 24); o.rotate(r); o.globalAlpha = .38 * clamp(e * 2); o.fillStyle = INK; o.fillRect(-W / 2, -H / 2, W, H); o.restore();
  tempel(c, x, y, W, H, { putar: r * (2 - keluar(e)), skala: s, alpha: clamp(e * 3) });
};
export const meja = () => { isi('#a9754a'); for (let i = 0; i < 6; i++) { kotakIsi(0, i * 30 + 29, 320, 1, '#8a5a38'); kotakIsi((i * 137 + 60) % 320, i * 30, 1, 29, '#8a5a38'); kotakIsi((i * 83 + 20) % 280, i * 30 + 11, 34, 1, '#9b6a42'); kotakIsi((i * 61 + 150) % 280, i * 30 + 20, 22, 1, '#9b6a42'); } };
export const mini = (g, d) => dunia(g, { w: FW, h: FH, ...d });

// ---------- belah layar: dua sisi dari perasaan yang sama. p = letak garisnya ----------
export function belah(fnKiri, fnKanan, p = 160, geserKiri = 0) {
  const a = ke(160, 180, fnKiri); o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.beginPath(); o.rect(0, 0, p, 180); o.clip(); o.drawImage(a, (p - 160) * geserKiri, 0, 160, 180); o.restore();
  const W = Math.max(160, 320 - p), b = ke(W, 180, () => fnKanan(W)); o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.beginPath(); o.rect(p, 0, 320 - p, 180); o.clip(); o.drawImage(b, p, 0, W, 180); o.restore(); kotakIsi(p - 1.5, 0, 3, 180, PAPER);
}

// ---------- kotak peserta panggilan video ----------
export function ubin(g, x, y, w, h, id, p, aktif, nyala = 1) {
  if (nyala <= 0) return; const e = lentur(nyala, .9), c = ke(w, h, () => { isi(p.bg || campur(man.chars[id].color, '#f5efe4', .55)); orang(g, id, w / 2, { z: 1, y: h + 2, sampai: 78, ...p }); });
  if (aktif) bulat(x - 2, y - 2, w + 4, h + 4, 4, '#7fe08a'); tempel(c, x + w / 2, y + h / 2, w, h, { skala: .7 + .3 * e, alpha: clamp(nyala * 2) });
}

// ---------- judul: hurufnya naik satu per satu ----------
export function tulisan(s, x, y, b, c, g, mulai, bayang) {
  b = pas(b); y = pas(y); const X = pas(x - lebarHuruf(s) * b / 2), naik = i => { const v = (g - mulai - i * .13) / 1.5; return v <= 0 ? null : (1 - lentur(v, 1.1)) * 14; }, d = pas(b * .75);
  const strip = (dx, w) => { let q = X; [...s].forEach((h, i) => { const n = naik(i); if (h === '-' && n !== null) kotakIsi(q + dx, y + pas(n) + 3 * b + dx, 3 * b + 1, b, w); q += (lebarHuruf(h) + 1) * b; }); };
  strip(d, bayang); huruf(s, X, y, b, c, { muncul: naik, bayang }); strip(0, c);
}
export function judul(g, M, bayang, y = 18) { tulisan('The', 160, y, 1.67, PAPER, g, M, bayang); tulisan('Double-Edged', 160, y + 15, 3.17, PAPER, g, M + .7, bayang); tulisan('Feelings', 160, y + 44, 3.17, '#ffd25e', g, M + 2.6, bayang); }

// ---------- gambar pena Yuli: merah dan hitam ----------
const PENA = [['#2a2430', 'M62 84 Q60 112 78 122 Q92 132 106 122 Q124 112 122 84'], ['#d63b45', 'M62 84 Q50 48 78 38 Q94 32 110 38 Q136 48 122 84 M62 84 Q70 72 74 58 Q84 72 98 70 Q94 62 94 56 Q106 72 122 84'], ['#d63b45', 'M60 66 Q46 92 50 144 M66 112 Q58 126 62 146 M124 66 Q138 92 134 144 M118 112 Q126 126 122 146'], ['#2a2430', 'M70 90 Q76 84 83 88 M101 88 Q108 84 114 90'], ['#2a2430', 'M77 90 Q73 98 77 101 Q82 98 79 90 M105 90 Q102 98 107 101 Q111 98 107 90'], ['#d63b45', 'M66 106 L70 103 M71 106 L75 103 M109 106 L113 103 M114 106 L118 103'], ['#2a2430', 'M86 112 Q92 118 99 111'], ['#2a2430', 'M82 126 Q80 138 60 148 M102 126 Q104 138 124 148 M82 138 L92 148 L102 138'], ['#d63b45', 'M154 50 Q160 38 169 48 Q173 60 155 74 Q136 62 140 49 Q147 38 154 50']];
const jalur = PENA.flatMap(([c, d]) => d.split(/(?=M)/).map(q => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', q); return [c, e, e.getTotalLength()]; }));
export function kertas(k) {
  let sisa = jalur.reduce((a, j) => a + j[2], 0) * k, ujung = [150, 60], cU = '#2a2430'; meja(); kotakIsi(67, 9, 190, 180, '#6b452c66'); kotakIsi(62, 5, 190, 180, '#faf6ee'); for (let i = 0; i < 9; i++) { kotakIsi(68 + i * 21, 0, 6, 11, INK); kotakIsi(69.5 + i * 21, 0, 3, 9, '#c9c6dc'); }
  o.save(); o.setTransform(K, 0, 0, K, 0, 0); for (const [c, e, L] of jalur) { if (sisa <= 0) break; const q = Math.min(L, sisa); o.fillStyle = c; for (let s = 0; s <= q; s += .5) { const p = e.getPointAtLength(s); o.fillRect(Math.round(p.x) + 56, Math.round(p.y) + 8, 2, 2); } const p = e.getPointAtLength(q); ujung = [p.x + 57, p.y + 9]; cU = c; sisa -= L; } o.restore();
  if (k >= 1) return; const [x, y] = ujung; o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.translate(x, y); o.rotate(.5); for (const [c, X, Y, w, h] of [[INK, -4, -64, 9, 56], [cU, -3, -63, 7, 46], ['#fffdf6', -2, -61, 1, 40], [INK, -3, -17, 7, 1], ['#c9c6dc', -2, -16, 5, 7], [INK, -2, -9, 5, 5], [cU, -1, -9, 3, 9]]) { o.fillStyle = c; o.fillRect(X, Y, w, h); } o.restore();
}
