# APEM PD 6171 — BPS Kota Pontianak (6171)

**Aplikasi Pemantauan dan Evaluasi Perjalanan Dinas 6171** berbasis web dengan gaya **Retro Pixel Gemini** dan backend **Google Spreadsheet (Google Apps Script)**.

## Struktur Folder
```text
apem-pd-6171/
├── index.html             # Aplikasi web utama (siap jalankan langsung di browser)
├── GEMINI.md              # Panduan konteks & aturan proyek untuk Google Antigravity
├── README.md              # Panduan singkat instalasi & deployment
├── backend/
│   ├── Code.gs            # Kode Google Apps Script (5 worksheet + LockService)
│   └── appsscript.json    # Manifest Apps Script (siap pakai dengan clasp)
└── assets/
    └── README.txt         # Petunjuk meletakkan file loading.gif (rasio 1:1)
```

## Cara Membuka di Google Antigravity
1. Ekstrak file `apem-pd-6171.zip`.
2. Buka **Google Antigravity** -> klik **New Project** -> **Add Folder** -> pilih folder `apem-pd-6171`.
3. Agent Antigravity akan otomatis membaca `GEMINI.md` sebagai acuan desain dan aturan bisnis BPS Kota Pontianak.

## Cara Mengganti GIF Loading Screen
- Siapkan file animasi GIF berasio **1:1** (misalnya `256x256` atau `512x512`).
- Simpan di dalam folder `assets/` dengan nama `loading.gif` (`assets/loading.gif`).
- Muat ulang `index.html` di browser — aplikasi otomatis menampilkan `assets/loading.gif` tersebut.

## Cara Menghubungkan Backend Google Spreadsheet
1. Buat Google Spreadsheet baru di Google Drive.
2. Buka menu **Extensions -> Apps Script**.
3. Salin isi `backend/Code.gs` ke editor Apps Script, lalu simpan.
4. Pilih fungsi `setupSpreadsheet` di toolbar atas lalu klik **Run** (izinkan akses saat diminta). Ini akan otomatis membuat 5 worksheet beserta data awal 6 Kecamatan & 29 Kelurahan Kota Pontianak.
5. Klik **Deploy -> New deployment -> Web app**, pilih *Execute as: Me* dan *Who has access: Anyone*.
6. Salin **Web App URL**, buka aplikasi `index.html` -> masuk ke Tab **`[4] MASTER DATA & BACKEND`** -> tempel URL pada panel **Koneksi Live Google Spreadsheet** -> klik **Simpan & Sinkronisasi**.
