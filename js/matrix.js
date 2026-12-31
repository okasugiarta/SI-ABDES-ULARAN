/* SI-ABDES Ularan — Mesin Kalkulasi Matriks Bulanan, Template F4 Resmi & Print Iframe */
(function (S) {
  'use strict';

  function buildMatrixData(year, month) {
    const daysInMonth = new Date(year, month, 0).getDate();
    const holidayMap = {};
    (S.state.settings.liburNasional || []).forEach(h => {
      if (h && h.tanggal) holidayMap[h.tanggal] = h.keterangan || 'Libur Nasional';
    });

    const daysMeta = [];
    let effectiveWorkDays = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(Date.UTC(year, month - 1, d));
      const dow = dt.getUTCDay(); // 0=Mg .. 6=Sb
      const iso = `${year}-${S.utils.pad2(month)}-${S.utils.pad2(d)}`;
      const isWeekend = (dow === 0 || dow === 6);
      const holidayDesc = holidayMap[iso] || '';
      const isHoliday = Boolean(holidayDesc);
      const isOff = isWeekend || isHoliday;
      if (!isOff) effectiveWorkDays++;
      daysMeta.push({
        day: d,
        iso,
        dow,
        abbr: S.config.DAY_ABBR_ID[dow],
        isWeekend,
        isHoliday,
        holidayDesc,
        isOff
      });
    }

    // Index logs by barcode+tanggal
    const logMap = {};
    S.state.logs.forEach(l => {
      if (!l.tanggal || !l.barcode) return;
      if (l.tanggal.startsWith(`${year}-${S.utils.pad2(month)}-`)) {
        logMap[`${l.barcode.toUpperCase()}__${l.tanggal}`] = l;
      }
    });

    const todayIso = S.utils.getWitaParts().isoDate;
    const rows = S.state.employees.map((emp, idx) => {
      const counts = { H: 0, T: 0, I: 0, S: 0, A: 0, D: 0 };
      const cells = daysMeta.map(dm => {
        const log = logMap[`${emp.barcode.toUpperCase()}__${dm.iso}`];
        let status = '';
        let note = '';
        let isManual = false;
        if (log) {
          status = log.status;
          note = log.keterangan || '';
          isManual = log.sumber === 'manual_admin';
        } else if (dm.isOff) {
          status = 'L';
        } else if (dm.iso <= todayIso) {
          status = '';
        }
        if (counts.hasOwnProperty(status)) counts[status]++;
        return { day: dm.day, iso: dm.iso, status, note, isOff: dm.isOff, isManual };
      });

      const tot = counts.H + counts.T + counts.D;
      const pct = effectiveWorkDays > 0 ? Math.round((tot / effectiveWorkDays) * 100) : 0;

      return { no: idx + 1, barcode: emp.barcode, nama: emp.nama, jabatan: emp.jabatan, cells, counts, tot, pct };
    });

    const totals = { H: 0, T: 0, I: 0, S: 0, A: 0, D: 0, Tot: 0 };
    rows.forEach(r => {
      totals.H += r.counts.H;
      totals.T += r.counts.T;
      totals.I += r.counts.I;
      totals.S += r.counts.S;
      totals.A += r.counts.A;
      totals.D += r.counts.D;
      totals.Tot += r.tot;
    });
    const denom = rows.length * effectiveWorkDays;
    const avgPct = denom > 0 ? Math.round((totals.Tot / denom) * 100) : 0;

    return {
      year,
      month,
      monthName: S.config.MONTH_NAMES_ID[month - 1],
      daysInMonth,
      daysMeta,
      effectiveWorkDays,
      rows,
      totals,
      avgPct,
      signDate: document.getElementById('matrix-sign-date').value.trim() || `${daysInMonth} ${S.config.MONTH_NAMES_ID[month - 1]} ${year}`
    };
  }


  function buildOfficialF4HTML(data, interactive = false) {
    const s = S.state.settings;
    const logoHTML = s.logoDataUrl
      ? `<img src="${s.logoDataUrl}" alt="Logo" style="width:54px;height:54px;object-fit:contain;" />`
      : `<div style="width:48px;height:48px;flex-shrink:0;">${S.utils.getDefaultLogoSVG()}</div>`;

    // Header Row 1: No, Nama, Jabatan, 1..N, H, T, I, S, A, D, Tot, %
    let h1 = `
      <th rowspan="2" style="width:26px;">No</th>
      <th rowspan="2" style="min-width:130px;text-align:left;padding-left:6px;">Nama Pegawai</th>
      <th rowspan="2" style="min-width:105px;text-align:left;padding-left:6px;">Jabatan</th>
    `;
    let h2 = '';
    data.daysMeta.forEach(dm => {
      const cls = dm.isHoliday ? 'col-holiday' : (dm.isWeekend ? 'col-weekend' : '');
      h1 += `<th class="${cls}">${dm.day}</th>`;
      h2 += `<th class="${cls}" title="${S.utils.esc(dm.holidayDesc)}">${dm.abbr}</th>`;
    });
    h1 += `
      <th rowspan="2" style="width:24px;">H</th>
      <th rowspan="2" style="width:24px;">T</th>
      <th rowspan="2" style="width:24px;">I</th>
      <th rowspan="2" style="width:24px;">S</th>
      <th rowspan="2" style="width:24px;">A</th>
      <th rowspan="2" style="width:24px;">D</th>
      <th rowspan="2" style="width:29px;">Tot</th>
      <th rowspan="2" style="width:36px;">%</th>
    `;

    const bodyRows = data.rows.map(r => {
      const dayCells = r.cells.map(c => {
        const stCls = c.status ? `st-${c.status}` : 'st-empty';
        const attr = interactive
          ? `class="status-cell ${stCls}" data-bc="${S.utils.esc(r.barcode)}" data-nama="${S.utils.esc(r.nama)}" data-tgl="${S.utils.esc(c.iso)}" data-st="${S.utils.esc(c.status)}" data-note="${S.utils.esc(c.note)}" title="${S.utils.esc(r.nama)} • ${c.iso}${c.note ? ' — ' + S.utils.esc(c.note) : ''}"`
          : `class="${stCls}"`;
        return `<td ${attr}>${c.status || ''}</td>`;
      }).join('');
      return `
        <tr>
          <td>${r.no}</td>
          <td class="text-left-cell" style="font-weight:600;">${S.utils.esc(r.nama)}</td>
          <td class="text-left-cell">${S.utils.esc(r.jabatan)}</td>
          ${dayCells}
          <td style="font-weight:700;">${r.counts.H}</td>
          <td style="font-weight:700;">${r.counts.T}</td>
          <td style="font-weight:700;">${r.counts.I}</td>
          <td style="font-weight:700;">${r.counts.S}</td>
          <td style="font-weight:700;">${r.counts.A}</td>
          <td style="font-weight:700;">${r.counts.D}</td>
          <td style="font-weight:700;background:#f8fafc;">${r.tot}</td>
          <td style="font-weight:700;background:#f8fafc;">${r.pct}%</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="f4-doc">
        <!-- KOP SURAT -->
        <div class="f4-kop-line" style="display:flex;align-items:center;gap:12px;">
          ${logoHTML}
          <div style="flex:1;text-align:center;line-height:1.25;">
            <div style="font-size:12pt;font-weight:700;letter-spacing:0.4px;">${S.utils.esc(s.kabupaten)}</div>
            <div style="font-size:11pt;font-weight:700;letter-spacing:0.4px;">${S.utils.esc(s.kecamatan)}</div>
            <div style="font-size:14pt;font-weight:800;letter-spacing:0.6px;">${S.utils.esc(s.namaDesa)}</div>
            <div style="font-size:8.5pt;font-style:italic;margin-top:2px;">${S.utils.esc(s.alamat)}</div>
          </div>
          <div style="width:48px;flex-shrink:0;"></div>
        </div>
        <div class="f4-kop-line-thin"></div>

        <!-- JUDUL -->
        <div style="text-align:center;margin-bottom:10px;">
          <div style="font-size:11.5pt;font-weight:800;text-decoration:underline;letter-spacing:0.3px;">
            DAFTAR REKAPITULASI KEHADIRAN PEGAWAI
          </div>
          <div style="font-size:9pt;margin-top:3px;">
            Bulan: <strong>${S.utils.esc(data.monthName)} ${data.year}</strong> &nbsp;|&nbsp;
            Hari Kerja Efektif: <strong>${data.effectiveWorkDays} Hari</strong> &nbsp;|&nbsp;
            Zona Waktu: <strong>WITA</strong>
          </div>
        </div>

        <!-- TABEL MATRIKS -->
        <table class="f4-matrix">
          <thead>
            <tr>${h1}</tr>
            <tr>${h2}</tr>
          </thead>
          <tbody>
            ${bodyRows}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="${3 + data.daysInMonth}" style="text-align:right;padding-right:10px;">TOTAL / RATA-RATA KEHADIRAN</td>
              <td>${data.totals.H}</td>
              <td>${data.totals.T}</td>
              <td>${data.totals.I}</td>
              <td>${data.totals.S}</td>
              <td>${data.totals.A}</td>
              <td>${data.totals.D}</td>
              <td>${data.totals.Tot}</td>
              <td>${data.avgPct}%</td>
            </tr>
          </tfoot>
        </table>

        <!-- LEGENDA -->
        <div style="font-size:8pt;margin-top:8px;color:#334155;">
          <strong>Legenda:</strong> H=Hadir, T=Terlambat, I=Izin, S=Sakit, A=Alpha, D=Dinas Luar, L=Libur/Akhir Pekan
        </div>

        <!-- BLOK TANDA TANGAN -->
        <div style="display:flex;justify-content:space-between;margin-top:24px;font-size:9.5pt;page-break-inside:avoid;">
          <div style="text-align:center;width:36%;">
            <div>Mengetahui,</div>
            <div style="font-weight:700;">Perbekel ${S.utils.esc(s.tempatSurat)}</div>
            <div style="height:52px;"></div>
            <div style="font-weight:800;text-decoration:underline;">${S.utils.esc(s.namaPerbekel)}</div>
          </div>
          <div style="text-align:center;width:36%;">
            <div>${S.utils.esc(s.tempatSurat)}, ${S.utils.esc(data.signDate)}</div>
            <div style="font-weight:700;">Sekretaris Desa ${S.utils.esc(s.tempatSurat)}</div>
            <div style="height:52px;"></div>
            <div style="font-weight:800;text-decoration:underline;">${S.utils.esc(s.namaSekdes)}</div>
          </div>
        </div>
      </div>
    `;
  }


  function buildStandalonePrintDoc(bodyHTML, titleText, pageCss) {
    return `<!DOCTYPE html>
  <html lang="id">
  <head>
  <meta charset="UTF-8" />
  <title>${S.utils.esc(titleText)}</title>
  <style>
    @page { ${pageCss} }
    * { box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #0f172a;
      background: #fff;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .f4-kop-line { border-bottom: 3px solid #000; padding-bottom: 6px; margin-bottom: 2px; }
    .f4-kop-line-thin { border-bottom: 1px solid #000; margin-bottom: 10px; }
    .f4-matrix { width: 100%; border-collapse: collapse; font-size: 7.5pt; line-height: 1.15; }
    .f4-matrix th, .f4-matrix td { border: 0.6pt solid #64748b; padding: 2px 1.5px; text-align: center; vertical-align: middle; }
    .f4-matrix thead th { background: #1e293b !important; color: #fff !important; font-weight: 700; font-size: 6.8pt; }
    .f4-matrix thead th.col-weekend { background: #334155 !important; color: #fde68a !important; }
    .f4-matrix thead th.col-holiday { background: #991b1b !important; color: #fff !important; }
    .f4-matrix tbody td.text-left-cell { text-align: left; padding: 2px 4px; white-space: nowrap; }
    .st-H { background: #dcfce7 !important; color: #166534 !important; font-weight: 700; }
    .st-T { background: #fef3c7 !important; color: #92400e !important; font-weight: 700; }
    .st-I { background: #dbeafe !important; color: #1e40af !important; font-weight: 700; }
    .st-S { background: #f3e8ff !important; color: #6b21a8 !important; font-weight: 700; }
    .st-A { background: #fee2e2 !important; color: #991b1b !important; font-weight: 700; }
    .st-D { background: #ccfbf1 !important; color: #115e59 !important; font-weight: 700; }
    .st-L { background: #e2e8f0 !important; color: #64748b !important; }
    .f4-matrix tfoot td { background: #f1f5f9 !important; font-weight: 700; padding: 3px 2px; }
    .print-toolbar {
      background: #1e293b; color: #fff; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 12px; font-family: system-ui, sans-serif; font-size: 13px;
    }
    .print-btn {
      background: #059669; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 700; cursor: pointer;
    }
    @media print { .print-toolbar { display: none !important; } }
  </style>
  </head>
  <body>
    <div class="print-toolbar">
      <span><strong>${S.utils.esc(titleText)}</strong> — Kertas F4 / Folio Landscape (330mm × 215mm)</span>
      <button class="print-btn" onclick="window.print()">🖨️ Cetak F4 / Simpan PDF</button>
    </div>
    <div style="padding: 4mm;">${bodyHTML}</div>
  </body>
  </html>`;
  }

  function printViaHiddenIframe(fullHTML, fallbackTitle) {
    try {
      const old = document.getElementById('siabdes-print-frame');
      if (old) old.remove();
      const iframe = document.createElement('iframe');
      iframe.id = 'siabdes-print-frame';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open();
      doc.write(fullHTML);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
          S.utils.showToast('Dialog cetak resmi F4 dibuka.', 'info');
        } catch (err) {
          const win = window.open('', '_blank');
          if (win) {
            win.document.write(fullHTML);
            win.document.close();
            S.utils.showToast('Dibuka di jendela baru. Klik tombol "Cetak F4 / Simpan PDF".', 'warning');
          } else {
            S.utils.showToast('Popup/iframe print diblokir browser. Gunakan "Unduh HTML Siap Cetak".', 'error');
          }
        }
      }, 350);
    } catch (err) {
      S.utils.showToast(`Gagal membuka ${fallbackTitle}. Gunakan Unduh HTML Siap Cetak.`, 'error');
    }
  }


  S.matrix = {
    buildMatrixData,
    buildOfficialF4HTML,
    buildStandalonePrintDoc,
    printViaHiddenIframe
  };
})(window.SIABDES = window.SIABDES || {});
