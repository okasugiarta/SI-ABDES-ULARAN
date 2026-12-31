/* SI-ABDES Ularan — Branding, Autentikasi PIN Admin, Pengaturan, Diagnostik USB & Backup */
(function (S) {
  'use strict';

  function refreshBranding() {
    const s = S.state.settings;
    const wrap = document.getElementById('header-logo-wrap');
    wrap.innerHTML = s.logoDataUrl
      ? `<img src="${s.logoDataUrl}" alt="Logo" class="w-full h-full object-contain bg-white p-0.5" />`
      : S.utils.getDefaultLogoSVG();
    document.getElementById('header-subtitle').textContent = `${s.namaDesa} • ${s.kecamatan}, ${s.kabupaten.replace('PEMERINTAH ', '')}`;
    document.getElementById('workday-status-pill').textContent = `Jam Kerja: ${s.jamMasuk} - ${s.jamPulang} WITA`;
    document.getElementById('audio-icon').textContent = s.audioMuted ? '🔇' : '🔊';
    document.getElementById('audio-text').textContent = s.audioMuted ? 'Suara Mati' : 'Suara Aktif';
    document.getElementById('sim-banner').classList.toggle('hidden', !S.state.logs.some(l => l.sumber === 'simulasi'));
  }

  function refreshAdminUI() {
    const badge = document.getElementById('btn-admin-badge');
    badge.className = S.runtime.adminUnlocked
      ? 'px-3 py-1.5 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 shrink-0 bg-emerald-500/25 border-emerald-300 text-white'
      : 'px-3 py-1.5 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 shrink-0 bg-white/10 border-white/25 hover:bg-white/20 text-white';
    document.getElementById('admin-lock-icon').textContent = S.runtime.adminUnlocked ? '🔓' : '🔒';
    document.getElementById('admin-lock-text').textContent = S.runtime.adminUnlocked ? 'Admin Aktif' : 'Admin';
    document.getElementById('settings-locked-view').classList.toggle('hidden', S.runtime.adminUnlocked);
    document.getElementById('settings-unlocked-view').classList.toggle('hidden', !S.runtime.adminUnlocked);
  }

  function requireAdmin(cb) {
    if (S.runtime.adminUnlocked) return true;
    S.runtime.pendingAdminAction = cb || null;
    document.getElementById('pin-modal-input').value = '';
    document.getElementById('pin-modal-error').classList.add('hidden');
    document.getElementById('modal-pin').classList.remove('hidden');
    setTimeout(() => document.getElementById('pin-modal-input').focus(), 80);
    return false;
  }

  function populateSettingsForms() {
    const s = S.state.settings;
    document.getElementById('set-kabupaten').value = s.kabupaten;
    document.getElementById('set-kecamatan').value = s.kecamatan;
    document.getElementById('set-nama-desa').value = s.namaDesa;
    document.getElementById('set-alamat').value = s.alamat;
    document.getElementById('set-tempat-surat').value = s.tempatSurat;
    document.getElementById('set-perbekel').value = s.namaPerbekel;
    document.getElementById('set-sekdes').value = s.namaSekdes;
    document.getElementById('set-jam-masuk').value = s.jamMasuk;
    document.getElementById('set-batas-telat').value = s.batasTerlambat;
    document.getElementById('set-jam-pulang').value = s.jamPulang;
    S.settings.renderHolidayList();
  }

  function renderHolidayList() {
    const list = document.getElementById('holiday-list');
    const arr = S.state.settings.liburNasional || [];
    if (!arr.length) {
      list.innerHTML = '<div class="py-2 text-slate-400">Belum ada hari libur nasional terdaftar.</div>';
      return;
    }
    list.innerHTML = arr.map((h, i) => `
      <div class="py-1.5 flex items-center justify-between gap-2">
        <span><strong>${S.utils.esc(h.tanggal)}</strong> — ${S.utils.esc(h.keterangan)}</span>
        <button data-rm-hol="${i}" type="button" class="text-red-600 hover:underline font-semibold">Hapus</button>
      </div>
    `).join('');
    list.querySelectorAll('[data-rm-hol]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.state.settings.liburNasional.splice(Number(btn.dataset.rmHol), 1);
        S.storage.saveState();
        S.settings.renderHolidayList();
        if (S.runtime.currentTab === 'rekap') S.rekap.renderRekapMatrix();
      });
    });
  }


  function initEvents() {
    const now = S.utils.getWitaParts();
    document.getElementById('delete-log-date').value = now.isoDate;
    document.getElementById('btn-delete-log-by-date').addEventListener('click', () => {
      S.rekap.confirmDeleteLogsByDate(document.getElementById('delete-log-date').value);
    });

    // Admin Auth
    document.getElementById('btn-admin-badge').addEventListener('click', () => {
      if (S.runtime.adminUnlocked) { S.runtime.adminUnlocked = false; S.settings.refreshAdminUI(); S.utils.showToast('Admin dikunci.', 'info'); }
      else S.settings.requireAdmin(() => { if (S.runtime.currentTab === 'pengaturan') S.settings.populateSettingsForms(); });
    });
    document.getElementById('btn-open-pin-from-settings').addEventListener('click', () => S.settings.requireAdmin(S.settings.populateSettingsForms));
    document.getElementById('btn-lock-admin').addEventListener('click', () => { S.runtime.adminUnlocked = false; S.settings.refreshAdminUI(); });
    document.getElementById('btn-close-pin-modal').addEventListener('click', () => document.getElementById('modal-pin').classList.add('hidden'));
    document.getElementById('btn-cancel-pin-modal').addEventListener('click', () => document.getElementById('modal-pin').classList.add('hidden'));
    document.getElementById('form-pin-unlock').addEventListener('submit', e => {
      e.preventDefault();
      if (document.getElementById('pin-modal-input').value === S.state.settings.pin) {
        S.runtime.adminUnlocked = true;
        document.getElementById('modal-pin').classList.add('hidden');
        S.settings.refreshAdminUI();
        S.utils.showToast('Mode Admin aktif.', 'success');
        if (S.runtime.pendingAdminAction) { const fn = S.runtime.pendingAdminAction; S.runtime.pendingAdminAction = null; fn(); }
      } else {
        document.getElementById('pin-modal-error').classList.remove('hidden');
      }
    });

    // Settings Forms
    document.getElementById('form-identity').addEventListener('submit', e => {
      e.preventDefault();
      S.state.settings.kabupaten = document.getElementById('set-kabupaten').value.trim();
      S.state.settings.kecamatan = document.getElementById('set-kecamatan').value.trim();
      S.state.settings.namaDesa = document.getElementById('set-nama-desa').value.trim();
      S.state.settings.alamat = document.getElementById('set-alamat').value.trim();
      S.state.settings.tempatSurat = document.getElementById('set-tempat-surat').value.trim();
      S.state.settings.namaPerbekel = document.getElementById('set-perbekel').value.trim();
      S.state.settings.namaSekdes = document.getElementById('set-sekdes').value.trim();
      S.storage.saveState(); S.settings.refreshBranding();
      S.utils.showToast('Identitas instansi disimpan.', 'success');
    });

    document.getElementById('set-logo-input').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxS = 256;
          let w = img.width, h = img.height;
          if (w > maxS || h > maxS) {
            const ratio = Math.min(maxS / w, maxS / h);
            w = Math.round(w * ratio); h = Math.round(h * ratio);
          }
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          S.state.settings.logoDataUrl = cv.toDataURL('image/png');
          S.storage.saveState(); S.settings.refreshBranding();
          S.utils.showToast('Logo desa diperbarui & dikompres.', 'success');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(f);
    });
    document.getElementById('btn-reset-logo').addEventListener('click', () => {
      S.state.settings.logoDataUrl = ''; S.storage.saveState(); S.settings.refreshBranding(); S.utils.showToast('Logo dihapus.', 'info');
    });

    document.getElementById('form-rules').addEventListener('submit', e => {
      e.preventDefault();
      S.state.settings.jamMasuk = document.getElementById('set-jam-masuk').value;
      S.state.settings.batasTerlambat = document.getElementById('set-batas-telat').value;
      S.state.settings.jamPulang = document.getElementById('set-jam-pulang').value;
      S.storage.saveState(); S.settings.refreshBranding(); S.utils.showToast('Jam kerja disimpan.', 'success');
    });

    document.getElementById('form-add-holiday').addEventListener('submit', e => {
      e.preventDefault();
      const tgl = document.getElementById('holiday-date').value;
      const ket = document.getElementById('holiday-desc').value.trim();
      S.state.settings.liburNasional.push({ tanggal: tgl, keterangan: ket });
      S.storage.saveState(); S.settings.renderHolidayList(); document.getElementById('form-add-holiday').reset();
      S.utils.showToast('Hari libur nasional ditambahkan.', 'success');
    });

    document.getElementById('form-pin').addEventListener('submit', e => {
      e.preventDefault();
      const p1 = document.getElementById('set-new-pin').value;
      const p2 = document.getElementById('set-confirm-pin').value;
      if (p1 !== p2) { S.utils.showToast('Konfirmasi PIN tidak cocok!', 'error'); return; }
      S.state.settings.pin = p1; S.storage.saveState(); document.getElementById('form-pin').reset();
      S.utils.showToast('PIN Admin berhasil diubah.', 'success');
    });

    // Diagnostik USB
    const diagInput = document.getElementById('usb-diag-input');
    diagInput.addEventListener('keydown', e => {
      const ts = performance.now();
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const len = S.runtime.diagBuffer.length;
        const avg = S.runtime.diagIntervals.length ? S.runtime.diagIntervals.reduce((a, b) => a + b, 0) / S.runtime.diagIntervals.length : 0;
        document.getElementById('diag-chars').textContent = S.runtime.diagBuffer || '-';
        document.getElementById('diag-len').textContent = `${len} karakter`;
        document.getElementById('diag-interval').textContent = S.runtime.diagIntervals.length ? `${avg.toFixed(1)} ms` : '-';
        const box = document.getElementById('diag-conclusion-box');
        const conc = document.getElementById('diag-conclusion');
        if (len >= 3 && avg < 65) {
          box.className = 'p-3 rounded-xl bg-emerald-50 border border-emerald-300';
          conc.className = 'font-bold text-emerald-800';
          conc.textContent = 'USB Barcode Scanner (Burst Cepat)';
          S.scanner.setUsbDetectedActive(avg);
        } else {
          box.className = 'p-3 rounded-xl bg-amber-50 border border-amber-300';
          conc.className = 'font-bold text-amber-800';
          conc.textContent = 'Ketikan Keyboard Manual';
        }
        S.runtime.diagBuffer = ''; S.runtime.diagIntervals = []; S.runtime.diagLastTime = 0; diagInput.value = '';
        return;
      }
      if (e.key.length === 1) {
        if (S.runtime.diagLastTime > 0) S.runtime.diagIntervals.push(ts - S.runtime.diagLastTime);
        S.runtime.diagBuffer += e.key; S.runtime.diagLastTime = ts;
      }
    });
    document.getElementById('btn-reset-diag').addEventListener('click', () => {
      S.runtime.diagBuffer = ''; S.runtime.diagIntervals = []; S.runtime.diagLastTime = 0; diagInput.value = '';
      document.getElementById('diag-chars').textContent = '-';
      document.getElementById('diag-len').textContent = '0 karakter';
      document.getElementById('diag-interval').textContent = '- ms';
      document.getElementById('diag-conclusion').textContent = 'Menunggu uji...';
    });

    // Data Management
    document.getElementById('btn-load-sim').addEventListener('click', S.rekap.loadDecember2026Simulation);
    document.getElementById('btn-reset-sim').addEventListener('click', () => {
      S.state.logs = S.state.logs.filter(l => l.sumber !== 'simulasi');
      S.storage.saveState(); S.settings.refreshBranding(); S.ui.refreshDashboardKPI(); S.ui.renderLiveFeed();
      S.utils.showToast('Data simulasi dihapus.', 'success');
    });
    document.getElementById('btn-backup-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(S.state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `Backup_SIABDES_Ularan_${S.utils.getWitaParts().isoDate}.json`; a.click();
      URL.revokeObjectURL(url); S.utils.showToast('Backup JSON diunduh.', 'success');
    });
    document.getElementById('input-restore-json').addEventListener('change', e => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const p = JSON.parse(r.result);
          if (!p || !p.settings || !Array.isArray(p.employees)) throw new Error('Invalid');
          S.state = {
            settings: { ...DEFAULT_SETTINGS, ...p.settings },
            employees: p.employees,
            logs: (Array.isArray(p.logs) ? p.logs : []).map((l, idx) => ({
              ...l,
              id: l.id || l.uid || `log-rest-${Date.now()}-${idx}`
            }))
          };
          S.storage.saveState(); S.settings.refreshBranding(); S.settings.populateSettingsForms(); S.ui.refreshDashboardKPI(); S.ui.renderLiveFeed();
          S.utils.showToast('Restore JSON berhasil!', 'success');
        } catch (err) { S.utils.showToast('File JSON tidak valid.', 'error'); }
      };
      r.readAsText(f); e.target.value = '';
    });
    document.getElementById('btn-clear-all-logs').addEventListener('click', () => {
      S.utils.showConfirm('Hapus Semua Log', 'Semua catatan kehadiran akan dihapus permanen. Pegawai & pengaturan tetap aman.', () => {
        S.state.logs = []; S.storage.saveState(); S.settings.refreshBranding(); S.ui.refreshDashboardKPI(); S.ui.renderLiveFeed();
        S.utils.showToast('Semua log absensi dihapus.', 'success');
      });
    });
  }

  S.settings = {
    refreshBranding,
    refreshAdminUI,
    requireAdmin,
    populateSettingsForms,
    renderHolidayList,
    initEvents
  };
})(window.SIABDES = window.SIABDES || {});
