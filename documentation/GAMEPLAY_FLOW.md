# GAMEPLAY_FLOW — GEDOGAN: THE ART OF WEAVING

Status: **SUPERSEDED_BY_PETA_TENUN_NUSANTARA** — blok diagram lama masih berguna untuk fase menenun, tetapi alur masuk sekarang `peta -> pulau -> kuis -> palet -> menenun`. Lihat `DESIGN.md` section 13 dan `UIUX.md` section 8.

## 1. Peta alur utama

```text
[Menu: screen-menu]
   ├─ Mulai Menenun → startLevel(progress.unlockedLevel || 1)
   ├─ Pilih level → startLevel(id) jika terbuka
   ├─ Cara Bermain → screen-help → Tutup → Menu
   └─ Nama Alat → screen-encyclopedia → Tutup → Menu

[Game: screen-game]
   ready
     │ Tarik kayu pembuka ke bawah sampai garis (≥ 0,85)
     │ atau Spasi/Enter sebagai fallback
     ▼
   shed-open
      │ Seret pembawa benang dari tepi kiri ke ujung kanan (≥ 0,90)
     │ atau Spasi/Enter sebagai fallback
     ▼
   weft-inserted
     │ Tekan penekan benang ke bawah sampai garis (≥ 0,85)
     │ atau Spasi/Enter sebagai fallback
     ▼
   ready + 1 baris kain
     ├─ target tercapai → finishSession() → screen-result
     └─ belum target → maybeTriggerEvent() → overlay minigame (opsional)

[Hasil: screen-result]
   ├─ Level Berikutnya → startLevel(levelId + 1)
   └─ Kembali ke Menu → screen-menu
```

Sumber: `../src/main.js`, `../src/systems/weavingMechanics.js`, `../src/systems/inputController.js`, `../src/render/canvasRenderer.js`, `../index.html`.

## 2. Langkah pemain

Tabel 1. Interaksi per fase.

| Fase | Instruksi di header | Aksi utama | Fallback | Hasil |
| --- | --- | --- | --- | --- |
| `ready` | **Tarik kayu pembuka.** | Tarik kayu pembuka di zona `opener`; lepas di garis | Spasi atau Enter | Celah benang terbuka; pembawa benang jadi alat aktif |
| `shed-open` | **Seret pembawa benang ke ujung kanan.** | Seret pembawa benang dari tepi kiri sampai tepi kanan alat di zona `shuttle`; lepas di lingkaran target | Spasi atau Enter | Benang warna tertunda; penekan benang jadi alat aktif |
| `weft-inserted` | **Tekan papan pemadat.** | Tekan penekan benang di zona `pusher`; lepas di garis | Spasi atau Enter | Kain bertambah 1 baris; skor dan kerapatan diperbarui; kembali ke `ready` |

Instruksi header berasal dari `getInstruction()` (`../src/systems/weavingMechanics.js`) dan selalu diperbarui oleh `renderGame()` (`../src/systems/uiManager.js`). Kanvas tidak memuat teks penjelas permanen, penanda arah permanen, atau penanda alat aktif permanen. Target garis/lingkaran tetap digambar oleh `drawGuide()`: sangat halus saat petunjuk mati dan lebih jelas saat petunjuk hidup (`../src/render/canvasRenderer.js`).

`R` atau tombol **Ulangi** memulai ulang level saat berada di layar game (`../src/main.js`). Tombol **Menu** kembali ke menu dan menghentikan minigame aktif.

## 3. Mode petunjuk

| Kondisi | Status petunjuk kanvas | Sumber |
| --- | --- | --- |
| Awal level 1, belum ada baris | Otomatis hidup | `hintEnabled()` di `../src/main.js` |
| Level lain atau sudah ada baris | Mati secara default | `hintEnabled()` di `../src/main.js` |
| Tombol `?` ditekan | Status dibalik lewat `hintForced` | Handler `btn-hint` di `../src/main.js` |
| Mulai ulang level | Kembali ke kondisi otomatis | `startLevel()` di `../src/main.js` |

Status tombol tercatat pada atribut `aria-pressed` (`../index.html`), dan warna tombol mengikuti status tersebut (`../styles.css`). Saat hidup, `renderScene()` menerima `{ hint: true }` dan memanggil `drawHint()`; saat mati, fungsi itu tidak dipanggil, tetapi `drawGuide()` tetap dijalankan dengan intensitas rendah.

## 4. Tiga zona direct manipulation

`TOOL_ZONES` di `../src/config.js` menentukan di mana pointer boleh mulai menarik dan di mana target berada. Koordinat memakai kanvas logis 1280×720.

Tabel 2. Zona dan perhitungan progress.

| Alat | Zona pointer (x1–x2, y1–y2) | Awal → akhir | Arah | Progress |
| --- | --- | --- | --- | --- |
| Kayu pembuka | 170–1110, 250–450 | y 250 → 410 | bawah | `(y - 250) / 160` |
| Pembawa benang | 190–1090, 280–480 | x 200 → 1060 | kanan | `(x - 200) / 860` |
| Penekan benang | 600–820, 150–350 | y 170 → 330 | bawah | `(y - 170) / 160` |

Nilai progress dibatasi 0–1. Jika dilepas di bawah ambang, alat kembali ke posisi awal, state progress alat menjadi 0, dan suara `error` diputar. Jika dilepas di atas ambang:

- Kayu pembuka memanggil `openShed(state, value)`.
- Pembawa benang memanggil `insertWeft(state, precisionFromProgress(value))`.
- Penekan benang memanggil `beatWeft(state, value)`, lalu `pulseBeat(animation)` menghidupkan animasi kain.

Input pointer ditolak saat minigame aktif. Fallback Spasi/Enter memakai nilai tetap `1`, `0,95`, dan `0,95` berturut-turut (`../src/main.js`).

## 5. Kain dan penekanan

Layout kain memakai `FABRIC` di `../src/config.js`: `x = 260`, `top = 336`, `bottom = 560`, dan field `width` dibaca dari konstanta tersebut. `fabricLayout(state)` menghitung tinggi baris dari target level; `drawFabric()` menggambar baris di dalam area tersebut.

Saat `animation.beat` bernilai tinggi, baris terakhir bergeser sejauh `beat × 9` piksel pada sumbu y dan tingginya menyusut. Garis tekan merah tampil di bawah kumpulan baris. Nilai `beat` didekati ke 0 setiap frame oleh `tickAnimations()`, sehingga efeknya stabil kembali (`../src/systems/animationController.js`).

## 6. Minigame

Setelah penekan benang dilepas dan sebelum target selesai, `maybeTriggerEvent()` memanggil `selectEvent(state)`. Jika event termasuk `rhythm` atau `tension`, overlay ditampilkan dan seluruh input game diblokir oleh `minigames.isActive()` (`../src/main.js`).

```text
Penekan benang dilepas
   └─ evaluateCompletion()
        ├─ completed → finishSession(), tidak ada event
        └─ belum → selectEvent()
             ├─ null → lanjut menenun
             └─ rhythm/tension → overlay
                    └─ onFinish(result)
                         ├─ applyEventResult(bonus, success)
                         ├─ hide overlay
                         └─ lanjut menenun
```

Detail aturan minigame: `./MECHANICS.md`.

## 7. Selesai dan progresi

- `evaluateCompletion()` membandingkan `state.rows.length` dengan `targetRows` level aktif (`../src/core/progression.js`).
- Jika selesai, `finishSession()` menyimpan level yang **diselesaikan** ke `completedLevels`, memperbarui `unlockedLevel` ke level berikutnya, menyimpan progres, memutar suara `success`, lalu menampilkan hasil.
- Tombol **Level Berikutnya** diambil dari `getLevel(state.levelId + 1)`. Karena `getLevel()` jatuh ke level 1 untuk ID di luar daftar, perilaku tombol pada level terakhir perlu dicatat sebagai batasan (`./BUG_REPORT.md`).
- Test `level 1 completion unlocks level 2` membuktikan hanya transisi level 1 → 2 (`../tests/logic.test.mjs`).

## 8. Layar bantuan dan nama alat

- **Cara Bermain** berisi empat langkah: tarik kayu pembuka, seret pembawa benang, tekan penekan benang, lalu ulangi untuk menambah baris kain (`../index.html`). Teks langkah 2 di `../index.html` adalah **Seret pembawa benang dari tepi kiri sampai tepi kanan alat.**
- **Nama Alat** berisi Gedog/Gendong, benang lurus, benang warna, celah benang, kayu pembuka, pembawa benang, penekan benang, dan variasi istilah (`../index.html`). Layar ini hanya dibuka dari menu.
- Keduanya kembali ke menu melalui tombol **Tutup**.

## 9. Pengaturan

Di menu, checkbox **Matikan suara** dan slider **Volume** langsung memperbarui `audio`, `settingsState`, dan `saveSettings()` (`../src/main.js`). Tidak ada uji browser untuk kontrol ini.

## 10. Batasan alur

- Belum ada uji browser atau sentuh untuk drag di kanvas; zona dan ambang dibaca dari kode dan diuji hanya pada level state/logika di Node.
- Belum ada uji audio nyata untuk suara sukses dan `error`.
- Tombol lingkaran warna tetap ada sebagai pilihan warna, bukan tombol langkah.
- Panel samping game hanya berisi **Warna Benang**. Layar game tidak menyediakan daftar istilah alat.
- Hanya dua minigame yang benar-benar dapat dimulai; empat lainnya tidak aktif.
- Belum ada konfirmasi keluar saat minigame aktif; tombol **Menu** memanggil `minigames.stop()`.
- Belum ada animasi transisi antar layar selain perubahan kelas `hidden`, progress bar CSS, dan animasi kain saat penekanan.
- Tidak ada alur edukatif tambahan seperti kuis, peta, atau katalog.
- Perilaku multi-event dalam satu sesi belum terverifikasi; lihat `./BUG_REPORT.md`.
