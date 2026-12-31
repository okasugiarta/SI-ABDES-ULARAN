/* SI-ABDES Ularan — Markup HTML Tab 3: Pegawai & Kartu ID Barcode */
(function (S) {
  'use strict';
  S.views = S.views || {};
  S.views.tabPegawai = `<section id="tab-pegawai" class="tab-panel hidden space-y-4">
  <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h2 class="text-base font-bold text-slate-900">Perangkat Desa &amp; Kartu ID Barcode</h2>
      <p class="text-xs text-slate-500 mt-0.5">Code 128 standar (86mm × 54mm). Kelola data pegawai &amp; cetak grid kartu A4 siap potong.</p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <input id="emp-search" type="text" placeholder="Cari pegawai..." class="px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-pemda-600" />
      <button id="btn-add-emp" type="button" class="px-3.5 py-2 rounded-xl bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-bold transition shadow-sm">
        ➕ Tambah Pegawai
      </button>
      <button id="btn-print-all-cards" type="button" class="px-3.5 py-2 rounded-xl bg-slatepemda-800 hover:bg-slatepemda-900 text-white text-xs font-bold transition shadow-sm">
        🖨️ Cetak Grid Kartu A4
      </button>
    </div>
  </div>

  <div id="employee-cards-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"></div>
</section>`;
})(window.SIABDES = window.SIABDES || {});
