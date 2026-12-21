// Pemutar adegan sinematik di dalam permainan: kanvas di atas dunia, di bawah dialog. Semua digambar langsung, bukan berkas video.
import { $, Abort, clock, settings, sleep, until } from '../core/core';
import { load, manifest, pic, type World } from '../game/world';
import type { UI } from '../ui/ui';
import { gantiNama } from '../data/nama';

const LAJU = 5.234; // kotak per detik, sama dengan tempo lagu tema
type Alat = typeof import('./cerita') & typeof import('./mesin');
let alat: Promise<Alat> | null = null;
const ambilAlat = () => alat ||= Promise.all([import('./cerita'), import('./mesin')]).then(([a, b]) => ({ ...a, ...b, atur: b.atur }), e => { alat = null; throw e; });
export const siapkanFilm = () => { void ambilAlat().catch(() => { /* dicoba lagi saat dipakai */ }); };
export interface Pilihan { tahan: boolean; v: number; sambung?: boolean; gerbang?: number; tanda: { g: number; f: () => void }[] }

export class Film {
  private c: HTMLCanvasElement | null = null; private g = 0; private akhir = 0; private diam = -1; private m: Alat | null = null; private ke = 0; private k = 4; private mulai = 0;
  constructor(private w: World, private ui: UI) { }
  get buka() { return !!this.c; }
  private async siapkan(dari: number, o: Pilihan) {
    const m = this.m = await ambilAlat(), L: string[] = []; for (const b in manifest.bg) manifest.bg[b].layers.forEach(l => L.push(`bg/${b}_${l}.png`)); for (const c in manifest.chars) for (const f of manifest.chars[c].fits) L.push(`characters/${c}/sprite_${f}.png`);
    if ((await Promise.all(L.map(load))).some(i => !i)) throw new Error('gambar belum lengkap');
    const hp = matchMedia('(pointer: coarse)').matches, k = this.k = Math.max(3, Math.min(hp ? 4 : 6, Math.round(this.w.out.width / 320))); m.siapkanLayar(k, hp ? 9e7 : 1.8e8, pic); m.atur.lagu = false; m.atur.nama = gantiNama; m.atur.mutu = 'low'; m.atur.en = settings.lang === 'en'; m.atur.gerbang = o.gerbang === undefined ? null : { x: o.gerbang, g: dari }; return m;
  }
  /** Menggambar adegannya di luar layar lebih dulu, satu per satu, supaya waktu tayang tidak tersendat. */
  async hangatkan(dari: number, sampai: number, o: Pilihan) {
    if (this.ui.skip || this.c) return; const ini = this.ke;
    try { const m = await this.siapkan(dari, o), c = document.createElement('canvas'); c.width = 320 * this.k; c.height = 180 * this.k; const x = c.getContext('2d')!; for (const g of m.pemanasan(dari, sampai)) { if (ini !== this.ke || this.c) break; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; m.pakaiKanvas(x); m.gambar(g); await new Promise(requestAnimationFrame); } c.width = 0; } catch (e) { console.warn('Pemanasan adegan dilewati:', e); }
  }
  /** Memainkan kotak dari..sampai. Kalau gambarnya gagal disiapkan, cerita tetap lanjut tanpa adegan ini. */
  async main(dari: number, sampai: number, o: Pilihan) {
    if (this.ui.skip) { o.tanda.length = 0; if (!o.tahan) this.tutup(); return; }
    const ini = ++this.ke;
    try {
      if (!this.c && this.ui.covered) await this.hangatkan(dari, sampai, o); await this.siapkan(dari, o); const k = this.k; if (ini !== this.ke) throw new Abort('abort');
      this.ui.film = true; const baru = !this.c; if (!this.c) { const c = this.c = $<HTMLCanvasElement>('<canvas class="film"></canvas>'); c.width = 320 * k; c.height = 180 * k; this.w.out.after(c); }
      this.g = dari; this.akhir = sampai; this.diam = -1; this.w.film = () => this.gambar(); this.gambar();
      if (baru) { this.mulai = clock.time; if (this.ui.covered) this.c.classList.add('ada'); else { void this.c.offsetWidth; this.c.classList.add('ada'); } }
      if (this.ui.covered) await this.ui.reveal();
      await until(dt => { this.g = Math.min(sampai, this.g + dt * LAJU * o.v * (this.ui.fast ? 1.6 : 1)); for (const t of o.tanda) if (this.g >= t.g) { t.g = 1e9; t.f(); } return this.g >= sampai; });
      this.diam = clock.time;
    } catch (e) { if (e instanceof Abort) throw e; console.warn('Adegan sinematik dilewati:', e); this.buang(); if (this.ui.covered) await this.ui.reveal(); return; }
    if (!o.tahan) await this.redup();
  }
  /** Hasilnya true kalau kanvas ini sudah menutup penuh, jadi dunia di baliknya tidak perlu digambar. */
  private gambar() {
    const m = this.m, c = this.c; if (!m || !c) return false; const o = c.getContext('2d')!; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.imageSmoothingQuality = 'low'; m.pakaiKanvas(o);
    try { if (this.diam < 0) m.gambar(this.g); else m.tahan(this.akhir + (clock.time - this.diam) * LAJU, this.akhir); } catch (e) { console.warn('Gambar sinematik gagal:', e); this.buang(); return false; }
    return c.classList.contains('ada') && clock.time - this.mulai > .5;
  }
  async redup() { if (!this.c) return; this.c.classList.remove('ada'); await sleep(.4); this.buang(); }
  private buang() { this.c?.remove(); this.c = null; this.ui.film = false; this.w.film = null; this.m?.kosongkan(); }
  tutup() { this.ke++; this.buang(); }
}
