import { autoFull, canFull, isFull, setFull } from './core/screen';
import '@fontsource-variable/plus-jakarta-sans';
import './style.css';
import { $, Abort, TRY, abortAll, bindInput, clearSave, clock, input, onLang, onSaveFail, onSettings, markProgress, readEnd, readProgress, readSave, setSetting, settings, t, tick, tr, type Settings } from './core/core';
import { amb, music, sfx, suspend, unlock } from './core/audio';
import { World, loadAll } from './game/world';
import { tanyaNama } from './ui/nama';
import { pakaiNama } from './data/nama';
import { bacaRiwayat, hapusRiwayat } from './ui/riwayat';
import { UI } from './ui/ui';
import { ending } from './ui/credits';
import { Runner } from './story/runner';
import { parse } from './story/parser';
import about from './story/TENTANG.txt?raw';

const files = import.meta.glob('./story/naskah/*.tdef', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const sections = (() => { try { return Object.keys(files).sort().flatMap(f => parse(files[f], f.split('/').pop()!)); } catch (e) { const b = document.createElement('pre'); b.className = 'naskahErr'; b.textContent = 'Ada salah tulis di berkas naskah:\n\n' + (e as Error).message + '\n\nPerbaiki baris itu, lalu simpan. Halaman akan memuat ulang sendiri.'; document.body.textContent = ''; document.body.append(b); throw e; } })();
const valid = (s: string) => sections.some(q => q.id === s);

const stage = document.getElementById('stage')!, view = document.getElementById('view') as HTMLCanvasElement;
if (!view.getContext || !view.getContext('2d') || !('ResizeObserver' in window)) { document.body.textContent = t('noCanvas'); throw new Error('no canvas'); }
const world = new World(view), ui = new UI(stage); ui.world = world; ui.sections = sections;
const run = new Runner(world, ui, sections, () => void menu(), () => void sceneError());
let mode: 'title' | 'menu' | 'game' | 'credits' = 'title', menuEl: HTMLElement | null = null;

autoFull();
const fsb = $<HTMLButtonElement>(`<button type="button" class="fsbtn"></button>`); stage.append(fsb);
const fsDraw = () => { fsb.textContent = t('sFull'); fsb.hidden = isFull() || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches; }; fsDraw(); onLang(fsDraw); for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, fsDraw);
for (const k of ['pointerdown', 'pointerup', 'click'] as const) fsb.addEventListener(k, e => e.stopPropagation());
fsb.addEventListener('click', async () => { const r = await setFull(true); if (!r) return; ui.toast(r === 'none' ? 'fsNone' : 'fsFail'); if (r !== 'none') stage.querySelector('.toast:last-of-type')!.append(' (' + r + ')'); });

// ---------- ukuran dan orientasi ----------
function layout() { const w = innerWidth, h = innerHeight, s = Math.min(w / 16, h / 9); stage.style.width = s * 16 + 'px'; stage.style.height = s * 9 + 'px'; stage.style.setProperty('--u', s * 16 / 1280 + 'px'); world.resize(s * 16); orient(); }
let portrait = false;
function orient() { const p = innerHeight > innerWidth && matchMedia('(pointer: coarse)').matches; if (p !== portrait) { portrait = p; input.enabled = !p; input.flush(); suspend(p); } document.body.classList.toggle('portrait', p); }
new ResizeObserver(layout).observe(document.documentElement); addEventListener('orientationchange', layout);
document.addEventListener('visibilitychange', () => { suspend(document.hidden || portrait); if (document.hidden && mode === 'game' && !ui.modals.length) pause(); });
function apply() { stage.style.setProperty('--ts', String(settings.textSize)); stage.classList.toggle('reduce', settings.reduce); document.documentElement.lang = settings.lang; const c = settings.touch === 'on' || (settings.touch === 'auto' && matchMedia('(pointer: coarse)').matches); stage.classList.toggle('touchy', c); document.querySelector('#rotate b')!.textContent = t('rotTitle'); document.querySelector('#rotate p')!.textContent = t('rotBody'); }
onSettings(apply); onLang(apply);

// ---------- menu ----------
async function backdrop() { // rumah Relio sore hari: bertiga di sofa, main game
  await world.scene('lobi'); world.focus = ''; world.camX = 222; world.tint = 'warm'; world.fx.add('dust'); const duduk = { seat: true, dir: -1 as const, y: 126 };
  await world.put('remyne', 254, { ...duduk, anim: 'sitlaugh' }); await world.put('yuer', 286, { ...duduk, anim: 'sit' }); await world.put('relio', 318, { ...duduk, anim: 'sitlaugh' }); drift = 0;
}
let drift = 0; const isGameMode = () => mode === 'game';
async function menu() {
  run.stop(); await Promise.resolve(); ui.clear(); ui.openNow(); world.hidden = false; menuEl?.remove(); mode = 'menu'; stage.classList.add('inmenu'); music('menu'); amb('outside'); await backdrop(); if (isGameMode()) return;
  const el = menuEl = $(`<div class="menu"><div class="logo"><small>TDEF</small><h1><span>The</span> Double-Edged <em>Feelings</em></h1><p></p></div><nav></nav></div>`); const draw = () => {
    const s = readSave(valid); el.querySelector('p')!.textContent = t('tagline'); const n = el.querySelector('nav')!; n.innerHTML = ''; const add = (txt: string, f: () => void, dis = false) => { const b = $<HTMLButtonElement>(`<button type="button"></button>`); b.textContent = txt; b.disabled = dis; b.onclick = () => { sfx('ok'); f(); }; b.onmouseenter = () => !dis && sfx('move'); n.append(b); return b; };
    const c = add(t('cont'), () => void resume(), s.state !== 'ok'); if (s.state === 'ok') { const q = sections.find(x => x.id === s.save!.sec)!; c.insertAdjacentHTML('beforeend', `<small></small>`); c.querySelector('small')!.textContent = tr(q.title) || tr(q.chapter); }
    add(t('newGame'), () => void fresh()); add(t('chapters'), openChapters); add(t('settings'), openSettings); if (readEnd()) add(t('credits'), () => void menuCredits()); add(t('about'), openAbout); n.prepend(...(s.state === 'ok' ? [] : [n.children[1]])); (n.querySelector('button:not(:disabled)') as HTMLElement).focus({ preventScroll: true });
  }; draw(); const off = onLang(() => { if (!el.isConnected) off(); else draw(); }); stage.append(el); ui.focusNav(el.querySelector('nav')!);
  if (readSave(valid).state === 'bad' && await ui.confirm('badTitle', 'badBody', 'badYes')) { clearSave(); draw(); }
}
function closeMenu() { menuEl?.remove(); menuEl = null; stage.classList.remove('inmenu'); }
async function fresh() { if (readSave(valid).state !== 'none' && !await ui.confirm('newTitle', 'newBody', 'newYes')) return; const n = await tanyaNama(ui); if (n === undefined) return; pakaiNama(n); hapusRiwayat(); begin(sections[0].id, []); }
function resume() { const s = readSave(valid); if (s.save) begin(s.save.sec, s.save.flags); }
// Simpanan dari versi lama belum punya catatan bab; isi dari titik simpannya.
function seed() { const sv = readSave(valid).save; if (!sv) return; const pr = readProgress(), at = sections.findIndex(q => q.id === sv.sec); for (let i = 0; i <= at; i++) if (!pr[sections[i].id]) markProgress(sections[i].id, i === at ? sv.flags : []); }
function begin(sec: string, flags: string[]) { seed(); mode = 'game'; closeMenu(); ui.log = bacaRiwayat(); clock.paused = false; void ui.cover('iris', .5).then(() => run.start(sec, flags), () => { }); }
// Bab terbuka sampai bagian yang sudah dicapai; tombol Kredit baru ada setelah tamat.
// Sub-bab terbuka begitu pernah dicapai; bab terbuka bersama sub-bab pertamanya.
function chapters() {
  const pr = readProgress(), s = readSave(valid).save, at = s ? sections.findIndex(q => q.id === s.sec) : -1, jauh = sections.reduce((a, q, i) => pr[q.id] ? Math.max(a, i) : a, at); const out: { name: [string, string]; sub: { name: [string, string]; sec: string; open: boolean; flags: string[]; kini: boolean }[] }[] = [];
  sections.forEach((q, i) => { if (!out.length || out[out.length - 1].name[0] !== q.chapter[0]) out.push({ name: q.chapter, sub: [] }); out[out.length - 1].sub.push({ name: q.title, sec: q.id, open: i <= jauh, flags: Array.isArray(pr[q.id]) ? pr[q.id] : [], kini: i === at }); }); return out;
}
// Kiri: bab. Kanan: sub-bab dari bab yang dipilih.
function openChapters() {
  const { m, close } = ui.modal('chap', `<h3>${t('chapters')}</h3><p>${t('chapNote')}</p><div class="dua"><div class="list"></div><div class="sub"></div></div><footer><button type="button" class="pri bk">${t('back')}</button></footer>`), L = m.querySelector('.list')!, D = m.querySelector('.sub')!, C = chapters();
  const pilih = (i: number) => {
    [...L.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); }); D.innerHTML = ''; D.scrollTop = 0;
    for (const q of C[i].sub) { const b = $<HTMLButtonElement>('<button type="button"><b></b></button>'); b.querySelector('b')!.textContent = q.open ? tr(q.name) : t('locked'); b.disabled = !q.open; if (q.kini) { b.insertAdjacentHTML('beforeend', '<small></small>'); b.querySelector('small')!.textContent = t('here'); } b.onclick = () => { sfx('ok'); close(); begin(q.sec, q.flags); }; D.append(b); }
  };
  C.forEach((c, k) => { const n = tr(c.name), i = n.indexOf(':'), open = c.sub[0].open, b = $<HTMLButtonElement>('<button type="button"><small></small><b></b></button>'); b.querySelector('small')!.textContent = i < 0 ? '' : n.slice(0, i); b.querySelector('b')!.textContent = open ? n.slice(i + 1).trim() : t('locked'); b.disabled = !open; b.onclick = () => { sfx('move'); pilih(k); }; L.append(b); });
  const kini = C.findIndex(c => c.sub.some(q => q.kini)), akhir = C.reduce((a, c, k) => c.sub[0].open ? k : a, 0), mulai = kini < 0 ? akhir : kini; pilih(mulai); (m.querySelector('.bk') as HTMLElement).onclick = close; ui.focusNav(m); const on = L.children[mulai] as HTMLButtonElement; if (!on.disabled) on.focus({ preventScroll: true }); on.scrollIntoView({ block: 'nearest' });
}
// Nama di halaman ini selalu nama asli, tidak ikut nama pilihan pemain (karena itu tidak lewat tr).
// Isinya ada di src/story/TENTANG.txt (bisa diubah lewat EDITOR-TEKS.bat).
function openAbout() {
  const { m, close } = ui.modal('about', `<h3>${t('about')}</h3><div class="txt" tabindex="-1"></div><footer><button type="button" class="pri bk">${t('back')}</button></footer>`), box = m.querySelector('.txt')!;
  // "== " judul, "= " subjudul, "- " butir, "Label: isi" baris info, selain itu paragraf biasa.
  let ul: HTMLElement | null = null; const put = (tag: string, txt: string, to: Element = box) => { const e = document.createElement(tag), k = tag === 'li' || tag === 'div' ? txt.match(/^([^:.]{2,32}): (.+)$/) : null; if (k) { const b = document.createElement('b'); b.textContent = k[1] + ': '; e.append(b, k[2]); } else e.textContent = txt; to.append(e); return e; };
  about.split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#')).forEach(l => {
    const i = l.indexOf('||'), x = i < 0 ? l : (settings.lang === 'en' && l.slice(i + 2).trim()) || l.slice(0, i).trim(), [, mk, s] = x.match(/^(==|=|-)?\s*(.*)$/)!;
    if (mk === '-') { ul ||= put('ul', ''); put('li', s, ul); return; } ul = null; if (mk === '==' && !box.childElementCount) { m.querySelector('h3')!.textContent = s; return; } put(mk === '==' ? 'h4' : mk === '=' ? 'h5' : /^[^:.]{2,32}: /.test(s) ? 'div' : 'p', s);
  });
  (m.querySelector('.bk') as HTMLElement).onclick = close; ui.focusNav(m);
}
async function menuCredits() { closeMenu(); mode = 'credits'; try { await ending(world, ui, false); } catch (e) { if (!(e instanceof Abort)) console.error(e); } void menu(); }
async function sceneError() { const s = readSave(valid); if (await ui.confirm('errTitle', 'errBody', 'errYes', 'toMenu') && s.save) begin(s.save.sec, s.save.flags); else void menu(); }

// ---------- jeda dan pengaturan ----------
function pause() { if (mode !== 'game' || ui.modals.length) return; sfx('ok'); const html = () => `<h3>${t('paused')}</h3><nav><button type="button" data-a="r">${t('resume')}</button><button type="button" data-a="s">${t('settings')}</button><button type="button" data-a="c">${t('controls')}</button><button type="button" data-a="m">${t('toMenu')}</button></nav>`; let off = () => { }; const { m, close } = ui.modal('pause', html(), () => off()); const bind = () => { m.querySelectorAll<HTMLElement>('button').forEach(b => b.onclick = async () => { const a = b.dataset.a; if (a === 'r') close(); if (a === 's') openSettings(); if (a === 'c') openControls(); if (a === 'm' && await ui.confirm('quitTitle', 'quitBody', 'quitYes')) { close(); void menu(); } }); }; bind(); off = onLang(() => { m.querySelector('.box')!.innerHTML = html(); bind(); }); }
function openControls() { const k = (a: string, b: string) => `<tr><td>${a.split(' ').map(x => x === '/' ? '/' : `<kbd>${x}</kbd>`).join(' ')}</td><td>${b}</td></tr>`; const { m, close } = ui.modal('ctl', `<h3>${t('controls')}</h3><table>${k('A D / ← →', t('cMove'))}${k('Shift', t('cRun'))}${k('E / Space / Enter', t('cAct'))}${k('Ctrl', t('cFast'))}${k('Esc', t('cPause'))}${k('Mouse', t('cMouse'))}</table><p>${t('cTouch')}</p><footer><button type="button" class="pri">${t('back')}</button></footer>`); (m.querySelector('footer button') as HTMLElement).onclick = close; }
function openSettings() {
  const seg = (k: keyof Settings, o: [unknown, string][]) => `<div class="seg" data-k="${k}">${o.map(([v, l]) => `<button type="button" data-v='${JSON.stringify(v)}' class="${settings[k] === v ? 'on' : ''}" aria-pressed="${settings[k] === v}">${l}</button>`).join('')}</div>`, rng = (k: 'music' | 'amb' | 'sfx') => `<input type="range" min="0" max="1" step="0.05" value="${settings[k]}" data-k="${k}" aria-label="${k}" style="--p:${settings[k] * 100}%">`; const row = (l: string, c: string) => `<div class="row"><label>${l}</label>${c}</div>`;
  const html = () => `<h3>${t('settings')}</h3><div class="rows">${row(t('sLang'), seg('lang', [['id', 'Bahasa Indonesia'], ['en', 'English']]))}${row(t('sMusic'), rng('music'))}${row(t('sAmb'), rng('amb'))}${row(t('sSfx'), rng('sfx'))}${row(t('sSize'), seg('textSize', [[.88, t('small')], [1, t('normal')], [1.2, t('large')]]))}${row(t('sSpeed'), seg('textSpeed', [[.6, t('slow')], [1, t('normal')], [2, t('quick')]]))}${row(t('sReduce'), seg('reduce', [[false, t('off')], [true, t('on')]]))}${row(t('sTouch'), seg('touch', [['auto', t('auto')], ['on', t('on')], ['off', t('off')]]))}${canFull ? row(t('sFull'), `<div class="seg" data-k="full">${[false, true].map(v => `<button type="button" data-v="${v}" class="${isFull() === v ? 'on' : ''}" aria-pressed="${isFull() === v}">${t(v ? 'on' : 'off')}</button>`).join('')}</div>`) : ''}</div><footer><button type="button" class="ctl">${t('controls')}</button><button type="button" class="pri bk">${t('back')}</button></footer>`;
  const { m, close } = ui.modal('set', html()); const redraw = (k?: unknown) => { if (!m.isConnected) return; m.querySelector('.box')!.innerHTML = html(); bind(); if (typeof k === 'string') (m.querySelector(`.seg[data-k=${k}] .on`) as HTMLElement)?.focus({ preventScroll: true }); }; const bind = () => {
    m.querySelectorAll<HTMLElement>('.seg button').forEach(b => b.onclick = () => { const k = (b.parentElement as HTMLElement).dataset.k as keyof Settings, v = JSON.parse(b.dataset.v!); setSetting(k, v as never); sfx('ok'); if (k === 'full') void setFull(v).then(redraw); redraw(k); });
    m.querySelectorAll<HTMLInputElement>('input').forEach(i => { i.oninput = () => { setSetting(i.dataset.k as 'music', +i.value); i.style.setProperty('--p', +i.value * 100 + '%'); }; i.onchange = () => sfx('ok'); }); (m.querySelector('.bk') as HTMLElement).onclick = close; (m.querySelector('.ctl') as HTMLElement).onclick = openControls;
  }; bind();
}
ui.q('.pausebtn').addEventListener('click', e => { e.stopPropagation(); (e.currentTarget as HTMLElement).blur(); pause(); });
onSaveFail(() => ui.toast('saveFail'));
bindInput(() => { if (ui.closeTop()) return; if (mode === 'game') pause(); else if (mode === 'credits') (stage.querySelector('.credits .exit') as HTMLElement | null)?.click(); });

// ---------- putaran utama ----------
let last = performance.now(), flow = 1 / 60;
function frame(now: number) {
  const raw = Math.min(.05, (now - last) / 1000); last = now; flow = Math.abs(raw - flow) < .007 ? flow + (raw - flow) * .12 : raw; const dt = flow * speed; /* selisih kecil antarbingkai diratakan supaya gerak tidak tersendat */ const still = clock.paused && mode === 'game';
  if (!still && !portrait) { for (let i = 0; i < Math.max(1, Math.round(speed)); i++) { const d = dt / Math.max(1, Math.round(speed)); tick(d); world.update(d); ui.update(d); if (i + 1 < speed) input.endFrame(); } if (mode === 'menu' || mode === 'title') { drift += dt; world.camX = world.clampX(222 + Math.sin(drift * .09) * 10); } }
  world.render(); input.endFrame(); requestAnimationFrame(frame);
}
let speed = 1; const dbg = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('debug'); // hanya untuk uji di komputer sendiri
if (dbg) (window as unknown as Record<string, unknown>).__tdef = { run, ui, world, sections, clock, begin, input, setSpeed: (n: number) => { speed = clock.rate = n; }, get mode() { return mode; }, abortAll };

async function boot() {
  apply(); layout(); requestAnimationFrame(frame); await Promise.all([backdrop(), document.fonts?.ready]); void loadAll(); document.body.classList.add('ready');
  const p = $(`<div class="press"><h1><span>The</span> Double-Edged <em>Feelings</em></h1><b></b></div>`); const draw = () => p.querySelector('b')!.textContent = matchMedia('(pointer: coarse)').matches ? t('pressTouch') : t('press'); draw(); stage.append(p); stage.classList.add('inmenu');
  const go = () => { removeEventListener('keydown', go); removeEventListener('pointerup', go); unlock(); sfx('ok'); p.remove(); if (TRY && valid(TRY)) { ui.openNow(); begin(TRY, []); } else void menu(); }; addEventListener('keydown', go); addEventListener('pointerup', go); addEventListener('pointerdown', () => unlock());
}
void boot();
