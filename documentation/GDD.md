# GDD — GEDOGAN: THE ART OF WEAVING

Status: **VERTICAL_SLICE — bukan GDD final dan bukan game final**. Isi dokumen ini mengikuti kode yang ada, bukan rencana yang belum dibuat.

## 1. Konsep

Game edukasi 2D berbasis browser yang memperkenalkan urutan kerja menenun pada Gedog/Gendong melalui simulasi yang disederhanakan. Fokus vertical slice adalah **satu siklus menenun yang dapat diulang**, bukan representasi etnografis lengkap.

Pemain tidak menekan tombol langkah. Pemain menggeser alat langsung di kanvas: kayu pembuka, pembawa benang, dan penekan benang. Instruksi memakai kata sederhana: celah benang, benang lurus, benang warna, pembawa benang, penekan benang, dan kain.

Pernyataan di dalam aplikasi: simulasi disederhanakan dan detail alat dapat berbeda antardaerah (`../index.html`, `ASSUMPTION_NOTE` di `../src/config.js`). Lihat juga `./RESEARCH_GEDOGAN.md`.

## 2. Tujuan desain yang terlihat di kode

| ID | Tujuan | Bukti |
| --- | --- | --- |
| G-01 | Pemain melakukan tiga gerakan langsung secara berurutan | `getActiveTool()` dan `getInstruction()` di `../src/systems/weavingMechanics.js`; `TOOL_ZONES` di `../src/config.js`; `../src/systems/inputController.js` |
| G-02 | Pemain melihat kain tumbuh baris demi baris dalam area yang mengikuti lebar alat | `FABRIC` di `../src/config.js`, `fabricLayout()` dan `drawFabric()` di `../src/render/fabricRenderer.js` |
| G-03 | Pemain menerima umpan balik skor, kerapatan, combo, dan progres | `renderGame()` di `../src/systems/uiManager.js` |
| G-04 | Pemain mendapat tantangan singkat setelah beberapa baris | `selectEvent()` di `../src/core/eventDirector.js` |
| G-05 | Progres level tersimpan secara lokal | `../src/core/saveManager.js`, `evaluateCompletion()` di `../src/core/progression.js` |
| G-06 | Kanvas memberi target visual tanpa penjelasan permanen; target halus saat petunjuk mati dan kuat saat petunjuk hidup | `drawGuide()`, `drawHint()`, `renderScene()` di `../src/render/canvasRenderer.js`; `hintEnabled()` di `../src/main.js` |
| G-07 | Kain merespons penekanan dengan animasi singkat lalu stabil | `pulseBeat()`, `tickAnimations()`, `drawFabric()` |
| G-08 | Panel samping tetap ringkas: hanya warna benang; daftar nama alat ada di layar khusus | `../index.html`, `renderPalette()` di `../src/systems/uiManager.js` |

Tidak ada tujuan pembelajaran terukur yang diimplementasikan sebagai pretest/posttest, kuis, atau analitik. Karena itu, dokumen ini **tidak** menyatakan efektivitas belajar.

## 3. Core loop

```text
Menu
  └─ Mulai / pilih level
       └─ [Gerakan 1] Tarik kayu pembuka ke bawah sampai garis
             └─ [Gerakan 2] Seret pembawa benang dari tepi kiri sampai tepi kanan alat
                 └─ [Gerakan 3] Tekan penekan benang ke bawah sampai garis
                      ├─ skor + kerapatan + combo + 1 baris kain + animasi beat
                      ├─ jika target tercapai → layar hasil → level berikutnya/menu
                      └─ jika syarat event terpenuhi → minigame → bonus → lanjut menenun
```

Spasi/Enter menjalankan gerakan yang sama sebagai fallback keyboard. Fallback ini tidak ditampilkan sebagai tombol di kanvas.

## 4. Level

Tabel 1. Konfigurasi level di `../src/config.js`.

| ID | Nama | Target baris | Pola | Status bukti |
| --- | --- | ---: | --- | --- |
| 1 | Mengenal Gedogan | 6 | `stripe-2` | Alur lengkap diuji; pembukaan level 2 diuji di `../tests/logic.test.mjs` |
| 2 | Membuka Celah Benang | 8 | `stripe-3` | Terdefinisi; dapat dibuka setelah level 1 |
| 3 | Memasukkan Benang | 10 | `checker` | Terdefinisi; tidak ada pengujian konten khusus |
| 4 | Merapatkan Benang | 12 | `chevron` | Terdefinisi; tidak ada pengujian konten khusus |
| 5 | Kain Sederhana | 14 | `stripe-2` | Terdefinisi; tidak ada pengujian konten khusus |
| 6 | Motif Dasar | 16 | `checker` | Terdefinisi; tidak ada pengujian konten khusus |
| 7 | Kombinasi Tantangan | 18 | `chevron` | Terdefinisi; tidak ada pengujian konten khusus |
| 8 | Motif Kompleks | 20 | `chevron` | Terdefinisi; tidak ada pengujian konten khusus |

Catatan: generator pola `expectedWeftColor()` diuji untuk determinisme, tetapi belum dipakai sebagai penilaian warna di gameplay. Lihat `./MECHANICS.md`.

## 5. Minigame

Tabel 2. Event yang dikonfigurasi dan yang benar-benar aktif.

| Event | Weight | Aktif | Implementasi |
| --- | ---: | --- | --- |
| `rhythm` | 25 | Ya | 3 putaran, target penanda di zona hijau; `startRhythm()` di `../src/systems/minigameManager.js` |
| `tension` | 20 | Ya | 3 detik, jarum dalam zona 0,55–0,75; `startTension()` di `../src/systems/minigameManager.js` |
| `patternMemory` | 20 | Tidak | Hanya bobot di `EVENT_CONFIG` |
| `shuttlePrecision` | 15 | Tidak | Hanya bobot di `EVENT_CONFIG` |
| `threadRepair` | 10 | Tidak | Hanya bobot di `EVENT_CONFIG` |
| `motifChallenge` | 10 | Tidak | Hanya bobot di `EVENT_CONFIG` |

Jika event tidak aktif dipanggil, `minigameManager` mengakhiri dengan `success: false` dan bonus 0 (`../src/systems/minigameManager.js`). Ini bukan minigame yang selesai dibuat.

## 6. Representasi visual, kain, dan audio

- Alat tenun, 24 benang lurus, kayu pembuka, pembawa benang, penekan benang, dan kain digambar dengan Canvas 2D; tidak ada berkas gambar (`../src/render/`).
- Target garis/lingkaran tetap ada, tetapi tanpa teks penjelas permanen di kanvas (`../src/render/canvasRenderer.js`).
- Instruksi utama ada di header dan disingkat menjadi **Tarik kayu pembuka.** / **Seret pembawa benang ke ujung kanan.** / **Tekan papan pemadat.** (`../src/systems/weavingMechanics.js`).
- Jalur pembawa benang melintang penuh dari `start:200` ke `end:1060`; `drawGuide()` menggambar garis penuh dan lingkaran target di ujung kanan (`../src/config.js`, `../src/render/canvasRenderer.js`). Teks kanvas saat petunjuk hidup memakai **Seret dari kiri ke kanan**.
- Petunjuk kanvas opsional: otomatis hanya pada baris pertama level 1, lalu dapat diubah lewat tombol `?` (`../src/main.js`).
- Area kain memakai `FABRIC` dengan `x = 260`, `top = 336`, `bottom = 560`, dan field `width` dibaca dari `../src/config.js`. `fabricRenderer.js` mengekspor `fabricLayout(state)` dan `FABRIC_BOUNDS`.
- Saat penekanan berhasil, `animation.beat` dibuat `1` oleh `pulseBeat()` lalu didekati ke `0`. Baris terakhir bergeser dan menyusut sebentar, dengan garis tekan merah, sebelum kembali stabil.
- Enam warna benang didefinisikan di `PALETTE` (`../src/config.js`). Tombol lingkaran warna adalah pilihan warna, bukan tombol langkah.
- Efek suara dibuat dengan oscillator WebAudio; tidak ada berkas audio (`../src/systems/audioManager.js`).
- Teks edukatif singkat ada di menu, panel nama alat, bantuan, dan ensiklopedia (`../index.html`).

## 7. Status pembelajaran dan budaya

- `../index.html` memakai istilah sederhana di alur utama (celah benang, benang lurus, benang warna, pembawa benang, penekan benang, kain). Layar Nama Alat menambahkan istilah tambahan seperti lungsi dan pakan sebagai informasi.
- UI gameplay memakai “pembawa benang”, bukan “shuttle/sekoci”. Catatan kehati-hatian istilah ada di `./RESEARCH_GEDOGAN.md`.
- Tidak ada wawancara penenun, validasi komunitas, atau sign-off budaya yang tercatat.
- Kasus HKI/motif yang tercatat di `../../SIAP-NDAN/.siap-ndan/research/TENUN_CASE_LOG.md` adalah konteks kehati-hatian, bukan bukti teknik Gedogan.

## 8. Fitur yang belum diimplementasikan

- Empat minigame berbobot di atas selain `rhythm` dan `tension`.
- Penilaian kecocokan warna terhadap pola.
- Konten daerah, peta, katalog kain, kartu wawasan, kuis, dan ekspor progres.
- Evaluasi pembelajaran dan validasi komunitas.
- Sistem locale/terjemahan, aksesibilitas lanjutan, PWA/offline, dan hosting produksi.
- Uji browser, sentuh, dan audio nyata.
- Perbaikan perilaku multi-event dan level terakhir yang tercatat di `./BUG_REPORT.md`.

## 9. Traceability ringkas

| Dokumen | Menjawab | Bukti utama |
| --- | --- | --- |
| `./TDD.md` | Bagaimana kode menyusun mekanik dan mode petunjuk | `../src/` |
| `./GAMEPLAY_FLOW.md` | Apa yang dilakukan pemain | `../src/main.js`, `../index.html` |
| `./MECHANICS.md` | Aturan dan angka yang dipakai | `../src/core/`, `../src/systems/` |
| `./TESTING.md` | Apa yang benar-benar diuji | `../tests/logic.test.mjs`, perintah aktual |
| `./RESEARCH_GEDOGAN.md` | Batas bukti budaya/teknis | `../index.html`, `../../SIAP-NDAN/.siap-ndan/research/` |
