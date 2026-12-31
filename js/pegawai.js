/* SI-ABDES Ularan — Manajemen Data Pegawai, Kartu Barcode PNG & Cetak Grid A4 */
(function (S) {
  'use strict';

  function renderEmployeeCards() {
    const q = (document.getElementById('emp-search').value || '').trim().toLowerCase();
    const filtered = S.state.employees.map((e, idx) => ({ e, idx })).filter(({ e }) =>
      !q || `${e.barcode} ${e.nama} ${e.jabatan}`.toLowerCase().includes(q)
    );
    const grid = document.getElementById('employee-cards-grid');
    grid.innerHTML = filtered.map(({ e, idx }) => `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div class="p-3 bg-slate-50 border-b border-slate-200">
          <div class="rounded-xl overflow-hidden border border-slate-300 shadow-xs bg-white">
            <div class="bg-slatepemda-800 text-white px-3 py-1.5 flex items-center justify-between border-b-2 border-pemda-600">
              <div class="text-[10px] font-bold leading-tight">
                <div>${S.utils.esc(S.state.settings.namaDesa)}</div>
                <div class="text-[8.5px] text-slate-300 font-normal">${S.utils.esc(S.state.settings.kecamatan)}</div>
              </div>
              <span class="text-[9px] font-mono bg-white/15 px-1.5 py-0.5 rounded">${S.utils.esc(e.barcode)}</span>
            </div>
            <div class="p-3 text-center">
              <div class="text-sm font-extrabold text-slate-900 truncate">${S.utils.esc(e.nama)}</div>
              <div class="text-[11px] font-semibold text-pemda-700 mt-0.5">${S.utils.esc(e.jabatan)}</div>
              <div class="mt-2 flex justify-center"><svg id="bc-svg-${idx}" class="max-w-full h-14"></svg></div>
            </div>
          </div>
        </div>
        <div class="p-3 flex items-center justify-between gap-2 mt-auto">
          <button data-dl="${idx}" type="button" class="btn-dl-png px-3 py-1.5 rounded-lg bg-pemda-600 hover:bg-pemda-700 text-white text-xs font-bold">⬇️ Unduh PNG</button>
          <div class="flex gap-1.5">
            <button data-ed="${idx}" type="button" class="btn-ed-emp px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold">Edit</button>
            <button data-dl-emp="${idx}" type="button" class="btn-rm-emp px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold">Hapus</button>
          </div>
        </div>
      </div>
    `).join('');

    if (window.JsBarcode) {
      filtered.forEach(({ e, idx }) => {
        const el = document.getElementById(`bc-svg-${idx}`);
        if (el) {
          try { window.JsBarcode(el, e.barcode, { format: 'CODE128', width: 1.8, height: 42, displayValue: true, fontSize: 12, margin: 2 }); } catch (err) {}
        }
      });
    }

    document.querySelectorAll('.btn-dl-png').forEach(b => b.addEventListener('click', () => S.pegawai.downloadCardPNG(S.state.employees[Number(b.dataset.dl)])));
    document.querySelectorAll('.btn-ed-emp').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.ed);
      if (!S.settings.requireAdmin(() => S.pegawai.openEmpModal(i))) return;
      S.pegawai.openEmpModal(i);
    }));
    document.querySelectorAll('.btn-rm-emp').forEach(b => b.addEventListener('click', () => {
      const i = Number(b.dataset.dlEmp);
      if (!S.settings.requireAdmin(() => {})) return;
      const emp = S.state.employees[i];
      S.utils.showConfirm('Hapus Pegawai', `Hapus ${emp.nama} (${emp.barcode})?`, () => {
        S.state.employees.splice(i, 1);
        S.storage.saveState();
        S.pegawai.renderEmployeeCards();
        S.ui.refreshDashboardKPI();
        S.utils.showToast('Pegawai dihapus.', 'success');
      });
    }));
  }

  function downloadCardPNG(emp) {
    if (!window.JsBarcode) { S.utils.showToast('JsBarcode belum termuat.', 'error'); return; }
    const c = document.createElement('canvas'); c.width = 1012; c.height = 638;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, c.width, 148);
    ctx.fillStyle = '#059669'; ctx.fillRect(0, 148, c.width, 14);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.font = 'bold 34px Arial, sans-serif'; ctx.fillText(S.state.settings.namaDesa, c.width / 2, 70);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '600 22px Arial, sans-serif'; ctx.fillText(`${S.state.settings.kecamatan} • ${S.state.settings.kabupaten}`, c.width / 2, 114);
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 40px Arial, sans-serif'; ctx.fillText(emp.nama, c.width / 2, 245);
    ctx.fillStyle = '#047857'; ctx.font = '700 28px Arial, sans-serif'; ctx.fillText(emp.jabatan, c.width / 2, 295);
    const bc = document.createElement('canvas');
    window.JsBarcode(bc, emp.barcode, { format: 'CODE128', width: 4, height: 150, displayValue: true, fontSize: 34, margin: 10 });
    ctx.drawImage(bc, (c.width - bc.width) / 2, 345);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, c.width - 6, c.height - 6);
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `Kartu_ID_${emp.barcode}.png`; a.click();
    S.utils.showToast(`Kartu ${emp.barcode} diunduh.`, 'success');
  }

  function printGridCardsA4() {
    const items = S.state.employees.map((e, idx) => `
      <div style="width:86mm;height:54mm;border:1px dashed #64748b;border-radius:6px;overflow:hidden;page-break-inside:avoid;background:#fff;">
        <div style="background:#1e293b;color:#fff;padding:5px 8px;border-bottom:2.5px solid #059669;text-align:center;">
          <div style="font-size:8pt;font-weight:800;">${S.utils.esc(S.state.settings.namaDesa)}</div>
          <div style="font-size:6pt;color:#cbd5e1;">${S.utils.esc(S.state.settings.kecamatan)}</div>
        </div>
        <div style="padding:8px;text-align:center;">
          <div style="font-size:9.5pt;font-weight:800;">${S.utils.esc(e.nama)}</div>
          <div style="font-size:7.5pt;font-weight:700;color:#047857;margin-top:1px;">${S.utils.esc(e.jabatan)}</div>
          <div style="margin-top:6px;" id="card-bc-slot-${idx}"></div>
        </div>
      </div>
    `).join('');

    // Render barcodes ke SVG string
    let finalItems = items;
    if (window.JsBarcode) {
      S.state.employees.forEach((e, idx) => {
        const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        window.JsBarcode(tmp, e.barcode, { format: 'CODE128', width: 1.6, height: 38, displayValue: true, fontSize: 10, margin: 2 });
        finalItems = finalItems.replace(`id="card-bc-slot-${idx}"></div>`, `>${tmp.outerHTML}</div>`);
      });
    }
    const html = S.matrix.buildStandalonePrintDoc(
      `<div style="display:grid;grid-template-columns:repeat(2,86mm);gap:6mm;justify-content:center;">${finalItems}</div>`,
      'Cetak Grid Kartu ID Pegawai',
      'size: A4 portrait; margin: 10mm;'
    );
    S.matrix.printViaHiddenIframe(html, 'Cetak Kartu ID');
  }


  function openEmpModal(idx = null) {
    if (idx === null) {
      document.getElementById('modal-emp-title').textContent = 'Tambah Pegawai';
      document.getElementById('emp-edit-idx').value = '';
      document.getElementById('emp-barcode').value = `ULR-${String(S.state.employees.length + 1).padStart(3, '0')}`;
      document.getElementById('emp-name').value = '';
      document.getElementById('emp-role').value = '';
    } else {
      const emp = S.state.employees[idx];
      document.getElementById('modal-emp-title').textContent = 'Edit Pegawai';
      document.getElementById('emp-edit-idx').value = String(idx);
      document.getElementById('emp-barcode').value = emp.barcode;
      document.getElementById('emp-name').value = emp.nama;
      document.getElementById('emp-role').value = emp.jabatan;
    }
    document.getElementById('modal-emp').classList.remove('hidden');
  }


  function initEvents() {
    // Pegawai Events
    document.getElementById('emp-search').addEventListener('input', S.pegawai.renderEmployeeCards);
    document.getElementById('btn-add-emp').addEventListener('click', () => { if (S.settings.requireAdmin(() => S.pegawai.openEmpModal(null))) S.pegawai.openEmpModal(null); });
    document.getElementById('btn-print-all-cards').addEventListener('click', S.pegawai.printGridCardsA4);
    document.getElementById('btn-close-emp-modal').addEventListener('click', () => document.getElementById('modal-emp').classList.add('hidden'));
    document.getElementById('btn-cancel-emp-modal').addEventListener('click', () => document.getElementById('modal-emp').classList.add('hidden'));
    document.getElementById('form-emp').addEventListener('submit', e => {
      e.preventDefault();
      const idxStr = document.getElementById('emp-edit-idx').value;
      const barcode = document.getElementById('emp-barcode').value.trim().toUpperCase();
      const nama = document.getElementById('emp-name').value.trim();
      const jabatan = document.getElementById('emp-role').value.trim();
      if (idxStr === '') {
        if (S.state.employees.some(x => x.barcode.toUpperCase() === barcode)) {
          S.utils.showToast('Barcode sudah terdaftar!', 'error'); return;
        }
        S.state.employees.push({ barcode, nama, jabatan });
      } else {
        S.state.employees[Number(idxStr)] = { barcode, nama, jabatan };
      }
      S.storage.saveState(); document.getElementById('modal-emp').classList.add('hidden');
      S.pegawai.renderEmployeeCards(); S.ui.refreshDashboardKPI();
      S.utils.showToast('Data pegawai disimpan.', 'success');
    });
  }

  S.pegawai = {
    renderEmployeeCards,
    downloadCardPNG,
    printGridCardsA4,
    openEmpModal,
    initEvents
  };
})(window.SIABDES = window.SIABDES || {});
