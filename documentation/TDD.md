# TDD — Technical Design Document

Status: **VERTICAL_SLICE — bukan desain final**. Arsitektur di bawah menggambarkan kode yang ada di `../src/`, bukan arsitektur usulan di dokumen perencanaan lain.

## 1. Bentuk aplikasi

Aplikasi adalah web statis berbasis ES module. `../index.html` memuat `<script type="module" src="./src/main.js">`. Tidak ada bundler, dependency npm, backend, atau build step (`../package.json`).

```text
index.html + styles.css
        │
        ▼
     src/main.js  (orkestrasi: DOM, state, render, input, audio, minigame, hint)
        │
        ├─► config.js  (LEVELS, PALETTE, EVENT_CONFIG, TOOL_ZONES, FABRIC)
        ├─► core/       state, scoring, progression, saveManager, eventDirector
         ├─► render/     canvasRenderer, fabricRenderer, fabricTexture
        └─► systems/    uiManager, inputController, animationController, audioManager,
                        minigameManager, weavingMechanics
```

## 2. Tanggung jawab modul

Tabel 1. Modul aktual.

| Berkas | Tanggung jawab | Bergantung pada browser? |
| --- | --- | --- |
| `../src/config.js` | Konstanta level, palet, event, teks asumsi, generator pola, `TOOL_ZONES`, `FABRIC` | Tidak |
| `../src/core/state.js` | State mesin dan transisi fase, progress alat, event result | Tidak |
| `../src/core/scoring.js` | Hitung akurasi, kerapatan, kualitas, poin, rata-rata | Tidak |
| `../src/core/progression.js` | Cek unlock dan progres level | Tidak |
| `../src/core/eventDirector.js` | Pemilih event berbobot dengan batasan | Tidak |
| `../src/core/saveManager.js` | Baca/tulis `localStorage` dengan try/catch | Ya (tersedia di browser) |
| `../src/render/canvasRenderer.js` | Gambar latar statis cache, rangka, guide, alat, kain, benang lurus, hasil, dan petunjuk opsional | Ya (`CanvasRenderingContext2D`) |
| `../src/render/fabricRenderer.js` | Hitung layout kain, komposit baris + motif cache, reveal per `shuttleProgress`, animasi `beat`, ekspor `fabricLayout()` dan `FABRIC_BOUNDS` | Ya (Canvas) |
| `../src/render/fabricTexture.js` | Decode WebP sekali, mask warna latar dominan, cache canvas tekstur per URL | Ya (`Image`, Canvas) |
| `../src/systems/uiManager.js` | Update DOM layar, palet warna, stat, hasil; mengguard elemen `assumption-note` | Ya (DOM) |
| `../src/systems/inputController.js` | Pointer drag pada kanvas memakai `getActiveTool()`; fallback keyboard Spasi/Enter dan `R` | Ya (DOM/window) |
| `../src/systems/animationController.js` | Interpolasi `shed`, `opener`, `shuttle`, `pusher`, `beat` | Tidak |
| `../src/systems/audioManager.js` | Oscillator WebAudio sintetis | Ya (`AudioContext`) |
| `../src/systems/minigameManager.js` | Overlay dan logika `rhythm`/`tension` | Ya (DOM/requestAnimationFrame) |
| `../src/systems/weavingMechanics.js` | Guard fase, `getActiveTool()`, `getInstruction()`, presisi drag | Tidak |

Aturan yang teramati: `core/` tidak mengimpor UI atau renderer; `render/` hanya membaca state; `main.js` menjadi satu-satunya orkestrator. `getActiveTool()` dipakai bersama oleh input dan render sehingga alat yang aktif selalu mengikuti fase. Mode petunjuk dikelola di `main.js`, bukan di state mesin.

## 3. Model state

`createInitialState(levelId)` di `../src/core/state.js` menghasilkan:

| Field | Arti ringkas |
| --- | --- |
| `phase` | `ready`, `shed-open`, atau `weft-inserted` |
| `shedOpen` | Status logika/visual celah benang |
| `openerProgress` | Progress tarik kayu pembuka 0–1, ditulis saat drag dan saat `openShed()` |
| `shuttleProgress` | Progress seret pembawa benang 0–1 |
| `beatProgress` | Progress tekan penekan benang 0–1, dipakai sebagai `timing` saat `beatWeft()` |
| `rows` | Daftar baris kain: `index`, `colorIndex`, `precision`, `density`, `timestamp` |
| `selectedColorIndex` | Indeks warna aktif dari `PALETTE` |
| `pendingWeft` | Benang warna yang belum ditekan: `colorIndex`, `precision` |
| `score` | `total`, `qualitySum`, `accuracySum`, `quality`, `accuracy`, `evaluatedRows`, `eventBonus`, `mistakes`, `lastQuality`, `lastAccuracy` |
| `combo`, `rowsSinceEvent`, `lastEventId`, `consecutiveEvents`, `eventHistory` | Kontrol event dan umpan balik |
| `startedAt`, `completedAt` | Penanda waktu sesi |

`completedAt` disiapkan di state awal tetapi tidak diisi oleh kode yang ada. Mode petunjuk tidak disimpan di state; nilainya berasal dari `hintForced` dan kondisi level/baris di `main.js`.

## 4. Mesin fase dan input langsung

`getActiveTool(state)` di `../src/systems/weavingMechanics.js` memetakan fase ke satu alat:

| Fase | Alat aktif | Zona (`TOOL_ZONES`) | Arah | Lepas sukses | Transisi |
| --- | --- | --- | --- | --- | --- |
| `ready` | `opener` | `x1:170, x2:1110, y1:250, y2:450`; garis target `y:410` | ke bawah | `progress >= 0,85` | `openShed(state, value)` → `shed-open` |
| `shed-open` | `shuttle` | `x1:190, x2:1090, y1:280, y2:480`; `start:200`, `end:1060`, `centerY:360`, `radius:70`, `release:0,90`; lingkaran target di ujung kanan | ke kanan dari tepi kiri ke tepi kanan alat | `progress >= 0,90` | `insertWeft(state, precisionFromProgress(value))` → `weft-inserted` |
| `weft-inserted` | `pusher` | `x1:600, x2:820, y1:150, y2:350`; garis target `y:330` | ke bawah | `progress >= 0,85` | `beatWeft(state, value)` → `ready` |

`getInstruction(state)` menghasilkan tiga teks pendek: **Tarik kayu pembuka.**, **Seret pembawa benang ke ujung kanan.**, dan **Tekan papan pemadat.** Teks ini ditulis ke `#instruction` oleh `uiManager.js` dan dipakai `drawHint()` hanya saat petunjuk kanvas hidup. Saat pembawa benang aktif, `drawHint()` juga menampilkan teks ringkas **Seret dari kiri ke kanan**.

`TOOL_ZONES` juga menyimpan titik awal dan akhir untuk menghitung progress: `opener` `250→410` (sumbu y), `shuttle` `200→1060` (sumbu x), `pusher` `170→330` (sumbu y). Koordinat adalah koordinat logis kanvas 1280×720 (`../src/config.js`).

Alur pointer di `../src/systems/inputController.js`:

1. `pointerdown`: jika tidak diblokir minigame, ambil `handlers.getActiveTool()`. Drag diterima hanya jika pointer berada di zona alat aktif.
2. `pointermove`: hitung progress 0–1 dan simpan lewat `onToolProgress(tool, value)`.
3. `pointerup` / `pointercancel`: `onToolRelease(tool, value)` memutuskan sukses atau batal.
4. Jika gagal, progress alat dikembalikan ke 0 dan suara `error` diputar (`../src/main.js`).

Fallback keyboard:

| Kunci | Fungsi | Nilai yang dipakai |
| --- | --- | --- |
| Spasi / Enter | `onPrimary()` menjalankan gerakan fase saat ini | `opener = 1`, `shuttle = 0,95`, `pusher = 0,95` |
| `R` | `onRestart()` saat layar game terlihat | Mulai ulang level |

Tidak ada tombol tampilan untuk gerakan kayu pembuka, pembawa benang, atau penekanan papan. Tombol lingkaran di panel **Warna Benang** tetap ada sebagai pilihan warna (`renderPalette()` di `../src/systems/uiManager.js`).

Test `beat is ignored before weft insertion` membuktikan transisi `beatWeft` tanpa benang tertunda tidak mengubah state. Test `each phase points to one direct-control tool` membuktikan pemetaan fase ke alat (`../tests/logic.test.mjs`).

## 5. Presisi, timing, dan skor

- `precisionFromProgress(progress)` memetakan progress seret pembawa benang ke presisi minimal 0,35 (`../src/systems/weavingMechanics.js`).
- Fallback Spasi/Enter memakai presisi `0,95` (`doInsertWeft()` di `../src/main.js`).
- `doBeat(timing)` menerima `timing` dari progress penekan benang saat dilepas, atau `0,95` dari fallback. Tidak ada pengukuran waktu elapsed pada versi ini.
- `density = 0,55 + 0,45 × timing` (`../src/core/state.js`).
- `calculateRowScore()` (`../src/core/scoring.js`):

```text
accuracy = round(precision × 100)
quality  = round((precision × 0,6 + density × 0,4) × 100)
points   = quality + round(density × 20)
```

- `combo` naik jika `lastQuality >= 75`, jika tidak direset ke 0.

## 6. Event director

`EVENT_CONFIG` di `../src/config.js`:

| Parameter | Nilai | Arti |
| --- | ---: | --- |
| `minProgressRows` | 2 | Minimal baris sebelum event bisa dipilih |
| `cooldownRows` | 2 | Minimal baris sejak event terakhir |
| `maxConsecutive` | 1 | Batas event berturut-turut |
| `enabled` | `rhythm`, `tension` | Hanya dua yang benar-benar dipakai |
| `weights` | 25, 20, 20, 15, 10, 10 | Bobot untuk enam entri konfigurasi |

`selectEvent()` juga menghindari mengulang `lastEventId` jika masih ada kandidat lain. Tiga skenario ini diuji di `../tests/logic.test.mjs`.

`beatWeft()` mereset `consecutiveEvents` menjadi 0 pada setiap baris selesai, lalu `applyEventResult()` menaikkannya menjadi 1. Dengan `maxConsecutive = 1`, event kedua tanpa baris baru ditolak; perilaku ini diuji di `../tests/logic.test.mjs`.

## 7. Render, mode petunjuk, dan animasi

- `resizeCanvas()` menyesuaikan `canvas.width/height` dengan `devicePixelRatio` maksimal 2, lalu `ctx.setTransform()` (`../src/main.js`).
- `renderScene()` mengambil `active = getActiveTool(state)` dan `hint = Boolean(options.hint)`, lalu menggambar latar, rangka, guide, kayu pembuka, kain, benang lurus, pembawa benang, dan penekan benang. `drawHint()` dipanggil hanya jika `hint === true` (`../src/render/canvasRenderer.js`).
- Alat aktif dibedakan oleh `setToolStyle()`: alpha `1` dan garis 5 px saat aktif, alpha `0,42` dan garis 2 px saat tidak aktif. Tidak ada penanda permanen di kanvas.
- `drawGuide(ctx, tool, hint)` memakai garis putus-putus hijau. Alpha `0,26` dan garis 2 px saat petunjuk mati; alpha `0,7` dan garis 3 px saat petunjuk hidup. Target kayu pembuka dan penekan benang berupa garis. Untuk pembawa benang, `drawGuide()` menggambar garis penuh dari `start` ke `end` dan lingkaran target di ujung kanan.
- `drawHint(ctx, state, tool)` menggambar teks `getInstruction(state)`, petunjuk gerakan ringkas, dan catatan bahwa petunjuk otomatis hanya muncul pada baris pertama serta tombol `?` dapat menyalakannya kembali. Fungsi ini tidak dipanggil saat mode petunjuk mati.
- `hintEnabled()` di `../src/main.js`:
  1. mengembalikan `hintForced` bila tidak `null`,
  2. mengembalikan `true` bila `state.levelId === 1 && state.rows.length === 0`,
  3. mengembalikan `false` pada kondisi lain.
- Handler `btn-hint` menetapkan `hintForced = !hintEnabled()`. `updateHintButton()` menulis `aria-pressed` dan judul tombol. `startLevel()` mereset `hintForced = null`.
- `renderGame()` di `uiManager.js` tetap menulis instruksi ke `#instruction` dan memperbarui `aria-label` kanvas terlepas dari mode petunjuk. Elemen `assumption-note` diakses melalui guard `if (assumption)` karena sudah tidak ada di HTML.

### 7.1 Layout kain

`../src/config.js` mendefinisikan `FABRIC` dengan field `x`, `width`, `top`, dan `bottom`. Nilai `x = 260`, `top = 336`, dan `bottom = 560`; field `width` dibaca langsung dari konstanta tersebut.

`fabricLayout(state)` (`../src/render/fabricRenderer.js`):

```text
targetRows = getLevel(state.levelId).targetRows
rowHeight  = (FABRIC.bottom - FABRIC.top) / max(6, targetRows)
return { ...FABRIC, rowHeight, targetRows }
```

Modul ini mengekspor `FABRIC_BOUNDS = FABRIC`. `drawWovenCloth()` membangun komposit kain sekali per kombinasi `rows`, `texture`, `levelId`, dan `threadPalette`, lalu menggambar ulang komposit tersebut setiap frame. `drawFabric()` menambahkan baris pending yang dipotong sesuai `pendingFabricWidth(state)`: 0 di `ready`, 0–1 saat `shuttleProgress`, dan 1 di `weft-inserted`. Garis pemisah `WARP_COUNT - 1` dan tepian kayu tetap digambar di atas kain.

### 7.2 Animasi penekanan

- `pulseBeat(animation)` menetapkan `beat = 1` saat `doBeat()` berhasil.
- `tickAnimations()` mendekati `beat` ke `0` dengan kecepatan `3,2` per detik.
- `drawFabric()` membatasi nilai `beat` ke `0–1`, lalu menerapkannya hanya pada baris terakhir:
  - `y = top + index × rowHeight - beat × 9`,
  - `height = max(4, rowHeight × (1 - 0,26 × beat) + sin(beat × π) × 2)`,
  - garis luar putih muncul saat `beat > 0,05`.
- Garis tekan merah digambar di `top + rows.length × rowHeight` dengan alpha `0,35 × beat` bila ada baris dan `beat > 0,05`.
- `frame()` menjadwalkan frame lanjutan hanya ketika ada gerakan aktif, preview, gesture, atau reveal hasil. Saat idle, layar tersembunyi, atau tab tidak aktif, tidak ada rAF yang dijadwalkan; perubahan state memanggil `requestFrame()` sekali (`../src/main.js`, `../src/systems/culturalBackground.js`).

## 8. Penyimpanan

| Kunci | Isi | Default |
| --- | --- | --- |
| `gedogan.settings.v1` | `{ muted, volume }` | `{ muted: false, volume: 0.5 }` |
| `gedogan.progress.v1` | `{ completedLevels, unlockedLevel }` | `{ completedLevels: [], unlockedLevel: 1 }` |

`safeGet()`/`safeSet()` menangani absence atau kegagalan `localStorage` dengan mengembalikan null/false. `loadSettings()` dan `loadProgress()` menormalisasi hasil parse: `volume` clamp ke `[0,1]`, `completedLevels` difilter ke integer, dan `unlockedLevel` dibatasi minimal 1.

## 9. Audio

`createAudioManager()` membuat `AudioContext` hanya saat tidak `muted`. Pola yang ada: `click`, `shed`, `weft`, `beat`, `success`, `error`. Semua berupa oscillator + gain envelope; tidak ada file audio. Suara `error` dipakai ketika drag dilepas di bawah ambang. Audio belum diuji secara auditori.

## 10. Keputusan teknis yang teramati

1. ES module native dipilih; tidak ada transpilasi.
2. Logika murni dipisahkan ke `core/` agar dapat diuji Node tanpa DOM.
3. Interaksi utama memakai direct manipulation pada kanvas; `TOOL_ZONES` menjadi satu sumber koordinat untuk input dan guide visual.
4. `getActiveTool()` dipakai bersama oleh input dan render; fase menentukan satu alat aktif.
5. Spasi/Enter menjadi fallback keyboard tanpa tombol tampilan.
6. Tombol warna tetap dipertahankan sebagai pemilih warna, bukan pengganti gerakan.
7. Visual dibuat prosedural agar tidak bergantung pada aset eksternal.
8. Self-explanatory overlay dihapus; petunjuk kanvas menjadi status opsional yang dikelola di `main.js`.
9. Area kain dipusatkan lewat konstanta `FABRIC`, dengan layout dan batas diekspor dari `fabricRenderer.js`.
10. Progres lokal memakai `localStorage`, bukan akun/backend.
11. Dua minigame diimplementasikan; sisanya hanya konfigurasi.
12. Motif tekstil dipasok sebagai WebP turunan berukuran terkontrol, bukan PNG sumber utuh; decode dan mask piksel terjadi sekali di luar loop gambar.
13. Komposit kain di-cache dan diinvalidasi hanya saat `rows`, `texture`, `levelId`, atau palet berubah; `shuttleProgress` memotong komposit yang sama sehingga motif tumbuh tanpa menggambar ulang seluruh tekstur tiap frame.
14. `requestAnimationFrame` bersifat event-driven agar peta/game idle, hasil stabil, dan tab tersembunyi tidak membuang frame.
15. Hak tekstil tetap `UNKNOWN`; `sourceBaseRgb` dan `runtimeBaseRgb` dipisah agar trail data tidak menyamarkan perubahan warna akibat resize/encode.

## 11. Belum ada secara teknis

- Backend/API/database, autentikasi, sinkronisasi, dan telemetri.
- Dependency npm, lockfile, build pipeline, dan deployment config.
- Uji perangkat sentuh fisik, screen reader nyata, audio audibel, matriks browser lintas-vendor, dan evaluasi efektivitas belajar.
- Verifikasi visual estetika oleh manusia; Chromium 1440x900/390x844 dan reduced-motion sudah diuji secara otomatis, tetapi model tidak melihat screenshot.
- Verifikasi hak/pencipta tujuh PNG tekstil dan sistem content repository, asset pipeline, serta locale.
- Perbaikan untuk batasan yang tercantum di `./BUG_REPORT.md`.
