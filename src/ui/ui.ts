// Antarmuka modern (DOM) di atas kanvas piksel.
import { $, clock, esc, input, onLang, settings, sleep, t, tr, until, type Key } from '../core/core';
import { sfx } from '../core/audio';
import type { Pair } from '../story/parser';
import { VH, VW, portraitReady, type World } from '../game/world';
import { faceOf, speaker } from '../data/cast';

export interface LogItem { who: string; text: Pair; think: boolean }
export class UI {
  stage: HTMLElement; world!: World; log: LogItem[] = []; fast = false; skip = false; cine = false; exploring = false; objective: Pair | null = null; onTap: ((x: number, y: number) => void) | null = null; tc: CanvasRenderingContext2D; covered = false;
  onPortrait: (id: string, expr: string) => boolean = () => false; dlg: HTMLElement; private cur: { who: string; text: Pair; think: boolean } | null = null; private shown = 0; private promptFor: (() => string) | null = null; barks = new Map<string, { el: HTMLElement; t: number }>();
  constructor(root: HTMLElement) {
    this.stage = root;
    root.insertAdjacentHTML('beforeend', `
      <div class="device"></div><canvas id="trans" width="${VW}" height="${VH}"></canvas><div class="bars"><i></i><i></i></div><div class="barks"></div>
      <div class="hud"><div class="obj" aria-live="polite"><span></span><b></b></div><div class="saved"></div><button class="hbtn pausebtn" type="button"><svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.500 5H17v14h-3.500z"/></svg></button></div>
      <div class="way"><svg viewBox="0 0 24 24"><path d="M4 9h8V4l9 8-9 8v-5H4z"/></svg><span></span></div>
      <div class="prompt"><kbd>E</kbd><span></span></div>
      <div class="touch"><div class="stick"><i></i></div><button class="act" type="button"></button></div>
      <button type="button" class="cepat"></button>
      <div class="dlg"><div class="name"></div><p></p><div class="dbtn"><button type="button" data-a="log"></button><button type="button" data-a="fast"></button><button type="button" data-a="skip"></button></div><i class="more"></i></div>
      <div class="bagian"></div><div class="card"><small></small><h2></h2></div><div class="layer"></div>`);
    this.dlg = root.querySelector('.dlg')!; this.tc = (root.querySelector('#trans') as HTMLCanvasElement).getContext('2d')!;
    this.dlg.querySelectorAll('button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); (b as HTMLElement).blur(); const a = b.dataset.a; if (a === 'log') this.showLog(); if (a === 'fast') this.setFast(!this.fast); if (a === 'skip' && !this.cine) { this.skip = true; sfx('ok'); } }));
    // Tombol ini selalu tampil selama Percepat menyala, karena kotak dialognya sendiri lewat terlalu cepat untuk diklik.
    this.q('.cepat').addEventListener('click', e => { e.stopPropagation(); (e.currentTarget as HTMLElement).blur(); this.setFast(false); sfx('back'); });
    root.addEventListener('pointerdown', e => { const el = e.target as HTMLElement; if (el.closest('button,input,select,.modal,.menu,.touch .stick,.quiz,.choices,.game')) return; const r = root.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH; if (this.onTap) this.onTap(x, y); else input.tap(); input.anyKeys += 2; });
    this.stick(); const relabel = () => { this.labels(); this.drawLine(); if (this.objective) this.setObjective(this.objective, false); }; onLang(relabel); this.labels();
  }
  q<T extends HTMLElement = HTMLElement>(s: string) { return this.stage.querySelector(s) as T; }
  labels() { this.q('[data-a=log]').textContent = t('log'); this.q('[data-a=fast]').textContent = t('fast'); this.q('[data-a=skip]').textContent = t('skip'); this.q('.cepat').textContent = t('fastOff'); this.q('.act').textContent = t('act'); this.q('.pausebtn').setAttribute('aria-label', t('pause')); if (this.promptFor) this.q('.prompt span').textContent = this.promptFor(); }
  setFast(b: boolean) { this.fast = b; this.q('[data-a=fast]').classList.toggle('on', b); this.q('.cepat').classList.toggle('show', b); }
  private stick() { const s = this.q('.stick'), k = s.firstElementChild as HTMLElement; let pid = -1; const mv = (e: PointerEvent) => { const r = s.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } k.style.transform = `translate(${x * 60}%,${y * 60}%)`; input.stickX = Math.abs(x) < .22 ? 0 : x; input.stickY = Math.abs(y) < .3 ? 0 : y; }; const up = () => { pid = -1; k.style.transform = ''; input.stickX = input.stickY = 0; }; s.addEventListener('pointerdown', e => { e.stopPropagation(); pid = e.pointerId; s.setPointerCapture(pid); mv(e); }); s.addEventListener('pointermove', e => e.pointerId === pid && mv(e)); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up); this.q('.act').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (this.promptFor) input.tap(); }); }
  setCine(b: boolean) { this.cine = b; this.stage.classList.toggle('cine', b); if (b) { this.setFast(false); this.skip = false; } }
  setExplore(b: boolean) { this.exploring = b; this.stage.classList.toggle('explore', b); if (!b) { input.stickX = input.stickY = 0; this.prompt(null); this.way(0, ''); } }
  // Penunjuk arah di tepi layar saat tujuan utama belum terlihat.
  way(side: -1 | 0 | 1, label: string) { const e = this.q('.way'); e.classList.toggle('show', !!side); if (!side) return; e.classList.toggle('l', side < 0); const s = e.querySelector('span')!; if (s.textContent !== label) s.textContent = label; }

  // ---------- dialog ----------
  private drawLine() { if (!this.cur) return; const { who, text, think } = this.cur, n = speaker(who), s = tr(text), p = this.dlg.querySelector('p')!; this.dlg.querySelector('.name')!.textContent = think ? t('inner') : n ? n.name : ''; this.dlg.style.setProperty('--c', n?.color || '#c9cede'); this.dlg.classList.toggle('think', think); this.dlg.classList.toggle('narr', !n); this.dlg.classList.toggle('right', !!n && who !== 'yuer' && !think); const k = Math.min(s.length, Math.floor(this.shown)); p.innerHTML = esc(s.slice(0, k)) + `<span class="ghost">${esc(s.slice(k))}</span>`; }
  async say(who: string, expr: string, text: Pair, think: boolean, fit: string) {
    this.log.push({ who, text, think }); if (this.log.length > 250) this.log.shift(); if (this.skip) return;
    const c = this.cur = { who, text, think }; this.shown = 0; const inCall = this.onPortrait(think ? '' : who, think ? '' : expr); this.world.say(think ? null : who);
    const sp = speaker(who), fid = faceOf(who); if (!inCall && !think && sp?.portrait) { const w8 = portraitReady(fid, fit); if (w8) await w8; if (this.cur !== c) return; const p = this.world.portrait, side = who === 'yuer' ? 1 : -1; this.world.portrait = { id: fid, expr, fit, side, dim: false, t: p && p.id === fid ? 1 : 0 }; } else this.world.portrait = null;
    this.dlg.classList.add('show'); this.dlg.classList.remove('done'); this.drawLine(); let hold = 0, blip = 0;
    await until(dt => {
      if (this.skip) return true; const len = tr(text).length, fast = this.fast || input.held('ControlLeft') || input.held('ControlRight');
      if (this.shown < len) { const ch = tr(text)[Math.floor(this.shown)]; const pause = ',.!?…'.includes(ch) ? .28 : 1; this.shown += dt * 42 * settings.textSpeed * pause * (fast ? 2.2 : 1); blip -= dt; if (blip <= 0 && !think && who !== '*') { sfx('text'); blip = .07; } if (input.ok()) this.shown = len; this.drawLine(); if (this.shown >= len) { this.dlg.classList.add('done'); this.world.say(null); } return false; }
      hold += dt; if (input.ok()) { sfx('next'); return true; } return fast && hold > .6 + len * .014; // tetap sempat dibaca
    });
    if (this.cur === c) this.cur = null; this.world.say(null);
  }
  hideDlg() { this.dlg.classList.remove('show'); this.world.portrait = null; this.world.say(null); this.onPortrait('', ''); }
  choice(opts: { text: Pair }[]): Promise<number> {
    return new Promise((ok, no) => { const el = $(`<div class="choices" role="group"></div>`); const draw = () => [...el.children].forEach((b, i) => b.querySelector('span')!.textContent = tr(opts[i].text)); let done = -1; opts.forEach((_, i) => { const b = $(`<button type="button"><span></span></button>`); b.onclick = () => { done = i; sfx('ok'); }; el.append(b); }); draw(); const off = onLang(draw); this.layer.append(el); this.focusNav(el); until(() => done >= 0).then(() => { off(); el.remove(); ok(done); }, e => { off(); el.remove(); no(e); }); });
  }
  get layer() { return this.q('.layer'); }
  focusNav(el: HTMLElement) { const f = () => [...el.querySelectorAll<HTMLElement>('button:not(:disabled),input,select')].filter(b => b.offsetParent !== null); if (document.documentElement.dataset.input !== 'touch') f()[0]?.focus({ preventScroll: true }); el.addEventListener('keydown', e => { const L = f(), i = L.indexOf(document.activeElement as HTMLElement), tg = document.activeElement as HTMLInputElement; const range = tg?.type === 'range'; let d = 0; if (e.code === 'ArrowDown' || e.code === 'KeyS') d = 1; if (e.code === 'ArrowUp' || e.code === 'KeyW') d = -1; if (!range && !tg?.closest?.('.seg')) { if (e.code === 'ArrowRight') d = 1; if (e.code === 'ArrowLeft') d = -1; } else if (tg?.closest?.('.seg')) { const S = [...tg.closest('.seg')!.querySelectorAll('button')]; const j = S.indexOf(tg as unknown as HTMLButtonElement); if (e.code === 'ArrowRight') { S[Math.min(S.length - 1, j + 1)].focus(); e.preventDefault(); } if (e.code === 'ArrowLeft') { S[Math.max(0, j - 1)].focus(); e.preventDefault(); } } if (d) { e.preventDefault(); L[(i + d + L.length) % L.length]?.focus(); sfx('move'); } }); }

  // ---------- HUD ----------
  setObjective(p: Pair | null, pop = true) { this.objective = p; const o = this.q('.obj'); if (!p || !p[0]) { o.classList.remove('show'); return; } o.querySelector('span')!.textContent = t('objective'); o.querySelector('b')!.textContent = tr(p); o.classList.add('show'); if (pop) { o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop'); } }
  prompt(f: (() => string) | null, x = 0, y = 0) { const p = this.q('.prompt'); this.q('.act').classList.toggle('on', !!f); if (!f) { p.classList.remove('show'); this.promptFor = null; return; } y = Math.max(y, 18); /* benda tinggi: labelnya tetap di dalam layar */ if (!this.promptFor || this.promptFor() !== f()) p.querySelector('span')!.textContent = f(); this.promptFor = f; p.style.left = x / VW * 100 + '%'; p.style.top = y / VH * 100 + '%'; p.classList.add('show'); }
  saved() { const s = this.q('.saved'); s.textContent = t('saved'); s.classList.remove('show'); void s.offsetWidth; s.classList.add('show'); }
  // Nama sub-bab: muncul sebentar di pojok begitu layar terbuka.
  private bab = 0; film = false; bagian(p: Pair | null) { const e = this.q('.bagian'); e.classList.remove('show'); this.bab = p ? 4.4 : 0; if (p) e.textContent = tr(p); }
  toast(k: Key) { const e = $(`<div class="toast" role="status"></div>`); e.textContent = t(k); this.stage.append(e); setTimeout(() => e.remove(), 5200); }
  bark(who: string, text: Pair, d = 2.6) { d = Math.max(d, 1.6 + tr(text).length * .07); this.barks.forEach(b => b.el.remove()); this.barks.clear(); const el = $(`<div class="bark"></div>`); el.textContent = tr(text); this.q('.barks').append(el); this.barks.set(who, { el, t: d }); this.log.push({ who, text, think: false }); return d; }
  update(dt: number) {
    if (this.bab > 0 && !this.covered && !this.film) { this.bab -= dt; this.q('.bagian').classList.toggle('show', this.bab > 0 && this.bab < 4); }
    const W = this.world, w = VW / W.zoom, h = VH / W.zoom; for (const [id, b] of this.barks) { b.t -= dt; const a = W.actors.get(id); if (b.t <= 0 || !a) { b.el.remove(); this.barks.delete(id); continue; } b.el.style.left = Math.max(9, Math.min(91, (a.x - (W.camX - w / 2)) / w * 100)) + '%'; b.el.style.top = (a.y - 72 - (180 - h)) / h * 100 + '%'; }
  }
  clear() { this.hideDlg(); this.bagian(null); this.barks.forEach(b => b.el.remove()); this.barks.clear(); this.layer.innerHTML = ''; this.q('.device').innerHTML = ''; this.setObjective(null); this.setExplore(false); this.setCine(false); this.setFast(false); this.skip = false; this.q('.card').classList.remove('show'); this.onTap = null; this.cur = null; }

  // ---------- transisi ----------
  private paint(kind: string, p: number, inn: boolean) { // p: 0 terbuka, 1 tertutup
    const c = this.tc, W = VW, H = VH; c.clearRect(0, 0, W, H); if (p <= 0) return; c.fillStyle = kind === 'white' ? '#fff8ea' : '#12101c'; if (p >= 1) { c.fillRect(0, 0, W, H); return; }
    if (settings.reduce) kind = 'fade';
    if (kind === 'iris') { const r = (1 - p) * 190; c.beginPath(); for (let y = 0; y < H; y++) { const d = y - 100, q = r * r - d * d, s = q > 0 ? Math.round(Math.sqrt(q)) : 0; c.fillRect(0, y, 160 - s, 1); c.fillRect(160 + s, y, 160 - s, 1); } }
    else if (kind === 'blinds') { const n = 10, w = W / n; for (let i = 0; i < n; i++) { const q = Math.max(0, Math.min(1, p * 1.8 - (inn ? n - 1 - i : i) / n * .8)); c.fillRect(Math.round(i * w + (inn ? w * (1 - q) : 0)), 0, Math.ceil(w * q), H); } }
    else if (kind === 'wipe') { const e = p * (W + 70); for (let y = 0; y < H; y++) { const k = Math.round(e - 70 * (y / H)); if (k > 0) { if (inn) c.fillRect(W - k, y, k, 1); else c.fillRect(0, y, k, 1); } } }
    else if (kind === 'tiles') { const s = 20; for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) { const d = (x + y) / 23, q = Math.max(0, Math.min(1, p * 2 - d)), z = Math.round(s * q); c.fillRect(x * s + (s - z >> 1), y * s + (s - z >> 1), z, z); } }
    else if (kind === 'phone') { const q = 1 - p, w = Math.round(W * q * q), h = Math.round(H * q), x = W - w >> 1, y = H - h >> 1; c.fillRect(0, 0, W, y); c.fillRect(0, y + h, W, H); c.fillRect(0, y, x, h); c.fillRect(x + w, y, W, h); c.fillStyle = '#5aa9e6'; if (w > 4) { c.fillRect(x, y, w, 1); c.fillRect(x, y + h - 1, w, 1); c.fillRect(x, y, 1, h); c.fillRect(x + w - 1, y, 1, h); } }
    else if (kind === 'curtain') { const w = Math.round(160 * p); c.fillRect(0, 0, w, H); c.fillRect(W - w, 0, w, H); c.fillStyle = '#26203a'; for (let i = 6; i < w; i += 12) { c.fillRect(i, 0, 2, H); c.fillRect(W - i, 0, 2, H); } }
    else if (kind === 'streak') { for (let y = 0; y < H; y += 6) { const q = Math.max(0, Math.min(1, p * 1.6 - ((y * 37) % 60) / 100)), w = Math.round(W * q); c.fillRect(inn ? 0 : W - w, y, w, 6); } }
    else { c.globalAlpha = Math.round(p * 8) / 8; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  }
  trans = 'fade';
  async cover(kind = 'fade', d = .55) { if (this.covered) return; this.hideDlg(); this.trans = kind; sfx(kind === 'fade' || kind === 'white' ? '' : 'whoosh'); let a = 0; this.covered = true; await until(dt => { a += dt / d; this.paint(kind, Math.min(1, a), false); return a >= 1; }); }
  async reveal(d = .6) { if (!this.covered) return; this.covered = false; let a = 0; const k = this.trans; await until(dt => { a += dt / d; this.paint(k, 1 - Math.min(1, a), true); return a >= 1; }); }
  openNow() { this.covered = false; this.paint('fade', 0, true); }
  async card(text: Pair, small: Pair, d = 2.2) { const c = this.q('.card'); const draw = () => { c.querySelector('h2')!.textContent = tr(text); c.querySelector('small')!.textContent = tr(small); }; draw(); const off = onLang(draw); c.classList.add('show'); try { let a = 0; await until(dt => { a += dt; return a > d || (a > .7 && input.ok()); }); c.classList.remove('show'); await sleep(.4); } finally { off(); c.classList.remove('show'); } }

  // ---------- jendela ----------
  modal(cls: string, html: string, onClose?: () => void) { const was = clock.paused; clock.paused = true; input.flush(); const m = $(`<div class="modal ${cls}" role="dialog" aria-modal="true"><div class="box">${html}</div></div>`); const prev = document.activeElement as HTMLElement | null; this.stage.append(m); this.modals.push({ m, close: () => { } }); const me = this.modals[this.modals.length - 1]; me.close = () => { this.modals.splice(this.modals.indexOf(me), 1); m.remove(); clock.paused = was; input.flush(); sfx('back'); prev?.focus?.({ preventScroll: true }); onClose?.(); }; this.focusNav(m); return { m, close: me.close }; }
  modals: { m: HTMLElement; close: () => void }[] = [];
  closeTop() { const x = this.modals[this.modals.length - 1]; if (x) x.close(); return !!x; }
  showLog() { const draw = () => this.log.map(l => { const s = speaker(l.who); return `<li class="${l.think ? 'think' : ''}">${s ? `<b style="color:${s.color}">${esc(l.think ? t('inner') : s.name)}</b>` : ''}<span>${esc(tr(l.text))}</span></li>`; }).join('') || `<li><span>${t('logEmpty')}</span></li>`; const { m, close } = this.modal('log', `<header><h3>${t('logTitle')}</h3><button type="button" class="x">${t('close')}</button></header><ol tabindex="0">${draw()}</ol>`); const ol = m.querySelector('ol')!; ol.scrollTop = ol.scrollHeight; (m.querySelector('.x') as HTMLElement).onclick = close; ol.addEventListener('keydown', e => e.stopPropagation()); }
  confirm(title: Key, body: Key, yes: Key, no: Key = 'cancel'): Promise<boolean> { return new Promise(ok => { let r = false; const { m, close } = this.modal('ask', `<h3>${t(title)}</h3><p>${t(body)}</p><footer><button type="button" class="no">${t(no)}</button><button type="button" class="yes pri">${t(yes)}</button></footer>`, () => ok(r)); (m.querySelector('.no') as HTMLElement).onclick = close; (m.querySelector('.yes') as HTMLElement).onclick = () => { r = true; close(); }; }); }
}
