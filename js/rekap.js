/* SI-ABDES Ularan — Rekap Matriks F4, Log Harian, Edit Sel Manual & Data Simulasi */
(function (S) {
  'use strict';

  function renderRekapMatrix() {
    const year = Number(document.getElementById('matrix-year').value);
    const month = Number(document.getElementById('matrix-month').value);
    const data = S.matrix.buildMatrixData(year, month);

    document.getElementById('badge-effective-days').textContent = `Hari Kerja Efektif: ${data.effectiveWorkDays} Hari`;
    document.getElementById('empty-log-cta').classList.toggle('hidden', S.state.logs.length > 0);

    const container = document.getElementById('f4-preview-container');
    container.innerHTML = S.matrix.buildOfficialF4HTML(data, true);

    // Bind klik sel untuk edit manual status
    container.querySelectorAll('.status-cell').forEach(td => {
      td.addEventListener('click', () => {
        const openEditor = () => {
          S.runtime.editingCell = {
            barcode: td.dataset.bc,
            nama: td.dataset.nama,
            tanggal: td.dataset.tgl,
            selectedStatus: td.dataset.st || ''
          };
          document.getElementById('cell-edit-subtitle').textContent = `${S.runtime.editingCell.nama} (${S.runtime.editingCell.barcode}) • ${S.runtime.editingCell.tanggal}`;
          document.getElementById('cell-edit-note').value = td.dataset.note || '';
          S.rekap.highlightCellStatusButtons(S.runtime.editingCell.selectedStatus);
          document.getElementById('modal-cell-edit').classList.remove('hidden');
        };
        if (!S.settings.requireAdmin(openEditor)) return;
        openEditor();
      });
    });
  }

  function highlightCellStatusButtons(st) {
    document.querySelectorAll('.cell-st-btn').forEach(btn => {
      const isMatch = btn.dataset.cellStatus === st;
      btn.style.outline = isMatch ? '2.5px solid #0f172a' : 'none';
      btn.style.outlineOffset = '-2px';
    });
  }

  function syncAfterLogChange() {
    S.storage.saveState();
    S.settings.refreshBranding();
    S.ui.refreshDashboardKPI();
    S.ui.renderLiveFeed();
    if (S.runtime.currentTab === 'rekap') {
      if (S.runtime.currentRekapView === 'matrix') S.rekap.renderRekapMatrix();
      else S.rekap.renderRekapLog();
    }
  }

  function getFilteredLogs() {
    const start = document.getElementById('log-start').value;
    const end = document.getElementById('log-end').value;
    const stF = document.getElementById('log-status-filter').value;
    const q = (document.getElementById('log-search').value || '').trim().toLowerCase();

    const empMap = {};
    S.state.employees.forEach(e => { empMap[e.barcode] = e; });

    const rows = S.state.logs.filter(l => {
      if (start && l.tanggal < start) return false;
      if (end && l.tanggal > end) return false;
      if (stF !== 'ALL' && l.status !== stF) return false;
      const emp = empMap[l.barcode] || {};
      if (q) {
        const hay = `${l.barcode} ${emp.nama || ''} ${emp.jabatan || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    rows.sort((a, b) => (b.tanggal + (b.jamMasuk || '')).localeCompare(a.tanggal + (a.jamMasuk || '')));
    return { rows, empMap, start, end, stF, q };
  }

  function confirmDeleteSingleLog(logId) {
    const doDelete = () => {
      const target = S.state.logs.find(l => l.id === logId);
      if (!target) {
        S.utils.showToast('Log tidak ditemukan atau sudah dihapus.', 'warning');
        return;
      }
      const emp = S.state.employees.find(e => e.barcode.toUpperCase() === String(target.barcode || '').toUpperCase());
      const nama = emp ? emp.nama : target.barcode;
      const waktu = target.jamMasuk ? ` (masuk ${target.jamMasuk}${target.jamPulang ? ' → pulang ' + target.jamPulang : ''})` : '';
      S.utils.showConfirm(
        'Hapus Log Harian',
        `Hapus catatan kehadiran ${nama} (${target.barcode}) tanggal ${target.tanggal}${waktu}?`,
        () => {
          S.state.logs = S.state.logs.filter(l => l.id !== logId);
          if (target.tanggal === S.utils.getWitaParts().isoDate && target.barcode) {
            delete S.runtime.lastScanTimes[target.barcode.toUpperCase()];
          }
          S.rekap.syncAfterLogChange();
          S.utils.showToast(`Log ${nama} (${target.tanggal}) berhasil dihapus.`, 'success');
        }
      );
    };
    if (S.settings.requireAdmin(doDelete)) doDelete();
  }

  function confirmDeleteLogsByDate(dateStr) {
    const doDelete = () => {
      if (!dateStr) {
        S.utils.showToast('Pilih tanggal log yang ingin dihapus terlebih dahulu.', 'warning');
        return;
      }
      const targets = S.state.logs.filter(l => l.tanggal === dateStr);
      if (!targets.length) {
        S.utils.showToast(`Tidak ada log absensi pada tanggal ${dateStr}.`, 'info');
        return;
      }
      S.utils.showConfirm(
        'Hapus Log per Tanggal',
        `Hapus permanen ${targets.length} log absensi pada tanggal ${dateStr}? Data pegawai & pengaturan tetap aman.`,
        () => {
          const today = S.utils.getWitaParts().isoDate;
          S.state.logs = S.state.logs.filter(l => l.tanggal !== dateStr);
          if (dateStr === today) {
            targets.forEach(t => { if (t.barcode) delete S.runtime.lastScanTimes[t.barcode.toUpperCase()]; });
          }
          S.rekap.syncAfterLogChange();
          S.utils.showToast(`${targets.length} log tanggal ${dateStr} berhasil dihapus.`, 'success');
        }
      );
    };
    if (S.settings.requireAdmin(doDelete)) doDelete();
  }

  function confirmDeleteFilteredLogs() {
    const doDelete = () => {
      const { rows, start, end, stF, q } = S.rekap.getFilteredLogs();
      if (!rows.length) {
        S.utils.showToast('Tidak ada log yang cocok dengan filter saat ini.', 'info');
        return;
      }
      const rangeText = (start || end) ? `${start || 'awal'} s.d. ${end || 'akhir'}` : 'semua tanggal';
      const detailParts = [`Rentang: ${rangeText}`];
      if (stF !== 'ALL') detailParts.push(`Status: ${stF}`);
      if (q) detailParts.push(`Cari: "${q}"`);

      S.utils.showConfirm(
        'Hapus Log Hasil Filter',
        `Hapus permanen ${rows.length} log absensi yang ditampilkan (${detailParts.join(' • ')})?`,
        () => {
          const idSet = new Set(rows.map(r => r.id));
          const today = S.utils.getWitaParts().isoDate;
          rows.forEach(r => {
            if (r.tanggal === today && r.barcode) {
              delete S.runtime.lastScanTimes[r.barcode.toUpperCase()];
            }
          });
          S.state.logs = S.state.logs.filter(l => !idSet.has(l.id));
          S.rekap.syncAfterLogChange();
          S.utils.showToast(`${rows.length} log berhasil dihapus.`, 'success');
        }
      );
    };
    if (S.settings.requireAdmin(doDelete)) doDelete();
  }

  function renderRekapLog() {
    const { rows, empMap } = S.rekap.getFilteredLogs();

    const countEl = document.getElementById('log-result-count');
    const delFilteredBtn = document.getElementById('btn-delete-filtered-logs');
    if (countEl) countEl.textContent = `${rows.length} log ditampilkan`;
    if (delFilteredBtn) delFilteredBtn.disabled = rows.length === 0;

    const tbody = document.getElementById('log-table-body');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="11" class="px-4 py-10 text-center text-slate-400">Tidak ada catatan log sesuai filter.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map((l, i) => {
      const e = empMap[l.barcode] || {};
      const sc = S.config.STATUS_COLORS[l.status] || S.config.STATUS_COLORS[''];
      return `<tr class="hover:bg-slate-50">
        <td class="px-3 py-2 text-center text-slate-500">${i + 1}</td>
        <td class="px-3 py-2 whitespace-nowrap">${S.utils.esc(l.tanggal)}</td>
        <td class="px-3 py-2 font-mono text-slate-700">${S.utils.esc(l.barcode)}</td>
        <td class="px-3 py-2 font-semibold text-slate-900">${S.utils.esc(e.nama || l.barcode)}</td>
        <td class="px-3 py-2 text-slate-600">${S.utils.esc(e.jabatan || '-')}</td>
        <td class="px-3 py-2 text-center font-mono">${S.utils.esc(l.jamMasuk || '-')}</td>
        <td class="px-3 py-2 text-center font-mono">${S.utils.esc(l.jamPulang || '-')}</td>
        <td class="px-3 py-2 text-center"><span class="px-2 py-0.5 rounded font-bold text-xs" style="background:${sc.bg};color:${sc.text};">${S.utils.esc(l.status)}</span></td>
        <td class="px-3 py-2 text-xs text-slate-500">${S.utils.esc(l.sumber)}</td>
        <td class="px-3 py-2 text-xs text-slate-600">${S.utils.esc(l.keterangan || '-')}</td>
        <td class="px-3 py-2 text-center">
          <button data-del-log="${S.utils.esc(l.id)}" type="button" title="Hapus log ini"
            class="btn-del-rekap-log px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition">
            Hapus
          </button>
        </td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('.btn-del-rekap-log').forEach(btn => {
      btn.addEventListener('click', () => S.rekap.confirmDeleteSingleLog(btn.dataset.delLog));
    });
  }


  function loadDecember2026Simulation() {
    // Hapus simulasi lama agar tidak ganda
    S.state.logs = S.state.logs.filter(l => l.sumber !== 'simulasi');
    const year = 2026;
    const month = 12;
    const data = S.matrix.buildMatrixData(year, month);
    const workDays = data.daysMeta.filter(dm => !dm.isOff); // 22 hari kerja

    const patterns = [
      { T: [4, 22], D: [18], I: [10], S: [] },
      { T: [], D: [9], I: [], S: [] },
      { T: [17], D: [], I: [], S: [] },
      { T: [7], D: [3, 22], I: [], S: [14] },
      { T: [2], D: [16], I: [], S: [] },
      { T: [15], D: [11, 29], I: [], S: [] },
      { T: [10, 28], D: [23], I: [], S: [] },
      { T: [22], D: [2], I: [], S: [] },
      { T: [18], D: [14], I: [], S: [] }
    ];

    S.state.employees.forEach((emp, idx) => {
      const p = patterns[idx] || { T: [], D: [], I: [], S: [] };
      workDays.forEach(dm => {
        let status = 'H';
        let jm = '07:45:12';
        let jp = '15:35:04';
        let ket = '';
        if (p.T.includes(dm.day)) { status = 'T'; jm = '08:14:22'; ket = 'Terlambat (Simulasi)'; }
        else if (p.D.includes(dm.day)) { status = 'D'; jm = '07:30:00'; ket = 'Dinas Luar (Simulasi)'; }
        else if (p.I.includes(dm.day)) { status = 'I'; jm = ''; jp = ''; ket = 'Izin (Simulasi)'; }
        else if (p.S.includes(dm.day)) { status = 'S'; jm = ''; jp = ''; ket = 'Sakit (Simulasi)'; }
        S.state.logs.push({
          id: `sim-${emp.barcode}-${dm.iso}`,
          barcode: emp.barcode,
          tanggal: dm.iso,
          jamMasuk: jm,
          jamPulang: jp,
          status,
          keterangan: ket,
          sumber: 'simulasi'
        });
      });
    });

    S.storage.saveState();
    document.getElementById('matrix-year').value = 2026;
    document.getElementById('matrix-month').value = 12;
    document.getElementById('matrix-sign-date').value = '31 Desember 2026';
    S.settings.refreshBranding();
    S.ui.refreshDashboardKPI();
    S.ui.renderLiveFeed();
    S.rekap.renderRekapMatrix();
    S.utils.showToast('Data simulasi Desember 2026 dimuat (22 Hari Kerja Efektif).', 'success');
  }


  function updateRekapViewUI() {
    document.querySelectorAll('.rekap-view-btn').forEach(b => {
      b.className = b.dataset.rekapView === S.runtime.currentRekapView
        ? 'rekap-view-btn px-3.5 py-2 rounded-lg text-xs font-bold transition bg-slatepemda-800 text-white shadow-sm'
        : 'rekap-view-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition text-slate-600 hover:bg-slate-200';
    });
    document.getElementById('filter-matrix-bar').classList.toggle('hidden', S.runtime.currentRekapView !== 'matrix');
    document.getElementById('filter-log-bar').classList.toggle('hidden', S.runtime.currentRekapView !== 'log');
    document.getElementById('rekap-view-matrix').classList.toggle('hidden', S.runtime.currentRekapView !== 'matrix');
    document.getElementById('rekap-view-log').classList.toggle('hidden', S.runtime.currentRekapView !== 'log');
    if (S.runtime.currentRekapView === 'matrix') S.rekap.renderRekapMatrix(); else S.rekap.renderRekapLog();
  }


  function initEvents() {
    document.querySelectorAll('.rekap-view-btn').forEach(b => b.addEventListener('click', () => { S.runtime.currentRekapView = b.dataset.rekapView; S.rekap.updateRekapViewUI(); }));

    // Filter Rekap Default: Desember 2026
    const now = S.utils.getWitaParts();
    document.getElementById('matrix-month').value = String(now.month);
    document.getElementById('matrix-year').value = String(now.year);
    document.getElementById('matrix-sign-date').value = `${new Date(now.year, now.month, 0).getDate()} ${S.config.MONTH_NAMES_ID[now.month - 1]} ${now.year}`;
    document.getElementById('log-start').value = `${now.year}-${S.utils.pad2(now.month)}-01`;
    document.getElementById('log-end').value = now.isoDate;
    document.getElementById('btn-delete-filtered-logs').addEventListener('click', S.rekap.confirmDeleteFilteredLogs);

    ['matrix-month', 'matrix-year', 'matrix-sign-date'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => {
        if (id !== 'matrix-sign-date') {
          const y = Number(document.getElementById('matrix-year').value);
          const m = Number(document.getElementById('matrix-month').value);
          document.getElementById('matrix-sign-date').value = `${new Date(y, m, 0).getDate()} ${S.config.MONTH_NAMES_ID[m - 1]} ${y}`;
        }
        S.rekap.renderRekapMatrix();
      });
    });
    ['log-start', 'log-end', 'log-status-filter', 'log-search'].forEach(id => {
      document.getElementById(id).addEventListener('input', S.rekap.renderRekapLog);
      document.getElementById(id).addEventListener('change', S.rekap.renderRekapLog);
    });

    document.getElementById('btn-info-holidays').addEventListener('click', () => {
      const hols = (S.state.settings.liburNasional || []).map(h => `${h.tanggal} (${h.keterangan})`).join(', ') || 'Tidak ada';
      S.utils.showToast(`Libur Nasional: ${hols}`, 'info');
    });

    // Export Buttons
    document.getElementById('btn-export-pdf').addEventListener('click', S.exports.exportPDFOfficial);
    document.getElementById('btn-export-excel').addEventListener('click', S.exports.exportExcelOfficial);
    document.getElementById('btn-export-csv-matrix').addEventListener('click', S.exports.exportCSVMatrix);
    document.getElementById('btn-export-csv-log').addEventListener('click', S.exports.exportCSVLog);
    document.getElementById('btn-print-f4').addEventListener('click', S.exports.printOfficialF4);
    document.getElementById('btn-export-html').addEventListener('click', S.exports.downloadHTMLSiapCetak);

    // Quick Sim & Reset Sim
    document.getElementById('btn-quick-load-sim').addEventListener('click', S.rekap.loadDecember2026Simulation);
    document.getElementById('btn-banner-reset-sim').addEventListener('click', () => {
      S.state.logs = S.state.logs.filter(l => l.sumber !== 'simulasi');
      S.storage.saveState(); S.settings.refreshBranding(); S.ui.refreshDashboardKPI(); S.ui.renderLiveFeed();
      if (S.runtime.currentTab === 'rekap') S.rekap.renderRekapMatrix();
      S.utils.showToast('Data simulasi berhasil dihapus.', 'success');
    });

    // Modal Cell Edit
    document.querySelectorAll('.cell-st-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!S.runtime.editingCell) return;
        S.runtime.editingCell.selectedStatus = btn.dataset.cellStatus;
        S.rekap.highlightCellStatusButtons(S.runtime.editingCell.selectedStatus);
      });
    });
    document.getElementById('btn-close-cell-modal').addEventListener('click', () => document.getElementById('modal-cell-edit').classList.add('hidden'));
    document.getElementById('btn-cancel-cell-modal').addEventListener('click', () => document.getElementById('modal-cell-edit').classList.add('hidden'));
    document.getElementById('btn-save-cell-modal').addEventListener('click', () => {
      if (!S.runtime.editingCell) return;
      const { barcode, tanggal, selectedStatus } = S.runtime.editingCell;
      const note = document.getElementById('cell-edit-note').value.trim();
      S.state.logs = S.state.logs.filter(l => !(l.barcode.toUpperCase() === barcode.toUpperCase() && l.tanggal === tanggal));
      if (selectedStatus && selectedStatus !== 'CLEAR') {
        S.state.logs.push({
          id: `man-${Date.now()}`,
          barcode,
          tanggal,
          jamMasuk: (selectedStatus === 'H' || selectedStatus === 'T') ? (selectedStatus === 'T' ? '08:10:00' : '07:45:00') : '',
          jamPulang: '',
          status: selectedStatus,
          keterangan: note,
          sumber: 'manual_admin'
        });
      }
      S.storage.saveState();
      document.getElementById('modal-cell-edit').classList.add('hidden');
      S.rekap.renderRekapMatrix();
      S.ui.refreshDashboardKPI();
      S.utils.showToast('Status kehadiran diperbarui.', 'success');
    });
  }

  S.rekap = {
    renderRekapMatrix,
    highlightCellStatusButtons,
    syncAfterLogChange,
    getFilteredLogs,
    confirmDeleteSingleLog,
    confirmDeleteLogsByDate,
    confirmDeleteFilteredLogs,
    renderRekapLog,
    loadDecember2026Simulation,
    updateRekapViewUI,
    initEvents
  };
})(window.SIABDES = window.SIABDES || {});
