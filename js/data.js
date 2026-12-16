/* =====================================================================
   APEM PD 6171 — MASTER DATA, STATE & GOOGLE APPS SCRIPT FETCH CLIENT
   BPS Kota Pontianak (6171)
   ===================================================================== */
const STORAGE_KEY = 'apem_pd_6171_state_v1';
const GAS_URL_KEY = 'apem_pd_6171_gas_url';
const BACKEND_UNLOCK_KEY = 'apem_pd_6171_backend_unlocked';
const BUDGET_TARGET = 15000000;

/**
 * Hash PIN Tab [4] MASTER DATA & BACKEND (default PIN: 6171).
 * Untuk mengganti PIN, jalankan hashBackendPin('PIN_BARU') di console browser
 * lalu ganti nilai BACKEND_PIN_HASH di bawah ini.
 */
const BACKEND_PIN_HASH = 'b6a93b75db6bcbbe';

function hashBackendPin(pin) {
  const input = 'apem6171:' + String(pin || '').trim();
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (c + i + 17);
    h2 = Math.imul(h2, 0x01000193);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function verifyBackendPin(pin) {
  return hashBackendPin(pin) === BACKEND_PIN_HASH;
}

/**
 * Opsional: Tempel URL Web App Google Apps Script hasil Deploy di sini
 * sebagai URL default (atau isi langsung melalui Tab [4] MASTER DATA & BACKEND).
 * Contoh: 'https://script.google.com/macros/s/AKfycb.../exec'
 */
const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbx2S70r1WToeCSonK3HSStFrXlMCpy2Bslh2Bb9lgmSwjjzeIbRkBUQi3aNRV-HC6KuPQ/exec';

const TEAMS = [
  { name: 'Tim IPDS', color: '#4285f4', darkText: false },
  { name: 'Tim Sosial', color: '#9b72cb', darkText: false },
  { name: 'Tim Distribusi', color: '#d96570', darkText: false },
  { name: 'Tim Produksi', color: '#34a853', darkText: false },
  { name: 'Tim Nerwilis', color: '#fbbc04', darkText: true },
  { name: 'Tim Umum & PST', color: '#24c1e0', darkText: true },
];

const TEAM_COLOR_MAP = Object.fromEntries(TEAMS.map(t => [t.name, t.color]));
const TEAM_DARKTEXT_MAP = Object.fromEntries(TEAMS.map(t => [t.name, t.darkText]));

const WILAYAH_6171 = {
  'Pontianak Selatan': ['Akcaya', 'Benua Melayu Darat', 'Benua Melayu Laut', 'Kota Baru', 'Parit Tokaya'],
  'Pontianak Timur': ['Banjar Serasan', 'Dalam Bugis', 'Parit Mayor', 'Saigon', 'Tambelan Sampit', 'Tanjung Hilir', 'Tanjung Hulu'],
  'Pontianak Barat': ['Pal Lima', 'Sungai Beliung', 'Sungai Jawi Dalam', 'Sungai Jawi Luar'],
  'Pontianak Utara': ['Batu Layang', 'Siantan Hilir', 'Siantan Hulu', 'Siantan Tengah'],
  'Pontianak Kota': ['Darat Sekip', 'Mariana', 'Sungai Bangkong', 'Sungai Jawi', 'Tengah'],
  'Pontianak Tenggara': ['Bangka Belitung Darat', 'Bangka Belitung Laut', 'Bansir Darat', 'Bansir Laut'],
};

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];
const DOW_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function getSeedState() {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = (day) => `${y}-${m}-${String(day).padStart(2, '0')}`;

  const pegawai = [
    { nip: '199501012018021001', nama: 'Yovi Iswanto Wibowo, S.Tr.Stat.', timAsal: 'Tim IPDS', jabatan: 'Ketua Tim IPDS' },
    { nip: '199603122019031002', nama: 'Bagus Almahenzar, S.Tr.Stat.', timAsal: 'Tim IPDS', jabatan: 'Pranata Komputer' },
    { nip: '199705202020122003', nama: "Nurul Ni'mah, S.Tr.Stat.", timAsal: 'Tim IPDS', jabatan: 'Statistisi IPDS' },
    { nip: '198808152011012004', nama: 'Yuni Sriwinarni', timAsal: 'Tim IPDS', jabatan: 'Pengolah Data IPDS' },
    { nip: '199104102014122005', nama: 'Dwi Rahmawati, S.ST', timAsal: 'Tim Sosial', jabatan: 'Ketua Tim Sosial' },
    { nip: '199307222016021006', nama: 'Hendra Kusuma, S.Tr.Stat.', timAsal: 'Tim Distribusi', jabatan: 'Statistisi Distribusi' },
    { nip: '199011052014031007', nama: 'Rizky Pratama, S.ST', timAsal: 'Tim Produksi', jabatan: 'Statistisi Produksi' },
    { nip: '199202182015022008', nama: 'Siti Aminah, S.E.', timAsal: 'Tim Nerwilis', jabatan: 'Statistisi Nerwilis' },
    { nip: '198906252012121009', nama: 'Arif Budiman, S.ST', timAsal: 'Tim Umum & PST', jabatan: 'Koordinator PST' },
    { nip: '199409142018022010', nama: 'Nadia Kartika, S.Tr.Stat.', timAsal: 'Tim Sosial', jabatan: 'Statistisi Sosial' },
  ];

  const kegiatan = [
    { id: 'KEG-01', kode: 'WK', nama: 'Pemutakhiran Wilkerstat / Geotagging SLS', timPengampu: 'Tim IPDS', tarif: 170000 },
    { id: 'KEG-02', kode: 'SE', nama: 'Validasi Lapangan Sensus Ekonomi 2026', timPengampu: 'Tim IPDS', tarif: 170000 },
    { id: 'KEG-03', kode: 'SK', nama: 'Survei Angkatan Kerja Nasional (Sakernas)', timPengampu: 'Tim Sosial', tarif: 170000 },
    { id: 'KEG-04', kode: 'SN', nama: 'Survei Sosial Ekonomi Nasional (Susenas)', timPengampu: 'Tim Sosial', tarif: 170000 },
    { id: 'KEG-05', kode: 'SH', nama: 'Survei Harga Konsumen (SHK / Inflasi)', timPengampu: 'Tim Distribusi', tarif: 170000 },
    { id: 'KEG-06', kode: 'SP', nama: 'Survei Perdagangan & Jasa (VHTL)', timPengampu: 'Tim Distribusi', tarif: 170000 },
    { id: 'KEG-07', kode: 'KP', nama: 'Kerangka Sampel Area (KSA) & Ubinan', timPengampu: 'Tim Produksi', tarif: 170000 },
    { id: 'KEG-08', kode: 'IM', nama: 'Survei Industri Mikro dan Kecil (IMK)', timPengampu: 'Tim Produksi', tarif: 170000 },
    { id: 'KEG-09', kode: 'NP', nama: 'Survei Khusus Triwulanan PDRB (SKTNP)', timPengampu: 'Tim Nerwilis', tarif: 170000 },
    { id: 'KEG-10', kode: 'EP', nama: 'Pembinaan Statistik Sektoral & EPSS', timPengampu: 'Tim Umum & PST', tarif: 170000 },
  ];

  const peran = [
    { id: 'PRN-01', nama: 'PPL', deskripsi: 'Petugas Pendataan Lapangan' },
    { id: 'PRN-02', nama: 'PML', deskripsi: 'Petugas Pemeriksa Lapangan' },
    { id: 'PRN-03', nama: 'Koseka', deskripsi: 'Koordinator Sensus Kecamatan' },
    { id: 'PRN-04', nama: 'Pengawas', deskripsi: 'Pengawas / Supervisi Lapangan' },
    { id: 'PRN-05', nama: 'Inda', deskripsi: 'Instruktur Daerah / Pendamping' },
    { id: 'PRN-06', nama: 'Monev', deskripsi: 'Monitoring dan Evaluasi Lapangan' },
    { id: 'PRN-07', nama: 'Koordinasi', deskripsi: 'Koordinasi Instansi / Kelurahan' },
  ];

  // Contoh data awal — termasuk contoh lintas tim (Yovi IPDS mengerjakan Sakernas Tim Sosial warna ungu)
  const transaksi = [
    { id: 'TR-101', nip: '199501012018021001', tanggal: d(3), kecamatan: 'Pontianak Utara', kelurahan: 'Siantan Hulu', idKegiatan: 'KEG-03', peran: 'PML', nomorST: 'B-101/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-102', nip: '199501012018021001', tanggal: d(4), kecamatan: 'Pontianak Utara', kelurahan: 'Siantan Tengah', idKegiatan: 'KEG-03', peran: 'PML', nomorST: 'B-101/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-103', nip: '199501012018021001', tanggal: d(10), kecamatan: 'Pontianak Kota', kelurahan: 'Sungai Bangkong', idKegiatan: 'KEG-01', peran: 'Pengawas', nomorST: 'B-112/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-104', nip: '199501012018021001', tanggal: d(11), kecamatan: 'Pontianak Kota', kelurahan: 'Mariana', idKegiatan: 'KEG-01', peran: 'Pengawas', nomorST: 'B-112/61710/KP.340/12/2026', tarif: 170000 },

    { id: 'TR-105', nip: '199603122019031002', tanggal: d(2), kecamatan: 'Pontianak Barat', kelurahan: 'Sungai Jawi Luar', idKegiatan: 'KEG-02', peran: 'Monev', nomorST: 'B-104/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-106', nip: '199603122019031002', tanggal: d(3), kecamatan: 'Pontianak Barat', kelurahan: 'Pal Lima', idKegiatan: 'KEG-02', peran: 'Monev', nomorST: 'B-104/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-107', nip: '199603122019031002', tanggal: d(15), kecamatan: 'Pontianak Selatan', kelurahan: 'Akcaya', idKegiatan: 'KEG-05', peran: 'PML', nomorST: 'B-130/61710/KP.340/12/2026', tarif: 170000 },

    { id: 'TR-108', nip: '199705202020122003', tanggal: d(8), kecamatan: 'Pontianak Tenggara', kelurahan: 'Bansir Darat', idKegiatan: 'KEG-01', peran: 'PPL', nomorST: 'B-115/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-109', nip: '199705202020122003', tanggal: d(9), kecamatan: 'Pontianak Tenggara', kelurahan: 'Bansir Laut', idKegiatan: 'KEG-01', peran: 'PPL', nomorST: 'B-115/61710/KP.340/12/2026', tarif: 170000 },

    { id: 'TR-110', nip: '198808152011012004', tanggal: d(11), kecamatan: 'Pontianak Timur', kelurahan: 'Dalam Bugis', idKegiatan: 'KEG-04', peran: 'PML', nomorST: 'B-118/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-111', nip: '198808152011012004', tanggal: d(12), kecamatan: 'Pontianak Timur', kelurahan: 'Saigon', idKegiatan: 'KEG-04', peran: 'PML', nomorST: 'B-118/61710/KP.340/12/2026', tarif: 170000 },

    { id: 'TR-112', nip: '199104102014122005', tanggal: d(4), kecamatan: 'Pontianak Selatan', kelurahan: 'Parit Tokaya', idKegiatan: 'KEG-04', peran: 'Koseka', nomorST: 'B-108/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-113', nip: '199104102014122005', tanggal: d(5), kecamatan: 'Pontianak Selatan', kelurahan: 'Kota Baru', idKegiatan: 'KEG-04', peran: 'Koseka', nomorST: 'B-108/61710/KP.340/12/2026', tarif: 170000 },

    { id: 'TR-114', nip: '199307222016021006', tanggal: d(9), kecamatan: 'Pontianak Kota', kelurahan: 'Darat Sekip', idKegiatan: 'KEG-05', peran: 'PPL', nomorST: 'B-120/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-115', nip: '199307222016021006', tanggal: d(10), kecamatan: 'Pontianak Kota', kelurahan: 'Tengah', idKegiatan: 'KEG-05', peran: 'PPL', nomorST: 'B-120/61710/KP.340/12/2026', tarif: 170000 },

    { id: 'TR-116', nip: '199011052014031007', tanggal: d(16), kecamatan: 'Pontianak Utara', kelurahan: 'Batu Layang', idKegiatan: 'KEG-07', peran: 'Pengawas', nomorST: 'B-132/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-117', nip: '199011052014031007', tanggal: d(17), kecamatan: 'Pontianak Utara', kelurahan: 'Siantan Hilir', idKegiatan: 'KEG-07', peran: 'Pengawas', nomorST: 'B-132/61710/KP.340/12/2026', tarif: 170000 },

    { id: 'TR-118', nip: '199202182015022008', tanggal: d(18), kecamatan: 'Pontianak Selatan', kelurahan: 'Benua Melayu Darat', idKegiatan: 'KEG-09', peran: 'Monev', nomorST: 'B-135/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-119', nip: '198906252012121009', tanggal: d(12), kecamatan: 'Pontianak Kota', kelurahan: 'Sungai Jawi', idKegiatan: 'KEG-10', peran: 'Koordinasi', nomorST: 'B-122/61710/KP.340/12/2026', tarif: 170000 },
    { id: 'TR-120', nip: '199409142018022010', tanggal: d(15), kecamatan: 'Pontianak Timur', kelurahan: 'Tanjung Hulu', idKegiatan: 'KEG-03', peran: 'PPL', nomorST: 'B-129/61710/KP.340/12/2026', tarif: 170000 },
  ];

  return { pegawai, kegiatan, peran, transaksi };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return getSeedState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getWilayahMap() {
  return (state && state.wilayah && Object.keys(state.wilayah).length)
    ? state.wilayah
    : WILAYAH_6171;
}

let state = loadState();
let ui = {
  month: new Date().getMonth(),
  year: new Date().getFullYear(),
  empTeamFilter: 'ALL',
  empSearch: '',
  legendTeamFilter: 'ALL',
  logPeriodFilter: 'ALL',
  dateMode: 'single',
  selectedDetailId: null,
  gasUrl: (localStorage.getItem(GAS_URL_KEY) || DEFAULT_GAS_URL).trim(),
};

/* =====================================================================
   GOOGLE APPS SCRIPT WEB APP FETCH CLIENT (backend/Code.gs)
   - GET  ?action=ping | ?action=getAll
   - POST text/plain JSON body (tanpa CORS preflight OPTIONS)
   ===================================================================== */
const GasClient = (() => {
  function getUrl(customUrl) {
    return String(customUrl !== undefined ? customUrl : ui.gasUrl || '').trim();
  }

  function buildUrl(baseUrl, params = {}) {
    let parsed;
    try {
      parsed = new URL(baseUrl);
    } catch (e) {
      throw new Error('Format URL Web App Google Apps Script tidak valid.');
    }
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null) {
        parsed.searchParams.set(key, String(val));
      }
    });
    return parsed.toString();
  }

  async function parseJsonResponse(res) {
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} (${res.statusText || 'Gagal terhubung ke GAS'})`);
    }
    const rawText = await res.text();
    let json;
    try {
      json = JSON.parse(rawText);
    } catch (e) {
      throw new Error('Respon server bukan JSON. Pastikan Web App di-deploy dengan akses "Anyone".');
    }
    if (!json.ok) {
      const err = new Error(json.error || 'Permintaan ke Google Apps Script gagal.');
      err.payload = json;
      throw err;
    }
    return json;
  }

  async function get(action = 'getAll', customUrl) {
    const baseUrl = getUrl(customUrl);
    if (!baseUrl) return { ok: true, localOnly: true };

    const targetUrl = buildUrl(baseUrl, { action });
    const res = await fetch(targetUrl, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });
    return parseJsonResponse(res);
  }

  async function post(payload, customUrl) {
    const baseUrl = getUrl(customUrl);
    if (!baseUrl) return { ok: true, localOnly: true };

    const targetUrl = buildUrl(baseUrl);
    const res = await fetch(targetUrl, {
      method: 'POST',
      redirect: 'follow',
      // Gunakan text/plain agar browser tidak mengirim CORS preflight OPTIONS ke Apps Script
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    return parseJsonResponse(res);
  }

  function mapRemoteData(data) {
    const mapped = {};

    if (Array.isArray(data.pegawai) && data.pegawai.length) {
      mapped.pegawai = data.pegawai
        .filter(r => r && (String(r.NIP || '').trim() || String(r.Nama_Pegawai || '').trim()))
        .filter(r => !r.Status_Aktif || String(r.Status_Aktif).trim().toLowerCase() !== 'nonaktif')
        .map(r => ({
          nip: String(r.NIP || '').trim(),
          nama: String(r.Nama_Pegawai || '').trim(),
          timAsal: String(r.Tim_Asal || 'Tim IPDS').trim(),
          jabatan: String(r.Jabatan || '').trim(),
        }));
    }

    if (Array.isArray(data.kegiatan) && data.kegiatan.length) {
      mapped.kegiatan = data.kegiatan
        .filter(r => r && (String(r.ID_Kegiatan || '').trim() || String(r.Nama_Kegiatan || '').trim()))
        .map(r => ({
          id: String(r.ID_Kegiatan || '').trim(),
          kode: String(r.Kode_2Huruf || '').trim(),
          nama: String(r.Nama_Kegiatan || '').trim(),
          timPengampu: String(r.Tim_Pengampu || 'Tim IPDS').trim(),
          tarif: Number(r.Tarif_Translok) || 170000,
        }));
    }

    if (Array.isArray(data.peran) && data.peran.length) {
      mapped.peran = data.peran
        .filter(r => r && (String(r.ID_Peran || '').trim() || String(r.Nama_Peran || '').trim()))
        .map(r => ({
          id: String(r.ID_Peran || '').trim(),
          nama: String(r.Nama_Peran || '').trim(),
          deskripsi: String(r.Deskripsi || '').trim(),
        }));
    }

    if (Array.isArray(data.wilayah) && data.wilayah.length) {
      const wilayahMap = {};
      data.wilayah.forEach(r => {
        const kec = String(r.Kecamatan || '').trim();
        const kel = String(r.Kelurahan || '').trim();
        if (!kec || !kel) return;
        if (!wilayahMap[kec]) wilayahMap[kec] = [];
        if (!wilayahMap[kec].includes(kel)) wilayahMap[kec].push(kel);
      });
      if (Object.keys(wilayahMap).length) {
        mapped.wilayah = wilayahMap;
      }
    }

    if (Array.isArray(data.transaksi)) {
      mapped.transaksi = data.transaksi
        .filter(r => r && (String(r.ID_Transaksi || '').trim() || (String(r.NIP || '').trim() && String(r.Tanggal || '').trim())))
        .map(r => ({
          id: String(r.ID_Transaksi || '').trim(),
          nip: String(r.NIP || '').trim(),
          tanggal: String(r.Tanggal || '').slice(0, 10),
          kecamatan: String(r.Kecamatan || '').trim(),
          kelurahan: String(r.Kelurahan || '').trim(),
          idKegiatan: String(r.ID_Kegiatan || '').trim(),
          peran: String(r.Peran || '').trim(),
          nomorST: String(r.Nomor_Surat_Tugas || '').trim(),
          tarif: Number(r.Estimasi_Translok) || 170000,
        }));
    }

    return mapped;
  }

  return {
    isConfigured: (customUrl) => Boolean(getUrl(customUrl)),
    ping: (customUrl) => get('ping', customUrl),
    getAll: async (customUrl) => {
      const json = await get('getAll', customUrl);
      return json.localOnly ? json : { ...json, mapped: mapRemoteData(json.data || {}) };
    },
    post,
    addTransaksi: (data, customUrl) => post({ action: 'addTransaksi', ...data }, customUrl),
    deleteTransaksi: (id, customUrl) => post({ action: 'deleteTransaksi', id }, customUrl),
    addKegiatan: (data, customUrl) => post({ action: 'addKegiatan', ...data }, customUrl),
    deleteKegiatan: (id, customUrl) => post({ action: 'deleteKegiatan', id }, customUrl),
    addPeran: (data, customUrl) => post({ action: 'addPeran', ...data }, customUrl),
    deletePeran: (id, customUrl) => post({ action: 'deletePeran', id }, customUrl),
  };
})();
