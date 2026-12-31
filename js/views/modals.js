/* SI-ABDES Ularan — Markup HTML Komponen Modal Dialog & Container Toast */
(function (S) {
  'use strict';
  S.views = S.views || {};
  S.views.modals = `<!-- Modal PIN Admin -->
<div id="modal-pin" class="hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
  <div class="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200">
    <div class="bg-slatepemda-800 text-white px-5 py-4 flex items-center justify-between">
      <h3 class="font-bold text-sm">Verifikasi PIN Administrator</h3>
      <button id="btn-close-pin-modal" type="button" class="text-white/80 hover:text-white text-lg leading-none">✕</button>
    </div>
    <form id="form-pin-unlock" class="p-5 space-y-4">
      <p class="text-xs text-slate-600 leading-relaxed">
        Masukkan PIN admin untuk membuka kunci Pengaturan atau mengubah status kehadiran secara manual.
        <span class="block mt-1 font-semibold text-amber-700">PIN awal default: 1234</span>
      </p>
      <input id="pin-modal-input" type="password" inputmode="numeric" maxlength="10" placeholder="••••"
        class="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-pemda-600 text-center text-xl font-bold tracking-[0.4em] outline-none" required />
      <p id="pin-modal-error" class="hidden text-xs font-semibold text-red-600 text-center">PIN salah. Silakan coba lagi.</p>
      <div class="flex gap-2 justify-end">
        <button id="btn-cancel-pin-modal" type="button" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">Batal</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-bold">Buka Kunci</button>
      </div>
    </form>
  </div>
</div>

<!-- Modal Edit Manual Sel Matriks -->
<div id="modal-cell-edit" class="hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
  <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
    <div class="bg-slatepemda-800 text-white px-5 py-3.5 flex items-center justify-between">
      <div>
        <h3 class="font-bold text-sm">Ubah Status Kehadiran Manual</h3>
        <p id="cell-edit-subtitle" class="text-[11px] text-slate-300">-</p>
      </div>
      <button id="btn-close-cell-modal" type="button" class="text-white/80 hover:text-white text-lg leading-none">✕</button>
    </div>
    <div class="p-5 space-y-4">
      <div class="grid grid-cols-4 gap-2">
        <button data-cell-status="H" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100">H • Hadir</button>
        <button data-cell-status="T" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100">T • Telat</button>
        <button data-cell-status="I" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100">I • Izin</button>
        <button data-cell-status="S" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-purple-50 text-purple-800 border-purple-300 hover:bg-purple-100">S • Sakit</button>
        <button data-cell-status="A" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-red-50 text-red-800 border-red-300 hover:bg-red-100">A • Alpha</button>
        <button data-cell-status="D" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-teal-50 text-teal-800 border-teal-300 hover:bg-teal-100">D • Dinas</button>
        <button data-cell-status="L" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200">L • Libur</button>
        <button data-cell-status="CLEAR" class="cell-st-btn py-2 rounded-xl text-xs font-bold border bg-white text-red-600 border-red-200 hover:bg-red-50">Kosong</button>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Keterangan (Opsional)</label>
        <input id="cell-edit-note" type="text" placeholder="Contoh: Rapat koordinasi di Kecamatan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-pemda-600" />
      </div>
      <div class="flex justify-end gap-2">
        <button id="btn-cancel-cell-modal" type="button" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">Batal</button>
        <button id="btn-save-cell-modal" type="button" class="px-5 py-2 rounded-xl bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-bold">Simpan Perubahan</button>
      </div>
    </div>
  </div>
</div>

<!-- Modal Tambah/Edit Pegawai -->
<div id="modal-emp" class="hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
  <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
    <div class="bg-slatepemda-800 text-white px-5 py-4 flex items-center justify-between">
      <h3 id="modal-emp-title" class="font-bold text-sm">Tambah Pegawai</h3>
      <button id="btn-close-emp-modal" type="button" class="text-white/80 hover:text-white text-lg leading-none">✕</button>
    </div>
    <form id="form-emp" class="p-5 space-y-3">
      <input type="hidden" id="emp-edit-idx" value="" />
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Kode Barcode (Code 128)</label>
        <input id="emp-barcode" type="text" required placeholder="ULR-010" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-sm uppercase focus:ring-2 focus:ring-pemda-600 outline-none" />
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
        <input id="emp-name" type="text" required placeholder="Nama perangkat desa" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-pemda-600 outline-none" />
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1">Jabatan</label>
        <input id="emp-role" type="text" required placeholder="Contoh: Kasi Pelayanan" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-pemda-600 outline-none" />
      </div>
      <div class="flex gap-2 justify-end pt-2">
        <button id="btn-cancel-emp-modal" type="button" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">Batal</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-bold">Simpan</button>
      </div>
    </form>
  </div>
</div>

<!-- Modal Konfirmasi Kustom -->
<div id="modal-confirm" class="hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
  <div class="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200 p-5 space-y-4">
    <div class="flex items-start gap-3">
      <div class="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-xl shrink-0">⚠️</div>
      <div>
        <h3 id="confirm-title" class="font-bold text-sm text-slate-900">Konfirmasi</h3>
        <p id="confirm-message" class="text-xs text-slate-600 mt-1 leading-relaxed"></p>
      </div>
    </div>
    <div class="flex gap-2 justify-end">
      <button id="btn-confirm-cancel" type="button" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">Batal</button>
      <button id="btn-confirm-ok" type="button" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold">Ya, Lanjutkan</button>
    </div>
  </div>
</div>

<!-- Toast Container -->
<div id="toast-container" class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"></div>`;
})(window.SIABDES = window.SIABDES || {});
