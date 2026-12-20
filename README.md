# The Double-Edged Feelings (TDEF)

Game eksplorasi naratif 2D berbasis web. Bahasa Indonesia (bawaan) dan English. Desktop, tablet, dan HP (lanskap).

## Menjalankan

Cara termudah di Windows: klik dua kali `MAIN-GAME.bat`. Jendela hitamnya jangan ditutup selama bermain.

Butuh Node.js 23.6 atau lebih baru.

```
npm install
npm run dev        # buka http://localhost:5173
npm run build      # hasil siap pasang di folder dist/
npm run preview    # mencoba hasil build
```

`package.json` memakai Rollup dan esbuild versi WebAssembly (bagian `overrides`). Ini disengaja: Windows dengan Application Control memblokir versi native-nya.

## Memasang di Vercel

1. Simpan folder ini sebagai repositori Git, lalu impor di vercel.com (New Project).
2. Vercel membaca `vercel.json`: perintah build `npm run build`, folder hasil `dist`. Pilih Node.js 24.x di Project Settings bila belum.
3. Tekan Deploy. Tidak ada variabel rahasia atau server.

Alternatif tanpa Git: `npx vercel`, atau unggah isi `dist/` ke hosting statis mana pun.

## Kontrol

| Tombol | Fungsi |
|---|---|
| A D atau panah | Jalan, Shift untuk lari |
| E, Spasi, Enter, klik | Interaksi dan lanjut dialog |
| Ctrl (tahan) | Percepat dialog |
| Esc | Jeda |
| Layar sentuh | Joystick kiri, tombol Aksi kanan, atau ketuk tempat tujuan |

## Isi proyek

| Letak | Isi |
|---|---|
| `src/story/naskah/*.tdef` | Seluruh cerita dua bahasa |
| `src/story/TENTANG.txt`, `src/story/TEKS-PENUTUP.txt` | Isi menu Tentang dan teks filosofi penutup |
| `src/data/`, `src/locales/` | Data karakter, musik, dan teks antarmuka |
| `src/game/`, `src/core/`, `src/ui/` | Mesin game, suara, simpanan, antarmuka, dan kredit |
| `public/assets/` | Gambar dan suara |

Lagu kredit: **The Song of Feelings to Requiem**.
