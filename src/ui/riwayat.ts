// Riwayat dialog: kiri daftar bab dan sub-bab, kanan percakapannya sebagai balon chat.
import { esc, t, tr, TRY } from '../core/core';
import type { Pair, Section } from '../story/parser';
import { fitOf } from '../game/world';
import { faceOf, shortName, speaker } from '../data/cast';
import { face } from './devices';
import type { UI } from './ui';

export interface LogItem { sec: string; who: string; text: Pair; think: boolean; expr?: string; fit?: string; hp?: boolean }

// Disimpan per bagian supaya bab sebelumnya tetap bisa dibaca setelah game ditutup. Kalau gagal, riwayat tetap jalan selama game terbuka.
const KEY = 'tdef.riwayat.v1'; type Baris = [string, string, string, string, number, string?, string?];
export function bacaRiwayat(): LogItem[] {
  if (TRY) return []; try { const a = JSON.parse(localStorage.getItem(KEY) || '[]') as Baris[]; return a.filter(b => Array.isArray(b) && typeof b[2] === 'string').map(([sec, who, id, en, c, expr, fit]) => ({ sec, who, text: [id, en] as Pair, think: !!(c & 1), hp: !!(c & 2), expr, fit })); } catch { return []; }
}
export function simpanRiwayat(L: LogItem[]) { if (TRY) return; try { localStorage.setItem(KEY, JSON.stringify(L.map((l): Baris => [l.sec, l.who, l.text[0], l.text[1], (l.think ? 1 : 0) | (l.hp ? 2 : 0), l.expr, l.fit]))); } catch { /* riwayat bukan simpanan penting */ } }
export function hapusRiwayat() { try { localStorage.removeItem(KEY); } catch { /* abaikan */ } }

const wajah = new Map<string, Promise<string>>();
function gambar(id: string, fit: string, expr: string) { const k = [id, fit, expr].join(); let p = wajah.get(k); if (!p) wajah.set(k, p = face(id, fit, expr, 48).then(c => c.toDataURL()).catch(() => '')); return p; }

export function bukaRiwayat(ui: UI) {
  const isi = new Map<string, LogItem[]>(); for (const l of ui.log) { const a = isi.get(l.sec); if (a) a.push(l); else isi.set(l.sec, [l]); }
  const ada: Section[] = ui.sections.filter(s => isi.has(s.id)), { m, close } = ui.modal('log', `<header><h3>${t('logTitle')}</h3><button type="button" class="x">${t('close')}</button></header><div class="dua"><div class="daftar"></div><div class="obrol" tabindex="0"></div></div>`);
  (m.querySelector('.x') as HTMLElement).onclick = close; const D = m.querySelector('.daftar') as HTMLElement, O = m.querySelector('.obrol') as HTMLElement; O.addEventListener('keydown', e => { if (e.code !== 'Escape') e.stopPropagation(); });
  if (!ada.length) { m.classList.add('kosong'); O.innerHTML = `<p class="nar">${t('logEmpty')}</p>`; return; }
  let bab = ''; for (const s of ada) { if (s.chapter[0] !== bab) { bab = s.chapter[0]; D.insertAdjacentHTML('beforeend', `<h4>${esc(tr(s.chapter))}</h4>`); } D.insertAdjacentHTML('beforeend', `<button type="button" data-s="${esc(s.id)}">${esc(tr(s.title))}</button>`); }
  const buka = (s: Section, bawah: boolean) => {
    D.querySelectorAll('button').forEach(b => { const on = b.dataset.s === s.id; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'nearest' }); });
    let h = `<h4><small>${esc(tr(s.chapter))}</small>${esc(tr(s.title))}</h4>`, lalu = '';
    for (const l of isi.get(s.id)!) {
      const sp = speaker(l.who); if (!sp) { h += `<p class="nar">${esc(tr(l.text))}</p>`; lalu = ''; continue; }
      const k = l.who + (l.think ? 1 : 0) + (l.hp ? 1 : 0), aku = l.who === 'yuer', baru = k !== lalu; lalu = k; const cap = [l.think ? t('inner') : shortName(l.who), l.hp ? t('logChat') : ''].filter(Boolean).join(' · ');
      h += `<div class="b${aku ? ' aku' : ''}${l.think ? ' batin' : ''}${baru ? ' baru' : ''}" style="--c:${sp.color}">${baru ? `<i data-id="${esc(l.who)}" data-f="${esc(l.fit || fitOf(faceOf(l.who), 'smp'))}" data-e="${esc(l.expr || 'neutral')}"></i><b>${esc(cap)}</b>` : ''}<span>${esc(tr(l.text))}</span></div>`;
    }
    const n = ada[ada.indexOf(s) + 1]; if (n) h += `<button type="button" class="lanjut">${t('logNext')}: ${esc(tr(n.title))}</button>`;
    O.innerHTML = h; O.scrollTop = bawah ? O.scrollHeight : 0; const nx = O.querySelector('.lanjut') as HTMLElement | null; if (nx && n) nx.onclick = () => { buka(n, false); O.focus({ preventScroll: true }); };
    // Wajah digambar saat hampir terlihat saja, supaya bagian panjang tetap ringan dibuka.
    const lihat = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { lihat.unobserve(e.target); const q = e.target as HTMLElement; void gambar(q.dataset.id!, q.dataset.f!, q.dataset.e!).then(u => { if (u) q.style.backgroundImage = `url(${u})`; }); } }, { root: O, rootMargin: '200px' }); O.querySelectorAll('i[data-id]').forEach(q => lihat.observe(q));
  };
  D.querySelectorAll('button').forEach(b => b.onclick = () => buka(ada.find(s => s.id === b.dataset.s)!, false)); const kini = ada.find(s => s.id === ui.bagianKini); buka(kini || ada[ada.length - 1], true); O.focus({ preventScroll: true });
}
