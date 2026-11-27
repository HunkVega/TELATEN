# UI/UX — GEDOGAN: THE ART OF WEAVING

Status: **LIVING_NUSANTARA_APPLIED** — dokumen ini mencatat UI setelah revisi `SIAP-NDAN-LIVING-NUSANTARA-001`. Halaman utama tetap peta Indonesia interaktif, kini dengan latar budaya berlapis, intro tekstil, respons scroll/interaksi, audio sintetis, dan aset open-source terverifikasi. Penilaian estetika tetap memerlukan mata manusia.

## 1. Layar

| ID | Nama | Fungsi |
| --- | --- | --- |
| `screen-menu` | Studio | Judul besar, CTA, live loom preview, jalur misi ringkas, pengaturan suara, kontrol jeda animasi |
| `screen-game` | Permainan | HUD ringkas, phase rail, feedback aksi, panggung kanvas penuh, strip warna benang, catatan alat aktif |
| `screen-result` | Hasil | Kain asli hasil pemain, skor, kerapatan, akurasi, panjang, skor aksi terakhir |
| `screen-help` | Cara Bermain | Empat langkah gerakan langsung |
| `screen-encyclopedia` | Nama Alat & Sumber | Istilah dan batas sumber |
| `minigame-overlay` | Overlay minigame | `rhythm` dan `tension`, dapat ditutup dengan Escape |

`createUIManager()` tetap mengganti layar dengan kelas `hidden`. ID lama tetap ada. ID baru revisi ini adalah `menu-loom-preview`, `btn-pause-preview`, dan `result-fabric`. ID `rhythm-marker`, `tension-hold`, dan `tension-needle` dibuat runtime oleh `minigameManager.js`.

## 2. Arah visual

Revisi 3 mengganti nada editorial/arsip dengan **Lively Weaving Workshop**. Alat tenun menjadi pusat halaman, bukan ilustrasi pendukung. Menu menampilkan pratinjau alat yang benar-benar bergerak. Gameplay memakai panggung penuh tanpa sidebar dominan. Hasil menampilkan kain yang dihasilkan pemain, bukan sekadar ledger angka.

| Aspek | Sebelum | Sesudah |
| --- | --- | --- |
| Nada | Editorial BudayaGo | Studio kerajinan bergaya casual game |
| Menu | Narasi + tiga langkah statis | Live loom preview, judul tebal, CTA dominan |
| Gameplay | Kanvas + sidebar kanan | Panggung penuh, strip warna di bawah |
| Instruksi | Label alat aktif | Label + marker gestur yang menelusuri jalur nyata |
| Hasil | Ledger + emblem | Kain asli pemain sebagai hadiah visual |
| Warna | Indigo, cream, serif | Mint, teal, coral, sans tebal |

Detail keputusan ada di `./DESIGN.md` section 12. Dial: ENERGY 3, RHYTHM 2, MOTION 3.

## 3. Motion dan onboarding

| Elemen | Perilaku | Tujuan |
| --- | --- | --- |
| Live preview | Siklus buka 300ms, lintasi 1200ms, padatkan 160ms, jeda 1540ms | Menunjukkan arti bermain sebelum klik |
| Jeda animasi | Membekukan state dan alpha kanvas preview | Kontrol untuk autoplay berulang |
| Masuk game | Permukaan menu berganti ke panggung tanpa delay input | Kontinuitas, bukan transisi dekoratif |
| Marker gestur | Menelusuri jalur alat aktif 900ms, jeda 600ms, ulang sekali, lalu berhenti | Mengajarkan arah dan tujuan |
| Feedback | Teks + nudge 220ms untuk success, near, retry | Mengakui aksi dalam 100ms |
| Beat | Kompresi kain 120ms, settle 180ms | Membuat perubahan material terlihat |
| Hasil | Kain naik 24px selama 320ms | Menandakan objek selesai |

Reduced motion mengganti preview dengan state statis dan menonaktifkan marker serta pulse. Tidak ada animasi yang menunda drag.

Copy kontekstual: `Tarik kayu ke garis bawah.`, `Seret benang sampai ujung kanan.`, `Tekan papan ke garis bawah.`. Copy ini muncul hanya untuk alat aktif dan hilang setelah aksi berhasil. Tombol `?` memulihkan petunjuk.

## 4. Mekanik yang tidak berubah

- `TOOL_ZONES`, `FABRIC`, phase machine, ambang lepas, skor, dan progresi tidak diubah.
- Input direct manipulation tetap: kayu pembuka ditarik, pembawa benang diseret kiri ke kanan, papan pemadat ditekan.
- Tidak ada puzzle, tombol langkah, atau overlay instruksi permanen.
- Minigame tetap opsional dan dapat ditutup dengan Escape.

## 5. Aksesibilitas

- Skip link, satu `<main>`, `<header>`, `<footer>`, dan `<nav>` dengan label.
- Satu `<h1>` di menu; layar lain memakai `<h2>`.
- Semua tombol memiliki accessible name, verified di browser.
- Focus terlihat: outline 3px coral bright pada tombol utama.
- Target tombol utama minimal 44px; swatch 40px dengan ARIA label.
- `aria-live="polite"` pada instruksi, feedback, dan minigame.
- `aria-current="step"` mengikuti phase rail aktif.
- `prefers-reduced-motion` terverifikasi di browser.

## 6. Batasan

- Saya tidak dapat melihat piksel screenshot pada sesi ini. Penilaian estetika akhir masih memerlukan review manusia.
- Screen reader nyata belum dijalankan.
- Minigame dapat muncul lagi pada baris berikutnya setelah ditutup dengan Escape. Perilaku ini tercatat, bukan blocker untuk fase ini.
- Tidak ada aset gambar baru atau dependency baru.

## 7. Status verifikasi

Lihat `./TESTING.md`. Ringkasnya: 15/15 logic test PASS, 15/15 syntax PASS, 11/11 acceptance interaksi browser PASS, 11/11 click-through kontrol PASS, 0 console error, 0 horizontal overflow, 49 ID HTML dengan 0 duplikat, dan antislop Delivery Gate PASS dengan batas estetika tetap terbuka.

## 8. Peta Tenun Nusantara

### 8.1 Layar baru

| ID | Nama | Fungsi |
| --- | --- | --- |
| `screen-map` | Peta | Halaman utama berisi peta penuh Indonesia dan delapan pulau yang bisa diklik |
| `island-detail` | Detail pulau | Kain vector lokal atau empty-loom Papua, kuis tiga soal, enam swatch benang, tombol mulai menenun |
| `map-stage` | Panggung peta | Fokus zoom transform saat pulau dipilih |
| `thread-choices` | Pilihan minigame benang | Enam tombol warna plus urutan target |

Layer lama `screen-menu` tetap ada sebagai legacy tersembunyi. Navigasi utama tidak menggunakannya.

### 8.2 Alur

`peta -> klik pulau -> zoom in -> detail -> kuis -> palet -> menenun -> thread-match -> hasil -> peta`.

- Klik pulau memakai tombol asli dengan siluet PNG di dalamnya.
- Zoom hanya memakai `transform`, masuk 420ms dan keluar 320ms.
- Escape menutup detail, zoom out, dan mengembalikan fokus ke tombol pulau asal.
- Papua menampilkan status empty-loom dan palet latihan. Tidak ada klaim kain Papua.
- Tombol mulai menenun disabled sampai tiga jawaban kuis benar.
- Salah kuis hanya memunculkan umpan balik netral. Tidak ada penghapusan baris sebelum permainan dimulai.

### 8.3 Palet dan thread-match

- Enam warna berasal dari kuantisasi piksel kain vector lokal yang sudah disalin ke `assets/fabrics/`.
- Palet dipasang ke `state.threadPalette`; swatch gameplay, shuttle, baris kain, dan hasil memakai palet yang sama.
- Thread-match muncul setelah dua baris, deterministik dari `islandId + rowIndex`.
- Pemain memilih warna sesuai urutan target dengan klik atau keyboard. Tidak ada timer.
- Benang aktif ditandai. Jika benang aktif sama dengan target pertama, bonus +5 diberikan hanya setelah urutan benar.
- Salah urutan memanggil `rewindRows(state, 2)`: maksimal dua baris dihapus, skor dan event dihitung ulang, phase reset.

### 8.4 Status verifikasi

Lihat `./TESTING.md` section 6. Ringkasnya: 28/28 Node test PASS, 20/20 syntax PASS, 31/31 browser check PASS, 3 event thread-match teruji, miss mundur tepat dua baris, 0 console/network error, 0 horizontal overflow, 66 ID HTML tanpa duplikat, dan 13 screenshot terverifikasi. Estetika tetap NOT VERIFIED.

## 9. Living Nusantara UI

### 9.1 Layer visual

| Layer | Isi | Perilaku |
| --- | --- | --- |
| Atmosphere | Paper dye field | Parallax sangat lambat, opacity mengikuti atmosphere |
| Distant | Wayang Naga | Opacity rendah, drift lambat, blur statis 5px |
| Midground | Rumah Gadang dan batik Melayu | Opacity sedang, parallax moderat |
| Threads | Enam garis benang | Drift lebih responsif, tidak clickable |
| Interactive | Peta, kuis, alat tenun, minigame | Ripple, focus ring, dan sound feedback |

Latar tidak pernah menerima pointer event. Semua kontrol tetap native dan keyboard-operable.

### 9.2 Intro dan state

- Intro lima stage berjalan sekali per session, maksimal 1320ms, dan bisa dilewati dengan pointer/keyboard pertama.
- Reduced motion langsung masuk ke state `culture-ready`.
- Atmosphere disimpan per layar: `map`, `island`, `weave`, `result`, `reading`.
- Atmosphere yang pernah dikunjungi disimpan deterministik, bukan diacak ulang.

### 9.3 Interactive feedback

- Hover, focus, click, drag progress, quiz benar/salah, row completion, thread choice, thread success, thread miss, dan completion memiliki respons visual atau suara.
- AudioContext hanya dibuat setelah user gesture pertama.
- Hover, focus, dan toolProgress dibatasi agar tidak bising.
- Ripple memakai transform dan opacity, lalu dihapus setelah animasi.

### 9.4 Aset dan kredit

- Silhouette setiap pulau berasal dari peta terbuka Wikimedia dan dikreditasi per pulau.
- Fabric dan ornament per pulau adalah SVG original proyek dengan palet enam warna masing-masing.
- Papua memakai pola latihan dan token warna latihan, bukan klaim tekstil Papua.
- Kredit lengkap ada di `ASSET_CREDITS.md` dan `ASSET_LICENSES.json`.
- Tidak ada font atau audio eksternal.

### 9.5 Status verifikasi

Lihat `./TESTING.md` section 7. Ringkasnya: 31/31 Node test PASS, 33/33 syntax PASS, 41/41 browser check PASS, payload aset turun dari 16,435,946 menjadi 1,125,836 bytes, intro/parallax/scroll fade/ripple/audio unlock/reduced motion terverifikasi, 10 screenshot terverifikasi, dan estetika tetap NOT VERIFIED.
