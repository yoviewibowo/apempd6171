/* =====================================================================
   APEM PD 6171 — APPLICATION UI, RENDERER & EVENT CONTROLLER
   BPS Kota Pontianak (6171)
   ===================================================================== */

/* =====================================================================
   SPLASH SCREEN CONTROLLER
   ===================================================================== */
function runSplashScreen() {
  const splash = document.getElementById('splash-screen');
  const bar = document.getElementById('splash-bar');
  const status = document.getElementById('splash-status');
  splash.classList.remove('hidden');
  bar.style.width = '0%';

  const stages = [
    { pct: 25, text: 'Menyiapkan Master Pegawai & 29 Kelurahan 6171...' },
    { pct: 60, text: 'Memuat Master Kegiatan & Master Peran...' },
    { pct: 90, text: 'Mengkalibrasi Radar Bentrok Translok...' },
    { pct: 100, text: 'Siap digunakan — BPS Kota Pontianak' },
  ];

  stages.forEach((st, idx) => {
    setTimeout(() => {
      bar.style.width = st.pct + '%';
      status.textContent = st.text;
    }, 220 * (idx + 1));
  });

  setTimeout(() => {
    splash.classList.add('hidden');
  }, 1250);
}

/* =====================================================================
   HELPERS
   ===================================================================== */
function getPegawai(nip) {
  return state.pegawai.find(p => p.nip === nip) || { nip, nama: nip, timAsal: 'Tim IPDS', jabatan: '' };
}
function getKegiatan(id) {
  return state.kegiatan.find(k => k.id === id) || { id, kode: 'KG', nama: 'Kegiatan Lapangan', timPengampu: 'Tim IPDS', tarif: 170000 };
}
function getTeamColor(teamName) {
  return TEAM_COLOR_MAP[teamName] || '#4285f4';
}
function isTeamDarkText(teamName) {
  return Boolean(TEAM_DARKTEXT_MAP[teamName]);
}
function getInitials(name) {
  const parts = name.replace(/,.*$/, '').trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
}
function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}
function formatDateID(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
}
function toISO(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function expandDates(startIso, endIso, skipWeekend) {
  if (!startIso) return [];
  const s = new Date(startIso + 'T00:00:00');
  const e = endIso ? new Date(endIso + 'T00:00:00') : new Date(startIso + 'T00:00:00');
  if (isNaN(s) || isNaN(e) || e < s) return [];
  const out = [];
  const cur = new Date(s);
  while (cur <= e && out.length < 62) {
    const dow = cur.getDay();
    if (!skipWeekend || (dow !== 0 && dow !== 6)) {
      out.push(toISO(cur));
    }
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
async function withButtonLoading(btn, loadingText, asyncFn) {
  if (!btn) return asyncFn();
  if (btn.disabled) return;
  const originalText = btn.textContent;
  btn.disabled = true;
  if (loadingText) btn.textContent = loadingText;
  try {
    return await asyncFn();
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}
function showToast(msg, type = 'info') {
  const wrap = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `px-toast ${type}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

/* =====================================================================
   RENDER: TAB 1 (MATRIKS KALENDER & LEGENDA 6 TIM PENGAMPU)
   ===================================================================== */
function renderLegendBar() {
  const container = document.getElementById('team-legend-container');
  let html = `<span class="legend-label-head">TIM PENGAMPU:</span>`;
  html += `<button type="button" class="team-pill ${ui.legendTeamFilter === 'ALL' ? 'active' : ''}" data-legend-team="ALL" style="--pill-color:#4285f4;">Semua Tim</button>`;
  TEAMS.forEach(t => {
    const active = ui.legendTeamFilter === t.name ? 'active' : '';
    html += `
      <button type="button" class="team-pill ${active}" data-legend-team="${escapeHtml(t.name)}" style="--pill-color:${t.color};">
        <span class="team-swatch" style="--pill-color:${t.color};"></span>${escapeHtml(t.name)}
      </button>`;
  });
  container.innerHTML = html;

  container.querySelectorAll('.team-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.legendTeam;
      ui.legendTeamFilter = (ui.legendTeamFilter === chosen && chosen !== 'ALL') ? 'ALL' : chosen;
      renderLegendBar();
      renderMatrix();
    });
  });
}

function renderKPIs(monthTx) {
  const uniqueST = new Set(monthTx.map(t => t.nomorST)).size;
  const uniqueEmp = new Set(monthTx.map(t => t.nip)).size;
  const uniqueKec = new Set(monthTx.map(t => t.kecamatan)).size;
  const totalRp = monthTx.reduce((acc, t) => acc + (Number(t.tarif) || 170000), 0);
  const pct = Math.min(100, Math.round((totalRp / BUDGET_TARGET) * 100));

  document.getElementById('kpi-total-hari').textContent = `${monthTx.length} Hari`;
  document.getElementById('kpi-total-st').textContent = `${uniqueST} surat tugas tercatat`;
  document.getElementById('kpi-pegawai-aktif').textContent = `${uniqueEmp} / ${state.pegawai.length}`;
  document.getElementById('kpi-kecamatan').textContent = `${uniqueKec} / 6`;
  document.getElementById('kpi-anggaran').textContent = formatRupiah(totalRp);
  document.getElementById('kpi-meter-fill').style.width = `${pct}%`;
}

function renderMatrix() {
  const daysInMonth = new Date(ui.year, ui.month + 1, 0).getDate();
  const monthPrefix = `${ui.year}-${String(ui.month + 1).padStart(2, '0')}-`;

  const monthTx = state.transaksi.filter(t => t.tanggal.startsWith(monthPrefix));
  renderKPIs(monthTx);

  // Lookup map: `${nip}|${tanggal}` -> tx
  const txMap = new Map();
  monthTx.forEach(t => txMap.set(`${t.nip}|${t.tanggal}`, t));

  // Header dates
  let theadHtml = `<tr><th class="col-pegawai">PEGAWAI / TIM ASAL</th>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(ui.year, ui.month, day);
    const dow = dt.getDay();
    const isWk = dow === 0 || dow === 6;
    theadHtml += `<th class="${isWk ? 'is-weekend' : ''}"><span class="day-num">${day}</span><span class="day-dow">${DOW_SHORT[dow]}</span></th>`;
  }
  theadHtml += `</tr>`;
  document.getElementById('matrix-thead').innerHTML = theadHtml;

  // Filter employees
  const filteredEmp = state.pegawai.filter(p => {
    const okTeam = ui.empTeamFilter === 'ALL' || p.timAsal === ui.empTeamFilter;
    const okSearch = !ui.empSearch || p.nama.toLowerCase().includes(ui.empSearch.toLowerCase());
    return okTeam && okSearch;
  });

  let tbodyHtml = '';
  filteredEmp.forEach(emp => {
    const empMonthDays = monthTx.filter(t => t.nip === emp.nip).length;
    const avatarColor = getTeamColor(emp.timAsal);

    tbodyHtml += `<tr>
      <td class="col-pegawai">
        <div class="emp-cell">
          <div class="emp-avatar" style="background:${avatarColor};">${escapeHtml(getInitials(emp.nama))}</div>
          <div class="emp-meta">
            <div class="emp-name" title="${escapeHtml(emp.nama)}">${escapeHtml(emp.nama)}</div>
            <div class="emp-subline">
              <span>${escapeHtml(emp.timAsal)}</span>
              <span class="emp-days-badge">${empMonthDays}h</span>
            </div>
          </div>
        </div>
      </td>`;

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${monthPrefix}${String(day).padStart(2, '0')}`;
      const nextIso = day < daysInMonth ? `${monthPrefix}${String(day + 1).padStart(2, '0')}` : null;
      const dow = new Date(ui.year, ui.month, day).getDay();
      const isWk = dow === 0 || dow === 6;
      const tx = txMap.get(`${emp.nip}|${iso}`);

      if (tx) {
        const keg = getKegiatan(tx.idKegiatan);
        const actColor = getTeamColor(keg.timPengampu);
        const darkCls = isTeamDarkText(keg.timPengampu) ? 'dark-text' : '';
        const dimmed = (ui.legendTeamFilter !== 'ALL' && keg.timPengampu !== ui.legendTeamFilter) ? 'dimmed' : '';

        // Multi-day connector if next day has same ST & activity
        const nextTx = nextIso ? txMap.get(`${emp.nip}|${nextIso}`) : null;
        const hasConnector = nextTx && nextTx.idKegiatan === tx.idKegiatan && nextTx.nomorST === tx.nomorST && !dimmed;

        tbodyHtml += `<td class="${isWk ? 'is-weekend' : ''}">
          <div class="tile-wrap">
            <button
              type="button"
              class="px-tile filled ${darkCls} ${dimmed}"
              style="--tile-color:${actColor};"
              data-tx-id="${escapeHtml(tx.id)}"
              aria-label="${escapeHtml(emp.nama)} - ${escapeHtml(keg.nama)} (${iso})"
            >${escapeHtml(keg.kode)}</button>
            ${hasConnector ? `<span class="tile-connector-right" style="--tile-color:${actColor};"></span>` : ''}
          </div>
        </td>`;
      } else {
        tbodyHtml += `<td class="${isWk ? 'is-weekend' : ''}">
          <div class="tile-wrap">
            <button
              type="button"
              class="px-tile empty"
              data-empty-nip="${escapeHtml(emp.nip)}"
              data-empty-date="${iso}"
              title="Tambah penugasan ${escapeHtml(emp.nama)} (${iso})"
            >+</button>
          </div>
        </td>`;
      }
    }
    tbodyHtml += `</tr>`;
  });

  document.getElementById('matrix-tbody').innerHTML = tbodyHtml || `<tr><td colspan="${daysInMonth + 1}" style="padding:20px; color:var(--text-muted);">Tidak ada pegawai yang cocok dengan filter.</td></tr>`;
}

/* =====================================================================
   MODALS (DETAIL PENUGASAN & INPUT CEPAT)
   ===================================================================== */
function openDetailModal(txId) {
  const tx = state.transaksi.find(t => t.id === txId);
  if (!tx) return;
  ui.selectedDetailId = txId;
  const emp = getPegawai(tx.nip);
  const keg = getKegiatan(tx.idKegiatan);
  const actColor = getTeamColor(keg.timPengampu);

  document.getElementById('modal-detail-body').innerHTML = `
    <div style="margin-bottom:12px;">
      <div style="font-size:18px; font-weight:700;">${escapeHtml(emp.nama)}</div>
      <div style="font-size:13px; color:var(--text-muted);">${escapeHtml(emp.timAsal)} • NIP ${escapeHtml(emp.nip)}</div>
    </div>
    <div style="padding:10px 12px; border:2px solid ${actColor}; background:var(--bg-base); margin-bottom:12px;">
      <div style="font-family:var(--font-pixel-sub); font-size:12px; color:${actColor};">[${escapeHtml(keg.kode)}] ${escapeHtml(keg.nama)}</div>
      <div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">Tim Pengampu: <strong>${escapeHtml(keg.timPengampu)}</strong> • Sebagai: <strong>${escapeHtml(tx.peran)}</strong></div>
    </div>
    <div class="tt-grid" style="border-top:none; padding-top:0; grid-template-columns:130px 1fr;">
      <span class="tt-k">Tanggal</span><span class="tt-v">${formatDateID(tx.tanggal)}</span>
      <span class="tt-k">Kecamatan</span><span class="tt-v">${escapeHtml(tx.kecamatan)}</span>
      <span class="tt-k">Kelurahan</span><span class="tt-v">${escapeHtml(tx.kelurahan)}</span>
      <span class="tt-k">Nomor Surat Tugas</span><span class="tt-v">${escapeHtml(tx.nomorST)}</span>
      <span class="tt-k">Estimasi Translok</span><span class="tt-v">${formatRupiah(tx.tarif || 170000)}</span>
    </div>
  `;
  document.getElementById('modal-detail').classList.add('open');
}

function openQuickModal(nip, isoDate) {
  populateSelects();
  if (nip) document.getElementById('q-pegawai').value = nip;
  document.getElementById('q-date').value = isoDate || toISO(new Date());
  document.getElementById('q-nomor-st').value = '';
  checkQuickConflict();
  document.getElementById('modal-quick').classList.add('open');
}

function checkQuickConflict() {
  const nip = document.getElementById('q-pegawai').value;
  const date = document.getElementById('q-date').value;
  const hit = state.transaksi.find(t => t.nip === nip && t.tanggal === date);
  const warn = document.getElementById('q-conflict-warn');
  if (hit) {
    const keg = getKegiatan(hit.idKegiatan);
    warn.style.display = 'block';
    warn.textContent = `BENTROK: Pegawai ini sudah bertugas pada ${formatDateID(date)} untuk ${keg.nama} (${hit.nomorST}).`;
  } else {
    warn.style.display = 'none';
  }
  return Boolean(hit);
}

/* =====================================================================
   TAB 2: FORMULIR 1-8 & RADAR BENTROK
   ===================================================================== */
function populateSelects() {
  const wilayahMap = getWilayahMap();

  // Tim filters
  const empTeamSel = document.getElementById('matrix-filter-emp-team');
  const curEmpTeam = empTeamSel.value;
  empTeamSel.innerHTML = `<option value="ALL">Semua Tim Pegawai</option>` +
    TEAMS.map(t => `<option value="${t.name}">${t.name}</option>`).join('');
  if (curEmpTeam) empTeamSel.value = curEmpTeam;

  const fTimPengampu = document.getElementById('f-tim-pengampu');
  const curTimP = fTimPengampu.value || 'ALL';
  fTimPengampu.innerHTML = `<option value="ALL">Semua Tim Pengampu</option>` +
    TEAMS.map(t => `<option value="${t.name}">${t.name}</option>`).join('');
  fTimPengampu.value = curTimP;

  const mkTim = document.getElementById('mk-tim');
  mkTim.innerHTML = TEAMS.map(t => `<option value="${t.name}">${t.name}</option>`).join('');

  // Pegawai
  const empOpts = state.pegawai.map(p => `<option value="${escapeHtml(p.nip)}">${escapeHtml(p.nama)} (${escapeHtml(p.timAsal)})</option>`).join('');
  ['f-pegawai', 'q-pegawai'].forEach(id => {
    const el = document.getElementById(id);
    const prev = el.value;
    el.innerHTML = empOpts;
    if (prev && state.pegawai.some(p => p.nip === prev)) el.value = prev;
  });

  // Kecamatan & Kelurahan
  const kecOpts = Object.keys(wilayahMap).map(k => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join('');
  ['f-kecamatan', 'q-kecamatan'].forEach(id => {
    const el = document.getElementById(id);
    const prev = el.value;
    el.innerHTML = kecOpts;
    if (prev && wilayahMap[prev]) el.value = prev;
  });
  syncKelurahan('f-kecamatan', 'f-kelurahan');
  syncKelurahan('q-kecamatan', 'q-kelurahan');

  // Kegiatan
  syncKegiatanByTim();
  const qKeg = document.getElementById('q-kegiatan');
  const prevQK = qKeg.value;
  qKeg.innerHTML = state.kegiatan.map(k => `<option value="${escapeHtml(k.id)}">[${escapeHtml(k.kode)}] ${escapeHtml(k.nama)} — ${escapeHtml(k.timPengampu)}</option>`).join('');
  if (prevQK && state.kegiatan.some(k => k.id === prevQK)) qKeg.value = prevQK;

  // Peran
  const peranOpts = state.peran.map(r => `<option value="${escapeHtml(r.nama)}">${escapeHtml(r.nama)} — ${escapeHtml(r.deskripsi)}</option>`).join('');
  ['f-peran', 'q-peran'].forEach(id => {
    const el = document.getElementById(id);
    const prev = el.value;
    el.innerHTML = peranOpts;
    if (prev && state.peran.some(r => r.nama === prev)) el.value = prev;
  });
}

function syncKelurahan(kecId, kelId) {
  const kec = document.getElementById(kecId).value;
  const list = getWilayahMap()[kec] || [];
  document.getElementById(kelId).innerHTML = list.map(kl => `<option value="${escapeHtml(kl)}">${escapeHtml(kl)}</option>`).join('');
}

function syncKegiatanByTim() {
  const tim = document.getElementById('f-tim-pengampu').value;
  const list = tim === 'ALL' ? state.kegiatan : state.kegiatan.filter(k => k.timPengampu === tim);
  const el = document.getElementById('f-kegiatan');
  const prev = el.value;
  el.innerHTML = list.map(k =>
    `<option value="${escapeHtml(k.id)}">[${escapeHtml(k.kode)}] ${escapeHtml(k.nama)} (${escapeHtml(k.timPengampu)})</option>`
  ).join('');
  if (prev && list.some(k => k.id === prev)) el.value = prev;
}

function getFormSelectedDates() {
  const start = document.getElementById('f-date-start').value;
  if (ui.dateMode === 'single') return start ? [start] : [];
  const end = document.getElementById('f-date-end').value || start;
  const skip = document.getElementById('f-skip-weekend').checked;
  return expandDates(start, end, skip);
}

function evaluateConflictRadar() {
  const nip = document.getElementById('f-pegawai').value;
  const dates = getFormSelectedDates();
  const box = document.getElementById('radar-status-box');
  const title = document.getElementById('radar-status-title');
  const desc = document.getElementById('radar-status-desc');
  const listEl = document.getElementById('radar-conflict-list');
  const actWrap = document.getElementById('radar-action-wrap');
  const submitBtn = document.getElementById('btn-submit-form');

  const conflicts = dates.map(dt => {
    const hit = state.transaksi.find(t => t.nip === nip && t.tanggal === dt);
    return hit ? { date: dt, tx: hit } : null;
  }).filter(Boolean);

  if (!dates.length) {
    box.className = 'radar-box';
    title.textContent = '• MENUNGGU TANGGAL';
    desc.textContent = 'Silakan pilih tanggal mulai (dan tanggal akhir jika mode rentang).';
    listEl.innerHTML = '';
    actWrap.style.display = 'none';
    submitBtn.disabled = true;
  } else if (conflicts.length > 0) {
    box.className = 'radar-box conflict';
    title.textContent = `⚠ TERDETEKSI ${conflicts.length} TANGGAL BENTROK!`;
    desc.textContent = 'Pegawai terpilih sudah memiliki jadwal translok pada tanggal berikut:';
    listEl.innerHTML = conflicts.map(c => {
      const keg = getKegiatan(c.tx.idKegiatan);
      return `<div class="conflict-item">
        <strong>${formatDateID(c.date)}</strong><br/>
        ${escapeHtml(keg.nama)} (${escapeHtml(c.tx.peran)})<br/>
        <span style="color:var(--text-muted);">No. ST: ${escapeHtml(c.tx.nomorST)}</span>
      </div>`;
    }).join('');
    actWrap.style.display = 'block';
    submitBtn.disabled = true;
  } else {
    box.className = 'radar-box ok';
    title.textContent = '✓ JADWAL AMAN — TIDAK ADA BENTROK';
    desc.textContent = `${dates.length} hari penugasan siap disimpan untuk ${getPegawai(nip).nama}.`;
    listEl.innerHTML = '';
    actWrap.style.display = 'none';
    submitBtn.disabled = false;
  }

  // Preview summary
  const keg = getKegiatan(document.getElementById('f-kegiatan').value);
  const peran = document.getElementById('f-peran').value;
  const kec = document.getElementById('f-kecamatan').value;
  const kel = document.getElementById('f-kelurahan').value;
  const noST = document.getElementById('f-nomor-st').value.trim() || '(belum diisi)';
  const est = dates.length * (Number(keg.tarif) || 170000);
  document.getElementById('form-preview-summary').innerHTML = `
    <div><strong>Pegawai:</strong> ${escapeHtml(getPegawai(nip).nama)}</div>
    <div><strong>Kegiatan:</strong> <span style="color:${getTeamColor(keg.timPengampu)};">${escapeHtml(keg.nama)}</span></div>
    <div><strong>Tim Pengampu:</strong> ${escapeHtml(keg.timPengampu)} • <strong>Sebagai:</strong> ${escapeHtml(peran)}</div>
    <div><strong>Tujuan:</strong> Kel. ${escapeHtml(kel)}, Kec. ${escapeHtml(kec)}</div>
    <div><strong>Jumlah Hari:</strong> ${dates.length} hari (${formatRupiah(est)})</div>
    <div><strong>Nomor ST:</strong> ${escapeHtml(noST)}</div>
  `;
}

function findNearestFreeDates() {
  const nip = document.getElementById('f-pegawai').value;
  const currentDates = getFormSelectedDates();
  const neededCount = Math.max(1, currentDates.length);
  const skipWk = ui.dateMode === 'range' && document.getElementById('f-skip-weekend').checked;
  const startIso = document.getElementById('f-date-start').value || toISO(new Date());
  const occupied = new Set(state.transaksi.filter(t => t.nip === nip).map(t => t.tanggal));

  let cursor = new Date(startIso + 'T00:00:00');
  for (let attempt = 0; attempt < 90; attempt++) {
    cursor.setDate(cursor.getDate() + 1);
    const dow = cursor.getDay();
    if (skipWk && (dow === 0 || dow === 6)) continue;

    // Try collecting neededCount consecutive valid days
    const found = [];
    const probe = new Date(cursor);
    while (found.length < neededCount) {
      const pdow = probe.getDay();
      const piso = toISO(probe);
      if (!skipWk || (pdow !== 0 && pdow !== 6)) {
        if (occupied.has(piso)) break;
        found.push(piso);
      }
      probe.setDate(probe.getDate() + 1);
    }

    if (found.length === neededCount) {
      document.getElementById('f-date-start').value = found[0];
      if (ui.dateMode === 'range') {
        document.getElementById('f-date-end').value = found[found.length - 1];
      }
      evaluateConflictRadar();
      AudioEngine.success();
      showToast(`Tanggal kosong terdekat ditemukan: ${formatDateID(found[0])}`, 'success');
      return;
    }
  }
  AudioEngine.error();
  showToast('Tidak ditemukan rentang kosong dalam 90 hari ke depan.', 'error');
}

/* =====================================================================
   RENDER: TAB 3 (LOG & REKAPITULASI)
   ===================================================================== */
function getPeriodFilteredTransactions() {
  if (ui.logPeriodFilter === 'MONTH') {
    const monthPrefix = `${ui.year}-${String(ui.month + 1).padStart(2, '0')}-`;
    return state.transaksi.filter(t => t.tanggal.startsWith(monthPrefix));
  }
  return state.transaksi;
}

function renderLogAndCharts() {
  const periodTx = getPeriodFilteredTransactions();

  // 1. Rekapitulasi Pemerataan Translok Pegawai
  const empCounts = state.pegawai.map(p => ({
    nama: p.nama,
    timAsal: p.timAsal,
    count: periodTx.filter(t => t.nip === p.nip).length,
  })).sort((a, b) => b.count - a.count);

  const maxEmp = Math.max(1, ...empCounts.map(e => e.count));
  document.getElementById('chart-pegawai').innerHTML = empCounts.map(e => `
    <div class="bar-row">
      <div class="bar-label" title="${escapeHtml(e.nama)}">${escapeHtml(e.nama)}</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.round((e.count / maxEmp) * 100)}%; background:${getTeamColor(e.timAsal)};"></div>
      </div>
      <div class="bar-val">${e.count} hari</div>
    </div>
  `).join('');

  // 2. Sebaran 6 Kecamatan
  const kecNames = Object.keys(getWilayahMap());
  const kecCounts = kecNames.map((k, idx) => ({
    nama: k,
    color: TEAMS[idx % TEAMS.length].color,
    count: periodTx.filter(t => t.kecamatan === k).length,
  })).sort((a, b) => b.count - a.count);

  const maxKec = Math.max(1, ...kecCounts.map(k => k.count));
  document.getElementById('chart-kecamatan').innerHTML = kecCounts.map(k => `
    <div class="bar-row">
      <div class="bar-label">${escapeHtml(k.nama)}</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.round((k.count / maxKec) * 100)}%; background:${k.color};"></div>
      </div>
      <div class="bar-val">${k.count} hari</div>
    </div>
  `).join('');

  // 3. Log Table
  const q = document.getElementById('log-search').value.trim().toLowerCase();
  const sorted = [...periodTx].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const rows = sorted.filter(tx => {
    if (!q) return true;
    const emp = getPegawai(tx.nip).nama.toLowerCase();
    const keg = getKegiatan(tx.idKegiatan).nama.toLowerCase();
    return emp.includes(q) || keg.includes(q) || tx.nomorST.toLowerCase().includes(q) || tx.kecamatan.toLowerCase().includes(q);
  });

  document.getElementById('log-tbody').innerHTML = rows.map(tx => {
    const emp = getPegawai(tx.nip);
    const keg = getKegiatan(tx.idKegiatan);
    const c = getTeamColor(keg.timPengampu);
    const darkCls = isTeamDarkText(keg.timPengampu) ? 'dark-text' : '';
    return `<tr>
      <td>${formatDateID(tx.tanggal)}</td>
      <td><strong>${escapeHtml(emp.nama)}</strong></td>
      <td><span style="color:${c}; font-weight:700;">[${escapeHtml(keg.kode)}]</span> ${escapeHtml(keg.nama)}</td>
      <td><span class="team-tag ${darkCls}" style="background:${c};">${escapeHtml(keg.timPengampu)}</span></td>
      <td>${escapeHtml(tx.peran)}</td>
      <td>${escapeHtml(tx.kelurahan)}, ${escapeHtml(tx.kecamatan)}</td>
      <td style="font-family:monospace;">${escapeHtml(tx.nomorST)}</td>
      <td><button type="button" class="px-btn px-btn-danger" data-del-tx="${escapeHtml(tx.id)}" style="padding:4px 8px; font-size:10px;">HAPUS</button></td>
    </tr>`;
  }).join('') || `<tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding:18px;">Belum ada data perjalanan dinas.</td></tr>`;
}

/* =====================================================================
   RENDER: TAB 4 (MASTER KEGIATAN & MASTER PERAN)
   ===================================================================== */
function renderMasterTables() {
  document.getElementById('master-kegiatan-tbody').innerHTML = state.kegiatan.map(k => {
    const c = getTeamColor(k.timPengampu);
    const darkCls = isTeamDarkText(k.timPengampu) ? 'dark-text' : '';
    return `<tr>
      <td><span class="team-tag ${darkCls}" style="background:${c};">${escapeHtml(k.kode)}</span></td>
      <td>${escapeHtml(k.nama)}</td>
      <td>${escapeHtml(k.timPengampu)}</td>
      <td><button type="button" class="px-btn px-btn-danger" data-del-keg="${escapeHtml(k.id)}" style="padding:3px 7px; font-size:10px;">✕</button></td>
    </tr>`;
  }).join('');

  document.getElementById('master-peran-tbody').innerHTML = state.peran.map(r => `<tr>
    <td><strong>${escapeHtml(r.nama)}</strong></td>
    <td>${escapeHtml(r.deskripsi || '-')}</td>
    <td><button type="button" class="px-btn px-btn-danger" data-del-peran="${escapeHtml(r.id)}" style="padding:3px 7px; font-size:10px;">✕</button></td>
  </tr>`).join('');
}

/* =====================================================================
   LIVE GOOGLE APPS SCRIPT SYNC HELPERS
   ===================================================================== */
const syncState = {
  activePromise: null,
  lastSyncAt: 0,
  autoTimer: null,
};

function getStateFingerprint(s) {
  return JSON.stringify({
    pegawai: s.pegawai,
    kegiatan: s.kegiatan,
    peran: s.peran,
    wilayah: s.wilayah || null,
    transaksi: s.transaksi,
  });
}

function updateBackendBadge() {
  const dot = document.getElementById('backend-status-dot');
  const txt = document.getElementById('backend-status-text');
  const pill = document.getElementById('backend-status-pill');
  const syncBtn = document.getElementById('btn-sync-now');

  if (GasClient.isConfigured()) {
    dot.classList.add('live');
    txt.textContent = 'LIVE SPREADSHEET';
    if (syncBtn) syncBtn.disabled = Boolean(syncState.activePromise);
    if (pill) {
      pill.title = syncState.lastSyncAt
        ? `Terakhir sinkron: ${new Date(syncState.lastSyncAt).toLocaleTimeString('id-ID')}`
        : 'Terhubung ke Google Spreadsheet';
    }
  } else {
    dot.classList.remove('live');
    txt.textContent = 'MODE LOKAL / DEMO';
    if (syncBtn) syncBtn.disabled = true;
    if (pill) pill.title = 'Mode lokal/demo (URL Apps Script belum diisi)';
  }
}

async function syncFromGAS({ silent = false } = {}) {
  if (!GasClient.isConfigured()) return false;
  if (syncState.activePromise) return syncState.activePromise;

  const statusTxt = document.getElementById('backend-status-text');
  const syncBtn = document.getElementById('btn-sync-now');
  if (!silent && statusTxt) statusTxt.textContent = 'MENYINKRONKAN...';
  if (syncBtn) syncBtn.disabled = true;

  syncState.activePromise = (async () => {
    try {
      const beforeFp = getStateFingerprint(state);
      const res = await GasClient.getAll();
      const mapped = res.mapped || {};

      if (mapped.pegawai?.length) state.pegawai = mapped.pegawai;
      if (mapped.kegiatan?.length) state.kegiatan = mapped.kegiatan;
      if (mapped.peran?.length) state.peran = mapped.peran;
      if (mapped.wilayah) state.wilayah = mapped.wilayah;
      if (Array.isArray(mapped.transaksi)) state.transaksi = mapped.transaksi;

      syncState.lastSyncAt = Date.now();
      const changed = getStateFingerprint(state) !== beforeFp;

      if (changed || !silent) {
        saveState();
        refreshAll();
      } else {
        updateBackendBadge();
      }

      if (!silent) {
        showToast('Sinkronisasi Google Spreadsheet berhasil!', 'success');
      } else if (changed) {
        showToast('Data terbaru diperbarui dari Spreadsheet.', 'info');
      }
      return true;
    } catch (err) {
      updateBackendBadge();
      if (!silent) {
        showToast('Gagal sinkronisasi GAS: ' + err.message, 'error');
      }
      return false;
    } finally {
      syncState.activePromise = null;
      if (syncBtn) syncBtn.disabled = !GasClient.isConfigured();
    }
  })();

  return syncState.activePromise;
}

async function postToGAS(payload) {
  return GasClient.post(payload);
}

/* =====================================================================
   ACTIONS: ADD / DELETE ASSIGNMENTS, EXPORT CSV
   ===================================================================== */
async function addAssignments({ nip, dates, kecamatan, kelurahan, idKegiatan, peran, nomorST }) {
  const emp = getPegawai(nip);
  const keg = getKegiatan(idKegiatan);
  let serverIds = null;

  if (GasClient.isConfigured()) {
    try {
      const resp = await GasClient.addTransaksi({
        nip,
        namaPegawai: emp.nama,
        timAsal: emp.timAsal,
        dates,
        kecamatan,
        kelurahan,
        idKegiatan,
        namaKegiatan: keg.nama,
        kodeKegiatan: keg.kode,
        timPengampu: keg.timPengampu,
        warnaHex: getTeamColor(keg.timPengampu),
        peran,
        nomorST,
        estimasiTranslok: keg.tarif || 170000,
      });
      serverIds = Array.isArray(resp.ids) ? resp.ids : null;
    } catch (err) {
      if (err.payload && err.payload.ok === false) {
        AudioEngine.error();
        showToast(err.message || 'Gagal menyimpan ke Spreadsheet.', 'error');
        return false;
      }
      showToast('Koneksi GAS gagal, menyimpan ke penyimpanan lokal.', 'error');
    }
  }

  dates.forEach((tgl, i) => {
    state.transaksi.push({
      id: (serverIds && serverIds[i]) ? serverIds[i] : ('TR-' + Date.now() + '-' + (i + 1)),
      nip,
      tanggal: tgl,
      kecamatan,
      kelurahan,
      idKegiatan,
      peran,
      nomorST,
      tarif: keg.tarif || 170000,
    });
  });
  saveState();
  refreshAll();
  AudioEngine.success();
  showToast(`${dates.length} hari penugasan berhasil disimpan.`, 'success');
  if (GasClient.isConfigured()) {
    syncFromGAS({ silent: true });
  }
  return true;
}

async function deleteAssignment(id) {
  if (GasClient.isConfigured()) {
    try {
      await GasClient.deleteTransaksi(id);
    } catch (err) {
      if (err.payload && err.payload.ok === false) {
        AudioEngine.error();
        showToast(err.message || 'Gagal menghapus data dari Spreadsheet.', 'error');
        return false;
      }
      showToast('Koneksi GAS gagal, menghapus dari penyimpanan lokal.', 'error');
    }
  }
  state.transaksi = state.transaksi.filter(t => t.id !== id);
  saveState();
  refreshAll();
  showToast('Penugasan berhasil dihapus.', 'info');
  if (GasClient.isConfigured()) {
    syncFromGAS({ silent: true });
  }
  return true;
}

function exportCSV() {
  const headers = ['ID', 'Tanggal', 'NIP', 'Nama_Pegawai', 'Tim_Asal', 'Kode_Kegiatan', 'Nama_Kegiatan', 'Tim_Pengampu', 'Sebagai', 'Kecamatan', 'Kelurahan', 'Nomor_Surat_Tugas', 'Estimasi_Translok'];
  const lines = [headers.join(',')];
  state.transaksi.forEach(t => {
    const emp = getPegawai(t.nip);
    const keg = getKegiatan(t.idKegiatan);
    const row = [
      t.id, t.tanggal, t.nip, emp.nama, emp.timAsal,
      keg.kode, keg.nama, keg.timPengampu, t.peran,
      t.kecamatan, t.kelurahan, t.nomorST, t.tarif || 170000
    ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',');
    lines.push(row);
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `APEM-PD-6171-${ui.year}-${String(ui.month + 1).padStart(2, '0')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  AudioEngine.success();
  showToast('File CSV berhasil diekspor.', 'success');
}

/* =====================================================================
   INITIALIZATION & EVENT WIRING
   ===================================================================== */
function refreshAll() {
  populateSelects();
  renderLegendBar();
  renderMatrix();
  evaluateConflictRadar();
  renderLogAndCharts();
  renderMasterTables();
  updateBackendBadge();
}

function initMatrixTooltipAndClicks() {
  const tooltipEl = document.getElementById('matrix-tooltip');
  const tbodyEl = document.getElementById('matrix-tbody');

  // Hover Tooltip (Warna Nama Kegiatan mengikuti Warna Tim Pengampu Kegiatan)
  tbodyEl.addEventListener('mouseover', (e) => {
    const tile = e.target.closest('.px-tile.filled');
    if (!tile) return;
    const tx = state.transaksi.find(t => t.id === tile.dataset.txId);
    if (!tx) return;
    const emp = getPegawai(tx.nip);
    const keg = getKegiatan(tx.idKegiatan);
    const actColor = getTeamColor(keg.timPengampu);

    tooltipEl.style.borderColor = actColor;
    tooltipEl.innerHTML = `
      <div class="tt-emp">${escapeHtml(emp.nama)}</div>
      <div class="tt-activity" style="color:${actColor};">[${escapeHtml(keg.kode)}] ${escapeHtml(keg.nama)}</div>
      <div class="tt-grid">
        <span class="tt-k">Tim Pengampu</span><span class="tt-v" style="color:${actColor};">${escapeHtml(keg.timPengampu)}</span>
        <span class="tt-k">Sebagai</span><span class="tt-v">${escapeHtml(tx.peran)}</span>
        <span class="tt-k">Tanggal</span><span class="tt-v">${formatDateID(tx.tanggal)}</span>
        <span class="tt-k">Wilayah</span><span class="tt-v">${escapeHtml(tx.kelurahan)}, ${escapeHtml(tx.kecamatan)}</span>
        <span class="tt-k">No. ST</span><span class="tt-v">${escapeHtml(tx.nomorST)}</span>
      </div>
    `;
    tooltipEl.style.display = 'block';
  });

  tbodyEl.addEventListener('mousemove', (e) => {
    if (tooltipEl.style.display !== 'block') return;
    const pad = 16;
    let left = e.clientX + pad;
    let top = e.clientY + pad;
    if (left + 335 > window.innerWidth) left = e.clientX - 335;
    if (top + 210 > window.innerHeight) top = e.clientY - 210;
    tooltipEl.style.left = Math.max(8, left) + 'px';
    tooltipEl.style.top = Math.max(8, top) + 'px';
  });

  tbodyEl.addEventListener('mouseout', (e) => {
    if (e.target.closest('.px-tile.filled')) {
      tooltipEl.style.display = 'none';
    }
  });

  tbodyEl.addEventListener('click', (e) => {
    const filled = e.target.closest('.px-tile.filled');
    if (filled) {
      tooltipEl.style.display = 'none';
      openDetailModal(filled.dataset.txId);
      return;
    }
    const empty = e.target.closest('.px-tile.empty');
    if (empty) {
      openQuickModal(empty.dataset.emptyNip, empty.dataset.emptyDate);
    }
  });
}

function isBackendUnlocked() {
  try {
    return sessionStorage.getItem(BACKEND_UNLOCK_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function renderBackendLockState() {
  const gate = document.getElementById('backend-lock-gate');
  const content = document.getElementById('backend-unlocked-content');
  const errEl = document.getElementById('backend-pin-error');
  if (!gate || !content) return;

  const unlocked = isBackendUnlocked();
  gate.style.display = unlocked ? 'none' : 'block';
  content.style.display = unlocked ? 'block' : 'none';
  if (errEl) errEl.style.display = 'none';
}

function initApp() {
  // Month / Year selectors
  const mSel = document.getElementById('matrix-month');
  mSel.innerHTML = MONTH_NAMES.map((m, i) => `<option value="${i}">${m}</option>`).join('');
  mSel.value = String(ui.month);

  const ySel = document.getElementById('matrix-year');
  const curY = new Date().getFullYear();
  ySel.innerHTML = [curY - 1, curY, curY + 1].map(y => `<option value="${y}">${y}</option>`).join('');
  ySel.value = String(ui.year);

  // Default form date
  const todayIso = toISO(new Date());
  document.getElementById('f-date-start').value = todayIso;
  document.getElementById('f-date-end').value = todayIso;
  document.getElementById('gas-url-input').value = ui.gasUrl;

  initMatrixTooltipAndClicks();

  // Tabs
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab).classList.add('active');
      if (tab.dataset.tab === 'tab-backend') {
        renderBackendLockState();
        if (!isBackendUnlocked()) {
          setTimeout(() => document.getElementById('backend-pin-input')?.focus(), 40);
        }
      }
    });
  });

  // Header buttons
  document.getElementById('btn-bgm').addEventListener('click', (e) => {
    const on = AudioEngine.toggleBgm();
    e.target.textContent = on ? 'BGM: ON' : 'BGM: OFF';
    e.target.classList.toggle('px-btn-active', on);
  });
  document.getElementById('btn-sfx').addEventListener('click', (e) => {
    const on = AudioEngine.toggleSfx();
    e.target.textContent = on ? 'SFX: ON' : 'SFX: OFF';
    e.target.classList.toggle('px-btn-active', on);
  });
  document.getElementById('btn-theme').addEventListener('click', (e) => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    e.target.textContent = isDark ? 'TEMA: TERANG' : 'TEMA: GELAP';
  });
  document.getElementById('btn-replay-splash').addEventListener('click', runSplashScreen);
  document.getElementById('btn-sync-now').addEventListener('click', async (e) => {
    await withButtonLoading(e.currentTarget, 'SYNC...', () => syncFromGAS({ silent: false }));
  });

  // Matrix toolbar filters
  mSel.addEventListener('change', () => { ui.month = Number(mSel.value); renderMatrix(); });
  ySel.addEventListener('change', () => { ui.year = Number(ySel.value); renderMatrix(); });
  document.getElementById('matrix-filter-emp-team').addEventListener('change', (e) => {
    ui.empTeamFilter = e.target.value;
    renderMatrix();
  });
  document.getElementById('matrix-search-emp').addEventListener('input', (e) => {
    ui.empSearch = e.target.value;
    renderMatrix();
  });
  document.getElementById('btn-open-quick-add').addEventListener('click', () => {
    openQuickModal(state.pegawai[0]?.nip, toISO(new Date(ui.year, ui.month, Math.min(new Date().getDate(), 28))));
  });

  // Tab 2 Form interactions
  document.getElementById('f-tim-pengampu').addEventListener('change', () => {
    syncKegiatanByTim();
    evaluateConflictRadar();
  });
  document.getElementById('f-kecamatan').addEventListener('change', () => {
    syncKelurahan('f-kecamatan', 'f-kelurahan');
    evaluateConflictRadar();
  });
  document.getElementById('q-kecamatan').addEventListener('change', () => {
    syncKelurahan('q-kecamatan', 'q-kelurahan');
  });
  ['f-pegawai', 'f-date-start', 'f-date-end', 'f-skip-weekend', 'f-kelurahan', 'f-kegiatan', 'f-peran', 'f-nomor-st'].forEach(id => {
    document.getElementById(id).addEventListener('input', evaluateConflictRadar);
    document.getElementById(id).addEventListener('change', evaluateConflictRadar);
  });

  document.getElementById('mode-single').addEventListener('click', () => {
    ui.dateMode = 'single';
    document.getElementById('mode-single').classList.add('active');
    document.getElementById('mode-range').classList.remove('active');
    document.getElementById('wrap-date-end').style.display = 'none';
    document.getElementById('wrap-skip-weekend').style.display = 'none';
    evaluateConflictRadar();
  });
  document.getElementById('mode-range').addEventListener('click', () => {
    ui.dateMode = 'range';
    document.getElementById('mode-range').classList.add('active');
    document.getElementById('mode-single').classList.remove('active');
    document.getElementById('wrap-date-end').style.display = 'block';
    document.getElementById('wrap-skip-weekend').style.display = 'inline-flex';
    evaluateConflictRadar();
  });

  document.getElementById('btn-find-free-date').addEventListener('click', findNearestFreeDates);
  document.getElementById('btn-reset-form').addEventListener('click', () => {
    document.getElementById('f-nomor-st').value = '';
    evaluateConflictRadar();
  });

  document.getElementById('assignment-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nomorST = document.getElementById('f-nomor-st').value.trim();
    if (!nomorST) {
      AudioEngine.error();
      showToast('Nomor Surat Tugas (poin 8) wajib diisi.', 'error');
      document.getElementById('f-nomor-st').focus();
      return;
    }
    const dates = getFormSelectedDates();
    if (!dates.length) return;
    const submitBtn = document.getElementById('btn-submit-form');
    const ok = await withButtonLoading(submitBtn, 'MENYIMPAN...', () => addAssignments({
      nip: document.getElementById('f-pegawai').value,
      dates,
      kecamatan: document.getElementById('f-kecamatan').value,
      kelurahan: document.getElementById('f-kelurahan').value,
      idKegiatan: document.getElementById('f-kegiatan').value,
      peran: document.getElementById('f-peran').value,
      nomorST,
    }));
    if (ok) {
      document.getElementById('f-nomor-st').value = '';
    }
    evaluateConflictRadar();
  });

  // Quick Modal Form
  ['q-pegawai', 'q-date'].forEach(id => document.getElementById(id).addEventListener('change', checkQuickConflict));
  document.getElementById('quick-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (checkQuickConflict()) {
      AudioEngine.error();
      showToast('Tanggal tersebut bentrok dengan jadwal pegawai.', 'error');
      return;
    }
    const nomorST = document.getElementById('q-nomor-st').value.trim();
    if (!nomorST) {
      AudioEngine.error();
      showToast('Nomor Surat Tugas wajib diisi.', 'error');
      return;
    }
    const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
    const ok = await withButtonLoading(submitBtn, 'MENYIMPAN...', () => addAssignments({
      nip: document.getElementById('q-pegawai').value,
      dates: [document.getElementById('q-date').value],
      kecamatan: document.getElementById('q-kecamatan').value,
      kelurahan: document.getElementById('q-kelurahan').value,
      idKegiatan: document.getElementById('q-kegiatan').value,
      peran: document.getElementById('q-peran').value,
      nomorST,
    }));
    if (ok) document.getElementById('modal-quick').classList.remove('open');
  });

  // Modal Close & Delete
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal).classList.remove('open');
    });
  });
  document.getElementById('btn-modal-delete').addEventListener('click', async (e) => {
    if (!ui.selectedDetailId) return;
    const deleted = await withButtonLoading(e.currentTarget, 'MENGHAPUS...', () => deleteAssignment(ui.selectedDetailId));
    if (deleted) document.getElementById('modal-detail').classList.remove('open');
  });

  // Tab 3 Log Search, Period, Delete, CSV
  document.getElementById('log-period-filter').addEventListener('change', (e) => {
    ui.logPeriodFilter = e.target.value;
    renderLogAndCharts();
  });
  document.getElementById('log-search').addEventListener('input', renderLogAndCharts);
  document.getElementById('log-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del-tx]');
    if (!btn) return;
    withButtonLoading(btn, '...', () => deleteAssignment(btn.dataset.delTx));
  });
  document.getElementById('btn-export-csv').addEventListener('click', exportCSV);

  // Tab 4 Master Kegiatan & Peran
  document.getElementById('form-add-kegiatan').addEventListener('submit', async (e) => {
    e.preventDefault();
    const kode = document.getElementById('mk-kode').value.trim().toUpperCase().slice(0, 3);
    const nama = document.getElementById('mk-nama').value.trim();
    const timPengampu = document.getElementById('mk-tim').value;
    if (!kode || !nama) return;
    const id = 'KEG-' + Date.now().toString().slice(-4);
    const submitBtn = e.currentTarget.querySelector('button[type="submit"]');

    await withButtonLoading(submitBtn, 'MENYIMPAN...', async () => {
      if (GasClient.isConfigured()) {
        try {
          await GasClient.addKegiatan({ id, kode, nama, timPengampu, tarif: 170000 });
        } catch (err) {
          if (err.payload && err.payload.ok === false) {
            AudioEngine.error();
            showToast(err.message || 'Gagal menambahkan kegiatan ke Spreadsheet.', 'error');
            return;
          }
          showToast('Koneksi GAS gagal, menyimpan kegiatan secara lokal.', 'error');
        }
      }
      state.kegiatan.push({ id, kode, nama, timPengampu, tarif: 170000 });
      saveState();
      document.getElementById('mk-kode').value = '';
      document.getElementById('mk-nama').value = '';
      refreshAll();
      AudioEngine.success();
      showToast('Kegiatan baru ditambahkan ke Master_Kegiatan.', 'success');
    });
  });

  document.getElementById('master-kegiatan-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del-keg]');
    if (!btn) return;
    const id = btn.dataset.delKeg;
    withButtonLoading(btn, '...', async () => {
      if (GasClient.isConfigured()) {
        try {
          await GasClient.deleteKegiatan(id);
        } catch (err) {
          if (err.payload && err.payload.ok === false) {
            AudioEngine.error();
            showToast(err.message || 'Gagal menghapus kegiatan dari Spreadsheet.', 'error');
            return;
          }
          showToast('Koneksi GAS gagal, menghapus kegiatan secara lokal.', 'error');
        }
      }
      state.kegiatan = state.kegiatan.filter(k => k.id !== id);
      saveState();
      refreshAll();
      showToast('Kegiatan dihapus dari Master_Kegiatan.', 'info');
    });
  });

  document.getElementById('form-add-peran').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nama = document.getElementById('mp-nama').value.trim();
    const deskripsi = document.getElementById('mp-desc').value.trim();
    if (!nama) return;
    const id = 'PRN-' + Date.now().toString().slice(-4);
    const submitBtn = e.currentTarget.querySelector('button[type="submit"]');

    await withButtonLoading(submitBtn, 'MENYIMPAN...', async () => {
      if (GasClient.isConfigured()) {
        try {
          await GasClient.addPeran({ id, nama, deskripsi });
        } catch (err) {
          if (err.payload && err.payload.ok === false) {
            AudioEngine.error();
            showToast(err.message || 'Gagal menambahkan peran ke Spreadsheet.', 'error');
            return;
          }
          showToast('Koneksi GAS gagal, menyimpan peran secara lokal.', 'error');
        }
      }
      state.peran.push({ id, nama, deskripsi });
      saveState();
      document.getElementById('mp-nama').value = '';
      document.getElementById('mp-desc').value = '';
      refreshAll();
      AudioEngine.success();
      showToast('Peran baru ditambahkan ke Master_Peran.', 'success');
    });
  });

  document.getElementById('master-peran-tbody').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del-peran]');
    if (!btn) return;
    const id = btn.dataset.delPeran;
    withButtonLoading(btn, '...', async () => {
      if (GasClient.isConfigured()) {
        try {
          await GasClient.deletePeran(id);
        } catch (err) {
          if (err.payload && err.payload.ok === false) {
            AudioEngine.error();
            showToast(err.message || 'Gagal menghapus peran dari Spreadsheet.', 'error');
            return;
          }
          showToast('Koneksi GAS gagal, menghapus peran secara lokal.', 'error');
        }
      }
      state.peran = state.peran.filter(r => r.id !== id);
      saveState();
      refreshAll();
      showToast('Peran dihapus dari Master_Peran.', 'info');
    });
  });

  // Tab 4 PIN Lock Gate
  document.getElementById('backend-lock-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const pinInput = document.getElementById('backend-pin-input');
    const errEl = document.getElementById('backend-pin-error');
    const entered = pinInput.value.trim();

    if (verifyBackendPin(entered)) {
      try {
        sessionStorage.setItem(BACKEND_UNLOCK_KEY, '1');
      } catch (err) {}
      pinInput.value = '';
      renderBackendLockState();
      AudioEngine.success();
      showToast('Akses Tab [4] Master Data & Backend dibuka.', 'success');
    } else {
      AudioEngine.error();
      errEl.textContent = 'PIN tidak sesuai. Silakan coba lagi.';
      errEl.style.display = 'block';
      pinInput.select();
    }
  });

  document.getElementById('btn-lock-backend').addEventListener('click', () => {
    try {
      sessionStorage.removeItem(BACKEND_UNLOCK_KEY);
    } catch (err) {}
    renderBackendLockState();
    showToast('Tab [4] Master Data & Backend dikunci kembali.', 'info');
  });

  // Footer Pixel Walker Easter Egg
  const walkerBtn = document.getElementById('pixel-apem-walker');
  if (walkerBtn) {
    walkerBtn.addEventListener('click', () => {
      AudioEngine.success();
      showToast('Kue apem hangat siap menemani tugas lapangan BPS Kota Pontianak (6171).', 'success');
    });
  }

  // Tab 4 GAS URL & Copy Code.gs
  document.getElementById('btn-save-gas-url').addEventListener('click', (e) => {
    ui.gasUrl = document.getElementById('gas-url-input').value.trim();
    localStorage.setItem(GAS_URL_KEY, ui.gasUrl);
    updateBackendBadge();
    if (ui.gasUrl) {
      withButtonLoading(e.currentTarget, 'MENYINKRONKAN...', () => syncFromGAS({ silent: false }));
    } else {
      showToast('URL dikosongkan. Kembali ke Mode Lokal/Demo.', 'info');
    }
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    state = getSeedState();
    saveState();
    refreshAll();
    AudioEngine.success();
    showToast('Data demo BPS Kota Pontianak berhasil dimuat ulang.', 'success');
  });

  document.getElementById('btn-copy-codegs').addEventListener('click', async () => {
    const text = document.getElementById('code-gs-viewer').textContent;
    try {
      await navigator.clipboard.writeText(text);
      AudioEngine.success();
      showToast('Kode Code.gs berhasil disalin ke clipboard.', 'success');
    } catch (err) {
      showToast('Gagal menyalin otomatis. Silakan salin manual dari kotak kode.', 'error');
    }
  });

  // Auto-sync latar belakang setiap 30 detik & saat tab kembali aktif (multi-user sync)
  if (!syncState.autoTimer) {
    syncState.autoTimer = setInterval(() => {
      if (document.visibilityState === 'visible' && GasClient.isConfigured()) {
        syncFromGAS({ silent: true });
      }
    }, 30000);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && GasClient.isConfigured()) {
      if (Date.now() - syncState.lastSyncAt > 5000) {
        syncFromGAS({ silent: true });
      }
    }
  });

  refreshAll();
  renderBackendLockState();
  runSplashScreen();
  if (GasClient.isConfigured()) syncFromGAS({ silent: false });
}

document.addEventListener('DOMContentLoaded', initApp);
