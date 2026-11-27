# RESEARCH_GEDOGAN — Sumber, Bukti, dan Batasan

Status: **VERTICAL_SLICE — dokumen ini mencatat batas bukti untuk prototipe, bukan hasil riset etnografis final**.

## 1. Tujuan

Dokumen ini menjelaskan dasar konten Gedog/Gendong yang dipakai prototipe dan memisahkan tiga jenis pernyataan agar tidak terjadi klaim berlebihan:

| Label | Arti dalam dokumen ini |
| --- | --- |
| **FAKTA** | Pernyataan yang terbukti dari berkas yang dibaca atau perintah yang dijalankan. Ini adalah fakta tentang **isi proyek**, bukan klaim kebenaran etnografis. |
| **PRINSIP UMUM** | Konsep menenun generik yang dipakai sebagai penjelas, tanpa sumber teknis primer khusus Gedog/Gendong yang terverifikasi dalam proyek ini. |
| **DESIGN ASSUMPTION** | Keputusan penyederhanaan yang sengaja dibuat untuk vertical slice. Tidak boleh ditulis sebagai fakta budaya. |

## 2. Temuan berlabel

### 2.1 FAKTA dari berkas proyek

| ID | Pernyataan | Bukti |
| --- | --- | --- |
| F-01 | Aplikasi menyebut dirinya “Game Edukasi Tenun 2D” dan intro menjelaskan urutan tarik kayu → seret benang → tekan papan → kain bertambah. | `../index.html` |
| F-02 | Layar Nama Alat menyebut Gedog/Gendong sebagai alat tenun tanpa mesin, penenun duduk berselonjor, dan nama alat dapat berbeda di tiap daerah. Layar ini diakses dari menu. | `../index.html`, layar `screen-encyclopedia` |
| F-03 | UI gameplay memakai “pembawa benang”, bukan “shuttle/sekoci”. Catatan kehati-hatian istilah tercatat di dokumen ini, bukan sebagai teks pada layar bantuan. | `../index.html`, bagian 3.1 dokumen ini |
| F-04 | Konfigurasi memuat catatan bahwa simulasi menggunakan konfigurasi Gedog/Gendong yang disederhanakan dan detail alat dapat berbeda tiap daerah. | `ASSUMPTION_NOTE` di `../src/config.js`; teks ringkas di `../index.html` |
| F-05 | Terdapat 8 level, 6 warna, dan 6 entri event dengan hanya `rhythm` serta `tension` yang aktif. | `../src/config.js` |
| F-06 | Kanvas menggambar 24 benang lurus, tiga alat, target garis/lingkaran, dan kain pada area `FABRIC`. Tidak ada teks penjelas permanen atau penanda alat aktif permanen di kanvas. | `../src/render/canvasRenderer.js`, `../src/render/fabricRenderer.js`, `WARP_COUNT` dan `FABRIC` di `../src/config.js` |
| F-07 | Pengujian yang dijalankan: 15/15 test PASS, 15/15 pemeriksaan sintaks PASS, HTTP smoke 200. | `./TESTING.md`, `../tests/logic.test.mjs` |
| F-08 | Log sumber proyek induk masih kosong; tidak ada sumber yang pre-filled. | `../../SIAP-NDAN/.siap-ndan/research/SOURCE_LOG.md` |
| F-09 | Log riset tenun yang tersedia berstatus `RESEARCH_COMPLETED_WITH_LIMITATIONS` dan mencatat kasus motif/HKI, bukan teknik alat tenun; tidak ada putusan pengadilan tenun yang terverifikasi dalam batas penelusuran tersebut. | `../../SIAP-NDAN/.siap-ndan/research/TENUN_CASE_LOG.md` |
| F-10 | Interaksi utama memakai tiga gerakan langsung di kanvas dan `getActiveTool()`; tombol lingkaran warna hanya memilih warna benang. | `../src/systems/inputController.js`, `../src/systems/weavingMechanics.js`, `../src/systems/uiManager.js` |
| F-11 | Petunjuk kanvas tidak selalu tampil: otomatis hanya pada baris pertama level 1, dan dapat diubah lewat tombol `?` dengan `aria-pressed`. | `../src/main.js`, `../index.html`, `../src/render/canvasRenderer.js` |
| F-12 | Kain memakai area `FABRIC` (`x = 260`, `top = 336`, `bottom = 560`, field `width` dibaca dari konstanta) dan baris terakhir beranimasi saat `animation.beat` saat penekanan. | `../src/config.js`, `../src/render/fabricRenderer.js`, `../src/systems/animationController.js` |

### 2.2 PRINSIP UMUM

| ID | Pernyataan | Status |
| --- | --- | --- |
| P-01 | Lungsi adalah benang yang dipasang memanjang/sejajar sesuai lebar kain; pakan dimasukkan melintang di antara lungsi. | Penjelasan umum yang juga muncul di `../index.html`; bukan sumber teknis primer Gedog/Gendong |
| P-02 | Membuka ruang antara kelompok lungsi memberi jalur masuk bagi pakan. | Penjelasan umum; diimplementasikan sebagai fase `shed-open` |
| P-03 | Menekan/memadatkan pakan merapatkan benang sehingga baris kain terbentuk. | Penjelasan umum; diimplementasikan sebagai fase `weft-inserted → ready` |

Ketiga prinsip di atas dipakai sebagai kerangka mekanik, bukan sebagai deskripsi teknis terverifikasi untuk semua komunitas penenun.

### 2.3 DESIGN ASSUMPTION

| ID | Asumsi desain | Bukti |
| --- | --- | --- |
| D-01 | Jumlah lungsi disederhanakan menjadi 24 benang. | `WARP_COUNT` di `../src/config.js`, `drawWarp()` |
| D-02 | Mekanika alat disederhanakan menjadi tiga gerakan langsung di kanvas: tarik kayu pembuka, seret pembawa benang dari tepi kiri sampai tepi kanan alat, tekan penekan benang. | `TOOL_ZONES` di `../src/config.js`, `getActiveTool()` di `../src/systems/weavingMechanics.js`, `../src/render/canvasRenderer.js` |
| D-03 | Tantangan diwakilkan oleh dua minigame abstrak: irama dan ketegangan. | `../src/systems/minigameManager.js`, `EVENT_CONFIG.enabled` |
| D-04 | Kualitas kain dihitung dari presisi pembawa benang dan kepadatan hasil penekanan; nilai penekanan berasal dari progress drag atau fallback `0,95`, bukan dari pengukuran waktu elapsed. | `doBeat()` di `../src/main.js`, `../src/core/state.js`, `../src/core/scoring.js` |
| D-05 | Motif disederhanakan menjadi pola `stripe-2`, `stripe-3`, `checker`, dan `chevron`. | `expectedWeftColor()` di `../src/config.js` |
| D-06 | Enam event diberi bobot, tetapi hanya dua yang diaktifkan pada vertical slice. | `EVENT_CONFIG` di `../src/config.js` |
| D-07 | Delapan level dengan target 6–20 baris dipakai sebagai struktur progresi. | `LEVELS` di `../src/config.js` |
| D-08 | Petunjuk kanvas bersifat opsional dan target tetap ditampilkan secara halus agar kanvas tidak penuh teks. | `hintEnabled()` di `../src/main.js`, `drawGuide()` di `../src/render/canvasRenderer.js` |
| D-09 | Area kain mengikuti lebar alat dengan konstanta `FABRIC`, dan penekanan diberi umpan balik animasi singkat. | `FABRIC` di `../src/config.js`, `fabricLayout()` dan `drawFabric()` di `../src/render/fabricRenderer.js` |

Asumsi-asumsi ini tidak boleh disajikan sebagai “cara resmi Gedog/Gendong” tanpa verifikasi lapangan dan penelaah komunitas.

## 3. Sumber yang diperiksa

Tabel 1. Inventaris bukti yang tersedia.

| ID | Path relatif | Status | Kegunaan | Batasan |
| --- | --- | --- | --- | --- |
| S-01 | `../index.html` | FAKTA (teks produk di repositori) | Istilah, intro, bantuan, ensiklopedia, tombol `?`, catatan istilah | Teks aplikasi, bukan sitasi eksternal |
| S-02 | `../src/config.js` | FAKTA (konfigurasi) | Level, palet, event, generator pola, `ASSUMPTION_NOTE`, `TOOL_ZONES`, `FABRIC` | Konfigurasi desain |
| S-03 | `../src/render/canvasRenderer.js`, `../src/render/fabricRenderer.js` | FAKTA (implementasi visual) | Jumlah lungsi, alat, target, mode petunjuk, area dan animasi kain | Visual disederhanakan; belum diverifikasi di browser |
| S-04 | `../tests/logic.test.mjs` dan `./TESTING.md` | FAKTA (bukti uji) | 15 test PASS, sintaks 15 PASS, HTTP 200 | Tidak ada uji browser, sentuh, audio, atau visual |
| S-05 | `../../SIAP-NDAN/.siap-ndan/research/SOURCE_LOG.md` | FAKTA (log kosong) | Menjadi bukti bahwa belum ada sumber pre-filled | Tidak dapat dipakai sebagai sitasi |
| S-06 | `../../SIAP-NDAN/.siap-ndan/research/TENUN_CASE_LOG.md` | Riset eksternal tercatat dengan batasan | Konteks HKI/motif tenun | Bukan teknik Gedog/Gendong |
| S-07 | `../../SIAP-NDAN/.siap-ndan/WEB_GAME_PLAN.md` | Dokumen perencanaan | Kerangka masalah/hipotesis proyek | Planning only; bukan implementasi atau evaluasi |
| S-08 | `../../NASKAH_VIDEO_BUDAYAGO.md` | Dirujuk S-07 sebagai `OBS-DOK` | Konteks narasi produk Telaten | Tidak dibaca ulang dalam tugas ini; bukan statistik terverifikasi |

Penelusuran berkas teks di folder proyek tidak menemukan berkas sumber teknis primer yang secara khusus mendokumentasikan konstruksi alat Gedog/Gendong. Pernyataan ini terbatas pada berkas yang tersedia dan dapat dibaca dalam lingkungan ini.

### 3.1 Sumber eksternal hasil penelusuran teknis

Sumber di bawah diperoleh dari penelusuran eksternal oleh `academic-researcher` untuk `SIAP-NDAN-GED-001-A`. Sumber ini **bukan** etnografi primer dan tidak menggantikan verifikasi lapangan.

| ID | Judul / lembaga | URL | Verifikasi utama | Batasan |
| --- | --- | --- | --- | --- |
| E-01 | Cantika Nur Islami, *Mempelajari Perbedaan Alat Tenun Gedog dan Alat Tenun Bukan Mesin (ATBM)*, Indonesian Craft, 25 Juli 2019 | `https://indonesiancraft.co.id/training-coaching/mempelajari-perbedaan-alat-tenun-gedog-dan-alat-tenun-bukan-mesin-atbm/` (arsip: `https://web.archive.org/web/20200226080707/https://indonesiancraft.co.id/training-coaching/mempelajari-perbedaan-alat-tenun-gedog-dan-alat-tenun-bukan-mesin-atbm/`) | Gedog/Gendong adalah alat tenun tradisional tanpa mesin; penenun duduk berselonjor dengan kaki di lantai; bunyi “dog dog”; berbeda dari ATBM yang memakai pijakan kaki. | Artikel populer; buku yang dikutip tidak berhasil diakses; tidak merinci daftar komponen. |
| E-02 | Wikipedia bahasa Indonesia, *Menenun* (diakses 25 Nov 2026) | `https://id.wikipedia.org/wiki/Menenun` | Pakan dimasukkan melintang pada lungsin; penghanian memasang lungsin sejajar sesuai lebar kain. | Ensiklopedia; tidak spesifik Gedog/Gendong. |
| E-03 | Wikipedia bahasa Indonesia, *Alat tenun* (diakses 25 Nov 2026) | `https://id.wikipedia.org/wiki/Alat_tenun` | Fungsi dasar alat tenun: menjaga lungsin agar pakan dapat diselipkan di selanya; bentuk mekanisme boleh berbeda. | Tidak menyebut Gedog/Gendong. |
| E-04 | Wikipedia bahasa Indonesia, *Alat tenun bukan mesin (ATBM)* (diakses 25 Nov 2026) | `https://id.wikipedia.org/wiki/Alat_tenun_bukan_mesin` | Komponen ATBM: `boom lungsi`, `boom kain`, `guun`, `injakan guun`, `sisir`, `sekoci`, pemberat gulungan. | Dipakai hanya sebagai pembanding negatif; bukan spesifikasi Gedog/Gendong. |
| E-05 | Wikipedia bahasa Indonesia, *Kain Bebali* (diakses 25 Nov 2026) | `https://id.wikipedia.org/wiki/Kain_Bebali` | Di Bali Timur, “gedogan” dapat berarti nama kain bebali; alat disebut “prabot tenun cag-cag”. | Variasi istilah; beberapa pernyataan tanpa rujukan. |
| E-06 | Wikipedia bahasa Indonesia, *Tenun Bumpak* (diakses 25 Nov 2026) | `https://id.wikipedia.org/wiki/Tenun_Bumpak` | Tenun Bumpak (Seluma, Bengkulu) memakai “alat tenun gedogan pelantai” dengan benang pintal tangan. | Hanya variasi istilah; tidak merinci mekanisme. |
| E-07 | Wikipedia bahasa Indonesia, *Batik Gedog* (diakses 25 Nov 2026) | `https://id.wikipedia.org/wiki/Batik_Gedog` | Di Tuban dikenal kain tenun gedog; “Batik Tulis Tenun Gedhog Tuban” tercatat sebagai indikasi geografis 2025. | Fokus pada kain/motif, bukan teknik alat. |
| E-08 | English Wikipedia, *Loom* (revision 1385775834, diakses 25 Nov 2026) | `https://en.wikipedia.org/wiki/Loom#Backstrap_loom` | Prinsip umum: `shedding`, `picking`, `battening`, `take-up`, `let-off`; backstrap memakai dua batang dan ketegangan tubuh. | Bukan sumber Indonesia; bukan spesifikasi Gedog/Gendong. |

Kesimpulan penelusuran: istilah **“shuttle/sekoci”** tidak dipakai di UI karena `sekoci` terverifikasi pada ATBM (E-04), sementara contoh backstrap dalam E-08 justru mencatat tidak adanya shuttle/bobbin. Ini adalah **rekomendasi desain**, bukan klaim bahwa semua Gedog/Gendong pasti tanpa alat serupa shuttle secara universal.

## 4. Sumber eksternal yang tercatat di log riset

Sumber-sumber berikut berasal dari S-06 dan **bukan** sumber teknik alat tenun. Dicantumkan hanya sebagai konteks kehati-hatian budaya/HKI.

| ID kasus | Topik | Sumber tercatat | Batasan |
| --- | --- | --- | --- |
| C-01 | Kritikan Pemprov NTT atas dugaan penjiplakan motif tenun ikat Sumba (2019) | `https://www.antaranews.com/berita/937085/ntt-kritisi-penjiplakan-tenun-sumba-oleh-desainer-jepara` | Tidak dibuka ulang di tugas ini; bukan teknik gedogan |
| C-02 | Polemik motif Tenun Tabere Siwole, Konawe (2025) | Tiga artikel Suara Sultra tercatat di S-06 | Polemik/pemberitaan, bukan putusan; bukan teknik gedogan |
| C-03 | Dugaan pelanggaran KI komunal motif Sumba dalam RDPU Baleg DPR RI (2026) | Golkarpedia; rujukan DPR tercatat namun mengembalikan HTTP 403 saat dibuka | Dugaan yang dibahas, bukan putusan; bukan teknik gedogan |

Rincian dan pernyataan integritas ada di S-06. Tidak ada sumber di atas yang dipakai untuk membenarkan deskripsi mekanis Gedog/Gendong dalam game.

## 5. Batasan utama

1. **Tidak ada sumber teknis primer terverifikasi** untuk Gedog/Gendong dalam berkas proyek yang tersedia.
2. **Tidak ada wawancara atau observasi lapangan** dengan penenun; seluruh detail teknis bersifat penyederhanaan atau prinsip umum.
3. **Tidak ada validasi antardaerah** untuk istilah dan konfigurasi alat; aplikasi sendiri mengakui detail dapat berbeda.
4. **Tidak ada sign-off komunitas** atas representasi budaya.
5. **Tidak ada evaluasi pembelajaran**; dokumen ini tidak boleh dipakai untuk klaim efektivitas edukatif.
6. **Tidak ada uji browser, sentuh, audio, atau visual**; bukti teknis hanya mencakup logika Node, sintaks, dan HTTP smoke.
7. **Tidak ada matriks hak/atribusi aset budaya**; `SOURCE_LOG.md` masih kosong.

## 6. Implikasi untuk prototipe

- Pertahankan label “asumsi desain” sebagai kerangka analisis dokumen ini, dan teks ringkas simulasi di menu aplikasi; elemen `assumption-note` di bawah kanvas sudah dihapus dan hanya diguard di `uiManager.js`.
- Jangan mengganti “pembawa benang” dengan “shuttle/sekoci” tanpa verifikasi sumber.
- Jangan menyatakan bahwa vertical slice merepresentasikan Gedog/Gendong secara lengkap atau sesuai semua daerah.
- Jangan menambahkan motif daerah tertentu sebelum sumber, hak, dan penelaah komunitas dicatat.
- Pisahkan secara tegas antara mekanik simulasi, prinsip tenun umum, dan temuan budaya terverifikasi.

## 7. Rekomendasi riset lanjutan

1. Isi `SOURCE_LOG.md` dengan sumber narasi, gambar, pemberi izin, cakupan izin, status hak, tanggal verifikasi, dan penelaah budaya.
2. Wawancarai penenun/komunitas dengan persetujuan; simpan transkrip anonim dan tema, bukan kutipan tanpa izin.
3. Verifikasi istilah per daerah sebelum menambahkan konten lokal.
4. Pisahkan tiga lapisan hak: foto/gambar, desain motif, dan otoritas komunitas atas pengetahuan tradisional.
5. Lakukan uji kegunaan terpisah dari riset budaya; jangan gabungkan keduanya dalam satu klaim.
6. Jika evaluasi belajar direncanakan, siapkan instrumen dan data aktual terlebih dahulu sebelum menulis klaim perubahan pemahaman.

## 8. Pernyataan integritas

Dokumen ini hanya menggunakan berkas yang dibaca dan perintah yang dijalankan dalam lingkungan ini. Tidak ada sitasi, tanggal, URL, sampel, persentase, atau hasil wawancara yang dibuat. Tidak ada klaim bahwa simulasi ini akurat secara budaya, final, atau efektif secara edukatif.
