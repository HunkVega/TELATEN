# PROJECT_OVERVIEW — GEDOGAN: THE ART OF WEAVING

Status: **LIVING_NUSANTARA_WITH_PROGRESSIVE_TEXTILE — vertical slice, bukan game final**. Dokumen ini merangkum apa yang benar-benar ada di `C:\Users\COLORFUL\Documents\BUDAYA GO\GEDOGAN` setelah revisi kain bermotif progresif 2026-11-27.

## 1. Ringkasan

`GEDOGAN: THE ART OF WEAVING` adalah prototipe game edukasi web statis 2D. Pemain memilih salah satu dari delapan pulau, menjawab tiga kuis singkat, memilih enam warna benang, lalu mengendalikan alat tenun langsung di kanvas:

1. Tarik **kayu pembuka** ke bawah sampai garis untuk membuka **celah benang**.
2. Seret **pembawa benang** dari tepi kiri sampai tepi kanan alat untuk membawa **benang warna**.
3. Tekan **penekan benang** ke bawah sampai garis agar benang warna menjadi **satu baris kain**.

Permainan berjalan sepenuhnya di browser tanpa backend. Spasi/Enter tetap ada sebagai fallback keyboard. Tujuh pulau memakai turunan WebP dari PNG kain lokal; Papua memakai pola latihan proyek dan tidak mengklaim motif Papua.

Tabel 1. Cakupan vertical slice.

| Area | Yang ada | Bukti relatif |
| --- | --- | --- |
| Entrypoint | `index.html` memuat peta, detail pulau, kuis, game, hasil, bantuan, dan ensiklopedia | `../index.html` |
| Gaya visual | Cultural atlas tokens, SVG silhouette Natural Earth, WebAudio, reduced-motion | `../styles.css`, `../documentation/CULTURAL_DESIGN_SYSTEM.md` |
| Logika inti | Mesin fase, skor, progresi, event director, kuis, thread challenge, penyimpanan lokal | `../src/core/` |
| Input langsung | Pointer drag memakai `getActiveTool()` dan `TOOL_ZONES`; fallback Spasi/Enter | `../src/systems/inputController.js`, `../src/systems/weavingMechanics.js` |
| Render | Kanvas 2D, komposit kain bermotif, reveal per shuttle progress, cache saat idle | `../src/render/canvasRenderer.js`, `../src/render/fabricRenderer.js`, `../src/render/fabricTexture.js` |
| Aset | 8 silhouette SVG, 8 ornament SVG, 7 WebP tekstil UNKNOWN, Papua practice SVG | `../assets/`, `./TEXTILE_SOURCES.json` |
| Pengujian | 37/37 Node test, 34/34 syntax, 71/71 browser acceptance | `./TESTING.md` §8 |

## 2. Perubahan terbaru

- Kain tidak lagi polos. Tujuh pulau memuat WebP motif sekali, menyaring warna latar dominan, lalu menampilkan motif di atas warna dasar baris yang dipilih pemain.
- Motif tumbuh saat pembawa benang bergerak (`shuttleProgress`), bukan hanya setelah sesi selesai. Baris yang di-rewind atau drag dibatalkan menghilangkan motif yang belum matang.
- Warna baris yang sudah ditenun tidak berubah saat swatch diganti. Layar hasil memakai komposit kain, warna, dan jumlah baris yang sama dengan gameplay.
- Canvas berhenti melakukan `requestAnimationFrame` terus-menerus pada peta idle, game idle, hasil setelah reveal, dan tab tersembunyi.
- `pointercancel`/`lostpointercapture` membatalkan progres visual, bukan menyisakan setengah baris motif.
- Tombol mulai dinonaktifkan sampai WebP termuat; kegagalan muat bisa diulang dengan membuka ulang pulau yang sama.
- Status hak tujuh PNG/WEBP tetap **UNKNOWN** dan ditampilkan di UI, kredit, manifest, dan dokumentasi.

## 3. Batasan teknis

- Tidak ada backend, API, database, akun, telemetri, atau layanan eksternal.
- Tidak ada dependency npm dan tidak ada build step; `../package.json` hanya berisi skrip `test` dan `serve`.
- Progres dan pengaturan disimpan di `localStorage` dengan kunci `gedogan.settings.v1` dan `gedogan.progress.v1`.
- Empat minigame dari konfigurasi belum diimplementasikan; hanya `rhythm` dan `tension` yang aktif, plus thread challenge global.
- Pola warna belum dipakai sebagai penilaian kecocokan warna saat menenun.
- Tidak ada validasi efektivitas belajar, uji komunitas penenun, atau sign-off budaya.
- Kualitas estetika akhir tidak diverifikasi oleh model karena screenshot tidak dapat dilihat langsung pada sesi ini.
- Tidak ada uji perangkat sentuh fisik, screen reader nyata, atau audio audibel.

## 4. Alur paling ringkas

1. Peta → pilih pulau → baca detail motif dan status hak → jawab tiga kuis.
2. Pilih warna benang lalu mulai menenun.
3. Tarik kayu pembuka → seret pembawa benang → tekan penekan benang.
4. Satu baris kain ditambahkan; skor, kerapatan, combo, dan progres diperbarui.
5. Thread challenge dapat muncul; jawaban salah mundur dua baris, jawaban benar memberi bonus.
6. Setelah target baris tercapai, layar hasil menampilkan kain motif sesuai gameplay.

Detail alur: `./GAMEPLAY_FLOW.md`. Detail mekanik: `./MECHANICS.md`.

## 5. Verifikasi yang sudah dijalankan

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| Unit test | `node --test tests` | 37/37 PASS, 0 fail |
| Sintaks JS | `node --check` untuk 34 berkas di `src/` | 34/34 PASS |
| Hash tekstil | Perbandingan SHA-256 WebP dan sumber dengan `TEXTILE_SOURCES.json` | 7/7 PASS |
| Browser acceptance | Helper CDP `gedogan_motif_acceptance_20261127.py postfix2` | 71/71 PASS, 0 FAIL, 17 screenshot |
| Kinerja | Baseline dan after-snapshot rAF/canvas di Chromium | idle rAF 151/43 → 0; drag 2.686622s → 1.237975s |

Rincian: `./TESTING.md`.

## 6. Peta dokumentasi

| Dokumen | Isi |
| --- | --- |
| `./GDD.md` | Desain game vertical slice |
| `./TDD.md` | Desain teknis dan arsitektur aktual |
| `./DESIGN.md` | Arah visual, termasuk §16 kain motif progresif |
| `./CULTURAL_DESIGN_SYSTEM.md` | Sistem visual atlas dan aturan budaya |
| `./GAMEPLAY_FLOW.md` | Alur pemain dan transisi state |
| `./MECHANICS.md` | Aturan, input, skor, event, dan progresi |
| `./UIUX.md` | Layar, mode petunjuk, kain, dan batasan UX |
| `./ASSETS.md` | Aset prosedural, WebP, palet, audio sintetis |
| `./TEXTILE_SOURCES.json` | Hash, dimensi, ukuran, dan status UNKNOWN per tekstil |
| `./ASSET_CREDITS.md` | Kredit live |
| `./ASSET_LICENSES.json` | Status hak mesin yang dipakai live |
| `./TESTING.md` | Perintah dan hasil uji aktual |
| `./BUG_REPORT.md` | Batasan dan temuan bukan-kritis |
| `./PROGRESS_REPORT.md` | Capaian dan rencana lanjutan |
| `./INSTALLATION_GUIDE.md` | Cara menjalankan secara lokal |
| `./USER_MANUAL.md` | Panduan pemain |
| `./RESEARCH_GEDOGAN.md` | Sumber, label bukti, dan batasan riset |

Keputusan arsitektur lintas-proyek tercatat di `..\SIAP-NDAN\.siap-ndan\DECISIONS.md` ADR-015. Semua klaim dibatasi pada bukti berkas dan perintah yang tercantum. Tidak ada klaim bahwa produk sudah final, efektif secara pedagogis, atau memiliki hak atas motif daerah.
