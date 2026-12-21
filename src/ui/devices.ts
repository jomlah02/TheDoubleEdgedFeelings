// Antarmuka HP dan komputer tiruan: chat, video call, Zoom sekolah.
import { $, esc, input, onLang, settings, sleep, t, tr, until } from '../core/core';
import { music, nowPlaying, sfx } from '../core/audio';
import type { Pair } from '../story/parser';
import { load, manifest, portraitP } from '../game/world';
import { faceOf, speaker, shortName } from '../data/cast';
import type { UI } from './ui';

export class Devices {
  chat: { el: HTMLElement; list: HTMLElement; msgs: { who: 'in' | 'out' | 'sys'; text: Pair; time: string; el: HTMLElement }[]; who: string; status: Pair; time: string } | null = null;
  call: { el: HTMLElement; tiles: Map<string, { cv: HTMLCanvasElement; el: HTMLElement; fit: string; on: boolean; expr: string; bg: string }>; title: Pair } | null = null;
  constructor(private ui: UI) { onLang(() => this.relabel()); ui.onPortrait = (id, e) => this.speak(id, e); }
  private get host() { return this.ui.q('.device'); }
  relabel() { const c = this.chat; if (c) { c.el.querySelector('.st')!.textContent = tr(c.status); c.msgs.forEach(m => m.el.querySelector('span')!.textContent = tr(m.text)); } if (this.call) this.call.el.querySelector('header b')!.textContent = tr(this.call.title); }

  // ---------- chat ----------
  async chatOpen(who: string, status: Pair, time = '19:20') {
    this.chatClose(); const s = speaker(who)!; const el = $(`<div class="phone"><header><i class="av"></i><div><b>${esc(shortName(who))}</b><small class="st"></small></div><time>${time}</time></header><div class="msgs"></div><footer><div class="field"><span></span><i></i></div><button type="button" tabindex="-1" aria-label="send"><svg viewBox="0 0 24 24"><path d="M3 11.500 21 3l-6.500 18-3-7.500z"/></svg></button></footer></div>`);
    this.chat = { el, list: el.querySelector('.msgs')!, msgs: [], who, status, time }; this.relabel(); this.host.append(el); this.ui.stage.classList.add('phoneup'); const av = el.querySelector('.av') as HTMLElement; av.style.setProperty('--c', s.color); if (s.portrait) av.append(await face(who, 'casual', 'neutral', 40)); sfx('whoosh'); await sleep(.35);
  }
  time(v: string) { if (this.chat) { this.chat.time = v; this.chat.el.querySelector('time')!.textContent = v; } }
  status(p: Pair) { if (this.chat) { this.chat.status = p; this.relabel(); } }
  private add(who: 'in' | 'out' | 'sys', text: Pair) { const c = this.chat!; const el = $(`<div class="m ${who}"><span></span>${who === 'sys' ? '' : `<time>${c.time}</time>`}</div>`); el.querySelector('span')!.textContent = tr(text); c.list.append(el); c.msgs.push({ who, text, time: c.time, el }); c.list.scrollTop = c.list.scrollHeight; if (who !== 'sys') this.ui.catat({ who: who === 'in' ? c.who : 'yuer', text, think: false, hp: true }); return el; }
  private next(baca = .5) { return until(dt => this.ui.skip || input.ok() || (this.ui.fast && (baca -= dt) <= 0)); }
  // Menunggu pemain selalu disertai tulisan, supaya tidak dikira macet.
  private async waitHint(baca = .8) { const c = this.chat!, h = $(`<div class="hint type send">${t(document.documentElement.dataset.input === 'touch' ? 'goTouch' : 'goHint')}</div>`); c.el.classList.add('waiting'); c.el.querySelector('footer')!.before(h); c.list.scrollTop = c.list.scrollHeight; try { await this.next(baca); } finally { h.remove(); c.el.classList.remove('waiting'); } }
  // reply: sesudah pesan ini giliran pemain membalas, jadi ajakan mengetik muncul sendiri setelah pesannya sempat dibaca.
  async in(text: Pair, typing = 1.1, reply = false) { const c = this.chat!; if (!this.ui.skip) { const d = $(`<div class="m in dots"><span><i></i><i></i><i></i></span></div>`); c.list.append(d); c.list.scrollTop = c.list.scrollHeight; try { await sleep(this.ui.fast ? typing * .5 : typing); } finally { d.remove(); } } this.add('in', text); sfx('msg'); if (this.ui.skip) return; await sleep(.25); if (!reply) return this.waitHint(.6 + tr(text).length * .014); let w = (.5 + tr(text).length * .03) / settings.textSpeed; await until(dt => (w -= dt * (this.ui.fast ? 2 : 1)) <= 0 || this.ui.skip || input.ok()); }
  // Pemain benar-benar mengetik: tombol apa pun memunculkan huruf berikutnya.
  async out(text: Pair) {
    const c = this.chat!, f = c.el.querySelector('.field') as HTMLElement, sp = f.querySelector('span')!; if (!this.ui.skip) {
      c.el.classList.add('typing'); const hint = $(`<div class="hint type">${t(document.documentElement.dataset.input === 'touch' ? 'typeTouch' : 'typeHint')}</div>`); c.el.querySelector('footer')!.before(hint); c.list.scrollTop = c.list.scrollHeight; let n = 0, idle = 0; try {
        await until(dt => { const s = tr(text); idle += dt; if (input.anyKeys) { n += Math.max(2, s.length / 14) * Math.min(3, input.anyKeys); input.anyKeys = 0; idle = 0; sfx('key'); } if (this.ui.fast || idle > 6) n += dt * 26; if (this.ui.skip) n = 999; n = Math.min(n, s.length); sp.textContent = s.slice(0, Math.floor(n)); c.list.scrollTop = c.list.scrollHeight; if (n >= s.length) { input.hit('Tap', 'Space', 'Enter', 'KeyE'); return true; } return false; });
        hint.classList.add('send'); hint.textContent = t(document.documentElement.dataset.input === 'touch' ? 'sendTouch' : 'sendHint'); if (!this.ui.skip) { await sleep(.12); await this.next(); }
      } finally { hint.remove(); c.el.classList.remove('typing'); sp.textContent = ''; }
    } this.add('out', text); sfx('send'); await sleep(this.ui.skip ? 0 : .35);
  }
  async sys(text: Pair, quick = false) { this.add('sys', text); if (!quick) await sleep(this.ui.skip ? 0 : .8); }
  async idle(d: number) { const c = this.chat!; const x = $(`<div class="m in dots"><span><i></i><i></i><i></i></span></div>`); c.list.append(x); c.list.scrollTop = c.list.scrollHeight; try { await sleep(d); } finally { x.remove(); } }
  chatClose() { if (this.chat) { this.chat.el.remove(); this.chat = null; } this.ui.stage.classList.remove('phoneup'); }

  // ---------- panggilan video ----------
  async callOpen(kind: string, title: Pair, who: string[], fit: string, names: boolean) {
    this.callClose(); const el = $(`<div class="call ${kind} n${who.length}"><header><b></b><span class="live"></span></header><div class="grid"></div><footer><i class="mic"></i><i class="cam"></i><i class="end"></i></footer></div>`); const tiles: NonNullable<Devices['call']>['tiles'] = new Map(); const B = ['#34506e', '#6b4a5c', '#3f5f55', '#6a5a3e', '#4a4872', '#5c3f46', '#3a5c6b', '#5d5568'];
    for (const [i, w] of who.entries()) { const [id, off] = w.split(':'); const s = speaker(id)!, d = $(`<div class="tile"><canvas width="112" height="84"></canvas><span class="in">${esc(s.name.slice(0, 1))}</span><label></label></div>`); (d.querySelector('label') as HTMLElement).textContent = names ? s.name : shortName(id); const bg = B[i % B.length]; d.style.setProperty('--c', s.color); el.querySelector('.grid')!.append(d); const f = s.portrait ? fit : ''; if (f) await load(portraitP(faceOf(id), f)); tiles.set(id, { cv: d.querySelector('canvas')!, el: d, fit: f, on: off !== 'off' && !!f, expr: 'neutral', bg }); }
    this.call = { el, tiles, title }; this.relabel(); this.host.append(el); tiles.forEach((_, k) => this.tile(k)); this.ui.stage.classList.add('incall');
  }
  async ring(who: string, label: Pair) { const old = nowPlaying(); music('none'); const el = $(`<div class="ring"><i class="av"></i><b></b><small>${t('incoming')}</small><button type="button">${t('answer')}</button></div>`); el.querySelector('b')!.textContent = tr(label); (el.querySelector('.av') as HTMLElement).style.setProperty('--c', speaker(who)?.color || '#888'); this.host.append(el); let ok = this.ui.skip, w = 0, lama = 0; (el.querySelector('button') as HTMLElement).onclick = () => { ok = true; }; try { await until(dt => { w -= dt; if (w <= 0) { sfx('ring'); w = 2.4; } lama += dt; return ok || (this.ui.fast && lama > 1.5) || input.ok(); }); } finally { el.remove(); music(old); } sfx('ok'); }
  tile(id: string) { const c = this.call?.tiles.get(id); if (!c) return; c.el.classList.toggle('off', !c.on); const x = c.cv.getContext('2d')!; x.imageSmoothingEnabled = false; x.fillStyle = c.bg; x.fillRect(0, 0, 112, 84); x.fillStyle = '#ffffff12'; x.fillRect(8, 10, 22, 30); x.fillRect(84, 8, 20, 16); x.fillRect(0, 66, 112, 18); if (!c.fit) return; void load(portraitP(faceOf(id), c.fit)).then(i => { if (!i || !this.call) return; const e = Math.max(0, manifest.portrait.expr.indexOf(c.expr)); x.drawImage(i, e % 6 * 100, (e / 6 | 0) * 112, 100, 84, 6, 2, 100, 84); }); }
  cam(id: string, on: boolean) { const c = this.call?.tiles.get(id); if (c) { c.on = on; this.tile(id); sfx(on ? 'ok' : 'back'); } }
  expr(id: string, e: string) { const c = this.call?.tiles.get(id); if (c) { c.expr = e; this.tile(id); } }
  speak(id: string, e: string): boolean { if (!this.call) return false; this.call.tiles.forEach((c, k) => c.el.classList.toggle('talk', k === id)); if (id && e && this.call.tiles.has(id)) this.expr(id, e); return true; }
  callClose() { if (this.call) { this.call.el.remove(); this.call = null; } this.ui.stage.classList.remove('incall'); }
  reset() { this.chat = null; this.call = null; this.ui.stage.classList.remove('incall', 'phoneup'); this.host.innerHTML = ''; }
}
export async function face(id: string, fit: string, expr: string, size: number) { const c = document.createElement('canvas'); c.width = c.height = size; const i = await load(portraitP(faceOf(id), fit)), e = Math.max(0, manifest.portrait.expr.indexOf(expr)), x = c.getContext('2d')!; x.imageSmoothingEnabled = false; if (i) x.drawImage(i, e % 6 * 100 + 52 - size / 2, (e / 6 | 0) * 112 + 46 - size / 2, size, size, 0, 0, size, size); return c; }
