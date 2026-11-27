# GEDOGAN DESIGN.md — Arah Visual BudayaGo

TASK ID: SIAP-NDAN-GED-VISUAL-003  
Status: IMPLEMENTED_WITH_LIMITATIONS  
Tanggal: 2026-11-25  
Berlaku untuk: `GEDOGAN/index.html`, `GEDOGAN/styles.css`, dan presentasi UI `GEDOGAN/src/systems/uiManager.js`.  
Tidak berlaku untuk: mekanik alat tenun, `TOOL_ZONES`, state machine, input controller, renderer kanvas, skor, progresi.

---

## 1. Konteks dari proposal BudayaGo

GEDOGAN adalah modul laboratorium tenun dalam ekosistem Telaten Web. Proposal BudayaGo menetapkan:

- tenun diperlakukan sebagai **pengetahuan hidup**, bukan ornamen visual;
- edukasi harus **ringan, web statis, tanpa instalasi, tanpa iklan, tanpa layanan berbayar**;
- **atribusi dan sumber terlihat di dalam pengalaman**, bukan catatan tersembunyi;
- kesalahan **bukan akhir permainan**, melainkan memicu umpan balik;
- audiens mencakup pelajar, guru, penenun/komunitas, orang tua, mahasiswa, dan pemain kasual;
- prinsip belajar: retrieval practice, interleaving kategori, dan pengulangan berjarak sederhana.

Karena itu antarmuka GEDOGAN harus terasa seperti **meja kerja pengetahuan**, bukan katalog motif atau landing page komersial.

## 2. Subject anchor

Bukan “kain cantik”, melainkan **urutan tiga gerakan yang mengubah benang menjadi pengetahuan**: buka celah → lintasi benang → padatkan. Kanvas tetap menjadi pusat gravitasinya. UI di sekitarnya memberi konteks, sumber, dan batas kepastian.

## 3. Palet dan kontras terverifikasi

| Token | Hex | Peran | Kontras |
|---|---|---|---|
| `--ink-indigo` | `#162A3A` | Masthead, teks terang, struktur | Putih di atasnya 14.72:1 (AAA) |
| `--cotton` | `#EDE6D6` | Permukaan halaman, kertas kain | Arang di atasnya 10.70:1 (AAA) |
| `--charcoal` | `#25313A` | Teks tubuh | Di atas cotton 10.70:1 (AAA) |
| `--leaf` | `#3E6B5B` | Progres, konfirmasi, aksi sekunder | Di atas cotton 4.88:1 (AA) |
| `--madder` | `#A53A2E` | Perhatian, error, aksi utama | Di atas cotton 5.21:1 (AA) |
| `--ochre` | `#C78A2E` | Benang aksen/fokus | Di atas indigo 4.98:1 (AA); **jangan dipakai sebagai teks kecil di atas cotton** (2.38:1) |

Aturan: ochre hanya sebagai garis, latar fokus, atau aksen di atas indigo. Teks kecil memakai charcoal, putih, leaf, atau madder sesuai latar.

## 4. Tipografi

| Role | Stack | Aturan |
|---|---|---|
| Display | `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif` | Berat 600–700, tracking rapat, italic hanya untuk penekanan yang disengaja. |
| Body | `"Aptos", "Segoe UI", system-ui, sans-serif` | 16–17px, line-height 1.55–1.65, lebar maksimum 62–68 character. |
| Data | `"Consolas", "SFMono-Regular", monospace` | Angka statistik dan label level hanya; bukan seluruh UI. |

Inter tidak dipakai sebagai default. Tidak ada font eksternal; tetap ringan dan offline.

## 5. Layout

### Menu
Dua kolom editorial: kiri narasi + tiga gerakan, kanan prinsip BudayaGo + catatan sumber. Level dan pengaturan berada di footer horizontal dengan divider, bukan grid kartu.

```text
[ masthead indigo: BUDAYA GO / Laboratorium Tenun ]

[ judul + lede + CTA ]        [ prinsip + sumber ]
[ 01 Buka 02 Lintasi 03 Padat ]

---------------- level + pengaturan ----------------
```

Alignment: kiri. Grid 12 kolom; kolom kiri 7/12, kanan 5/12. Di bawah 900px menjadi satu kolom.

### Gameplay
Header tipis berisi identitas level, instruksi, empat angka status, dan tiga kontrol. Progress bar tipis. Di bawahnya workbench dua kolom: kanvas (minmax 0,1fr) dan panel benang (220px). Di bawah 900px panel turun di bawah kanvas.

### Hasil, bantuan, ensiklopedia
Editorial, bukan kartu. Angka hasil memakai tata letak ledger dengan divider, bukan empat kartu melingkar.

## 6. Material & tekstur

- Latar cotton dengan pola warp/weft sangat halus dari `repeating-linear-gradient`, bermakna sebagai struktur kain, bukan dekorasi acak.
- Masthead indigo solid. Tidak ada purple-blue gradient.
- Kanvas tetap memakai renderer asli; CSS hanya memberi bingkai kayu tipis dan bayangan fungsional satu lapis.
- Tidak ada glassmorphism. Tidak ada emoji sebagai ikon. Tidak ada shadow dekoratif berlebih.

## 7. Motion

Satu momen orkestrasi: garis benang melintang di masthead sekali saat menu dibuka (`transform: translateX`, 900ms, ease-out). Progress bar memakai `transform: scaleX()` dari kiri ke kanan, bukan animasi `width`. Semua transisi lain hanya `:focus`, `:hover`, dan state aktif. `prefers-reduced-motion` mematikan semua animasi.

## 8. Anti-AI-slop decisions

| Default ditolak | Keputusan GEDOGAN |
|---|---|
| Hero SaaS generik | Hero adalah urutan tiga gerakan alat, bukan mockup produk. |
| Kartu-kartu seragam | Prinsip dan level memakai daftar bercahaya/divider. |
| Rounded semua elemen | Hanya tombol dan swatch yang melingkar; panel dan kanvas sudut 10–14px. |
| Inter default | Palatino/Aptos/Consolas. |
| Purple-blue gradient | Indigo + kapas + madder + daun + ochre dari dunia tenun. |
| Glassmorphism | Tidak dipakai. |
| Emoji icons | Tidak dipakai; mark berupa SVG garis. |
| Animasi tanpa fungsi | Hanya benang melintang dan progres. |

## 9. Aturan konten

- Istilah tetap: **kayu pembuka**, **pembawa benang**, **papan pemadat**, **benang lungsi**, **benang pakan**.
- Jangan memakai “shuttle/sekoci” sebagai ganti pembawa benang.
- Teks batas: “Simulasi disederhanakan. Detail alat dapat berbeda di tiap daerah.”
- Sumber dan batasan dirujuk ke `documentation/RESEARCH_GEDOGAN.md` dan `SIAP-NDAN/.siap-ndan/research/GEDOGAN_ASSET_LICENSE_LOG.md`.
- Jangan mengklaim validasi komunitas, efektivitas belajar, atau representasi lintas daerah.

## 10. Daftar pemeriksaan sebelum selesai

- [ ] Art direction ditulis sebelum kode.
- [ ] Palet, tipografi, layout, dan motion adalah keputusan eksplisit.
- [ ] Semua ID yang dipakai JS tetap ada.
- [ ] Mekanik dan `TOOL_ZONES` tidak berubah.
- [ ] Kontras minimum AA untuk teks kecil.
- [ ] Mobile, laptop, dan ultra-wide tidak overflow.
- [ ] Reduced motion dihormati.
- [ ] Test logika tetap 15/15 dan syntax 15/15.

---

## 11. Revisi 2 — Game-first, bukan arsip (SIAP-NDAN-GED-VISUAL-002)

Catatan user: revisi pertama terasa seperti “web world archive tempat menyimpan data”, bukan game edukasi; unsur game dan self-explanatory kurang.

Koreksi arah:

- **Subject anchor tetap alat tenun**, tetapi sekarang dibingkai sebagai **stage permainan**, bukan meja dokumentasi.
- Menu bukan lagi “narasi + prinsip” sebagai pusat. Menu menjadi **title screen**: judul besar, misi satu kalimat, CTA dominan, dan **peta perjalanan tiga gerakan**.
- Prinsip BudayaGo tidak dihapus, tetapi diturunkan menjadi **catatan pendamping** di bawah, bukan panel utama.
- Gameplay mendapat **phase rail** `Buka → Lintasi → Padatkan` yang menyala sesuai fase. Ini self-explanatory tanpa overlay permanen.
- Kanvas mendapat **cue kontekstual hanya pada alat aktif**: label singkat di dekat alat yang sedang bisa digerakkan. Alat lain tetap tanpa label.
- Setiap pelepasan alat memberi **feedback teks singkat** di HUD: berhasil, belum sampai, atau hampir. Kesalahan tetap tidak mengakhiri sesi.
- Level ditampilkan sebagai **jalur perjalanan** dengan node, bukan daftar arsip.
- Hasil tetap ledger, tetapi ditambah **skor aksi terakhir** dan atom “kain selesai” supaya terasa seperti pencapaian.

Motion yang diizinkan: phase rail berpindah, cue alat muncul halus, pulse halus pada target/cue alat aktif untuk menandakan affordance, feedback satu kali setelah aksi, garis progress, dan satu sapuan benang saat menang. Pulse dan feedback berfungsi sebagai self-explanatory, bukan dekorasi; keduanya mati di bawah `prefers-reduced-motion`. Tidak ada fade-in per section.

---

## 12. Revisi 3 - Lively Weaving Workshop (SIAP-NDAN-GED-VISUAL-003)

### Design brief

- **Tujuan:** membuat pemain langsung memahami bahwa ini adalah permainan gerak tangan, bukan halaman informasi.
- **Audiens:** pelajar dan pemain kasual di laptop maupun ponsel.
- **Arah:** studio kerajinan bergaya casual game modern, dengan alat tenun sebagai bintang layar.
- **Referensi fisik:** meja kerja kerajinan yang cerah, alat kayu berdimensi, dan UI game handheld yang ringkas.
- **Palet:** mint studio, teal struktur, coral aksi; kayu dan warna benang tetap menjadi warna objek permainan.
- **Tipografi:** sans tebal untuk judul dan instruksi, sans biasa untuk penjelasan; angka tidak menjadi pusat perhatian saat bermain.
- **Momen utama:** pemain melihat benang bergerak, kain memadat, lalu hasil tenunannya tampil sebagai objek nyata.
- **Batas:** tidak ada dashboard metadata besar, masthead editorial dominan, panel sumber sebagai pusat layar, puzzle baru, atau tombol pengganti gerakan.

### Liveliness dials

- ENERGY: 3
- RHYTHM: 2
- MOTION: 3

### Komposisi yang dikunci

Menu:

```text
[ BUDAYA GO                         Suara ]

[ GEDOGAN              [ LIVE LOOM PREVIEW ]
  Tenun satu baris.     [ alat bergerak      ]
  [Mulai menenun]       [ Misi 1 / 8         ]

  Misi terbuka: [01 Mengenal Gedogan] [02 ...]
```

Gameplay:

```text
[ Misi: Mengenal Gedogan     Baris 0/6       [?] [Menu] ]
[ Buka -------- Lintasi -------- Padatkan               ]

[                 LOOM STAGE                              ]
[       kanvas memenuhi ruang utama                      ]
[       cue gerakan berada di dekat alat                  ]

[ Benang pakan: swatch warna      instruksi singkat       ]
```

Result:

```text
[ Kain selesai! ]
[ fabric asli pemain, bukan emblem pencapaian ]
[ Baris | Skor | Rapat | Tepat ]
[ Lanjut misi ] [ Menu ]
```

Gameplay tidak lagi memakai komposisi kanvas dengan sidebar dominan. Kanvas alat tenun menjadi panggung utama. Panel warna turun ke bawah pada desktop dan mobile. Skor, kerapatan, dan combo tetap tersedia tetapi dibuat sekunder saat aksi berlangsung dan lebih menonjol di hasil.

### Token visual revisi 3

```css
--studio-mint: #D8F5E5;
--studio-surface: #F5FFF8;
--studio-teal: #0B5149;
--studio-deep: #133D38;
--action-coral: #C43B30;
--action-coral-bright: #FF735E;
--thread-yellow: #F6C85F;
```

`--action-coral` dipakai untuk tombol dengan teks putih karena kontrasnya 5.23:1. `--action-coral-bright` hanya dipakai sebagai highlight objek atau glow singkat, bukan teks kecil. Teal dan deep menjaga kontras terhadap mint/surface di atas 7:1. Palet ini mengganti kesan indigo-cream arsip dengan ruang studio yang hidup, tetapi warna kayu dan benang di kanvas tetap dipertahankan.

### Motion contract

1. **Live loom preview:** preview menu menjalankan fase buka 300ms, lintasi 1200ms, padatkan 160ms, lalu jeda 1540ms. Total 3200ms. Tujuan: mengajarkan arti bermain sebelum CTA ditekan. Preview tidak menyentuh progress tersimpan.
2. **Masuk permainan:** title/menu bergeser pendek 24px selama 220ms dengan ease-out, lalu stage muncul. Tujuan: kontinuitas dari undangan menuju ruang bermain.
3. **Gesture pertama:** marker kontak mengikuti path nyata alat aktif selama 900ms, berhenti 600ms, mengulang satu kali, dan berhenti saat pointerdown. Tujuan: mengajarkan arah dan tujuan, bukan sekadar menampilkan label.
4. **Beat dan selesai:** pemadatan kain memakai kompresi 120ms lalu settle 180ms. Setelah baris terakhir, fabric asli naik 24px selama 320ms. Tujuan: membuat perubahan material terasa.

Semua motion memakai `transform`, `opacity`, atau alpha Canvas. `prefers-reduced-motion` menampilkan preview statis, menghapus gerakan marker, dan mempertahankan instruksi teks. Tidak ada motion yang menunda drag pemain.

### Contextual onboarding

- Di atas pegangan kiri kayu pembuka: `Tarik kayu ke garis bawah.`
- Di samping pembawa benang: `Seret benang sampai ujung kanan.`
- Di samping papan pemadat: `Tekan papan ke garis bawah.`

Copy hanya muncul untuk fase aktif pada siklus pertama dan hilang setelah pelepasan berhasil. Tombol `?` tetap menjadi pemulih petunjuk.

Self-explanatory rule revisi:

- Tidak semua alat diberi label permanen.
- Hanya alat aktif yang diberi cue.
- Petunjuk panjang tetap opsional lewat tombol `?` dan layar Cara Bermain.

Detail ini menggantikan bagian “prinsip sebagai panel utama” pada revisi 1, tanpa mengubah fakta, sumber, atau mekanik.

---

## 13. Peta Tenun Nusantara (SIAP-NDAN-GED-MAP-001)

### Design brief

- **Tujuan:** pemain memilih wilayah dari peta Indonesia, melihat kain lokal, menjawab kuis singkat, lalu menenun dengan benang yang warnanya berasal dari kain tersebut.
- **Audiens:** pelajar dan pemain kasual di desktop dan ponsel.
- **Arah:** peta penuh Indonesia sebagai panggung utama, dengan detail pulau yang muncul setelah zoom.
- **Referensi fisik:** peta kayu di bengkel kerajinan, benang warna, dan bingkai anyaman.
- **Palet:** mint, teal, dan coral tetap menjadi sistem UI. Warna kain dan benang berasal dari aset lokal, bukan dari tema UI.
- **Tipografi:** sans tebal yang sama dengan revisi 3.
- **Momen utama:** seluruh Indonesia berubah menjadi alat tenun yang bisa dipilih.
- **Batas:** tidak ada statistik palsu, simbol suci, emoji, aset baru, atau klaim budaya di luar nama file aset dan status aset.

### Aset terverifikasi

- Siluet pulau: delapan PNG dari `Assets/pulau`, semua transparan, disalin ke `GEDOGAN/assets/islands/`.
- Peta penuh: `peta_indonesia.png` dipakai sebagai latar statis transparan, bukan sebagai hit-test.
- Kain vector: tujuh PNG lokal dipakai sebagai gambar detail dan sumber warna benang, disalin ke `GEDOGAN/assets/fabrics/`.
- Papua: tidak ada file kain lokal. Detail Papua Menampilkan status kosong dan palet netral. Ini tidak dianggap sebagai kain Papua dan tidak disajikan sebagai klaim budaya.
- Lisensi aset: UNKNOWN karena tidak ada file lisensi pada direktori aset yang diperiksa.

### Komposisi peta

```text
[ BUDAYA GO        PETA TENUN NUSANTARA        Suara ]
[ pilih pulau untuk membuka kain dan kuisnya          ]

[                                                  ]
[        FULL INDONESIA MAP + 8 ISLAND BUTTONS       ]
[                                                  ]

[ keterangan aset lokal, status lisensi, tombol bantuan ]
```

Setiap pulau adalah `<button>` asli dengan gambar silhouette di dalamnya. Urutan tab barat ke timur: Sumatera, Jawa, Bali, Nusa Tenggara, Kalimantan, Sulawesi, Maluku, Papua.

Detail pulau:

```text
[ Kembali ]  [ NAMA PULAU ]
[ kain vector lokal atau empty-loom state ]
[ kuis 3 pertanyaan ]
[ 6 warna benang hasil ekstraksi ]
[ Mulai menenun ]
```

### Zoom dan fokus

- Zoom masuk: `transform: translate3d(...) scale(...)` 420ms `cubic-bezier(0.16,1,0.3,1)`.
- Zoom keluar: 320ms `cubic-bezier(0.87,0,0.13,1)`.
- Detail panel masuk 220ms opacity dan translate kecil.
- Focus pindah ke heading detail setelah zoom, lalu kembali ke tombol pulau saat zoom out.
- Escape kembali ke peta.
- Reduced motion: state berubah instan tanpa transform.

### Kuis

- Tiga pertanyaan per pulau, berbasis nama kain dari file aset dan status aset.
- Kuis bukan ujian kecepatan. Tidak ada timer.
- Salah jawaban menampilkan umpan balik netral dan mengulang. Setelah dua kesalahan, jawaban terverifikasi ditampilkan sebelum pemain lanjut.
- Kuis tidak menghapus baris karena terjadi sebelum permainan.

### Palet benang

- Enam warna per pulau berasal dari kuantisasi piksel kain vector lokal, dengan penggabungan warna terlalu mirip.
- Swatch ditampilkan sebagai bilangan warna kain, bukan label budaya.
- Papua memakai palet netral karena tidak ada kain lokal. UI harus menyebut `Palet latihan`, bukan `Kain Papua`.
- Pemilihan warna benang di gameplay memengaruhi minigame benang.

### Minigame benang baru

- Nama internal: `thread-match`.
- Deterministik dari `islandId` dan `rowIndex`. Tidak ada reflex timer.
- Pemain melihat urutan 4 warna target dari palet kain pulau.
- Pemain memilih warna berurutan dengan klik atau keyboard.
- Warna benang yang sedang dipilih di gameplay menjadi pilihan awal, sehingga pemilihan warna benang benar-benar berpengaruh.
- Tepat: bonus. Salah: Mundur dua baris, bukan game over.

### Mundur dua baris

Fungsi `rewindRows(state, count = 2)` wajib:
- memotong `rows` maksimal dua entri dan tidak pernah negatif;
- menormalisasi `index` baris yang tersisa;
- membuang `eventHistory` dengan `rowIndex` di atas jumlah baris baru;
- menghitung ulang skor dari baris tersisa ditambah bonus event yang masih valid;
- mengembalikan phase ke `ready` dan mereset alat;
- menulis feedback yang jelas: dua baris, satu baris, atau tidak ada baris yang bisa dikurangi.

Alasan: koreksi harus berdasarkan state yang tersisa, bukan pengurangan angka, agar skor, event bonus, dan panjang kain tidak pernah inkonsisten.

### Traceability

Setiap keputusan di bagian ini mengikuti permintaan user dan bukti aset. Tidak ada klaim efektivitas belajar, validasi komunitas, atau lisensi baru.

---

## 14. Living Nusantara — arah lanjutan

Bagian 13 tetap menjadi catatan arsitektur peta. Untuk arah visual, sistem aset, motion, dan aturan budaya yang berlaku sekarang, lihat `CULTURAL_DESIGN_SYSTEM.md`. Arah baru menggantikan aset lama berlisensi UNKNOWN dengan turunan open-source terverifikasi dan SVG original proyek, menambah latar berlapis, intro tekstil, respons scroll/interaksi, serta WebAudio sintetis. Mekanik menenun, kuis, palet dinamis, dan thread-match global tetap dipertahankan.

---

## 15. Interactive Indonesian Cultural Atlas — SIAP-NDAN-ATLAS-002

### Design brief

- **Masalah:** halaman sebelumnya terbaca sebagai dashboard peta generik: kartu pulau kotak bertumpuk, diagonal dekoratif, warna menyilaukan, rasio aset tidak konsisten, dan panel detail menutup peta.
- **Target:** interactive cultural atlas yang santai dan elegan untuk sesi belajar panjang. Peta satu proyeksi menjadi objek utama; tekstil menjadi antarmuka, bukan dekorasi.
- **Subject anchor:** peta Nusantara yang sedang menjadi kain; benang lungsi turun ke bingkai anyaman, lalu pulau terbaca sebagai pintu masuk ke kain lokal.
- **Prinsip:** atlas bukan dashboard; lima layer dengan kerja masing-masing; kain sebagai antarmuka; tenang mengalahkan cerdas; kredit terlihat.

### Keputusan visual

- Token UI baru: paper `#EDE7DA`, ink `#2E3B3A`, indigo `#37586A`, teal `#4A6F68`, gold `#C0A465`, clay `#8E574B`.
- Tipografi display Iowan/Palatino/Georgia, body Aptos/Segoe UI/Trebuchet MS, data Consolas. Tanpa webfont.
- Diagonal `repeating-linear-gradient` dan rotasi benang acak dihapus. Benang kini vertikal dan bergerak maksimal 6px mengikuti pointer.
- Layer background: kertas halus, bayang wayang, Rumah Gadang, garis lungsi, dan vignette. Batik Sekalianan hanya sebagai border sempit dan tetap dilabeli Melayu/Malaysia.
- Intro ≤1,32 detik: kertas → wayang → satu benang emas → bingkai → kontrol. Reduced motion membuatnya instan.
- State pulau: siluet mask indigo, label kontekstual saat hover/fokus/selected, knot emas, ring teal putus-putus, dan hit area 44px. Pulau terkecil mendapat prioritas klik tertinggi.
- Zoom seleksi diturunkan ke `1.22`; detail sheet berada di samping peta mulai 960px, bottom sheet di bawah 700px.
- Palet benang, kuis, modul pulau, `TOOL_ZONES`, skor, rewind dua baris, dan thread-match tidak diubah.

### Aset

Natural Earth 1:10m public-domain SVG tetap menjadi satu-satunya sumber geometri peta. Folder `Assets/pulau` diperiksa sebagai referensi konsep modular; delapan PNG-nya ber-alpha dan terukur, tetapi lisensi/creator UNKNOWN sehingga tidak dipakai live. Tidak ada aset baru yang disalin atau ditambahkan.

### Verifikasi

Node test 31/31 PASS. Browser CDP 37 checks: 36 PASS, 1 WARN, 0 FAIL. WARN tersisa adalah overlap rectangle hit area; dampaknya dimitigasi oleh z-index berbasis luas terkecil dan sudah diuji klik Bali. 19 screenshot dan `report.json` berada di `C:\Users\COLORFUL\AppData\Local\Temp\opencode\atlas-002-qa`. Estetika akhir tetap memerlukan peninjauan manusia.

---

## 16. Kain bermotif yang tumbuh per gerakan — BUDAYA GO! user brief, 2026-11-27

### Design read

Reading this as: simulasi menenun pada web untuk pelajar dan pemain kasual, berbahasa visual studio pertenunan yang menampilkan kain pilihan sebagai benda utama, ENERGY 3 / RHYTHM 2 / MOTION 2.

### Intensi visual

- Gerakan kayu pembuka, pembawa benang, dan papan pemadat tetap menjadi loop inti. Kain dibentuk di dalam panggung yang sama, bukan ditambahkan sebagai panel UI kedua.
- Sebelum ada baris ditenun, bingkai kain menunjukkan gambar kecil kain daerah pilihan sebagai pratinjau pola. Begitu permainan berjalan, pratinjau berubah menjadi kain yang benar-benar ditenun.
- Baris matang pemain menjadi alas kain. Kanvas benang/tekstur sumber menyaring warna baris pilihan sehingga motif langsung tumbuh seturut jumlah baris. Baris aktif menyaring tekstur yang sama secara bertahap ketika pembawa benang bergerak. Jika benang kembali atau baris di-rewind, motif yang tampak ikut mundur.
- Motif sumber adalah tekstur acuan dari PNG lokal yang cocok dengan label kain pada modul pulau. Jangan menyebut PNG sebagai file vektor. Kecocokan nama/pemetaan file tidak membuktikan asal-usul, lisensi, atau keaslian budaya.
- Palet benang terpilih menjadi warna dasar tiap baris. Warna latar dominan gambar sumber dibuat transparan satu kali; detail motif mempertahankan warna gambar rujukan di atas warna dasar pilihan. Warna dasar dan perbedaan antarbaris tetap terbaca, bukan ditutupi gambar opak.
- Hasil memakai gambar kain, palet, motif, dan jumlah baris yang sama dengan gameplay. Papua tidak mengambil motif PNG wilayah lain karena aset Papua yang tersedia hanyalah pola latihan proyek.
- Batas area motif mengikuti anyaman yang tersaji. Benang lungsi dan tepian kain tetap digambar di atas kain agar gerakan alat dan hasil tenun tetap terbaca.

### Alasan keputusan

- **Menggunakan perca gambar sumber:** tekstur pilihan memberi konteks konkret; pola SVG proyek lama tidak menampilkan gambar kain yang diminta pengguna.
- **Warna dasar berasal dari benang yang dipilih pemain:** warna pilihan adalah aksi pemain dan harus tetap terbaca pada permukaan kain.
- **Reveal per baris, bukan setelah sesi selesai:** kanvas langsung memperlihatkan perubahan hasil; jumlah baris sekaligus menjadi pengatur clip, sehingga motif mudah dibangun ulang tanpa menyimpan bitmap per-frame.
- **Dekode dan komposit terpisah dari loop gambar:** menghindari decode PNG serta pencarian/pewarnaan piksel pada setiap frame adalah prioritas untuk game yang sudah menjalankan dua kanvas animasi.
- **Preview hanyalah thumbnail sumber, bukan hasil tenun buatan:** gambar pratinjau menunjukkan pola pilihan sebelum sesi. Simulasi kain dimulai ketika pemain membuka alat tenun.

### Aset dan batas provenance

| Modul | PNG sumber yang cocok berdasarkan label/folder | Ukuran piksel | Status provenance/lisensi |
| --- | --- | ---: | --- |
| Sumatera / Songket Palembang | `Assets/kain tenun/Sumatera/Songket Palembang/vector-tenun-songket palembang.png` | 1671x941 | UNKNOWN; verifikasi dibutuhkan sebelum publikasi. |
| Jawa / Lurik | `Assets/kain tenun/Jawa/Lurik/vector-Tenun-lurik.png` | 1672x941 | UNKNOWN; verifikasi dibutuhkan sebelum publikasi. |
| Bali / Endek | `Assets/kain tenun/Bali/Endek/vector-Tenun-Endek-1024x724.png` | 1671x941 | UNKNOWN; pasangan Gringsing tidak dipilih untuk label Endek. |
| Nusa Tenggara / Sasak Lombok | `Assets/kain tenun/Nusa Tenggara/Sasak Lombok/vector-tenun-sasak lombok.png` | 1671x941 | UNKNOWN; verifikasi dibutuhkan sebelum publikasi. |
| Kalimantan / Kain Doyo | `Assets/kain tenun/Kalimantan/Kain Doyo/vector-tenun-kain doyo.png` | 1774x887 | UNKNOWN; verifikasi dibutuhkan sebelum publikasi. |
| Sulawesi / Lipa Sabbe | `Assets/kain tenun/Sulawesi/Lipa Sabbe/vector-tenun-lipa sabbe.png` | 1774x887 | UNKNOWN; verifikasi dibutuhkan sebelum publikasi. |
| Maluku / Tanimbar | `Assets/kain tenun/Maluku/Tanimbar/vector-tenun-tanimbar.png` | 1774x887 | UNKNOWN; verifikasi dibutuhkan sebelum publikasi. |
| Papua / pola latihan | Tidak ada PNG kain yang dipetakan. | Tidak ada | Bukan motif historis Papua; tidak memasang tekstur PNG wilayah lain. |

PNG adalah raster RGB opak. Sumber didekode satu kali; thumbnail preview dan tekstur runtime hanya memuat piksel secukupnya untuk area kanvas serta benang lungsi. Tidak mengunduh gambar asli berukuran penuh dari folder root. Asal-usul dan lisensi semua PNG harus diverifikasi sebelum masuk repo GitHub publik; status file sekarang tetap `UNKNOWN`, bukan klaim sudah bebas hak. `TEXTILE_SOURCES.json` memisahkan `sourceBaseRgb` (warna dominan PNG sumber) dari `runtimeBaseRgb` (warna latar yang disaring pada WebP hasil resize); dua nilai ini sengaja berbeda untuk Nusa Tenggara dan Sulawesi karena warna dominan berubah setelah transformasi.

### Kinerja, perubahan, dan aksesibilitas

- Render game dan preview memakai `requestAnimationFrame` hanya ketika gerakan memang berubah. Layar/menu statis menunggu invalidasi state, dan kanvas hasil tidak dirender berulang setelah reveal selesai.
- Loop kanvas berhenti ketika tab/page tersembunyi, lalu dijadwalkan lagi sekali ketika kembali aktif.
- Resize, reset, pergantian level/pulau/layar, progres alat, palette update, row append, dan rewind menginvalidasi gambar yang terpengaruh. Hindari layout DOM read tiap frame untuk menentukan status.
- Decode PNG, pemrosesan piksel, dan pembuatan komposit tidak dilakukan dalam loop animasi.
- `prefers-reduced-motion` boleh menampilkan transisi instan, tetapi tidak menghilangkan motif maupun preview kain.
- Peta, kontrol asli, instruksi alat, dan input keyboard tetap berfungsi dengan layer motif. Motif tidak menjadi control maupun menggantikan instruksi yang bisa dibaca.

### Kriteria penerimaan

1. Memilih salah satu dari tujuh pulau kain bermotif menampilkan PNG yang dipetakan ke `fabricLabel`. Papua tetap memberi label pola latihan.
2. Swatch aktif mewarnai benang baru dan baris yang sedang berlangsung. Ketika swatch diubah, setiap baris matang mempertahankan warna yang dipilih saat baris tersebut ditenun.
3. Motif pada shuttle aktif tumbuh mengikuti progres gerakan. Setelah shuttle, seluruh motif terlihat pada baris baru; ketika baris diturunkan/di-rewind, motif di kanvas ikut mundur.
4. Kain hasil final bermotif dengan warna dasar dan jumlah baris yang sama dengan gameplay.
5. Restart, level ulang, dan rewind mempertahankan kecocokan state data baris dengan render.
6. Preview pause, reduced-motion, input keyboard, misi/level, aksesibilitas, dan `TOOL_ZONES` tidak rusak.
7. Kinerja diverifikasi ulang pada map idle, preview aktif/jeda, game idle, drag, hasil setelah reveal, dan tab tersembunyi. Jangan mengklaim persentase penurunan lag tanpa ukuran baseline/perbandingan yang nyata.
