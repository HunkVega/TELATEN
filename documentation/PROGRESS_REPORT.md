# PROGRESS REPORT — GEDOGAN: THE ART OF WEAVING

Status: **MOTIF_REVISION_IMPLEMENTED_WITH_LIMITATIONS — bukan laporan proyek final**.

- Task ID: `GEDOGAN-MOTIF-20261127`
- Tanggal: 2026-11-27
- Agen: `siap-ndan`
- Ruang lingkup: kain bermotif progresif, perbaikan rAF/render, dokumentasi, dan penyiapan repo GitHub.

## 1. Ringkasan

Kain GEDOGAN kini memakai tujuh turunan WebP dari PNG lokal yang diminta pengguna. Warna dasar kain tetap berasal dari swatch yang dipilih pemain; motif ditampilkan di atas warna tersebut. Motif tumbuh mengikuti `shuttleProgress`, terlihat pada baris matang, ikut mundur saat rewind, dibatalkan saat drag gagal, dan dipakai ulang di layar hasil dengan state baris yang sama. Papua tidak memakai motif daerah lain.

Render diubah dari loop `requestAnimationFrame` terus-menerus menjadi event-driven. Peta idle, game idle, hasil setelah reveal, dan tab tersembunyi tidak lagi menjadwalkan frame kosong. Komposit kain dan decode tekstil dilakukan sekali lalu di-cache.

## 2. Implementasi yang tercatat

Tabel 1. Komponen yang dibuktikan oleh berkas.

| Komponen | Bukti | Status |
| --- | --- | --- |
| Tujuh WebP tekstil + manifest | `../assets/textiles/`, `./TEXTILE_SOURCES.json` | Ada; hash sumber dan WebP cocok |
| Decode dan masking motif | `../src/render/fabricTexture.js` | Ada; `runtimeBaseRgb` cocok dengan modul pulau |
| Reveal per shuttle | `pendingFabricWidth()`, `drawWovenCloth()` | Ada; diuji via unit dan browser |
| Cache kain | `clothCaches` di `../src/render/fabricRenderer.js` | Ada; invalidate saat rewind/palette/level |
| Hasil identik dengan gameplay | `renderResultFabric(..., fabricTexture)` | Ada; diverifikasi 6 warna baris akhir |
| Swatch pregame | `../src/systems/uiManager.js`, `../src/main.js` | Ada; pointer dan keyboard PASS |
| Loading/error WebP | `fabricStatus`, `fabricError`, tombol mulai | Ada; retry same-island PASS |
| Cancel drag | `onToolCancel` di input controller | Ada; tanpa sisa setengah motif |
| rAF event-driven | `../src/main.js`, `../src/systems/culturalBackground.js` | Ada; idle rAF 0 |
| Hak UNKNOWN | UI, kredit, manifest, `ASSET_LICENSES.json` | Ada; tidak diklaim bebas hak |

## 3. Keputusan

Keputusan arsitektur utama tercatat di `..\SIAP-NDAN\.siap-ndan\DECISIONS.md` ADR-015 dan dirangkum di `./DESIGN.md` §16:

- WebP turunan dipakai, bukan PNG sumber berukuran penuh dan bukan SVG lama.
- `sourceBaseRgb` dan `runtimeBaseRgb` dipisah karena resize/encode mengubah warna dominan pada Nusa Tenggara dan Sulawesi.
- Warna pemain tetap menjadi alas kain; warna motif rujukan dipertahankan sebagai detail kontras.
- Papua tetap pola latihan proyek.
- Hak tetap UNKNOWN; push atas permintaan pemilik workspace tidak mengubah status hak.

## 4. Dokumentasi yang diperbarui

| # | Berkas | Isi ringkas |
| ---: | --- | --- |
| 1 | `./PROJECT_OVERVIEW.md` | Ringkasan aplikasi dengan motif progresif dan bukti uji terkini |
| 2 | `./TDD.md` | Arsitektur runtime WebP, cache, dan rAF event-driven |
| 3 | `./DESIGN.md` §16 | Arah visual dan kriteria penerimaan motif |
| 4 | `./ASSETS.md` | Inventaris SVG/WebP dan status hak |
| 5 | `./ASSET_CREDITS.md` | Kredit live; entri fabric tujuh pulau tidak lagi diklaim SVG proyek |
| 6 | `./ASSET_LICENSES.json` | ID `fabric-*` tujuh pulau diselaraskan ke WebP UNKNOWN |
| 7 | `./TEXTILE_SOURCES.json` | Hash sumber/derivatif, `sourceBaseRgb`, `runtimeBaseRgb` |
| 8 | `./TESTING.md` §8 | Hasil unit, syntax, hash, kinerja, dan browser acceptance |

## 5. Verifikasi

| Pemeriksaan | Hasil |
| --- | --- |
| `node --test tests` | 37/37 PASS, 0 FAIL |
| `node --check` untuk `src/**/*.js` | 34/34 PASS |
| Hash 7 WebP dan 7 sumber | 7/7 cocok |
| Browser acceptance akhir | 71/71 PASS, 0 FAIL, 17 screenshot |
| Console/network error normal | 0 |
| Map/game idle rAF | 151/43 frame per 2500ms → 0 |
| Drag aktif | 2.686622s → 1.237975s |

Bukti browser: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-motif-acceptance-20261127-postfix2\browser-report.json`.

## 6. Yang belum selesai

- Verifikasi hak dan pencipta tujuh PNG tekstil; status masih UNKNOWN.
- Peninjauan estetika visual oleh manusia.
- Uji perangkat sentuh fisik, screen reader nyata, dan audio audibel.
- Empat minigame selain `rhythm`/`tension`.
- Penggunaan pola warna sebagai penilaian kecocokan warna.
- Validasi komunitas/penenun dan evaluasi efektivitas belajar.
- Perbaikan batasan lama di `./BUG_REPORT.md`.

## 7. Rekomendasi

1. Sebelum publikasi luas atau penggunaan komersial, verifikasi hak tujuh PNG/WEBP atau ganti dengan aset berlisensi jelas.
2. Lakukan peninjauan visual manusia terhadap screenshot dan permainan langsung.
3. Uji perangkat sentuh dan screen reader nyata sebelum klaim aksesibilitas penuh.
4. Putuskan apakah thread challenge dan pola warna menjadi penilaian kurikulum atau tetap aktivitas pendukung.
5. Pisahkan backlog teknis, konten budaya, dan evaluasi edukatif agar klaimnya tidak tercampur.

## 8. Pernyataan integritas

Dokumen ini tidak menyatakan bahwa game sudah final, tervalidasi secara budaya, efektif secara pedagogis, atau memiliki hak atas motif daerah. Tidak ada source code, aset, konfigurasi, atau test yang diubah dalam tugas dokumentasi murni; revisi implementation dicatat berdasarkan berkas dan perintah yang tercantum di `./TESTING.md`.
