/* SI-ABDES Ularan — Komponen UI Dashboard KPI, Live Feed, Navigasi Tab & Jam WITA */
(function (S) {
  'use strict';

  function refreshDashboardKPI() {
    const today = S.utils.getWitaParts().isoDate;
    const tLogs = S.state.logs.filter(l => l.tanggal === today);
    document.getElementById('kpi-total').textContent = S.state.employees.length;
    document.getElementById('kpi-hadir').textContent = tLogs.filter(l => l.status === 'H').length;
    document.getElementById('kpi-terlambat').textContent = tLogs.filter(l => l.status === 'T').length;
    document.getElementById('kpi-pulang').textContent = tLogs.filter(l => Boolean(l.jamPulang)).length;
    document.getElementById('kpi-belum').textContent = Math.max(0, S.state.employees.length - tLogs.length);
  }

  function renderLiveFeed() {
    const today = S.utils.getWitaParts().isoDate;
    const empMap = {};
    S.state.employees.forEach(e => { empMap[e.barcode] = e; });
    const rows = S.state.logs.filter(l => l.tanggal === today);
    document.getElementById('live-feed-count').textContent = `${rows.length} aktivitas`;
    const tbody = document.getElementById('live-feed-body');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="px-4 py-8 text-center text-slate-400 text-xs">Belum ada scan hari ini.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.slice(0, 15).map(r => {
      const e = empMap[r.barcode] || {};
      const sc = S.config.STATUS_COLORS[r.status] || S.config.STATUS_COLORS[''];
      return `<tr class="hover:bg-slate-50">
        <td class="px-4 py-2.5 font-mono font-semibold text-slate-800 whitespace-nowrap">${S.utils.esc(r.jamMasuk || '-')} ${r.jamPulang ? '→ ' + S.utils.esc(r.jamPulang) : ''}</td>
        <td class="px-4 py-2.5 font-mono text-slate-700">${S.utils.esc(r.barcode)}</td>
        <td class="px-4 py-2.5 font-semibold text-slate-900">${S.utils.esc(e.nama || r.barcode)}</td>
        <td class="px-4 py-2.5 text-slate-600 hidden sm:table-cell">${S.utils.esc(e.jabatan || '-')}</td>
        <td class="px-4 py-2.5 text-center"><span class="px-2 py-0.5 rounded font-bold text-xs" style="background:${sc.bg};color:${sc.text};">${S.utils.esc(r.status)}</span></td>
        <td class="px-4 py-2.5 text-xs text-slate-500 hidden md:table-cell">${S.utils.esc(r.sumber)}</td>
        <td class="px-4 py-2.5 text-center">
          <button data-del-log="${S.utils.esc(r.id)}" type="button" title="Hapus log ini"
            class="btn-del-live-log px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition">
            Hapus
          </button>
        </td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('.btn-del-live-log').forEach(btn => {
      btn.addEventListener('click', () => S.rekap.confirmDeleteSingleLog(btn.dataset.delLog));
    });
  }


  function switchTab(tab) {
    S.runtime.currentTab = tab;
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById(`tab-${tab}`).classList.remove('hidden');
    document.querySelectorAll('.nav-tab').forEach(btn => {
      const active = btn.dataset.tab === tab;
      btn.className = active
        ? 'nav-tab px-3.5 sm:px-5 py-2.5 text-xs sm:text-sm font-bold rounded-t-xl whitespace-nowrap transition flex items-center gap-2 border-b-2 border-pemda-600 bg-white text-slatepemda-900 shadow-sm'
        : 'nav-tab px-3.5 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl whitespace-nowrap transition flex items-center gap-2 border-b-2 border-transparent text-slate-300 hover:bg-white/10 hover:text-white';
    });
    if (tab === 'rekap') {
      if (S.runtime.currentRekapView === 'matrix') S.rekap.renderRekapMatrix(); else S.rekap.renderRekapLog();
    }
    if (tab === 'pegawai') S.pegawai.renderEmployeeCards();
    if (tab === 'pengaturan' && S.runtime.adminUnlocked) S.settings.populateSettingsForms();
    if (tab === 'scan') { S.ui.refreshDashboardKPI(); S.ui.renderLiveFeed(); }
  }

  function updateScanModeUI() {
    document.querySelectorAll('.scan-mode-btn').forEach(b => {
      b.className = b.dataset.scanMode === S.runtime.scanMode
        ? 'scan-mode-btn px-3 py-1.5 rounded-lg text-xs font-bold transition bg-slatepemda-800 text-white shadow-sm'
        : 'scan-mode-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition text-slate-600 hover:bg-slate-200';
    });
  }


  function startLiveClock() {
    const tick = () => {
      const now = S.utils.getWitaParts();
      document.getElementById('live-clock-time').textContent = `${now.timeStr} WITA`;
      document.getElementById('live-clock-date').textContent = now.readableDate;
      document.getElementById('footer-year').textContent = now.year;
    };
    tick();
    setInterval(tick, 1000);
  }

  S.ui = {
    refreshDashboardKPI,
    renderLiveFeed,
    switchTab,
    updateScanModeUI,
    startLiveClock
  };
})(window.SIABDES = window.SIABDES || {});
