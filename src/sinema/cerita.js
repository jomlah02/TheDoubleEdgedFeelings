// Adegan-adegan sinematik TDEF, dipakai game (@film di naskah) dan video musik "The Song of Feelings to Requiem". Satuan waktu = kotak lagu (8 kotak = 1 birama, 2 kotak = 1 ketukan).
// Babak lagu: intro 0, verse 16, bridge 144, reff 208, solo 336, jeda 400, verse 416, bridge 480, reff 544, penutup 672.
import { atur, K, VW, VH, INK, PAPER, o, detik, lin, mix, ease, keluar, masuk, lentur, clamp, E, jalan, JALAN, LARI, dunia, orang, teks, kotakIsi, tempel, potong, ke, isi, warnai, bicara, simpan } from './mesin.js';
import { A, pilih, girang, bulat, hp, FW, FH, foto, taruh, meja, mini, belah, ubin, judul, kertas, tulisan } from './alat.js';
const T = (id, en) => atur.nama(atur.en ? en : id);

const sd = { fit: 'sd' }, rumah = { fit: 'casual' }, pesta = { fit: 'formal' }, bangku = { seat: true, behind: true, y: 136 }, sofa = { seat: true, y: 126 }, kiri = { dir: -1 };
const S = [], ad = (g0, fn) => S.push([g0, fn]);
// Latar gambar dekat ikut didekatkan, supaya ukuran pikselnya sebanding dengan tokohnya.
const latar = (g, bg, x, y, tint, z = 1, q = {}) => dunia(g, { bg, x, y, z: z * 1.42, tint, ...q });
const TRIO = (x = 530) => [A('relio', x - 26, { ...pesta, anim: 'cheer' }), A('yuer', x, { ...pesta, anim: 'laugh' }), A('remyne', x + 26, { ...pesta, dir: -1, anim: 'wave' })];
const SDKELAS = u => [A('yuer', 150, { ...sd, anim: u > 5 ? 'talk' : 'idle' }), A('davain', 205, { ...kiri, ...sd, anim: u > 1 && u < 5 ? 'talk' : 'idle' }), A('laboret', 236, { ...kiri, ...sd, anim: u > 6 ? 'laugh' : 'idle' }), A('rodash', 300, { ...kiri, ...sd }), A('n1', 340, { ...kiri, ...sd }), A('n3', 368, { ...kiri, ...sd }), A('angleyn', 430, { ...sd }), A('n6', 462, { ...kiri, ...sd, anim: 'talk' })];

// ========== INTRO: foto kenangan jatuh ke meja di tiap ketukan drum ==========
const FOTO = [
  [0, 70, 62, -.09, g => mini(g, { bg: 'yard', x: 440, y: 100, tint: 'warm', a: [A('yuer', 404, { anim: 'laugh' }), A('relio', 428, { anim: 'cheer' }), A('yuli', 456, { dir: -1, anim: 'laugh' }), A('denio', 482, { dir: -1, anim: 'wave' })] })],
  [2, 246, 58, .07, g => mini(g, { bg: 'bus', x: 184, y: 96, gulir: 40, a: [A('yuer', 154, { ...rumah, ...bangku, y: 134 }), A('loren', 214, { ...rumah, ...bangku, y: 134 })] })],
  [4, 92, 130, .05, g => mini(g, { bg: 'relio_dusk', x: 124, y: 92, a: [A('relio', 90, { ...sofa, anim: 'sitlaugh' }), A('yuer', 122, { ...sofa, anim: 'sitlaugh' }), A('remyne', 154, { ...sofa, dir: -1, anim: 'sitphone' })] })],
  [6, 238, 126, -.06, g => mini(g, { bg: 'corridor', x: 648, y: 100, tint: 'warm', a: [A('loren', 630, { anim: 'give' }), A('yuer', 668, { dir: -1 })] })],
  [8, 162, 60, .03, g => mini(g, { bg: 'park', x: 700, y: 100, tint: 'gray', fx: 'rain', a: [A('yuer', 684, { ...rumah, anim: 'run', ph: 1 }), A('loren', 722, { ...rumah, anim: 'run' })] })],
  [10, 150, 124, -.04, g => mini(g, { bg: 'farewell', x: 530, y: 96, fx: 'confetti', a: TRIO() })],
  [12, 162, 92, .02, g => mini(g, { bg: 'sdclass', x: 196, y: 98, tint: 'memory', a: SDKELAS(0) })],
];
// Hanya di video: sebelum lagunya mulai (g negatif), kartu pengenalan lagu diletakkan di meja. Foto-fotonya lalu jatuh di atasnya.
const kartu = g => { const e = lin(g, -23, -21.2); if (e <= 0) return; taruh(ke(218, 122, () => { isi(PAPER); kotakIsi(6, 6, 206, 110, '#e3d6bd'); kotakIsi(7, 7, 204, 108, PAPER);
  tulisan('The Song of', 109, 23, 1.67, '#2c3d73', g, -20.6, PAPER); tulisan('Feelings to Requiem', 109, 41, 1.83, '#2c3d73', g, -19.6, PAPER);
  kotakIsi(109 - 34 * ease(lin(g, -18, -15)), 67, 68 * ease(lin(g, -18, -15)), 1, '#c8453a'); teks('Original main theme of', 109, 83, 7.5, '#6b5b52', { rata: 'center', tebal: 600, alpha: ease(lin(g, -16.5, -14.5)) }); teks('The Double-Edged Feelings', 109, 97, 11, '#2a2438', { rata: 'center', tebal: 750, alpha: ease(lin(g, -15.5, -13.5)) }); }), 160, 90, e, -.02, 208, 104); };
ad(0, g => {
  // Foto terakhir didekati sampai memenuhi layar, lalu isinya jadi adegan pertama.
  const z = masuk(lin(g, 12.8, 16)), c = ke(VW, VH, () => { meja(); if (atur.lagu) kartu(g); for (const [t, x, y, r, fn] of FOTO) if (g >= t) taruh(t === 12 ? foto(() => fn(g)) : simpan('buka' + t, () => foto(() => fn(3 + t))), x, y, (g - t) / 1.7, r * (t === 12 ? 1 - z : 1)); });
  const s = (atur.lagu ? 1 + (g + 24) * .0016 : 1 + g * .004) * mix(1, VW / FW / 1.06, z), cx = mix(160, 162, z), cy = mix(90, 87, z); o.save(); o.setTransform(K * s, 0, 0, K * s, (160 - cx * s) * K, (90 - cy * s) * K); o.imageSmoothingQuality = atur.mutu; o.drawImage(c, 0, 0, VW, VH); o.restore(); isi('#05060d', 1 - ease(atur.lagu ? (g + 24) / 2.5 : g / 1.2));
});

// ========== VERSE 1 ==========
// --- kalimat 1: kelas 4 SD
ad(16, (g, u) => dunia(g, { bg: 'sdclass', tint: 'memory', z: 1 + .12 * E(u, 0, 10), x: 196 + u * .9, y: 92, fx: 'dust', a: SDKELAS(u) }));
ad(25, (g, u) => { latar(g, 'sdclass', 150 + u * .8, 64, 'memory', 1.1); orang(g, 'yuer', 160, { z: 1.45, fit: 'sd', pose: ['idle', 'shy', keluar(u / 2.5)], expr: 'shy', mulut: u > 1 && u < 2.6 ? 'open' : '' }); });
ad(29, (g, u) => { latar(g, 'sdclass', 300, 60, 'memory', 1.1 + u * .006); orang(g, 'rodash', 160, { z: 1.5 + .08 * keluar(u / 1.5), pose: ['idle', 'shock', lentur(u / 1.3)], expr: 'surprised', dir: -1, dy: -5 * Math.sin(clamp(u / 2) * Math.PI), kedip: 0 }); });
ad(32, (g, u) => dunia(g, { bg: 'sdclass', tint: 'memory', z: 1.1, y: 95, x: mix(210, 372, E(u, .4, 5.4)), a: [A('yuer', 150, { ...sd, anim: 'sad' }), A('davain', 205, { ...sd, emo: ['sweat', 34] }), A('laboret', 236, { ...sd, hop: 32.6, emo: ['!', 32.6] }), A('rodash', 300, { ...kiri, ...sd, anim: 'cheer' }), A('n1', 340, { ...kiri, ...sd, hop: 34, emo: ['!', 34] }), A('n3', 368, { ...kiri, ...sd, hop: 35, emo: ['!', 35] }), A('angleyn', 430, { ...sd, dir: u > 4.6 ? -1 : 1, anim: u > 5 ? 'cross' : 'idle', hop: 36.4, emo: ['!', 36.4] }), A('n6', 462, { ...kiri, ...sd, anim: 'talk' })] }));
ad(40, (g, u) => { latar(g, 'sdclass', 340, 64, 'memory', 1.1); orang(g, 'angleyn', 160 - u * .5, { z: 1.45, pose: 'cross', expr: 'angry', mulut: ['grit', 'open', 'o', 'open'][Math.floor(u * 1.2) % 4], dir: -1, lean: Math.sin(u * 1.5) }); });
ad(44, (g, u) => { latar(g, 'sdclass', 176, 64, 'memory', 1.1); orang(g, 'laboret', 238, { z: 1.2, pose: 'tease', expr: 'laugh', dir: -1, dy: girang(g, 1, 2) }); orang(g, 'yuer', 126, { z: 1.4, fit: 'sd', pose: 'idle', expr: u < 1.6 ? 'surprised' : 'force', lean: u > 1.6 ? 1 : 0 }); });

// --- kalimat 2: kelas 7, sekolah lewat layar
ad(48, (g, u) => dunia(g, { bg: 'room_day', tint: 'morning', tintA: 1 - E(u, 5, 8), z: mix(1, 8.4, masuk(lin(u, 1.2, 8))), x: mix(206, 262, ease(lin(u, .8, 6))), y: mix(90, 81.5, ease(lin(u, .8, 6))), a: [A('yuer', 232, { fit: 'pramuka', seat: true, y: 128, anim: 'work' })] }));
ad(56, (g, u) => {
  isi('#1b1d2b'); kotakIsi(0, 0, 320, 13, '#2f6bd8'); bulat(6, 4, 5, 5, 2.5, '#ff6b6b'); teks(T('Upacara Pramuka Daring', 'Online Scout Ceremony'), 15, 9, 6.2, '#ffffff', { tebal: 650 });
  ['angel', 'varelia', 'jozia', 'loren', 'colant', 'walley'].forEach((id, i) => { if (id !== 'loren') ubin(g, 10 + i % 3 * 101, 18 + (i / 3 | 0) * 80, 98, 76, id, { fit: 'pramuka' }, false, (u - i * .5) / 1.2 + .3); });
  const q = ease(lin(u, 6, 8.6)), w = mix(98, 320, q), h = mix(76, 167, q); // layar Loren membesar sampai penuh
  ubin(g, mix(10, 0, q), mix(98, 13, q), w, h, 'loren', { fit: 'pramuka', pose: ['idle', 'shy', E(u, 10, 12.4)], expr: pilih(u, 'neutral', 9, 'happy'), z: mix(1, 1.5, q), sampai: mix(78, 104, q) }, u > 3.6 && q < .9, (u - 2) / 1.2 + .3);
  if (q > 0) { bulat(6, 160, 34, 13, 4, '#0d0c15cc'); teks('Loren', 12, 169, 7.5, '#ffffff', { alpha: q }); }
});
ad(68, (g, u) => { latar(g, 'room_day', 150, 66, 'morning', 1.1); orang(g, 'yuer', 160, { z: 1.45, fit: 'pramuka', pose: ['idle', 'shy', keluar((u - 1) / 2)], expr: pilih(u, 'surprised', 1.6, 'shy'), dy: -4 * Math.sin(clamp(u / 1.4) * Math.PI) }); });
ad(72, (g, u) => { dunia(g, { bg: 'room_dusk', tint: 'dusk', z: 1.25, x: 152 - u * .6, y: 88, a: [A('yuer', 88, { fit: 'casual', seat: true, y: 124, anim: 'sitphone' })] }); hp(g, 184, mix(190, 12, keluar(u / 1.8)), 'loren', 'Loren', '16:48', [[73, 'out', T('Halo, ini Loren kan ya? Aku Yuervantio', 'Hi, this is Loren, right? I\'m Yuervantio')], [76.2, 'in', T('Haloo iyaa bener', 'Hiii yes it is')], [77.8, 'in', T('Kamu yang kemarin PBB terakhir itu kan??', 'You did the marching drill last yesterday, right??')]], { ketik: [[74.4, 76.2]] }); });

// --- kalimat 3: saling menemani
ad(80, (g, u) => { dunia(g, { bg: 'room_day', tint: 'morning', z: 1.25, x: 147 + u * .6, y: 88, fx: 'dust', a: [A('yuer', 88, { fit: 'casual', seat: true, y: 124, anim: u > 5 ? 'sitlaugh' : 'sitphone' })] }); hp(g, 184, 12, 'loren', 'Loren', '06:12', [[80.2, 'in', T('udh bangun belum', 'are you up yet')], [82.4, 'out', T('Udah dari tadi. Nungguin kamu chat', 'Been up. Was waiting for your text')], [85, 'in', T('Bohongg. Kamu baru melek kan', 'Liarrr. You just opened your eyes')]], { ketik: [[83.4, 85]] }); });
const WAKTU = [['room_day', 'morning', '#fbe6d6', '#f0cdb8', '#8fcdee'], ['room_dusk', 'dusk', '#f3c3ae', '#e2a994', '#e2908c'], ['room_night', 'night', '#a3a3d4', '#8d8ec4', '#1b2048']];
const kamarLoren = (i, W = 160) => { const [, , a, b, c] = WAKTU[i]; isi(a); kotakIsi(0, 118, W, 62, b); kotakIsi(106, 18, 40, 50, INK); kotakIsi(107, 19, 38, 48, '#fff8ea'); kotakIsi(109, 21, 34, 44, c); kotakIsi(125, 21, 2, 44, '#fff8ea'); kotakIsi(109, 42, 34, 2, '#fff8ea'); };
const kamarYuer = (g, i, x) => dunia(g, { w: 160, bg: WAKTU[i][0], tint: WAKTU[i][1], z: 1.5, x, y: 66 });
ad(88, (g, u) => {
  const i = Math.min(2, Math.floor(u / 8)), v = u - i * 8;
  belah(() => { kamarYuer(g, i, [124, 200, 124][i]); orang(g, 'yuer', 80, { z: 1.25, fit: 'casual', pose: ['idle', ['wave', 'laugh', 'shy'][i], E(v, .6, 2.4)], expr: pilih(v, i === 2 ? 'happy' : 'laugh', 4, i === 2 ? 'shy' : 'happy'), mulut: v > 4.6 && i < 2 ? bicara(g) : '', dy: i === 1 && v < 4 ? girang(g, 1, 2) : 0 }); },
    () => { kamarLoren(i); orang(g, 'loren', 78, { z: 1.25, fit: 'casual', pose: ['idle', ['wave', 'hip', 'hands'][i], E(v, 0, 1.8)], expr: pilih(v, i === 1 ? 'tease' : 'laugh', 3.6, 'happy'), mulut: v > 1.5 && v < 4 ? bicara(g + 2) : '', dir: -1, lean: i === 2 ? Math.sin(v) : 0 }); if (i === 2) warnai(['#aab0e0', .35]); });
});

// --- kalimat 4: sisi sebelah mulai kosong
ad(112, (g, u) => {
  const p = mix(160, 226, E(u, 3.6, 8));
  const a = ke(320, 180, () => { dunia(g, { bg: 'room_night', tint: 'night', z: 1.5, x: 177.3, y: 66 }); orang(g, 'yuer', mix(80, 113, E(u, 3.6, 8)), { z: 1.25, fit: 'casual', pose: ['shy', 'idle', E(u, 2, 4)], expr: pilih(u, 'happy', 2.5, 'neutral', 5, 'think') }); }); potong(0, 0, p, 180, () => tempel(a, 160, 90, 320, 180));
  const b = ke(160, 180, () => { kamarLoren(2); orang(g, 'loren', 78 + E(u, .8, 4) * 130, { z: 1.25, fit: 'casual', expr: 'think', dir: -1 }); warnai(['#aab0e0', .35]); isi('#2a2d42', E(u, 3.8, 6)); }); potong(p, 0, 320 - p, 180, () => tempel(b, p + 80, 90, 160, 180)); kotakIsi(p - 1.5, 0, 3, 180, PAPER);
});
ad(120, (g, u) => {
  const i = u < 4 ? 0 : u < 8 ? 1 : 2, [bg, tint] = [WAKTU[2], WAKTU[0], WAKTU[2]][i];
  dunia(g, { bg, tint, z: 1.25, x: 152, y: 88, a: [A('yuer', 88, { fit: 'casual', seat: true, y: 124, anim: i === 2 ? 'sitsad' : 'sitphone' })] });
  hp(g, 184, 12, 'loren', 'Loren', ['19:30', '08:05', '19:40'][i], [[100, 'in', T('Wkwkwk semangat ya zoomnyaaa', 'Hahaha good luck with Zoooom')], [120.2, 'out', T('Ren, lagi apa?', 'Ren, what are you up to?')], [124.2, 'out', T('Pagi Ren. Udah bangun belum?', 'Morning Ren. Are you up yet?')], [128.2, 'out', T('Kamu sibuk ya?', 'Are you busy?')]], { status: i ? T('terakhir dilihat 20.14', 'last seen 20:14') : 'online', ketik: [[121.4, 123.4]] });
});
ad(132, (g, u) => dunia(g, { bg: 'room_night', tint: 'night', z: mix(1.9, 1, E(u, -1, 5)), x: mix(96, 192, E(u, -1, 5)), y: mix(92, 90, E(u, -1, 5)), a: [A('yuer', 88, { fit: 'casual', seat: true, y: 124, anim: 'sitsad' })] }));
// Tahun ajaran baru: langkahnya jatuh di ketukan
ad(136, (g, u) => dunia(g, { bg: 'gate', tint: 'morning', fx: 'leaves', y: 90, x: 172 + u * 5, a: [A('yuer', 74 + (u + 2) * JALAN, { anim: 'walk' }), A('n6', 250, { anim: 'talk' }), A('n5', 275, { ...kiri, anim: 'laugh' }), A('n1', 40 + u * JALAN, { anim: 'walk', ph: 2 }), A('n7', 420 - u * JALAN, { ...kiri, anim: 'walk', ph: 1 }), A('n2', 355 - u * JALAN, { ...kiri, anim: 'walk' })] }));

// ========== BRIDGE 1: satu per satu datang ==========
ad(144, (g, u) => dunia(g, { bg: 'class8', fx: 'dust', z: mix(1.2, 1.34, u / 8), x: 168, y: 96, a: [A('n5', 70, { ...bangku, anim: 'work' }), A('n3', 256, { ...bangku, anim: 'work' }), A('yuer', 132, { ...bangku, anim: u < 5 ? 'work' : 'sitlaugh' }), A('relio', 194, { ...bangku, dir: -1, anim: u < 2.4 ? 'work' : 'sitlaugh', emo: ['light', 146] })] }));
ad(152, (g, u) => { latar(g, 'class8', 150, 62, '', 1.1); orang(g, 'relio', 218, { z: 1.35, pose: ['idle', 'goof', E(u, 1, 3)], expr: pilih(u, 'tease', 3, 'laugh'), mulut: u < 3 ? bicara(g) : '', dir: -1, dy: u > 4 ? girang(g, 1, 2) : 0 }); orang(g, 'yuer', 104, { z: 1.35, pose: ['idle', 'laugh', E(u, 3.4, 5)], expr: pilih(u, 'confused', 3.4, 'laugh'), dy: u > 4 ? girang(g + .5, 1, 2) : 0 }); });
ad(160, (g, u) => { const y = jalan(g, 159, 172, 222); dunia(g, { bg: 'class8', tint: 'warm', fx: 'dust', z: 1.3, x: mix(204, 240, E(u, 0, 4)), y: 96, a: [A('yuli', 256, { ...bangku, anim: 'work' }), A('n3', 132, { ...bangku }), A('yuer', y.x, { ...y, emo: ['!', 164.5] })] }); });
ad(166, (g, u) => kertas(.14 + .86 * ease(lin(u, -.6, 6.2))));
ad(173, (g, u) => { latar(g, 'class8', 250, 62, 'warm', 1.1); orang(g, 'yuli', 212, { z: 1.35, pose: 'sketch', expr: u > 1.2 ? 'happy' : 'surprised', dir: -1 }); orang(g, 'yuer', 100, { z: 1.35, pose: ['idle', 'shock', E(u, 0, 1.4) * .9], expr: 'laugh', dy: girang(g, 1.5, 2) }); });
ad(176, (g, u) => { const d = jalan(g, 175, 548, 490, { v: 10, lalu: u > 9 ? 'laugh' : 'wave' }), r = jalan(g, 175, 520, 462, { v: 10, lalu: 'talk' }); dunia(g, { bg: 'yard', fx: 'leaves', tint: 'warm', z: 1.15, x: mix(462, 444, E(u, 0, 7)), y: 94, a: [A('yuer', 396, { anim: u > 6 ? 'wave' : 'idle' }), A('yuli', 424, { anim: u > 7 ? 'laugh' : 'idle', emo: ['?', 178] }), A('relio', r.x, r), A('denio', d.x, { ...d, emo: ['laugh', 182.5] }), A('n2', 320 - u * JALAN, { ...kiri, anim: 'walk' }), A('n5', 600), A('n6', 622, { ...kiri, anim: 'talk' })] }); });
const EMPAT = [['yuer', 50, 'peace'], ['relio', 124, 'goof'], ['yuli', 196, 'shy'], ['denio', 270, 'laugh']];
ad(184, (g, u) => { latar(g, 'yard', 240 + u * 1.2, 44, 'warm'); EMPAT.forEach(([id, x, pose], i) => { if (u < i * 2) return; const n = lentur((u - i * 2) / 1.5, 1.2); orang(g, id, x, { z: 1.08, pose: ['idle', pose, E(u, i * 2 + .6, i * 2 + 2.2)], expr: id === 'yuli' && u < 8 ? 'shy' : 'laugh', dy: (1 - n) * 130 + (u > 8 ? girang(g + i * .5, 2, 4) : 0), dir: i > 1 ? -1 : 1 }); }); });
const RAME = ['yuer', 'relio', 'denio', 'yuli'], JARAK = [64, 36, 8, -20];
ad(196, (g, u) => { const b = 120 + u * LARI; dunia(g, { bg: 'corridor', tint: 'morning', z: 1.2, x: b + 30 + u * 2, y: 94, a: [...RAME.map((id, i) => A(id, b + JARAK[i], { anim: 'run', ph: i * .7 })), A('n7', 400, { ...kiri, y: 142, hop: 204, emo: ['!', 204] }), A('n1', 262, { y: 142, hop: 199, emo: ['!', 199] })] }); });

// ========== REFF 1: lega ==========
ad(208, (g, u) => {
  const k = keluar(u / 8), b = 236 + u * LARI; dunia(g, { bg: 'gate', z: mix(1.3, .668, k), x: mix(262, 450, E(u, 0, 15)) + u * 2, y: mix(104, 45.2, k), fx: 'petals', a: RAME.map((id, i) => A(id, b + JARAK[i], { anim: 'run', ph: i * .7, y: 146 + i % 2 * 3 })) });
});
ad(224, (g, u) => dunia(g, { bg: 'relio_dusk', z: mix(1.2, 1.32, u / 8), x: 140 + u * 1.4, y: 92, a: [A('relio', 90, { ...sofa, anim: pilih(u, 'sitphone', 4, 'sitlaugh'), emo: ['laugh', 228] }), A('yuer', 128, { ...sofa, anim: pilih(u, 'sitphone', 5, 'sitlaugh'), emo: ['note', 226] })] }));
ad(232, (g, u) => { latar(g, 'relio_dusk', 200, 60, '', 1.1); orang(g, 'relio', 218, { z: 1.4, pose: ['idle', 'tease', E(u, 0, 1.6)], expr: pilih(u, 'happy', 4, 'laugh'), mulut: u < 4 ? bicara(g) : '', dir: -1, dy: u > 4 ? girang(g, 1, 2) : 0 }); orang(g, 'yuer', 102, { z: 1.4, pose: ['idle', 'laugh', E(u, 2.4, 4)], expr: pilih(u, 'neutral', 2.4, 'laugh'), dy: u > 3 ? girang(g + .4, 1, 2.5) : 0 }); });
ad(240, (g, u) => { const d = jalan(g, 239, 570, 500, { v: 11, lalu: 'laugh' }); dunia(g, { bg: 'corridor', z: 1.2, x: 470, y: 94, a: [A('yuer', 452, { anim: u > 6 ? 'laugh' : 'idle' }), A('relio', 424, { anim: u > 6 ? 'laugh' : 'idle' }), A('divayne', d.x, { ...d, emo: ['light', 246] }), A('n6', 560, { anim: 'talk', y: 142 }), A('n7', 584, { ...kiri, y: 142 })] }); });
ad(248, (g, u) => { latar(g, 'yard', 560, 44, 'warm'); orang(g, 'divayne', 214, { z: 1.4, pose: ['idle', 'wave', E(u, 0, 1.6)], expr: 'laugh', mulut: u > 2 ? bicara(g) : '', dir: -1, dy: girang(g, 2, 2.5) }); orang(g, 'yuer', 100, { z: 1.4, pose: 'pocket', expr: pilih(u, 'tease', 4, 'laugh'), dy: u > 4 ? girang(g, 1, 2) : 0 }); });
ad(256, (g, u) => dunia(g, { bg: 'corridor', tanpaTiang: 1, tint: 'warm', z: 1.15, x: mix(330, 440, E(u, 1.5, 6)), y: 94, a: [A('denio', 272, { anim: 'talk' }), A('yuer', 300, { emo: ['!', 257] }), A('relio', 440, { anim: u > 5 ? 'talk' : 'idle', emo: ['sweat', 260] }), A('yuli', 470, { ...kiri })] }));
const lorong = (g, x, tint = 'warm', W = 160) => dunia(g, { w: W, bg: 'corridor', tint, x, y: 62, z: 1.5 });
ad(264, (g, u) => belah(() => { lorong(g, 440); orang(g, 'relio', 80, { z: 1.3, pose: ['idle', 'goof', E(u, 0, 2)], expr: pilih(u, 'shy', 5, 'laugh'), mulut: u > 1 && u < 3 ? bicara(g) : '', dy: u > 5 ? girang(g, 1, 3) : 0 }); }, () => { lorong(g, 560); orang(g, 'yuli', 80, { z: 1.3, pose: ['idle', 'shy', E(u, 1.5, 3.4)], expr: pilih(u, 'surprised', 2.2, 'shy', 4.6, 'happy'), dir: -1 }); }));
ad(272, (g, u) => dunia(g, { bg: 'corridor', tanpaTiang: 1, z: 1.2, x: mix(250, 290, E(u, 0, 6)), y: 94, a: [A('yuer', 262, { anim: 'give' }), A('divayne', 300, { ...kiri, anim: u > 1.5 ? 'laugh' : 'idle', hop: 273.4, emo: ['!', 273.6] }), A('budstopan', 332, { ...kiri, emo: ['note', 276] }), A('angel', 400, { ...kiri, anim: 'laugh', y: 142 }), A('colant', 372, { anim: 'talk', y: 142 })] }));
ad(280, (g, u) => { latar(g, 'corridor', 480, 62, '', 1.1); orang(g, 'budstopan', 220, { z: 1.4, pose: 'cross', expr: pilih(u, 'neutral', 2, 'happy'), mulut: u > 2 ? bicara(g) : '', dir: -1 }); orang(g, 'yuer', 100, { z: 1.4, pose: ['sweet', 'idle', E(u, 1, 2.4)], expr: pilih(u, 'neutral', 3, 'laugh') }); });
ad(288, (g, u) => { const b = 20 + u * JALAN; dunia(g, { bg: 'street_dusk', z: 1.1, x: b + 130, y: 92, a: ['yuer', 'relio', 'yuli', 'denio'].map((id, i) => A(id, b + [168, 140, 110, 80][i], { anim: 'walk', ph: i % 2 * 2 + i * .3, emo: [['note', 291], ['laugh', 295], ['laugh', 298], null][i] })) }); });
ad(304, (g, u) => dunia(g, { bg: 'cinema', z: 1.12, x: mix(150, 236, E(u, 0, 10)), y: 94, a: [['denio', 30, 128], ['yuli', 62, 158], ['relio', 90, 186], ['yuer', 118, 214]].map(([id, a, b], i) => { const q = jalan(g, 303, a, b); return A(id, q.x, { ...q, ...rumah, anim: q.anim === 'idle' && u > 12.6 ? ['laugh', 'laugh', 'cheer', 'laugh'][i] : q.anim }); }) }));
ad(320, (g, u) => { // di dalam studio: wajah mereka diterangi layar, lalu lampunya dipadamkan
  const n = atur.lagu ? 0 : 52; /* di game mereka dinaikkan supaya tidak tertutup kotak dialog */ isi('#4a2c50'); for (let i = 0; i < 5; i++) kotakIsi(0, 18 + i * 30, 320, 1, '#3a2240'); EMPAT.forEach(([id, x], i) => orang(g, id, x, { z: 1.08, y: VH - n, fit: 'casual', pose: ['idle', i === 1 ? 'cheer' : 'idle', E(u, 7, 8.4) * .7], expr: pilih(u + i * .4, 'happy', 4, 'surprised', 7.4, 'laugh'), dir: i > 1 ? -1 : 1, dy: 8 + (u > 7.4 ? girang(g + i * .3, 1, 2) : 0) }));
  if (n) kotakIsi(0, 126, 320, 54, '#35203c'); for (const [y, dx] of n ? [[158 - n, 0], [150, -36]] : [[158, 0]]) for (let i = 0; i < 6; i++) { const x = i * 72 + dx; bulat(x - 8, y, 64, 70, 9, INK); bulat(x - 7, y + 1, 62, 70, 8, '#7a2f3f'); kotakIsi(x, y + 5, 48, 2, '#944152'); }
  const t = detik(g), k = .5 + .3 * Math.sin(t * 2.2) + .2 * Math.sin(t * 5.1); warnai([`rgb(${Math.round(165 + 60 * k)},${Math.round(170 + 50 * k)},${Math.round(225 + 30 * k)})`, .8]); isi('#05060d', E(u, 11, 16));
});

// ========== SOLO: retak karena sepuluh ribu ==========
ad(336, (g, u) => { latar(g, 'yard', 420, 44, 'dusk'); orang(g, 'dalfres', 216, { z: 1.4, pose: ['idle', 'coin', lentur(u / 2, .8)], expr: 'tease', mulut: u > 2 ? bicara(g) : '', dir: -1 }); orang(g, 'relio', 98, { z: 1.4, pose: ['idle', 'tease', E(u, 4.5, 6.2)], expr: pilih(u, 'confused', 4.5, 'tease') }); warnai('dusk', .4); });
ad(344, (g, u) => { dunia(g, { bg: 'relio_night', z: 1.25, x: 152, y: 92, a: [A('relio', 90, { ...sofa, anim: pilih(u, 'sitphone', 6, 'sitsad'), emo: ['sweat', 350] }), A('dalfres', 134, { ...sofa, dir: -1, anim: u < 6 ? 'sitlaugh' : 'sitsad' })] }); hp(g, 190, mix(190, 12, keluar(u / 1.6)), 'yuli', 'Yuli', '19:05', [[345, 'out', T('Dalfres bilang kalau kamu suka sama dia', 'Dalfres says you like him')], [349, 'in', T('Lu suruh Dalfres dateng kehadapan gw', 'Tell Dalfres to come stand in front of me')], [352.4, 'out', T('Sorry, gw ditantang 10k', 'Sorry, I got dared 10k for this')]], { ketik: [[346.4, 349], [353.6, 360]] }); });
const ruangYuli = (W = 320) => { isi('#e8cfc4'); kotakIsi(0, 124, W, 60, '#d9b5a8'); kotakIsi(0, 123, W, 1, '#b98e82'); for (const [x, y, c] of [[20, 24, '#d63b45'], [52, 34, '#2a2430'], [W - 52, 26, '#2a2430'], [W - 24, 40, '#d63b45']]) { kotakIsi(x - 12, y - 8, 22, 28, INK); kotakIsi(x - 11, y - 7, 20, 26, '#faf6ee'); kotakIsi(x - 7, y, 12, 2, c); kotakIsi(x - 5, y + 5, 8, 8, c); } };
ad(356, (g, u) => { ruangYuli(); warnai('night', .7); orang(g, 'yuli', 160, { z: 1.5 + u * .012, fit: 'casual', expr: pilih(u, 'surprised', 1.2, 'angry', 4.6, 'sad') }); warnai('night', .35); });
ad(363, (g, u) => belah(() => { dunia(g, { w: 160, bg: 'relio_night', x: 120, y: 62, z: 1.5 }); orang(g, 'relio', 80 - u * 1.4, { z: 1.25, pose: ['goof', 'idle', E(u, 0, 2)], expr: pilih(u, 'confused', 3, 'sad') }); warnai('night', .4); }, () => { ruangYuli(160); warnai('night', .7); orang(g, 'yuli', 80 + masuk(u / 7) * 130, { z: 1.25, fit: 'casual', expr: 'sad' }); warnai('night', .35); }));
// Jalan pulang yang sama seperti dulu, tapi sekarang tidak ada yang bercanda dan jaraknya melebar.
ad(370, (g, u) => { const b = 20 + u * JALAN; dunia(g, { bg: 'street_dusk', tint: 'gray', z: 1.1, x: b + 130, y: 92, a: ['yuli', 'yuer', 'denio', 'relio'].map((id, i) => A(id, b + [212, 136, 108, 60][i], { anim: 'walk', ph: i * .8, emo: id === 'relio' ? ['...', 376] : null })) }); });
ad(384, (g, u) => belah(() => { lorong(g, 440, 'dusk'); orang(g, 'relio', 80, { z: 1.3, pose: ['idle', 'shy', E(u, .5, 2.5)], expr: pilih(u, 'force', 3, 'confused'), mulut: u > .8 && u < 3 ? bicara(g) : '' }); warnai('gray', .5); }, () => { lorong(g, 560, 'dusk'); orang(g, 'yuli', 80, { z: 1.3, expr: 'sad', dir: u < 4.4 ? -1 : 1, kedip: u > 3.9 && u < 4.5 }); warnai('gray', .5); }));
const BERDUA = q => ({ bg: 'corridor', tint: 'dusk', tanpaTiang: 1, ...q });
ad(392, (g, u) => dunia(g, BERDUA({ z: mix(1.3, 1.5, E(u, 0, 8)), x: 318, y: 96, a: [A('relio', 300, { anim: pilih(u, 'talk', 3, 'sad') }), A('yuli', 336, { ...kiri, anim: 'sad', emo: ['...', 395] })] })));
// ========== JEDA: Yuli pergi, dan Relio tidak mengejarnya ==========
ad(400, (g, u) => { const y = jalan(g, 401.2, 336, 470, { v: JALAN * .8 }); dunia(g, BERDUA({ z: mix(1.5, 1.1, E(u, .5, 8)), x: mix(318, 356, E(u, .5, 8)), y: 94, a: [A('relio', 300, { anim: 'sad' }), A('yuli', y.x, u < 1.2 ? { dir: u < .5 ? -1 : 1, anim: 'sad' } : y)] })); warnai('gray', .45 * E(u, 0, 6)); });
ad(408, (g, u) => { latar(g, 'corridor', 330, 66, 'dusk', 1.1, { tanpaTiang: 1, a: [A('yuli', 372 + u * (atur.lagu ? 7 : 15), { anim: 'walk' })] }); warnai('gray', .55); orang(g, 'relio', 124, { z: 1.5 + u * .012, expr: pilih(u, 'sad', 2, 'force', 4.8, 'cry'), kedip: u > 4.4 && u < 5, dy: u > 4.8 ? 2 + Math.sin(g * 4) * .6 : 0 }); if (atur.lagu) isi('#05060d', .7 * E(u, 6.6, 8)); });

// ========== VERSE 2: yang tinggal, yang baru datang, lalu satu bangku ==========
ad(416, (g, u) => dunia(g, { bg: 'relio_night', z: mix(1.45, 1.2, E(u, 0, 8)), x: mix(112, 138, E(u, 0, 8)), y: 92, a: [A('relio', 90, { ...sofa, anim: pilih(u, 'sitsad', 5.4, 'sitlaugh') }), A('yuer', 128, { ...sofa, dir: -1, anim: pilih(u, 'sit', 2, 'sitlaugh'), emo: ['note', 418.4] })] }));
ad(422, (g, u) => { latar(g, 'class9', 160, 62, '', 1.1); for (const [id, x, pose, t] of [['yuer', 66, 'laugh', 0], ['remyne', 166, 'book', .3], ['relio', 262, 'tease', 1.2]]) { if (u < t) continue; const n = t ? lentur((u - t) / 1.5, 1.2) : 1; orang(g, id, x, { z: 1.25, pose: ['idle', pose, E(u, t, t + 1.6)], expr: pilih(u, 'happy', 2.4, 'laugh'), dir: id === 'yuer' ? 1 : -1, dy: (1 - n) * 140 + (u > 3 ? girang(g + x / 50, 1, 2) : 0) }); } });
// Cerita Remyne: dulu Yuandee memilih orang lain, lalu di depan 9B ia datang mengulang dari awal.
ad(426, (g, u) => { const b = jalan(g, 425.4, 466, 424, { v: 14 }); dunia(g, { bg: 'corridor', tint: 'memory', tanpaTiang: 1, z: mix(1.35, 1.5, u / 6), x: 384, y: 96, a: [A('remyne', 346, { anim: pilih(u, 'talk', 1.8, 'idle', 3, 'sad'), emo: ['heart', 426.2] }), A('yuan', 390, { dir: u < 2 ? -1 : 1, anim: u > 3.2 ? 'laugh' : 'idle', emo: ['note', 429.4] }), A('giboron', b.x, b)] }); });
ad(432, (g, u) => belah(() => { lorong(g, 440); orang(g, 'remyne', 80, { z: 1.3, pose: ['idle', 'shy', E(u, 2.4, 4)], expr: pilih(u, 'surprised', 2.8, 'shy', 4.2, 'happy') }); }, () => { lorong(g, 355); orang(g, 'yuan', 80, { z: 1.3, pose: ['idle', 'hands', E(u, .2, 1.6)], expr: pilih(u, 'shy', 3.6, 'surprised', 4.4, 'laugh'), mulut: u > .4 && u < 2.4 ? bicara(g) : '', dir: -1, dy: u > 4.4 ? girang(g, 1, 2) : 0 }); }));
const bus = g => ({ bg: 'bus', gulir: (g - 416) * 26 });
ad(438, (g, u) => { const l = jalan(g, 436, 330, 214, { v: 21 }); dunia(g, { ...bus(g), z: 1.15, x: mix(244, 186, E(u, 0, 5)), y: 94, fit: 'casual', a: [A('yuer', 154, { ...bangku, y: 134, emo: ['!', 441.4] }), A('n6', 94, { ...bangku, y: 134 }), A('n2', 34, { ...bangku, y: 134 }), A('michyia', 334, { ...bangku, y: 134 }), A('loren', l.x, l.anim === 'idle' ? { ...bangku, y: 134 } : l)] }); });
const jendela = g => dunia(g, { ...bus(g), x: 196, y: 52, z: 1.5 });
ad(444, (g, v) => { const u = v * 1.4; jendela(g); const t = Math.sin(g * 2.4) * .6; orang(g, 'yuer', 98, { z: 1.35, fit: 'casual', pose: ['idle', 'laugh', E(u, 9, 11)], expr: pilih(u, 'think', 3, 'neutral', 6, 'happy', 9.4, 'laugh'), mulut: u > 3 && u < 6 ? bicara(g) : '', dy: t }); orang(g, 'loren', 222, { z: 1.35, fit: 'casual', pose: ['idle', 'hands', E(u, 2, 4)], expr: pilih(u, 'think', 4, 'shy', 6.5, 'happy', 10, 'laugh'), mulut: u > 6.5 && u < 9.4 ? bicara(g + 3) : '', dir: -1, dy: -t }); });
ad(453, (g, u) => dunia(g, { bg: 'park', fx: 'petals', z: 1.05, y: 91, x: mix(250, 300, E(u, 0, 8)), a: [A('yuer', 200 + u * JALAN, { ...rumah, anim: 'walk' }), A('relio', 228 + u * JALAN, { ...rumah, anim: 'walk', ph: .7, emo: ['note', 453.6] }), A('remyne', 256 + u * JALAN, { ...rumah, anim: 'walk', ph: 1.5 }), A('n5', 420, { ...rumah, ...kiri, anim: 'laugh', y: 142 })] }));
ad(457, (g, u) => dunia(g, { bg: 'park', fx: 'petals', z: 1.3, y: 94, x: mix(856, 900, E(u, 0, 5)), a: [A('loren', 900, rumah)] }));
ad(460, (g, u) => { latar(g, 'park', 420, 60, '', 1, { fx: 'petals' }); orang(g, 'yuer', 96, { z: 1.4, fit: 'casual', expr: pilih(u, 'think', 2.6, 'surprised', 4, 'shy') }); orang(g, 'relio', 214, { z: 1.4, fit: 'casual', pose: ['idle', 'point', lentur((u - .6) / 1.8, 1)], expr: 'tease', mulut: u > 1 && u < 3 ? bicara(g) : '' }); });
ad(466, (g, u) => { const y = jalan(g, 465, 800, 868, { v: 9, lalu: 'talk' }); dunia(g, { bg: 'park', fx: 'petals', fit: 'casual', z: 1.2, y: 94, x: mix(850, 880, E(u, 0, 8)), tint: 'gray', tintA: E(u, 4, 10), a: [A('yuer', y.x, y), A('loren', 900, { dir: u > 4.4 ? -1 : 1, anim: u > 8 ? 'laugh' : 'idle', emo: ['!', 470.4] })] }); });
ad(476, (g, u) => { latar(g, 'park', 1000, 56, 'gray', 1, { fx: 'rain' }); orang(g, 'yuer', 98, { z: 1.4, fit: 'casual', pose: ['idle', 'wave', E(u, .6, 2)], expr: pilih(u, 'surprised', 2, 'laugh') }); orang(g, 'loren', 222, { z: 1.4, fit: 'casual', pose: ['idle', 'shock', E(u, 0, 1.4)], expr: pilih(u, 'surprised', 1.8, 'laugh'), dir: -1 }); });

// ========== BRIDGE 2: lari di bawah gerimis ==========
ad(480, (g, u) => { const L = 1740 - u * LARI; dunia(g, { bg: 'park', fx: 'rain', tint: 'gray', fit: 'casual', z: mix(1, 1.25, E(u, 6, 16)), y: 93, x: L + 8, a: [A('loren', L - 8, { ...kiri, anim: 'run' }), A('yuer', L + 32 - 8 * Math.sin(u * .22), { ...kiri, anim: 'run', ph: 1.5 })] }); });
ad(496, (g, u) => { dunia(g, { bg: 'park', fx: 'rain', tint: 'gray', x: 1500 - u * LARI * 1.6, y: 58 }); const b = k => 3 - Math.abs(Math.sin((g + k) / 1.5 * Math.PI)) * 5, l = Math.sin(g / 1.5 * Math.PI); if (u < 6) orang(g, 'loren', 160 + Math.sin(u * .6) * 5, { z: 1.45, fit: 'casual', pose: ['idle', 'cheer', .55 + .2 * l], expr: 'laugh', dir: -1, dy: b(0), lean: 1 }); else orang(g, 'yuer', 160 - Math.sin(u * .6) * 5, { z: 1.45, fit: 'casual', pose: ['pocket', 'shock', .5 + .2 * l], expr: u < 8.4 ? 'surprised' : 'laugh', dir: -1, dy: b(.5), lean: 1 }); });
ad(508, (g, u) => { const l = jalan(g, 511, 366, 560); dunia(g, { bg: 'park', fx: 'petals', tint: 'dusk', fit: 'casual', z: 1.15, x: mix(350, 384, E(u, 2, 9)), y: 94, a: [A('yuer', 330, { anim: 'wave' }), u < 3 ? A('loren', 366, { ...kiri, anim: 'wave' }) : A('loren', l.x, l)] }); });
ad(516, (g, u) => { latar(g, 'class9', 260, 62, 'warm', 1.1); orang(g, 'michyia', 218, { z: 1.4, pose: 'whisper', expr: pilih(u, 'tease', 3, 'laugh'), mulut: u < 3 ? bicara(g) : '', dir: -1 }); orang(g, 'yuer', 98, { z: 1.4, pose: ['idle', 'shock', E(u, 2.6, 3.8) * .5], expr: pilih(u, 'neutral', 2.6, 'surprised', 4.6, 'shy') }); });
ad(522, (g, u) => { const l = jalan(g, 520, 590, 630, { v: 10, lalu: 'give' }); dunia(g, { bg: 'corridor', tint: 'warm', fx: 'dust', z: mix(1.2, 1.45, E(u, 0, 6)), y: 97, x: 648, tanpaTiang: 1, a: [A('loren', l.x, l), A('yuer', 668, { ...kiri, emo: ['!', 524.5] })] }); });
ad(528, (g, u) => belah(() => { lorong(g, 560); orang(g, 'loren', 80, { z: 1.35, pose: ['idle', 'sweet', E(u, -.5, 1.4)], expr: pilih(u, 'shy', 4, 'happy') }); }, () => { lorong(g, 690); orang(g, 'yuer', 80, { z: 1.35, pose: ['idle', 'sweet', E(u, 3, 4.6)], expr: pilih(u, 'surprised', 2.2, 'shy', 5, 'happy'), dir: -1 }); }));
// Pesan terakhir, tepat di bagian lagu yang mengecil
ad(536, (g, u) => { dunia(g, { bg: 'room_day', tint: 'morning', z: 1.25 + u * .006, x: 152, y: 88, a: [A('yuer', 112, { anim: 'phone' })] }); hp(g, 184, 12, 'loren', 'Loren', '05:52', [[500, 'in', T('Besok ujian yaa. Semangat belajarnya sayang', 'Exam tomorrow. Study hard babe')], [501, 'in', T('Udah yaa, selamat malam', 'Okayy, good night')], [540, 'out', T('Yang semangat ya manis...', 'Good luck today, sweetie...')]], { status: T('terakhir dilihat 23.47', 'last seen 23:47'), tulis: [535.6, 540, T('Yang semangat ya manis...', 'Good luck today, sweetie...')] }); });

// ========== REFF 2: ceria yang ironis ==========
ad(544, (g, u) => { const y = jalan(g, 543, 440, 372); dunia(g, { bg: 'class9', z: 1.15, x: mix(370, 296, E(u, 1, 7)), y: 95, a: [A('noris', 70, bangku), A('n3', 132, { ...bangku, anim: 'work' }), A('loren', 256, { ...bangku, anim: 'sitphone', emo: ['heart', 547] }), A('yuer', y.x, y)] }); });
ad(552, (g, u) => { const l = jalan(g, 551, 240, 112, { v: 18, lalu: 'give' }); dunia(g, { bg: 'class9', z: 1.15, x: mix(250, 140, E(u, 0, 7)), y: 95, a: [A('noris', 70, { ...bangku, anim: u > 8 ? 'sitlaugh' : 'sit', emo: ['heart', 559.4] }), A('n3', 132, bangku), A('loren', l.x, l), A('yuer', 256, { ...kiri })] }); });
ad(562, (g, u) => { const p = mix(160, 124, E(u, 4, 9)); belah(() => { dunia(g, { w: 160, bg: 'class9', x: 100, y: 62, z: 1.5, tint: 'warm' }); orang(g, 'noris', 112, { z: 1.1, pose: 'gang', mulut: u > 2 ? 'smirk' : '', dir: -1 }); orang(g, 'loren', 46, { z: 1.1, pose: 'hands', expr: pilih(u, 'happy', 3, 'laugh') }); }, W => { dunia(g, { w: W, bg: 'class9', x: 300, y: 62, z: 1.5, tint: 'sad' }); orang(g, 'yuer', (320 - p) / 2, { z: 1.35, expr: pilih(u, 'surprised', 2.6, 'neutral', 5.6, 'sad'), dir: -1, kedip: u > 2.2 && u < 2.9 }); }, p, .8); });
ad(572, (g, u) => dunia(g, { bg: 'corridor', tint: 'sad', z: mix(1.15, 1.5, E(u, 0, 8)), x: 460, y: 96, tanpaTiang: 1, a: [A('yuer', 460, { anim: 'sad' }), A('n1', 390 + u * JALAN, { anim: 'walk', y: 151 }), A('n6', 540 - u * JALAN, { ...kiri, anim: 'walk', y: 142, ph: 1 }), A('n7', 566 - u * JALAN, { ...kiri, anim: 'walk', y: 142 }), A('n2', 350 + u * JALAN, { anim: 'walk', y: 151, ph: 2 })] }));
ad(580, (g, u) => { const b = 190 + u * JALAN; dunia(g, { bg: 'street_dusk', tint: 'gray', z: 1.2, x: b + 24, y: 94, a: [A('yuer', b, { anim: 'walk' })] }); });
ad(588, (g, u) => { const y = jalan(g, 583, 40, 124, { v: 13 }); dunia(g, { bg: 'relio_dusk', tint: 'gray', z: 1.25, x: 130, y: 92, a: [A('relio', 90, { ...sofa, anim: 'sit', emo: ['...', 589] }), y.anim === 'idle' ? A('yuer', 128, { ...sofa, dir: -1, anim: 'sitsad' }) : A('yuer', y.x, y)] }); });
ad(596, (g, u) => { latar(g, 'relio_dusk', 200, 60, 'gray', 1.1); orang(g, 'relio', 222, { z: 1.35, expr: pilih(u, 'neutral', 4, 'sad'), dir: -1 }); orang(g, 'yuer', 104, { z: 1.4, pose: ['idle', 'shy', E(u, 1, 3)], expr: pilih(u, 'force', 2, 'nangis1', 4.4, 'nangis2'), dy: u > 2 ? Math.sin(g * 4) * .7 + 2 : 0 }); });
ad(604, (g, u) => { latar(g, 'relio_dusk', 200, 60, '', 1.1); warnai('gray', 1 - E(u, 0, 3)); orang(g, 'relio', 222, { z: 1.35, pose: ['idle', 'tease', E(u, 0, 1.6)], expr: pilih(u, 'tease', 3.6, 'laugh'), mulut: u < 2.6 ? bicara(g) : '', dir: -1, dy: u > 3.6 ? girang(g, 1, 2) : 0 }); orang(g, 'yuer', 104, { z: 1.4, pose: ['shy', 'laugh', E(u, 2.4, 3.8)], expr: pilih(u, 'ingus_sedih', 1.6, 'ingus_kaget', 2.8, 'ingus_tawa'), dy: u > 3 ? girang(g + .4, 1, 2.5) : 0 }); });
// --- perpisahan
ad(612, (g, u) => dunia(g, { bg: 'farewell', fx: 'confetti', fit: 'formal', z: 1.08, y: 92, x: mix(230, 530, E(u, 0, 10)), a: [A('colant', 158), A('budstopan', 184, kiri), A('yuer', 250), A('denio', 300, { anim: 'laugh' }), A('thioson', 326, { ...kiri, anim: 'talk' }), A('relio', 380, kiri), A('remyne', 406, kiri), A('jozia', 478, { anim: 'cheer' }), A('divayne', 504, { anim: 'laugh' }), A('loren', 530, { anim: 'cheer' }), A('michyia', 556, { ...kiri, anim: 'wave' }), A('varelia', 582, { ...kiri, anim: 'laugh' }), A('olivica', 654), A('yuli', 680, kiri), A('gracyna', 706, kiri)] }));
ad(622, (g, u) => belah(() => { dunia(g, { w: 160, bg: 'farewell', x: 500, y: 60, z: 1.5, fx: 'confetti' }); orang(g, 'divayne', 80, { z: 1.3, fit: 'formal', pose: u > .8 ? 'cross' : 'idle', expr: pilih(u, 'happy', .8, 'sarcasm'), dir: -1 }); }, () => { dunia(g, { w: 160, bg: 'farewell', x: 250, y: 50, z: 1.5, fx: 'confetti' }); orang(g, 'yuer', 80, { z: 1.3, fit: 'formal', expr: pilih(u, 'think', 2.4, 'pout') }); }));
const GAYA = [['cheer', 'laugh', 'wave'], ['wave', 'cheer', 'cross'], ['laugh', 'cheer', 'cheer']], TIGA = i => TRIO().map((a, j) => ({ ...a, anim: GAYA[i][j] }));
ad(628, (g, u) => {
  dunia(g, { bg: 'farewell', fx: 'confetti', fit: 'formal', z: 1.5, y: 92, x: 530, a: TIGA(Math.min(2, Math.floor(u / 4))) });
  for (let i = 0; i < 3; i++) { const t = i * 4 + .6; if (u >= t) taruh(simpan('tiga' + i, () => foto(() => dunia(628 + t, { w: 84, h: 54, bg: 'farewell', fit: 'formal', x: 530, y: 106, a: TIGA(i) }), 84, 54)), 58 + i * 102, [140, 142, 139][i], (u - t) / 1.5, [-.07, .03, .06][i], 84, 54); }
});
// --- dua sisi
ad(640, (g, u) => dunia(g, { bg: 'farewell', fx: 'confetti', fit: 'formal', z: 1.15, y: 94, x: mix(430, 520, E(u, 1, 8)), a: [A('remyne', 366, { anim: 'laugh' }), A('relio', 392), A('yuer', 420, { dir: u > .6 ? 1 : -1, emo: ['...', 642] }), A('loren', 520, { anim: 'cheer' }), A('noris', 546, kiri), A('divayne', 620, { ...kiri, anim: 'laugh' }), A('michyia', 646, kiri)] }));
ad(649, (g, u) => { const p = mix(160, 116, E(u, 5, 11)); belah(() => { dunia(g, { w: 160, bg: 'booth', x: 80, y: 52, z: 1.75 }); orang(g, 'noris', 112, { z: 1.1, fit: 'formal', pose: 'gang', mulut: 'smirk', dir: -1 }); orang(g, 'loren', 46, { z: 1.1, fit: 'formal', pose: ['idle', 'peace', E(u, 0, 1.6)], expr: pilih(u, 'happy', 3, 'laugh'), dy: girang(g, 2, 2) }); }, W => { dunia(g, { w: W, bg: 'farewell', x: 330, y: 50, z: 1.5, fx: 'confetti' }); orang(g, 'yuer', (320 - p) / 2, { z: 1.35, fit: 'formal', expr: pilih(u, 'neutral', 2.6, 'sad', 6.6, 'force'), dir: -1 }); }, p, .8); });
ad(662, (g, u) => { latar(g, 'farewell', 340, 48, '', 1.1, { fx: 'confetti' }); const m = lentur((u - 2.6) / 1.6, 1.1); if (u > 2.6) orang(g, 'remyne', 60, { z: 1.2, fit: 'formal', expr: 'laugh', pose: ['idle', 'wave', E(u, 3.2, 4.6)], dy: (1 - m) * 150 }); orang(g, 'relio', 250, { z: 1.25, fit: 'formal', pose: ['idle', 'tease', E(u, .6, 2)], expr: pilih(u, 'tease', 5, 'laugh'), mulut: u > 1 && u < 4.4 ? bicara(g) : '', dir: -1, dy: u > 5 ? girang(g, 1, 2) : 0 }); orang(g, 'yuer', 155, { z: 1.3, fit: 'formal', pose: ['idle', 'laugh', E(u, 5, 6.6)], expr: pilih(u, 'force', 1.6, 'surprised', 5, 'laugh'), dy: u > 5 ? girang(g + .5, 1, 2.5) : 0 }); });

// ========== PENUTUP: bertiga keluar gerbang, langitnya membuka ==========
function gerbang(g) {
  const u = g - 672, k = E(u, 8, 25), G0 = atur.gerbang, b = G0 ? G0.x + (Math.min(g, 746) - G0.g) * 6.2 : 300 + u * 6.2; dunia(g, { bg: 'gate', tint: 'warm', fx: 'petals', z: mix(1.3, .668, k), x: mix(290 + u * 6.2, 500, k) + Math.max(0, u - 25) * 1.6 * k, y: mix(102, 45.2, k), a: [A('yuer', b, { emo: ['note', 686] }), A('relio', b - 28, { ph: .6, emo: ['laugh', 679] }), A('remyne', b - 56, { ph: 1.3 })].map(a => ({ ...a, ...pesta, anim: 'walk' })) });
  warnai('dusk', .55 * E(g, 684, 704)); if (atur.lagu && g > 696) judul(g, 696, '#2a2148', 7);
}
// Foto-foto terakhir: semua orang yang pernah ada di cerita ini.
const SISA = [
  [0, 46, 34, -.08, g => mini(g, { bg: 'sdyard', x: 260, y: 100, tint: 'memory', a: [A('yuer', 204, { ...sd, anim: 'laugh' }), A('laboret', 232, { ...sd, anim: 'cheer' }), A('rodash', 260, { ...sd, anim: 'cheer' }), A('davain', 288, { ...sd, ...kiri, anim: 'wave' }), A('angleyn', 316, { ...sd, ...kiri, anim: 'cross' })] })],
  [0, 272, 148, -.06, g => mini(g, { bg: 'corridor', tanpaTiang: 1, x: 320, y: 100, tint: 'morning', a: [A('denio', 264, { anim: 'laugh' }), A('thioson', 292, { ...kiri, anim: 'cheer' }), A('yuli', 320, { anim: 'laugh' }), A('gracyna', 348, { ...kiri }), A('olivica', 376, { ...kiri, anim: 'wave' })] })],
  [0, 160, 10, .03, g => mini(g, { bg: 'park', x: 700, y: 100, tint: 'gray', fx: 'rain', a: [A('yuer', 684, { ...rumah, anim: 'run', ph: 1 }), A('loren', 722, { ...rumah, anim: 'run' })] })],
  [720, 276, 36, .09, g => mini(g, { bg: 'farewell', x: 530, y: 96, fx: 'confetti', a: ['jozia', 'divayne', 'loren', 'michyia', 'varelia', 'walley'].map((id, i) => A(id, 460 + i * 27, { ...pesta, dir: i > 2 ? -1 : 1, anim: ['cheer', 'laugh', 'cheer', 'wave', 'laugh', 'cheer'][i] })) })],
  [724, 44, 146, .07, g => mini(g, { bg: 'yard', x: 560, y: 100, tint: 'warm', a: [A('dalfres', 488), A('colant', 512, { anim: 'laugh' }), A('yuan', 536, { anim: 'laugh' }), A('giboron', 560), A('angel', 584, { ...kiri, anim: 'wave' }), A('budstopan', 608, kiri), A('noris', 632, kiri)] })],
  [728, 30, 88, -.05, g => mini(g, { bg: 'relio_dusk', x: 124, y: 92, a: [A('relio', 90, { ...sofa, anim: 'sitlaugh' }), A('yuer', 122, { ...sofa, anim: 'sitlaugh' }), A('remyne', 154, { ...sofa, dir: -1, anim: 'sitlaugh' })] })],
  [732, 294, 92, -.05, g => mini(g, { bg: 'cinema', x: 186, y: 100, a: [A('denio', 144, { ...rumah, anim: 'laugh' }), A('yuli', 172, { ...rumah, anim: 'laugh' }), A('relio', 200, { ...rumah, anim: 'cheer' }), A('yuer', 228, { ...rumah, ...kiri, anim: 'laugh' })] })],
];
ad(672, g => {
  const q = ease(lin(g, 711, 722)); if (q <= 0) { gerbang(g); return; }
  // Kebalikan dari pembuka: adegan terakhir menjauh sampai ternyata ia juga selembar foto di atas meja.
  const W = 176, H = 99, s = mix(320 / W, 1, q), cy = mix(90, 92, q);
  o.save(); const c = ke(VW, VH, () => { meja(); for (const [t, x, y, r, fn] of SISA) if (!t && q > .05) taruh(simpan('sisa' + x, () => foto(() => fn(t + 3))), x, y, 1, r, 84, 57); }); o.restore();
  const skl = mix(1.5, 1, q); o.save(); o.setTransform(K * skl, 0, 0, K * skl, 160 * (1 - skl) * K, 90 * (1 - skl) * K); o.imageSmoothingQuality = atur.mutu; o.drawImage(c, 0, 0, VW, VH); o.restore();
  const f = ke(336, 212, () => { isi(PAPER); const d = ke(320, 180, () => gerbang(atur.lagu ? g : Math.min(g, 728))); o.setTransform(K, 0, 0, K, 0, 0); o.drawImage(d, 8, 8, 320, 180); if (atur.lagu) teks('The Song of Feelings to Requiem', 168, 204, 11.5, '#2a2438', { rata: 'center', tebal: 700 }); }), z = W * s / 320;
  o.save(); o.setTransform(K, 0, 0, K, 0, 0); o.globalAlpha = .38; o.fillStyle = INK; o.translate(162, cy + 11 * z + 3); o.rotate(.012 * q); o.fillRect(-168 * z, -106 * z, 336 * z, 212 * z); o.restore(); tempel(f, 160, cy + 8 * z, 336 * z, 212 * z, { putar: .012 * q });
  for (const [t, x, y, r, fn] of SISA) if (t && g >= t) taruh(simpan('sisa' + x, () => foto(() => fn(t + 3))), x, y, (g - t) / 1.7, r, 84, 57);
  if (atur.lagu) isi('#05060d', E(g, 744, 762));
});

export const ADEGAN = S.map(a => a[0]);
/** Kotak-kotak yang perlu digambar sekali sebelum tayang, supaya gambar pertamanya tidak tersendat. */
export const pemanasan = (a, b) => { const L = new Set([a, b - .01]); for (let i = 0; i < S.length; i++) { const p = S[i][0], q = S[i + 1]?.[0] ?? 772; for (let k = 0; k < 4; k++) { const t = p + (q - p) * (k + .5) / 4; if (t > a && t < b) L.add(t); } } return [...L].sort((x, y) => x - y); };
const nomor = g => { let i = 0; while (i < S.length - 1 && g >= S[i + 1][0]) i++; return i; };
export function gambar(g) { const i = nomor(g); S[i][1](g, g - S[i][0]); }
/** Adegan yang berakhir di kotak `akhir` ditahan: orangnya tetap hidup, tapi ceritanya tidak maju. */
export function tahan(g, akhir) { const i = nomor(akhir - .01); S[i][1](g, akhir - S[i][0]); }

// Gambar sampul YouTube: dua sisi, judulnya di tengah atas.
export function sampul() {
  belah(() => { dunia(500, { w: 160, bg: 'park', x: 760, y: 70, z: 1.5 }); orang(500, 'loren', 74, { z: 1.36, pose: 'sweet', expr: 'happy', kedip: 0, diam: 1 }); }, () => { dunia(500, { w: 160, bg: 'park', x: 1010, y: 70, z: 1.5, fx: 'rain', tint: 'sad' }); orang(500, 'yuer', 88, { z: 1.36, pose: 'idle', expr: 'force', dir: -1, kedip: 0, diam: 1 }); });
  judul(1e6, 0, '#2a2148', 4);
}
