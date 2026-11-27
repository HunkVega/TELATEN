# BUG REPORT — GEDOGAN: THE ART OF WEAVING

Status: **VERTICAL_SLICE — bukan laporan defek produksi final**.

## 1. Kesimpulan

**Belum ada bug kritis ditemukan; batasan tercantum.** Dalam ruang lingkup yang benar-benar dijalankan — `npm test` (15/15 PASS), `node --check` (15/15 PASS), dan HTTP smoke (200) setelah revisi — tidak ada kegagalan yang menghentikan aplikasi. Temuan di bawah adalah batasan/perilaku yang belum atau tidak dapat diverifikasi di browser, bukan klaim bug produksi.

Interaksi utama memakai direct manipulation: tarik kayu pembuka, seret pembawa benang, dan tekan penekan benang. Tombol langkah sudah dihapus. Tombol lingkaran warna tetap ada sebagai pilihan warna, bukan tombol langkah. Petunjuk kanvas tidak selalu tampil dan dapat diubah lewat tombol `?`.

## 2. Daftar batasan dan temuan bukan-kritis

Tabel 1. Temuan yang perlu dicatat.

| ID | Severitas | Perilaku | Bukti | Status |
| --- | --- | --- | --- | --- |
| B-01 | Diperbaiki | `consecutiveEvents` kini direset oleh `beatWeft()` dan dinaikkan oleh `applyEventResult()`, sehingga event kedua tanpa baris baru ditolak oleh `maxConsecutive = 1`. | `../src/core/state.js`, `../src/core/eventDirector.js`, `../tests/logic.test.mjs` | Diverifikasi oleh test `event director blocks a second event without a completed row` |
| B-02 | Non-kritis | Tombol **Level Berikutnya** pada level terakhir dapat kembali ke level 1 karena `getLevel()` mengembalikan `LEVELS[0]` untuk ID di luar daftar. | `getLevel()` di `../src/config.js`; handler `btn-next-level` di `../src/main.js` | Tidak diuji di browser; perlu keputusan desain |
| B-03 | Non-kritis / desain | `expectedWeftColor()` menghasilkan pola, tetapi tidak dipakai saat menilai pilihan warna pemain. | `../src/config.js`, `../tests/logic.test.mjs`; tidak ada import di `../src/main.js` | Dikenal sebagai batasan, bukan regresi |
| B-04 | Non-kritis | Empat event berbobot tidak aktif; jika dipanggil, manager langsung mengakhiri dengan `success: false`. | `EVENT_CONFIG.enabled` di `../src/config.js`; `start()` di `../src/systems/minigameManager.js` | Sesuai status vertical slice |
| B-05 | Diperbaiki | `localStorage` kini dinormalisasi: `completedLevels` difilter ke integer, `unlockedLevel` dan `volume` divalidasi/clamp sebelum dipakai. | `../src/core/saveManager.js` | Tidak ada test khusus untuk penyimpanan di Node; mekanisme dibaca dari kode |
| B-06 | Limitation | Tidak ada pengujian browser manual, render Canvas, audio, pointer, drag, sentuh, atau keyboard nyata. | `./TESTING.md` | Tidak dijalankan |
| B-07 | Limitation | `completedAt` disiapkan di state awal tetapi tidak pernah diisi oleh alur selesai saat ini. | `createInitialState()` di `../src/core/state.js`; `finishSession()` di `../src/main.js` | Tidak berdampak pada UI saat ini |
| B-08 | Limitation | Zona `TOOL_ZONES`, ambang `0,85`/`0,90`, jalur shuttle penuh, mode petunjuk, dan animasi kain belum diuji lewat pointer atau tampilan nyata. Bukti hanya berupa kode, sintaks, dan test state/logika. | `../src/config.js`, `../src/systems/inputController.js`, `../src/main.js`, `../src/render/fabricRenderer.js`, `../tests/logic.test.mjs` | Perlu uji browser bila interaksi dinyatakan siap |
| B-09 | Non-kritis / desain | Elemen `assumption-note` sudah dihapus dari HTML, tetapi masih ada di `uiManager.js` sebagai akses yang diguard. Ini disengaja agar render tidak gagal saat elemen absen. | `../index.html`, `../src/systems/uiManager.js` | Tidak berdampak pada UI; tidak perlu dihapus dalam tugas dokumentasi |

## 3. Yang tidak termasuk bug

- Simplifikasi alat dan teks di kanvas adalah keputusan desain; catatan simulasi tetap ada sebagai teks ringkas di menu (`../index.html`, `ASSUMPTION_NOTE` di `../src/config.js`).
- Ketidakhadiran teks penjelas permanen di kanvas adalah revisi tata letak yang disengaja, bukan elemen hilang.
- Tombol lingkaran warna bukan tombol langkah. Keberadaannya sesuai desain sebagai pemilih warna benang (`renderPalette()` di `../src/systems/uiManager.js`).
- Panel samping game hanya berisi **Warna Benang**. Daftar istilah alat tersedia di layar khusus menu.
- Ketidakhadiran backend, akun, PWA/offline, kuis, peta, dan katalog bukan regresi; memang belum diimplementasikan.
- Tidak ada klaim efektivitas belajar karena tidak ada instrumen/evaluasi.
- Fallback Spasi/Enter ada di kode, tetapi belum diuji di browser nyata; ini batasan verifikasi, bukan defek yang teramati.

## 4. Prioritas perbaikan yang disarankan

1. Putapkan perilaku akhir level: apakah tombol dinonaktifkan atau menampilkan pesan selesai, sebelum memperbaiki fallback `getLevel()`.
2. Lakukan uji browser manual dasar untuk tiga gerakan drag, fallback keyboard, dan gesture sentuh sebelum mengklaim UX/interaksi siap.
3. Verifikasi target garis/lingkaran, area kain `FABRIC`, intensitas guide pada dua status petunjuk, dan animasi penekanan pada beberapa ukuran layar.
4. Jika pola ingin menjadi materi belajar, sambungkan `expectedWeftColor()` ke penilaian dan tulis test baru.
5. Isi referensi budaya lokal yang terverifikasi untuk memperkuat catatan simulasi di menu.

## 5. Pernyataan integritas

Tidak ada defek, test, atau perbaikan yang dibuat-buat. Semua temuan di atas berasal dari pembacaan berkas dan hasil perintah yang tercatat di `./TESTING.md`: 15/15 test PASS, 15/15 sintaks PASS, dan HTTP smoke 200. Tidak ada perubahan source code dalam tugas dokumentasi ini.
