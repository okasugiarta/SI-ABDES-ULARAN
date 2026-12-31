# SI-ABDES Ularan — Versi Modular

Proyek ini merupakan hasil pemecahan file tunggal `si_abdes_ularan_sistem_absensi_barcode_desa_ularan-v2.html` menjadi sub-bagian modular agar lebih rapi, mudah dirawat, dan dikembangkan tanpa mengubah fungsi maupun data penyimpanan lokal (`localStorage` key: `siabdes_ularan_v1`).

## Struktur Folder

```text
si-abdes-ularan/
├── index.html                    # Shell utama (Header, Navigasi Tab, Slot Konten, Footer)
├── README.md                     # Panduan struktur & penggunaan
├── css/
│   └── styles.css                # Styling kustom, scrollbar, #qr-reader, tabel matriks F4
└── js/
    ├── tailwind-config.js        # Konfigurasi warna & font kustom Tailwind CSS
    ├── config.js                 # Konstanta (STORAGE_KEY, TZ, bulan, warna status, default data)
    ├── state.js                  # State global, variabel runtime, saveState() & loadState()
    ├── utils.js                  # Utilitas umum (esc, waktu WITA, toast, confirm, Web Audio)
    ├── views/
    │   ├── tab-scan.js           # Markup HTML Tab 1: Scan Absensi (USB & Kamera)
    │   ├── tab-rekap.js          # Markup HTML Tab 2: Rekap & Ekspor Resmi (F4)
    │   ├── tab-pegawai.js        # Markup HTML Tab 3: Pegawai & Kartu ID Barcode
    │   ├── tab-pengaturan.js     # Markup HTML Tab 4: Pengaturan Admin & Diagnostik USB
    │   └── modals.js             # Markup HTML semua modal dialog & container toast
    ├── matrix.js                 # Kalkulasi matriks bulanan, HTML F4 resmi & print iframe
    ├── exports.js                # Ekspor PDF F4, Excel (.xlsx), CSV, Cetak F4 & HTML
    ├── ui.js                     # KPI dashboard, live feed harian, navigasi tab & jam WITA
    ├── scanner.js                # Logika scan barcode, burst USB, kamera & foto barcode
    ├── rekap.js                  # Render matriks/log, edit sel manual, hapus log & simulasi
    ├── pegawai.js                # Kartu ID barcode, unduh PNG, cetak grid A4 & CRUD pegawai
    ├── settings.js               # Autentikasi PIN, branding, identitas, logo, libur & backup JSON
    └── app.js                    # Titik masuk utama (mount views, load state, init modul)
```

## Cara Menjalankan

1. **Ekstrak** file ZIP terlebih dahulu ke satu folder utuh (jangan jalankan `index.html` langsung dari dalam jendela preview ZIP).
2. **Mode Standar (Scanner USB, Rekap, Ekspor, Cetak, Pegawai):**  
   Klik dua kali `index.html` untuk membukanya langsung di browser (Chrome, Edge, Safari, atau Firefox). Aplikasi dirancang menggunakan namespace global `window.SIABDES` sehingga **tidak memerlukan build tool** dan **aman dibuka via `file://` tanpa error CORS**.
3. **Mode Kamera Webcam / HP (Disarankan HTTPS atau `localhost`):**  
   Browser modern umumnya memblokir izin kamera (`getUserMedia`) pada protokol `file://`. Jalankan server lokal dari dalam folder `si-abdes-ularan/`, misalnya:
   - **Python:** `python3 -m http.server 8080` lalu buka `http://localhost:8080`
   - **VS Code:** gunakan ekstensi **Live Server** (`Go Live`)

## Catatan Penting

- **PIN Admin Default:** `1234` (dapat diubah di Tab **Pengaturan Admin**).
- **Koneksi Internet:** Library eksternal (Tailwind CSS, JsBarcode, html5-qrcode, ExcelJS, jsPDF, Google Font Inter) tetap dimuat dari CDN seperti file aslinya.
- **Penyimpanan Data:** Data disimpan di browser lokal (`localStorage` key `siabdes_ularan_v1`). Gunakan fitur **Backup JSON** / **Restore JSON** di Tab Pengaturan Admin jika berpindah browser, domain, atau protokol (`file://` ke `http://localhost`).
