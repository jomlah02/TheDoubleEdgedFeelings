// Inti: pengaturan, bahasa, simpanan, masukan, dan jam permainan yang bisa dijeda/dibatalkan.
import { gantiNama } from '../data/nama';
import id from '../locales/id';
import en from '../locales/en';
import type { Pair } from '../story/parser';

// ---------- pengaturan ----------
export interface Settings { lang: 'id' | 'en'; music: number; amb: number; sfx: number; textSize: number; textSpeed: number; reduce: boolean; touch: 'auto' | 'on' | 'off'; full: boolean }
const SKEY = 'tdef.settings.v1', GKEY = 'tdef.save.v1', PKEY = 'tdef.progress.v1';
const DEF: Settings = { lang: 'id', music: .7, amb: .6, sfx: .7, textSize: 1, textSpeed: 1, reduce: false, touch: 'auto', full: true };
function readSettings(): Settings { try { const r = JSON.parse(localStorage.getItem(SKEY) || '{}'); return { ...DEF, ...(r && typeof r === 'object' ? r : {}) }; } catch { return { ...DEF }; } }
export const settings: Settings = readSettings();
type Cb = () => void;
const langCbs = new Set<Cb>(), setCbs = new Set<Cb>();
export const onLang = (f: Cb) => { langCbs.add(f); return () => { langCbs.delete(f); }; };
export const onSettings = (f: Cb) => { setCbs.add(f); return () => { setCbs.delete(f); }; };
export function setSetting<K extends keyof Settings>(k: K, v: Settings[K]) { settings[k] = v; try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch { saveFailed(); } setCbs.forEach(f => f()); if (k === 'lang') langCbs.forEach(f => f()); }

// ---------- bahasa ----------
export type Key = keyof typeof id;
export function t(k: Key, v?: Record<string, string | number>): string { let s: string = (settings.lang === 'en' ? (en as Partial<Record<Key, string>>)[k] : undefined) ?? id[k]; if (v) for (const a in v) s = s.replace(`{${a}}`, String(v[a])); return s; }
export const tr = (p: Pair) => gantiNama((settings.lang === 'en' && p[1]) || p[0]);

// ---------- simpanan ----------
export interface Save { v: 1; sec: string; flags: string[]; at: number }
let failCb: Cb = () => { }; export const onSaveFail = (f: Cb) => { failCb = f; }; let warned = false;
function saveFailed() { if (!warned) { warned = true; failCb(); } }
// Alamat ?bagian=id (tombol "Coba di game" di editor): main langsung tanpa menyentuh simpanan.
export const TRY = import.meta.env.DEV ? new URLSearchParams(location.search).get('bagian') : null;
export function writeSave(s: Save): boolean { if (TRY) return true; try { localStorage.setItem(GKEY, JSON.stringify(s)); warned = false; return true; } catch { saveFailed(); return false; } }
export function readSave(valid: (sec: string) => boolean): { state: 'none' | 'ok' | 'bad'; save?: Save } {
  let raw: string | null = null; try { raw = localStorage.getItem(GKEY); } catch { return { state: 'none' }; }
  if (!raw) return { state: 'none' };
  try { const s = JSON.parse(raw) as Save; if (s.v === 1 && typeof s.sec === 'string' && valid(s.sec) && Array.isArray(s.flags)) return { state: 'ok', save: s }; } catch { /* rusak */ }
  return { state: 'bad' };
}
// Bagian yang pernah dicapai, terpisah dari simpanan utama, untuk menu Pilih Bab.
export function readProgress(): Record<string, string[]> { try { const r = JSON.parse(localStorage.getItem(PKEY) || '{}'); return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; } catch { return {}; } }
export function markProgress(sec: string, flags: string[]) { if (TRY) return; const p = readProgress(); p[sec] = flags; try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch { saveFailed(); } }
// Tamat = kredit cerita pernah dicapai. Sekali didapat, kredit di menu terbuka terus.
const EKEY = 'tdef.tamat.v1';
export function readEnd() { try { return localStorage.getItem(EKEY) === '1'; } catch { return false; } }
export function markEnd() { if (TRY) return; try { localStorage.setItem(EKEY, '1'); } catch { saveFailed(); } }
export function clearSave() { try { localStorage.removeItem(GKEY); } catch { /* abaikan */ } }

// ---------- jam + pembatalan ----------
export class Abort extends Error { }
type Task = { f: (dt: number) => boolean | void; ok: () => void; no: (e: Error) => void };
export const clock = { paused: false, time: 0, rate: 1, tasks: new Set<Task>() };
// Jalankan f tiap frame sampai mengembalikan true.
export function until(f: (dt: number) => boolean | void): Promise<void> { return new Promise((ok, no) => clock.tasks.add({ f, ok, no })); }
export const sleep = (s: number) => { let a = 0; return until(dt => (a += dt) >= s); };
export function abortAll() { const l = [...clock.tasks]; clock.tasks.clear(); l.forEach(x => x.no(new Abort('abort'))); }
export function tick(dt: number) { if (clock.paused) return; clock.time += dt; for (const k of [...clock.tasks]) { let d: boolean | void = false; try { d = k.f(dt); } catch (e) { clock.tasks.delete(k); k.no(e as Error); continue; } if (d) { clock.tasks.delete(k); k.ok(); } } }

// ---------- masukan ----------
const down = new Set<string>(); const pressed = new Set<string>();
export const input = {
  axis: 0, stickX: 0, stickY: 0, enabled: true, device: 'key' as 'key' | 'touch', anyKeys: 0,
  get x() { return !this.enabled ? 0 : Math.max(-1, Math.min(1, this.stickX + (down.has('ArrowRight') || down.has('KeyD') ? 1 : 0) - (down.has('ArrowLeft') || down.has('KeyA') ? 1 : 0))); },
  get y() { return !this.enabled ? 0 : Math.max(-1, Math.min(1, this.stickY + (down.has('ArrowDown') || down.has('KeyS') ? 1 : 0) - (down.has('ArrowUp') || down.has('KeyW') ? 1 : 0))); },
  get run() { return down.has('ShiftLeft') || down.has('ShiftRight') || Math.abs(this.stickX) > .85; },
  hit(...k: string[]) { if (!this.enabled) return false; for (const a of k) if (pressed.has(a)) { pressed.delete(a); return true; } return false; },
  ok() { return this.hit('Space', 'Enter', 'KeyE', 'Tap'); },
  held(k: string) { return this.enabled && down.has(k); },
  tap(k = 'Tap') { pressed.add(k); },
  endFrame() { pressed.clear(); this.anyKeys = 0; },
  flush() { pressed.clear(); down.clear(); this.stickX = this.stickY = 0; },
};
export function bindInput(onEsc: Cb) {
  addEventListener('keydown', e => {
    const el = document.activeElement as HTMLElement | null, ui = el && el !== document.body && /^(INPUT|SELECT|BUTTON)$/.test(el.tagName);
    if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) onEsc(); return; }
    if (ui && el!.closest('.modal, .menu, .choices, .quiz, .booth')) return; // biarkan tombol fokus bekerja
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.code)) e.preventDefault();
    document.documentElement.dataset.input = 'key';
    if (!e.repeat) { down.add(e.code); pressed.add(e.code); } if (e.key.length === 1 || e.code === 'Enter') input.anyKeys++;
  });
  addEventListener('keyup', e => down.delete(e.code));
  addEventListener('blur', () => input.flush());
  addEventListener('pointerdown', e => { document.documentElement.dataset.input = e.pointerType === 'touch' ? 'touch' : 'key'; }, true);
}
export const $ = <T extends HTMLElement = HTMLElement>(html: string): T => { const d = document.createElement('template'); d.innerHTML = html.trim(); return d.content.firstElementChild as T; };
export const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
