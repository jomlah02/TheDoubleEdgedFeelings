// Kegiatan interaktif kecil. Tidak ada yang bisa menggagalkan atau mengubah cerita.
import { $, input, onLang, settings, sleep, t, tr, until, type Key } from '../core/core';
import { sfx } from '../core/audio';
import { load, manifest, pic, spriteP } from '../game/world';
import { shortName, speaker } from '../data/cast';
import type { Node } from '../story/parser';
import type { Runner } from '../story/runner';

const panel = (r: Runner, cls: string, html: string) => { const el = $(`<div class="game ${cls}">${html}</div>`); r.ui.layer.append(el); r.ui.stage.classList.add('ingame'); return { el, off: () => { el.remove(); r.ui.stage.classList.remove('ingame'); } }; };

// ---------- PBB daring ----------
// Tombolnya bertuliskan gerakan yang sama dengan aba-abanya. Aba-aba pertama menunggu tanpa batas waktu supaya pemain sempat paham.
const GERAK: [kode: string, aba: Key, nama: Key][] = [['Digit1', 'pbbL', 'pbbLb'], ['Digit2', 'pbbU', 'pbbUb'], ['Digit3', 'pbbD', 'pbbDb'], ['Digit4', 'pbbR', 'pbbRb']], WAKTU = 5;
export async function pbb(r: Runner) {
  const { el, off } = panel(r, 'pbb', `<p class="say"></p><small></small><div class="keys">${GERAK.map(([k], i) => `<button type="button" data-k="${k}"><i>${i + 1}</i><span></span></button>`).join('')}</div><div class="bar"><i></i></div>`);
  const say = el.querySelector('.say')!, sm = el.querySelector('small')!, bar = el.querySelector('.bar i') as HTMLElement, B = [...el.querySelectorAll<HTMLElement>('.keys button')], semua = GERAK.map(g => g[0]);
  const petunjuk = (): Key => r.ui.stage.classList.contains('touchy') ? 'pbbHintT' : 'pbbHint'; let aba: Key | null = null, ket: Key = petunjuk(); const tulis = () => { B.forEach((b, i) => b.querySelector('span')!.textContent = t(GERAK[i][2])); say.textContent = aba ? t(aba) : ''; sm.textContent = t(ket); }, off2 = onLang(tulis); tulis();
  B.forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); input.tap(b.dataset.k!); }));
  try {
    await sleep(.8);
    for (const [n, j] of [3, 0, 1, 3, 2, 1].entries()) {
      const b = B[j], k = semua[j]; aba = GERAK[j][1]; ket = petunjuk(); tulis(); el.classList.remove('good', 'late'); sfx('beep'); let tm = 0, ok = false; input.hit(...semua); bar.style.width = n ? '100%' : '0'; b.classList.toggle('ajak', !n);
      await until(dt => {
        if (n) { tm += dt; bar.style.width = Math.max(0, 1 - tm / WAKTU) * 100 + '%'; } if (input.hit(k)) { ok = tm < WAKTU * .75; return true; }
        const salah = semua.findIndex(q => input.hit(q)); if (salah >= 0) { sfx('bad'); if (n) tm += .5; const x = B[salah]; x.classList.remove('salah'); void x.offsetWidth; x.classList.add('salah'); } return tm > WAKTU;
      });
      r.dev.expr('yuer', j === 1 ? 'neutral' : 'think'); B.forEach(q => q.classList.remove('salah', 'ajak')); b.classList.add('lit'); el.classList.add(ok ? 'good' : 'late'); ket = ok ? 'good' : 'late'; tulis(); sfx(ok ? 'good' : 'ok'); await sleep(.75); b.classList.remove('lit');
    }
  } finally { off2(); off(); }
}

// ---------- soal ----------
export async function quiz(r: Runner, n: Node): Promise<boolean> {
  const free = n.args.includes('free'), { el, off } = panel(r, 'quiz' + (free ? ' paper' : ''), `<small></small><h3></h3><div class="opts"></div>`); let right = 0; const qs = n.kids.filter(k => k.t === 'ask');
  try {
    for (const [i, q] of qs.entries()) {
      const os = q.kids.filter(k => k.t === 'opt'), box = el.querySelector('.opts')!; const draw = () => { el.querySelector('small')!.textContent = `${tr(n.text)}  ·  ${t('quizOf', { a: i + 1, b: qs.length })}`; el.querySelector('h3')!.textContent = tr(q.text); [...box.children].forEach((b, j) => b.lastElementChild!.textContent = tr(os[j].text)); };
      box.innerHTML = ''; let pick = -1; os.forEach((_, j) => { const b = $(`<button type="button"><b>${'ABCD'[j]}</b><span></span></button>`); b.onclick = () => { if (pick < 0) pick = j; }; box.append(b); }); draw(); const off2 = onLang(draw); r.ui.focusNav(el); sfx('paper');
      try { await until(() => pick >= 0); } finally { off2(); }
      const ok = os[pick].ok; if (free) { box.children[pick].classList.add('sel'); sfx('key'); } else { box.children[pick].classList.add(ok ? 'ok' : 'no'); box.children[os.findIndex(o => o.ok)]?.classList.add('ok'); sfx(ok ? 'good' : 'bad'); } if (ok) right++; await sleep(free ? .5 : 1);
      if (os[pick].kids.length) { el.style.visibility = 'hidden'; await r.exec(os[pick].kids); el.style.visibility = ''; }
    }
  } finally { off(); }
  return right === qs.length;
}

// ---------- mabar: kapal kecil menghalau balok ----------
// Kejadiannya mengikuti obrolan. Di naskah, di bawah @game mabar: "@main <aksi> [siapa] at=detik [sampai=detik]".
//   atas / tengah : menjaga jalur itu (untuk yuer: jalurnya ditandai)     maju     : nekat ke depan sendirian
//   lag           : kapalnya macet sampai detik "sampai"                  mati     : disergap lalu meledak, tidak kembali lagi
//   bot           : naik turun kaku seperti bot sampai detik "sampai"     belakang : menempel di belakang Yuer
//   fokus         : mendahulukan balok ungu                              ungu     : balok ungu (lima kali tembak) datang ke arah kapal itu
type Kapal = { id: string; x: number; y: number; tx: number; cd: number; col: string; hit: number; mati: boolean; mode: string; sampai: number };
type Balok = { x: number; y: number; hp: number; k: number; v: number; ph: number; buru?: Kapal; ke?: Kapal };
export async function mabar(r: Runner, n: Node) {
  const W = 240, H = 135, dur = +(n.kv.t || 32), team = ['yuer', ...(n.kv.with || 'relio').split(',')];
  const { el, off } = panel(r, 'mabar', `<header><span class="tm"></span><b>GARIS LANGIT</b><span class="sc"></span></header><div class="lap"><canvas width="${W}" height="${H}"></canvas><div class="tim">${team.map(id => `<span style="--c:${manifest.chars[id].color}">${shortName(id)}</span>`).join('')}</div><small>${t('mabarHint')}</small></div><p></p>`);
  const c = el.querySelector('canvas')!, x = c.getContext('2d')!, msg = el.querySelector('p')!, tim = [...el.querySelectorAll('.tim span')];
  const S: Kapal[] = team.map((id, i) => ({ id, y: 30 + i * 36, x: 18 + (i % 2) * 14, tx: 18 + (i % 2) * 14, cd: i * .1, col: manifest.chars[id].color, hit: 0, mati: false, mode: '', sampai: 0 })), aku = S[0];
  const E: Balok[] = [], B: { x: number; y: number; c: string }[] = [], P: { x: number; y: number; vx: number; vy: number; l: number; c: string }[] = []; const stars = Array.from({ length: 40 }, (_, i) => ({ x: i * 37 % W, y: i * 53 % H, v: 12 + i % 3 * 16 }));
  const kids = (nama: string) => n.kids.filter(k => k.name === nama).map(k => ({ k, at: +(k.kv.at || 0) })).sort((a, b) => a.at - b.at), barks = kids('bark'), aksi = kids('main'), unguDiatur = aksi.some(a => a.k.args[0] === 'ungu'); let next = 0, nextAksi = 0;
  let time = 0, score = 0, sp = 0, ty: number | null = null; const pt = (e: PointerEvent) => { const q = c.getBoundingClientRect(); ty = (e.clientY - q.top) / q.height * H; }; c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); pt(e); }); c.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') pt(e); }); r.ui.stage.classList.add('explore');
  const ledak = (px: number, py: number, banyak: number, cc: string[]) => { for (let q = 0; q < banyak; q++) { const v = banyak > 10 ? 110 : 60; P.push({ x: px, y: py, vx: (Math.random() - .5) * v, vy: (Math.random() - .5) * v, l: banyak > 10 ? .5 + Math.random() * .6 : .4, c: cc[q % cc.length] }); } };
  const mulai = (k: Node) => {
    const [a, id] = k.args, s = S.find(q => q.id === id), sampai = +(k.kv.sampai || 999);
    if (!s || s.mati) return;
    if (a === 'ungu') { E.push({ x: W + 10, y: s.y, hp: 5, k: 1, v: 14, ph: 0, ke: s }); return; }
    if (a === 'mati') { for (const d of [-9, 0, 9]) E.push({ x: W + 8 + Math.abs(d), y: s.y + d, hp: 2, k: 0, v: 95, ph: 0, buru: s }); return; }
    s.mode = a; s.sampai = sampai; if (a === 'maju') s.tx = 112; if (a === 'bot') s.tx = 60; if (a === 'belakang') { aku.tx = 58; s.tx = 34; }
  };
  const gerak = (s: Kapal, i: number, dt: number) => {
    if (s.mode && time > s.sampai) { s.mode = ''; s.tx = 18 + (i % 2) * 14; } if (s.mode === 'lag') return;
    s.x += Math.sign(s.tx - s.x) * Math.min(Math.abs(s.tx - s.x), (s.mode === 'maju' ? 75 : 45) * dt); const ke = (y: number, v: number) => { s.y += Math.sign(y - s.y) * Math.min(Math.abs(y - s.y), v * dt); };
    if (!i) { const iy = input.y; if (iy) { ty = null; s.y += iy * 92 * dt; } else if (ty !== null) ke(ty, 130); }
    else if (s.mode === 'bot') ke(Math.floor(time / 1.1) % 2 ? 14 : H - 14, 120);
    else if (s.mode === 'belakang') ke(aku.y, 110);
    else {
      const di = s.mode === 'atas' ? E.filter(e => e.y < 48 && !e.ke) : E.filter(e => !e.ke || e.ke === s), calon = di.filter(e => e.x > s.x + 10 && !e.buru).sort((a, b) => (s.mode === 'fokus' ? b.k - a.k : 0) || (Math.abs(a.y - s.y) + a.x * .5) - (Math.abs(b.y - s.y) + b.x * .5)), tg = calon[s.mode ? 0 : Math.min(i - 1, calon.length - 1)];
      if (tg) ke(tg.y, s.mode ? 70 : 46); else if (s.mode === 'atas') ke(26, 70); if (s.mode === 'atas' && s.y > 44) ke(26, 90);
    }
    s.y = Math.max(10, Math.min(H - 10, s.y)); s.cd -= dt; if (s.cd <= 0) { B.push({ x: s.x + 8, y: s.y, c: s.col }); s.cd = i ? s.mode === 'maju' ? .2 : .42 : .24; if (!i) sfx('shoot'); }
  };
  const gambarKapal = (s: Kapal) => {
    if (s.mati || (s.hit > 0 && (s.hit * 12 | 0) % 2)) return; const lag = s.mode === 'lag', a = (s.x | 0) + (lag ? [0, -5, 3, 0][(time * 5 | 0) % 4] : 0), b = s.y | 0;
    x.fillStyle = '#0c0f22'; x.fillRect(a - 8, b - 5, 17, 11); x.fillStyle = s.col; x.fillRect(a - 6, b - 3, 10, 7); x.fillRect(a + 4, b - 1, 4, 3); x.fillStyle = '#eef1f7'; x.fillRect(a - 1, b - 2, 3, 3);
    if (lag) { for (let i = 0; i < 3; i++) { x.fillStyle = (time * 4 | 0) % 3 === i ? '#ffffff' : '#69749f'; x.fillRect(a - 6 + i * 5, b - 13, 3, 3); } return; }
    x.fillStyle = '#ffb454'; x.fillRect(a - 9 - ((time * 16 | 0) % 2) * 2, b - 1, 3, 3);
  };
  try {
    await until(dt => {
      time += dt; while (aksi[nextAksi] && time >= aksi[nextAksi].at) mulai(aksi[nextAksi++].k);
      const penjaga = S.some(s => s.mode === 'atas'), jalur = aku.mode === 'tengah' && time < aku.sampai;
      sp -= dt; if (sp <= 0 && time < dur - 4.5) { const big = !unguDiatur && Math.random() < .16, y = penjaga && Math.random() < .45 ? 16 + Math.random() * 26 : jalur ? 56 + Math.random() * 26 : 14 + Math.random() * (H - 28); E.push({ x: W + 8, y, hp: big ? 5 : 2, k: big ? 1 : 0, v: big ? 16 : 24 + Math.random() * 18, ph: Math.random() * 6 }); sp = Math.max(.4, .85 - time * .016); }
      S.forEach((s, i) => { if (!s.mati) { s.hit -= dt; gerak(s, i, dt); } });
      for (const b of B) b.x += 190 * dt;
      for (const e of E) {
        if (e.buru) { e.x -= e.v * dt; e.y += Math.sign(e.buru.y - e.y) * Math.min(Math.abs(e.buru.y - e.y), 14 * dt); if (!e.buru.mati && e.x < e.buru.x + 8) { const s = e.buru; s.mati = true; ledak(s.x, s.y, 34, ['#ffd25e', '#f78ba3', s.col, '#ffffff']); sfx('bad'); sfx('pop'); for (const q of E) if (q.buru === s) q.hp = 0; } continue; }
        const masuk = !!e.ke && e.x > W - 52; // balok ungu dari naskah masuk cepat dan baru bisa ditembak setelah kelihatan jelas
        e.x -= (masuk ? 62 : e.v) * dt; e.ph += dt * 3; if (e.ke) e.y += Math.sign(e.ke.y - e.y) * Math.min(Math.abs(e.ke.y - e.y), 40 * dt); else e.y += Math.sin(e.ph) * 8 * dt;
        if (!masuk) for (const b of B) if (b.x < 900 && Math.abs(b.x - e.x) < 7 + e.k * 3 && Math.abs(b.y - e.y) < 7 + e.k * 3) { b.x = 999; e.hp--; if (e.hp <= 0) { score += e.k ? 50 : 10; sfx('pop'); ledak(e.x, e.y, 8, ['#ffd25e', '#f78ba3']); break; } }
        for (const s of S) if (!s.mati && Math.abs(s.x - e.x) < 9 && Math.abs(s.y - e.y) < 9 && s.hit <= 0 && e.hp > 0) { s.hit = 1; e.hp = 0; if (s === aku) sfx('bad'); }
      }
      // Detik terakhir: sisa balok dihabisi, supaya layarnya memang bersih waktu mereka bilang menang.
      if (time > dur - 1.6) { const e = E.find(q => q.hp > 0); if (e && Math.random() < dt * 9) { e.hp = 0; score += e.k ? 50 : 10; sfx('pop'); ledak(e.x, e.y, 8, ['#ffd25e', '#f78ba3']); } }
      for (const p of P) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; } for (const a of [E, B, P] as { x: number; hp?: number; l?: number }[][]) for (let i = a.length - 1; i >= 0; i--) if (a[i].x > 400 || a[i].x < -12 || (a[i].hp !== undefined && a[i].hp! <= 0) || (a[i].l !== undefined && a[i].l! <= 0)) a.splice(i, 1);
      x.fillStyle = '#141a3a'; x.fillRect(0, 0, W, H); for (const s of stars) { s.x -= s.v * dt; if (s.x < 0) s.x += W; x.fillStyle = s.v > 30 ? '#8f9cc9' : '#3d4b78'; x.fillRect(s.x | 0, s.y, s.v > 30 ? 2 : 1, 1); }
      if (jalur) { x.fillStyle = aku.col; for (let i = 4; i < W; i += 10) { x.fillRect(i, 50, 5, 1); x.fillRect(i, 88, 5, 1); } }
      for (const b of B) { x.fillStyle = b.c; x.fillRect(b.x | 0, b.y | 0, 5, 1); }
      for (const e of E) { const z = e.k ? 9 : 5, a = e.x | 0, b = e.y | 0; x.fillStyle = '#0c0f22'; x.fillRect(a - z - 1, b - z - 1, z * 2 + 2, z * 2 + 2); x.fillStyle = e.k ? '#a678c9' : '#e0475b'; x.fillRect(a - z, b - z, z * 2, z * 2); x.fillStyle = e.k ? '#cba6e6' : '#f78ba3'; x.fillRect(a - z, b - z, z * 2, 2); x.fillStyle = '#fff'; x.fillRect(a - 3, b - 1, 2, 2); x.fillRect(a + 1, b - 1, 2, 2); if (e.k) for (let i = 0; i < 5; i++) { x.fillStyle = i < e.hp ? '#ffd25e' : '#4a4468'; x.fillRect(a - 9 + i * 4, b - 14, 3, 2); } }
      S.forEach(gambarKapal); for (const p of P) { x.fillStyle = p.c; x.fillRect(p.x | 0, p.y | 0, 2, 2); } tim.forEach((q, i) => q.classList.toggle('ko', S[i].mati));
      (el.querySelector('.tm') as HTMLElement).textContent = `${t('mabarTime')} ${Math.max(0, Math.ceil(dur - time))}`; (el.querySelector('.sc') as HTMLElement).textContent = `${t('mabarScore')} ${score}`;
      const b = barks[next]; if (b && time > b.at) { next++; msg.innerHTML = `<b style="color:${speaker(b.k.args[0])?.color}"></b> <span></span>`; msg.querySelector('b')!.textContent = shortName(b.k.args[0]); msg.querySelector('span')!.textContent = tr(b.k.text); sfx('msg'); r.ui.catat({ who: b.k.args[0], text: b.k.text, think: false, hp: true }); }
      return time >= dur;
    }); sfx('good'); await sleep(.6);
  } finally { off(); r.ui.stage.classList.remove('explore'); input.stickY = 0; }
}

// ---------- lari di bawah gerimis ----------
export async function rainRun(r: Runner, n: Node) {
  const w = r.world, p = w.actors.get('yuer')!, v = w.actors.get(n.kv.with || 'loren')!, from = p.x, to = +(n.kv.to || 1000), pud = (n.kv.puddles || '').split(',').filter(Boolean).map(Number), hitP = new Set<number>(), dr = to < from ? -1 : 1; r.ui.setExplore(false); const hint = $(`<div class="hint big"></div>`); hint.textContent = t('runHint'); r.ui.layer.append(hint); let jy = 0, vy = 0, st = 0, sh = 0; const ev = n.kids.map(k => ({ k, at: +(k.kv.at || 0), d: false })); w.focus = ''; let vj = 0, vv = 0, baca = 0, geser = w.camX - p.x; // baca = sisa waktu baca kalimat yang sedang tampil; geser = jarak kamera dari Yuer, tetap selama lari
  try {
    await until(dt => {
      sh += dt; if (sh > 5) hint.classList.add('gone'); baca -= dt; const sampai = dr > 0 ? p.x >= to : p.x <= to, sp = sampai ? 0 : 72; p.x += dr * sp * dt; p.dir = dr; p.anim = jy > 0 ? 'cheer' : sampai ? 'idle' : 'run'; const k = (p.x - from) / (to - from);
      geser += (dr * 24 - geser) * (1 - Math.exp(-1.6 * dt)); w.camX = w.clampX(p.x + geser); v.x += dr * sp * dt + (p.x + dr * 42 - v.x) * (1 - Math.exp(-3 * dt)); v.anim = vj > 0 ? 'cheer' : sampai ? 'idle' : 'run'; v.dir = dr;
      if (jy <= 0 && input.ok()) { vy = 118; jy = .01; sfx('whoosh'); } if (jy > 0) { jy += vy * dt; vy -= 330 * dt; if (jy <= 0) { jy = 0; sfx('splash'); } } p.y = 146 - Math.max(0, jy); for (const q of pud) { if (!hitP.has(q) && Math.abs(p.x - q) < 14 && jy < 3) { hitP.add(q); sfx('splash'); for (let i = 0; i < 12; i++) w.parts.push({ x: q + Math.random() * 20 - 10, y: 144, vx: Math.random() * 50 - 25, vy: -30 - Math.random() * 30, k: 'x', l: .4, c: '#c6d6d9' }); } if (vj <= 0 && Math.abs(v.x - q + dr * 16) < 4) { vv = 112; vj = .01; } } if (vj > 0) { vj += vv * dt; vv -= 330 * dt; if (vj < 0) vj = 0; } v.y = 146 - Math.max(0, vj);
      st -= dt; if (st <= 0 && jy <= 0 && !sampai) { sfx('grass'); st = .2; } for (const e of ev) if (!e.d && k >= e.at) { if (e.k.name !== 'bark') { e.d = true; void r.cmd(e.k).catch(() => { }); continue; } if (baca > 0) break; e.d = true; baca = r.ui.bark(e.k.args[0], e.k.text) + .15; break; }
      return sampai && baca <= 0 && ev.every(e => e.d);
    });
  } finally { w.focus = 'yuer'; hint.remove(); p.y = v.y = 146; p.anim = v.anim = 'idle'; v.dir = dr > 0 ? -1 : 1; }
}

// ---------- photo booth ----------
export async function booth(r: Runner, n: Node) {
  const ids = (n.kv.with || 'relio,yuer,remyne').split(','), { el, off } = panel(r, 'booth', `<div class="vf"><canvas width="160" height="104"></canvas><b class="cd"></b><i class="fl"></i></div><div class="strip"></div><footer><button type="button" class="ps"></button><button type="button" class="sn pri"></button></footer><small></small>`);
  const c = el.querySelector('canvas')!, x = c.getContext('2d')!, cd = el.querySelector('.cd')!, strip = el.querySelector('.strip')!, ps = el.querySelector('.ps') as HTMLButtonElement, sn = el.querySelector('.sn') as HTMLButtonElement; const F = manifest.sprite.frames, poses = ['idle0', 'wave1', 'laugh0', 'cross0', 'cheer0', 'give0'], my: Record<string, string[]> = { relio: ['wave1', 'cheer1', 'laugh1'], remyne: ['idle0', 'laugh0', 'cheer0'] }; let pi = 0, shot = 0; x.imageSmoothingEnabled = false; const fit = (i: string) => r.fit(i); await Promise.all([load('bg/booth_back.png'), ...ids.map(i => load(spriteP(i, fit(i))))]);
  const draw = () => { x.fillStyle = '#fbe3d6'; x.fillRect(0, 0, 160, 104); const bg = pic('bg/booth_back.png'); if (bg) x.drawImage(bg, 0, 0); ids.forEach((id, i) => { const im = pic(spriteP(id, fit(id))), f = F.indexOf(id === 'yuer' ? poses[pi] : my[id]?.[shot % 3] || 'idle0'), fx = f % 10 * 48, fy = (f / 10 | 0) * 72, px = 20 + i * 38; if (!im) return; if (i === ids.length - 1) { x.save(); x.translate(px + 48, 34); x.scale(-1, 1); x.drawImage(im, fx, fy, 48, 72, 0, 0, 48, 72); x.restore(); } else x.drawImage(im, fx, fy, 48, 72, px, 34 + (id === 'yuer' ? 2 : 0), 48, 72); }); };
  const lab = () => { ps.textContent = t('boothPose'); sn.textContent = shot < 3 ? `${t('boothShot')} ${t('of', { a: shot + 1, b: 3 })}` : t('boothKeep'); el.querySelector('small')!.textContent = t('boothHint'); }; const offL = onLang(lab); lab(); draw(); let snap = false; ps.onclick = () => { pi = (pi + 1) % poses.length; sfx('move'); draw(); }; sn.onclick = () => { snap = true; }; r.ui.focusNav(el); sn.focus({ preventScroll: true });
  try {
    for (shot = 0; shot < 3; shot++) { lab(); draw(); snap = false; await until(() => snap); sn.disabled = ps.disabled = true; for (const k of ['3', '2', '1']) { cd.textContent = k; sfx('beep'); await sleep(.5); } cd.textContent = ''; sfx('shutter'); if (!settings.reduce) el.querySelector('.fl')!.classList.add('go'); const q = document.createElement('canvas'); q.width = 160; q.height = 104; q.getContext('2d')!.drawImage(c, 0, 0); strip.append(q); await sleep(.7); el.querySelector('.fl')!.classList.remove('go'); sn.disabled = ps.disabled = false; sn.focus({ preventScroll: true }); }
    lab(); ps.style.display = 'none'; el.classList.add('done'); snap = false; await until(() => snap); sfx('good');
  } finally { offL(); off(); }
}
