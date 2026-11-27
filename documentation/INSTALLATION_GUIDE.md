# INSTALLATION GUIDE — GEDOGAN: THE ART OF WEAVING

Status: **VERTICAL_SLICE — panduan menjalankan prototipe, bukan panduan deploy produksi**.

## 1. Kebutuhan

| Kebutuhan | Alasan | Catatan |
| --- | --- | --- |
| Node.js | Menjalankan `npm test` dan `node --check` | Tidak ada paket yang perlu dipasang |
| Python 3 | Menjalankan skrip `serve` dari `../package.json` | Bisa diganti server statis lain |
| Browser modern dengan ES module, Canvas 2D, dan WebAudio | Menjalankan game | Chrome/Edge/Firefox/Safari versi recent; belum diuji matriksnya |

Tidak ada `npm install`, build step, atau variabel lingkungan.

## 2. Menjalankan test

Dari folder `GEDOGAN/`:

```powershell
npm test
```

Hasil yang diharapkan pada kondisi saat dokumen dibuat: 15 test, 15 PASS, 0 FAIL.

Pemeriksaan sintaks opsional:

```powershell
node --check src/main.js
```

Lakukan untuk ke-15 berkas JavaScript di `src/` seperti tercantum di `./TESTING.md`. Hasil yang tercatat: 15/15 PASS.

## 3. Menjalankan game

Dari folder `GEDOGAN/`:

```powershell
npm run serve
```

Skrip ini menjalankan:

```text
python -m http.server 8765 --directory .
```

Buka di browser:

```text
http://localhost:8765/index.html
```

Alternatif tanpa npm:

```powershell
python -m http.server 8765 --directory "C:\Users\COLORFUL\Documents\BUDAYA GO\GEDOGAN"
```

## 4. Mengapa harus lewat HTTP

`../index.html` memuat `../src/main.js` sebagai ES module (`type="module"`). Banyak browser menolak modul jika dibuka langsung dengan `file://` karena pembatasan CORS. Gunakan server statis lokal seperti di atas.

## 5. Mencoba interaksi langsung

Setelah game terbuka:

1. Tarik **kayu pembuka** ke bawah sampai garis target, lalu lepas.
2. Seret **pembawa benang** dari tepi kiri sampai tepi kanan alat, lalu lepas di lingkaran target di ujung kanan.
3. Tekan **penekan benang** ke bawah sampai garis target, lalu lepas.
4. Ulangi sampai target baris kain tercapai.

Instruksi singkat selalu tersedia di header: **Tarik kayu pembuka.**, **Seret pembawa benang ke ujung kanan.**, atau **Tekan papan pemadat.** sesuai fase.

Petunjuk di kanvas menyala otomatis hanya pada baris pertama level 1. Tombol `?` di header menyalakan/mematikan petunjuk; saat mati, target tetap terlihat sangat halus. Spasi/Enter dapat dipakai sebagai fallback keyboard, bukan tombol tampilan. Lingkaran warna di panel **Warna Benang** hanya memilih warna benang, bukan menggantikan gerakan di atas. Daftar istilah alat ada di layar khusus menu.

Petunjuk lebih lengkap ada di `./USER_MANUAL.md`.

## 6. Struktur yang dipakai saat runtime

```text
index.html
styles.css
src/main.js
src/config.js
src/core/
src/render/
src/systems/
tests/logic.test.mjs
documentation/
```

Tidak ada folder `node_modules`, `dist`, atau `build` yang diperlukan.

## 7. Masalah umum

| Gejala | Penyebab mungkin | Tindakan |
| --- | --- | --- |
| Halaman kosong / modul gagal | Dibuka dari `file://` | Buka melalui `http://localhost:8765` |
| Port 8765 sudah dipakai | Server lain aktif | Ganti port, misalnya `python -m http.server 8766 --directory .`, lalu buka URL sesuai port |
| Tidak ada suara | AudioContext belum diizinkan atau `Matikan suara` aktif | Klik tombol mulai/setelah interaksi pengguna; periksa checkbox di menu |
| Test gagal | Node.js tidak tersedia atau file test berubah | Jalankan `node --version`, lalu `npm test` dari folder `GEDOGAN` |
| Progres tidak muncul | `localStorage` browser dinonaktifkan atau profil berbeda | Periksa pengaturan browser; progres tidak sinkron antarperangkat |
| Alat tidak merespons saat diseret | Pointer berada di luar zona alat aktif, atau minigame sedang terbuka | Ikuti instruksi di header, nyalakan `?` bila perlu, dan selesaikan minigame lebih dulu |
| Petunjuk tidak muncul | Kondisi otomatis tidak terpenuhi atau petunjuk sedang dimatikan | Klik `?` di header game untuk mengubah status petunjuk |

## 8. Yang belum tersedia

- Hosting produksi, domain, HTTPS, dan CI/CD.
- PWA/service worker atau klaim offline.
- Instalator, APK, atau bundling aset.
- Migrasi data progres antarversi selain kunci `v1`.
- Konfigurasi khusus per browser/perangkat; matriks belum diuji.
- Uji sentuh dan audio nyata.

## 9. Ringkasan

Untuk mencoba vertical slice, cukup jalankan server statis lokal dan buka `index.html`. Untuk memastikan logika masih benar, jalankan `npm test` sebelum melakukan perubahan kode.
