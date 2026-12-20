// Dunia 2D: aktor, kamera, efek, dan render pada grid piksel 320x180.
import man from '../data/assets.json';
import { clock, settings, sleep, until } from '../core/core';
import { sfx } from '../core/audio';

type Bg = { w: number; h: number; layers: string[]; top?: number };
const M = man as unknown as { sprite: { w: number; h: number; frames: string[] }; portrait: { w: number; h: number; expr: string[] }; credits: { w: number; h: number }; chars: Record<string, { n?: number; g?: string; npc?: boolean; color: string; fits: string[] }>; bg: Record<string, Bg> };
export const manifest = M;
export const VW = 320, VH = 180, FOOT = 146;

// ---------- pemuat aset ----------
// Gambar yang gagal dimuat dicoba ulang, bukan dianggap hilang selamanya.
const imgs = new Map<string, Promise<HTMLImageElement | null>>(), ready = new Map<string, HTMLImageElement>(), failed = new Map<string, number>();
const fetchOnce = (p: string, n: number) => new Promise<HTMLImageElement | null>(ok => { const i = new Image(), end = (r: HTMLImageElement | null) => { clearTimeout(to); i.onload = i.onerror = null; ok(r); }, to = setTimeout(() => end(null), 8000); i.onload = () => end(i); i.onerror = () => end(null); i.src = 'assets/' + p + (n ? `?ulang=${n}` : ''); });
export function load(p: string): Promise<HTMLImageElement | null> {
  let q = imgs.get(p); if (q) return q;
  q = (async () => { for (let n = 0; n < 3; n++) { if (n) await new Promise(r => setTimeout(r, 300 * n)); const i = await fetchOnce(p, n); if (i) { ready.set(p, i); failed.delete(p); return i; } } console.warn('Aset gagal dimuat:', p); failed.set(p, performance.now()); imgs.delete(p); return null; })(); imgs.set(p, q); return q;
}
export const pic = (p: string) => { const i = ready.get(p); if (i) return i; if (performance.now() - (failed.get(p) ?? -1e9) > 4000) void load(p); return null; };
// Adegan tidak boleh tertahan di layar gelap karena satu gambar lambat.
const soon = <T>(q: Promise<T>, ms: number) => Promise.race([q, new Promise<null>(r => setTimeout(() => r(null), ms))]);
// Semua gambar diunduh sejak awal (sekitar 2,5 MB), jadi permainan tetap utuh walau koneksi terputus.
export async function loadAll() {
  const L: string[] = []; for (const b in M.bg) M.bg[b].layers.forEach(l => L.push(`bg/${b}_${l}.png`)); for (const c in M.chars) { if (!M.chars[c].npc) L.push(`characters/${c}/credits.png`); for (const f of M.chars[c].fits) L.push(`characters/${c}/sprite_${f}.png`, `characters/${c}/portrait_${f}.png`); }
  await Promise.all(Array.from({ length: 6 }, async () => { for (let p = L.shift(); p; p = L.shift()) await load(p); }));
}
export const portraitReady = (id: string, fit: string) => ready.has(portraitP(id, fit)) ? null : soon(load(portraitP(id, fit)), 1500);
export const fitOf = (id: string, f: string) => { const c = M.chars[id]; return c?.fits.includes(f) ? f : c?.fits[0] || 'smp'; };
export const spriteP = (id: string, f: string) => `characters/${id}/sprite_${fitOf(id, f)}.png`;
export const portraitP = (id: string, f: string) => `characters/${id}/portrait_${fitOf(id, f)}.png`;
export const loadBg = (id: string) => Promise.all((M.bg[id]?.layers || []).map(l => load(`bg/${id}_${l}.png`)));

// ---------- animasi ----------
const GROUP: Record<string, number[]> = {}; M.sprite.frames.forEach((f, i) => { (GROUP[f.slice(0, -1)] ||= []).push(i); });
export const ANIMS = Object.keys(GROUP);
const FPS: Record<string, number> = { walk: 12, run: 15, talk: 2.6, laugh: 4, sitlaugh: 4, cheer: 3.2, wave: 3, work: 2 };
export interface Actor { id: string; x: number; y: number; dir: 1 | -1; anim: string; fit: string; behind: boolean; tgt: number | null; run: boolean; talk: number; hop: number; blink: number; ph: number; pace?: [number, number]; pt: number; after?: string; seat?: boolean; alpha: number; mv?: boolean }
export interface Emote { who: string; k: string; t: number }

export class World {
  out: HTMLCanvasElement; ox: CanvasRenderingContext2D; buf = document.createElement('canvas'); bx: CanvasRenderingContext2D;
  bg = ''; bgw = VW; top = 0; actors = new Map<string, Actor>(); follow = ''; camX = 160; camT: { a: number; b: number; t: number; d: number } | null = null; focus = 'yuer';
  zoom = 1; zoomT: { a: number; b: number; t: number; d: number } | null = null; tint = 'none'; tintA = 1; fx = new Set<string>(); parts: { x: number; y: number; vx: number; vy: number; k: string; l: number; c: string }[] = []; emotes: Emote[] = [];
  portrait: { id: string; expr: string; fit: string; side: 1 | -1; t: number; dim: boolean } | null = null; scroll = 0; scrollV = 0; shake = 0; hook: ((c: CanvasRenderingContext2D, cx: number, cy: number) => void) | null = null; film: (() => boolean) | null = null; marks: { x: number; y: number; hot: boolean; talk: boolean; done: boolean }[] = []; stepT = 0; hidden = false; cut: { id: string; expr: string; fit: string; t: number; d: number } | null = null; private px = 0; private q = 4; private s = 4;
  constructor(c: HTMLCanvasElement) { this.out = c; this.ox = c.getContext('2d')!; this.bx = this.buf.getContext('2d')!; }
  resize(cssW: number) { const k = Math.max(1, Math.min(8, Math.ceil(cssW * (devicePixelRatio || 1) / VW - .01))); if (this.out.width !== VW * k) { this.out.width = VW * k; this.out.height = VH * k; } }
  async scene(id: string) { await soon(loadBg(id), 5000); this.cut = null; this.bg = id; const b = M.bg[id]; this.bgw = b.w; this.top = b.top || 0; this.actors.clear(); this.emotes = []; this.follow = ''; this.focus = 'yuer'; this.camT = this.zoomT = null; this.zoom = 1; this.camX = this.clampX(this.camX); this.tint = 'none'; this.fx.clear(); this.parts = []; this.marks = []; this.scrollV = 0; this.hook = null; this.portrait = null; }
  async put(id: string, x: number, o: Partial<Actor> = {}) { const fit = fitOf(id, o.fit || 'smp'); await soon(load(spriteP(id, fit)), 3000); const a: Actor = { id, x, y: FOOT, dir: 1, anim: 'idle', behind: false, tgt: null, run: false, talk: 0, hop: 0, blink: Math.random() * 3, ph: Math.random() * 9, pt: 0, alpha: 1, ...o, fit }; this.actors.set(id, a); if (id === 'yuer') this.px = x; if (id === this.focus && !this.camT) this.camX = this.clampX(x); return a; }
  clampX(x: number) { const h = VW / this.zoom / 2; return this.bgw <= h * 2 ? this.bgw / 2 : Math.max(h, Math.min(this.bgw - h, x)); }
  walk(id: string, x: number, run = false, after = 'idle'): Promise<void> { const a = this.actors.get(id); if (!a) return Promise.resolve(); a.tgt = x; a.run = run; a.after = after; a.y = a.seat ? FOOT : a.y; a.seat = false; a.behind = false; return until(() => a.tgt === null || !this.actors.has(id)); }
  cam(x: number, d: number) { this.focus = ''; const c = { a: this.camX, b: this.clampX(x), t: 0, d: Math.max(.01, d) }; this.camT = c; return until(() => this.camT !== c); }
  zoomTo(z: number, d: number) { const c = { a: this.zoom, b: z, t: 0, d: Math.max(.01, d) }; this.zoomT = c; return until(() => this.zoomT !== c); }
  emote(who: string, k: string) { this.emotes = this.emotes.filter(e => e.who !== who); this.emotes.push({ who, k, t: 0 }); const a = this.actors.get(who); if (a && (k === '!' || k === 'laugh')) a.hop = .25; sfx('emote'); return sleep(.55); }
  say(id: string | null) { for (const a of this.actors.values()) a.talk = a.id === id ? 1 : 0; }

  update(dt: number) {
    const ease = (t: number) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    for (const a of this.actors.values()) {
      a.ph += dt; a.blink -= dt; if (a.blink < -.14) a.blink = 1.8 + Math.random() * 3; if (a.hop > 0) a.hop -= dt;
      if (a.tgt !== null) { const s = (a.run ? 92 : 46) * dt, d = a.tgt - a.x; if (Math.abs(d) <= s) { a.x = a.tgt; a.tgt = null; a.anim = a.after || 'idle'; } else { a.dir = d > 0 ? 1 : -1; a.x += Math.sign(d) * s; a.anim = a.run ? 'run' : 'walk'; } }
      else if (a.pace) { a.pt -= dt; if (a.pt <= 0) { if (a.anim === 'walk') { a.anim = 'idle'; a.pt = 1.5 + Math.random() * 3; } else { a.anim = 'walk'; a.dir = Math.random() < .5 ? -1 : 1; a.pt = 1 + Math.random() * 2; } } if (a.anim === 'walk') { a.x += a.dir * 24 * dt; if (a.x < a.pace[0]) { a.x = a.pace[0]; a.dir = 1; } if (a.x > a.pace[1]) { a.x = a.pace[1]; a.dir = -1; } } }
    }
    const p = this.actors.get('yuer');
    // Pengikut menyamakan laju dengan Yuer, jadi tidak tersendat antara jalan dan berhenti.
    const pv = p && dt > 0 ? Math.min(110, Math.abs(p.x - this.px) / dt) : 0; if (p) this.px = p.x;
    if (this.follow && p) this.follow.split(',').forEach((id, i) => { const a = this.actors.get(id); if (!a || a.tgt !== null) return; const g = 30 + i * 28, dir = p.x > a.x ? 1 : -1, gap = Math.abs(p.x - a.x) - g; if (!a.mv && gap > 8) a.mv = true; if (a.mv && ((pv < 4 && gap < 1) || gap < -6)) a.mv = false; if (a.mv) { const v = Math.max(pv > 4 ? 0 : 22, Math.min(118, pv + gap * 2.6)); a.dir = dir; a.x += dir * Math.min(v * dt, pv > 4 ? 99 : Math.max(0, gap)); const n = v > (a.anim === 'run' ? 66 : 80) ? 'run' : 'walk'; if (a.anim !== n) a.anim = n; } else if (a.anim === 'walk' || a.anim === 'run') { a.anim = 'idle'; a.dir = dir; } });
    if (this.camT) { const c = this.camT; c.t += dt; this.camX = c.a + (c.b - c.a) * ease(Math.min(1, c.t / c.d)); if (c.t >= c.d) this.camT = null; }
    else if (this.focus) { const f = this.actors.get(this.focus); if (f) { const tx = this.clampX(f.x + f.dir * 14); this.camX += (tx - this.camX) * (1 - Math.exp(-3.2 * dt)); } }
    if (this.zoomT) { const c = this.zoomT; c.t += dt; this.zoom = c.a + (c.b - c.a) * ease(Math.min(1, c.t / c.d)); if (!this.camT) this.camX = this.clampX(this.camX); if (c.t >= c.d) this.zoomT = null; }
    this.scroll += this.scrollV * dt; if (this.portrait) this.portrait.t += dt; if (this.cut && (this.cut.t += dt) >= this.cut.d) this.cut = null; if (this.shake > 0) this.shake -= dt;
    this.emotes.forEach(e => e.t += dt); this.emotes = this.emotes.filter(e => e.t < 1.7);
    this.particles(dt);
  }
  particles(dt: number) {
    const L = this.camX - 170, f = settings.reduce ? .35 : 1, R = (k: string, r: number, o: () => Partial<(typeof this.parts)[0]>) => { if (this.fx.has(k) && Math.random() < r * dt * f) this.parts.push({ x: L + Math.random() * 340, y: -4, vx: 0, vy: 0, k, l: 9, c: '#fff', ...o() }); };
    for (let i = 0; i < 4; i++) R('rain', 60, () => ({ vx: -40, vy: 300, c: '#cfe3ef' }));
    R('petals', 5, () => ({ vx: -14 - Math.random() * 10, vy: 14 + Math.random() * 8, c: Math.random() < .5 ? '#f7bccb' : '#e288a4' })); R('leaves', 3, () => ({ vx: -20, vy: 16 + Math.random() * 8, c: Math.random() < .5 ? '#74b765' : '#f29a45' }));
    R('dust', 4, () => ({ y: 40 + Math.random() * 90, vx: 3, vy: -2, l: 4, c: '#fff6d8' })); R('confetti', 16, () => ({ vx: -8 + Math.random() * 16, vy: 26 + Math.random() * 14, c: ['#d8524a', '#f2c14b', '#5aa9e6', '#8fd17a', '#f2a6b5'][Math.random() * 5 | 0] })); R('snow', 6, () => ({ vy: 12 }));
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; if (p.k === 'rain' && p.y > 132 + (p.x * 7 % 40 + 40) % 40) { p.k = 'drop'; p.vx = 0; p.vy = 0; p.l = .14; } } this.parts = this.parts.filter(p => p.l > 0 && p.y < 184); if (this.parts.length > 500) this.parts.splice(0, 100);
  }
  frame(a: Actor) { let n = a.anim; if (n === 'idle') { if (a.talk) n = 'talk'; else if (a.blink < 0) n = 'blink'; } const g = GROUP[n] || GROUP.idle, r = n === 'walk' && a.pace && a.tgt === null ? 6 : FPS[n] || 1.1; return g[Math.floor(a.ph * r) % g.length]; }
  drawActor(c: CanvasRenderingContext2D, a: Actor, cx: number, cy: number) {
    const i = pic(spriteP(a.id, a.fit)); const R = this.R, x = R(a.x - 24 - cx), y = R(a.y - 70 - cy - (a.hop > 0 ? Math.sin(a.hop / .25 * Math.PI) * 5 : 0)); if (a.alpha < 1) c.globalAlpha = a.alpha;
    if (!a.seat) { c.fillStyle = 'rgba(20,14,34,.28)'; const s = R(a.x - cx), g = R(a.y - cy); c.fillRect(s - 8, g, 17, 1); c.fillRect(s - 10, g + 1, 21, 1); c.fillRect(s - 7, g + 2, 15, 1); }
    if (!i) { c.fillStyle = '#2c3d73'; c.fillRect(x + 16, y + 20, 16, 48); c.globalAlpha = 1; return; }
    const f = this.frame(a), sx = f % 10 * 48, sy = (f / 10 | 0) * 72; if (a.dir < 0) { c.save(); c.translate(x + 48, y); c.scale(-1, 1); c.drawImage(i, sx, sy, 48, 72, 0, 0, 48, 72); c.restore(); } else c.drawImage(i, sx, sy, 48, 72, x, y, 48, 72); c.globalAlpha = 1;
  }
  layer(c: CanvasRenderingContext2D, l: string, cx: number, cy: number, par = 1) { const i = pic(`bg/${this.bg}_${l}.png`); if (i) c.drawImage(i, this.R(-cx * par), this.R(-this.top - cy)); }
  // Posisi dibulatkan ke piksel layar, bukan piksel dunia, supaya kamera dan tokoh tidak saling bergetar.
  private R = (v: number) => Math.round(v * this.s) / this.s;
  render() {
    if (this.film?.()) return;
    const z = this.zoom, w = VW / z, h = VH / z, b = this.buf, c = this.bx, k = this.out.width / VW, S = this.s = Math.min(4, Math.max(2, k)), R = this.R; { const bw = Math.ceil(w) * S, bh = Math.ceil(h) * S; if (b.width < bw || b.height < bh || b.width > bw * 1.8 || this.q !== S) { b.width = bw; b.height = bh; this.q = S; } } c.setTransform(S, 0, 0, S, 0, 0);
    c.imageSmoothingEnabled = false; c.fillStyle = '#17111f'; c.fillRect(0, 0, w + 1, h + 1);
    if (!this.hidden && this.bg) {
      let fx = this.camX - w / 2; const cy = R(z >= 1 ? Math.min(180 - h, 104 - h / 2 + (1 - 1 / z) * 10) : 180 - h); if (this.shake > 0 && !settings.reduce) fx += Math.round(Math.sin(clock.time * 70) * 2); const cx = R(fx); // latar memakai cx bulat; tokoh memakai fx supaya jaraknya ke kamera stabil
      if (this.bg === 'bus') { const s = pic('bg/scenery_back.png'); if (s) { const o = ((this.scroll % 640) + 640) % 640; for (let x = -o; x < w; x += 640) c.drawImage(s, R(x), R(-10 - cy)); } }
      const M1 = M.bg[this.bg]; if (M1.layers.includes('far')) this.layer(c, 'far', cx, cy, .45); this.layer(c, 'back', cx, cy);
      const A = [...this.actors.values()].sort((p, q) => p.y - q.y || (p.id === 'yuer' ? 1 : 0) - (q.id === 'yuer' ? 1 : 0)); A.filter(a => a.behind).forEach(a => this.drawActor(c, a, fx, cy)); if (M1.layers.includes('front')) this.layer(c, 'front', cx, cy); A.filter(a => !a.behind).forEach(a => this.drawActor(c, a, fx, cy));
      if (this.hook) this.hook(c, cx, cy);
      for (const p of this.parts) { const x = R(p.x - cx), y = R(p.y - cy); c.fillStyle = p.c; if (p.k === 'rain') { c.globalAlpha = .6; c.fillRect(x, y, 1, 5); } else if (p.k === 'drop') { c.globalAlpha = .7; c.fillRect(x - 1, y, 3, 1); } else if (p.k === 'dust') { c.globalAlpha = Math.min(.7, p.l / 3); c.fillRect(x, y, 1, 1); } else { c.globalAlpha = 1; const s = Math.sin((p.y + p.x) * .2) > 0; c.fillRect(x, y, s ? 3 : 2, s ? 1 : 2); } c.globalAlpha = 1; }
      if (M1.layers.includes('fg')) this.layer(c, 'fg', cx, cy);
      const T = TINT[this.tint]; if (T) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = T[1]; c.fillStyle = T[0]; c.fillRect(0, 0, w + 1, h + 1); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      for (const m of this.marks) { const y = R(m.y - cy + Math.sin(clock.time * 3 + m.x) * 1.5), x = R(m.x - fx); markArt(c, m.talk ? TALK : INFO, x, y, m.hot ? '#ffd25e' : m.done ? '#8b90a3' : '#ffffff', m.done ? .8 : 1); }
      for (const e of this.emotes) { const a = this.actors.get(e.who); if (a) emoteArt(c, e.k, R(a.x - fx + a.dir * 4), R(a.y - cy - (a.seat ? 64 : 74) - Math.min(1, e.t * 8) * 4), e.t); }
    }
    const o = this.ox; o.imageSmoothingEnabled = false; o.drawImage(b, 0, 0, w * S, h * S, 0, 0, this.out.width, this.out.height);
    if (this.portrait && !this.hidden) this.drawPortrait(o, k); if (this.cut && !this.hidden) this.drawCut(o, k);
  }
  // Sisipan close-up mata: satu pita mendatar melintasi layar.
  drawCut(o: CanvasRenderingContext2D, k: number) {
    const c = this.cut!, i = pic(portraitP(c.id, c.fit)); if (!i) return; const e = Math.max(0, M.portrait.expr.indexOf(c.expr)), sx = e % 6 * 100, sy = (e / 6 | 0) * 112, op = settings.reduce ? 1 : Math.min(1, c.t / .22), cl = Math.min(1, (c.d - c.t) / .2), a = 1 - Math.pow(1 - Math.min(op, cl), 3), H = Math.round(124 * a), y = 88 - (H >> 1), X = Math.round((1 - Math.min(1, c.t / c.d)) * 6);
    o.fillStyle = 'rgba(18,16,28,.6)'; o.fillRect(0, 0, VW * k, VH * k); if (H < 2) return; o.save(); o.beginPath(); o.rect(0, y * k, VW * k, H * k); o.clip(); o.fillStyle = M.chars[c.id].color; o.fillRect(0, 0, VW * k, VH * k); o.fillStyle = 'rgba(255,255,255,.35)'; for (let j = 0; j < 9; j++) o.fillRect(((j * 61 + c.t * 260) % 400 - 60) * k, (32 + j * 13) * k, 46 * k, k);
    o.drawImage(i, sx + 8, sy + 33, 88, 31, (-16 + X) * k, 26 * k, 352 * k, 124 * k); o.restore(); o.fillStyle = '#fff8ea'; o.fillRect(0, (y - 2) * k, VW * k, 2 * k); o.fillRect(0, (y + H) * k, VW * k, 2 * k);
  }
  look(id: string, expr: string, fit: string, d: number) { const c = { id, expr, fit, t: 0, d }; this.cut = c; return until(() => this.cut !== c); }
  drawPortrait(o: CanvasRenderingContext2D, k: number) {
    const p = this.portrait!, i = pic(portraitP(p.id, p.fit)); if (!i) return; const e = Math.max(0, M.portrait.expr.indexOf(p.expr)), s = settings.reduce ? 1 : 1 - Math.pow(1 - Math.min(1, p.t / .22), 3), off = Math.round((1 - s) * 16), x = p.side > 0 ? 8 - off : VW - 108 + off, sx = e % 6 * 100, sy = (e / 6 | 0) * 112;
    o.globalAlpha = s; o.save(); if (p.side < 0) { o.translate((x + 100) * k, 34 * k); o.scale(-k, k); } else { o.translate(x * k, 34 * k); o.scale(k, k); } o.drawImage(i, sx, sy, 100, 112, 0, 0, 100, 112); o.restore(); o.globalAlpha = 1;
  }
}
const TINT: Record<string, [string, number]> = { morning: ['#ffe2c0', .45], dusk: ['#ffb184', .6], night: ['#5d6bb0', .62], gray: ['#a9b6c8', .6], sad: ['#8d9bbd', .7], warm: ['#ffdca8', .5], memory: ['#f3d7a6', .65], dim: ['#4a4a78', .7] };
export const TINTS = ['none', ...Object.keys(TINT)];
// Penanda interaksi: balon pesan "..." untuk mengobrol, lingkaran "!" untuk benda.
// Kuning = tujuan utama, putih = belum dibuka, abu = sudah pernah dibuka.
const TALK = ['.KKKKKKKKKK.', 'KccccccccccK', 'KccccccccccK', 'KcKKcKKcKKcK', 'KcKKcKKcKKcK', 'KccccccccccK', 'KccccccccccK', '.KKKcccKKKK.', '...KccK.....', '...KKK......'];
const INFO = ['...KKKKKKK...', '..KcccccccK..', '.KccccKccccK.', 'KcccccKcccccK', 'KcccccKcccccK', 'KcccccKcccccK', 'KcccccccccccK', '.KccccKccccK.', '..KcccccccK..', '...KKKKKKK...'];
function markArt(c: CanvasRenderingContext2D, rows: string[], x: number, y: number, col: string, a: number) { c.globalAlpha = a; rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') { c.fillStyle = q === 'K' ? '#17111f' : col; c.fillRect(x - 6 + i, y - 6 + j, 1, 1); } })); c.globalAlpha = 1; }
const E: Record<string, string[]> = {
  '!': ['.rr.', '.rr.', '.rr.', '.rr.', '....', '.rr.'], '?': ['.bbb.', 'b..bb', '...bb', '..bb.', '.....', '..bb.'], '...': ['.......', '.......', '.......', 'k.kk.kk', 'k.kk.kk', '.......'], heart: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  sweat: ['..b..', '..b..', '.bbb.', 'bbbbb', 'bbbbb', '.bbb.'], laugh: ['k...k..', 'kk.kk..', 'k.k.kk.', 'k...k.k', '.......', 'kkkkkkk'], anger: ['r..r..r', '.r...r.', 'r.....r', '.......', 'r.....r', '.r...r.'], note: ['..kkkk', '..k..k', '..k..k', '..k..k', 'kkk.kk', 'kk..kk'], light: ['.yyy.', 'yyyyy', 'yyyyy', '.yyy.', '.kkk.', '..k..'], zz: ['kkkk...', '..k....', '.k.kkk.', 'kkkk.k.', '....k..', '...kkk.'],
};
E.laugh = ['.k...k.', 'k.k.k.k', '.......', 'k.....k', 'kkkkkkk', '.kkkkk.'];
export const EMOTES = Object.keys(E);
function emoteArt(c: CanvasRenderingContext2D, k: string, x: number, y: number, t: number) { const r = E[k] || E['!'], w = r[0].length + 6, h = 12, sx = x - (w >> 1); if (t > 1.5) c.globalAlpha = .5; c.fillStyle = '#17111f'; c.fillRect(sx - 1, y - h, w + 2, h); c.fillRect(sx, y - h - 1, w, h + 2); c.fillRect(x - 1, y, 3, 3); c.fillStyle = '#fffdf6'; c.fillRect(sx, y - h, w, h); c.fillRect(x, y, 1, 2); const P: Record<string, string> = { r: '#e0475b', b: '#3f86d1', k: '#2a2530', y: '#f2c14b' }; r.forEach((s, j) => [...s].forEach((q, i) => { if (P[q]) { c.fillStyle = P[q]; c.fillRect(sx + 3 + i, y - h + 3 + j, 1, 1); } })); c.globalAlpha = 1; }
