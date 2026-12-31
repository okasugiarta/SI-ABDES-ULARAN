/* SI-ABDES Ularan — Markup HTML Tab 1: Scan Absensi (USB & Kamera) */
(function (S) {
  'use strict';
  S.views = S.views || {};
  S.views.tabScan = `<section id="tab-scan" class="tab-panel space-y-4 sm:space-y-5">

  <!-- KPI Ringkas Hari Ini -->
  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
    <div class="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-slate-200">
      <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Total Pegawai</span>
      <div class="mt-1 flex items-baseline justify-between">
        <span id="kpi-total" class="text-2xl sm:text-3xl font-extrabold text-slate-900">0</span>
        <span class="text-xs text-slate-400">orang</span>
      </div>
    </div>
    <div class="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-emerald-200">
      <span class="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide">Hadir (H)</span>
      <div class="mt-1 flex items-baseline justify-between">
        <span id="kpi-hadir" class="text-2xl sm:text-3xl font-extrabold text-emerald-700">0</span>
        <span class="text-xs text-emerald-600">tepat waktu</span>
      </div>
    </div>
    <div class="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-amber-200">
      <span class="text-[11px] font-semibold text-amber-700 uppercase tracking-wide">Terlambat (T)</span>
      <div class="mt-1 flex items-baseline justify-between">
        <span id="kpi-terlambat" class="text-2xl sm:text-3xl font-extrabold text-amber-600">0</span>
        <span class="text-xs text-amber-600">orang</span>
      </div>
    </div>
    <div class="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-slate-200">
      <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Belum Absen</span>
      <div class="mt-1 flex items-baseline justify-between">
        <span id="kpi-belum" class="text-2xl sm:text-3xl font-extrabold text-slate-600">0</span>
        <span class="text-xs text-slate-400">orang</span>
      </div>
    </div>
    <div class="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-sky-200 col-span-2 sm:col-span-1">
      <span class="text-[11px] font-semibold text-sky-700 uppercase tracking-wide">Sudah Pulang</span>
      <div class="mt-1 flex items-baseline justify-between">
        <span id="kpi-pulang" class="text-2xl sm:text-3xl font-extrabold text-sky-700">0</span>
        <span class="text-xs text-sky-600">lengkap</span>
      </div>
    </div>
  </div>

  <!-- Bar Kontrol Mode Scan & Audio -->
  <div class="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-xs font-bold text-slate-600 uppercase tracking-wide mr-1">Mode Scan:</span>
      <div class="inline-flex rounded-xl bg-slate-100 p-1 gap-1" role="group">
        <button data-scan-mode="auto" class="scan-mode-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition">Otomatis (Masuk/Pulang)</button>
        <button data-scan-mode="in" class="scan-mode-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition">Masuk</button>
        <button data-scan-mode="out" class="scan-mode-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition">Pulang</button>
      </div>
    </div>
    <div class="flex items-center gap-2 justify-between sm:justify-end">
      <span id="workday-status-pill" class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        Jam Kerja: 07:30 - 15:30 WITA
      </span>
      <button id="btn-toggle-audio" type="button"
        class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 flex items-center gap-1.5 transition">
        <span id="audio-icon">🔊</span><span id="audio-text">Suara Aktif</span>
      </button>
    </div>
  </div>

  <!-- BANNER HASIL SCAN -->
  <div id="scan-result-banner" class="hidden rounded-2xl p-4 sm:p-5 border-2 shadow-md transition-all">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex items-start gap-3.5">
        <div id="scan-result-icon" class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0">✅</div>
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <span id="scan-result-badge" class="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide">BERHASIL</span>
            <span id="scan-result-time" class="text-xs font-semibold opacity-80 tabular-nums">--:--:-- WITA</span>
          </div>
          <h3 id="scan-result-name" class="text-lg sm:text-xl font-extrabold mt-0.5">-</h3>
          <p id="scan-result-meta" class="text-xs sm:text-sm font-medium opacity-90">-</p>
        </div>
      </div>
      <div id="scan-result-note" class="text-xs font-semibold px-3 py-2 rounded-xl bg-white/70 border border-black/10">-</div>
    </div>
  </div>

  <!-- PANEL SCANNER GANDA -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
    <!-- A. USB SCANNER (KEYBOARD WEDGE) -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div class="px-4 sm:px-5 py-3.5 bg-slatepemda-800 text-white flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <span class="text-xl">🔫</span>
          <div>
            <h2 class="text-sm sm:text-base font-bold leading-tight">Scanner Barcode USB</h2>
            <p class="text-[11px] text-slate-300">Keyboard Wedge • Deteksi Burst Jujur (&lt;65 ms/karakter)</p>
          </div>
        </div>
        <span class="px-2 py-0.5 rounded-full bg-pemda-600 text-[10px] font-bold uppercase tracking-wider">Utama</span>
      </div>

      <div class="p-4 sm:p-5 space-y-4 flex-1 flex flex-col">
        <!-- Status Deteksi Jujur -->
        <div id="usb-status-card" class="rounded-xl p-3.5 border border-slate-300 bg-slate-50 transition-colors">
          <div class="flex items-start gap-2.5">
            <span id="usb-status-dot" class="w-3 h-3 rounded-full bg-slate-400 mt-1 shrink-0"></span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between flex-wrap gap-1">
                <span id="usb-status-title" class="text-sm font-bold text-slate-800">
                  Siap / Menunggu Scan USB
                </span>
                <span id="usb-last-detect" class="text-[11px] text-slate-500 font-medium"></span>
              </div>
              <p id="usb-status-desc" class="text-xs text-slate-600 mt-1 leading-relaxed">
                Status akan berubah hijau otomatis hanya setelah sinyal <em>burst</em> cepat (&lt;65 ms/karakter + Enter/Tab) dari scanner USB benar-benar diterima. Tidak ada simulasi koneksi palsu.
              </p>
            </div>
          </div>
        </div>

        <div class="space-y-2 mt-auto">
          <label for="usb-barcode-input" class="block text-xs font-semibold text-slate-700">
            Jalur Input Cepat Scanner USB (Otomatis Terbaca Global)
          </label>
          <div class="relative">
            <input id="usb-barcode-input" type="text" autocomplete="off" spellcheck="false"
              placeholder="Tembak barcode pegawai dengan scanner USB (ULR-001)..."
              class="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-300 focus:border-pemda-600 focus:ring-2 focus:ring-pemda-600/20 outline-none font-mono text-sm font-semibold tracking-wide transition bg-slate-50 focus:bg-white" />
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">║█║</span>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button id="btn-focus-usb" type="button"
              class="px-3.5 py-2 rounded-xl bg-slatepemda-800 hover:bg-slatepemda-900 text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-sm">
              <span>🎯</span><span>Fokus Input USB</span>
            </button>
            <button id="btn-goto-diag" type="button"
              class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold transition flex items-center gap-1.5">
              <span>🛠️</span><span>Uji Diagnostik USB</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- B. SCANNER KAMERA (HTML5-QRCODE) -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div class="px-4 sm:px-5 py-3.5 bg-pemda-800 text-white flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <span class="text-xl">📸</span>
          <div>
            <h2 class="text-sm sm:text-base font-bold leading-tight">Scanner Kamera</h2>
            <p class="text-[11px] text-emerald-100">Webcam / Kamera HP (Code 128, 39, EAN, QR)</p>
          </div>
        </div>
        <span id="cam-status-badge" class="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">Nonaktif</span>
      </div>

      <div class="p-4 sm:p-5 space-y-3 flex-1 flex flex-col">
        <div class="flex flex-wrap items-center gap-2">
          <select id="camera-select" aria-label="Pilih Perangkat Kamera"
            class="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-white focus:ring-2 focus:ring-pemda-600 outline-none">
            <option value="">Otomatis (Prioritas Kamera Belakang)</option>
          </select>
          <button id="btn-start-cam" type="button"
            class="px-3.5 py-2 rounded-xl bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-sm">
            <span>▶️</span><span>Aktifkan Kamera</span>
          </button>
          <button id="btn-stop-cam" type="button" disabled
            class="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition flex items-center gap-1.5">
            <span>⏹️</span><span>Hentikan Kamera</span>
          </button>
        </div>

        <div class="relative rounded-xl bg-slate-900 overflow-hidden min-h-[200px] flex items-center justify-center border border-slate-300">
          <div id="qr-reader" class="w-full"></div>
          <div id="cam-placeholder" class="text-center p-6 text-slate-300">
            <div class="text-4xl mb-2 opacity-60">📷</div>
            <p class="text-xs font-semibold text-slate-200">Kamera Belum Diaktifkan</p>
            <p class="text-[11px] text-slate-400 mt-1 max-w-xs mx-auto">
              Klik <strong>Aktifkan Kamera</strong> atau gunakan <strong>Unggah Foto Barcode</strong> di bawah.
            </p>
          </div>
        </div>

        <div id="cam-error-box" class="hidden rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 space-y-2">
          <div class="flex items-start gap-2">
            <span class="text-base leading-none">⚠️</span>
            <div class="flex-1">
              <p id="cam-error-title" class="font-bold">Kamera Tidak Dapat Diakses</p>
              <p id="cam-error-desc" class="mt-0.5 text-red-800 leading-relaxed"></p>
            </div>
          </div>
          <div class="bg-white/80 rounded-lg p-2 border border-red-100 text-[11px] text-slate-700">
            <strong>Langkah Perbaikan:</strong> Izinkan akses kamera di ikon gembok address bar, pastikan halaman dibuka lewat <strong>HTTPS / localhost</strong>, atau gunakan <strong>Unggah Foto Barcode</strong> / <strong>Scanner USB</strong>.
          </div>
          <button id="btn-retry-cam" type="button" class="px-3 py-1 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold">
            🔄 Coba Lagi
          </button>
        </div>

        <div class="mt-auto pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span class="text-[11px] text-slate-600">Alternatif tanpa webcam:</span>
          <label class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold cursor-pointer transition shrink-0">
            <span>🖼️</span><span>Unggah Foto Barcode</span>
            <input id="qr-file-input" type="file" accept="image/*" class="hidden" />
          </label>
        </div>
        <div id="qr-file-reader" class="hidden"></div>
      </div>
    </div>
  </div>

  <!-- LIVE FEED HARI INI -->
  <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
    <div class="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
      <div class="flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <h3 class="text-sm font-bold text-slate-800">Riwayat Scan Hari Ini</h3>
      </div>
      <span id="live-feed-count" class="text-xs font-semibold text-slate-500">0 aktivitas</span>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-xs sm:text-sm">
        <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
          <tr>
            <th class="px-4 py-2.5 text-left font-semibold">Masuk / Pulang</th>
            <th class="px-4 py-2.5 text-left font-semibold">Barcode</th>
            <th class="px-4 py-2.5 text-left font-semibold">Nama Pegawai</th>
            <th class="px-4 py-2.5 text-left font-semibold hidden sm:table-cell">Jabatan</th>
            <th class="px-4 py-2.5 text-center font-semibold">Status</th>
            <th class="px-4 py-2.5 text-left font-semibold hidden md:table-cell">Sumber</th>
            <th class="px-4 py-2.5 text-center font-semibold w-20">Aksi</th>
          </tr>
        </thead>
        <tbody id="live-feed-body" class="divide-y divide-slate-100"></tbody>
      </table>
    </div>
  </div>
</section>`;
})(window.SIABDES = window.SIABDES || {});
