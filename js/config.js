/* SI-ABDES Ularan — Konstanta & Data Default */
(function (S) {
  'use strict';

  const STORAGE_KEY = 'siabdes_ularan_v1';
  const TZ = 'Asia/Makassar';

  const MONTH_NAMES_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  // 0=Minggu .. 6=Sabtu
  const DAY_ABBR_ID = ['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'];

  const STATUS_COLORS = {
    H: { bg: '#dcfce7', text: '#166534', argbBg: 'FFDCFCE7', argbText: 'FF166534', rgbBg: [220, 252, 231], rgbText: [22, 101, 52] },
    T: { bg: '#fef3c7', text: '#92400e', argbBg: 'FFFEF3C7', argbText: 'FF92400E', rgbBg: [254, 243, 199], rgbText: [146, 64, 14] },
    I: { bg: '#dbeafe', text: '#1e40af', argbBg: 'FFDBEAFE', argbText: 'FF1E40AF', rgbBg: [219, 234, 254], rgbText: [30, 64, 175] },
    S: { bg: '#f3e8ff', text: '#6b21a8', argbBg: 'FFF3E8FF', argbText: 'FF6B21A8', rgbBg: [243, 232, 255], rgbText: [107, 33, 168] },
    A: { bg: '#fee2e2', text: '#991b1b', argbBg: 'FFFEE2E2', argbText: 'FF991B1B', rgbBg: [254, 226, 226], rgbText: [153, 27, 27] },
    D: { bg: '#ccfbf1', text: '#115e59', argbBg: 'FFCCFBF1', argbText: 'FF115E59', rgbBg: [204, 251, 241], rgbText: [17, 94, 89] },
    L: { bg: '#e2e8f0', text: '#64748b', argbBg: 'FFE2E8F0', argbText: 'FF64748B', rgbBg: [226, 232, 240], rgbText: [100, 116, 139] },
    '': { bg: '#ffffff', text: '#94a3b8', argbBg: 'FFFFFFFF', argbText: 'FF94A3B8', rgbBg: [255, 255, 255], rgbText: [148, 163, 184] }
  };

  const DEFAULT_SETTINGS = {
    kabupaten: 'PEMERINTAH KABUPATEN BULELENG',
    kecamatan: 'KECAMATAN SERIRIT',
    namaDesa: 'PEMERINTAH DESA ULARAN',
    alamat: 'Jl. Raya Desa Ularan, Kec. Seririt, Kab. Buleleng, Bali',
    tempatSurat: 'Ularan',
    namaPerbekel: 'I GUSTI NYOMAN SURYAWAN',
    namaSekdes: 'I KETUT DARMIKA',
    logoDataUrl: '',
    jamMasuk: '07:30',
    batasTerlambat: '08:00',
    jamPulang: '15:30',
    pin: '1234',
    liburNasional: [
      { tanggal: '2026-12-25', keterangan: 'Hari Raya Natal' }
    ],
    audioMuted: false
  };

  const DEFAULT_EMPLOYEES = [
    { barcode: 'ULR-001', nama: 'I Gusti Putu Oka Sugiarta', jabatan: 'Kasi Kesejahteraan' },
    { barcode: 'ULR-002', nama: 'I Gusti Nyoman Suryawan', jabatan: 'Perbekel' },
    { barcode: 'ULR-003', nama: 'I Ketut Darmika', jabatan: 'Sekretaris Desa' },
    { barcode: 'ULR-004', nama: 'Kaur Tata Usaha dan Umum', jabatan: 'Kaur Tata Usaha dan Umum' },
    { barcode: 'ULR-005', nama: 'Kaur Keuangan', jabatan: 'Kaur Keuangan' },
    { barcode: 'ULR-006', nama: 'Kaur Perencanaan', jabatan: 'Kaur Perencanaan' },
    { barcode: 'ULR-007', nama: 'Kasi Pemerintahan', jabatan: 'Kasi Pemerintahan' },
    { barcode: 'ULR-008', nama: 'Kasi Pelayanan', jabatan: 'Kasi Pelayanan' },
    { barcode: 'ULR-009', nama: 'Kelian Banjar Dinas', jabatan: 'Kelian Banjar Dinas' }
  ];

  S.config = {
    STORAGE_KEY,
    TZ,
    MONTH_NAMES_ID,
    DAY_ABBR_ID,
    STATUS_COLORS,
    DEFAULT_SETTINGS,
    DEFAULT_EMPLOYEES
  };
})(window.SIABDES = window.SIABDES || {});
