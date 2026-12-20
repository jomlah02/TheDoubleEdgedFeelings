// Urutan kredit: sembilan adegan kenangan, siapa yang dikenalkan di tiap adegan, dan jam lagunya.
import { manifest, spriteP, load, loadBg, type Actor, type World } from '../../game/world';
import BEATS from '../../data/ketukan.json';
import { CAST } from '../../data/cast';

// Satuan waktu kredit = kotak lagu (1/8 birama, 157 bpm).
// Tiap adegan mulai di kotak g. Di tiap kotak kenal, adegannya membeku dan satu orang di dalamnya meloncat keluar jadi besar.
type Pemain = [id: string, x: number, o?: Partial<Actor>];
export interface Adegan {
  g: number; kenal: [m: number, id: string][];
  bg: string; tint?: string; fx?: string; main: Pemain[];
  fokus: number[];                       // titik dunia di tengah layar: untuk pembuka, lalu untuk tiap orang yang dikenalkan berikutnya
  ikut?: string;                         // kamera mengikuti tokoh ini (fokus lalu jadi jarak dari tokohnya)
  aksi?: [number, (w: World) => void][]; // kotak sejak adegan mulai, lalu apa yang terjadi
}
const jalan = (id: string, x: number, lari = false, lalu = 'idle') => (w: World) => { w.walk(id, x, lari, lalu).catch(() => { /* kredit ditutup */ }); };
const gaya = (id: string, anim: string) => (w: World) => { const a = w.actors.get(id); if (a) { a.anim = anim; a.ph = 0; } };
const rasa = (who: string, k: string) => (w: World) => { w.emotes = w.emotes.filter(e => e.who !== who); w.emotes.push({ who, k, t: 0 }); };
const kiri = { dir: -1 } as const, bangku = { seat: true, behind: true, y: 136 }, sofa = { seat: true, y: 126 }, pesta = { fit: 'formal' }, rumah = { fit: 'casual' }, sd = { fit: 'sd' };

export const ADEGAN: Adegan[] = [
  // Rumah Relio: bertiga di sofa
  { g: 0, kenal: [[24, 'yuer'], [48, 'relio'], [72, 'remyne']], bg: 'relio_dusk', fokus: [150, 154, 90], main: [['remyne', 90, { ...sofa, anim: 'sit' }], ['yuer', 122, { ...sofa, anim: 'sitphone' }], ['relio', 154, { ...kiri, ...sofa, anim: 'sit' }]],
    aksi: [[6, gaya('relio', 'sitlaugh')], [6, rasa('relio', 'laugh')], [12, gaya('yuer', 'sitlaugh')], [21, rasa('yuer', 'note')], [34, gaya('remyne', 'sitlaugh')], [45, rasa('relio', 'laugh')], [58, gaya('remyne', 'sitphone')], [68, gaya('remyne', 'sitlaugh')], [69, rasa('remyne', 'light')]] },
  // Lari di bawah gerimis
  { g: 96, kenal: [[108, 'loren']], bg: 'park', tint: 'gray', fx: 'rain', ikut: 'loren', fokus: [18], main: [['yuer', 1500, { ...kiri, ...rumah }], ['loren', 1464, { ...kiri, ...rumah }]], aksi: [[0, jalan('loren', 300, true)], [0, jalan('yuer', 336, true)], [6, rasa('loren', 'laugh')]] },
  // Berempat di halaman, kelas 8
  { g: 144, kenal: [[152, 'yuli'], [168, 'denio'], [184, 'yuan'], [196, 'giboron']], bg: 'yard', tint: 'warm', fokus: [440, 492, 562, 590], main: [['yuer', 394], ['relio', 422], ['yuli', 462, kiri], ['denio', 492, kiri], ['yuan', 562], ['giboron', 590, kiri]],
    aksi: [[2, gaya('relio', 'talk')], [5, gaya('yuer', 'laugh')], [7, gaya('yuli', 'laugh')], [8, rasa('yuli', 'laugh')], [15, gaya('denio', 'talk')], [21, rasa('denio', '?')], [22, gaya('denio', 'laugh')], [32, gaya('yuan', 'laugh')], [37, rasa('yuan', 'note')], [45, gaya('giboron', 'talk')]] },
  // Valentine kelas 8 di koridor
  { g: 208, kenal: [[216, 'divayne'], [240, 'budstopan'], [264, 'colant'], [288, 'angel']], bg: 'corridor', tint: 'warm', fokus: [474, 458, 530, 560], main: [['yuer', 392, { anim: 'give' }], ['divayne', 424, { ...kiri, anim: 'idle' }], ['budstopan', 458, kiri], ['colant', 530], ['angel', 560, kiri]],
    aksi: [[2, gaya('divayne', 'laugh')], [3, rasa('divayne', '!')], [26, rasa('budstopan', 'note')], [44, gaya('colant', 'talk')], [50, rasa('colant', 'note')], [60, gaya('angel', 'laugh')], [74, rasa('angel', 'heart')]] },
  // Tantangan sepuluh ribu
  { g: 312, kenal: [[324, 'dalfres']], bg: 'yard', tint: 'dusk', fx: 'leaves', fokus: [424], main: [['relio', 406], ['dalfres', 444, kiri]], aksi: [[1, gaya('dalfres', 'talk')], [5, rasa('relio', '?')], [9, gaya('dalfres', 'give')], [18, rasa('relio', 'sweat')]] },
  // Kabar dari Michyia
  { g: 352, kenal: [[360, 'michyia']], bg: 'class9', tint: 'warm', fx: 'dust', fokus: [224], main: [['yuer', 194, bangku], ['michyia', 244, { ...kiri, anim: 'talk' }], ['n3', 70, bangku]], aksi: [[3, rasa('michyia', 'heart')], [10, rasa('yuer', '!')]] },
  // Kelas 4 SD
  { g: 384, kenal: [[392, 'angleyn'], [416, 'rodash'], [436, 'laboret'], [456, 'davain']], bg: 'sdclass', tint: 'memory', fokus: [300, 300, 242, 208], main: [['yuer', 176, sd], ['davain', 208, { ...kiri, ...sd }], ['laboret', 242, { ...kiri, ...sd }], ['rodash', 300, { ...kiri, ...sd }], ['angleyn', 410, { ...kiri, ...sd, anim: 'cross' }]],
    aksi: [[2, rasa('rodash', '!')], [5, rasa('angleyn', '!')], [26, gaya('rodash', 'laugh')], [29, rasa('rodash', 'laugh')], [42, gaya('laboret', 'laugh')], [49, rasa('laboret', 'laugh')], [69, rasa('davain', 'sweat')]] },
  // Mampir ke 9B
  { g: 480, kenal: [[488, 'thioson'], [508, 'gracyna'], [528, 'olivica']], bg: 'corridor', tint: 'morning', fokus: [330, 368, 396], main: [['denio', 252], ['thioson', 282, { ...kiri, anim: 'laugh' }], ['yuli', 340], ['gracyna', 368, { ...kiri, anim: 'talk' }], ['olivica', 396, kiri]],
    aksi: [[3, rasa('thioson', 'laugh')], [16, gaya('yuli', 'laugh')], [24, rasa('gracyna', 'light')], [36, gaya('olivica', 'laugh')], [43, rasa('olivica', 'laugh')]] },
  // Photo booth perpisahan
  { g: 544, kenal: [[560, 'noris'], [584, 'varelia'], [608, 'jozia'], [632, 'walley']], bg: 'farewell', fx: 'confetti', fokus: [540, 552, 580, 608], main: [['loren', 478, pesta], ['noris', 506, { ...kiri, ...pesta }], ['varelia', 552, { ...pesta, anim: 'wave' }], ['jozia', 580, { ...pesta, anim: 'cheer' }], ['walley', 608, { ...kiri, ...pesta, anim: 'laugh' }]],
    aksi: [[4, gaya('loren', 'laugh')], [32, gaya('varelia', 'cheer')], [37, rasa('varelia', 'note')], [61, rasa('jozia', 'laugh')], [74, gaya('walley', 'cheer')], [85, rasa('walley', 'laugh')]] },
];
export const TAMAT = 672, USAI = 736, NAMA = new Map(CAST.map(c => [c.id, c]));
export const besarP = (id: string) => `characters/${id}/credits.png`, warna = (id: string) => manifest.chars[id].color;
export const siap = (a?: Adegan) => Promise.all(a ? [loadBg(a.bg), ...a.kenal.map(([, id]) => load(besarP(id))), ...a.main.map(([id, , o]) => load(spriteP(id, o?.fit || 'smp')))] : []);

/** Kotak saat semua orang di adegan a sudah dikenalkan, jadi adegan berikutnya boleh disiapkan di baliknya. */
export const penuh = (a: Adegan) => a.kenal[a.kenal.length - 1][0] + 5;

// Kamera: bergeser halus di adegan pembuka, lalu di balik gambar beku ia pindah ke orang berikutnya.
export function kamera(w: World, a: Adegan, i: number) {
  w.zoom = 1; w.camX = w.clampX((a.ikut ? w.actors.get(a.ikut)?.x ?? 0 : 0) + a.fokus[Math.min(i, a.fokus.length - 1)]);
}
export async function pasang(w: World, a: Adegan) {
  await w.scene(a.bg); w.focus = ''; w.fx.clear(); w.parts = []; w.tint = a.tint || 'none'; for (const [id, x, o] of a.main) await w.put(id, x, o || {});
  a.fx?.split(',').forEach(f => w.fx.add(f)); kamera(w, a, 0); for (let i = 0; i < 60; i++) w.particles(.05);
}

// ---------- jam lagu ----------
const W = BEATS.waktu as [number, number][];
export function kotak(s: number) { let k = 1; while (k < W.length - 1 && W[k][1] < s) k++; const a = W[k - 1], b = W[k]; return a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]); }
export const clamp = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
export const outExpo = (v: number) => { const x = clamp(v); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); }, pelan = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
