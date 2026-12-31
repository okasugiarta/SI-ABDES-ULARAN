/* SI-ABDES Ularan — Pemrosesan Scan Barcode, Scanner USB (Burst Wedge) & Kamera */
(function (S) {
  'use strict';

  function processBarcodeScan(rawCode, sumber) {
    const code = String(rawCode || '').trim().toUpperCase();
    const nowObj = new Date();
    const now = S.utils.getWitaParts(nowObj);
    if (!code) return;

    // Anti-spam cooldown 5 detik
    if (S.runtime.lastScanTimes[code] && nowObj.getTime() - S.runtime.lastScanTimes[code] < 5000) {
      S.utils.playError();
      S.utils.showToast(`Cooldown 5 detik aktif untuk ${code}.`, 'warning');
      return;
    }
    S.runtime.lastScanTimes[code] = nowObj.getTime();

    const emp = S.state.employees.find(e => e.barcode.toUpperCase() === code);
    if (!emp) {
      S.utils.playError();
      S.scanner.showScanBanner('error', 'TIDAK DIKENAL', 'Barcode Tidak Terdaftar', `${code} • via ${sumber}`, 'Pastikan barcode ada di Tab Pegawai & Kartu ID.', now.timeStr);
      return;
    }

    let log = S.state.logs.find(l => l.tanggal === now.isoDate && l.barcode.toUpperCase() === emp.barcode.toUpperCase() && l.sumber !== 'simulasi');
    let action = S.runtime.scanMode;
    if (action === 'auto') action = !log ? 'in' : (!log.jamPulang ? 'out' : 'done');

    if (action === 'in') {
      if (log && log.jamMasuk) {
        S.utils.playError();
        S.scanner.showScanBanner('info', 'SUDAH MASUK', emp.nama, `${emp.barcode} • ${emp.jabatan}`, `Sudah masuk pukul ${log.jamMasuk} WITA.`, now.timeStr);
        return;
      }
      const isLate = now.hhmm > S.state.settings.batasTerlambat;
      const status = isLate ? 'T' : 'H';
      S.state.logs.unshift({
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        barcode: emp.barcode,
        tanggal: now.isoDate,
        jamMasuk: now.timeStr,
        jamPulang: '',
        status,
        keterangan: isLate ? `Terlambat (batas ${S.state.settings.batasTerlambat})` : '',
        sumber
      });
      S.storage.saveState();
      if (isLate) S.utils.playLate(); else S.utils.playSuccess();
      S.scanner.showScanBanner(isLate ? 'late' : 'success', isLate ? 'TERLAMBAT (T)' : 'HADIR (H)', emp.nama, `${emp.barcode} • ${emp.jabatan}`, `Masuk pukul ${now.timeStr} WITA`, now.timeStr);
    } else if (action === 'out') {
      if (!log) {
        S.utils.playError();
        S.scanner.showScanBanner('error', 'BELUM MASUK', emp.nama, `${emp.barcode} • ${emp.jabatan}`, 'Pegawai belum scan masuk hari ini.', now.timeStr);
        return;
      }
      log.jamPulang = now.timeStr;
      log.sumber = sumber;
      S.storage.saveState();
      S.utils.playSuccess();
      S.scanner.showScanBanner('success', 'ABSEN PULANG', emp.nama, `${emp.barcode} • ${emp.jabatan}`, `Pulang pukul ${now.timeStr} WITA (Masuk ${log.jamMasuk})`, now.timeStr);
    } else {
      S.utils.playError();
      S.scanner.showScanBanner('info', 'SUDAH LENGKAP', emp.nama, `${emp.barcode} • ${emp.jabatan}`, `Masuk ${log.jamMasuk} • Pulang ${log.jamPulang}`, now.timeStr);
    }

    S.ui.refreshDashboardKPI();
    S.ui.renderLiveFeed();
    S.settings.refreshBranding();
  }

  function showScanBanner(type, badge, name, meta, note, timeStr) {
    const banner = document.getElementById('scan-result-banner');
    const map = {
      success: { box: 'bg-emerald-50 border-emerald-500 text-emerald-950', icon: '✅', iconBg: 'bg-emerald-600 text-white', bCls: 'bg-emerald-700 text-white' },
      late: { box: 'bg-amber-50 border-amber-500 text-amber-950', icon: '⏰', iconBg: 'bg-amber-500 text-white', bCls: 'bg-amber-600 text-white' },
      error: { box: 'bg-red-50 border-red-500 text-red-950', icon: '⛔', iconBg: 'bg-red-600 text-white', bCls: 'bg-red-700 text-white' },
      info: { box: 'bg-sky-50 border-sky-500 text-sky-950', icon: 'ℹ️', iconBg: 'bg-sky-600 text-white', bCls: 'bg-sky-700 text-white' }
    };
    const st = map[type] || map.info;
    banner.className = `rounded-2xl p-4 sm:p-5 border-2 shadow-md transition-all ${st.box}`;
    document.getElementById('scan-result-icon').className = `w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${st.iconBg}`;
    document.getElementById('scan-result-icon').textContent = st.icon;
    document.getElementById('scan-result-badge').className = `px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${st.bCls}`;
    document.getElementById('scan-result-badge').textContent = badge;
    document.getElementById('scan-result-time').textContent = `${timeStr} WITA`;
    document.getElementById('scan-result-name').textContent = name;
    document.getElementById('scan-result-meta').textContent = meta;
    document.getElementById('scan-result-note').textContent = note;
    banner.classList.remove('hidden');
  }

  function setUsbDetectedActive(avgMs) {
    const now = S.utils.getWitaParts();
    document.getElementById('usb-status-card').className = 'rounded-xl p-3.5 border border-emerald-300 bg-emerald-50 transition-colors';
    document.getElementById('usb-status-dot').className = 'w-3 h-3 rounded-full bg-emerald-500 mt-1 shrink-0';
    document.getElementById('usb-status-title').className = 'text-sm font-bold text-emerald-900';
    document.getElementById('usb-status-title').textContent = `Scan USB Terdeteksi (Rata-rata ${avgMs.toFixed(1)} ms/karakter)`;
    document.getElementById('usb-last-detect').textContent = `Terakhir: ${now.timeStr} WITA`;
    document.getElementById('usb-status-desc').className = 'text-xs text-emerald-800 mt-1 leading-relaxed';
    document.getElementById('usb-status-desc').textContent = 'Sinyal burst cepat USB scanner asli terverifikasi. Siap menerima scan berikutnya.';
  }


  async function populateCameras() {
    if (!window.Html5Qrcode) return;
    try {
      const devs = await window.Html5Qrcode.getCameras();
      const sel = document.getElementById('camera-select');
      sel.innerHTML = '<option value="">Otomatis (Prioritas Kamera Belakang)</option>';
      devs.forEach((d, i) => {
        const opt = document.createElement('option');
        opt.value = d.id; opt.textContent = d.label || `Kamera ${i + 1}`;
        sel.appendChild(opt);
      });
    } catch (e) {}
  }

  async function startCamera() {
    document.getElementById('cam-error-box').classList.add('hidden');
    if (!window.Html5Qrcode) {
      document.getElementById('cam-error-desc').textContent = 'Library html5-qrcode gagal dimuat dari CDN.';
      document.getElementById('cam-error-box').classList.remove('hidden');
      return;
    }
    try {
      if (!S.runtime.html5QrInstance) S.runtime.html5QrInstance = new window.Html5Qrcode('qr-reader');
      const id = document.getElementById('camera-select').value;
      const cfg = id ? { deviceId: { exact: id } } : { facingMode: 'environment' };
      document.getElementById('cam-placeholder').classList.add('hidden');
      await S.runtime.html5QrInstance.start(cfg, { fps: 10, qrbox: { width: 240, height: 140 } }, txt => S.scanner.processBarcodeScan(txt, 'scan_kamera'), () => {});
      S.runtime.cameraRunning = true;
      document.getElementById('btn-start-cam').disabled = true;
      document.getElementById('btn-stop-cam').disabled = false;
      document.getElementById('cam-status-badge').textContent = 'Aktif';
      document.getElementById('cam-status-badge').className = 'px-2 py-0.5 rounded-full bg-emerald-500 text-[10px] font-bold uppercase';
      S.scanner.populateCameras();
    } catch (err) {
      S.runtime.cameraRunning = false;
      document.getElementById('cam-placeholder').classList.remove('hidden');
      document.getElementById('cam-error-title').textContent = 'Kamera Tidak Dapat Diakses';
      document.getElementById('cam-error-desc').textContent = (err && (err.name + ': ' + err.message)) || 'Izin ditolak atau tidak tersedia.';
      document.getElementById('cam-error-box').classList.remove('hidden');
    }
  }

  async function stopCamera() {
    if (S.runtime.html5QrInstance && S.runtime.cameraRunning) {
      try { await S.runtime.html5QrInstance.stop(); } catch (e) {}
    }
    S.runtime.cameraRunning = false;
    document.getElementById('btn-start-cam').disabled = false;
    document.getElementById('btn-stop-cam').disabled = true;
    document.getElementById('cam-placeholder').classList.remove('hidden');
    document.getElementById('cam-status-badge').textContent = 'Nonaktif';
    document.getElementById('cam-status-badge').className = 'px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase';
  }


  function initEvents() {
    document.querySelectorAll('.scan-mode-btn').forEach(b => b.addEventListener('click', () => { S.runtime.scanMode = b.dataset.scanMode; S.ui.updateScanModeUI(); }));

    document.getElementById('btn-toggle-audio').addEventListener('click', () => {
      S.state.settings.audioMuted = !S.state.settings.audioMuted;
      S.storage.saveState(); S.settings.refreshBranding();
    });
    document.getElementById('btn-focus-usb').addEventListener('click', () => {
      document.getElementById('usb-barcode-input').focus();
      S.utils.showToast('Input scanner USB siap menerima scan.', 'info');
    });
    document.getElementById('btn-goto-diag').addEventListener('click', () => S.ui.switchTab('pengaturan'));

    // USB Input Dedicated
    const usbInput = document.getElementById('usb-barcode-input');
    usbInput.addEventListener('keydown', e => {
      const ts = performance.now();
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const val = usbInput.value.trim();
        const avg = S.runtime.usbBurstIntervals.length ? S.runtime.usbBurstIntervals.reduce((a, b) => a + b, 0) / S.runtime.usbBurstIntervals.length : 999;
        if (val.length >= 3) {
          if (avg < 65) S.scanner.setUsbDetectedActive(avg);
          S.scanner.processBarcodeScan(val, 'scan_usb');
        }
        usbInput.value = ''; S.runtime.usbBurstIntervals = []; S.runtime.usbBurstLastTime = 0;
        return;
      }
      if (e.key.length === 1) {
        if (S.runtime.usbBurstLastTime > 0) S.runtime.usbBurstIntervals.push(ts - S.runtime.usbBurstLastTime);
        S.runtime.usbBurstLastTime = ts;
      }
    });

    // Global USB Keyboard Wedge
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || S.runtime.currentTab !== 'scan') return;
      const ts = performance.now();
      if (e.key === 'Enter' || e.key === 'Tab') {
        if (S.runtime.usbBurstBuffer.length >= 3) {
          const avg = S.runtime.usbBurstIntervals.length ? S.runtime.usbBurstIntervals.reduce((a, b) => a + b, 0) / S.runtime.usbBurstIntervals.length : 999;
          if (avg < 65) {
            S.scanner.setUsbDetectedActive(avg);
            S.scanner.processBarcodeScan(S.runtime.usbBurstBuffer, 'scan_usb');
          }
        }
        S.runtime.usbBurstBuffer = ''; S.runtime.usbBurstIntervals = []; S.runtime.usbBurstLastTime = 0;
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (S.runtime.usbBurstLastTime > 0) {
          const diff = ts - S.runtime.usbBurstLastTime;
          if (diff > 150) { S.runtime.usbBurstBuffer = ''; S.runtime.usbBurstIntervals = []; }
          else S.runtime.usbBurstIntervals.push(diff);
        }
        S.runtime.usbBurstBuffer += e.key; S.runtime.usbBurstLastTime = ts;
        clearTimeout(S.runtime.usbGlobalResetTimer);
        S.runtime.usbGlobalResetTimer = setTimeout(() => { S.runtime.usbBurstBuffer = ''; S.runtime.usbBurstIntervals = []; S.runtime.usbBurstLastTime = 0; }, 300);
      }
    });

    // Kamera
    document.getElementById('btn-start-cam').addEventListener('click', S.scanner.startCamera);
    document.getElementById('btn-stop-cam').addEventListener('click', S.scanner.stopCamera);
    document.getElementById('btn-retry-cam').addEventListener('click', S.scanner.startCamera);
    document.getElementById('qr-file-input').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0];
      if (!f || !window.Html5Qrcode) return;
      try {
        const temp = new window.Html5Qrcode('qr-file-reader');
        const res = await temp.scanFile(f, true);
        temp.clear();
        S.scanner.processBarcodeScan(res, 'scan_foto');
      } catch (err) {
        S.utils.playError(); S.utils.showToast('Barcode tidak terbaca dari foto.', 'error');
      }
      e.target.value = '';
    });
  }

  S.scanner = {
    processBarcodeScan,
    showScanBanner,
    setUsbDetectedActive,
    populateCameras,
    startCamera,
    stopCamera,
    initEvents
  };
})(window.SIABDES = window.SIABDES || {});
