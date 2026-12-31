/* SI-ABDES Ularan — Markup HTML Tab 2: Rekap & Ekspor Resmi (F4 Landscape) */
(function (S) {
  'use strict';
  S.views = S.views || {};
  S.views.tabRekap = `<section id="tab-rekap" class="tab-panel hidden space-y-4">

  <!-- Sub-Navigasi & Filter Bar -->
  <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-4">
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-3">
      <!-- Sub-view switch -->
      <div class="inline-flex rounded-xl bg-slate-100 p-1 gap-1 self-start">
        <button data-rekap-view="matrix" class="rekap-view-btn px-3.5 py-2 rounded-lg text-xs font-bold transition">
          📋 Matriks Bulanan (Format Resmi F4)
        </button>
        <button data-rekap-view="log" class="rekap-view-btn px-3.5 py-2 rounded-lg text-xs font-semibold transition">
          🗂️ Log Harian / Rentang Tanggal
        </button>
      </div>

      <!-- Badge Hari Kerja Efektif -->
      <div class="flex flex-wrap items-center gap-2">
        <button id="btn-info-holidays" type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition">
          <span>📅</span>
          <span id="badge-effective-days">Hari Kerja Efektif: 22 Hari</span>
        </button>
      </div>
    </div>

    <!-- Filter untuk Matriks Bulanan -->
    <div id="filter-matrix-bar" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
      <div>
        <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Bulan</label>
        <select id="matrix-month" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white focus:ring-2 focus:ring-pemda-600 outline-none">
          <option value="1">Januari</option><option value="2">Februari</option><option value="3">Maret</option>
          <option value="4">April</option><option value="5">Mei</option><option value="6">Juni</option>
          <option value="7">Juli</option><option value="8">Agustus</option><option value="9">September</option>
          <option value="10">Oktober</option><option value="11">November</option><option value="12">Desember</option>
        </select>
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Tahun</label>
        <input id="matrix-year" type="number" min="2020" max="2035" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white focus:ring-2 focus:ring-pemda-600 outline-none" />
      </div>
      <div class="sm:col-span-2">
        <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Tanggal Surat / Tanda Tangan</label>
        <input id="matrix-sign-date" type="text" placeholder="31 Desember 2026" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white focus:ring-2 focus:ring-pemda-600 outline-none" />
      </div>
    </div>

    <!-- Filter untuk Log Harian / Rentang -->
    <div id="filter-log-bar" class="hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
      <div>
        <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Dari Tanggal</label>
        <input id="log-start" type="date" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white outline-none" />
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Sampai Tanggal</label>
        <input id="log-end" type="date" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white outline-none" />
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Status</label>
        <select id="log-status-filter" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white outline-none">
          <option value="ALL">Semua Status</option>
          <option value="H">Hadir (H)</option>
          <option value="T">Terlambat (T)</option>
          <option value="I">Izin (I)</option>
          <option value="S">Sakit (S)</option>
          <option value="A">Alpha (A)</option>
          <option value="D">Dinas Luar (D)</option>
          <option value="L">Libur (L)</option>
        </select>
      </div>
      <div>
        <label class="block text-[11px] font-bold text-slate-600 uppercase mb-1">Cari Pegawai / Barcode</label>
        <input id="log-search" type="text" placeholder="Nama, jabatan, ULR-..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white outline-none" />
      </div>
    </div>

    <!-- TOOLBAR EKSPOR RESMI (5 AKSI UTAMA) -->
    <div class="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <button id="btn-export-pdf" type="button"
          class="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          <span>Unduh PDF Resmi (F4)</span>
        </button>

        <button id="btn-export-excel" type="button"
          class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          <span>Ekspor Excel Resmi (.xlsx)</span>
        </button>

        <div class="inline-flex rounded-xl border border-slate-300 overflow-hidden bg-white shadow-xs">
          <select id="csv-delimiter" aria-label="Pemisah CSV" class="px-2 py-2 text-xs font-semibold bg-slate-50 border-r border-slate-300 outline-none">
            <option value=",">, (Standar)</option>
            <option value=";">; (Excel ID)</option>
          </select>
          <button id="btn-export-csv-matrix" type="button" class="px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 transition">
            CSV Matriks
          </button>
          <button id="btn-export-csv-log" type="button" class="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 border-l border-slate-200 transition">
            CSV Log
          </button>
        </div>

        <button id="btn-print-f4" type="button"
          class="px-3.5 py-2 rounded-xl bg-slatepemda-800 hover:bg-slatepemda-900 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
          <span>Cetak Resmi F4</span>
        </button>

        <button id="btn-export-html" type="button"
          class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold transition flex items-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          <span>Unduh HTML Siap Cetak</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Banner Pintas Muat Simulasi jika Log Kosong -->
  <div id="empty-log-cta" class="hidden bg-sky-50 border border-sky-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-sky-900">
    <span>Belum ada data kehadiran di sistem. Ingin langsung melihat hasil laporan seperti PDF referensi Desember 2026?</span>
    <button id="btn-quick-load-sim" type="button" class="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-bold transition">
      🧪 Muat Data Simulasi Desember 2026
    </button>
  </div>

  <!-- VIEW 1: PRATINJAU LEMBAR KERTAS F4 LANDSCAPE -->
  <div id="rekap-view-matrix">
    <div class="text-[11px] text-slate-500 mb-2 flex items-center justify-between flex-wrap gap-1">
      <span>💡 <strong>Tip:</strong> Klik sel tanggal mana saja pada tabel untuk mengisi/mengubah status manual (<strong>H / T / I / S / A / D / L</strong>).</span>
      <span>Ukuran Kertas Target: <strong>F4 / Folio Landscape (330mm × 215mm)</strong></span>
    </div>
    <div class="overflow-x-auto pb-4">
      <div id="f4-preview-container" class="f4-paper mx-auto"></div>
    </div>
  </div>

  <!-- VIEW 2: TABEL LOG HARIAN / RENTANG -->
  <div id="rekap-view-log" class="hidden bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
    <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
      <span id="log-result-count" class="text-xs font-semibold text-slate-600">0 log ditampilkan</span>
      <button id="btn-delete-filtered-logs" type="button" disabled
        class="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 text-red-700 border border-red-200 text-xs font-bold transition">
        🗑️ Hapus Log Hasil Filter
      </button>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-xs sm:text-sm">
        <thead class="bg-slatepemda-800 text-white">
          <tr>
            <th class="px-3 py-3 text-center w-10">No</th>
            <th class="px-3 py-3 text-left whitespace-nowrap">Tanggal</th>
            <th class="px-3 py-3 text-left whitespace-nowrap">Barcode</th>
            <th class="px-3 py-3 text-left">Nama Pegawai</th>
            <th class="px-3 py-3 text-left">Jabatan</th>
            <th class="px-3 py-3 text-center">Masuk</th>
            <th class="px-3 py-3 text-center">Pulang</th>
            <th class="px-3 py-3 text-center">Status</th>
            <th class="px-3 py-3 text-left">Sumber</th>
            <th class="px-3 py-3 text-left">Keterangan</th>
            <th class="px-3 py-3 text-center w-20">Aksi</th>
          </tr>
        </thead>
        <tbody id="log-table-body" class="divide-y divide-slate-100"></tbody>
      </table>
    </div>
  </div>
</section>`;
})(window.SIABDES = window.SIABDES || {});
