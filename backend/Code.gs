/**
 * ============================================================================
 * APEM PD 6171 — Aplikasi Pemantauan dan Evaluasi Perjalanan Dinas 6171
 * Backend Google Apps Script (BPS Kota Pontianak)
 * ============================================================================
 * Arsitektur 5 Worksheet:
 *   1. Transaksi_Translok
 *   2. Master_Pegawai
 *   3. Master_Wilayah_6171 (6 Kecamatan, 29 Kelurahan Kota Pontianak)
 *   4. Master_Kegiatan
 *   5. Master_Peran
 *
 * Cara Deploy:
 *   1. Buat Google Spreadsheet baru, lalu buka Extensions -> Apps Script.
 *   2. Tempel seluruh kode ini ke file Code.gs dan simpan.
 *   3. Jalankan fungsi `setupSpreadsheet` satu kali untuk membuat 5 worksheet & data awal.
 *   4. Klik Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone (atau Anyone within bps.go.id)
 *   5. Salin Web App URL dan tempel di Tab [4] MASTER DATA & BACKEND pada aplikasi web.
 * ============================================================================
 */

const SHEETS = {
  TRANSAKSI: 'Transaksi_Translok',
  PEGAWAI: 'Master_Pegawai',
  WILAYAH: 'Master_Wilayah_6171',
  KEGIATAN: 'Master_Kegiatan',
  PERAN: 'Master_Peran',
};

const TEAM_COLORS = {
  'Tim IPDS': '#4285f4',
  'Tim Sosial': '#9b72cb',
  'Tim Distribusi': '#d96570',
  'Tim Produksi': '#34a853',
  'Tim Nerwilis': '#fbbc04',
  'Tim Umum & PST': '#24c1e0',
};

/**
 * Jalankan fungsi ini SATU KALI untuk inisialisasi 5 worksheet + data awal BPS Kota Pontianak.
 */
function setupSpreadsheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const definitions = [
    {
      name: SHEETS.TRANSAKSI,
      headers: [
        'ID_Transaksi', 'Timestamp_Input', 'NIP', 'Nama_Pegawai', 'Tim_Asal',
        'Tanggal', 'Kecamatan', 'Kelurahan', 'ID_Kegiatan', 'Nama_Kegiatan',
        'Kode_Kegiatan', 'Tim_Pengampu', 'Warna_Hex', 'Peran',
        'Nomor_Surat_Tugas', 'Estimasi_Translok', 'Keterangan'
      ],
      rows: [],
    },
    {
      name: SHEETS.PEGAWAI,
      headers: ['NIP', 'Nama_Pegawai', 'Tim_Asal', 'Jabatan', 'Status_Aktif'],
      rows: [
        ['199501012018021001', 'Yovi Iswanto Wibowo, S.Tr.Stat.', 'Tim IPDS', 'Ketua Tim IPDS / Statistisi', 'Aktif'],
        ['199603122019031002', 'Bagus Almahenzar, S.Tr.Stat.', 'Tim IPDS', 'Pranata Komputer / IPDS', 'Aktif'],
        ['199705202020122003', "Nurul Ni'mah, S.Tr.Stat.", 'Tim IPDS', 'Statistisi IPDS', 'Aktif'],
        ['198808152011012004', 'Yuni Sriwinarni', 'Tim IPDS', 'Pengolah Data IPDS', 'Aktif'],
        ['199104102014122005', 'Dwi Rahmawati, S.ST', 'Tim Sosial', 'Ketua Tim Statistik Sosial', 'Aktif'],
        ['199307222016021006', 'Hendra Kusuma, S.Tr.Stat.', 'Tim Distribusi', 'Statistisi Distribusi', 'Aktif'],
        ['199011052014031007', 'Rizky Pratama, S.ST', 'Tim Produksi', 'Statistisi Produksi', 'Aktif'],
        ['199202182015022008', 'Siti Aminah, S.E.', 'Tim Nerwilis', 'Statistisi Nerwilis', 'Aktif'],
        ['198906252012121009', 'Arif Budiman, S.ST', 'Tim Umum & PST', 'Koordinator PST', 'Aktif'],
        ['199409142018022010', 'Nadia Kartika, S.Tr.Stat.', 'Tim Sosial', 'Statistisi Sosial', 'Aktif'],
      ],
    },
    {
      name: SHEETS.WILAYAH,
      headers: ['Kode_Kec', 'Kecamatan', 'Kode_Kel', 'Kelurahan'],
      rows: [
        ['6171010', 'Pontianak Selatan', '6171010001', 'Akcaya'],
        ['6171010', 'Pontianak Selatan', '6171010002', 'Benua Melayu Darat'],
        ['6171010', 'Pontianak Selatan', '6171010003', 'Benua Melayu Laut'],
        ['6171010', 'Pontianak Selatan', '6171010004', 'Kota Baru'],
        ['6171010', 'Pontianak Selatan', '6171010005', 'Parit Tokaya'],
        ['6171020', 'Pontianak Timur', '6171020001', 'Banjar Serasan'],
        ['6171020', 'Pontianak Timur', '6171020002', 'Dalam Bugis'],
        ['6171020', 'Pontianak Timur', '6171020003', 'Parit Mayor'],
        ['6171020', 'Pontianak Timur', '6171020004', 'Saigon'],
        ['6171020', 'Pontianak Timur', '6171020005', 'Tambelan Sampit'],
        ['6171020', 'Pontianak Timur', '6171020006', 'Tanjung Hilir'],
        ['6171020', 'Pontianak Timur', '6171020007', 'Tanjung Hulu'],
        ['6171030', 'Pontianak Barat', '6171030001', 'Pal Lima'],
        ['6171030', 'Pontianak Barat', '6171030002', 'Sungai Beliung'],
        ['6171030', 'Pontianak Barat', '6171030003', 'Sungai Jawi Dalam'],
        ['6171030', 'Pontianak Barat', '6171030004', 'Sungai Jawi Luar'],
        ['6171040', 'Pontianak Utara', '6171040001', 'Batu Layang'],
        ['6171040', 'Pontianak Utara', '6171040002', 'Siantan Hilir'],
        ['6171040', 'Pontianak Utara', '6171040003', 'Siantan Hulu'],
        ['6171040', 'Pontianak Utara', '6171040004', 'Siantan Tengah'],
        ['6171050', 'Pontianak Kota', '6171050001', 'Darat Sekip'],
        ['6171050', 'Pontianak Kota', '6171050002', 'Mariana'],
        ['6171050', 'Pontianak Kota', '6171050003', 'Sungai Bangkong'],
        ['6171050', 'Pontianak Kota', '6171050004', 'Sungai Jawi'],
        ['6171050', 'Pontianak Kota', '6171050005', 'Tengah'],
        ['6171011', 'Pontianak Tenggara', '6171011001', 'Bangka Belitung Darat'],
        ['6171011', 'Pontianak Tenggara', '6171011002', 'Bangka Belitung Laut'],
        ['6171011', 'Pontianak Tenggara', '6171011003', 'Bansir Darat'],
        ['6171011', 'Pontianak Tenggara', '6171011004', 'Bansir Laut'],
      ],
    },
    {
      name: SHEETS.KEGIATAN,
      headers: ['ID_Kegiatan', 'Kode_2Huruf', 'Nama_Kegiatan', 'Tim_Pengampu', 'Warna_Hex', 'Tarif_Translok'],
      rows: [
        ['KEG-01', 'WK', 'Pemutakhiran Wilkerstat / Geotagging SLS', 'Tim IPDS', '#4285f4', 170000],
        ['KEG-02', 'SE', 'Validasi Lapangan Sensus Ekonomi 2026', 'Tim IPDS', '#4285f4', 170000],
        ['KEG-03', 'SK', 'Survei Angkatan Kerja Nasional (Sakernas)', 'Tim Sosial', '#9b72cb', 170000],
        ['KEG-04', 'SN', 'Survei Sosial Ekonomi Nasional (Susenas)', 'Tim Sosial', '#9b72cb', 170000],
        ['KEG-05', 'SH', 'Survei Harga Konsumen (SHK / Inflasi)', 'Tim Distribusi', '#d96570', 170000],
        ['KEG-06', 'SP', 'Survei Perdagangan & Jasa (VHTL)', 'Tim Distribusi', '#d96570', 170000],
        ['KEG-07', 'KP', 'Kerangka Sampel Area (KSA) & Ubinan', 'Tim Produksi', '#34a853', 170000],
        ['KEG-08', 'IM', 'Survei Industri Mikro dan Kecil (IMK)', 'Tim Produksi', '#34a853', 170000],
        ['KEG-09', 'SKT', 'Survei Khusus Triwulanan PDRB (SKTNP)', 'Tim Nerwilis', '#fbbc04', 170000],
        ['KEG-10', 'EP', 'Pembinaan Statistik Sektoral & EPSS', 'Tim Umum & PST', '#24c1e0', 170000],
      ],
    },
    {
      name: SHEETS.PERAN,
      headers: ['ID_Peran', 'Nama_Peran', 'Deskripsi'],
      rows: [
        ['PRN-01', 'PPL', 'Petugas Pendataan Lapangan'],
        ['PRN-02', 'PML', 'Petugas Pemeriksa Lapangan'],
        ['PRN-03', 'Koseka', 'Koordinator Sensus Kecamatan'],
        ['PRN-04', 'Pengawas', 'Pengawas / Supervisi Lapangan'],
        ['PRN-05', 'Inda', 'Instruktur Daerah / Pendamping'],
        ['PRN-06', 'Monev', 'Monitoring dan Evaluasi Lapangan'],
        ['PRN-07', 'Koordinasi', 'Koordinasi Instansi / Kelurahan'],
      ],
    },
  ];

  definitions.forEach(def => {
    let sheet = ss.getSheetByName(def.name);
    if (!sheet) {
      sheet = ss.insertSheet(def.name);
    }
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
      sheet.getRange(1, 1, 1, def.headers.length)
        .setFontWeight('bold')
        .setBackground('#1e1f20')
        .setFontColor('#ffffff');
      sheet.setFrozenRows(1);
      if (def.rows.length > 0) {
        sheet.getRange(2, 1, def.rows.length, def.headers.length).setValues(def.rows);
      }
      sheet.autoResizeColumns(1, def.headers.length);
    }
  });

  return 'Setup 5 worksheet APEM PD 6171 selesai.';
}

/**
 * HTTP GET Handler
 * ?action=ping    -> cek koneksi
 * ?action=getAll  -> ambil seluruh data master & transaksi
 */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'getAll';

  try {
    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        app: 'APEM PD 6171',
        unit: 'BPS Kota Pontianak (6171)',
        timestamp: new Date().toISOString(),
      });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    return jsonResponse_({
      ok: true,
      data: {
        transaksi: readSheetObjects_(ss, SHEETS.TRANSAKSI),
        pegawai: readSheetObjects_(ss, SHEETS.PEGAWAI),
        wilayah: readSheetObjects_(ss, SHEETS.WILAYAH),
        kegiatan: readSheetObjects_(ss, SHEETS.KEGIATAN),
        peran: readSheetObjects_(ss, SHEETS.PERAN),
      },
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

/**
 * HTTP POST Handler (dilindungi LockService untuk mencegah bentrok/double-claim translok)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return jsonResponse_({ ok: false, error: 'Server sibuk memproses permintaan lain. Silakan coba beberapa detik lagi.' });
  }

  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const action = payload.action;
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'addTransaksi') {
      return handleAddTransaksi_(ss, payload);
    }
    if (action === 'deleteTransaksi') {
      return handleDeleteByColumn_(ss, SHEETS.TRANSAKSI, 'ID_Transaksi', payload.id);
    }
    if (action === 'addKegiatan') {
      return handleAddKegiatan_(ss, payload);
    }
    if (action === 'deleteKegiatan') {
      return handleDeleteByColumn_(ss, SHEETS.KEGIATAN, 'ID_Kegiatan', payload.id);
    }
    if (action === 'addPeran') {
      return handleAddPeran_(ss, payload);
    }
    if (action === 'deletePeran') {
      return handleDeleteByColumn_(ss, SHEETS.PERAN, 'ID_Peran', payload.id);
    }

    return jsonResponse_({ ok: false, error: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Simpan 1 atau lebih tanggal penugasan dengan validasi anti-bentrok server-side.
 */
function handleAddTransaksi_(ss, payload) {
  const dates = payload.dates || [];
  if (!payload.nip || !payload.namaPegawai || !dates.length || !payload.nomorST) {
    return jsonResponse_({ ok: false, error: 'Data wajib belum lengkap (Pegawai, Tanggal, dan Nomor Surat Tugas harus diisi).' });
  }

  const sheet = ss.getSheetByName(SHEETS.TRANSAKSI);
  const existing = readSheetObjects_(ss, SHEETS.TRANSAKSI);

  // Validasi bentrok tanggal untuk pegawai yang sama
  const conflicts = [];
  dates.forEach(tgl => {
    const hit = existing.find(row => String(row.NIP) === String(payload.nip) && formatDateCell_(row.Tanggal) === tgl);
    if (hit) {
      conflicts.push({
        tanggal: tgl,
        kegiatan: hit.Nama_Kegiatan,
        nomorST: hit.Nomor_Surat_Tugas,
      });
    }
  });

  if (conflicts.length > 0) {
    return jsonResponse_({
      ok: false,
      conflict: true,
      error: 'Terdeteksi bentrok jadwal translok pada tanggal: ' + conflicts.map(c => c.tanggal).join(', '),
      conflicts: conflicts,
    });
  }

  const now = new Date().toISOString();
  const warna = TEAM_COLORS[payload.timPengampu] || payload.warnaHex || '#4285f4';
  const tarif = Number(payload.estimasiTranslok) || 170000;
  const createdIds = [];

  const rowsToInsert = dates.map((tgl, idx) => {
    const id = 'TR-' + Date.now() + '-' + (idx + 1);
    createdIds.push(id);
    return [
      id,
      now,
      payload.nip,
      payload.namaPegawai,
      payload.timAsal || '',
      tgl,
      payload.kecamatan || '',
      payload.kelurahan || '',
      payload.idKegiatan || '',
      payload.namaKegiatan || '',
      payload.kodeKegiatan || '',
      payload.timPengampu || '',
      warna,
      payload.peran || '',
      payload.nomorST,
      tarif,
      payload.keterangan || '',
    ];
  });

  sheet.getRange(sheet.getLastRow() + 1, 1, rowsToInsert.length, rowsToInsert[0].length).setValues(rowsToInsert);

  return jsonResponse_({
    ok: true,
    message: rowsToInsert.length + ' hari penugasan berhasil disimpan.',
    ids: createdIds,
  });
}

function handleAddKegiatan_(ss, payload) {
  const sheet = ss.getSheetByName(SHEETS.KEGIATAN);
  const id = payload.id || ('KEG-' + Date.now().toString().slice(-4));
  const warna = TEAM_COLORS[payload.timPengampu] || '#4285f4';
  sheet.appendRow([
    id,
    String(payload.kode || 'KG').toUpperCase().slice(0, 3),
    payload.nama,
    payload.timPengampu,
    warna,
    Number(payload.tarif) || 170000,
  ]);
  return jsonResponse_({ ok: true, id: id });
}

function handleAddPeran_(ss, payload) {
  const sheet = ss.getSheetByName(SHEETS.PERAN);
  const id = payload.id || ('PRN-' + Date.now().toString().slice(-4));
  sheet.appendRow([id, payload.nama, payload.deskripsi || '']);
  return jsonResponse_({ ok: true, id: id });
}

function handleDeleteByColumn_(ss, sheetName, colName, targetValue) {
  const sheet = ss.getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return jsonResponse_({ ok: false, error: 'Data kosong.' });

  const colIdx = data[0].indexOf(colName);
  if (colIdx === -1) return jsonResponse_({ ok: false, error: 'Kolom tidak ditemukan: ' + colName });

  for (let i = data.length - 1; i >= 1; i--) {
    if (String(data[i][colIdx]) === String(targetValue)) {
      sheet.deleteRow(i + 1);
      return jsonResponse_({ ok: true, deletedId: targetValue });
    }
  }
  return jsonResponse_({ ok: false, error: 'ID tidak ditemukan: ' + targetValue });
}

function readSheetObjects_(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  return values.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      let val = row[i];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      }
      obj[h] = val;
    });
    return obj;
  });
}

function formatDateCell_(val) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(val).slice(0, 10);
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
