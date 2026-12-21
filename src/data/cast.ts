// Identitas 25 karakter.
import { nama } from './nama';
import { settings } from '../core/core';
import { manifest } from '../game/world';
export interface Cast { id: string; full: string; nick: string; short: string }
export const CAST: Cast[] = [
  ['yuer', 'Yuervantio Garzarret', 'Yuer', 'Er'],
  ['loren', 'Loren Verbetha', 'Loren', 'Ren'],
  ['relio', 'Relio Fathur', 'Relio', 'El'],
  ['remyne', 'Remyne Chidorenora', 'Remyne', 'Re'],
  ['colant', 'Colant Jarsco', 'Colant', 'Lant'],
  ['divayne', 'Divayne Dolfredy', 'Divayne', 'Vayne'],
  ['yuli', 'Yuliste Lieno', 'Yuli', 'Yul'],
  ['denio', 'Denio Stazad', 'Den', 'Den'],
  ['thioson', 'Thioson Berldigro', 'Thioson', 'Thio'],
  ['dalfres', 'Dalfres Farrensiud', 'Dalfres', 'Alfres'],
  ['noris', 'Danoris Raven', 'Noris', 'Nor'],
  ['michyia', 'Michyia Willia', 'Michyia', 'chyi'],
  ['budstopan', 'Budstopan El Diagnor', 'Budstopan', 'Bud'],
  ['angleyn', 'Angleyn Chonadra', 'Gleyn', 'gle'],
  ['davain', 'Davain Daraina', 'Davain', 'Dav'],
  ['laboret', 'Laboret Devictant', 'Laboret', 'Aboret'],
  ['rodash', 'Rodash Molirt', 'Rodash', 'Dash'],
  ['angel', 'Angelif Esaferia', 'Angel', 'ngel'],
  ['varelia', 'Varelia Nesada', 'Varelia', 'Var'],
  ['jozia', 'Jozia Limonelle', 'Jozia', 'Joz'],
  ['walley', 'Walley Cortocil', 'Walley', 'Alley'],
  ['gracyna', 'Gracyna Lueryl', 'Gracyna', 'Grace'],
  ['olivica', 'Hibia Olivica', 'Olivica', 'Liv'],
  ['yuan', 'Desyarah Yuandee', 'Yuandee', 'Yuan'],
  ['giboron', 'Giboron Dexterdam', 'Giboron', 'Giboron'],
].map(([id, full, nick, short]) => ({ id, full, nick, short }));
// Nama tokoh utama bisa diganti pemain, jadi selalu dibaca dari data/nama.ts.
for (const k of ['full', 'nick', 'short'] as const) Object.defineProperty(CAST.find(c => c.id === 'yuer')!, k, { get: () => nama[k], enumerable: true });
const BY = new Map(CAST.map(c => [c.id, c]));
// Pembicara tanpa nama
const EXTRA: Record<string, [string, string]> = {
  guru: ['Guru', 'Teacher'], guru1: ['Guru', 'Teacher'], guru2: ['Guru', 'Teacher'], pembina: ['Pembina Pramuka', 'Scout Supervisor'], siswa: ['Siswa', 'Student'], siswi: ['Siswi', 'Student'], n1: ['Siswa', 'Student'], n2: ['Siswa', 'Student'], n3: ['Siswa', 'Student'], n4: ['Siswa', 'Student'], n5: ['Siswi', 'Student'], n6: ['Siswi', 'Student'], n7: ['Siswi', 'Student'], n8: ['Siswi', 'Student'], semua: ['Semua', 'Everyone'], bertiga: ['Yuer, Relio & Remyne', 'Yuer, Relio & Remyne'], fotografer: ['Penjaga Booth', 'Booth Attendant'],
};
// Gambar yang dipakai pembicara umum
const FACE: Record<string, string> = { guru: 'guru1', siswa: 'n1', siswi: 'n5', fotografer: 'n3' };
export const faceOf = (id: string) => FACE[id] || id;
export const SPEAKERS = new Set(['*', ...BY.keys(), ...Object.keys(EXTRA)]);
export function speaker(id: string): { name: string; color: string; portrait: boolean } | null { const c = BY.get(id); if (c) return { name: c.full, color: manifest.chars[id].color, portrait: true }; const e = EXTRA[id]; return e ? { name: e[settings.lang === 'en' ? 1 : 0], color: '#c9cede', portrait: !!manifest.chars[faceOf(id)] } : null; }
export const shortName = (id: string) => BY.get(id)?.nick || speaker(id)?.name || id;
