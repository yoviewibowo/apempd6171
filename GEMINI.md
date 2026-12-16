# APEM PD 6171 — Aplikasi Pemantauan dan Evaluasi Perjalanan Dinas 6171

## Ringkasan Proyek
Aplikasi web internal **BPS Kota Pontianak (6171)** untuk pemantauan kegiatan lapangan dan perjalanan dinas/translok pegawai dengan backend **Google Spreadsheet + Google Apps Script** (`backend/Code.gs`).

## Aturan Desain & UI
- **Gaya Visual**: Retro Pixel 8-bit / 16-bit dengan palet warna **Google Gemini** (Dark Mode sebagai default `#131314` / `#1e1f20` + Light Mode toggle `#f0f4f9` / `#ffffff`).
- **Larangan Efek CRT**: JANGAN menambahkan fitur toggle CRT maupun overlay scanline.
- **Bahasa Semi-Formal Kedinasan**: Karena digunakan secara resmi oleh pegawai BPS, hindari istilah gaming (seperti *Quest, Party, HP/XP, High-Score, Arcade, Boss*). Gunakan istilah kedinasan BPS (*Matriks Kalender, Rekapitulasi Pemerataan Translok, Detail Penugasan Lapangan, Log Data Perjalanan Dinas*).
- **Audio Halus**: Sediakan BGM 8-bit santai (tempo pelan, filter low-pass lembut) dan SFX klik lembut di seluruh tombol/kontrol tanpa terdengar berisik.
- **Layar Pembuka (Loading Screen)**: Menampilkan slot gambar/GIF rasio **1:1** (`assets/loading.gif`, dengan fallback SVG pixel otomatis jika file GIF belum ditambahkan) di tengah layar, diikuti judul `APEM PD 6171` dan progress bar pixel.

## Aturan Domain, Warna & Backend
- **5 Worksheet Google Sheets** (`backend/Code.gs`):
  1. `Transaksi_Translok`
  2. `Master_Pegawai`
  3. `Master_Wilayah_6171` (6 Kecamatan & 29 Kelurahan resmi Kota Pontianak)
  4. `Master_Kegiatan` (daftar survei/sensus & tim pengampunya)
  5. `Master_Peran` (PPL, PML, Koseka, Pengawas, Inda, Monev, Koordinasi)
- **Formulir Penugasan Bernomor 1–8**:
  1. Filter Tim Pengampu Kegiatan
  2. Nama Pegawai
  3. Tanggal / Rentang Tanggal (+ opsi Lewati Sabtu & Minggu)
  4. Kecamatan (6 Kecamatan Kota Pontianak)
  5. Kelurahan (29 Kelurahan tersaring otomatis)
  6. Nama Kegiatan Survei / Sensus (dari `Master_Kegiatan`)
  7. Sebagai / Peran di Lapangan (dari `Master_Peran`)
  8. Nomor Surat Tugas (wajib diisi)
- **Aturan Anti-Bentrok**: Validasi jadwal translok pegawai per tanggal harus aktif secara *live* di frontend (beserta tombol "Cari Tanggal Kosong Terdekat") dan di server-side (`LockService` pada `backend/Code.gs`).
- **Aturan Warna Lintas Tim & Legenda Ringkas**:
  - Legenda pada Tab `[1] MATRIKS KALENDER` (tepat di bawah toolbar & tombol `+ Tambah Penugasan`) menampilkan **6 Tim Pengampu** saja — BUKAN daftar survei/sensus:
    - `Tim IPDS`: `#4285f4`
    - `Tim Sosial`: `#9b72cb`
    - `Tim Distribusi`: `#d96570`
    - `Tim Produksi`: `#34a853`
    - `Tim Nerwilis`: `#fbbc04`
    - `Tim Umum & PST`: `#24c1e0`
  - Warna kotak matriks dan warna teks nama kegiatan di bawah nama pegawai pada *hover tooltip* **wajib mengikuti warna `Tim_Pengampu` kegiatan**, bukan warna tim asal pegawai.
