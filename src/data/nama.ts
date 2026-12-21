// Nama tokoh utama. Naskah tetap ditulis dengan nama bawaan; penggantiannya terjadi saat teks ditampilkan.
export interface Nama { full: string; nick: string; short: string }
export const BAWAAN: Nama = { full: 'Yuervantio Garzarret', nick: 'Yuer', short: 'Er' };
const KEY = 'tdef.nama.v1', kata = (n: number, m: number) => new RegExp(`^[A-Za-z]{${n},${m}}$`);
/** Rapikan ketikan: spasi berlebih dibuang, huruf pertama tiap kata besar. */
export const rapi = (s: string) => s.trim().split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase() + (w === w.toUpperCase() ? w.slice(1).toLowerCase() : w.slice(1))).join(' ');
export const sah = { full: (s: string) => { const w = s.split(' '); return w.length === 2 && w.every(x => kata(2, 12).test(x)); }, nick: (s: string) => kata(2, 10).test(s), short: (s: string) => kata(2, 2).test(s) };
export let nama: Nama = BAWAAN;
try { const n = JSON.parse(localStorage.getItem(KEY) || 'null'); if (n && (['full', 'nick', 'short'] as const).every(k => typeof n[k] === 'string' && sah[k](n[k]))) nama = { full: n.full, nick: n.nick, short: n.short }; } catch { /* pakai nama bawaan */ }
/** null = kembali ke nama bawaan. */
export function pakaiNama(n: Nama | null) { nama = n || BAWAAN; try { if (n) localStorage.setItem(KEY, JSON.stringify(n)); else localStorage.removeItem(KEY); } catch { /* tetap berlaku selama game terbuka */ } }
const POLA = /\b(?:Yuervantio Garzarret|Yuervantio|YUER|Yuer|Er)\b/g;
export const gantiNama = (s: string) => nama === BAWAAN ? s : s.replace(POLA, m => m === BAWAAN.full ? nama.full : m === 'Yuervantio' ? nama.full.split(' ')[0] : m === 'YUER' ? nama.nick.toUpperCase() : m === 'Yuer' ? nama.nick : nama.short);
