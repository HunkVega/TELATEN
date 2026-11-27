# ASSETS — GEDOGAN: THE ART OF WEAVING

Status: **LIVING_NUSANTARA_WITH_PROGRESSIVE_TEXTILE — inventaris aset mengikuti berkas yang benar-benar dipakai prototipe ini**.

## 1. Prinsip inventaris

Folder `GEDOGAN/` memuat aset SVG, WebP, dan satu set berkas aplikasi. Tidak ada font eksternal, file audio, atau video. Visual dibuat dengan Canvas 2D/CSS/SVG; suara disintesis dengan WebAudio. File original pengguna di `../Assets/` tidak diubah dan tidak disalin utuh ke repo; hanya turunan WebP berukuran terkontrol yang dipakai.

Rincian provenance tekstil ada di `./TEXTILE_SOURCES.json`, status hak live ada di `./ASSET_LICENSES.json`, dan kredit terbaca ada di `./ASSET_CREDITS.md`. Tujuh PNG sumber berstatus **UNKNOWN** karena pencipta, URL, dan lisensi tidak ditemukan.

## 2. Aset visual

Tabel 1. Elemen visual yang digambar saat runtime.

| Elemen | Sumber | Keterangan |
| --- | --- | --- |
| Latar dan rangka alat tenun | `../src/render/canvasRenderer.js` → `drawBackground()`, `drawFrame()`, `drawWood()` | Canvas 2D; tidak ada gambar latar CSS |
| 24 benang lurus | `drawWarp()` | Konstanta `WARP_COUNT` di `../src/config.js` |
| Celah benang | `drawWarp()` | Pemisahan vertikal mengikuti `animation.shed` |
| Kayu pembuka, pembawa benang, papan pemadat | `drawOpener()`, `drawShuttle()`, `drawPusher()` | Mengikuti progress alat aktif |
| Garis/lingkaran target | `drawGuide()` | Berdasarkan `TOOL_ZONES`; halus saat petunjuk mati, kuat saat hidup |
| Area dan baris kain | `../src/render/fabricRenderer.js` → `fabricLayout()`, `drawWovenCloth()`, `drawFabric()` | Komposit baris di-cache; motif WebP dipotong per baris dan per `shuttleProgress` |
| Tekstur motif | `../src/render/fabricTexture.js`, `../assets/textiles/*.webp` | Decode sekali; warna latar dominan dibuat transparan; motif tetap memakai warna gambar rujukan |
| Siluet pulau dan latar peta | `../assets/islands/*/silhouette.svg`, `../assets/islands/indonesia.svg` | Turunan Natural Earth public-domain |
| Ornamen pulau | `../assets/islands/*/ornament.svg` | SVG original proyek; bukan artefak historis |
| Cultural image | `../assets/cultural/*.svg` | Wayang, Rumah Gadang, batik Melayu Malaysia; kredit di `ASSET_CREDITS.md` |
| Panel, tombol, kartu, overlay | `../styles.css` | CSS murni tanpa gambar latar dekoratif |

Self-explanatory overlay permanen dihapus. Informasi alat ada di header, layar **Cara Bermain**, layar **Nama Alat**, dan mode petunjuk opsional.

Area kain memakai konstanta `FABRIC` di `../src/config.js`: `x = 260`, `top = 336`, `bottom = 560`; `width` dibaca langsung dari konstanta tersebut. `fabricLayout(state)` memakai `rowHeight = (FABRIC.bottom - FABRIC.top) / max(6, targetRows)` sehingga seluruh target baris mengisi area yang sama. Modul ini mengekspor `FABRIC_BOUNDS`.

## 3. Motif tekstil live

Tabel 2. Turunan WebP yang dipakai saat bermain.

| Pulau | Aset runtime | Sumber lokal | Hak |
| --- | --- | --- | --- |
| Sumatera | `../assets/textiles/sumatera.webp` | Songket Palembang | UNKNOWN |
| Jawa | `../assets/textiles/jawa.webp` | Lurik | UNKNOWN |
| Bali | `../assets/textiles/bali.webp` | Endek | UNKNOWN |
| Nusa Tenggara | `../assets/textiles/nusa-tenggara.webp` | Sasak Lombok | UNKNOWN |
| Kalimantan | `../assets/textiles/kalimantan.webp` | Kain Doyo | UNKNOWN |
| Sulawesi | `../assets/textiles/sulawesi.webp` | Lipa Sabbe | UNKNOWN |
| Maluku | `../assets/textiles/maluku.webp` | Tanimbar | UNKNOWN |
| Papua | `../assets/islands/papua/fabric.svg` | Pola latihan proyek | project-generated original |

PNG sumber adalah raster RGB opak, bukan vektor, meski namanya mengandung `vector`. Total sumber 12.716.044 bytes direduksi menjadi 762.940 bytes WebP. `sourceBaseRgb` dan `runtimeBaseRgb` dicatat terpisah dalam `TEXTILE_SOURCES.json` karena transformasi resize/encode mengubah warna dominan pada dua aset.

## 4. Palet warna

Tabel 3. Palet benang dari `PALETTE` (`../src/config.js`).

| Indeks | Label | Hex | Dipakai sebagai |
| ---: | --- | --- | --- |
| 0 | Merah | `#b23a2b` | Benang, swatch, aksen UI, garis tekan kain |
| 1 | Kuning | `#d99b28` | Benang, swatch, fokus/progress |
| 2 | Hijau | `#2e6f5e` | Benang, swatch, zona target, guide |
| 3 | Biru | `#3d5a80` | Benang, swatch |
| 4 | Ungu | `#8c4a8c` | Benang, swatch |
| 5 | Putih | `#e6dfd1` | Benang, swatch, garis luar kain saat ditekan |

Selain itu, tiap pulau memakai enam warna turunan dari aset kain yang menjadi palet kuis/thread-match. Warna benang yang dipilih pemain tetap menjadi warna dasar baris kain. Variabel CSS tambahan ada di `../styles.css`.

## 5. Audio sintetis

Tabel 4. Pola suara di `../src/systems/audioManager.js`.

| Nama | Pemicu contoh | Frekuensi/bentuk |
| --- | --- | --- |
| `click` | Pilih warna, mulai, menu, tombol `?` | 420 Hz `triangle`, 0,06 s |
| `shed` | Membuka celah benang | 260 Hz + 320 Hz `sine` |
| `weft` | Memasukkan benang warna | 520 Hz `triangle`, 0,10 s |
| `beat` | Merapatkan benang | 150 Hz `square` + 110 Hz `sine` |
| `success` | Selesai/minigame sukses | 520 Hz + 660 Hz `sine` dengan jeda |
| `error` | Drag gagal/minigame gagal | 180 Hz `sawtooth`, 0,18 s |

`AudioContext` dibuat hanya jika tidak `muted`; gain mengikuti `settings.volume × gain`. Tidak ada berkas `.wav`/`.mp3`. Audio belum diuji secara auditori.

## 6. Teks sebagai konten

Teks edukatif berada di `../index.html` dan modul pulau: intro, daftar alat, empat langkah bantuan, ensiklopedia, label motif, dan kuis singkat. Teks kuis hanya merujuk pada nama/label aset proyek dan sumber siluet, bukan hasil riset lapangan atau validasi komunitas. Lihat `./RESEARCH_GEDOGAN.md`.

## 7. Hak dan kehati-hatian budaya

- Tujuh motif runtime adalah turunan WebP dari PNG lokal dengan hak **UNKNOWN**; tidak ada file lisensi, pencipta, atau URL sumber yang terverifikasi.
- Tidak ada sign-off komunitas, pemeriksaan hak, atau validasi keaslian budaya atas motif daerah.
- Papua memakai pola latihan proyek dan tidak mengambil motif wilayah lain.
- Kasus motif/HKI di `../../SIAP-NDAN/.siap-ndan/research/TENUN_CASE_LOG.md` menjadi alasan untuk tidak mengklaim representasi budaya final.
- `SOURCE_LOG.md` proyek induk masih kosong (`../../SIAP-NDAN/.siap-ndan/research/SOURCE_LOG.md`).

## 8. Aset yang belum ada

- Ilustrasi penenun dan foto lapangan yang haknya terverifikasi.
- Musik latar atau suara ambien berbasis berkas dengan lisensi jelas.
- Font kustom dan sistem locale/terjemahan.
- Video panduan dan sistem konten daerah tambahan.
- Metadata hak/atribusi terverifikasi untuk tujuh PNG tekstil.
- Uji visual/audio manual pada perangkat nyata.
