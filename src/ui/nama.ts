// Pilihan nama tokoh utama saat Permainan Baru: bawaan, atau tiga pertanyaan satu per satu.
import { esc, t, type Key } from '../core/core';
import { sfx } from '../core/audio';
import { BAWAAN, rapi, sah, type Nama } from '../data/nama';
import { CAST } from '../data/cast';
import type { UI } from './ui';

const TANYA = [['full', 'nmFull', 'nmFullHint', 'nmFullErr', 26], ['nick', 'nmNick', 'nmNickHint', 'nmNickErr', 10], ['short', 'nmShort', 'nmShortHint', 'nmShortErr', 2]] as const;
/** undefined = batal, null = nama bawaan. */
export function tanyaNama(ui: UI): Promise<Nama | null | undefined> {
  return new Promise(ok => {
    let hasil: Nama | null | undefined; const isi: Nama = { full: '', nick: '', short: '' }, { m, close } = ui.modal('nama', '', () => ok(hasil)), box = m.querySelector('.box') as HTMLElement, q = <T extends HTMLElement = HTMLElement>(s: string) => box.querySelector(s) as T;
    const tombol = (c: string, k: Key) => `<button type="button" class="${c}">${t(k)}</button>`, selesai = (n: Nama | null) => { hasil = n; close(); };
    const awal = () => {
      box.innerHTML = `<h3>${t('nmTitle')}</h3><p>${t('nmBody')}</p><p class="info">${t('nmDefault', { full: BAWAAN.full, nick: BAWAAN.nick, short: BAWAAN.short })}</p><footer>${tombol('batal', 'cancel')}${tombol('sendiri', 'nmOwn')}${tombol('bawaan pri', 'nmUse')}</footer>`;
      q('.batal').onclick = close; q('.sendiri').onclick = () => { sfx('ok'); tanya(0); }; q('.bawaan').onclick = () => selesai(null); q('.bawaan').focus({ preventScroll: true });
    };
    const tanya = (i: number) => {
      const [k, judul, petunjuk, galat, max] = TANYA[i]; if (!isi[k]) isi[k] = k === 'nick' ? isi.full.split(' ')[0].slice(0, 10) : k === 'short' ? rapi(isi.nick.slice(0, 2)) : '';
      box.innerHTML = `<small class="ke">${i + 1} / ${TANYA.length}</small><h3><label for="nmIsi">${t(judul)}</label></h3><input id="nmIsi" type="text" maxlength="${max}" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next" value="${esc(isi[k])}"><p class="ket" aria-live="polite">${t(petunjuk)}</p><footer>${tombol('mundur', 'back')}${tombol('maju pri', 'nmNext')}</footer>`;
      const inp = q<HTMLInputElement>('input'), ket = q('.ket'); inp.focus({ preventScroll: true }); inp.select();
      const maju = () => {
        const v = rapi(inp.value), bentrok = k !== 'full' && CAST.some(c => c.id !== 'yuer' && (c.nick === v || (k === 'short' && c.short === v)));
        if (!sah[k](v) || bentrok) { ket.textContent = t(bentrok ? 'nmTaken' : galat); ket.classList.add('salah'); sfx('bad'); inp.focus({ preventScroll: true }); return; }
        isi[k] = v; sfx('ok'); if (i < 2) tanya(i + 1); else periksa();
      };
      // Tombol ketikan tidak boleh ikut menggerakkan menu atau permainan.
      inp.onkeydown = e => { if (e.code === 'Escape') return; e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!e.repeat) maju(); } };
      inp.oninput = () => { if (ket.classList.contains('salah')) { ket.classList.remove('salah'); ket.textContent = t(petunjuk); } };
      q('.maju').onclick = maju; q('.mundur').onclick = () => { sfx('back'); if (i) tanya(i - 1); else awal(); };
    };
    const periksa = () => {
      box.innerHTML = `<h3>${t('nmCheck')}</h3><dl>${TANYA.map(([k, , , , ]) => `<dt>${t(k === 'full' ? 'nmFullL' : k === 'nick' ? 'credNick' : 'credShort')}</dt><dd>${esc(isi[k])}</dd>`).join('')}</dl><footer>${tombol('mundur', 'nmEdit')}${tombol('mulai pri', 'nmStart')}</footer>`;
      q('.mundur').onclick = () => { sfx('back'); tanya(0); }; q('.mulai').onclick = () => selesai({ ...isi }); q('.mulai').focus({ preventScroll: true });
    };
    awal();
  });
}
