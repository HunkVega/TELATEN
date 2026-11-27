# TESTING — GEDOGAN: THE ART OF WEAVING

Status: **VALIDATED_WITH_MOTIF_REVISION_EVIDENCE** — laporan ini hanya mencatat pengujian yang benar-benar dijalankan. Tidak ada klaim penilaian estetika dari screenshot karena sesi ini tidak dapat menampilkan gambar kepada model.

## 1. Lingkungan

| Item | Keterangan |
| --- | --- |
| Direktori | `C:\Users\COLORFUL\Documents\BUDAYA GO\GEDOGAN` |
| Logic test | `node --test tests/logic.test.mjs` |
| Syntax check | `node --check` untuk seluruh file `.js` di `src/` |
| Browser | `HeadlessChrome/153.0.8010.12` |
| Automation | CDP langsung melalui helper Python di temp, tanpa dependency npm baru |
| Viewport | 1440x900 dan 390x844, DPR 2 |
| Server | localhost sementara, dimatikan setelah tiap run |

## 2. Hasil inti

### 2.1 Logic dan syntax

```text
node --test tests/logic.test.mjs
# tests 15
# pass 15
# fail 0
```

`node --check` untuk 15 file JavaScript: **15/15 PASS**.

### 2.2 Render browser dasar

Perintah:

```powershell
python "C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_visual_003_capture.py"
```

Laporan:
`C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-visual-003\baseline-report.json`

Hasil:
- 6 PNG terverifikasi, 2x, desktop 2880x1800 dan mobile 780x1688.
- Start button membuka `screen-game` di kedua viewport.
- `consoleAndNetworkErrors: []`, `errorEventCount: 0`.
- Tidak ada horizontal overflow dokumen di 1440px maupun 390px.
- Item jalur misi berada dalam container scroll internal di mobile, bukan overflow halaman.

### 2.3 Interaksi nyata

Perintah:

```powershell
python "C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_visual_003_interaction.py"
```

Laporan:
`C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-visual-003-interaction\interaction-report.json`

| Pemeriksaan | Hasil |
| --- | --- |
| Menu preview berubah dalam 500ms | PASS di desktop dan mobile |
| Tombol jeda membekukan preview | PASS, hash piksel identik setelah perbaikan |
| Start button | PASS |
| Drag kayu pembuka | PASS, fase `opener` ke `shuttle` |
| Drag pembawa benang | PASS, fase `shuttle` ke `pusher` |
| Drag papan pemadat | PASS, baris menjadi `1 / 6` dan kembali ke `opener` |
| Spasi | PASS, fase maju |
| Enter | PASS, fase maju |
| Reduced motion | PASS, preview statis dan hash identik |
| Focus pada tombol utama | PASS, outline 3px coral bright |
| Accessible name semua tombol | PASS, `missingNames=[]` |
| Horizontal overflow setelah interaksi | PASS, tidak ada |
| Console dan network error | 0 |
| Source aplikasi tidak berubah saat verifikasi | PASS |

Screenshot interaksi berada di folder `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-visual-003-interaction\`.

### 2.4 Click-through seluruh kontrol

Perintah:

```powershell
python "C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_visual_003_clickthrough.py"
```

Laporan:
`C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-visual-003-clickthrough\clickthrough-report.json`

| Kontrol | Hasil |
| --- | --- |
| Cara main buka dan Tutup | PASS |
| Nama alat buka dan Tutup | PASS |
| `?` toggle tiga kali | PASS, `aria-pressed` dan canvas berubah sesuai status |
| Ulangi | PASS, baris dan skor kembali nol |
| Menu | PASS, kembali ke title |
| Selesaikan level 1 lewat keyboard | PASS, 6 baris |
| Minigame Escape | PASS, 8 overlay ditutup dengan trusted Escape |
| Result fabric | PASS, `distinctColors: 172`, non-uniform |
| Lanjut misi | PASS, masuk Level 2 dengan `0 / 8` |
| Kembali ke menu | PASS |
| Console dan network error | 0 |
| Seluruh 33 file aplikasi hash-identical sebelum dan sesudah verifikasi | PASS |

Screenshot click-through berada di folder `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-visual-003-clickthrough\`.

### 2.5 Audit ID dan anti-slop

Audit ID:

```text
HTML_IDS=49 DUPLICATES=0 JS_STATIC_REFS=50
MISSING=rhythm-marker,tension-needle,tension-hold
```

Tiga ID yang tidak ditemukan di HTML memang dibuat runtime oleh `minigameManager.js`.

Grep statis untuk `purple`, `Inter`, `backdrop-filter`, `glassmorphism`, `transition: all`, em dash, dan arrow dekoratif: **tidak ada temuan**.

Kontras yang dihitung:
- deep/mint 10.34:1
- teal/mint 7.92:1
- muted/mint 6.60:1
- near/mint 5.11:1
- white/coral 5.23:1
- white/teal 9.18:1
- deep/surface 11.72:1
- yellow/deep 7.62:1

## 3. Antislop Delivery Gate

| Blok | Status | Bukti |
| --- | --- | --- |
| Hard Gate R-02 | PASS | Tidak ada em dash di HTML/CSS/JS |
| Hard Gate R-03 | PASS | Tidak ada horizontal overflow di 1440px dan 390px |
| Hard Gate R-17 | PASS | Angka misi dan level berasal dari `LEVELS`, bukan statistik palsu |
| Hard Gate R-18 | PASS | Tidak ada testimonial |
| Hard Gate R-23 | PASS | Tidak ada aset visual baru, semua objek digambar Canvas/SVG |
| Hard Gate R-24 | PASS | Tidak ada nav link ke halaman kosong |
| Hard Gate R-25 | PASS | Kontras minimum yang diuji 5.11:1 |
| Hard Gate R-26 | PASS | Semua tombol diklik dan memiliki aksi nyata |
| Hard Gate R-27 | PASS | First-use state berupa level 1 terbuka dan level lain terkunci; tidak ada alur async berbasis data |
| Hard Gate R-28 | PASS | Tidak ada FAQ generik |
| Hard Gate R-32 | PASS | Tab, focus visible, Spasi, Enter, dan Escape terverifikasi |
| Hard Gate R-33 | PASS | Perubahan ditulis langsung di source, bukan patch script |
| Hard Gate R-34 | PASS | Tidak ada theme toggle |
| Hard Gate R-35 | PASS | Click-through seluruh kontrol tercatat di report JSON |
| Hard Gate R-36 | PASS | Tidak ada klaim keamanan, kinerja, atau efektivitas palsu |
| Hard Gate R-37 | PASS | `DESIGN.md` section 12 ditulis sebelum kode |
| Hard Gate R-38 | PASS | Tidak ada konten realistis palsu |
| Hard Gate R-39 | PASS | Nama tombol, fokus, target, dan reduced motion terverifikasi |
| Hard Gate R-40 | PASS | Tidak ada media eksternal atau script render-blocking |
| Purpose Gate | PASS | Warna, motion, dan komposisi memiliki alasan tertulis di DESIGN.md section 12 |
| Liveliness | PASS | ENERGY 3, RHYTHM 2, MOTION 3 diterapkan di live preview, panggung, dan hasil |
| Craftsmanship | NOT VERIFIED | Penilaian estetika memerlukan reviewer manusia karena model tidak dapat melihat screenshot |

## 4. Cakupan dan batasan

| Area | Status | Alasan |
| --- | --- | --- |
| Penilaian estetika screenshot | NOT VERIFIED | Gambar tidak dapat ditampilkan ke model pada sesi ini |
| Screen reader nyata | TIDAK DIJALANKAN | Tidak ada sesi NVDA/VoiceOver |
| Gestur sentuh perangkat fisik | TIDAK DIJALANKAN | Emulasi Chromium bukan perangkat nyata |
| Audio | TIDAK DIVERIFIKASI | Tidak ada output audio yang direkam |
| Efektivitas pembelajaran | TIDAK DILAKUKAN | Tidak ada instrumen, sampel, atau data |
| Minigame muncul ulang setelah Escape | TERCATAT | Tidak menghalangi penyelesaian level, tetapi perlu keputusan terpisah |

## 5. Kesimpulan

Revisi 3 lolos seluruh pemeriksaan teknis dan control click-through yang dijalankan. Status ini **bukan** bukti bahwa tampilan memuaskan secara estetika. Keputusan akhir masih bergantung pada peninjauan visual manusia terhadap screenshot dan permainan langsung.

---

## 6. Peta Tenun Nusantara — `SIAP-NDAN-GED-MAP-001`

### 6.1 Unit test dan syntax

| Pemeriksaan | Hasil |
| --- | --- |
| `node --test tests` | 28/28 PASS, 0 fail |
| `node --check` 20 file JavaScript di `src/` | PASS |
| `TOOL_ZONES` snapshot | Unchanged |
| 8 pulau, 7 kain lokal, Papua null | PASS |
| 6 hex unik per palet | PASS |
| Quiz 3 soal per pulau, deterministik, tanpa hukuman baris | PASS |
| Thread challenge deterministik dan grading urutan tepat | PASS |
| `rewindRows` 2/1/0 baris, tanpa nilai negatif, skor dihitung ulang | PASS |

### 6.2 Browser gameplay

Helper: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_map_001_browser.py`  
Report: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-map-001-browser\browser-report.json`

| Pemeriksaan | Hasil |
| --- | --- |
| Total acceptance check | 31/31 PASS |
| Halaman aktif saat load | `screen-map` |
| Delapan island button dan delapan siluet termuat | PASS |
| Full-map backdrop termuat | PASS |
| Zoom in Bali dan Papua | PASS |
| Papua empty-loom, palet latihan, start disabled | PASS |
| Escape zoom out dan focus kembali ke tombol pulau | PASS |
| Fabric Bali termuat | PASS |
| Enam swatch Bali tampil | PASS |
| Quiz gate mengunci tombol mulai sampai tiga jawaban benar | PASS |
| Game aktif setelah quiz | PASS |
| Palet gameplay sama dengan enam hex kain Bali | PASS |
| Thread minigame salah memilih | Mundur tepat 2 baris, feedback muncul |
| Thread minigame benar | Bonus muncul, urutan diterima |
| Minigame terpicu | 3 kali dalam satu sesi uji |
| Level selesai | `screen-result`, 6 baris |
| Result fabric | Non-uniform |
| Kembali ke peta dari hasil | PASS |
| Mobile 390x844 | 0 horizontal overflow, target pulau minimal 44px |
| Reduced motion | Detail terbuka tanpa error |
| Console/network error | 0 |
| App files termutasi oleh browser | 0 |
| Screenshot terverifikasi | 13 PNG |

### 6.3 Antislop dan struktur

| Pemeriksaan | Hasil |
| --- | --- |
| HTML IDs | 66, 0 duplikat |
| Grep `purple`, `Inter`, `backdrop-filter`, `glassmorphism`, `transition: all`, em dash, arrow dekoratif di HTML/CSS/JS aplikasi | 0 temuan |
| Lisensi aset peta/kain | UNKNOWN, tidak ada file lisensi pada direktori aset yang diperiksa |
| Craftsmanship estetika | NOT VERIFIED |

### 6.4 Batasan baru

- Papua tidak memiliki kain vector lokal. UI menyatakan empty-loom dan memakai palet latihan studio, bukan klaim kain Papua.
- Warna palet adalah hasil kuantisasi piksel aset kain, bukan hasil validasi budaya atau komunitas.
- Kuis hanya memeriksa nama aset, sumber piksel, dan status aset. Tidak ada klaim efektivitas belajar.
- Semua pengujian memakai klik/keyboard Chromium emulasi; screen reader dan perangkat sentuh nyata belum dijalankan.

---

## 7. Living Nusantara — `SIAP-NDAN-LIVING-NUSANTARA-001`

### 7.1 Aset dan beban

| Pemeriksaan | Hasil |
| --- | --- |
| Aset lama di `GEDOGAN/assets` | 16 PNG, 16,435,946 bytes, lisensi UNKNOWN |
| Aset live baru | 28 file, 1,125,836 bytes |
| Penghematan | 15,310,110 bytes |
| Backup aset lama | `C:\Users\COLORFUL\AppData\Local\Temp\opencode\living-nusantara-assets-backup` |
| Root `Assets/` pengguna | Tidak diubah, 1,913 file / 320,551,725 bytes sebelum dan sesudah |
| Kredit | `ASSET_CREDITS.md`, `ASSET_LICENSES.json`, 29 entri |
| Font eksternal | Tidak dimuat |
| File audio eksternal | Tidak dimuat; WebAudio sintetis |

### 7.2 Unit dan syntax

| Pemeriksaan | Hasil |
| --- | --- |
| `node --test tests` | 31/31 PASS |
| `node --check` seluruh JS di `src/` | 33/33 PASS |
| Island modules | 8 file, tiap pulau memiliki silhouette, fabric, ornament, quiz, palette, creditIds |
| Minigame | Satu implementasi global; tidak ada minigame per pulau |
| Papua | Practice palette dan copy penolakan klaim tekstil Papua |

### 7.3 Browser gameplay dan sistem hidup

Helper: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_living_nusantara_browser.py`  
Report: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\living-nusantara-browser\browser-report.json`

| Pemeriksaan | Hasil |
| --- | --- |
| Total acceptance check | 41/41 PASS |
| Intro selesai di bawah 1.5 detik | PASS |
| AudioContext sebelum gesture | 0 |
| AudioContext setelah klik pulau | >= 1 |
| Delapan pulau dan siluet baru termuat | PASS |
| Peta latar WebP dan 3 cultural image termuat | PASS |
| Enam thread layer | PASS |
| Respons scroll header fade | PASS |
| Ripple klik | PASS |
| Bali zoom, fabric SVG, ornament SVG, kredit Enonico | PASS |
| Kuis membuka tombol mulai | PASS |
| Palet Bali baru terpropagasi ke gameplay | PASS |
| Thread miss mundur tepat dua baris | PASS |
| Thread success tiga kali teruji | PASS |
| Hasil akhir non-uniform | PASS |
| Papua practice pattern dan penolakan klaim | PASS |
| Escape zoom out dan focus kembali | PASS |
| Mobile 390x844 tanpa overflow | PASS |
| Latar disederhanakan di mobile | PASS |
| Reduced motion intro instan dan animasi thread none | PASS |
| Payload encoded awal | di bawah 2,000,000 bytes |
| Host jaringan | hanya localhost |
| Console/network error | 0 |
| File aplikasi termutasi browser | 0 |
| Screenshot terverifikasi | 10 PNG |

### 7.4 Bug yang ditemukan dan diperbaiki

- `minigameManager.js` menerima parameter `feedback` yang menimpa fungsi DOM `feedback()`, sehingga minigame thread gagal membuka dan melempar `TypeError: feedback is not a function`.
- Parameter diubah menjadi `feedbackFx`; pemanggilan di `main.js` disinkronkan.
- Setelah perbaikan, seluruh 41 pemeriksaan browser PASS dan console error kembali 0.

### 7.5 Batasan

- Kualitas estetika screenshot tetap NOT VERIFIED karena model tidak melihat piksel.
- Suara WebAudio tidak diverifikasi secara audibel; yang diuji adalah tidak ada AudioContext sebelum gesture dan tidak ada error saat gesture.
- Screen reader nyata dan perangkat sentuh fisik belum dijalankan.
- Tiga cultural SVG adalah wrapper PNG dari thumbnail Wikimedia karena rate limiting, bukan vektor murni; sudah dicatat di kredit.
- Aset batik Sekalianan adalah batik Melayu Malaysia dan diberi label demikian, bukan batik Indonesia.
- Grep case-sensitive menemukan 3 substring `Inter`, semuanya pada identifier `createInteractionFeedback`; `font-family: Inter` tidak dipakai. Grep untuk stale path lama, `transition: all`, em dash, arrow dekoratif, purple, backdrop-filter, dan glassmorphism tidak menemukan temuan di aplikasi.

---

## 8. Kain bermotif progresif — `GEDOGAN-MOTIF-20261127`

### 8.1 Unit dan syntax terkini

| Pemeriksaan | Perintah | Hasil |
| --- | --- | --- |
| Unit test | `node --test tests` | 37/37 PASS, 0 fail |
| Syntax | `node --check` untuk seluruh `.js` di `src/` | 34/34 PASS |
| Manifest tekstil | `TEXTILE_SOURCES.json` + hash WebP/sumber | 7/7 WebP cocok, 7/7 sumber ada dan hash cocok |
| Runtime mask | `motifOpacity()` dan `fabricBaseRgb` | 7/7 `runtimeBaseRgb` cocok dengan modul pulau |
| Hak | `license` pada manifest dan `ASSET_LICENSES.json` | 7/7 `UNKNOWN` |

### 8.2 Kinerja

Baseline dan after-snapshot memakai Chromium headless `HeadlessChrome/153.0.8010.12`, viewport 1440x900, DPR 2, SwiftShader/software rendering.

| Skenario | Baseline | Sesudah perbaikan |
| --- | --- | --- |
| `map_idle` rAF 2500ms | `frame@1` 151 + `renderFrame@2` 151 | `{}` |
| `game_idle` rAF 2500ms | `frame@1` 43 + `renderFrame@2` 43 | `{}` |
| `result_settled` rAF 2500ms | 43 + 43 + `result-fabric.clearRect` 43 | `renderFrame@2` 6, tanpa clearRect |
| Drag pembuka aktif | TaskDuration 2.686622s, 49 frame, 49 canvas clear | TaskDuration 1.237975s, 23 frame, 23 canvas clear, 46 drawImage |

Bukti: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_motif_baseline_results.json` dan `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_motif_after_results.json`.

### 8.3 Browser acceptance akhir

Helper: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan_motif_acceptance_20261127.py`  
Report: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\gedogan-motif-acceptance-20261127-postfix2\browser-report.json`

| Pemeriksaan | Hasil |
| --- | --- |
| Total acceptance check | 71/71 PASS, 0 FAIL, 0 bug |
| Screenshot terverifikasi | 17 |
| Console/network error normal | 0 |
| Trusted input / untrusted input | 78 / 0 |
| Tujuh WebP dimuat dan hash cocok | PASS |
| Gagal WebP + buka ulang pulau yang sama | PASS |
| Desktop dan mobile 390x844 tanpa overflow | PASS |
| Kuis mengunci mulai sampai benar | PASS |
| Swatch pregame pointer/keyboard | PASS |
| Baris ke-0 hingga shuttle penuh | PASS |
| Drag dibatalkan tidak menyisakan setengah motif | PASS |
| Warna baris sudah ditenun tidak berubah | PASS |
| Thread challenge reset dan rewind | PASS |
| Hasil akhir motif + warna + jumlah baris sama | PASS |
| Restart menginvalidasi cache kain | PASS |
| Cleanup browser/server/profile | PASS |

Dua run awal gagal karena folder evidence sudah ada dan timeout map ready; keduanya bukan kegagalan produk dan berhasil pada run `postfix2`.

### 8.4 Batasan revisi ini

- Hak dan pencipta tujuh PNG lokal tetap `UNKNOWN`. Push/publikasi dilakukan atas permintaan pemilik workspace dengan label UNKNOWN, bukan dengan klaim lisensi terverifikasi.
- Papua tetap memakai pola latihan proyek, bukan motif PNG wilayah lain.
- Penilaian estetika visual akhir memerlukan reviewer manusia; model tidak melihat screenshot pada sesi ini.
- Tidak ada uji perangkat sentuh fisik, screen reader nyata, audio audibel, atau evaluasi efektivitas belajar.
