# Transumin
Informasi transportasi umum Jabodetabek dari GTFS Static. Situs statis tanpa server.

Fitur: pencarian halte/stasiun/rute (toleran salah ketik), stasiun terdekat,
detail stasiun dengan hitung mundur keberangkatan, detail rute dengan simulasi
posisi berdasarkan jadwal, perencana perjalanan antarmoda dengan pilihan waktu
berangkat, direktori moda, favorit/riwayat lokal, dan data offline (PWA).
Semua waktu adalah jadwal atau estimasi berlabel, bukan posisi langsung.

## Menjalankan
- `npm run build:data`: proses ZIP GTFS di `data/sources/` menjadi JSON di
  `public/data/` dan menyalin `src/lib/` ke `public/lib/` (Node 22+)
- `npm test`
- `python3 -m http.server -d public 8000`

Deploy: impor repo ke Vercel, konfigurasi ada di `vercel.json`. Tanpa environment variable.

Dokumen proyek: `PROJECT_STATUS.md` (status, keterbatasan, langkah berikutnya),
`CHANGELOG.md`, `COVERAGE.md` (cakupan data, dibuat otomatis saat build), dan
`docs/MASTER_PROMPT.md` (persyaratan asli).

## Sumber dan atribusi
| Data | Sumber | Lisensi |
|---|---|---|
| Transjakarta | gtfs.transjakarta.co.id | Belum dikonfirmasi (ada laporan CC BY 4.0) |
| KRL | SK KP-DJKA 116–119/2026 via 168Railway; kode dan koordinat open-krl | open-krl CC BY 4.0; jadwal susunan 168Railway belum dikonfirmasi |
| MRT, LRT Jakarta, LRT Jabodebek | ModaHub / PetakPeta (tidak resmi), sebagian OpenStreetMap | Belum dikonfirmasi; OpenStreetMap ODbL 1.0 |

Konfirmasikan lisensi sebelum repo atau situs dibuka untuk umum. Rincian atribusi ada di `attributions.txt` dan `README.txt` dalam tiap ZIP.

## Keterbatasan
- Semua waktu berasal dari jadwal, bukan posisi langsung. Belum ada GTFS-Realtime
  dan Commuter Line Basoetta karena belum ada dataset terverifikasi di repo.
- Waktu tunggu bus berbasis headway adalah perkiraan.
- Jalan kaki antarmoda: estimasi garis lurus (sisi ≤ 400 m, total ≤ 20 menit
  per fase), akses belum diverifikasi. Sambungan resmi dari `transfers.txt`
  ditandai khusus, tetapi waktu jalannya tetap estimasi bila GTFS tidak
  memberi `min_transfer_time`.
- Hari libur nasional belum lengkap di kalender.
- Tarif: perkiraan dari fare_rules; KRL tanpa data; tarif integrasi JakLingko belum dimodelkan.
- Aksesibilitas hanya ditampilkan bila field `wheelchair_boarding` GTFS terisi;
  fasilitas lain (lift, eskalator, toilet) tidak tersedia di data.
- Memakai JavaScript biasa (bukan Astro/TypeScript), Cache Storage +
  localStorage (bukan IndexedDB). Ikon antarmuka memakai Phosphor Icons
  (MIT, tertanam sebagai inline SVG; lihat `THIRD_PARTY_LICENSES.md`).
- Cakupan per operator: lihat `COVERAGE.md`.
