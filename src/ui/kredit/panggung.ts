// Panggung kredit: adegannya membeku di ketukan, layarnya terbuka, lalu tokohnya meloncat keluar dari adegan itu jadi besar.
// Semua gambarnya gambar game sendiri; geraknya menerus, dihitung tiap bingkai dari jam lagu.
import { settings, t } from '../../core/core';
import { VH, VW, manifest, pic, type World } from '../../game/world';
import { NAMA, besarP, clamp, ease, pelan, warna, type Adegan } from './urutan';
import { lebarHuruf, tulisHuruf } from './huruf';

type O = CanvasRenderingContext2D;
const INK = '#17111f', PAPER = '#fff8ea', TEKS = '"Plus Jakarta Sans Variable", system-ui, sans-serif';
const rgb = (a: string) => [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), campur = (a: string, b: string, k: number) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v * (1 - k) + q[i] * k)).join()})`; };
const diam = () => settings.reduce, lambung = (u: number) => { const x = clamp(u) - 1; return 1 + 2.6 * x * x * x + 1.6 * x * x; };

// Kanvas kredit selalu sebesar kanvas dunia, jadi satu piksel seni jatuh pas di piksel layar. P membulatkan ke piksel layar.
let K = 4; const P = (v: number) => Math.round(v * K) / K;
export const bersih = (o: O, w: World) => { const c = o.canvas, n = w.out.width; if (c.width !== n) { c.width = n; c.height = n * VH / VW; } K = n / VW; o.setTransform(K, 0, 0, K, 0, 0); o.globalAlpha = 1; o.imageSmoothingEnabled = false; o.clearRect(0, 0, VW, VH); };
export const gelap = (o: O, a = 1) => { o.globalAlpha = a; o.fillStyle = '#05060d'; o.fillRect(0, 0, VW, VH); o.globalAlpha = 1; };

// ---------- gambar tokoh: 5 pose berjajar, diberi garis tepi seperti stiker, plus siluetnya ----------
const T = 3, stiker = new Map<string, { isi: HTMLCanvasElement; hitam: HTMLCanvasElement; warna: HTMLCanvasElement }>();
const kanvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tokoh(id: string) {
  let s = stiker.get(id); if (s) return s; const im = pic(besarP(id)); if (!im) return null; const { w, h } = manifest.credits, W = w + 2 * T, H = h + 2 * T;
  const rata = (c: string, tebal: number) => { const k = kanvas(W * 5, H), o = k.getContext('2d')!; for (let f = 0; f < 5; f++) for (let y = -tebal; y <= tebal; y++) for (let x = -tebal; x <= tebal; x++) if (x * x + y * y <= tebal * tebal + 1) o.drawImage(im, f * w, 0, w, h, f * W + T + x, T + y, w, h); o.globalCompositeOperation = 'source-in'; o.fillStyle = c; o.fillRect(0, 0, W * 5, H); return k; };
  const isi = rata(PAPER, 2), o = isi.getContext('2d')!; o.globalCompositeOperation = 'source-over'; for (let f = 0; f < 5; f++) o.drawImage(im, f * w, 0, w, h, f * W + T, T, w, h);
  s = { isi, hitam: rata(INK, 0), warna: rata(warna(id), 2) }; stiker.set(id, s); return s;
}
export const siapkan = (a: Adegan) => a.kenal.forEach(([, id]) => tokoh(id));
// 2 pose khas, 3 berkedip, 4 tangan bergeser (hanya untuk yang melambai).
const MELAMBAI = new Set(['divayne', 'laboret', 'jozia']);
const pose = (id: string, e: number) => { if (diam()) return 2; if (MELAMBAI.has(id) && e > 4 && e < 13) return Math.floor(e / 1.5) % 2 ? 4 : 2; const k = (e + id.length * 3) % 25; return e > 8 && k > 20 && k < 20.8 ? 3 : 2; };

// ---------- cara layar terbuka. u: 0 masih utuh, 1 sudah terbuka penuh ----------
type Buka = 'belah' | 'bilah' | 'lubang';
const acuan = (x: number, s: number) => Math.round((90 + s * (x - 160) * .28) / 2) * 2; // garis tebasan, bertangga per piksel
function bulat(o: O, x: number, y: number, R: number) { const B: [number, number][] = []; for (let j = -R; j < R; j += 2) B.push([Math.round(Math.sqrt(Math.max(0, R * R - (j + 1) * (j + 1)))), j + 2]); let a = y - R; o.moveTo(x, a); for (const [s, b] of B) { o.lineTo(x + s, a); a = y + b; o.lineTo(x + s, a); } for (let i = B.length - 1; i >= 0; i--) { o.lineTo(x - B[i][0], a); a = i ? y + B[i - 1][1] : y - R; o.lineTo(x - B[i][0], a); } o.closePath(); }
function terbuka(o: O, lama: HTMLCanvasElement, b: Buka, u: number, s: number, x: number, y: number, c: string) {
  if (u >= 1) return; const utuh = () => o.drawImage(lama, 0, 0, VW, VH); if (u <= 0) { utuh(); return; }
  if (diam()) { o.globalAlpha = 1 - u; utuh(); o.globalAlpha = 1; return; }
  if (b === 'belah') { // ditebas: garisnya menyambar, lalu dua belahnya terlempar
    const v = clamp((u - .26) / .74), d = v * v * (3 - 2 * v) * 150, sayat = (atas: boolean) => { o.beginPath(); o.moveTo(0, atas ? -2 : VH + 2); for (let q = 0; q < VW; q += 8) { o.lineTo(q, acuan(q, s)); o.lineTo(q + 8, acuan(q, s)); } o.lineTo(VW, atas ? -2 : VH + 2); o.closePath(); };
    for (const atas of [true, false]) { const m = atas ? -1 : 1; o.save(); o.translate(P(-m * s * d * .5), P(m * d)); if (d) { o.save(); o.translate(0, -m * 3); sayat(atas); o.fillStyle = PAPER; o.fill(); o.restore(); } sayat(atas); o.clip(); utuh(); o.restore(); }
    if (v < .5) { const a = ease(u / .26), z = 1 - clamp(v * 2); o.fillStyle = PAPER; for (let q = 0; q < VW; q += 8) { const p = s > 0 ? q / VW : 1 - q / VW; if (p > a) continue; const h = 7 * Math.sin(Math.PI * (p * .9 + .05)) * z; o.fillRect(q, acuan(q, s) - h / 2, 8, h); } }
  } else if (b === 'bilah') { // tiga potongan ditarik bergantian ke kiri dan kanan
    for (let j = 0; j < 3; j++) { const v = clamp(u * 1.5 - j * .25), m = (j % 2 ? -1 : 1) * s, d = P(m * v * v * v * (VW + 8)); if (v >= 1) continue; o.fillStyle = PAPER; if (d) o.fillRect(m > 0 ? d - 4 : d + VW, j * 60, 4, 60); o.drawImage(lama, 0, j * lama.height / 3, lama.width, lama.height / 3, d, j * 60, VW, 60); }
  } else { // berlubang dari tempat tokohnya berdiri
    const R = Math.round((u * u * .7 + u * .3) * 190) * 2; o.save(); o.beginPath(); o.rect(0, 0, VW, VH); bulat(o, x, y, R + 10); o.clip('evenodd'); utuh(); o.restore();
    for (const [a, z, w] of [[R + 10, R + 5, PAPER], [R + 5, R, c]] as const) { o.beginPath(); bulat(o, x, y, a); if (z > 0) bulat(o, x, y, z); o.fillStyle = w; o.fill('evenodd'); }
  }
}

// ---------- satu pengenalan ----------
/** Dimulai sekian kotak sebelum ketukannya, dan layar selesai terbuka sekian kotak kemudian. */
export const AWAL = 2, BUKA = 3.6;
type Masuk = 'loncat' | 'siluet' | 'potong';
const BUKAAN: Buka[] = ['belah', 'lubang', 'bilah'], MASUKAN: Masuk[] = ['loncat', 'siluet', 'potong'];
interface Kini { id: string; m: number; sisi: 1 | -1; buka: Buka; masuk: Masuk; x: number; y: number }
let lama: HTMLCanvasElement | null = null, latar: HTMLCanvasElement | null = null, kini: Kini | null = null, ke = 0, tutup = -1, sx = 160, sy = 90;
const salin = (k: HTMLCanvasElement | null, dari: HTMLCanvasElement) => { const c = k || kanvas(1, 1); if (c.width !== dari.width || c.height !== dari.height) { c.width = dari.width; c.height = dari.height; } const o = c.getContext('2d')!; o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.drawImage(dari, 0, 0); return c; };
export const mulaiBaru = () => { kini = null; ke = 0; tutup = -1; };
let tergambar = '';
/** Benar bila gambarnya sudah diam dan sama dengan yang sudah ada di kanvas, jadi tidak perlu digambar ulang. */
export const tetap = (o: O, w: World, g: number) => { const k = kini && g - kini.m > 8 ? `${kini.id} ${pose(kini.id, g - kini.m)} ${w.out.width}` : '', s = !!k && k === tergambar && o.canvas.width === w.out.width; tergambar = k; return s; };

/** Membekukan adegan dan mulai mengenalkan id di kotak m. Dipanggil sebelum kanvasnya dibersihkan. */
export function kenalkan(o: O, w: World, id: string, m: number) {
  const a = w.actors.get(id), W = warna(id); lama = salin(lama, kini ? o.canvas : w.out); latar = salin(latar, w.out);
  // Adegan yang membeku jadi satu nada warna tokohnya, cukup gelap supaya tokoh dan namanya menonjol.
  const l = latar.getContext('2d')!, isi = (c: string, mode: GlobalCompositeOperation, k = 1) => { l.globalCompositeOperation = mode; l.globalAlpha = k; l.fillStyle = c; l.fillRect(0, 0, latar!.width, latar!.height); }; isi(W, 'color'); isi(campur(W, INK, .42), 'multiply'); isi(campur(W, INK, .62), 'source-over', .5);
  sx = a ? Math.max(30, Math.min(VW - 30, a.x - w.camX + VW / 2)) : VW / 2; sy = (a?.y ?? 150) - 26;
  kini = { id, m, sisi: ke % 2 ? 1 : -1, buka: BUKAAN[ke % 3], masuk: MASUKAN[(ke + Math.floor(ke / 3)) % 3], x: Math.round(sx), y: Math.round(sy) }; ke++; tutup = -1;
}
/** Menutup pengenalan terakhir mulai kotak g: gambarnya terbuka dan adegan berikutnya terlihat. */
export function lepas(o: O, g: number) { if (!kini) return; lama = salin(lama, o.canvas); kini = null; tutup = g; }

export function gambarkan(o: O, g: number) {
  if (!kini) { if (tutup >= 0 && lama) { const u = (g - tutup) / BUKA; if (u < 1) terbuka(o, lama, BUKAAN[ke % 3], u, ke % 2 ? -1 : 1, 160, 90, PAPER); else tutup = -1; } return; }
  const k = kini, e = g - k.m, st = diam(), u = clamp((e + AWAL) / BUKA), W = warna(k.id), z = st ? 1 : 1 + .16 * (1 - pelan((e + AWAL) / 5));
  o.save(); o.translate(k.x * (1 - z), k.y * (1 - z)); o.scale(z, z); o.drawImage(latar!, 0, 0, VW, VH); o.restore();
  orang(o, k, e, W); tulisan(o, k, e, W); terbuka(o, lama!, k.buka, u, k.sisi, k.x, k.y, W);
}
function orang(o: O, k: Kini, e: number, W: string) {
  const s = tokoh(k.id); if (!s) return; const st = diam(), w = manifest.credits.w + 2 * T, h = manifest.credits.h + 2 * T, f = pose(k.id, e), cx = VW / 2 + k.sisi * 82, X = cx - w / 2, Y = VH - h + 4;
  const taruh = (im: HTMLCanvasElement, dx = 0, dy = 0, y0 = 0, y1 = h) => o.drawImage(im, f * w, y0, w, y1 - y0, P(X + dx), P(Y + dy + y0), w, y1 - y0), b = st ? 1 : pelan((e - .5) / 3);
  if (k.masuk === 'loncat' && !st) { // membesar dari tempatnya berdiri di adegan, bayangannya menyusul
    const di = (q: number) => { const a = clamp((e - q + 1.6) / 3.2), v = lambung(a), r = .26 + .74 * v, bx = k.x + (cx - k.x) * ease(a * 1.15), by = k.y + 26 + (VH + 4 - k.y - 26) * v - Math.sin(a * Math.PI) * 34; return { r, bx, by, a }; };
    const taruhR = (im: HTMLCanvasElement, q: number) => { const { r, bx, by } = di(q); o.drawImage(im, f * w, 0, w, h, bx - w * r / 2, by - h * r, w * r, h * r); };
    if (e < 3.4) { for (const q of [1.5, 1, .5]) { if (di(q).a > 0) { o.globalAlpha = .75 - q * .3; taruhR(s.warna, q); } } o.globalAlpha = 1; } else taruh(s.warna, k.sisi * 6, 2);
    if (e < 1.8) taruhR(s.isi, 0); else { if (e < 3.4) taruh(s.warna, k.sisi * 6 * ease((e - 1.8) / 1.6), 2); taruh(s.isi); }
  } else if (k.masuk === 'siluet' && !st) { // siluet dulu, lalu warnanya naik dari kaki
    const n = 1 - pelan((e + AWAL) / 3), r = ease((e - 2) / 2.4), y = Math.round(h * (1 - r)); taruh(s.warna, k.sisi * (6 + 60 * n), 2); if (r < 1) taruh(s.hitam, k.sisi * 90 * n);
    if (r > 0) { taruh(s.isi, 0, 0, y, h); if (r < 1) { o.fillStyle = PAPER; o.fillRect(X + 4, P(Y + y) - 1, w - 8, 2); } }
  } else if (k.masuk === 'potong' && !st) { // tiga potongan mengunci satu per satu
    const B = [0, 62, 112, h]; for (let j = 0; j < 3; j++) { const i = 2 - j, v = pelan((e + 1.6 - j * .9) / 1.8); if (v > 0) taruh(s.isi, (i % 2 ? -1 : 1) * 330 * (1 - v), 0, B[i], B[i + 1]); }
    if (e > 1.9) { const q = pelan((e - 1.9) / 1.6); taruh(s.warna, k.sisi * 6 * q, 2 * q); taruh(s.isi); }
  } else { taruh(s.warna, k.sisi * 6 * b, 2); taruh(s.isi); }
}
function tulisan(o: O, k: Kini, e: number, W: string) {
  const c = NAMA.get(k.id)!, [p, ...sisa] = c.full.split(' '), q = sisa.join(' '), st = diam(), B = P(Math.min(3, 148 / Math.max(lebarHuruf(p), lebarHuruf(q)))), L = Math.max(lebarHuruf(p), lebarHuruf(q)) * B, x = P(k.sisi < 0 ? 152 : Math.max(10, 160 - L)), terang = campur(W, PAPER, .5), gelapW = campur(W, INK, .82);
  // Tiap huruf naik ke tempatnya bergantian.
  const naik = (j: number) => { if (st) return 0; const v = clamp((e - .2 - j * .16) / 1.6); return v <= 0 ? null : P((1 - lambung(v)) * 16); };
  for (const [s, y, w, n] of [[p, 47, PAPER, 0], [q, 75, terang, 3]] as const) { o.fillStyle = gelapW; tulisHuruf(o, s, x + 2, y + 2, B, j => naik(j + n)); o.fillStyle = w; tulisHuruf(o, s, x, y, B, j => naik(j + n)); }
  const g = st ? 1 : pelan((e - 2) / 2.5); o.fillStyle = PAPER; o.fillRect(x, 106, P(L * g), 2);
  const J = [t('credNick'), t('credShort')], I = [c.nick, c.short]; o.textBaseline = 'alphabetic'; o.textAlign = 'left'; o.font = `600 6.6px ${TEKS}`; const kol = Math.max(...J.map(s => o.measureText(s).width)) + 7;
  J.forEach((s, j) => { const v = st ? 1 : pelan((e - 2.6 - j * .7) / 2); if (v <= 0) return; o.globalAlpha = v; const dx = P((1 - v) * 14 * -k.sisi), y = 121 + j * 12.5; o.font = `600 6.6px ${TEKS}`; o.fillStyle = terang; o.fillText(s, x + dx, y); o.font = `750 8.8px ${TEKS}`; o.fillStyle = PAPER; o.fillText(I[j], x + kol + dx, y); }); o.globalAlpha = 1;
}
