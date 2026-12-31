/* SI-ABDES Ularan — Titik Masuk Utama Aplikasi (Bootstrap) */
(function (S) {
  'use strict';

  function mountViews() {
    const slots = [
      ['slot-tab-scan', S.views.tabScan],
      ['slot-tab-rekap', S.views.tabRekap],
      ['slot-tab-pegawai', S.views.tabPegawai],
      ['slot-tab-pengaturan', S.views.tabPengaturan],
      ['slot-modals', S.views.modals]
    ];
    slots.forEach(([id, html]) => {
      const el = document.getElementById(id);
      if (el && html) el.innerHTML = html;
    });
  }

  function initGlobalEvents() {
    // Navigasi 4 tab utama
    document.querySelectorAll('.nav-tab').forEach(b =>
      b.addEventListener('click', () => S.ui.switchTab(b.dataset.tab))
    );

    // Modal konfirmasi kustom
    document.getElementById('btn-confirm-cancel').addEventListener('click', () => {
      document.getElementById('modal-confirm').classList.add('hidden');
      S.runtime.confirmCallback = null;
    });
    document.getElementById('btn-confirm-ok').addEventListener('click', () => {
      document.getElementById('modal-confirm').classList.add('hidden');
      if (S.runtime.confirmCallback) S.runtime.confirmCallback();
      S.runtime.confirmCallback = null;
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    mountViews();
    S.storage.loadState();

    initGlobalEvents();
    S.scanner.initEvents();
    S.rekap.initEvents();
    S.pegawai.initEvents();
    S.settings.initEvents();

    S.ui.updateScanModeUI();
    S.settings.refreshBranding();
    S.settings.refreshAdminUI();
    S.ui.startLiveClock();
    S.ui.switchTab('scan');
  });
})(window.SIABDES = window.SIABDES || {});
