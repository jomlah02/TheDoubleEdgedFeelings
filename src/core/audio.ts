// Seluruh musik, ambience, dan efek suara disintesis langsung (karya orisinal, bebas masalah lisensi).
// Untuk memakai lagu berlisensi sendiri: taruh berkas di public/assets/audio dan isi src/data/music.json.
import { settings, onSettings } from './core';
import override from '../data/music.json';
import loops from '../data/loops.json';

let ctx: AudioContext | null = null, mBus: GainNode, aBus: GainNode, sBus: GainNode, rev: ConvolverNode | null = null;
const VOL = { m: .5, a: .55, s: .5 };
function noiseBuf(c: BaseAudioContext, s: number) { const b = c.createBuffer(1, c.sampleRate * s, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
let NB: AudioBuffer;
// Gema hanya dipakai musik sintesis (cadangan bila berkas gagal dimuat), jadi dibuat saat perlu saja: berat untuk HP.
function reverb(c: BaseAudioContext, out: AudioNode) { const v = c.createConvolver(), L = 2.4 * c.sampleRate, ir = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } v.buffer = ir; const g = c.createGain(); g.gain.value = .32; v.connect(g); g.connect(out); return v; }
// Pembatas puncak: diam selama suara wajar, hanya menahan lonjakan.
export function limiter(c: BaseAudioContext) { const pre = c.createGain(), k = c.createDynamicsCompressor(); pre.gain.value = PRE; k.threshold.value = -5; k.knee.value = 4; k.ratio.value = 20; k.attack.value = .002; k.release.value = .12; pre.connect(k); k.connect(c.destination); return pre; }
const PRE = 1.9;
export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return; }
  try {
    // HP diberi penyangga suara lebih tebal supaya tidak putus-putus.
    ctx = new AudioContext({ latencyHint: matchMedia('(pointer: coarse)').matches ? 'playback' : 'interactive' }); const comp = limiter(ctx); NB = noiseBuf(ctx, 3);
    mBus = ctx.createGain(); aBus = ctx.createGain(); sBus = ctx.createGain(); [mBus, aBus, sBus].forEach(b => b.connect(comp));
    vols(); const m = wantMusic, a = wantAmb; wantMusic = wantAmb = ''; music(m); amb(a);
  } catch { ctx = null; }
}
function vols() { if (!ctx) return; const n = ctx.currentTime; mBus.gain.setTargetAtTime(settings.music * VOL.m, n, .05); aBus.gain.setTargetAtTime(settings.amb * VOL.a * 1.8, n, .05); sBus.gain.setTargetAtTime(settings.sfx * VOL.s, n, .05); }
onSettings(vols);
export function suspend(b: boolean) { if (ctx) void (b ? ctx.suspend() : ctx.resume()); if (cur?.el) { if (b) cur.el.pause(); else void cur.el.play().catch(() => { }); } }

// ---------- instrumen ----------
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
type Out = AudioNode;
function osc(type: OscillatorType, f: number, t: number, d: number, g: number, a: number, out: Out, det = 0, dest?: BiquadFilterNode) { const c = ctx!, o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(0.0004, t + d); o.connect(e); e.connect(dest || out); o.start(t); o.stop(t + d + .05); }
const INS: Record<string, (m: number, t: number, d: number, v: number, o: Out) => void> = {
  piano(m, t, d, v, o) { const f = hz(m), L = Math.max(.9, d * 1.6) + (72 - m) * .012; osc('triangle', f, t, L, .2 * v, .006, o); osc('sine', f * 2, t, L * .6, .07 * v, .004, o); osc('sine', f * 3.01, t, L * .3, .03 * v, .003, o); osc('sine', f, t, L * 1.1, .12 * v, .01, o, 4); },
  ep(m, t, d, v, o) { const f = hz(m), L = Math.max(.7, d * 1.4); osc('sine', f, t, L, .22 * v, .006, o); osc('sine', f * 4, t, .16, .05 * v, .002, o); osc('triangle', f * 2, t, L * .5, .035 * v, .005, o, 6); },
  pluck(m, t, d, v, o) { const f = hz(m); osc('triangle', f, t, .42 + d * .3, .2 * v, .003, o); osc('square', f * 2, t, .1, .018 * v, .002, o); },
  bell(m, t, d, v, o) { const f = hz(m); osc('sine', f, t, 1.6 + d, .13 * v, .003, o); osc('sine', f * 2.76, t, .7, .035 * v, .002, o); osc('sine', f * 5.4, t, .25, .012 * v, .002, o); },
  bass(m, t, d, v, o) { const f = hz(m); osc('triangle', f, t, d * 1.05 + .1, .3 * v, .012, o); osc('sine', f, t, d + .1, .16 * v, .012, o); },
  pad(m, t, d, v, o) { const c = ctx!, fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900; fl.connect(o); const f = hz(m); for (const k of [-7, 7]) { const s = c.createOscillator(), e = c.createGain(); s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = k; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.034 * v, t + d * .35); e.gain.linearRampToValueAtTime(0, t + d * 1.25); s.connect(e); e.connect(fl); s.start(t); s.stop(t + d * 1.3); } },
  str(m, t, d, v, o) { const c = ctx!, fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 2200; fl.connect(o); const f = hz(m); for (const k of [-9, 0, 9]) { const s = c.createOscillator(), e = c.createGain(); s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = k; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.04 * v, t + .08); e.gain.setValueAtTime(.04 * v, t + d * .8); e.gain.linearRampToValueAtTime(0, t + d + .15); s.connect(e); e.connect(fl); s.start(t); s.stop(t + d + .2); } },
};
function hit(kind: 'k' | 's' | 'h' | 't', t: number, v: number, o: Out) {
  const c = ctx!, e = c.createGain(); e.connect(o);
  if (kind === 'k' || kind === 't') { const s = c.createOscillator(); s.frequency.setValueAtTime(kind === 'k' ? 130 : 180, t); s.frequency.exponentialRampToValueAtTime(kind === 'k' ? 42 : 70, t + .13); e.gain.setValueAtTime(.5 * v, t); e.gain.exponentialRampToValueAtTime(.001, t + (kind === 'k' ? .22 : .35)); s.connect(e); s.start(t); s.stop(t + .4); return; }
  const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = NB; f.type = 'highpass'; f.frequency.value = kind === 'h' ? 7500 : 1600; const d = kind === 'h' ? .05 : .17; e.gain.setValueAtTime((kind === 'h' ? .07 : .2) * v, t); e.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(f); f.connect(e); n.start(t, Math.random()); n.stop(t + d + .02);
}

// ---------- komposisi ----------
// Akor: simbol; melodi: "nada:ketukan" (nada = nama+oktaf, - = jeda). Motif "dua mata" (G–A–B–D / turun B–A–G–E) muncul di banyak lagu.
interface Track { bpm: number; beats?: number; ch: string; mel: string[]; lead: string; arp: 'block' | 'broken' | 'alt' | 'pad' | 'wide' | 'drive'; arpI: string; pad?: number; bass?: number; drum?: string; leadV?: number; swing?: number; oct?: number; part?: Partial<Track>[] }
const T: Record<string, Track> = {
  menu: { bpm: 72, ch: 'G D/F# Em C G D C D', lead: 'piano', arp: 'broken', arpI: 'piano', pad: 1, mel: ['G4:1 A4:1 B4:1 D5:1 A4:3 -:1 G4:1 A4:1 B4:.5 D5:1.5 C5:2 B4:2', 'B4:1 A4:1 G4:1 E4:1 A4:2 F#4:2 E4:1 G4:1 C5:1 B4:1 A4:4', '-:8 -:8', 'D5:2 B4:1 A4:1 F#4:3 -:1 G4:1 B4:1 E5:1 D5:1 C5:2 A4:2'] },
  kids: { bpm: 112, ch: 'C G Am F C G F G', lead: 'bell', arp: 'alt', arpI: 'pluck', bass: 1, drum: 'h.h.h.hh', mel: ['E5:.5 G5:.5 E5:1 C5:1 D5:1 D5:.5 G5:.5 D5:1 B4:2 C5:.5 E5:.5 A5:1 G5:1 E5:1 F5:1 E5:1 D5:2', '-:8 -:8'] },
  online: { bpm: 66, ch: 'Cmaj7 Em7 Am7 Fmaj7', lead: 'ep', arp: 'wide', arpI: 'ep', pad: .8, leadV: .8, mel: ['-:2 G4:1 B4:1 A4:2 G4:2 -:2 E4:1 G4:1 A4:4', 'B4:2 G4:2 -:4 C5:2 A4:2 G4:4', '-:8 -:8'] },
  sweet: { bpm: 84, ch: 'G Bm C D Em C Am D', lead: 'bell', arp: 'broken', arpI: 'ep', pad: .7, bass: .7, mel: ['B4:1 D5:1 G5:1.5 F#5:.5 D5:3 -:1 E5:1 D5:1 C5:1 G4:1 A4:3 -:1', 'G4:1 B4:1 E5:1 D5:1 C5:2 E5:2 D5:1 C5:1 B4:1 A4:1 A4:4', '-:8 -:8'] },
  friends: { bpm: 100, ch: 'C Am F G C Em F G', lead: 'pluck', arp: 'alt', arpI: 'ep', bass: 1, drum: 'k.h.s.h.', swing: .12, mel: ['G4:.5 C5:1 E5:.5 D5:1 C5:1 A4:1 C5:1 E5:2 F5:1 E5:.5 C5:.5 A4:2 B4:1 D5:1 G4:2', 'E5:1 D5:.5 C5:1.5 G4:1 B4:1 D5:1 E5:2 F5:1 E5:1 D5:1 C5:1 D5:4', '-:8 -:8'] },
  goofy: { bpm: 104, ch: 'F Dm Gm C F Dm Bb C', lead: 'ep', arp: 'alt', arpI: 'pluck', bass: 1, drum: 'k.hhs.hh', swing: .2, mel: ['A4:.5 C5:.5 F5:.5 -:.5 E5:.5 F5:.5 D5:1 D5:.5 C5:.5 A4:1 -:2 Bb4:.5 D5:.5 G5:.5 -:.5 F5:1 D5:1 C5:1 E5:.5 C5:.5 -:2', '-:8 -:8', 'C5:1 A4:.5 F4:.5 G4:1 A4:1 F4:2 -:2 D5:1 Bb4:.5 G4:.5 A4:1 Bb4:1 G4:1 E4:1 C4:2'] },
  park: { bpm: 76, ch: 'D A Bm G D A G A', lead: 'piano', arp: 'wide', arpI: 'piano', pad: 1, bass: .6, mel: ['D5:1 E5:1 F#5:1 A5:1 E5:4 D5:1 C#5:1 B4:1 F#5:1 G5:3 F#5:1', 'F#5:1 E5:1 D5:1 B4:1 E5:2 C#5:2 B4:1 D5:1 G4:2 A4:4', '-:8 -:8'] },
  rain: { bpm: 126, ch: 'D Bm G A D F#m G A', lead: 'piano', arp: 'broken', arpI: 'pluck', pad: .7, bass: 1, drum: 'k.h.s.hh', mel: ['F#5:1 A5:1 F#5:.5 E5:.5 D5:1 B4:1 D5:1 F#5:2 G5:1 F#5:1 D5:1 B4:1 C#5:1 E5:1 A4:2', 'A5:1 F#5:1 D5:1 E5:1 F#5:1 C#5:1 A4:2 B4:1 D5:1 G5:1 B5:1 A5:4'] },
  heavy: { bpm: 54, ch: 'Em Cmaj7 Am7 Bm', lead: 'piano', arp: 'block', arpI: 'piano', pad: .9, leadV: .75, mel: ['-:2 B4:1 A4:1 G4:3 E4:1 -:2 C5:1 B4:1 A4:2 F#4:2', '-:8 -:8', 'E4:2 G4:2 B4:4 A4:2 G4:2 F#4:4'] },
  comfort: { bpm: 68, ch: 'C G/B Am Em F C F G', lead: 'ep', arp: 'broken', arpI: 'piano', pad: .7, mel: ['E4:1 G4:1 C5:2 B4:2 G4:2 A4:1 C5:1 E5:2 D5:1 B4:1 G4:2', 'A4:1 C5:1 F5:1 E5:1 C5:2 G4:2 A4:2 C5:2 D5:4', '-:8 -:8'] },
  farewell: { bpm: 80, ch: 'G D/F# Em Bm C G Am D', lead: 'piano', arp: 'broken', arpI: 'ep', pad: 1, bass: .7, mel: ['G4:1 A4:1 B4:1 D5:1 A4:2 F#4:2 G4:1 B4:1 E5:1 G5:1 F#5:2 D5:2', 'E5:1 D5:1 C5:1 G4:1 B4:2 D5:2 C5:1 B4:1 A4:1 E5:1 D5:4', '-:8 -:8'] },
  ending: { bpm: 60, ch: 'C D Bm Em C D G G', lead: 'piano', arp: 'wide', arpI: 'piano', pad: 1.3, bass: .8, mel: ['G4:1 A4:1 B4:1 D5:1 F#5:2 E5:1 D5:1 D5:2 B4:2 G4:4', 'E5:1 D5:1 C5:1 B4:1 A4:2 D5:2 B4:1 A4:1 G4:2 G4:4'] },
  // Lagu kredit: motif "dua mata" yang sama, tumbuh pelan lalu kembali sunyi. Tiap bagian 8 birama dengan susunan alat sendiri.
  credits: { bpm: 84, lead: 'piano', arp: 'broken', arpI: 'piano', leadV: 1.05, ch: 'Em Cmaj7 G D/F# Em Cmaj7 Am7 D Em Cmaj7 G D/F# Em Cmaj7 Am7 D G D/F# Em Bm C G/B Am D C D Bm Em Am Bm C D G D/F# Em Bm C G/B Am D Em Cmaj7 G D/F# C D G G',
    part: [{ pad: .5 }, { pad: 1, bass: .8, arpI: 'ep' }, { lead: 'str', leadV: 1.25, pad: 1, bass: 1, drum: 'k.h.s.h.' }, { lead: 'bell', arp: 'wide', pad: 1.3, bass: .6 }, { lead: 'str', leadV: 1.3, pad: 1.2, bass: 1, drum: 'k.hhs.h.', arpI: 'pluck' }, { arp: 'wide', pad: 1.1, bass: .5 }],
    mel: ['B4:1 D5:1 E5:2 D5:1.5 B4:.5 G4:2 A4:1 B4:1 D5:2 A4:4 B4:1 D5:1 G5:2 E5:1.5 D5:.5 B4:2 C5:1 B4:1 A4:1 G4:1 A4:4',
      'G4:.5 A4:.5 B4:1 E5:2 D5:1 E5:.5 D5:.5 B4:2 G4:.5 A4:.5 B4:1 D5:2 F#5:1.5 E5:.5 D5:2 G5:1.5 F#5:.5 E5:1 B4:1 C5:1 E5:1 G5:2 E5:1 D5:1 C5:1 B4:1 D5:3 -:1',
      'G4:.5 A4:.5 B4:1 D5:1 G5:1 F#5:1.5 E5:.5 D5:2 E5:.5 F#5:.5 G5:1 B5:1 G5:1 F#5:3 D5:1 E5:1 G5:1 E5:1 C5:1 D5:2 B4:2 C5:1 E5:1 A5:1 G5:1 F#5:2 A5:2',
      'E5:3 D5:1 F#5:3 -:1 D5:2 F#5:1 E5:1 B4:4 C5:1 E5:1 A4:2 D5:1 F#5:1 B4:2 E5:1 G5:1 C5:2 A4:1 B4:1 D5:2',
      'G4:.5 A4:.5 B4:1 D5:1 G5:1 A5:1.5 F#5:.5 D5:2 E5:.5 F#5:.5 G5:1 B5:1 G5:1 F#5:2 B5:1 A5:1 G5:1.5 E5:.5 C5:1 E5:1 D5:2 G5:2 E5:1 G5:1 C5:1 B4:1 A4:2 D5:2',
      'B4:1 D5:1 E5:2 D5:1.5 B4:.5 G4:2 A4:1 B4:1 D5:2 A4:4 G4:1 A4:1 B4:1 D5:1 F#5:2 E5:1 D5:1 D5:2 B4:2 G4:4'] },
};
const NN: Record<string, number> = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const note = (s: string) => { const m = s.match(/^([A-G][#b]?)(\d)$/)!; return NN[m[1]] + (+m[2] + 1) * 12; };
function chord(s: string) { const [a, bs] = s.split('/'), m = a.match(/^([A-G][#b]?)(.*)$/)!, r = NN[m[1]], q = m[2]; const iv = q === 'm' ? [0, 3, 7] : q === 'm7' ? [0, 3, 7, 10] : q === 'maj7' ? [0, 4, 7, 11] : [0, 4, 7]; return { r, n: iv.map(i => { let k = 48 + r + i; while (k > 62) k -= 12; return k; }).sort((x, y) => x - y), b: 36 + (bs ? NN[bs] : r) - ((bs ? NN[bs] : r) > 7 ? 12 : 0) }; }

let cur: { id: string; g: GainNode; stop: () => void; el?: HTMLAudioElement; pos?: () => number } | null = null, wantMusic = '', wantAmb = '';
export const nowPlaying = () => wantMusic;
// Posisi berkas lagu yang sedang terdengar (detik), sudah dikurangi jeda perangkat suara. null bila tidak berbunyi dari berkas.
export const songTime = (id: string) => { if (cur?.id === id && cur.pos) return ctx?.state === 'running' && cur.pos() > 0 ? cur.pos() - (ctx.outputLatency || ctx.baseLatency || 0) : null; const a = cur?.id === id ? cur.el : undefined; return !a || a.paused || a.ended || a.readyState < 3 || a.currentTime <= 0 || !ctx || ctx.state !== 'running' ? null : a.currentTime - (ctx.outputLatency || ctx.baseLatency || 0); };
// Lagu dari berkas disiapkan dulu supaya mulainya pas dengan gambar.
const OV = override as unknown as Record<string, { file: string; gain?: number; lead?: number } | undefined>, pre = new Map<string, HTMLAudioElement>();
// Detik hening di depan berkas lagu sebelum ketukan pertamanya.
export const leadOf = (id: string) => OV[id]?.lead ?? 0;
export function prepare(id: string): Promise<void> {
  const ov = OV[id]; if (!ov?.file || !ctx || pre.has(id)) return Promise.resolve(); const a = new Audio('assets/audio/' + ov.file); a.preload = 'auto'; pre.set(id, a);
  return new Promise(ok => { const end = () => ok(); a.addEventListener('canplaythrough', end, { once: true }); a.addEventListener('error', end, { once: true }); setTimeout(end, 4000); a.load(); });
}
// Musik latar: hasil rekam dari T (tools/rekam-musik.mjs), diputar berulang tanpa sambungan. HP tinggal memutar, tidak menghitung nada.
const LP = loops as Record<string, { gain: number; a: number; b: number }>, bufs = new Map<string, Promise<AudioBuffer>>();
function loadLoop(id: string) { let p = bufs.get(id); if (!p) { p = fetch(`assets/audio/latar/${id}.mp3`).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then(b => ctx!.decodeAudioData(b)); p.catch(() => bufs.delete(id)); bufs.set(id, p); for (const k of bufs.keys()) if (bufs.size > 2 && k !== id) bufs.delete(k); } return p; }
// Meredakan musik sampai benar-benar hening dalam d detik (dipakai sebelum lagu kredit).
export function redam(d: number) { wantMusic = ''; if (!ctx || !cur) return; const o = cur, n = ctx.currentTime, v = o.g.gain.value; cur = null; o.g.gain.cancelScheduledValues(0); o.g.gain.setValueAtTime(v, n); o.g.gain.setTargetAtTime(0, n, d / 4.2); o.g.gain.linearRampToValueAtTime(0, n + d); setTimeout(() => { o.stop(); o.g.disconnect(); }, d * 1000 + 80); }
export function music(id: string) {
  if (id === wantMusic) return; wantMusic = id; if (!ctx) return; const c = ctx;
  if (cur) { const o = cur; const slow = .5; o.g.gain.setTargetAtTime(0, c.currentTime, slow); setTimeout(() => { o.stop(); o.g.disconnect(); }, slow * 5200); cur = null; }
  if (!id || id === 'none') return;
  const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime + .15, .5); g.connect(mBus);
  const ov = OV[id];
  const synth = () => { const tr = T[id]; if (tr && wantMusic === id) cur = { id, g, stop: sequencer(tr, g) }; };
  if (ov?.file) { const a = pre.get(id) || new Audio('assets/audio/' + ov.file), lv = c.createGain(); pre.delete(id); let fell = false; const fall = () => {
    if (fell || cur?.g !== g) return; fell = true; a.pause(); let off = false, n: AudioBufferSourceNode | null = null; cur = { id, g, stop: () => { off = true; try { n?.stop(); } catch { /* sudah berhenti */ } } };
    // Browser menahan pemutar lagunya: lagu yang sama diputar langsung lewat mesin suara. Tidak pernah diganti lagu lain.
    fetch('assets/audio/' + ov.file).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b)).then(b => { if (off || cur?.g !== g) return; n = c.createBufferSource(); n.buffer = b; n.loop = id !== 'credits'; n.connect(lv); const t0 = c.currentTime; n.start(); cur.pos = () => c.currentTime - t0; }).catch(() => { if (!off && id !== 'credits' && cur?.g === g) synth(); });
  }; a.loop = id !== 'credits'; lv.gain.value = ov.gain ?? 1; lv.connect(g); g.gain.cancelScheduledValues(0); g.gain.value = 1; cur = { id, g, stop: () => a.pause(), el: a }; c.createMediaElementSource(a).connect(lv); if (a.error) fall(); else { a.onerror = fall; a.play().catch(fall); } }
  else if (LP[id]) {
    let off = false, n: AudioBufferSourceNode | null = null; cur = { id, g, stop: () => { off = true; try { n?.stop(); } catch { /* sudah berhenti */ } } };
    loadLoop(id).then(b => { if (off || cur?.g !== g) return; n = c.createBufferSource(); const lv = c.createGain(); n.buffer = b; n.loop = true; n.loopStart = LP[id].a; n.loopEnd = LP[id].b; lv.gain.value = LP[id].gain; n.connect(lv); lv.connect(g); g.gain.cancelScheduledValues(0); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .4); n.start(0, LP[id].a); }).catch(() => { if (!off && cur?.g === g) synth(); });
  } else synth();
}
function sequencer(base: Track, g: GainNode, bars = 0) {
  let tr = base;
  const c = ctx!, send = c.createGain(); send.connect(g); send.connect(rev ||= reverb(c, mBus)); const spb = 60 / tr.bpm, ch = tr.ch.split(' ').map(chord), B = 4; let bar = 0, t0 = bars ? 0 : c.currentTime + .25, mi = 0, mel: [number, number][] = [], mt = t0;
  const loadMel = () => { mel = tr.mel[mi % tr.mel.length].split(' ').map(s => { const [n, d] = s.split(':'); return [n === '-' ? 0 : note(n), +d]; }); mi++; };
  const doBar = () => {
    if (base.part) tr = { ...base, ...base.part[(bar >> 3) % base.part.length] };
    const h = ch[bar % ch.length], sw = (tr.swing || 0) * spb, n = h.n, v = .62 + (bar % 2) * .04, I = INS[tr.arpI];
    const at = (b: number) => t0 + b * spb + (b % 1 ? sw : 0);
    if (tr.arp === 'block') { n.forEach((m, i) => I(m, at(0) + i * .03, 3.6 * spb, v * .7, send)); I(n[2] + 12, at(2), 2 * spb, v * .4, send); }
    if (tr.arp === 'broken') [0, 1, 2, 1, 3, 2, 1, 2].forEach((k, i) => I((n[k % n.length]) + (k >= n.length ? 12 : 0), at(i / 2), spb * .6, v * (i ? .42 : .6), send));
    if (tr.arp === 'wide') [0, 2, 4, 5].forEach((k, i) => I(n[k % n.length] + 12 * Math.floor(k / n.length), at(i), spb * 1.6, v * .5, send));
    if (tr.arp === 'alt') for (const b of [.5, 1.5, 2.5, 3.5]) n.forEach(m => I(m + 12, at(b), spb * .3, v * .3, send));
    if (tr.arp === 'drive') for (let i = 0; i < 16; i++) I(n[[0, 1, 2, 1][i % 4]] + (i % 8 > 3 ? 12 : 0) + 12, t0 + i * spb / 4, spb * .2, v * (i % 4 ? .26 : .44), send);
    if (tr.pad) n.forEach(m => INS.pad(m + 12, t0, 4 * spb, tr.pad!, send));
    if (tr.bass) { const P = tr.arp === 'drive' ? [0, .75, 1.5, 2, 2.75, 3.5] : tr.arp === 'alt' ? [0, 2, 3] : [0, 2.5]; P.forEach((b, i) => INS.bass(h.b + (tr.arp === 'alt' && i === 1 ? 7 : 0), at(b), spb * (tr.arp === 'drive' ? .5 : .9), tr.bass!, g)); }
    if (tr.drum) { const L = tr.drum.length, st = L === 16 ? .25 : .5; [...tr.drum].forEach((k, i) => { if (k !== '.') hit(k as 'k', at(i * st), tr.bpm > 125 ? .9 : .5, g); }); }
    while (mt < t0 + B * spb - .001) { if (!mel.length) loadMel(); const [m, d] = mel.shift()!; if (m) INS[tr.lead](m, mt + (Math.round((mt - t0) / spb * 2) % 2 ? sw : 0), d * spb, (tr.leadV || 1) * .95, send); mt += d * spb; }
    t0 += B * spb; bar++;
  };
  if (bars) { while (bar < bars) doBar(); return () => { }; }
  doBar(); const iv = setInterval(() => { while (t0 < c.currentTime + 1.2) { if (t0 < c.currentTime - 1) { const k = c.currentTime + .1 - t0; t0 += k; mt += k; } doBar(); } }, 250);
  return () => clearInterval(iv);
}

// ---------- ambience ----------
let aCur: { g: GainNode; stop: () => void } | null = null;
function bed(type: BiquadFilterType, f: number, q: number, v: number, g: GainNode, lfo = 0, dep = 0) { const c = ctx!, n = c.createBufferSource(), fl = c.createBiquadFilter(), e = c.createGain(); n.buffer = NB; n.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; e.gain.value = v; n.connect(fl); fl.connect(e); e.connect(g); n.start(0, Math.random() * 2); const st: AudioScheduledSourceNode[] = [n]; if (lfo) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = lfo; lg.gain.value = dep; l.connect(lg); lg.connect(e.gain); l.start(); st.push(l); } return () => st.forEach(s => { try { s.stop(); } catch { /* sudah berhenti */ } }); }
const chirp = (g: GainNode, f: number, n: number, v: number) => { const c = ctx!, t = c.currentTime; for (let i = 0; i < n; i++) { const o = c.createOscillator(), e = c.createGain(), s = t + i * .13; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * (1.15 + Math.random() * .2), s + .06); e.gain.setValueAtTime(0, s); e.gain.linearRampToValueAtTime(v, s + .02); e.gain.linearRampToValueAtTime(0, s + .09); o.connect(e); e.connect(g); o.start(s); o.stop(s + .1); } };
const AMB: Record<string, (g: GainNode) => (() => void)[]> = {
  room: g => [bed('lowpass', 300, .5, .05, g), bed('bandpass', 120, 3, .05, g, .3, .01)],
  class: g => [bed('bandpass', 480, 1.2, .07, g, .7, .03), bed('bandpass', 900, 2, .035, g, 1.7, .02), bed('lowpass', 250, .5, .05, g)],
  hall: g => [bed('bandpass', 560, 1, .06, g, .5, .035), bed('lowpass', 400, .5, .05, g, .15, .02)],
  outside: g => { const iv = setInterval(() => Math.random() < .5 && chirp(g, 2600 + Math.random() * 1400, 2 + Math.random() * 3 | 0, .035), 1500); return [bed('lowpass', 500, .4, .07, g, .12, .03), bed('bandpass', 700, 1, .025, g, .9, .015), () => clearInterval(iv)]; },
  night: g => { const iv = setInterval(() => chirp(g, 4300, 4, .018), 900); return [bed('lowpass', 260, .4, .06, g, .1, .02), () => clearInterval(iv)]; },
  bus: g => [bed('lowpass', 140, 1, .5, g, 3.1, .08), bed('bandpass', 90, 4, .4, g, 7, .1), bed('bandpass', 1400, .6, .02, g, .4, .01)],
  rain: g => [bed('highpass', 2500, .3, .05, g, .2, .01), bed('bandpass', 1100, .4, .11, g, .3, .02)],
  crowd: g => [bed('bandpass', 520, .9, .12, g, .8, .05), bed('bandpass', 1000, 1.4, .06, g, 1.9, .03), bed('lowpass', 300, .4, .06, g)],
};
export function amb(id: string) {
  if (id === wantAmb) return; wantAmb = id; if (!ctx) return; const c = ctx;
  if (aCur) { const o = aCur; o.g.gain.setTargetAtTime(0, c.currentTime, .4); setTimeout(() => { o.stop(); o.g.disconnect(); }, 2000); aCur = null; }
  const f = AMB[id]; if (!f) return; const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .5); g.connect(aBus); const s = f(g); aCur = { g, stop: () => s.forEach(x => x()) };
}

// ---------- efek suara ----------
const blip = (f: number, d: number, v: number, type: OscillatorType = 'sine', to = f, w = 0) => { const c = ctx!, t = c.currentTime + w, o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(e); e.connect(sBus); o.start(t); o.stop(t + d + .02); };
const puff = (f: number, d: number, v: number, type: BiquadFilterType = 'bandpass', q = 1, w = 0, to = f) => { const c = ctx!, t = c.currentTime + w, n = c.createBufferSource(), fl = c.createBiquadFilter(), e = c.createGain(); n.buffer = NB; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(to, t + d); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(fl); fl.connect(e); e.connect(sBus); n.start(t, Math.random() * 2); n.stop(t + d + .02); };
const SFX: Record<string, () => void> = {
  move: () => blip(620, .05, .08, 'sine', 700), ok: () => { blip(520, .08, .14, 'triangle', 780); blip(1040, .1, .05, 'sine', 1040, .04); }, back: () => blip(480, .09, .12, 'triangle', 320),
  text: () => blip(330 + Math.random() * 30, .03, .035, 'triangle'), next: () => blip(700, .05, .07, 'sine', 820), step: () => puff(180 + Math.random() * 60, .06, .16, 'lowpass', 1), grass: () => puff(900, .06, .06), splash: () => { puff(1200, .16, .22, 'bandpass', .7); puff(500, .2, .16, 'lowpass', 1, .03); },
  msg: () => { blip(880, .1, .12, 'sine'); blip(1318, .18, .12, 'sine', 1318, .09); }, send: () => blip(500, .12, .1, 'sine', 980), key: () => puff(2600 + Math.random() * 900, .025, .1, 'bandpass', 2), ring: () => { for (let i = 0; i < 4; i++) { blip(784, .16, .1, 'sine', 784, i * .42); blip(988, .16, .1, 'sine', 988, i * .42 + .17); } }, hang: () => { blip(440, .18, .12, 'sine', 330); blip(330, .22, .1, 'sine', 220, .16); },
  bell: () => { for (let i = 0; i < 3; i++) { blip(1180, .6, .12, 'sine', 1180, i * .55); blip(1770, .45, .05, 'sine', 1770, i * .55); } }, door: () => { puff(300, .12, .22, 'lowpass', 2); puff(160, .1, .25, 'lowpass', 1, .14); }, emote: () => blip(740, .09, .09, 'triangle', 1100), shutter: () => { puff(3200, .04, .3, 'highpass'); puff(2200, .06, .26, 'highpass', 1, .09); }, beep: () => blip(1000, .09, .1, 'square'),
  good: () => [659, 784, 1047].forEach((f, i) => blip(f, .16, .1, 'triangle', f, i * .08)), bad: () => { blip(240, .18, .12, 'triangle', 170); }, whoosh: () => puff(400, .35, .16, 'bandpass', .8, 0, 2200), boom: () => { blip(90, .9, .5, 'sine', 34); puff(500, .5, .2, 'lowpass', 1, 0, 80); }, shoot: () => blip(900, .07, .05, 'square', 300), pop: () => { puff(700, .12, .15, 'lowpass'); blip(300, .1, .07, 'square', 90); }, save: () => blip(1200, .1, .04, 'sine', 1500), paper: () => puff(3000, .12, .1, 'highpass', 1),
};
export function sfx(id: string) { if (ctx && ctx.state === 'running') SFX[id]?.(); }
export const TRACKS = Object.keys(T), AMBS = Object.keys(AMB), SFXS = Object.keys(SFX);

// ---------- alat rekam (dipakai tools/rekam-musik.mjs, tidak ikut ke hasil build) ----------
export async function rekam(id: string) {
  const tr = T[id], beats = tr.mel.join(' ').split(' ').reduce((q, x) => q + +x.split(':')[1], 0), gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a, lcm = (a: number, b: number) => a * b / gcd(a, b);
  const bars = lcm(lcm(tr.ch.split(' ').length, beats / 4), 2), M = bars * 240 / tr.bpm, sr = 44100, oc = new OfflineAudioContext(2, Math.ceil((M + 8) * sr), sr);
  ctx = oc as unknown as AudioContext; NB = noiseBuf(oc, 3); mBus = oc.createGain(); mBus.connect(oc.destination); rev = null; const g = oc.createGain(); g.connect(mBus); sequencer(tr, g, bars); const b = await oc.startRendering(); ctx = null; return { M, bars, ch: [b.getChannelData(0), b.getChannelData(1)] };
}
