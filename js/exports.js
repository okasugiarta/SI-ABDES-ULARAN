/* SI-ABDES Ularan — Ekspor Laporan Resmi (PDF F4, ExcelJS, CSV, Cetak F4 & HTML) */
(function (S) {
  'use strict';

  function exportPDFOfficial() {
    try {
      if (!window.jspdf || !window.jspdf.jsPDF) {
        S.utils.showToast('Library jsPDF gagal dimuat dari CDN. Gunakan Cetak F4 atau Unduh HTML.', 'error');
        return;
      }
      const year = Number(document.getElementById('matrix-year').value);
      const month = Number(document.getElementById('matrix-month').value);
      const data = S.matrix.buildMatrixData(year, month);
      const s = S.state.settings;

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [330, 215] });
      const marginL = 10;
      const usableW = 310; // 330 - 20

      // Logo jika ada
      if (s.logoDataUrl) {
        try {
          const fmt = s.logoDataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
          doc.addImage(s.logoDataUrl, fmt, marginL + 2, 7, 17, 17, undefined, 'FAST');
        } catch (e) {}
      }

      // Kop Surat
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.text(s.kabupaten, 165, 11, { align: 'center' });
      doc.text(s.kecamatan, 165, 15.5, { align: 'center' });
      doc.setFontSize(14);
      doc.text(s.namaDesa, 165, 21, { align: 'center' });
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.text(s.alamat, 165, 25, { align: 'center' });

      // Double line kop
      doc.setLineWidth(0.8);
      doc.line(marginL, 27.5, marginL + usableW, 27.5);
      doc.setLineWidth(0.25);
      doc.line(marginL, 28.4, marginL + usableW, 28.4);

      // Judul Laporan
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('DAFTAR REKAPITULASI KEHADIRAN PEGAWAI', 165, 34, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.text(`Bulan: ${data.monthName} ${data.year} | Hari Kerja Efektif: ${data.effectiveWorkDays} Hari | Zona Waktu: WITA`, 165, 38.5, { align: 'center' });

      // Hitung lebar kolom pas 310mm
      const fixedW = 7 + 42 + 34 + (6.5 * 6) + 8 + 10; // 140mm
      const dayColW = (usableW - fixedW) / data.daysInMonth; // ~5.48mm untuk 31 hari

      const colStyles = {
        0: { cellWidth: 7, halign: 'center' },
        1: { cellWidth: 42, halign: 'left' },
        2: { cellWidth: 34, halign: 'left' }
      };
      for (let d = 0; d < data.daysInMonth; d++) {
        colStyles[3 + d] = { cellWidth: dayColW, halign: 'center' };
      }
      const sumStart = 3 + data.daysInMonth;
      for (let k = 0; k < 6; k++) colStyles[sumStart + k] = { cellWidth: 6.5, halign: 'center' };
      colStyles[sumStart + 6] = { cellWidth: 8, halign: 'center' };
      colStyles[sumStart + 7] = { cellWidth: 10, halign: 'center' };

      // Header 2 baris
      const headRow1 = [
        { content: 'No', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nama Pegawai', rowSpan: 2, styles: { valign: 'middle', halign: 'left' } },
        { content: 'Jabatan', rowSpan: 2, styles: { valign: 'middle', halign: 'left' } }
      ];
      const headRow2 = [];
      data.daysMeta.forEach(dm => {
        const bg = dm.isHoliday ? [153, 27, 27] : (dm.isWeekend ? [51, 65, 85] : [30, 41, 59]);
        const tc = dm.isWeekend ? [253, 230, 138] : [255, 255, 255];
        headRow1.push({ content: String(dm.day), styles: { fillColor: bg, textColor: tc } });
        headRow2.push({ content: dm.abbr, styles: { fillColor: bg, textColor: tc } });
      });
      ['H', 'T', 'I', 'S', 'A', 'D', 'Tot', '%'].forEach(lbl => {
        headRow1.push({ content: lbl, rowSpan: 2, styles: { valign: 'middle' } });
      });

      const body = data.rows.map(r => {
        const row = [r.no, r.nama, r.jabatan];
        r.cells.forEach(c => {
          const sc = S.config.STATUS_COLORS[c.status] || S.config.STATUS_COLORS[''];
          row.push({
            content: c.status || '',
            styles: { fillColor: sc.rgbBg, textColor: sc.rgbText, fontStyle: 'bold' }
          });
        });
        row.push(
          { content: r.counts.H, styles: { fontStyle: 'bold' } },
          { content: r.counts.T, styles: { fontStyle: 'bold' } },
          { content: r.counts.I, styles: { fontStyle: 'bold' } },
          { content: r.counts.S, styles: { fontStyle: 'bold' } },
          { content: r.counts.A, styles: { fontStyle: 'bold' } },
          { content: r.counts.D, styles: { fontStyle: 'bold' } },
          { content: r.tot, styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
          { content: `${r.pct}%`, styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } }
        );
        return row;
      });

      const footRow = [[
        { content: 'TOTAL / RATA-RATA KEHADIRAN', colSpan: 3 + data.daysInMonth, styles: { halign: 'right', fontStyle: 'bold' } },
        data.totals.H, data.totals.T, data.totals.I, data.totals.S, data.totals.A, data.totals.D, data.totals.Tot, `${data.avgPct}%`
      ]];

      doc.autoTable({
        startY: 42,
        margin: { left: marginL, right: marginL, bottom: 10 },
        head: [headRow1, headRow2],
        body,
        foot: footRow,
        theme: 'grid',
        styles: {
          font: 'helvetica',
          fontSize: 6.5,
          cellPadding: 1.1,
          lineColor: [100, 116, 139],
          lineWidth: 0.2,
          textColor: [15, 23, 42]
        },
        headStyles: {
          fillColor: [30, 41, 59],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center',
          fontSize: 6.3
        },
        footStyles: {
          fillColor: [241, 245, 249],
          textColor: [15, 23, 42],
          fontStyle: 'bold',
          halign: 'center'
        },
        columnStyles: colStyles
      });

      let afterY = doc.lastAutoTable.finalY + 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(51, 65, 85);
      doc.text('Legenda: H=Hadir, T=Terlambat, I=Izin, S=Sakit, A=Alpha, D=Dinas Luar, L=Libur/Akhir Pekan', marginL, afterY);

      // Blok Tanda Tangan (hindari terpotong)
      if (215 - afterY < 38) {
        doc.addPage([330, 215], 'landscape');
        afterY = 16;
      } else {
        afterY += 10;
      }

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);
      // Kiri
      doc.setFont('helvetica', 'normal');
      doc.text('Mengetahui,', 65, afterY, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.text(`Perbekel ${s.tempatSurat}`, 65, afterY + 4.5, { align: 'center' });
      doc.text(s.namaPerbekel, 65, afterY + 23, { align: 'center' });
      doc.setLineWidth(0.3);
      const pw = doc.getTextWidth(s.namaPerbekel);
      doc.line(65 - pw / 2, afterY + 23.8, 65 + pw / 2, afterY + 23.8);

      // Kanan
      doc.setFont('helvetica', 'normal');
      doc.text(`${s.tempatSurat}, ${data.signDate}`, 265, afterY, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.text(`Sekretaris Desa ${s.tempatSurat}`, 265, afterY + 4.5, { align: 'center' });
      doc.text(s.namaSekdes, 265, afterY + 23, { align: 'center' });
      const sw = doc.getTextWidth(s.namaSekdes);
      doc.line(265 - sw / 2, afterY + 23.8, 265 + sw / 2, afterY + 23.8);

      const fname = `Rekap_Resmi_Desa_${s.tempatSurat.replace(/\s+/g, '_')}_${year}-${S.utils.pad2(month)}_F4.pdf`;
      doc.save(fname);
      S.utils.showToast(`PDF Resmi diunduh: ${fname}`, 'success');
    } catch (err) {
      console.error(err);
      S.utils.showToast('Gagal membuat PDF. Pastikan CDN jsPDF termuat.', 'error');
    }
  }


  async function exportExcelOfficial() {
    try {
      if (!window.ExcelJS) {
        S.utils.showToast('Library ExcelJS belum termuat dari CDN. Gunakan CSV atau Unduh HTML.', 'error');
        return;
      }
      const year = Number(document.getElementById('matrix-year').value);
      const month = Number(document.getElementById('matrix-month').value);
      const data = S.matrix.buildMatrixData(year, month);
      const s = S.state.settings;

      const wb = new window.ExcelJS.Workbook();
      wb.creator = 'SI-ABDES Ularan';
      wb.created = new Date();

      const ws = wb.addWorksheet('Rekap Bulanan Resmi', {
        pageSetup: {
          paperSize: 14, // F4 / Folio
          orientation: 'landscape',
          fitToPage: true,
          fitToWidth: 1,
          fitToHeight: 1,
          margins: { left: 0.3, right: 0.3, top: 0.3, bottom: 0.3, header: 0.15, footer: 0.15 }
        }
      });

      const totalCols = 3 + data.daysInMonth + 8; // No,Nama,Jabatan + days + H,T,I,S,A,D,Tot,%
      const lastColLtr = S.utils.colLetter(totalCols);
      const firstDayCol = 4; // D
      const lastDayCol = 3 + data.daysInMonth;
      const firstDayLtr = S.utils.colLetter(firstDayCol);
      const lastDayLtr = S.utils.colLetter(lastDayCol);

      const thinBorder = {
        top: { style: 'thin', color: { argb: 'FF64748B' } },
        left: { style: 'thin', color: { argb: 'FF64748B' } },
        bottom: { style: 'thin', color: { argb: 'FF64748B' } },
        right: { style: 'thin', color: { argb: 'FF64748B' } }
      };

      // Embed Logo jika ada
      if (s.logoDataUrl) {
        try {
          const ext = s.logoDataUrl.startsWith('data:image/jpeg') ? 'jpeg' : 'png';
          const imgId = wb.addImage({ base64: s.logoDataUrl, extension: ext });
          ws.addImage(imgId, { tl: { col: 0.4, row: 0.2 }, ext: { width: 58, height: 58 } });
        } catch (e) {}
      }

      // Kop Surat Baris 1-4
      ws.mergeCells(`A1:${lastColLtr}1`);
      ws.getCell('A1').value = s.kabupaten;
      ws.getCell('A1').font = { name: 'Arial', size: 12, bold: true };
      ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

      ws.mergeCells(`A2:${lastColLtr}2`);
      ws.getCell('A2').value = s.kecamatan;
      ws.getCell('A2').font = { name: 'Arial', size: 11, bold: true };
      ws.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' };

      ws.mergeCells(`A3:${lastColLtr}3`);
      ws.getCell('A3').value = s.namaDesa;
      ws.getCell('A3').font = { name: 'Arial', size: 14, bold: true };
      ws.getCell('A3').alignment = { horizontal: 'center', vertical: 'middle' };

      ws.mergeCells(`A4:${lastColLtr}4`);
      ws.getCell('A4').value = s.alamat;
      ws.getCell('A4').font = { name: 'Arial', size: 9, italic: true };
      ws.getCell('A4').alignment = { horizontal: 'center', vertical: 'middle' };
      for (let c = 1; c <= totalCols; c++) {
        ws.getCell(4, c).border = { bottom: { style: 'double', color: { argb: 'FF000000' } } };
      }

      // Judul Baris 6-7
      ws.mergeCells(`A6:${lastColLtr}6`);
      ws.getCell('A6').value = 'DAFTAR REKAPITULASI KEHADIRAN PEGAWAI';
      ws.getCell('A6').font = { name: 'Arial', size: 13, bold: true, underline: true };
      ws.getCell('A6').alignment = { horizontal: 'center', vertical: 'middle' };

      ws.mergeCells(`A7:${lastColLtr}7`);
      ws.getCell('A7').value = `Bulan: ${data.monthName} ${data.year} | Hari Kerja Efektif: ${data.effectiveWorkDays} Hari | Zona Waktu: WITA`;
      ws.getCell('A7').font = { name: 'Arial', size: 10 };
      ws.getCell('A7').alignment = { horizontal: 'center', vertical: 'middle' };

      // Header Tabel 2 Baris (Baris 9 & 10)
      const hRow1 = 9;
      const hRow2 = 10;
      ws.mergeCells(hRow1, 1, hRow2, 1); ws.getCell(hRow1, 1).value = 'No';
      ws.mergeCells(hRow1, 2, hRow2, 2); ws.getCell(hRow1, 2).value = 'Nama Pegawai';
      ws.mergeCells(hRow1, 3, hRow2, 3); ws.getCell(hRow1, 3).value = 'Jabatan';

      data.daysMeta.forEach((dm, i) => {
        const col = firstDayCol + i;
        const c1 = ws.getCell(hRow1, col);
        const c2 = ws.getCell(hRow2, col);
        c1.value = dm.day;
        c2.value = dm.abbr;
        const bg = dm.isHoliday ? 'FF991B1B' : (dm.isWeekend ? 'FF334155' : 'FF1E293B');
        const fg = dm.isWeekend ? 'FFFDE68A' : 'FFFFFFFF';
        [c1, c2].forEach(cell => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
          cell.font = { name: 'Arial', size: 8.5, bold: true, color: { argb: fg } };
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
          cell.border = thinBorder;
        });
      });

      const sumLabels = ['H', 'T', 'I', 'S', 'A', 'D', 'Tot', '%'];
      sumLabels.forEach((lbl, k) => {
        const col = lastDayCol + 1 + k;
        ws.mergeCells(hRow1, col, hRow2, col);
        ws.getCell(hRow1, col).value = lbl;
      });

      // Styling header tetap
      [1, 2, 3, ...sumLabels.map((_, k) => lastDayCol + 1 + k)].forEach(col => {
        [hRow1, hRow2].forEach(r => {
          const cell = ws.getCell(r, col);
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
          cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FFFFFFFF' } };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          cell.border = thinBorder;
        });
      });

      // Data Baris Pegawai mulai baris 11
      const dataStartRow = 11;
      data.rows.forEach((r, idx) => {
        const rowNum = dataStartRow + idx;
        const rowObj = ws.getRow(rowNum);
        rowObj.height = 19;

        const cNo = ws.getCell(rowNum, 1);
        cNo.value = r.no; cNo.alignment = { horizontal: 'center', vertical: 'middle' }; cNo.border = thinBorder; cNo.font = { name: 'Arial', size: 9 };

        const cNama = ws.getCell(rowNum, 2);
        cNama.value = r.nama; cNama.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true }; cNama.border = thinBorder; cNama.font = { name: 'Arial', size: 9, bold: true };

        const cJab = ws.getCell(rowNum, 3);
        cJab.value = r.jabatan; cJab.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true }; cJab.border = thinBorder; cJab.font = { name: 'Arial', size: 9 };

        r.cells.forEach((cellData, dIdx) => {
          const c = ws.getCell(rowNum, firstDayCol + dIdx);
          c.value = cellData.status || '';
          const sc = S.config.STATUS_COLORS[cellData.status] || S.config.STATUS_COLORS[''];
          c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: sc.argbBg } };
          c.font = { name: 'Arial', size: 8.5, bold: Boolean(cellData.status), color: { argb: sc.argbText } };
          c.alignment = { horizontal: 'center', vertical: 'middle' };
          c.border = thinBorder;
        });

        // Rumus Excel Hidup
        const colH = lastDayCol + 1;
        const hLtr = S.utils.colLetter(colH);
        const tLtr = S.utils.colLetter(colH + 1);
        const dLtr = S.utils.colLetter(colH + 5);
        const totLtr = S.utils.colLetter(colH + 6);

        ['H', 'T', 'I', 'S', 'A', 'D'].forEach((code, k) => {
          const cell = ws.getCell(rowNum, colH + k);
          cell.value = { formula: `COUNTIF(${firstDayLtr}${rowNum}:${lastDayLtr}${rowNum},"${code}")`, result: r.counts[code] };
          cell.font = { name: 'Arial', size: 9, bold: true };
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
          cell.border = thinBorder;
        });

        const cTot = ws.getCell(rowNum, colH + 6);
        cTot.value = { formula: `SUM(${hLtr}${rowNum},${tLtr}${rowNum},${dLtr}${rowNum})`, result: r.tot };
        cTot.font = { name: 'Arial', size: 9, bold: true };
        cTot.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
        cTot.alignment = { horizontal: 'center', vertical: 'middle' };
        cTot.border = thinBorder;

        const cPct = ws.getCell(rowNum, colH + 7);
        const pctVal = data.effectiveWorkDays > 0 ? r.tot / data.effectiveWorkDays : 0;
        cPct.value = { formula: `IFERROR(${totLtr}${rowNum}/${data.effectiveWorkDays},0)`, result: pctVal };
        cPct.numFmt = '0%';
        cPct.font = { name: 'Arial', size: 9, bold: true };
        cPct.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
        cPct.alignment = { horizontal: 'center', vertical: 'middle' };
        cPct.border = thinBorder;
      });

      // Footer Baris TOTAL / RATA-RATA
      const dataEndRow = dataStartRow + data.rows.length - 1;
      const footRowNum = dataEndRow + 1;
      ws.mergeCells(footRowNum, 1, footRowNum, lastDayCol);
      const fLabel = ws.getCell(footRowNum, 1);
      fLabel.value = 'TOTAL / RATA-RATA KEHADIRAN';
      fLabel.font = { name: 'Arial', size: 9, bold: true };
      fLabel.alignment = { horizontal: 'right', vertical: 'middle' };
      fLabel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      for (let c = 1; c <= lastDayCol; c++) ws.getCell(footRowNum, c).border = thinBorder;

      const colH = lastDayCol + 1;
      ['H', 'T', 'I', 'S', 'A', 'D', 'Tot'].forEach((kName, k) => {
        const colIdx = colH + k;
        const ltr = S.utils.colLetter(colIdx);
        const cell = ws.getCell(footRowNum, colIdx);
        cell.value = { formula: `SUM(${ltr}${dataStartRow}:${ltr}${dataEndRow})`, result: data.totals[kName] };
        cell.font = { name: 'Arial', size: 9, bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = thinBorder;
      });

      const totTotalLtr = S.utils.colLetter(colH + 6);
      const denom = data.rows.length * data.effectiveWorkDays;
      const cAvg = ws.getCell(footRowNum, colH + 7);
      cAvg.value = {
        formula: `IFERROR(${totTotalLtr}${footRowNum}/(${data.rows.length}*${data.effectiveWorkDays}),0)`,
        result: denom > 0 ? data.totals.Tot / denom : 0
      };
      cAvg.numFmt = '0%';
      cAvg.font = { name: 'Arial', size: 9, bold: true };
      cAvg.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      cAvg.alignment = { horizontal: 'center', vertical: 'middle' };
      cAvg.border = thinBorder;

      // Legenda
      const legRow = footRowNum + 2;
      ws.mergeCells(legRow, 1, legRow, totalCols);
      ws.getCell(legRow, 1).value = 'Legenda: H=Hadir, T=Terlambat, I=Izin, S=Sakit, A=Alpha, D=Dinas Luar, L=Libur/Akhir Pekan';
      ws.getCell(legRow, 1).font = { name: 'Arial', size: 8.5, italic: true };

      // Blok Tanda Tangan
      const sigRow = legRow + 2;
      ws.mergeCells(sigRow, 1, sigRow, 5);
      ws.getCell(sigRow, 1).value = 'Mengetahui,';
      ws.getCell(sigRow, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(sigRow + 1, 1, sigRow + 1, 5);
      ws.getCell(sigRow + 1, 1).value = `Perbekel ${s.tempatSurat}`;
      ws.getCell(sigRow + 1, 1).font = { name: 'Arial', size: 10, bold: true };
      ws.getCell(sigRow + 1, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(sigRow + 5, 1, sigRow + 5, 5);
      ws.getCell(sigRow + 5, 1).value = s.namaPerbekel;
      ws.getCell(sigRow + 5, 1).font = { name: 'Arial', size: 10, bold: true, underline: true };
      ws.getCell(sigRow + 5, 1).alignment = { horizontal: 'center' };

      const sigRStart = totalCols - 8;
      ws.mergeCells(sigRow, sigRStart, sigRow, totalCols);
      ws.getCell(sigRow, sigRStart).value = `${s.tempatSurat}, ${data.signDate}`;
      ws.getCell(sigRow, sigRStart).alignment = { horizontal: 'center' };
      ws.mergeCells(sigRow + 1, sigRStart, sigRow + 1, totalCols);
      ws.getCell(sigRow + 1, sigRStart).value = `Sekretaris Desa ${s.tempatSurat}`;
      ws.getCell(sigRow + 1, sigRStart).font = { name: 'Arial', size: 10, bold: true };
      ws.getCell(sigRow + 1, sigRStart).alignment = { horizontal: 'center' };
      ws.mergeCells(sigRow + 5, sigRStart, sigRow + 5, totalCols);
      ws.getCell(sigRow + 5, sigRStart).value = s.namaSekdes;
      ws.getCell(sigRow + 5, sigRStart).font = { name: 'Arial', size: 10, bold: true, underline: true };
      ws.getCell(sigRow + 5, sigRStart).alignment = { horizontal: 'center' };

      // Lebar Kolom Terkalibrasi
      ws.getColumn(1).width = 5;
      ws.getColumn(2).width = 28;
      ws.getColumn(3).width = 24;
      for (let d = 0; d < data.daysInMonth; d++) ws.getColumn(firstDayCol + d).width = 4.2;
      for (let k = 0; k < 6; k++) ws.getColumn(colH + k).width = 4.8;
      ws.getColumn(colH + 6).width = 5.8;
      ws.getColumn(colH + 7).width = 7.5;

      // SHEET 2: Log Scan Harian
      const wsLog = wb.addWorksheet('Log Scan Harian');
      wsLog.columns = [
        { header: 'Tanggal', key: 'tanggal', width: 13 },
        { header: 'Hari', key: 'hari', width: 10 },
        { header: 'Barcode', key: 'barcode', width: 12 },
        { header: 'Nama Pegawai', key: 'nama', width: 28 },
        { header: 'Jabatan', key: 'jabatan', width: 24 },
        { header: 'Jam Masuk', key: 'jamMasuk', width: 12 },
        { header: 'Jam Pulang', key: 'jamPulang', width: 12 },
        { header: 'Status', key: 'status', width: 9 },
        { header: 'Sumber', key: 'sumber', width: 15 },
        { header: 'Keterangan', key: 'keterangan', width: 28 }
      ];
      const monthPrefix = `${year}-${S.utils.pad2(month)}-`;
      const monthLogs = S.state.logs
        .filter(l => l.tanggal && l.tanggal.startsWith(monthPrefix))
        .sort((a, b) => (a.tanggal + a.barcode).localeCompare(b.tanggal + b.barcode));

      const empMap = {};
      S.state.employees.forEach(e => { empMap[e.barcode] = e; });

      monthLogs.forEach(l => {
        const emp = empMap[l.barcode] || {};
        const [yy, mm, dd] = l.tanggal.split('-').map(Number);
        const dow = new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay();
        wsLog.addRow({
          tanggal: l.tanggal,
          hari: S.config.DAY_ABBR_ID[dow],
          barcode: l.barcode,
          nama: emp.nama || l.barcode,
          jabatan: emp.jabatan || '-',
          jamMasuk: l.jamMasuk || '-',
          jamPulang: l.jamPulang || '-',
          status: l.status,
          sumber: l.sumber,
          keterangan: l.keterangan || ''
        });
      });
      wsLog.getRow(1).eachCell(c => {
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
        c.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        c.alignment = { horizontal: 'center', vertical: 'middle' };
        c.border = thinBorder;
      });
      wsLog.autoFilter = 'A1:J1';
      wsLog.views = [{ state: 'frozen', ySplit: 1 }];

      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const fname = `Rekap_Resmi_Desa_${s.tempatSurat.replace(/\s+/g, '_')}_${year}-${S.utils.pad2(month)}_F4.xlsx`;
      a.href = url;
      a.download = fname;
      a.click();
      URL.revokeObjectURL(url);
      S.utils.showToast(`Excel Resmi ber-rumus diunduh: ${fname}`, 'success');
    } catch (err) {
      console.error(err);
      S.utils.showToast('Gagal mengekspor Excel (.xlsx). Pastikan CDN ExcelJS termuat.', 'error');
    }
  }


  function csvEscape(v, delim) {
    const s = String(v === null || v === undefined ? '' : v);
    if (s.includes('"') || s.includes(delim) || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}}`;
    }
    return s;
  }

  function exportCSVMatrix() {
    const delim = document.getElementById('csv-delimiter').value || ',';
    const year = Number(document.getElementById('matrix-year').value);
    const month = Number(document.getElementById('matrix-month').value);
    const data = S.matrix.buildMatrixData(year, month);
    const s = S.state.settings;

    const lines = [];
    lines.push(S.exports.csvEscape(s.kabupaten, delim));
    lines.push(S.exports.csvEscape(`${s.kecamatan} - ${s.namaDesa}`, delim));
    lines.push(S.exports.csvEscape(`Bulan: ${data.monthName} ${data.year} | Hari Kerja Efektif: ${data.effectiveWorkDays} Hari | WITA`, delim));
    lines.push('');

    const headers = ['No', 'Nama Pegawai', 'Jabatan', ...data.daysMeta.map(dm => `${dm.day}(${dm.abbr})`), 'H', 'T', 'I', 'S', 'A', 'D', 'Tot', '%'];
    lines.push(headers.map(h => S.exports.csvEscape(h, delim)).join(delim));

    data.rows.forEach(r => {
      const vals = [r.no, r.nama, r.jabatan, ...r.cells.map(c => c.status || ''), r.counts.H, r.counts.T, r.counts.I, r.counts.S, r.counts.A, r.counts.D, r.tot, `${r.pct}%`];
      lines.push(vals.map(v => S.exports.csvEscape(v, delim)).join(delim));
    });

    const foot = ['', 'TOTAL / RATA-RATA KEHADIRAN', '', ...data.daysMeta.map(() => ''), data.totals.H, data.totals.T, data.totals.I, data.totals.S, data.totals.A, data.totals.D, data.totals.Tot, `${data.avgPct}%`];
    lines.push(foot.map(v => S.exports.csvEscape(v, delim)).join(delim));
    lines.push('');
    lines.push(S.exports.csvEscape('Legenda: H=Hadir, T=Terlambat, I=Izin, S=Sakit, A=Alpha, D=Dinas Luar, L=Libur/Akhir Pekan', delim));

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Matriks_Desa_${s.tempatSurat}_${year}-${S.utils.pad2(month)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    S.utils.showToast('CSV Matriks berhasil diunduh (UTF-8 BOM).', 'success');
  }

  function exportCSVLog() {
    const delim = document.getElementById('csv-delimiter').value || ',';
    const year = Number(document.getElementById('matrix-year').value);
    const month = Number(document.getElementById('matrix-month').value);
    const prefix = `${year}-${S.utils.pad2(month)}-`;
    const empMap = {};
    S.state.employees.forEach(e => { empMap[e.barcode] = e; });

    const lines = [['Tanggal', 'Barcode', 'Nama Pegawai', 'Jabatan', 'Jam Masuk', 'Jam Pulang', 'Status', 'Sumber', 'Keterangan'].join(delim)];
    S.state.logs.filter(l => l.tanggal && l.tanggal.startsWith(prefix)).forEach(l => {
      const e = empMap[l.barcode] || {};
      lines.push([l.tanggal, l.barcode, e.nama || l.barcode, e.jabatan || '-', l.jamMasuk || '-', l.jamPulang || '-', l.status, l.sumber, l.keterangan || ''].map(v => S.exports.csvEscape(v, delim)).join(delim));
    });

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Log_Scan_Desa_Ularan_${year}-${S.utils.pad2(month)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    S.utils.showToast('CSV Log Scan berhasil diunduh.', 'success');
  }


  function printOfficialF4() {
    const year = Number(document.getElementById('matrix-year').value);
    const month = Number(document.getElementById('matrix-month').value);
    const data = S.matrix.buildMatrixData(year, month);
    const docHtml = S.matrix.buildStandalonePrintDoc(
      S.matrix.buildOfficialF4HTML(data, false),
      `Rekap_Resmi_Desa_${S.state.settings.tempatSurat}_${year}-${S.utils.pad2(month)}_F4`,
      'size: 330mm 215mm landscape; margin: 8mm;'
    );
    S.matrix.printViaHiddenIframe(docHtml, 'Cetak Resmi F4');
  }

  function downloadHTMLSiapCetak() {
    const year = Number(document.getElementById('matrix-year').value);
    const month = Number(document.getElementById('matrix-month').value);
    const data = S.matrix.buildMatrixData(year, month);
    const fname = `Rekap_Resmi_Desa_${S.state.settings.tempatSurat.replace(/\s+/g, '_')}_${year}-${S.utils.pad2(month)}_F4.html`;
    const docHtml = S.matrix.buildStandalonePrintDoc(
      S.matrix.buildOfficialF4HTML(data, false),
      fname.replace('.html', ''),
      'size: 330mm 215mm landscape; margin: 8mm;'
    );
    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fname;
    a.click();
    URL.revokeObjectURL(url);
    S.utils.showToast(`File HTML Siap Cetak diunduh: ${fname}`, 'success');
  }


  S.exports = {
    exportPDFOfficial,
    exportExcelOfficial,
    csvEscape,
    exportCSVMatrix,
    exportCSVLog,
    printOfficialF4,
    downloadHTMLSiapCetak
  };
})(window.SIABDES = window.SIABDES || {});
