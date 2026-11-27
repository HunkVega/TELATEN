# MECHANICS — GEDOGAN: THE ART OF WEAVING

Status: **WEAVE_CORE_STILL_VALID** — mekanik tiga gerakan di bawah tidak berubah. Untuk alur peta, kuis, palet kain, dan minigame benang, lihat `DESIGN.md` section 13 dan `UIUX.md` section 8.

## 1. Siklus menenun

Tabel 1. Siklus satu baris kain.

| Langkah | Fase masuk | Alat / aksi | Fungsi | Guard | Fase keluar | Perubahan state |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `ready` | Tarik kayu pembuka | `openShed(progress)` | `phase === 'ready'` | `shed-open` | `shedOpen = true`, `openerProgress = progress`, `shuttleProgress = 0` |
| 2 | `shed-open` | Seret pembawa benang dari tepi kiri ke tepi kanan alat | `insertWeft(precision)` | `phase === 'shed-open'` | `weft-inserted` | `shuttleProgress = 1`, `pendingWeft = { colorIndex, precision }` |
| 3 | `weft-inserted` | Tekan penekan benang | `beatWeft(timing)` | `phase === 'weft-inserted'` && `pendingWeft` | `ready` | `rows` +1, `beatProgress = timing`, skor diperbarui, `combo`, `rowsSinceEvent` +1 |

Sumber: `../src/core/state.js`, `../src/systems/weavingMechanics.js`, `../src/main.js`. Test: `../tests/logic.test.mjs`.

Instruksi yang dipakai UI mengikuti fase:

| Fase | Teks dari `getInstruction(state)` |
| --- | --- |
| `ready` | **Tarik kayu pembuka.** |
| `shed-open` | **Seret pembawa benang ke ujung kanan.** |
| `weft-inserted` | **Tekan papan pemadat.** |

Teks ini ditulis ke header oleh `renderGame()` dan dipakai sebagai teks bantuan kanvas hanya saat mode petunjuk hidup (`../src/systems/uiManager.js`, `../src/render/canvasRenderer.js`).

## 2. Input

Tabel 2. Pemetaan input.

| Input | Fungsi | Catatan |
| --- | --- | --- |
| Tarik kayu pembuka di kanvas | `onToolProgress('opener')` → `onToolRelease('opener')` → `doOpenShed()` | Zona `opener`; lepas dengan progress `>= 0,85` |
| Seret pembawa benang di kanvas | `onToolProgress('shuttle')` → `onToolRelease('shuttle')` → `doInsertWeft()` | Zona `shuttle`; lepas dengan progress `>= 0,90` |
| Tekan penekan benang di kanvas | `onToolProgress('pusher')` → `onToolRelease('pusher')` → `doBeat()` | Zona `pusher`; lepas dengan progress `>= 0,85` |
| Spasi / Enter | `onPrimary()` | Fallback keyboard; menjalankan gerakan sesuai fase tanpa tombol tampilan |
| `R` | `onRestart()` | Hanya saat layar game terlihat |
| Tombol **Ulangi** / **Menu** | Restart / kembali ke menu | `minigames.stop()` saat ke menu |
| Tombol `?` (`btn-hint`) | Membalik mode petunjuk kanvas | `aria-pressed` mengikuti status; tidak memengaruhi fase |
| Lingkaran warna di panel **Warna Benang** | `selectColor(index)` | Pilihan warna benang, **bukan tombol langkah** |

`handlers.getActiveTool()` menentukan alat yang boleh diseret. Pointer diterima hanya jika berada di zona alat aktif dan minigame tidak aktif. Saat minigame aktif, `isBlocked()` mencegah drag dan keyboard game (`../src/main.js`, `../src/systems/inputController.js`).

Tabel 3. `TOOL_ZONES` di `../src/config.js` (koordinat logis 1280×720).

| Alat | x1 | x2 | y1 | y2 | start | end | Arah |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `opener` | 170 | 1110 | 250 | 450 | 250 | 410 | y ke bawah |
| `shuttle` | 190 | 1090 | 280 | 480 | 200 | 1060 | x ke kanan |
| `pusher` | 600 | 820 | 150 | 350 | 170 | 330 | y ke bawah |

Progress dihitung dari `start` ke `end` lalu dibatasi 0–1. Untuk pembawa benang, posisi tengah dan `centerY` adalah `360`, `radius` target `70`, dan ambang lepas `release = 0,90`. `drawGuide()` menggambar garis penuh dari `start = 200` ke `end = 1060` serta lingkaran target di ujung kanan, sehingga jalur pembawa benang melintang dari tepi kiri sampai tepi kanan alat. Jika gagal mencapai ambang, `manual` direset, progress state alat menjadi 0, dan suara `error` diputar.

Nilai fallback Spasi/Enter: kayu pembuka `1`, pembawa benang `0,95`, penekan benang `0,95` (`onPrimary()` di `../src/main.js`).

## 3. Presisi, timing, dan skor

### 3.1 Presisi pembawa benang

```text
precisionFromProgress(p) = max(0,35, 1 - |p - 1| × 0,65)
```

Drag yang dilepas di `p = 1` menghasilkan presisi 1. Fallback Spasi/Enter memakai `0,95`. Sumber: `../src/systems/weavingMechanics.js`, `../src/main.js`.

### 3.2 Timing penekan benang

`doBeat(timing)` menerima progress penekan benang saat dilepas, atau `0,95` dari fallback keyboard. Nilai ini langsung dipakai sebagai `timing` oleh `beatWeft()`.

```text
density = 0,55 + 0,45 × timing
```

Pada versi ini tidak ada pengukuran waktu elapsed. Sumber: `../src/main.js`, `../src/core/state.js`.

### 3.3 Skor baris

`calculateRowScore()` di `../src/core/scoring.js`:

```text
accuracy = round(precision × 100)
quality  = round((precision × 0,6 + density × 0,4) × 100)
points   = quality + round(density × 20)
```

Contoh yang diuji: `precision = 1`, `density = 1` → `{ accuracy: 100, quality: 100, points: 120 }`.

`updateScore()` menjaga rata-rata `quality` dan `accuracy`, menambah `points` ke `total`, dan menyimpan `lastQuality` serta `lastAccuracy`. `combo` bertambah jika `lastQuality >= 75`, jika tidak kembali ke 0.

## 4. Warna dan pola

Tabel 4. Palet (`../src/config.js`).

| Indeks | Label | Hex |
| ---: | --- | --- |
| 0 | Merah | `#b23a2b` |
| 1 | Kuning | `#d99b28` |
| 2 | Hijau | `#2e6f5e` |
| 3 | Biru | `#3d5a80` |
| 4 | Ungu | `#8c4a8c` |
| 5 | Putih | `#e6dfd1` |

Tombol lingkaran warna dibuat oleh `renderPalette()` di `../src/systems/uiManager.js`. Tombol ini hanya memilih warna benang berikutnya; tidak ada tombol tampilan untuk menggantikan tiga gerakan di kanvas. Panel samping game hanya berisi palet ini. Daftar istilah alat tetap ada di layar khusus menu.

Tabel 5. Generator pola `expectedWeftColor(rowIndex, pattern)`.

| Pola | Aturan | Contoh indeks warna untuk baris 0,1,2,3 |
| --- | --- | --- |
| `stripe-2` | `floor(row / 2) % 6` | 0, 0, 1, 1 |
| `stripe-3` | `floor(row / 3) % 6` | 0, 0, 0, 1 |
| `checker` | genap → 0, ganjil → 3 | 0, 3, 0, 3 |
| `chevron` | `row % 4 < 2` → 1, selainnya → 2 | 1, 1, 2, 2 |

Batasan penting: fungsi ini hanya diuji sebagai generator deterministik di `../tests/logic.test.mjs`. `../src/main.js` tidak mengimpornya, jadi **pola belum dinilai saat pemain memilih warna**. Skor saat ini hanya bergantung pada presisi dan timing.

## 5. Mode petunjuk

| Kondisi | Nilai `hintEnabled()` | Sumber |
| --- | --- | --- |
| `hintForced` tidak null | Memakai nilai paksaan tombol `?` | `../src/main.js` |
| `levelId === 1` dan `rows.length === 0` | `true` | `../src/main.js` |
| Kondisi lain | `false` | `../src/main.js` |

Handler `btn-hint` menulis `hintForced = !hintEnabled()`, lalu `updateHintButton()` menyetel `aria-pressed` dan judul tombol. `startLevel()` mengembalikan `hintForced` ke `null` saat level dimulai ulang.

Pada render, `renderScene(ctx, state, animation, { hint: hintEnabled() })`:

- `drawGuide()` tetap dipanggil dengan alpha `0,26` dan garis 2 px saat petunjuk mati; alpha `0,7` dan garis 3 px saat petunjuk hidup.
- `drawHint()` hanya dipanggil saat `hint === true`.
- Header instruksi tetap diperbarui oleh `renderGame()` tanpa memedulikan mode petunjuk.

Ini menggantikan tampilan self-explanatory permanen pada kanvas versi sebelumnya.

## 6. Layout dan animasi kain

Konstanta `FABRIC` di `../src/config.js`:

| Field | Nilai |
| --- | ---: |
| `x` | 260 |
| `width` | Sesuai field `width` pada `FABRIC` |
| `top` | 336 |
| `bottom` | 560 |

`fabricLayout(state)` mengambil `targetRows` dari level aktif dan menghitung:

```text
rowHeight = min(30, (bottom - top) / max(6, targetRows))
```

Fungsi ini mengembalikan `{ ...FABRIC, rowHeight, targetRows }`. `fabricRenderer.js` juga mengekspor `FABRIC_BOUNDS` sebagai alias area kain. `drawFabric()` menggambar maksimal `targetRows` baris pertama dari `state.rows`.

Animasi penekanan memakai `animation.beat`:

1. `doBeat()` memanggil `pulseBeat(animation)` yang menetapkan `beat = 1`.
2. `tickAnimations()` mendekati `beat` ke `0` dengan kecepatan `3,2` per detik.
3. `drawFabric()` membatasi `beat` ke rentang `0–1`, lalu pada baris terakhir:
   - posisi y dikurangi `beat × 9` piksel,
   - tinggi dikalikan `(1 - 0,26 × beat)` dengan tambahan lengkung kecil `sin(beat × π) × 2`,
   - garis luar putih muncul saat `beat > 0,05`.
4. Jika ada baris dan `beat > 0,05`, garis tekan merah digambar di `top + rows.length × rowHeight` dengan alpha `0,35 × beat`.

Umpan balik ini tidak mengubah jumlah baris; baris baru tetap ditambahkan sekali per siklus oleh `beatWeft()`.

## 7. Minigame aktif

Tabel 6. Aturan dua minigame yang benar-benar diimplementasikan.

| Minigame | Durasi / putaran | Zona | Penilaian | Bonus | Sukses |
| --- | --- | --- | --- | --- | --- |
| `rhythm` | 3 putaran, marker 1500 ms per putaran | Pusat target `0,72` | Error `≤0,06` = Perfect; `≤0,14` = Good; selainnya Miss | `perfect×30 + good×15` | `hits >= 2` |
| `tension` | 3000 ms | Ketegangan `0,55–0,75` | Akumulasi waktu dalam zona | `round(ratio × 40)` | `ratio >= 0,5` |

Sumber: `../src/systems/minigameManager.js`. `rhythm` menerima klik pada container atau Space; `tension` menerima pointer/tahan pada tombol atau Space.

Empat event lain (`patternMemory`, `shuttlePrecision`, `threadRepair`, `motifChallenge`) hanya memiliki bobot di `EVENT_CONFIG`, tidak ada implementasi UI. Lihat `./GDD.md` dan `./BUG_REPORT.md`.

## 8. Event director

`selectEvent(state)` (`../src/core/eventDirector.js`) menolak event jika:

1. `state.rows.length < minProgressRows` (2),
2. `state.rowsSinceEvent < cooldownRows` (2),
3. `state.consecutiveEvents >= maxConsecutive` (1),
4. tidak ada kandidat aktif dengan bobot > 0.

Jika ada lebih dari satu kandidat, `lastEventId` disingkirkan dari kandidat agar tidak berulang. Pemilihan akhir bersifat weighted random.

Empat kasus diuji: menunggu progres minimum, menghormati cooldown, menghindari pengulangan event terakhir, dan menolak event kedua tanpa baris baru (`../tests/logic.test.mjs`).

`beatWeft()` mereset `consecutiveEvents` menjadi 0 setiap kali satu baris selesai; `applyEventResult()` menaikkannya. Dengan `maxConsecutive = 1`, event tidak dapat muncul dua kali tanpa siklus menenun di antaranya.

## 9. Progresi

- Target baris per level berasal dari `LEVELS` (`../src/config.js`).
- `completionPercent()` menghitung `rows / targetRows` dibatasi 100%.
- `evaluateCompletion()` mengembalikan `completed`, `nextLevelId`, dan `unlockedLevels`.
- Hanya transisi level 1 → 2 yang dibuktikan oleh test otomatis.

## 10. Mekanik yang belum ada

- Penilaian motif/warna terhadap pola.
- Efek ketegangan pada kualitas kain di luar minigame `tension`.
- Sistem stamina, sumber daya benang, perbaikan benang, memori pola, atau tantangan motif.
- Adaptive difficulty berbasis data pemain.
- Telemetri, statistik sesi, dan evaluasi hasil belajar.
- Empat minigame berbobot selain `rhythm` dan `tension`.
- Uji drag, sentuh, dan audio di browser nyata.
- Verifikasi visual untuk mode petunjuk dan animasi kain di browser nyata.
