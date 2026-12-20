// Tiga teks filosofi, lalu 25 karakter diperkenalkan mengikuti babak dan ketukan lagu kredit.
// Urutan dan adegan kenangannya di kredit/urutan.ts, gambarnya di kredit/panggung.ts.
import { $, clock, input, settings, sleep, t, tr, until } from '../core/core';
import { amb, leadOf, music, prepare, redam, songTime } from '../core/audio';
import { CAST } from '../data/cast';
import { VH, VW, fitOf, load, pic, spriteP, type World } from '../game/world';
import { ADEGAN, NAMA, TAMAT, USAI, ease, kamera, kotak, outExpo, pasang, penuh, siap, warna } from './kredit/urutan';
import { AWAL, BUKA, bersih, gambarkan, gelap, kenalkan, lepas, mulaiBaru, siapkan, tetap } from './kredit/panggung';
import closing from '../story/TEKS-PENUTUP.txt?raw';
import type { UI } from './ui';
import type { Pair } from '../story/parser';

// Isi ketiga teks ada di src/story/TEKS-PENUTUP.txt supaya mudah diedit.
export const PHILOSOPHY: Pair[] = closing.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => { const i = l.indexOf('||'); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 2).trim()]; });

export async function ending(w: World, ui: UI, story: boolean, lepasFilm: () => void = () => { }) {
  const el = $(`<div class="credits ${story ? '' : 'menuc'}"><canvas class="foto" width="${VW * 4}" height="${VH * 4}"></canvas><div class="phil"><p></p></div><div class="satu"><h2></h2></div><div class="song"><b><i>${t('songTitle')}</i></b></div><div class="fin"><h1><span>The</span> Double-Edged <em>Feelings</em></h1><p></p><p class="lagu">${t('songLabel')}: “${t('songTitle')}”</p><small></small></div><button type="button" class="exit">${t('skipCred')}</button></div>`);
  ui.layer.append(el); const o = (el.querySelector('.foto') as HTMLCanvasElement).getContext('2d')!; let leave = false; (el.querySelector('.exit') as HTMLElement).onclick = () => { leave = true; };
  const ready = prepare('credits'), stop = () => leave;
  try {
    void el.offsetWidth;
    if (story) {
      el.classList.add('dark'); const ph = el.querySelector('.phil') as HTMLElement, p = ph.querySelector('p')!; await sleep(1.6);
      for (const s of PHILOSOPHY) { p.textContent = tr(s); ph.classList.add('show'); await sleep(Math.max(5.5, tr(s).length * .066)); if (s === PHILOSOPHY[PHILOSOPHY.length - 1]) break; ph.classList.remove('show'); await sleep(1.5); }
    }
    // Musik sebelumnya mereda bersama teks terakhir sampai benar-benar hening dan gelap. Gambarnya terbuka lebih dulu, baru lagu kredit masuk, jadi layar tidak pernah hitam saat lagunya sudah berbunyi.
    const reda = story ? 2.6 : 1.2; redam(reda); amb('none'); el.classList.add('hitam'); el.querySelector('.phil')!.classList.remove('show'); await Promise.all([sleep(reda + .2), ready, siap(ADEGAN[0]), siap(ADEGAN[1])]); lepasFilm();
    bersih(o, w); gelap(o); siapkan(ADEGAN[0]); await pasang(w, ADEGAN[0]); ui.openNow(); el.classList.add('mulai', 'tour'); let b = 0; await until(dt => { b += Math.min(dt, .05); bersih(o, w); gelap(o, 1 - ease(b / .8)); return leave || b >= .8; }); bersih(o, w); if (leave) return; music('credits'); const lead = leadOf('credits'); let t0 = clock.time + .05 + lead;
    // Gambar mengikuti posisi lagu yang sedang terdengar, jadi tidak bergeser walau bingkai tersendat atau halaman dijeda.
    const now = () => { const s = songTime('credits'); if (s !== null && clock.rate === 1) { const e = clock.time - t0 - (s - lead); t0 += Math.abs(e) > .12 ? e : e * .06; } const g = kotak(clock.time - t0); if (import.meta.env.DEV) (window as unknown as Record<string, number>).__kotak = g; return g; };
    ui.setCine(false); await tour(w, el, o, now, stop); if (!leave) await final(w, el, o, now, story, stop);
  } finally { if (ui.covered) ui.openNow(); w.hidden = false; el.remove(); }
}
async function malam(w: World) { await w.scene('gate'); w.focus = ''; w.fx.clear(); w.parts = []; w.zoom = .67; w.camX = w.clampX(470); w.tint = 'night'; }

// Adegannya jalan sebentar, lalu membeku dan orang-orangnya dikenalkan satu per satu. Setelah orang terakhir, layarnya terbuka ke adegan berikutnya.
async function tour(w: World, el: HTMLElement, o: CanvasRenderingContext2D, now: () => number, stop: () => boolean) {
  const h2 = el.querySelector('.satu h2')!, song = el.querySelector('.song') as HTMLElement; let n = 0, i = 0, sedia = 0, muat = 0, lakon = 0;
  const ganti = async (k: number) => { muat = k; const a = ADEGAN[k]; await siap(a); if (stop()) return; if (a) { siapkan(a); await pasang(w, a); } else await malam(w); sedia = k; };
  el.classList.add('mulai', 'tour'); mulaiBaru();
  await until(() => {
    if (stop()) return true; const g = now(); let a = ADEGAN[n]; const G = ADEGAN[n + 1]?.g ?? TAMAT;
    // Dunia tidak digambar selama tertutup penuh; sebelum dipotret lagi ia harus tampil dulu satu bingkai.
    const l0 = a.kenal[i - 1], lanjut = a.kenal[i] ? a.kenal[i][0] - AWAL : G, buta = w.hidden; w.hidden = !!l0 && g >= l0[0] - AWAL + BUKA && g < lanjut - 1;
    if (g >= G && sedia > n && !buta) { lepas(o, g); n++; if (n >= ADEGAN.length) return true; a = ADEGAN[n]; i = 0; lakon = 0; void siap(ADEGAN[n + 1]); if (n === ADEGAN.length - 2) CAST.forEach(c => void load(spriteP(c.id, fitOf(c.id, 'smp')))); }
    const K = a.kenal[i]; if (K && muat <= n && !buta && g >= K[0] - AWAL) { kenalkan(o, w, K[1], K[0]); h2.textContent = NAMA.get(K[1])!.full; i++; }
    if (muat <= n) { const A = a.aksi || []; while (lakon < A.length && g - a.g >= A[lakon][0]) A[lakon++][1](w); const l = a.kenal[i - 1]; kamera(w, a, l && g >= l[0] - AWAL + BUKA ? i : Math.max(0, i - 1)); if (g >= penuh(a) && i >= a.kenal.length) void ganti(n + 1); }
    song.classList.toggle('show', g >= 1 && g < 15); if (tetap(o, w, g)) return false;
    bersih(o, w); gambarkan(o, g); return false;
  });
  w.hidden = false; song.classList.remove('show');
}

// Penutup: satu foto dari tiap tokoh jatuh ke langit malam, mengapit judul.
const cetak = new Map<string, HTMLCanvasElement>();
function photo(id: string) {
  const s = pic(spriteP(id, fitOf(id, 'smp'))); let c = cetak.get(id); if (c || !s) return c; c = document.createElement('canvas'); c.width = 25 * 6; c.height = 31 * 6; const o = c.getContext('2d')!; o.scale(6, 6); o.imageSmoothingEnabled = false;
  o.fillStyle = '#fff8ea'; o.fillRect(0, 0, 25, 31); o.fillStyle = warna(id); o.fillRect(2, 2, 21, 23); o.drawImage(s, 13, fitOf(id, 'smp') === 'smp' ? 6 : 13, 21, 23, 2, 2, 21, 23); cetak.set(id, c); return c;
}
// Foto mendarat satu per satu tiap setengah ketuk, judul jatuh di awal kalimat terakhir lagu.
const FOTO = 676, JUDUL = 704;
async function final(w: World, el: HTMLElement, o: CanvasRenderingContext2D, now: () => number, story: boolean, stop: () => boolean) {
  const f = el.querySelector('.fin') as HTMLElement, still = settings.reduce; f.querySelector('p')!.textContent = t('thanks'); f.querySelector('small')!.textContent = t('basedOn'); let T = 0, calm = false, habis = 0;
  await until(dt => {
    T += dt; const g = now(); if (!habis && g >= USAI) habis = T; bersih(o, w); o.globalAlpha = .5 * ease((g - JUDUL + 3) / 8); o.fillStyle = '#12132a'; o.fillRect(0, 0, VW, VH); o.globalAlpha = 1;
    gambarkan(o, g); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high';
    CAST.forEach((c, i) => {
      const top = i % 2 === 0, k = i >> 1, cnt = top ? 12 : 11, u = g - FOTO - i, e = still ? +(u > 0) : outExpo(u / 5), im = photo(c.id); if (u <= 0 || !im) return;
      // Ditaruh satu per satu di ketukan, lalu diam.
      const x = 173 - cnt * 13 + k * 26, y = (top ? 20.5 : 159.5) + (1 - e) * (top ? -44 : 44);
      o.save(); o.translate(x, y); o.rotate(((i * 37 % 11) - 5) * .011); o.fillStyle = '#080918'; o.globalAlpha = .55; o.fillRect(-11.5, -14.5, 25, 31); o.globalAlpha = 1; o.drawImage(im, -12.5, -15.5, 25, 31); o.restore();
    });
    el.classList.toggle('akhir', g >= TAMAT + BUKA); f.classList.toggle('show', g >= JUDUL); f.classList.toggle('t2', g >= JUDUL + 8); f.classList.toggle('t3', g >= JUDUL + 16);
    if (!calm && habis && T > habis + 4.5) { calm = true; music('ending'); } // biarkan nada terakhir lagu bergema dulu
    if (g >= JUDUL + 16 && !el.classList.contains('done')) { el.classList.add('done'); (el.querySelector('.exit') as HTMLElement).textContent = t('toMenu2'); input.flush(); }
    return stop() || (g > JUDUL + 24 && input.ok()) || (!!habis && T > habis + (story ? 60 : 26));
  });
}
