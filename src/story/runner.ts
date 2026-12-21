// Menjalankan naskah .tdef: menerjemahkan node menjadi adegan, dialog, eksplorasi, dan minigame.
import { Abort, abortAll, input, markEnd, markProgress, sleep, tr, until, writeSave } from '../core/core';
import { amb, music, sfx } from '../core/audio';
import { FOOT, VW, World, fitOf, load, loadBg, portraitP, spriteP } from '../game/world';
import type { UI } from '../ui/ui';
import { Devices } from '../ui/devices';
import { booth, mabar, pbb, quiz, rainRun } from '../ui/games';
import { ending } from '../ui/credits';
import { gantiHari } from '../ui/hari';
import { Film, siapkanFilm } from '../sinema/film';
import { faceOf, speaker } from '../data/cast';
import { walk, type Node, type Section } from './parser';

// perintah yang tidak perlu menunggu layar terbuka
const SETUP = new Set(['scene', 'put', 'rm', 'face', 'anim', 'tint', 'fx', 'music', 'amb', 'fit', 'cam', 'zoom', 'follow', 'cine', 'flag', 'call', 'chat', 'scroll', 'if', 'card', 'objective', 'alpha', 'pace', 'ending', 'cover', 'film']);
const STOPSKIP = new Set(['scene', 'explore', 'choice', 'game', 'card', 'run', 'ending', 'call', 'ring']);

export class Runner {
  flags = new Set<string>(); dev: Devices; film: Film; running = false; lastX = new Map<string, number>(); section = ''; spots: (() => { n: Node; done: boolean; x: number; y: number }[]) | null = null; seen = new Set<Node>();
  constructor(public world: World, public ui: UI, public sections: Section[], private onEnd: () => void, private onError: (e: unknown) => void) { this.dev = new Devices(ui); this.film = new Film(world, ui); }
  stop() { this.running = false; abortAll(); this.film.tutup(); this.dev.reset(); this.ui.clear(); this.world.fx.clear(); this.world.hook = null; }
  async start(sec: string, flags: string[] = []) {
    this.stop(); await Promise.resolve(); this.flags = new Set(flags); this.running = true; siapkanFilm(); let i = Math.max(0, this.sections.findIndex(s => s.id === sec));
    try {
      for (; i < this.sections.length && this.running; i++) {
        const s = this.sections[i]; this.section = s.id; if (writeSave({ v: 1, sec: s.id, flags: [...this.flags], at: Date.now() })) this.ui.saved(); markProgress(s.id, [...this.flags]);
        this.preload(s.nodes); if (this.sections[i + 1]) this.preload(this.sections[i + 1].nodes); this.ui.bagian(s.title); this.ui.masuk(s.id); await this.exec(s.nodes); this.ui.setCine(false);
      }
      if (this.running) { this.running = false; this.ui.masuk(''); this.onEnd(); }
    } catch (e) { if (e instanceof Abort) return; this.running = false; console.error(e); this.onError(e); }
  }
  preload(nodes: Node[]) { let fit = 'smp'; walk(nodes, n => { if (n.t === 'cmd' && n.name === 'scene') void loadBg(n.args[0]); if (n.t === 'cmd' && n.name === 'put') { fit = n.kv.fit || 'smp'; void load(spriteP(n.args[0], fit)); void load(portraitP(n.args[0], fit)); } }); }
  fit(id: string) { return this.world.actors.get(id)?.fit || fitOf(faceOf(id), 'smp'); }

  private reply = false;
  async exec(nodes: Node[]) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i], nx = nodes[i + 1]; this.reply = nx?.t === 'cmd' && (nx.name === 'choice' || nx.name === 'chat' && nx.args[0] === 'out');
      if (n.t === 'cmd' && STOPSKIP.has(n.name)) this.ui.skip = false;
      const chained = n.t === 'say' && nodes[i + 1]?.t === 'say';
      if (!(n.t === 'cmd' && SETUP.has(n.name))) await this.ui.reveal();
      if (n.t === 'say') { await this.ui.say(n.name, n.expr, n.text, n.think, this.fit(n.name)); if (!chained) { this.ui.hideDlg(); } continue; }
      if (n.t === 'cmd') await this.cmd(n);
    }
  }
  private x(v: string): number { const a = this.world.actors.get(v); return a ? a.x : +v; }
  private async maybe(n: Node, p: Promise<void>) { const bg = n.args.includes('&'); if (bg) { p.catch(() => { }); return; } await p; }

  async cmd(n: Node) {
    const { world: w, ui, dev } = this, [a, b] = n.args, A = w.actors, sk = ui.skip;
    switch (n.name) {
      case 'scene': {
        if (n.kv.via !== 'cut') { await ui.cover(n.kv.via || 'fade'); this.film.tutup(); } dev.reset(); ui.setObjective(null); await w.scene(a); w.tint = b || 'none'; if (n.kv.music) music(n.kv.music); if (n.kv.amb) amb(n.kv.amb); if (n.kv.fx) n.kv.fx.split(',').forEach(f => w.fx.add(f)); if (n.kv.x) { w.focus = ''; w.camX = w.clampX(+n.kv.x); } break;
      }
      // @film dari sampai [tahan] [v=laju]: adegan sinematik. tahan = gambarnya tetap tinggal selama dialog berikutnya, sampai @film tutup atau @scene berikutnya.
      case 'film': {
        if (a === 'tutup') { if (sk) this.film.tutup(); else await this.film.redup(); break; }
        if (a === 'siap') { await this.film.hangatkan(+b, +n.args[2], { tahan: false, v: 1, gerbang: 400, tanda: [] }); break; }
        await this.film.main(+a, +b, { tahan: n.args.includes('tahan'), v: +(n.kv.v || 1), gerbang: n.kv.gerbang ? this.x(n.kv.gerbang) : undefined, tanda: n.kids.map(k => ({ g: +(k.kv.at || a), f: () => void this.cmd(k).catch(() => { }) })) }); break;
      }
      case 'cover': await ui.cover(a || 'fade', n.kv.d ? +n.kv.d : undefined); break;
      case 'put': { const o = n.args.slice(2); const sit = o.includes('seat'); await w.put(a, +b, { dir: o.includes('left') ? -1 : 1, behind: o.includes('behind'), seat: sit, anim: o.find(q => !['left', 'right', 'behind', 'seat'].includes(q)) || (sit ? 'sit' : 'idle'), fit: n.kv.fit || 'smp', y: n.kv.y ? +n.kv.y : FOOT, pace: n.kv.pace ? n.kv.pace.split(':').map(Number) as [number, number] : undefined }); break; }
      case 'rm': n.args.forEach(q => A.delete(q)); break;
      case 'walk': { const t = this.x(b) + (n.kv.gap ? +n.kv.gap : 0); if (sk) { const q = A.get(a); if (q) { q.x = t; q.seat = false; q.y = FOOT; q.behind = false; q.anim = n.kv.then || 'idle'; } break; } await this.maybe(n, w.walk(a, t, n.args.includes('run'), n.kv.then || 'idle')); break; }
      case 'face': { const q = A.get(a); if (q) q.dir = b === 'left' ? -1 : b === 'right' ? 1 : (this.x(b) > q.x ? 1 : -1); break; }
      case 'anim': { const q = A.get(a); if (q) { q.anim = b; q.ph = 0; } break; }
      case 'sit': { const q = A.get(a); if (q) { q.x = +b; q.seat = true; q.anim = n.kv.anim || 'sit'; q.y = n.kv.y ? +n.kv.y : FOOT; q.behind = n.args.includes('behind'); if (n.args.includes('left')) q.dir = -1; else q.dir = 1; } break; }
      case 'stand': { const q = A.get(a); if (q) { q.seat = false; q.y = FOOT; q.anim = 'idle'; q.behind = false; if (b) q.x = +b; } break; }
      case 'pace': { const q = A.get(a); if (q) q.pace = b === 'off' ? undefined : b.split(':').map(Number) as [number, number]; if (q && b === 'off') q.anim = 'idle'; break; }
      case 'fit': { const q = A.get(a); if (q) { q.fit = fitOf(a, b); await load(spriteP(a, q.fit)); } break; }
      case 'alpha': { const q = A.get(a); if (q) q.alpha = +b; break; }
      case 'emote': { const p = w.emote(a, b); if (sk) p.catch(() => { }); else await this.maybe(n, p); break; }
      case 'look': if (!sk) { sfx('whoosh'); await w.look(a, b || 'sarcasm', this.fit(a), +(n.kv.d || 2.2)); } break;
      case 'bark': ui.bark(a, n.text); break;
      case 'cam': if (a === 'follow') { w.focus = b || 'yuer'; w.camT = null; } else { const p = w.cam(this.x(a), ui.covered || sk ? .01 : +(b || 1.4)); if (ui.covered) { w.camX = w.clampX(this.x(a)); w.camT = null; p.catch(() => { }); } else await this.maybe(n, p); } break;
      case 'zoom': if (ui.covered) { w.zoom = +a; w.camX = w.clampX(w.camX); } else await this.maybe(n, w.zoomTo(+a, sk ? .01 : +(b || 1.2))); break;
      case 'follow': w.follow = a === 'none' ? '' : a; break;
      case 'tint': w.tint = a; break;
      case 'fx': if (a === 'none') w.fx.clear(); else n.args.forEach(f => f.startsWith('-') ? w.fx.delete(f.slice(1)) : w.fx.add(f)); break;
      case 'scroll': w.scrollV = +a; break;
      case 'music': music(a); break;
      case 'amb': amb(a); break;
      case 'sfx': sfx(a); break;
      case 'wait': if (!sk) await sleep(+a); break;
      case 'shake': w.shake = +(a || .4); break;
      case 'cine': ui.setCine(a === 'on'); break;
      case 'objective': ui.setObjective(n.text[0] ? n.text : null); break;
      case 'flag': this.flags.add(a); break;
      case 'if': if (a[0] === '!' ? !this.flags.has(a.slice(1)) : this.flags.has(a)) await this.exec(n.kids); break;
      case 'card': { if (!ui.covered) await ui.cover(n.kv.via || 'fade'); const s = n.kids[0]?.text || ['', '']; await ui.card(n.text, s, n.kv.d ? +n.kv.d : 2.2); break; }
      case 'choice': { await ui.reveal(); const o = n.kids.filter(k => k.t === 'opt'); if (n.text[0]) ui.setObjective(n.text); const i = await ui.choice(o); if (n.kv.flag) this.flags.add(n.kv.flag + i); await this.exec(o[i].kids); break; }
      case 'explore': await this.explore(n); break;
      case 'chat': {
        // Layar harus terbuka dulu sebelum pemain diminta membaca atau mengetik.
        if (a === 'in' || a === 'out' || a === 'sys' || a === 'typing') await ui.reveal();
        if (a === 'day') { await ui.cover(n.kv.via || 'blinds', .5); if (n.kv.time) dev.time(n.kv.time); if (n.kv.bg) { await loadBg(n.kv.bg); w.bg = n.kv.bg; } if (n.kv.tint) w.tint = n.kv.tint; await dev.sys(n.text, true); if (!sk) await ui.card(n.text, ['', ''], 1.5); await ui.reveal(); break; }
        if (a === 'open') await dev.chatOpen(b, n.text, n.kv.time); else if (a === 'in') await dev.in(n.text, n.kv.d ? +n.kv.d : undefined, this.reply); else if (a === 'out') await dev.out(n.text); else if (a === 'sys') await dev.sys(n.text); else if (a === 'time') dev.time(b); else if (a === 'status') dev.status(n.text); else if (a === 'typing') await dev.idle(+(b || 2)); else if (a === 'close') { dev.chatClose(); if (!sk) await sleep(.25); } break;
      }
      case 'call': if (a === 'open') await dev.callOpen(b, n.text, n.args.slice(2), n.kv.fit || 'casual', b === 'zoom'); else if (a === 'cam') dev.cam(b, n.args[2] !== 'off'); else if (a === 'expr') dev.expr(b, n.args[2]); else if (a === 'close') { if (!ui.covered) sfx('hang'); dev.callClose(); } break;
      case 'ring': await dev.ring(a, n.text); break;
      case 'game': { if (a === 'pbb') await pbb(this); if (a === 'quiz') { const r = await quiz(this, n); if (n.kv.flag) this.flags.add(n.kv.flag + (r ? '1' : '0')); } if (a === 'mabar') await mabar(this, n); if (a === 'booth') await booth(this, n); break; }
      case 'hari': await gantiHari(w, a, b, sk, () => input.hit('Space', 'Enter', 'KeyE', 'Tap')); break;
      case 'run': await rainRun(this, n); break;
      case 'ending': markEnd(); await ending(this.world, this.ui, true, () => this.film.tutup()); break;
      default: throw new Error(`Perintah tidak dikenal @${n.name} baris ${n.line}`);
    }
  }

  // ---------- eksplorasi ----------
  async explore(n: Node) {
    const { world: w, ui } = this, p = w.actors.get('yuer')!; const spots = n.kids.filter(k => k.t === 'spot'), done = new Set<Node>(); ui.stage.classList.add('quest'); ui.setObjective(n.text); w.focus = 'yuer'; if (p.seat) { p.seat = false; p.y = FOOT; p.behind = false; } p.anim = 'idle'; const lo = +(n.kv.min || 14), hi = +(n.kv.max || w.bgw - 14);
    const pos = (s: Node) => { const q = s.kv.at && w.actors.get(s.kv.at); return q ? { x: q.x, y: q.y - (q.seat ? 72 : 82) } : { x: +(s.kv.x || 0), y: +(s.kv.y || 92) }; };
    // Interaksi sampingan bisa dibuka berkali-kali; tujuan utama dan pemicu otomatis hanya sekali.
    const side = (s: Node) => !['need', 'goal', 'auto'].some(k => s.args.includes(k));
    const open = () => { const need = spots.filter(s => s.args.includes('need') && !done.has(s)); return spots.filter(s => (!done.has(s) || side(s)) && (!s.args.includes('goal') || !need.length) && (!s.kv.at || w.actors.has(s.kv.at)) && (!s.kv.after || s.kv.after.split(',').every(i => spots.some(q => q.name === i && done.has(q))))); };
    const rank = (s: Node) => done.has(s) ? 1 : 0; // yang belum dibuka didahulukan kalau berdekatan
    let stepT = 0; this.spots = () => open().map(q => ({ n: q, done: done.has(q), ...pos(q) }));
    try {
      for (; ;) {
        ui.setExplore(true); ui.setObjective(ui.objective || n.text, false); let got: Node | null = null, tx: number | null = null, want: Node | null = null;
        ui.onTap = (x, y) => { const vw = VW / w.zoom, wx = w.camX - vw / 2 + x / w.zoom; const s = open().filter(q => !q.args.includes('auto')).map(q => ({ q, d: Math.abs(pos(q).x - wx) })).filter(o => o.d < 22 && y > 40).sort((c, d) => rank(c.q) - rank(d.q) || c.d - d.d)[0]; want = s?.q || null; tx = s ? pos(s.q).x + (p.x < pos(s.q).x ? -27 : 27) * (s.q.kv.at ? 1 : 0) : Math.max(lo, Math.min(hi, wx)); };
        await until(dt => {
          const ix = input.x; if (ix) { tx = null; want = null; } let v = ix; if (tx !== null) { const d = tx - p.x; if (Math.abs(d) < 2) { tx = null; if (want) { got = want; return true; } } else v = Math.sign(d); }
          const run = n.args.includes('lari') || (!n.args.includes('pelan') && ((input.run && !!ix) || (tx !== null && Math.abs(tx - p.x) > 110))); if (v) { p.dir = v > 0 ? 1 : -1; p.x = Math.max(lo, Math.min(hi, p.x + v * (run ? 96 : n.args.includes('pelan') ? 42 : 56) * dt)); p.anim = run ? 'run' : 'walk'; stepT -= dt; if (stepT <= 0) { sfx(w.bg === 'park' ? 'grass' : 'step'); stepT = run ? .22 : .34; } } else if (p.anim === 'walk' || p.anim === 'run') p.anim = 'idle';
          const L = open(), auto = L.find(s => s.args.includes('auto') && Math.abs(pos(s).x - p.x) < 8); if (auto) { got = auto; return true; }
          w.marks = L.filter(s => !s.args.includes('auto') || s.args.includes('goal')).map(s => ({ ...pos(s), hot: !side(s), talk: s.kv.icon ? s.kv.icon === 'talk' : !!s.kv.at, done: done.has(s) }));
          { const V = VW / w.zoom, hot = L.find(s => s.args.includes('need')) || L.find(s => s.args.includes('goal')), sx = hot ? (pos(hot).x - w.camX + V / 2) * w.zoom : 0; ui.way(hot && sx < 6 ? -1 : hot && sx > VW - 6 ? 1 : 0, hot ? tr(hot.text) : ''); }
          const near = L.filter(s => !s.args.includes('auto')).map(s => ({ s, d: Math.abs(pos(s).x - p.x - p.dir * 4) })).filter(o => o.d < (o.s.kv.at ? 34 : 24)).sort((c, d) => rank(c.s) - rank(d.s) || c.d - d.d)[0]; if (near) { const q = pos(near.s); ui.prompt(() => tr(near.s.text), (q.x - (w.camX - VW / w.zoom / 2)) * w.zoom, q.y - 10); if (input.ok()) { got = near.s; return true; } } else { ui.prompt(null); input.hit('Tap', 'Space', 'Enter', 'KeyE'); } return false;
        });
        const g = got! as Node; ui.onTap = null; ui.setExplore(false); w.marks = []; if (p.anim === 'walk' || p.anim === 'run') p.anim = 'idle'; if (!g.args.includes('auto')) { const q = pos(g); if (Math.abs(q.x - p.x) > 3) p.dir = q.x > p.x ? 1 : -1; const o = g.kv.at && w.actors.get(g.kv.at); if (o && Math.abs(o.x - p.x) < 24) { const side = p.x <= o.x ? -1 : 1; let tx = o.x + side * 27; if (tx < lo || tx > hi) tx = o.x - side * 27; await w.walk('yuer', tx); p.dir = o.x > p.x ? 1 : -1; } if (o && !o.seat && !g.args.includes('nf')) { o.dir = p.x > o.x ? 1 : -1; if (o.anim === 'walk') o.anim = 'idle'; } sfx('ok'); } const save = w.follow; this.seen.add(g);
        await this.exec(g.kids); ui.skip = false; w.follow = w.follow || save; done.add(g); w.focus = 'yuer'; if (w.zoom !== 1 && !g.args.includes('goal')) await w.zoomTo(1, .5);
        if (g.args.includes('goal') || (!spots.some(s => s.args.includes('goal')) && !spots.some(s => s.args.includes('need') && !done.has(s)))) break;
      }
    } finally { this.spots = null; ui.onTap = null; ui.stage.classList.remove('quest'); ui.setExplore(false); w.marks = []; ui.setObjective(null); }
  }
}
export { speaker };
