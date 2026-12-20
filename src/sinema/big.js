// Rig besar: satu gambar badan penuh 120x182 dipakai untuk portrait dialog (dipotong) dan artwork credits.
import { Img, mix } from './px.js';
export const OUT = '#17111f';
export const BW = 120, BH = 182, OX = 4, OY = 8;
const P = (x, y) => [x + OX, y + OY];
export const JAW = {
  oval: 'M40 22 L40 39 Q41 47 48 52.5 Q54 57.5 58.5 57.5 Q63 57 68.5 51.5 Q75 45 75 37 L75 22 Z',
  long: 'M40.5 22 L40.5 40 Q41.5 48 48 54 Q54 59 58.5 59 Q63 58.5 68 53 Q74.5 46 74.5 38 L74.5 22 Z',
  square: 'M40 22 L40 41 Q41 49 47 54 L54 58 L62 58 L69 53 Q75 47 75 38 L75 22 Z',
  sharp: 'M40.5 22 L40.5 39 L43 47 L54 57.5 L58.5 59 L63 57 L72 46.5 L75 38 L75 22 Z',
  round: 'M38.5 22 L38.5 40 Q39 50 48 54.5 Q54 57 58.5 57 Q64 56.5 70 52.5 Q77 47 76.5 38 L76.5 22 Z',
  heart: 'M39.5 22 L39.5 39 Q41 48 49 53.5 Q55 57.5 59 57.5 Q63 57 69 52 Q76 45.5 75.5 37 L75.5 22 Z',
};
const EYE = {
  calm: ['.KKKKKK..', '..pppp...', '..pppp...', '..pppp...', '..iiii...', '.........'],
  gentle: ['..KKKK...', '..pppp...', '..pppp...', '..pppp...', '..iiii...', '...ii....'],
  cool: ['KKKKKKK..', '..pppp...', '..pppp...', '..iiii...', '.........', '.........'],
  norm: ['.........', '..pppp...', '..pppp...', '..pppp...', '..iiii...', '...ii....'],
  sharp: ['KKK......', '.KKKKKK..', '...ppppK.', '...pppp..', '...iiii..', '.........'],
  cat: ['KK.......', '.KKKKKK..', '..pppp...', '..pppp...', '..iiii...', '.........'],
  wide: ['..KKKK...', '.KwwwwK..', 'KwwppwwK.', 'KwwppwwK.', '.KwwwwK..', '..KKKK...'],
  round: ['...KKKK...', '.KKppppK..', 'K.pppppp..', '..pppppp..', '..pppppp..', '..iiiiii..', '...iiii...'],
  bright: ['K..KKKK...', '.KKppppK..', '..pppppp..', '..pppppp..', '..iiiiii..', '...iiii...', '..........'],
  soft: ['..KKKKK..', 'KKpppp...', '..pppp...', '..pppp...', '..iiii...', '...ii....'],
  fcat: ['K........', 'KKKKKKK..', '..pppp...', '..pppp...', '..iiii...', '...ii....'],
  cool2: ['KKKKKKK..', '..pppp...', '..pppp...', '..pppp...', '..iiii...', '.........'],
};
// mata setengah tertutup yang melirik ke samping
const GLARE = ['.........', '.........', '.........', '.........', 'KKKKKKKKK', '.wwwppp..', '..wwppp..', '.........', '.........'];
const HAPPY = ['...KKKK..', '.KKKKKKK.', 'KK....KKK', 'K.......K'], CLOSED = ['K.......K', 'KKK...KKK', '..KKKKK..', '...L.L...'];
export const MOUTH = {
  smile: [[-4, 0, 'K.......K'], [-4, 1, '.KK...KK.'], [-4, 2, '...KKK...']], flat: [[-3, 1, 'KKKKKK']], small: [[-2, 1, 'K..K'], [-2, 2, '.KK.']],
  pout: [[-2, 0, '.KKK.'], [-3, 1, 'K.....K']],
  sly: [[-4, 0, '.......KK'], [-4, 1, 'KK...KKK.'], [-4, 2, '.KKKKK...']],
  smirk: [[-3, 1, '......KK'], [-3, 2, 'KKKKKK..']], grin: [[-5, 0, 'KKKKKKKKKKK'], [-5, 1, 'KwwwwwwwwwK'], [-5, 2, '.KwwwwwwwK.'], [-5, 3, '..KKKKKKK..']],
  open: [[-4, 0, 'KKKKKKKKK'], [-4, 1, 'KwwwwwwwK'], [-4, 2, 'KrrrrrrrK'], [-4, 3, '.KtttttK.'], [-4, 4, '..KKKKK..']],
  laugh: [[-5, -1, 'KKKKKKKKKKK'], [-5, 0, 'KwwwwwwwwwK'], [-5, 1, 'KrrrrrrrrrK'], [-5, 2, 'KrrtttttrrK'], [-5, 3, '.KtttttttK.'], [-5, 4, '..KKKKKKK..']],
  o: [[-2, 0, '.KKK.'], [-2, 1, 'KrrrK'], [-2, 2, 'KrrrK'], [-2, 3, '.KKK.']], sad: [[-3, 1, '.KKKKK.'], [-3, 2, 'K.....K']], wavy: [[-4, 1, '.KK..KK..'], [-4, 2, 'K..KK..KK']],
  grit: [[-4, 0, '.KKKKKKK.'], [-4, 1, 'KwwKwKwwK'], [-4, 2, '.KKKKKKK.']], cry: [[-4, 0, '.KKKKKKK.'], [-4, 1, 'KrrrrrrrK'], [-4, 2, 'KrrtttrrK'], [-4, 3, '.K.....K.']], force: [[-4, 0, 'K.......K'], [-4, 1, '.KKKKKKK.']],
};
export const EXPR = {
  neutral: {}, happy: { m: 'open', b: [-1, 0], blush: 1 }, laugh: { e: 'happy', m: 'laugh', b: [-2, 0], blush: 1 }, shy: { m: 'wavy', b: [-1, -2], blush: 2 },
  sad: { m: 'sad', b: [0, -3], e: 'low' }, surprised: { m: 'o', b: [-4, 0], e: 'wide' }, angry: { m: 'grit', b: [1, 4] }, confused: { m: 'small', b: [-1, 0], split: 1 },
  tease: { m: 'sly', b: [-1, 1], split: 1 }, think: { m: 'flat', b: [0, 1], e: 'side' }, cry: { m: 'cry', b: [0, -4], e: 'shut', tears: 1, blush: 1 }, force: { m: 'force', b: [0, -3], e: 'happy', glint: 1 }, sarcasm: { m: 'sly', b: [-1, 1], split: 1, e: 'glare' }, pout: { m: 'pout', b: [2, 2], e: 'side', blush: 1 },
};
export const EXPRS = Object.keys(EXPR);
// Air mata Yuer waktu di rumah Relio: lewat samping hidung, menggantung di dagu, jadi dikira ingus. 1 = baru turun, 2 = sampai dagu.
Object.assign(EXPR, { nangis1: { ...EXPR.cry, tears: 0, ingus: 1 }, nangis2: { ...EXPR.cry, tears: 0, ingus: 2 }, ingus_sedih: { ...EXPR.sad, ingus: 2 }, ingus_kaget: { ...EXPR.surprised, ingus: 2 }, ingus_tawa: { ...EXPR.laugh, ingus: 2 } });
EXPR.kedip = { e: 'shut' }; // hanya untuk gambar besar di kredit

function layer(fn, out = OUT) { const l = new Img(BW, BH); fn(l); l.clean(); if (out) l.outline(out); return l; }
const sh = c => mix(c, '#2b1d45', .28);
function limb(l, pts, w0, w1, c) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = P(...pts[i - 1]), [x1, y1] = P(...pts[i]), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let k = 0; k <= n; k++) { const t = k / n, g = (i - 1 + t) / (pts.length - 1), r = (w0 + (w1 - w0) * g) / 2; l.ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c); }
  }
}
// n = lengan dekat, f = lengan jauh: [siku x,y, tangan x,y]
export const POSE = {
  idle: { n: [33, 85, 36, 103], f: [79, 85, 77, 103] },
  pocket: { n: [31, 84, 41, 101], f: [80, 84, 72, 101], hide: 1, lean: -1 }, sweet: { n: [32, 83, 50, 92], f: [80, 83, 64, 92], top: 1, hold: 'choco' }, goof: { n: [30, 84, 37, 102], f: [91, 60, 80, 34], lean: 2 },
  book: { n: [33, 84, 53, 86], f: [79, 85, 77, 103], hold: 'bio', top: 1 }, point: { n: [32, 84, 43, 99], f: [88, 78, 94, 62], thumb: 1, lean: 1 }, wave: { n: [32, 84, 44, 97], f: [91, 74, 95, 52], open: 1 },
  sketch: { n: [33, 85, 50, 88], f: [79, 86, 66, 84], hold: 'sketch', top: 1 }, laugh: { n: [31, 83, 50, 90], f: [81, 85, 80, 103], top: 1, lean: 2 }, ball: { n: [31, 84, 35, 103], f: [83, 86, 89, 96], hold: 'ball' },
  coin: { n: [31, 84, 41, 101], f: [86, 80, 85, 62], hold: 'coin' }, gang: { n: [29, 84, 41, 101], f: [82, 84, 72, 101], hide: 1, wide: 1 }, whisper: { n: [33, 85, 41, 101], f: [86, 78, 74, 56], top: 1 },
  cross: { cross: 1 }, hip: { n: [26, 82, 41, 96], f: [88, 82, 73, 96] }, shy: { n: [33, 85, 36, 103], f: [84, 72, 71, 58], top: 1 }, tease: { n: [31, 84, 41, 100], f: [86, 80, 93, 66], open: 1, lean: 1 },
  shock: { n: [25, 82, 29, 62], f: [89, 82, 88, 62], open: 1, top: 1 }, flip: { n: [32, 84, 42, 98], f: [92, 66, 84, 44] }, hands: { n: [33, 85, 52, 97], f: [79, 85, 62, 97], top: 1 },
  cheer: { n: [24, 66, 20, 44], f: [90, 66, 94, 44], open: 1 }, flex: { n: [32, 84, 42, 98], f: [92, 74, 85, 54] }, bookhug: { n: [34, 85, 56, 84], f: [79, 85, 60, 80], hold: 'books', top: 1 }, peace: { n: [33, 85, 37, 103], f: [88, 76, 87, 56], v: 1 },
};
export const OUTFIT = {
  smp: { kind: 'uniform', a: '#f3f1f5', b: '#c9c6dc', bot: '#2c3d73', botS: '#1f2b54', tie: '#2c3d73' },
  sd: { kind: 'uniform', a: '#f3f1f5', b: '#c9c6dc', bot: '#b5303a', botS: '#82202c', tie: '#b5303a' },
  pramuka: { kind: 'uniform', a: '#b98d5e', b: '#8f6743', bot: '#5d3d2c', botS: '#432a20', scarf: 1 },
};
export function outfit(c, name) { if (name === 'casual' || name === 'formal') { const k = c[name] || c.casual; return { ...k, botS: sh(k.bot) }; } return OUTFIT[name]; }
const LONG = ['hoodie', 'cardigan', 'sweater', 'jacket', 'varsity', 'suit'];
export function sleeves(c, o, fit) {
  const jac = (c.acc || []).find(a => a.startsWith('jacket')), on = jac && fit === 'smp', j = on ? jac.slice(7).split(',') : null;
  const sc = on ? j : o.kind === 'varsity' ? [o.in, mix(o.in, '#6b5a78', .35)] : [o.a, o.b];
  return { long: LONG.includes(o.kind) || on || !!o.long, sc, jacket: j };
}

// Versi sederhana: satu warna per bidang. Bayangan hanya di leher dan rambut belakang.
export const plain = c => ({ ...c, skin: [c.skin[0], mix(c.skin[0], c.skin[1], .6)], hair: [c.hair[0], mix(c.hair[0], c.hair[1], .6), c.hair[2]], strands: [], overStrands: [], hl: '' });
export const flat = o => ({ ...o, b: mix(o.a, o.b, .5), botS: mix(o.bot, o.botS, .45) });
export function drawBig(c0, { fit = 'smp', expr = 'neutral', pose = 'idle', legs = true } = {}) {
  const c = plain(c0), im = new Img(BW, BH), o = flat(outfit(c, fit)), p = POSE[pose] || POSE.idle, f = c.g === 'f', [S, SS] = c.skin, uni = o.kind === 'uniform';
  const hx = p.lean || 0, T = P, TH = (x, y) => [x + OX + hx, y + OY];
  const shN = f ? [39, 68] : [36.5, 67], shF = f ? [73, 68] : [76, 67], w = f ? 8.5 : 10.5;
  const { long: sleeveLong, sc, jacket } = sleeves(c, o, fit);
  if (c.back) im.blit(layer(l => { l.path(c.back, c.hair[1], TH); }));
  if (legs) {
    const wd = p.wide ? 4 : 0;
    if (!f) {
      im.blit(layer(l => { l.path(`M57 100 L78 100 L${77 + wd} 130 L${76 + wd} 165 L${64 + wd} 165 L60 130 Z`, o.botS, T); }));
      im.blit(layer(l => { l.path(`M35 100 L60 100 L57 130 L${52 - wd} 165 L${39 - wd} 165 L${37 - wd} 130 Z`, o.bot, T); l.inside(() => { l.path(`M53 100 L60 100 L57 130 L${52 - wd} 165 L${48 - wd} 165 L52 130 Z`, o.botS, T); }); }));
      for (const [x, d] of [[64 + wd, 1], [39 - wd, 0]]) im.blit(layer(l => { l.path(`M${x} 164 L${x + 11} 164 Q${x + 17} 166 ${x + 17} 171 L${x - 1} 171 Z`, d ? '#26222e' : '#3a3545', T); l.inside(() => l.path(`M${x - 2} 169 L${x + 18} 169 L${x + 18} 172 L${x - 2} 172 Z`, '#e9e4ee', T)); }));
    } else if (o.kind === 'gown') {
      for (const [x, far] of [[60, 1], [46, 0]]) im.blit(layer(l => l.path(`M${x} 161 L${x + 8} 161 Q${x + 13} 166 ${x + 13} 171 L${x - .5} 171 Z`, far ? mix(o.b, '#2b1d45', .25) : o.b, T)));
      im.blit(layer(l => { l.path('M42 95 L71 95 Q78 126 87 157 Q72 164 57 160 Q42 164 27 157 Q36 126 42 95 Z', o.a, T); l.inside(() => { l.stroke('M26 153 Q42 160 57 156 Q72 160 88 153', o.in, 2, T); }); }));
    } else {
      for (const [x, far] of [[60, 1], [44, 0]]) {
        im.blit(layer(l => { l.path(`M${x} 120 L${x + 9.5} 120 L${x + 8} 150 L${x + 8} 165 L${x + 1} 165 L${x + .5} 148 Z`, far ? SS : S, T); l.inside(() => { l.path(`M${x - 1} 146 L${x + 11} 146 L${x + 11} 166 L${x - 1} 166 Z`, far ? '#c9c6dc' : '#f3f1f5', T); }); }));
        im.blit(layer(l => { l.path(`M${x} 163 L${x + 9} 163 Q${x + 14} 166 ${x + 14} 171 L${x - .5} 171 Z`, far ? '#26222e' : '#3a3545', T); l.inside(() => l.path(`M${x - 2} 169.5 L${x + 18} 169.5 L${x + 18} 172 L${x - 2} 172 Z`, '#8d8798', T)); }));
      }
      im.blit(layer(l => { l.path('M42 97 L71 97 L80 138 Q57 144 34 138 Z', o.bot, T); l.inside(() => { l.stroke('M50 104 L46 141 M63 104 L66 142', o.botS, 1, T); }); }));
    }
  }
  const arm = side => {
    if (p.cross) return;
    const a = p[side], s0 = side === 'n' ? shN : shF, far = side === 'f', hid = p.hide;
    const elbow = [a[0], a[1]], hand = [a[2], a[3]], mid = [s0[0] + (elbow[0] - s0[0]) * .72, s0[1] + (elbow[1] - s0[1]) * .72];
    im.blit(layer(l => {
      if (!hid) { const dx = hand[0] - elbow[0], dy = hand[1] - elbow[1], L = Math.hypot(dx, dy) || 1; l.ell(...P(hand[0] + dx / L * 2, hand[1] + dy / L * 2), 4.2, 4.2, S); }
      if (!sleeveLong) limb(l, [elbow, hand], w - 2, w - 4, far ? mix(S, SS, .45) : S);
    }));
    if (!hid) {
      const [x, y] = P(hand[0], hand[1]).map(Math.round);
      if ((p.open && far) || pose === 'cheer' || pose === 'shock') im.blit(layer(l => { l.ell(x, y - 2, 4, 4, S); l.rect(x - 4, y - 8, 2, 5, S); l.rect(x - 1, y - 9, 2, 5, S); l.rect(x + 2, y - 8, 2, 5, S); l.rect(x + (far ? -6 : 5), y - 3, 2, 3, S); }));
      if (p.v && far) im.blit(layer(l => { l.ell(x, y, 4, 4, S); l.line(x - 1, y - 3, x - 4, y - 9, S, 2); l.line(x + 1, y - 3, x + 4, y - 9, S, 2); }));
      if (p.thumb && far) im.blit(layer(l => { l.ell(x, y, 4.5, 4, S); l.rect(x - 2, y - 8, 3, 6, S); l.inside(() => l.rect(x - 1, y, 5, 1, SS)); }));
    }
    im.blit(layer(l => {
      if (sleeveLong) limb(l, [s0, elbow, [elbow[0] + (hand[0] - elbow[0]) * .86, elbow[1] + (hand[1] - elbow[1]) * .86]], w, w - 2.5, far ? sc[1] : sc[0]);
      else limb(l, [s0, mid], w + .5, w + (f ? 1 : 1.5), far ? mix(sc[0], sc[1], .6) : sc[0]);
    }));
    const bd = (c.acc || []).find(a => a.startsWith('band:')); if (bd && !far) { const [x, y] = P(hand[0], hand[1] - 5).map(Math.round); im.rect(x - 3, y, 7, 3, bd.slice(5)); }
  };
  if (!p.top) arm('f');
  im.blit(layer(l => { l.path('M50 48 L66 48 L67 64 L48 64 Z', S, T); l.inside(() => l.path('M48 50 L68 50 L67 60 Q58 64 49 57 Z', SS, T)); }));
  const body = f ? 'M50 59 L42 62 Q36 64 36 71 L41 88 L40 103 L73 103 L72 88 L77 71 Q77 64 71 62 L65 59 L58 65 Z' : 'M49 58 L39 62 Q32 64 32.5 72 L35 88 L34.5 105 L78.5 105 L78 88 L80.5 72 Q81 64 74 62 L66 58 L58 65 Z';
  im.blit(layer(l => {
    l.path(body, o.a, T);
    l.inside(() => {
      if (uni) {
        if (!o.scarf) { l.path('M55.5 65 L61 65 L60.5 70 L63 92 L58.5 97 L54 92 L56 70 Z', o.tie, T); }
        else { l.path('M50 59 L66 59 L61 72 L64 84 L58 80 L53 84 L55 72 Z', '#d23a3a', T); }
        if (!o.scarf) l.path('M42 76 L49 76 L49 83 L42 83 Z', '#e8b63c', T);
        if (!f) { l.path('M32 101.5 L80 101.5 L80 106 L32 106 Z', '#2a2530', T); }
      } else if (o.kind === 'hoodie') { l.path('M46 88 L68 88 L72 101 L42 101 Z', o.b, T); }
      else if (o.kind === 'tee') { l.path('M49 78 L66 78 L66 84 L49 84 Z', o.print, T); }
      else if (o.kind === 'cardigan' || o.kind === 'shirt' || o.kind === 'jacket') { l.path('M52 58 L64 58 L63 84 L65 108 L52 108 L54 84 Z', o.in, T); }
      else if (o.kind === 'jersey') { l.path('M34 72 L80 72 L80 78 L34 78 Z', o.in, T); l.path('M54 82 L57 82 L57 94 L54 94 Z M59 82 L64 82 L64 85 L62 94 L59 94 L61 85 L59 85 Z', o.in, T); }
      else if (o.kind === 'varsity') { l.path('M42 74 L50 74 L50 82 L42 82 Z', o.in, T); l.path('M32 101 L80 101 L80 106 L32 106 Z', o.in, T); }
      else if (o.kind === 'sweater') { l.path('M34 76 L80 76 L80 79 L34 79 Z', o.in, T); l.path('M34 99 L80 99 L80 104 L34 104 Z', o.b, T); }
      else if (o.kind === 'suit') { l.path('M50 56 L67 56 L63 84 L58 95 L54 84 Z', o.in, T); l.path('M56 65 L61 65 L60.5 69 L62 84 L58.5 90 L55 84 L56.5 69 Z', o.tie, T); l.path('M48 58 L54 84 L58 95 L50 80 L44 76 L47 73 L44 68 Z', mix(o.a, '#ffffff', .12), T); l.path('M68 58 L63 84 L58 95 L67 80 L73 76 L70 73 L73 68 Z', mix(o.b, '#ffffff', .1), T); l.rect(...P(58, 98), 2, 2, '#e8c66a'); }
      else if (o.kind === 'gown') { l.path('M47 57 Q58 72 70 57 L70 50 L47 50 Z', S, T); l.stroke('M46 59 Q58 73 71 59', o.in, 2, T); l.path('M36 90 L78 90 L78 97 L36 97 Z', o.in, T); }
      else if (o.kind === 'dress') { l.path('M41 93 L73 93 L73 97 L41 97 Z', o.b, T); }
      if (jacket) { l.path('M30 56 L48 59 L51 80 L49 108 L30 108 Z', jacket[0], T); l.path('M84 56 L68 59 L66 80 L68 108 L84 108 Z', jacket[1], T); }
    });
  }));
  im.blit(layer(l => {
    if (uni || o.kind === 'shirt' || o.kind === 'dress' || o.kind === 'suit') { const k = o.kind === 'dress' || o.kind === 'suit' ? o.in : o.a; l.path('M48 57 L45 62 L53 70 L58 64 Z', k, T); l.path('M67 57 L70 62 L63 70 L58 64 Z', o.kind === 'dress' || o.kind === 'suit' ? mix(o.in, '#6b5a78', .25) : o.b, T); }
    else if (o.kind === 'hoodie') l.path('M47 55 Q41 60 44 66 Q58 74 72 66 Q75 60 68 55 Q66 63 58 64 Q50 63 47 55 Z', o.b, T);
    else if (o.kind === 'tee' || o.kind === 'jersey' || o.kind === 'sweater') l.path('M48 57 L47 61 Q58 70 69 61 L67 57 Q64 64 58 64.5 Q51 64 48 57 Z', o.kind === 'tee' ? o.b : o.in, T);
    else if (o.kind === 'varsity') l.path('M48 57 L46 62 L57 70 L59 70 L70 62 L67 57 L58 65 Z', o.in, T);
  }));
  if (o.kind === 'gown') { im.blit(layer(l => l.path('M45 92 L37 87 L37 97 Z M46 92 L54 87 L54 97 Z M44 94 L39 107 L44 106 L47 95 Z', o.in, T))); if (!c.front.startsWith('M36 52')) im.rect(...P(57, 67), 3, 3, '#ffd25e'); }
  const pin = (c.acc || []).find(a => a.startsWith('pin:')); if (pin && uni) { const [x, y] = P(67, 76); im.box(x, y, 6, 6, pin.slice(4), OUT); im.rect(x + 2, y + 2, 2, 2, '#ffffff'); }
  if (!p.cross && !p.top) arm('n');
  const head = layer(l => {
    l.path('M42 36 Q37 34 37.5 39 Q38 45 42 45 Z', S, TH); l.path(JAW[c.jaw], S, TH); l.path('M42 26 Q42 13 57 12.5 Q73 13 74 26 Z', S, TH);
    l.inside(() => { l.set(...TH(39.5, 39), SS); l.set(...TH(40, 41), SS); });
  });
  im.blit(head);
  const hairL = layer(l => {
    l.path(c.front, c.hair[0], TH);
    l.inside(() => {
      const s = l.d.slice(), A = (x, y) => y < BH && s[(y * BW + x) * 4 + 3] > 0;
      for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (A(x, y) && !A(x, y + 2)) l.set(x, y, c.hair[1]);
      (c.strands || []).forEach(d => l.stroke(d, c.hair[1], 1, TH)); if (c.hl) l.stroke(c.hl, c.hair[2], 2, TH);
    });
  });
  for (let y = 3; y < 50 + OY; y++) for (let x = 0; x < BW; x++) if (head.a(x, y) && !hairL.a(x, y) && (hairL.a(x, y - 2) || hairL.a(x, y - 1)) && head.at(x, y)[0] > 40) im.set(x, y, SS);
  face(im, c, expr, hx); im.blit(hairL);
  if (c.over) im.blit(layer(l => { l.path(c.over, c.hair[0], TH); l.inside(() => { c.overStrands.forEach(d => l.stroke(d, c.hair[1], 1, TH)); }); }));
  accs(im, c, hx, expr);
  if (p.top) { hold(im, p.hold, 'under'); arm('f'); arm('n'); hold(im, p.hold, 'over'); } else if (p.hold) hold(im, p.hold, 'over');
  if (p.cross) {
    const A = sleeveLong ? sc[0] : S, B = sleeveLong ? sc[1] : SS;
    im.blit(layer(l => limb(l, [shF, [80, 82], [74, 87]], w, w, sc[1]))); im.blit(layer(l => limb(l, [[78, 86], [46, 82]], w - 2, w - 3, B))); im.blit(layer(l => limb(l, [shN, [33, 82], [37, 88]], w, w, sc[0])));
    im.blit(layer(l => { limb(l, [[35, 88], [66, 84]], w - 1.5, w - 3, A); l.ell(...P(70, 82), 4, 4, S); }));
  }
  return im;
}
const rev = rows => rows.map(s => [...s].reverse().join(''));
function drawEye(im, rows, x, y, c, mirror, wide) {
  const pal = { K: '#1d1420', w: '#ffffff', i: c.iris[0], p: '#150d16', j: c.iris[1], L: mix(c.skin[1], '#5a2a3a', .35), s: c.skin[1] };
  let r = mirror ? rev(rows) : rows;
  if (wide) r = r.map(s => s.replace(/i(?=[pij])/, 'w'));
  im.map(x, y, r, pal);
  let mx = 99, my = 99; r.forEach((s, j) => [...s].forEach((ch, i) => { if ('ipj'.includes(ch)) { mx = Math.min(mx, i); my = Math.min(my, j); } }));
  if (mx < 99 && my < 5) { const g = c.g === 'f'; im.rect(x + mx, y + my, 2, g ? 2 : 1, '#ffffff');  }
}
function eyes(im, c, e, hx) {
  const base = EYE[c.eye], [x0, y0] = P(43 + hx, 34), [x1] = P((base[0].length > 9 ? 61 : 62) + hx, 34), dy = 9 - base.length + (base.length > 9 ? 1 : 0), K = { K: '#1d1420', L: c.skin[1] };
  const closed = rows => { im.map(x0, y0 + 4, rows, K); im.map(x1, y0 + 4, rev(rows), K); };
  if (e.e === 'happy') closed(HAPPY); else if (e.e === 'shut') closed(CLOSED);
  else if (e.e === 'wink') { drawEye(im, base, x0, y0 + dy, c); im.map(x1, y0 + 4, HAPPY, K); }
  else {
    const gl = e.e === 'glare', s = e.e === 'side' ? 1 : 0, b = gl ? GLARE : e.e === 'low' ? base.map((q, i) => i < base.length - 4 && i > 0 ? q.replace(/[wipj]/g, 'K') : q) : base;
    drawEye(im, b, x0 + s, y0 + (gl ? 0 : dy), c, false, e.e === 'wide'); drawEye(im, gl ? rev(b) : b, x1 + s, y0 + (gl ? 0 : dy), c, true, e.e === 'wide');
  }
}
function face(im, c, expr, hx) {
  const e = EXPR[expr] || {}, [S, SS] = c.skin, ln = mix(SS, '#5a2a3a', .55);
  const bl = (e.blush || 0) + (c.blush && expr !== 'sad' ? 1 : 0);
  if (bl) { const bc = mix(S, '#f0607a', bl > 1 ? .5 : .28); for (const x of [43, 67]) { const [a, b] = P(x + hx, 45); im.rect(a + 1, b, 5, 1, bc); im.rect(a, b + 1, 6, 1, bc); if (bl > 1) { im.set(a + 1, b - 1, bc); im.set(a + 4, b - 1, bc); } } }
  eyes(im, c, e, hx);
  const [bt, bdy, bang] = c.brow, d = e.b || [0, 0], ang = bang + d[1], y = 31 + bdy + d[0] + (c.g === 'f' ? -1 : 0), hb = mix(c.hair[1], '#1d1420', .3);
  const br = (xo, xi, far) => { const yy = y - (e.split && far ? 2 : 0), [a, b] = P(xo + hx, yy - ang / 2), [p, q] = P(xi + hx, yy + ang / 2); im.line(a, b, p, q, hb, 1); if (bt > 1) im.line(a + (far ? -1 : 1), b + 1, p, q + 1, hb, 1); };
  br(44, 51, 0); br(71, 64, 1);
  { const [x, yy] = P(60 + hx, 46); im.set(x, yy, ln); }
  const [mx, my] = P(58 + hx, 50), pal = { K: mix(ln, '#2a0f1c', .6), w: '#ffffff', r: '#8c2f3c', t: '#e0707a' };
  for (const [dx, dy, r] of MOUTH[e.m || c.mouth]) im.map(mx + dx, my + dy, [r], pal);
  if (e.tears) for (const x of [45, 69]) { const [a, b] = P(x + hx, 42); im.rect(a, b, 2, 9, '#a9dcf5'); im.rect(a, b + 8, 3, 2, '#dff4ff'); im.set(a, b + 1, '#ffffff'); }
  if (e.ingus) { // dari sudut mata dalam, turun di samping hidung, lalu menggantung: yang kanan lebih panjang
    const A = '#a9dcf5', B = '#eefaff', G = '#6fb4d8', R = (x, y, w, h, c) => { const [a, b] = P(x + hx, y); im.rect(a, b, w, h, c); }, n = e.ingus > 1;
    R(50, 42, 2, 2, A); R(52, 44, 2, 3, A); R(66, 42, 2, 2, A); R(64, 44, 2, 3, A);
    for (const [x, h] of n ? [[53, 6], [63, 10]] : [[53, 1], [63, 3]]) { R(x, 47, 2, h, A); R(x + 2, 47, 1, h, G); R(x - 1, 47 + h, 4, 3, A); R(x, 50 + h, 2, 1, G); R(x + 3, 47 + h, 1, 3, G); R(x, 48, 1, h, B); }
  }
  if (e.glint) { const [a, b] = P(50 + hx, 42); im.rect(a, b, 2, 2, '#bfe6f8'); }
}
function accs(im, c, hx, expr) {
  for (const a of c.acc || []) {
    const [k, v] = a.split(':');
    const T = (x, y) => [x + OX + hx, y + OY], L = fn => im.blit(layer(fn));
    if (k === 'clip') L(l => l.path('M71 23 L77 27 L75.5 30 L69.5 26 Z', v, T));
    if (k === 'bars') { L(l => l.path('M70 24 L77 26 L77 28 L70 26 Z', v, T)); L(l => l.path('M70 29 L77 31 L77 33 L70 31 Z', '#2a2430', T)); }
    if (k === 'ribbon') L(l => { l.path('M40 12 L48 17 L41 23 Z M57 11 L49 17 L56 22 Z', v, T); l.rect(...T(46, 15), 5, 5, mix(v, '#ffffff', .35)); });
    if (k === 'glasses') { for (const x of [42, 61]) { const [p, q] = T(x, 35); im.rect(p + 1, q, 10, 1, v); im.rect(p + 1, q + 9, 10, 1, v); im.rect(p, q + 1, 1, 8, v); im.rect(p + 11, q + 1, 1, 8, v); } const [p, q] = T(54, 38); im.rect(p, q, 7, 1, v); }
    if (k === 'phones') L(l => l.path('M42 58 Q38 66 46 72 L50 69 Q44 65 47 58 Z M70 57 Q75 65 67 71 L64 68 Q70 64 66 57 Z', v, P));
    if (k === 'scar') im.line(...T(66, 27), ...T(68, 33), c.skin[1]);
    if (k === 'earring') im.rect(...T(39, 45), 2, 2, v);
    if (k === 'scrunchie') L(l => { l.path('M30 40 Q25 46 27 60 Q30 66 33 60 Q37 50 36 42 Z', c.hair[0], T); l.path('M31 37 L38 37 L38 42 L31 42 Z', v, T); });
    if (k === 'hband') L(l => l.path('M37 27 Q39 8 57 6.5 Q76 8 78.5 25 L75 24 Q73 12 57 11 Q43 12 41 27 Z', v, T));
    if (k === 'plaster') L(l => l.path('M67 44 L74 41 L75 44 L68 47 Z', '#f3dcae', T));
    if (k === 'tie') L(l => l.path('M30 87 L40 87 L40 91 L30 91 Z', v, T));
    if (k === 'sport') L(l => l.path('M38.5 27 Q57 19 78.5 25 L78.5 29 Q57 23 38.5 31 Z', v, T));
    if (k === 'ptie') L(l => l.path('M33 16 L41 13 L43 21 L35 24 Z', v, T));
    if (k === 'ties') L(l => l.path('M35 48 L41 48 L41 52 L35 52 Z M74 48 L80 48 L80 52 L74 52 Z', v, T));
  }
}
function hold(im, h, when) {
  const T = P, L = fn => im.blit(layer(fn)), under = when === 'under';
  if (h === 'choco' && under) { L(l => { l.path('M46 78 L68 78 L68 94 L46 94 Z', '#7a4630', T); l.inside(() => { l.path('M46 86 L68 86 L68 94 L46 94 Z', '#d94f6a', T); l.path('M55 78 L59 78 L59 94 L55 94 Z', '#ffd25e', T); }); }); L(l => l.path('M57 78 L50 72 L51 78 Z M57 78 L64 72 L63 78 Z', '#ffd25e', T)); }
  if (h === 'bio' && under) L(l => { l.path('M42 70 L60 68 L62 92 L44 94 Z', '#4f9a6a', T); l.inside(() => { l.path('M42 70 L46 69.5 L48 94 L44 94 Z', '#356b49', T); l.ell(...P(54, 79), 4, 5, '#d9f2c4'); }); });
  if (h === 'sketch' && under) L(l => { l.path('M42 74 L68 72 L70 94 L44 96 Z', '#faf6ee', T); l.inside(() => { l.stroke('M50 88 Q54 76 60 82 Q64 88 58 91', '#d63b45', 1, T); l.stroke('M47 80 L52 78 M62 78 L65 88', '#2a2430', 1, T); l.path('M41 72 L69 70 L69 74 L42 76 Z', '#3a3440', T); }); });
  if (h === 'sketch' && !under) { const [x, y] = P(65, 78); im.line(x, y, x + 4, y - 9, '#d63b45', 2); }
  if (h === 'ball' && !under) L(l => { l.ell(...P(93, 102), 10, 10, '#e07b39'); l.inside(() => l.stroke('M83 102 L103 102 M93 92 L93 112 M86 94 Q92 102 86 110 M100 94 Q94 102 100 110', '#7d3a1c', 1, T)); });
  if (h === 'coin' && !under) L(l => { l.path('M76 52 L96 48 L97 57 L77 61 Z', '#a678c9', T); l.inside(() => l.path('M83 52 L90 51 L90.5 57 L83.5 58 Z', '#e7d4f5', T)); });
  if (h === 'books' && under) { L(l => l.path('M42 70 L64 68 L66 96 L44 98 Z', '#8c3f4d', T)); L(l => { l.path('M45 73 L67 71 L69 97 L47 99 Z', '#4a5c94', T); l.inside(() => l.path('M50 78 L62 77 L62 81 L50 82 Z', '#e9edf5', T)); }); }
}
