/* SI-ABDES Ularan — Markup HTML Tab 4: Pengaturan Admin & Diagnostik USB */
(function (S) {
  'use strict';
  S.views = S.views || {};
  S.views.tabPengaturan = `<section id="tab-pengaturan" class="tab-panel hidden space-y-4">

  <!-- Locked View -->
  <div id="settings-locked-view" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12 text-center max-w-lg mx-auto my-6">
    <div class="w-16 h-16 rounded-2xl bg-pemda-50 border border-pemda-600/20 flex items-center justify-center text-3xl mx-auto mb-4">🔐</div>
    <h2 class="text-lg font-extrabold text-slate-900">Pengaturan Dilindungi PIN Admin</h2>
    <p class="text-xs sm:text-sm text-slate-600 mt-2">
      Masukkan PIN Administrator untuk mengelola kop surat, hari libur nasional, jam kerja, simulasi, dan backup.
      <br/><span class="inline-block mt-2 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">PIN Awal Default: 1234</span>
    </p>
    <button id="btn-open-pin-from-settings" type="button"
      class="mt-5 px-5 py-2.5 rounded-xl bg-slatepemda-800 hover:bg-slatepemda-900 text-white text-sm font-semibold shadow-sm transition">
      Masukkan PIN Admin
    </button>
  </div>

  <!-- Unlocked View -->
  <div id="settings-unlocked-view" class="hidden space-y-4">
    <div class="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
      <span class="text-xs font-bold text-emerald-800">🔓 Mode Administrator Aktif</span>
      <button id="btn-lock-admin" type="button" class="px-3 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition">
        Kunci Ulang
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- 1. Identitas Instansi & Tanda Tangan -->
      <form id="form-identity" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
        <h3 class="text-sm font-bold text-slate-900 border-b pb-2">1. Identitas Instansi &amp; Tanda Tangan</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="sm:col-span-2">
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Baris 1 Kop (Kabupaten)</label>
            <input id="set-kabupaten" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold" required />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Baris 2 Kop (Kecamatan)</label>
            <input id="set-kecamatan" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold" required />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Baris 3 Kop (Nama Desa)</label>
            <input id="set-nama-desa" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold" required />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Alamat Lengkap</label>
            <input id="set-alamat" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" required />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Tempat Surat</label>
            <input id="set-tempat-surat" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" required />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Nama Perbekel</label>
            <input id="set-perbekel" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold" required />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Nama Sekretaris Desa</label>
            <input id="set-sekdes" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold" required />
          </div>
        </div>

        <div class="pt-2 border-t flex flex-wrap items-center justify-between gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-700">Logo Desa (PNG/JPG, maks 256px)</label>
            <p class="text-[10px] text-slate-500">Otomatis dikompres untuk header, kartu ID, PDF &amp; Excel.</p>
          </div>
          <div class="flex items-center gap-2">
            <label class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-semibold cursor-pointer">
              Unggah Logo
              <input id="set-logo-input" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" />
            </label>
            <button id="btn-reset-logo" type="button" class="px-3 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-slate-300 text-xs font-semibold text-red-700">
              Hapus Logo
            </button>
          </div>
        </div>

        <button type="submit" class="px-5 py-2 rounded-xl bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-bold shadow-sm transition">
          Simpan Identitas
        </button>
      </form>

      <!-- 2. Jam Kerja, Libur Nasional & Keamanan PIN -->
      <div class="space-y-4">
        <form id="form-rules" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
          <h3 class="text-sm font-bold text-slate-900 border-b pb-2">2. Jam Kerja (WITA)</h3>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-[11px] font-semibold text-slate-600 mb-1">Jam Masuk</label>
              <input id="set-jam-masuk" type="time" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" required />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-600 mb-1">Batas Terlambat</label>
              <input id="set-batas-telat" type="time" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" required />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-600 mb-1">Jam Pulang</label>
              <input id="set-jam-pulang" type="time" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" required />
            </div>
          </div>
          <button type="submit" class="px-4 py-2 rounded-xl bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-bold transition">
            Simpan Jam Kerja
          </button>
        </form>

        <!-- Hari Libur Nasional -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
          <h3 class="text-sm font-bold text-slate-900 border-b pb-2">Hari Libur Nasional (Dikecualikan dari Hari Kerja Efektif)</h3>
          <form id="form-add-holiday" class="flex flex-wrap gap-2">
            <input id="holiday-date" type="date" required class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs" />
            <input id="holiday-desc" type="text" required placeholder="Keterangan (mis. Hari Raya Natal)" class="flex-1 min-w-[140px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs" />
            <button type="submit" class="px-3 py-1.5 rounded-lg bg-slatepemda-800 hover:bg-slatepemda-900 text-white text-xs font-bold">
              + Tambah
            </button>
          </form>
          <div id="holiday-list" class="max-h-36 overflow-y-auto divide-y divide-slate-100 text-xs"></div>
        </div>

        <!-- Ubah PIN -->
        <form id="form-pin" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
          <h3 class="text-sm font-bold text-slate-900 border-b pb-2">5. Ubah PIN Admin</h3>
          <div class="grid grid-cols-2 gap-3">
            <input id="set-new-pin" type="password" inputmode="numeric" minlength="4" maxlength="10" placeholder="PIN Baru" class="px-3 py-2 rounded-lg border border-slate-300 text-xs" required />
            <input id="set-confirm-pin" type="password" inputmode="numeric" minlength="4" maxlength="10" placeholder="Konfirmasi PIN" class="px-3 py-2 rounded-lg border border-slate-300 text-xs" required />
          </div>
          <button type="submit" class="px-4 py-2 rounded-xl bg-slatepemda-800 hover:bg-slatepemda-900 text-white text-xs font-bold transition">
            Perbarui PIN
          </button>
        </form>
      </div>
    </div>

    <!-- 3. Diagnostik Scanner USB -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
        <div>
          <h3 class="text-sm font-bold text-slate-900">3. Diagnostik Scanner USB</h3>
          <p class="text-[11px] text-slate-500">Klik kotak di bawah lalu tembak barcode untuk menguji kecepatan burst ketikan (&lt;65 ms).</p>
        </div>
        <button id="btn-reset-diag" type="button" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold">Reset Uji</button>
      </div>
      <input id="usb-diag-input" type="text" autocomplete="off" spellcheck="false"
        placeholder="Klik di sini lalu scan barcode dengan scanner USB..."
        class="w-full px-4 py-3 rounded-xl border-2 border-dashed border-slate-400 focus:border-pemda-600 outline-none font-mono text-sm bg-slate-50 focus:bg-white" />
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span class="text-slate-500 block text-[10px] uppercase font-bold">Raw Keystrokes</span>
          <span id="diag-chars" class="font-mono font-bold text-slate-900 break-all">-</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span class="text-slate-500 block text-[10px] uppercase font-bold">Panjang</span>
          <span id="diag-len" class="font-bold text-slate-900">0 karakter</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span class="text-slate-500 block text-[10px] uppercase font-bold">Rata-rata Interval</span>
          <span id="diag-interval" class="font-bold text-slate-900">- ms</span>
        </div>
        <div id="diag-conclusion-box" class="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span class="text-slate-500 block text-[10px] uppercase font-bold">Penilaian</span>
          <span id="diag-conclusion" class="font-bold text-slate-700">Menunggu uji...</span>
        </div>
      </div>
    </div>

    <!-- 4. Manajemen Data & Simulasi -->
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 space-y-3">
      <h3 class="text-sm font-bold text-slate-900 border-b pb-2">4. Manajemen Data &amp; Simulasi</h3>
      <div class="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-red-50/60 border border-red-200">
        <label for="delete-log-date" class="text-xs font-bold text-red-900">Hapus Log per Tanggal:</label>
        <input id="delete-log-date" type="date"
          class="px-3 py-1.5 rounded-lg border border-red-300 bg-white text-xs font-semibold outline-none focus:ring-2 focus:ring-red-400" />
        <button id="btn-delete-log-by-date" type="button"
          class="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition">
          🗑️ Hapus Log Tanggal Ini
        </button>
      </div>
      <div class="flex flex-wrap gap-2">
        <button id="btn-load-sim" type="button" class="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold transition">
          🧪 Muat Data Simulasi Desember 2026
        </button>
        <button id="btn-reset-sim" type="button" class="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition">
          🧹 Reset Data Simulasi
        </button>
        <button id="btn-backup-json" type="button" class="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-semibold transition">
          💾 Backup JSON
        </button>
        <label class="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-semibold cursor-pointer transition">
          📂 Restore JSON
          <input id="input-restore-json" type="file" accept="application/json" class="hidden" />
        </label>
        <button id="btn-clear-all-logs" type="button" class="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition">
          🗑️ Hapus Semua Log Absensi
        </button>
      </div>
    </div>
  </div>
</section>`;
})(window.SIABDES = window.SIABDES || {});
