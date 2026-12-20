// Pergantian hari di kamar: matahari terbenam, Yuer tidur, lembar kalender disobek, lalu pagi lagi.
import { clock, settings, sleep, t, until } from '../core/core';
import { sfx } from '../core/audio';
import { VW, loadBg, pic, spriteP, type Actor, type World } from '../game/world';
import { lebarHuruf, tulisHuruf } from './kredit/huruf';

type O = CanvasRenderingContext2D;
const INK = '#17111f', halus = (v: number) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
const ANGKA: Record<string, string[]> = { 1: ['.##.', '###.', '.##.', '.##.', '.##.', '.##.', '####'], 2: ['.###.', '##.##', '...##', '..##.', '.##..', '##...', '#####'], 3: ['####.', '...##', '...##', '.###.', '...##', '...##', '####.'] };
// Cahaya kamar sepanjang waktu: [detik, gambar kamar, warna, kuat].
const W: [number, string, number[], number][] = [[0, 'room_day', [255, 226, 192], .45], [1.5, 'room_dusk', [255, 177, 132], .6], [3.1, 'room_night', [93, 107, 176], .66], [4.9, 'room_night', [93, 107, 176], .66], [6.3, 'room_day', [255, 226, 192], .45]];

function lembar(c: O, x: number, y: number, n: string) { // satu lembar kalender, titik asal di tengah atas
  c.fillStyle = INK; c.fillRect(x - 33, y, 66, 72); c.fillStyle = '#fff8ea'; c.fillRect(x - 32, y + 1, 64, 70); c.fillStyle = '#d8ccb6'; c.fillRect(x - 32, y + 68, 64, 3); c.fillStyle = '#d5473f'; c.fillRect(x - 32, y + 1, 64, 18);
  c.fillStyle = '#fff8ea'; const h = t('calDay'); tulisHuruf(c, h, x - lebarHuruf(h) * .75, y + 7, 1.5); const g = ANGKA[n] || ANGKA[1], w = g[0].length * 5; c.fillStyle = INK; g.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') c.fillRect(Math.round(x - w / 2) + i * 5, y + 26 + j * 5, 5, 5); }));
}
export async function gantiHari(w: World, dari: string, ke: string, lewat: boolean, tekan: () => boolean) {
  const y = w.actors.get('yuer'); if (!y || lewat) return; await Promise.all(['room_dusk', 'room_night'].map(loadBg)); const kursi = { x: y.x, y: y.y }, tint = w.tint, gambar = (b: string) => pic(`bg/${b}_back.png`); let T = 0; const lewati = () => tekan() && T > .5; let sobek = false, bangun = false;
  const fase = () => { let i = 0; while (i < W.length - 2 && T >= W[i + 1][0]) i++; const a = W[i], b = W[i + 1]; return { a, b, k: halus((T - a[0]) / (b[0] - a[0])) }; };
  w.tint = 'none'; w.hook = (c, cx, cy) => {
    const { a, b, k } = fase(), X = Math.round(-cx * 4) / 4, Y = Math.round(-cy * 4) / 4; for (const [n, al] of [[a[1], 1], [b[1], k]] as const) { const i = gambar(n); if (i && al > 0) { c.globalAlpha = al; c.drawImage(i, X, Y); } } c.globalAlpha = 1;
    // Jarum jam dinding berputar cepat.
    const p = T * 5.2; c.fillStyle = '#fffdf6'; c.fillRect(X + 246, Y + 32, 9, 9); c.fillStyle = INK; for (const [r, s] of [[4, p], [3, p / 12 + 2]]) for (let q = 0; q <= r; q++) c.fillRect(X + 250 + Math.round(Math.sin(s) * q), Y + 36 - Math.round(Math.cos(s) * q), 1, 1);
    if (T > 3 && !bangun) { const s = pic(spriteP('yuer', y.fit)), naik = Math.sin(clock.time * 2.4) > 0 ? 1 : 0; if (s) { c.save(); c.beginPath(); c.rect(X + 12, Y + 60, 36, 41); c.clip(); c.translate(X + 18, Y + 109); c.rotate(-Math.PI / 2); const f = 41; c.drawImage(s, f % 10 * 48, Math.floor(f / 10) * 72, 48, 34, -8, 0, 48, 34); c.restore(); } [[INK, 45, 89, 50, 12], [INK, 95, 92, 8, 9], ['#3f6d9b', 46, 90, 48, 12], ['#3f6d9b', 94, 93, 8, 9]].forEach(([q, x, v, l, h]) => { c.fillStyle = q as string; c.fillRect(X + +x, Y + +v - naik, +l, +h + naik); }); }
    if (y.alpha !== 0) w.drawActor(c, y, cx, cy);
    const m = a[2].map((v, j) => Math.round(v + (b[2][j] - v) * k)); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a[3] + (b[3] - a[3]) * k; c.fillStyle = `rgb(${m.join()})`; c.fillRect(0, 0, VW + 1, 181); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    // Kalender turun, lembar hari lama disobek dan jatuh.
    const v = settings.reduce ? +(T > 3.3 && T < 6.6) : T < 5 ? halus((T - 3.2) / .5) : 1 - halus((T - 6.2) / .45); if (v > 0) {
      const ky = Math.round((-84 + 128 * v) * 4) / 4, kx = VW / 2 + 8; c.fillStyle = INK; c.fillRect(kx - 35, ky + 3, 72, 75); lembar(c, kx, ky + 2, ke); const s = T - 4.3;
      if (s < 1.6) { c.save(); if (s > 0) { if (settings.reduce) c.globalAlpha = Math.max(0, 1 - s * 2); else { const q = Math.min(1, s / .35); c.translate(kx - 32, ky); c.rotate(.16 * halus(q) + s * s * .5); c.translate(-(kx - 32) + s * s * 34, -ky + s * s * 130 - q * 3); } } if (c.globalAlpha > 0) lembar(c, kx, ky, dari); c.restore(); }
      c.fillStyle = INK; c.fillRect(kx - 35, ky - 4, 70, 8); c.fillStyle = '#8d6146'; c.fillRect(kx - 34, ky - 3, 68, 6); for (const q of [-18, 16]) { c.fillStyle = '#d9dde6'; c.fillRect(kx + q, ky - 6, 3, 12); }
    }
  };
  const selesai = (a: Actor) => { a.tgt = null; a.run = false; a.alpha = 1; a.x = kursi.x; a.y = kursi.y; a.dir = 1; a.seat = true; a.anim = 'sit'; };
  try {
    await sleep(.35); y.seat = false; y.y = 132; y.anim = 'idle'; void w.walk('yuer', 96).catch(() => { /* adegan dihentikan */ }); 
    await until(dt => {
      T += dt; if (T > 3 && !bangun && !w.emotes.length) { y.alpha = 0; y.tgt = null; y.x = 34; y.y = 160; y.dir = 1; w.emotes.push({ who: 'yuer', k: 'zz', t: 0 }); } if (T > 4.3 && !sobek) { sobek = true; sfx('paper'); }
      if (T > 6.5 && !bangun) { bangun = true; w.emotes = []; y.alpha = 1; y.x = 98; y.y = 132; y.seat = false; void w.walk('yuer', kursi.x, true).catch(() => { /* adegan dihentikan */ }); } return lewati() || (bangun && y.tgt === null);
    });
  } finally { selesai(y); w.emotes = w.emotes.filter(e => e.who !== 'yuer'); w.hook = null; w.bg = 'room_day'; w.tint = tint; }
}
