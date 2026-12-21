// Mesin adegan sinematik: tiap gambar dihitung langsung dari waktu (satuan kotak lagu), jadi gerakannya selalu sama dan mulus.
// Satu piksel seni = 6 piksel layar 1080p. Gambar diperbesar tajam dulu, baru digeser halus, supaya kamera pelan tidak bergetar.
import man from '../data/assets.json';
import BEATS from '../data/ketukan.json';
import { drawBig, POSE, EXPR, BW, BH } from './big.js';
import { C } from './tokoh.js';
import { lebarHuruf, tulisHuruf } from '../ui/kredit/huruf';
export { lebarHuruf, C, POSE, EXPR, man };
export let K = 6; // piksel layar per piksel seni
export const VW = 320, VH = 180, INK = '#17111f', PAPER = '#fff8ea', FONT = '"Plus Jakarta Sans Variable", sans-serif';

// ---------- waktu ----------
const W = BEATS.waktu;
export const kotak = s => { let k = 1; while (k < W.length - 1 && W[k][1] < s) k++; const a = W[k - 1], b = W[k]; return a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]); };
export const detik = g => { let k = 1; while (k < W.length - 1 && W[k][0] < g) k++; const a = W[k - 1], b = W[k]; return a[1] + (g - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lin = (g, a, b) => clamp((g - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
export const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, keluar = v => 1 - Math.pow(1 - clamp(v), 3), masuk = v => Math.pow(clamp(v), 3), lentur = (v, o = 1.4) => { v = clamp(v) - 1; return 1 + (o + 1) * v * v * v + o * v * v; };
export const E = (g, a, b) => ease(lin(g, a, b));
export const acak = n => { let t = (n * 2654435761 >>> 0) + 0x6d2b79f5 | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- aset ----------
const G = new Map(); let ambil = p => G.get(p);
export const muat = p => G.get(p) || (G.set(p, new Promise((ok, no) => { const i = new Image(); i.onload = () => { G.set(p, i); ok(i); }; i.onerror = () => no(new Error('gagal ' + p)); i.src = atur.akar + p; })), G.get(p));
export async function muatSemua() {
  const L = []; for (const b in man.bg) man.bg[b].layers.forEach(l => L.push(`bg/${b}_${l}.png`)); for (const c in man.chars) for (const f of man.chars[c].fits) L.push(`characters/${c}/sprite_${f}.png`);
  await Promise.all(L.map(muat));
}
export const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const besar = new Map(); let pakai = 0;
// Salinan yang sudah diperbesar s kali. Yang lama tidak dipakai dibuang supaya memori tidak penuh.
let isiMemori = 0, BATAS = 3.5e8;
export const atur = { akar: '/assets/', lagu: true, en: false, gerbang: null, mutu: 'high', nama: s => s }; // lagu: judul lagu ikut tampil; gerbang: letak Yuer saat adegan permainan bersambung ke penutup
export function siapkanLayar(k, batas, gambar) { if (k !== K) { for (const e of besar.values()) e.c.width = 0; besar.clear(); isiMemori = 0; } K = k; BATAS = batas; ambil = gambar; }
export function kosongkan() { for (const e of besar.values()) e.c.width = 0; besar.clear(); isiMemori = 0; }
const ukuran = v => v > 7.5 && atur.lagu ? 12 : K >= 6 || v > 4.6 ? 6 : 4;
function naik(key, buat) {
  let e = besar.get(key); if (!e) { e = { c: buat(), n: 0 }; e.b = e.c.width * e.c.height * 4; besar.set(key, e); isiMemori += e.b; e.n = ++pakai; if (isiMemori > BATAS) for (const [k, q] of [...besar].sort((a, b) => a[1].n - b[1].n)) { if (isiMemori < BATAS * .7 || k === key) break; isiMemori -= q.b; q.c.width = 0; besar.delete(k); } }
  e.n = ++pakai; return e.c;
}
const kali = (im, sx, sy, w, h, s) => { const c = kanvas(w * s, h * s), o = c.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(im, sx, sy, w, h, 0, 0, w * s, h * s); return c; };

// ---------- tokoh kecil ----------
const GRUP = {}; man.sprite.frames.forEach((f, i) => (GRUP[f.slice(0, -1)] ||= []).push(i));
export const fit = (id, f) => man.chars[id].fits.includes(f) ? f : man.chars[id].fits[0];
const LAJU = { talk: .5, laugh: .75, sitlaugh: .75, cheer: .5, wave: .5, work: .4, cry: .5 }; // pergantian gambar per kotak lagu
// Langkah kaki jatuh di ketukan: satu putaran jalan = 4 kotak (dua langkah), lari = 3 kotak.
function bingkai(a, g) {
  let n = a.anim || 'idle'; const ph = a.ph ?? (a.id.charCodeAt(0) * 7 + a.id.length * 3) % 11;
  if (n === 'walk') return GRUP.walk[Math.floor((((g + (a.ph || 0)) / 4 % 1) + 1) % 1 * 8)]; if (n === 'run') return GRUP.run[Math.floor((((g + (a.ph || 0)) / 3 % 1) + 1) % 1 * 8)];
  if (n === 'idle' && (g + ph * 5) % 23 < .8) n = 'blink'; const q = GRUP[n] || GRUP.idle; return q[Math.floor((g + ph) * (LAJU[n] || .22)) % q.length];
}
export const JALAN = 7.8, LARI = 16.6; // piksel seni per kotak, pas dengan langkahnya
/** Jalan dari x0 ke x1 mulai kotak g0: mengembalikan bagian aktor {x, dir, anim}. */
export const jalan = (g, g0, x0, x1, o = {}) => { const v = o.lari ? LARI : o.v || JALAN, d = Math.abs(x1 - x0), t = (g - g0) * v, s = Math.sign(x1 - x0); if (t <= 0) return { x: x0, dir: o.awal ?? s, anim: o.sebelum || 'idle' }; if (t >= d) return { x: x1, dir: o.arah ?? s, anim: o.lalu || 'idle' }; return { x: x0 + s * t, dir: s, anim: o.lari ? 'run' : 'walk' }; };

// ---------- tokoh besar (kerangka gambar game, lengannya digerakkan per gambar) ----------
const angka = ['n', 'f'];
function campurPose(p, q, k) { const a = POSE[p], b = POSE[q], r = { ...(k > .5 ? b : a) }; if (a.cross || b.cross) return r; for (const s of angka) r[s] = a[s].map((v, i) => mix(v, b[s][i], k)); r.lean = mix(a.lean || 0, b.lean || 0, k); r.wide = undefined; return r; }
/** big(id, {fit, pose:'a' | ['a','b',k], expr, kedip, mulut, lean}) -> kanvas 120x182 yang sudah diperbesar. */
export function big(id, p = {}, s = 6) {
  const f = p.fit || (C[id].kid ? 'sd' : 'smp'), P = Array.isArray(p.pose) ? p.pose : [p.pose || 'idle', p.pose || 'idle', 0], k = Math.round(clamp(P[2], -.2, 1.2) * 40) / 40, ld = Math.round((p.lean || 0) * 2) / 2, ex = p.expr || 'neutral', mu = p.mulut || '', kd = p.kedip ? 1 : 0;
  return naik(`B|${id}|${f}|${P[0]}|${P[1]}|${k}|${ld}|${ex}|${mu}|${kd}|${s}`, () => {
    const q = k === 0 ? { ...POSE[P[0]] } : campurPose(P[0], P[1], k); if (ld) q.lean = (q.lean || 0) + ld; for (const n of angka) if (q[n]) q[n] = q[n].map(v => Math.round(v * 2) / 2); if (q.lean) q.lean = Math.round(q.lean); POSE._gerak = q;
    const e = { ...EXPR[ex] }; if (kd && !['happy', 'shut'].includes(e.e)) e.e = 'shut'; if (mu) e.m = mu; EXPR._wajah = e;
    const im = drawBig(C[id], { fit: f, pose: '_gerak', expr: '_wajah' }), c = kanvas(BW, BH); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.d), BW, BH), 0, 0); return kali(c, 0, 0, BW, BH, s);
  });
}
export const bicara = g => [undefined, 'open', 'small', 'open', 'o', undefined][Math.floor(g * 1.1) % 6];
export const kedip = (g, n = 0) => ((g + n * 5.3) % 17) < .7;

// ---------- menggambar ----------
export let o = null; export const pakaiKanvas = c => { o = c; };
const tumpuk = [];
let mentah = false; // foto di game digambar langsung dari gambar kecilnya, tanpa salinan besar
/** Gambar diam yang dibuat sekali lalu disimpan. Tanpa ini, tiap foto di meja digambar ulang setiap saat dan gamenya tersendat. */
export const simpan = (nama, fn) => naik(`F|${nama}|${K}`, () => { const m = mentah; mentah = !atur.lagu; try { const a = fn(), c = kanvas(a.width, a.height); c.getContext('2d').drawImage(a, 0, 0); return c; } finally { mentah = m; } });
/** Menggambar fn ke kanvas lain sebesar w x h piksel seni (untuk foto, layar, belahan layar). */
const studio = []; export function ke(w, h, fn, s = K) { const n = tumpuk.length, a = studio[n] ||= kanvas(1, 1), b = a.getContext('2d'); const W = Math.round(w * s), H = Math.round(h * s); if (a.width !== W || a.height !== H) { a.width = W; a.height = H; } else { b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); } tumpuk.push(o); o = b; b.imageSmoothingEnabled = true; b.imageSmoothingQuality = atur.mutu; b.save(); fn(); b.restore(); o = tumpuk.pop(); return a; }
const TINT = { morning: ['#ffe2c0', .45], dusk: ['#ffb184', .6], night: ['#5d6bb0', .62], gray: ['#a9b6c8', .6], sad: ['#8d9bbd', .7], warm: ['#ffdca8', .5], memory: ['#f3d7a6', .65], dim: ['#4a4a78', .7] };
export const isi = (c, a = 1) => { o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = clamp(a); o.fillStyle = c; o.fillRect(0, 0, o.canvas.width, o.canvas.height); o.restore(); };
export const warnai = (t, a = 1) => { const q = typeof t === 'string' ? TINT[t] : t; if (!q) return; o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'multiply'; o.globalAlpha = q[1] * a; o.fillStyle = q[0]; o.fillRect(0, 0, o.canvas.width, o.canvas.height); o.restore(); };

/** Dunia game. x,y = titik dunia di tengah gambar, z = perbesaran. */
export function dunia(g, d) {
  const z = d.z || 1, w = d.w || VW, h = d.h || VH, B = man.bg[d.bg], top = B.top || 0, m = w / z / 2, x = d.bebas ? d.x : B.w <= m * 2 ? B.w / 2 : clamp(d.x ?? B.w / 2, m, B.w - m), y = Math.max(d.y ?? 90, h / 2 / z - top), s = ukuran(K * z), D = d.skala || K;
  o.save(); o.imageSmoothingEnabled = !mentah; o.imageSmoothingQuality = atur.mutu; o.fillStyle = INK; o.fillRect(0, 0, w * D, h * D); o.setTransform(D * z, 0, 0, D * z, (w / 2 - x * z) * D, (h / 2 - y * z) * D);
  const L = x - m, Lb = w / z;
  const lapis = (l, par = 1, dx = 0) => { const p = `bg/${d.bg}_${l}.png`, im = ambil(p), c = mentah ? im : im.width * im.height * s * s > 8e6 ? null : naik(`L|${p}|${s}`, () => kali(im, 0, 0, im.width, im.height, s)), X = L * (1 - par) + dx; if (c) o.drawImage(c, X, -top, im.width, im.height); else { // latar panjang dipotong per bagian
      const u = 320; for (let a = Math.max(0, Math.floor((L - X - 2) / u)) * u; a < Math.min(im.width, L - X + Lb + 2); a += u) { const q = Math.min(u + 1, im.width - a); o.drawImage(naik(`L|${p}|${s}|${a}`, () => kali(im, a, 0, q, im.height, s)), X + a, -top, q, im.height); } } };
  if (d.bg === 'bus') { const im = ambil('bg/scenery_back.png'), c = mentah ? im : naik(`L|scn|${s}`, () => kali(im, 0, 0, im.width, im.height, s)), q = ((d.gulir || 0) % 640 + 640) % 640; for (let a = -640 - q; a < B.w; a += 640) if (a + 640 > L) o.drawImage(c, a, -10, 640.1, 180); }
  if (B.layers.includes('far')) lapis('far', .45); lapis('back'); d.belakang?.(g);
  const A = (d.a || []).filter(Boolean).map(a => ({ y: 146, dir: 1, fit: d.fit || 'smp', anim: a.seat ? 'sit' : 'idle', ...a })).sort((p, q) => p.y - q.y);
  const satu = a => { const im = ambil(`characters/${a.id}/sprite_${fit(a.id, a.fit)}.png`), f = a.f ?? bingkai(a, g), c = mentah ? kali(im, f % 10 * 48, (f / 10 | 0) * 72, 48, 72, 1) : naik(`S|${a.id}|${fit(a.id, a.fit)}|${f}|${s}`, () => kali(im, f % 10 * 48, (f / 10 | 0) * 72, 48, 72, s)), hop = a.hop !== undefined ? Math.sin(clamp((g - a.hop) / 1.6) * Math.PI) * 6 : 0, Y = a.y - 70 - hop - (a.naik || 0);
    if (a.x < L - 40 || a.x > L + Lb + 40) return; if (a.alpha !== undefined) o.globalAlpha = a.alpha; if (!a.seat) { o.fillStyle = 'rgba(20,14,34,.28)'; o.fillRect(a.x - 8, a.y, 17, 1); o.fillRect(a.x - 10, a.y + 1, 21, 1); o.fillRect(a.x - 7, a.y + 2, 15, 1); }
    if (a.dir < 0) { o.save(); o.translate(a.x + 24, Y); o.scale(-1, 1); o.drawImage(c, 0, 0, 48, 72); o.restore(); } else o.drawImage(c, a.x - 24, Y, 48, 72); o.globalAlpha = 1; };
  A.filter(a => a.behind).forEach(satu); if (B.layers.includes('front')) lapis('front'); A.filter(a => !a.behind).forEach(satu); d.depan?.(g);
  for (const f of (d.fx || '').split(',').filter(Boolean)) butir(f, g, L, Lb); if (B.layers.includes('fg') && !d.tanpaTiang) lapis('fg', 1.25, 0);
  for (const a of A) if (a.emo) emosi(a.emo[0], a.x + a.dir * 4, a.y - (a.seat ? 64 : 74), g - a.emo[1]);
  o.restore(); if (d.tint) warnai(d.tint, d.tintA);
}
// Hujan, kelopak, daun, kertas: letaknya fungsi waktu, jadi gerakannya menerus.
function butir(k, g, L, Lb) {
  const t = detik(g), S = { rain: [150, -40, 300], petals: [26, -18, 18], leaves: [12, -20, 20], confetti: [70, 2, 30], dust: [16, 3, -2] }[k], W = Lb + 60, C = { petals: ['#f7bccb', '#e288a4'], leaves: ['#74b765', '#f29a45'], confetti: ['#d8524a', '#f2c14b', '#5aa9e6', '#8fd17a', '#f2a6b5'] }[k];
  for (let i = 0; i < S[0]; i++) { const r = acak(i + k.length * 991), r2 = acak(i * 7 + 13), H = k === 'rain' ? 132 + r2 * 40 : 200, sp = S[2] * (.8 + r2 * .4), life = H / Math.abs(sp), n = Math.floor(t / life + r), p = t / life + r - n, x0 = acak(i * 31 + n * 17 + k.length) * W, wx = x0 + S[1] * p * life + (k === 'rain' ? 0 : Math.sin(t * 1.3 + i) * 5);
    const x = L - 30 + ((wx - L) % W + W) % W, y = S[2] < 0 ? 40 + r2 * 90 - p * 8 : p * H - 4;
    if (k === 'rain') { o.fillStyle = '#cfe3ef'; o.globalAlpha = .6; if (p > .97) o.fillRect(x - 1, H - 4, 3, 1); else o.fillRect(x, y, 1, 5); } else if (k === 'dust') { o.fillStyle = '#fff6d8'; o.globalAlpha = .6 * Math.sin(p * Math.PI); o.fillRect(x, y, 1, 1); } else { o.fillStyle = C[i % C.length]; const s = Math.sin(t * 5 + i * 2) > 0; o.fillRect(x, y, s ? 3 : 2, s ? 1 : 2); } } o.globalAlpha = 1;
}
const EM = { '!': ['.rr.', '.rr.', '.rr.', '.rr.', '....', '.rr.'], '?': ['.bbb.', 'b..bb', '...bb', '..bb.', '.....', '..bb.'], '...': ['.......', '.......', '.......', 'k.kk.kk', 'k.kk.kk', '.......'], heart: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], sweat: ['..b..', '..b..', '.bbb.', 'bbbbb', 'bbbbb', '.bbb.'], laugh: ['.k...k.', 'k.k.k.k', '.......', 'k.....k', 'kkkkkkk', '.kkkkk.'], note: ['..kkkk', '..k..k', '..k..k', '..k..k', 'kkk.kk', 'kk..kk'], light: ['.yyy.', 'yyyyy', 'yyyyy', '.yyy.', '.kkk.', '..k..'] }, EC = { r: '#e0475b', b: '#3f86d1', k: '#2a2530', y: '#f2c14b' };
function emosi(k, x, y, t) { if (t < 0 || t > 9) return; const r = EM[k], w = r[0].length + 6, h = 12, s = t < 8 ? lentur(t / 1.4) : 1 - masuk(t - 8), X = -(w >> 1); o.save(); o.translate(x, y); o.scale(s, s); o.fillStyle = INK; o.fillRect(X - 1, -h, w + 2, h); o.fillRect(X, -h - 1, w, h + 2); o.fillRect(-1, 0, 3, 3); o.fillStyle = '#fffdf6'; o.fillRect(X, -h, w, h); o.fillRect(0, 0, 1, 2); r.forEach((q, j) => [...q].forEach((c, i) => { if (EC[c]) { o.fillStyle = EC[c]; o.fillRect(X + 3 + i, -h + 3 + j, 1, 1); } })); o.restore(); }

/** Tokoh besar di gambar. x = tengah badan, y = bawah gambar pada baris `sampai` badannya (112 = sebatas pinggang). */
export function orang(g, id, x, p = {}) {
  const z = p.z || 1, s = ukuran(z * (p.skala || K)), c = big(id, { kedip: kedip(g, id.length + id.charCodeAt(1)), ...p }, s), nafas = p.diam ? 0 : Math.sin(detik(g) * 2.1 + id.length) * .6, y = (p.y ?? VH) - (p.sampai ?? 112) * z + nafas + (p.dy || 0), D = p.skala || K;
  o.save(); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = atur.mutu; o.setTransform(D, 0, 0, D, 0, 0); o.globalAlpha = p.alpha ?? 1; o.translate(x, y); o.scale((p.dir < 0 ? -1 : 1) * z, z); o.drawImage(c, -62, 0, BW, BH); o.restore();
}
/** Huruf piksel. besar = ukuran satu piksel huruf dalam piksel seni. */
const pas = v => Math.round(v * K) / K; // semua tepi huruf jatuh di piksel layar, jadi tidak ada garis tipis di dalamnya
export function huruf(s, x, y, b, c, { rata = 0, muncul = () => 0, bayang } = {}) { b = pas(b); const L = lebarHuruf(s) * b, X = pas(x - L * rata), Y = pas(y), n = i => { const v = muncul(i); return v === null ? null : pas(v); }, d = pas(b * .75); o.save(); o.setTransform(K, 0, 0, K, 0, 0); if (bayang) { o.fillStyle = bayang; tulisHuruf(o, s, X + d, Y + d, b, n); } o.fillStyle = c; tulisHuruf(o, s, X, Y, b, n); o.restore(); return L; }
export { pas };
export const teks = (s, x, y, u, c, o2 = {}) => { o.save(); o.setTransform(o2.skala || K, 0, 0, o2.skala || K, 0, 0); o.font = `${o2.tebal || 650} ${u}px ${FONT}`; o.textAlign = o2.rata || 'left'; o.textBaseline = 'alphabetic'; o.globalAlpha = o2.alpha ?? 1; o.fillStyle = c; o.fillText(s, x, y); o.restore(); };
export const kotakIsi = (x, y, w, h, c, a = 1) => { o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.globalAlpha = a; o.fillStyle = c; o.fillRect(x, y, w, h); o.restore(); };
/** Menempel kanvas c (piksel layar) dengan pusat di x,y piksel seni. */
export const tempel = (c, x, y, w, h, { putar = 0, skala = 1, alpha = 1 } = {}) => { o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = atur.mutu; o.globalAlpha = alpha; o.translate(x, y); o.rotate(putar); o.scale(skala, skala); o.drawImage(c, -w / 2, -h / 2, w, h); o.restore(); };
export const potong = (x, y, w, h, fn) => { o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.beginPath(); o.rect(x, y, w, h); o.clip(); fn(); o.restore(); };
