/* SI-ABDES Ularan — State Global, Variabel Runtime & Penyimpanan Lokal (localStorage) */
(function (S) {
  'use strict';

  const C = S.config;

  S.state = {
    settings: { ...C.DEFAULT_SETTINGS },
    employees: [],
    logs: []
  };

  S.runtime = {
    adminUnlocked: false,
    currentTab: 'scan',
    currentRekapView: 'matrix',
    scanMode: 'auto',
    pendingAdminAction: null,
    confirmCallback: null,
    editingCell: null, // { barcode, nama, tanggal, selectedStatus }

    // Cooldown anti-scan ganda 5 detik
    lastScanTimes: {},

    // USB Keyboard Wedge Burst Detection
    usbBurstBuffer: '',
    usbBurstLastTime: 0,
    usbBurstIntervals: [],
    usbGlobalResetTimer: null,

    // Diagnostic Tester
    diagBuffer: '',
    diagLastTime: 0,
    diagIntervals: [],

    // Camera State
    html5QrInstance: null,
    cameraRunning: false
  };

  function saveState() {
    try {
      localStorage.setItem(S.config.STORAGE_KEY, JSON.stringify(S.state));
    } catch (e) {
      S.utils.showToast('Gagal menyimpan ke localStorage.', 'error');
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(S.config.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Merge aman pengaturan (termasuk migrasi dari skema lama)
        const oldSet = parsed.settings || {};
        S.state.settings = {
          ...DEFAULT_SETTINGS,
          ...oldSet,
          namaDesa: oldSet.namaDesa || (oldSet.desa ? `PEMERINTAH DESA ${oldSet.desa.toUpperCase()}` : S.config.DEFAULT_SETTINGS.namaDesa),
          kabupaten: oldSet.kabupaten ? (oldSet.kabupaten.toUpperCase().includes('PEMERINTAH') ? oldSet.kabupaten : `PEMERINTAH KABUPATEN ${oldSet.kabupaten.toUpperCase()}`) : S.config.DEFAULT_SETTINGS.kabupaten,
          kecamatan: oldSet.kecamatan ? (oldSet.kecamatan.toUpperCase().includes('KECAMATAN') ? oldSet.kecamatan : `KECAMATAN ${oldSet.kecamatan.toUpperCase()}`) : S.config.DEFAULT_SETTINGS.kecamatan,
          namaPerbekel: oldSet.namaPerbekel || oldSet.perbekelNama || S.config.DEFAULT_SETTINGS.namaPerbekel,
          namaSekdes: oldSet.namaSekdes || oldSet.sekdesNama || S.config.DEFAULT_SETTINGS.namaSekdes,
          logoDataUrl: oldSet.logoDataUrl || oldSet.logoBase64 || '',
          jamMasuk: oldSet.jamMasuk || oldSet.workStart || S.config.DEFAULT_SETTINGS.jamMasuk,
          batasTerlambat: oldSet.batasTerlambat || S.config.DEFAULT_SETTINGS.batasTerlambat,
          jamPulang: oldSet.jamPulang || oldSet.workEnd || S.config.DEFAULT_SETTINGS.jamPulang,
          pin: oldSet.pin || oldSet.adminPin || S.config.DEFAULT_SETTINGS.pin,
          liburNasional: Array.isArray(oldSet.liburNasional) && oldSet.liburNasional.length
            ? oldSet.liburNasional
            : [...DEFAULT_SETTINGS.liburNasional]
        };

        // Migrasi employees
        if (Array.isArray(parsed.employees) && parsed.employees.length) {
          S.state.employees = parsed.employees.map(e => ({
            barcode: e.barcode || e.id,
            nama: e.nama || e.name,
            jabatan: e.jabatan || e.role
          }));
        } else {
          S.state.employees = S.config.DEFAULT_EMPLOYEES.map(e => ({ ...e }));
        }

        // Migrasi logs
        if (Array.isArray(parsed.logs)) {
          S.state.logs = parsed.logs.map(l => ({
            id: l.id || l.uid || `log-${Math.random().toString(36).slice(2, 8)}`,
            barcode: l.barcode || l.employeeId,
            tanggal: l.tanggal || l.date,
            jamMasuk: l.jamMasuk || l.timeIn || '',
            jamPulang: l.jamPulang || l.timeOut || '',
            status: l.status === 'Tepat Waktu' ? 'H' : (l.status === 'Terlambat' ? 'T' : (l.status || 'H')),
            keterangan: l.keterangan || '',
            sumber: l.sumber || (l.isSimulation ? 'simulasi' : 'scan_usb')
          }));
        }
        return;
      }
    } catch (e) {
      console.warn('Migrasi gagal, memuat default:', e);
    }
    S.state.settings = { ...DEFAULT_SETTINGS, liburNasional: [...DEFAULT_SETTINGS.liburNasional] };
    S.state.employees = S.config.DEFAULT_EMPLOYEES.map(e => ({ ...e }));
    S.state.logs = [];
    S.storage.saveState();
  }

  S.storage = {
    saveState,
    loadState
  };
})(window.SIABDES = window.SIABDES || {});
