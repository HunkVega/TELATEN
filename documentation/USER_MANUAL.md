# USER MANUAL — GEDOGAN: THE ART OF WEAVING

Status: **PARTIALLY_SUPERSEDED** — langkah tiga gerakan masih berlaku, tetapi halaman utama sekarang peta pulau. Lihat `UIUX.md` section 8 untuk alur peta, kuis, palet, dan minigame benang.

## 1. Memulai

1. Buka game melalui server lokal sesuai `./INSTALLATION_GUIDE.md`.
2. Di menu utama, klik **Mulai Menenun** untuk memulai level yang sedang terbuka.
3. Jika ingin memilih level, lihat daftar **Pilih Level**. Level yang belum terbuka tombolnya dinonaktifkan.
4. Klik **Cara Bermain** untuk melihat gerakan langsung, atau **Nama Alat** untuk melihat istilah tenun di layar khusus menu.

## 2. Tiga gerakan di kanvas

Tabel 1. Gerakan utama.

| Langkah | Apa yang dilakukan | Cara di kanvas |
| --- | --- | --- |
| 1 | Membuka celah benang | Tarik **kayu pembuka** ke bawah sampai garis target, lalu lepas |
| 2 | Membawa benang warna melintang | Seret **pembawa benang** dari tepi kiri sampai tepi kanan alat, lalu lepas di lingkaran target di ujung kanan |
| 3 | Merapatkan benang menjadi kain | Tekan **penekan benang** ke bawah sampai garis target, lalu lepas |

Setiap kali langkah 3 berhasil, satu baris kain bertambah. Ulangi sampai angka pada **Baris** mencapai target level.

Header game menampilkan instruksi singkat sesuai fase:

- `ready` → **Tarik kayu pembuka.**
- `shed-open` → **Seret pembawa benang ke ujung kanan.** Saat petunjuk kanvas hidup, teks ringkasnya adalah **Seret dari kiri ke kanan**.
- `weft-inserted` → **Tekan papan pemadat.**

Kanvas tidak memuat teks penjelas permanen, penanda arah permanen, atau penanda alat aktif permanen. Alat aktif dibedakan dengan gaya garis, dan target berupa garis atau lingkaran putus-putus tetap terlihat sangat halus.

Jika seretan dilepas sebelum garis atau lingkaran, alat kembali ke posisi awal dan terdengar suara kesalahan. Coba lagi sampai posisinya tepat.

## 3. Mode petunjuk

Petunjuk di kanvas **tidak selalu tampil**:

- Petunjuk menyala otomatis hanya pada **baris pertama level 1**.
- Tombol `?` di kanan atas header menyalakan atau mematikan petunjuk kapan saja. Status tombol tercatat lewat `aria-pressed`.
- Saat petunjuk mati, target tetap ada tetapi sangat halus. Saat petunjuk hidup, target lebih jelas dan teks bantuan singkat muncul di kanvas.
- Memulai ulang level mengembalikan petunjuk ke kondisi otomatis awal.

Instruksi di header tetap tampil berapapun status petunjuk kanvas.

## 4. Fallback keyboard

Spasi atau Enter menjalankan gerakan yang sedang diminta. Ini hanya fallback, bukan tombol yang tampil di kanvas.

| Fase | Gerakan fallback |
| --- | --- |
| Membuka celah benang | Spasi/Enter |
| Membawa benang warna | Spasi/Enter |
| Merapatkan benang | Spasi/Enter |

Tombol **Ulangi** atau tombol `R` memulai ulang level saat berada di layar game.

## 5. Memilih warna

Klik salah satu lingkaran warna pada panel **Warna Benang**. Warna yang dipilih akan dipakai untuk benang warna berikutnya. Enam warna tersedia: merah, kuning, hijau, biru, ungu, putih.

**Tombol warna tetap ada sebagai pilihan warna, bukan tombol langkah.** Untuk melanjutkan menenun, tetap gunakan tiga gerakan di kanvas atau fallback Spasi/Enter.

Pada vertical slice ini, warna belum dinilai terhadap pola tertentu. Warna memengaruhi tampilan baris kain, bukan skor kecocokan motif.

## 6. Kain dan penekanan

Kain digambar mengikuti ukuran alat di kanvas. Konfigurasi `FABRIC` memakai `x = 260`, `top = 336`, `bottom = 560`, dengan field `width` dibaca dari konstanta `FABRIC`.

Saat **papan pemadat** ditekan, baris terakhir kain bergeser dan menyusut sebentar mengikuti animasi `animation.beat`, lalu kembali stabil. Garis tekan merah muncul selama penekanan. Ini adalah umpan balik visual; jumlah baris tetap bertambah satu kali untuk setiap siklus yang berhasil.

## 7. Minigame

Setelah beberapa baris, tantangan singkat dapat muncul. Saat overlay terbuka, gerakan utama tidak merespons sampai tantangan selesai.

### 7.1 Irama Menenun

- Tekan **Spasi** atau klik ketika penanda merah berada di zona hijau.
- Ada tiga kesempatan.
- Penilaian: Perfect jika sangat dekat dengan titik target, Good jika cukup dekat, Miss jika meleset.

### 7.2 Ketegangan Benang

- Tahan tombol **Tahan untuk menaikkan ketegangan** atau tahan **Spasi**.
- Lepaskan jika jarum bergerak terlalu jauh ke kanan.
- Pertahankan jarum di zona hijau selama tiga detik.

Bonus dari minigame ditambahkan ke skor. Hanya dua minigame ini yang tersedia di vertical slice.

## 8. Informasi di layar

| Area | Isi |
| --- | --- |
| Header | Nama level, instruksi gerakan singkat, tombol `?`, jumlah baris, skor, kerapatan, combo |
| Progress bar | Persentase baris selesai terhadap target level |
| Kanvas | Alat tenun, benang lurus, celah benang, tiga alat, target halus/kuat, dan kain; teks penjelas permanen tidak ada |
| Panel samping | Hanya **Warna Benang**; istilah tenun tersedia di layar khusus menu |
| Catatan simulasi | Teks ringkas di menu bahwa simulasi disederhanakan dan detail alat dapat berbeda |

## 9. Pengaturan

Di menu:

- **Matikan suara** → mematikan efek suara.
- **Volume** → mengatur keras efek suara.

Pengaturan dan progres disimpan di browser yang sama. Berpindah browser atau profil dapat membuat progres tidak terlihat.

## 10. Tombol lain

| Tombol / kunci | Fungsi |
| --- | --- |
| `?` | Menyalakan/mematikan petunjuk di kanvas |
| **Ulangi** atau `R` | Mengulang level saat ini |
| **Menu** | Kembali ke menu utama |
| **Level Berikutnya** | Mencoba level berikutnya setelah hasil muncul |
| **Kembali ke Menu** | Kembali ke menu dari layar hasil |
| **Tutup** | Menutup bantuan/nama alat |
| **Cara Bermain** | Membuka empat langkah gerakan langsung |
| **Nama Alat** | Membuka daftar istilah alat dan benang di layar khusus |

## 11. Keterbatasan yang perlu diketahui

- Ini simulasi yang disederhanakan; bukan panduan teknis menenun.
- Detail alat dan istilah dapat berbeda di tiap daerah.
- UI memakai kata sederhana seperti celah benang, benang lurus, benang warna, pembawa benang, penekan benang, dan kain. Layar **Nama Alat** menambahkan istilah lain sebagai informasi.
- Petunjuk kanvas bersifat opsional dan tidak menggantikan instruksi di header atau layar **Cara Bermain**.
- Hanya dua minigame aktif; empat event lain belum dibuat.
- Belum ada uji browser manual, uji sentuh, uji audio, matriks perangkat, atau validasi komunitas budaya.
- Belum ada klaim bahwa permainan ini meningkatkan pemahaman; tidak ada evaluasi belajar yang dijalankan.
- Progres tidak dapat diekspor atau disinkronkan.

## 12. Jika ada masalah

Lihat bagian **Masalah umum** di `./INSTALLATION_GUIDE.md`. Untuk batasan teknis yang lebih rinci, lihat `./BUG_REPORT.md`.
