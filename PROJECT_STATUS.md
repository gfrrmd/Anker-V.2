# Status proyek Transumin

Terakhir diperbarui: 13 Desember 2026 (jadwal KRL Gapeka 2026 edisi 7 Desember diterapkan).
Master prompt asli disimpan di `docs/MASTER_PROMPT.md`. ZIP yang diterima adalah
sumber kebenaran untuk implementasi yang sudah ada; proyek tidak dibangun ulang.

## Ringkasan

Transumin adalah aplikasi web statis mobile-first berbahasa Indonesia untuk
informasi transportasi Jabodetabek: pencarian halte/stasiun/rute, stasiun
terdekat, detail stasiun dengan hitung mundur keberangkatan, detail rute dengan
simulasi posisi berdasarkan jadwal, perencana perjalanan antarmoda, direktori
moda, favorit/riwayat lokal, dan unduhan data offline (PWA). Semua waktu adalah
jadwal atau estimasi berlabel; tidak ada klaim posisi langsung/GPS.

Data GTFS Static diproses saat build dari ZIP di `data/sources/` menjadi JSON
terpisah per operator di `public/data/`. Tidak ada server, database, login,
atau API berbayar. Target deploy: Vercel (`vercel.json`: build
`npm run build:data`, output `public/`).

## Arsitektur dan teknologi

| Bagian | Implementasi saat ini |
|---|---|
| Frontend | HTML + CSS vanilla + JavaScript module (`public/index.html`, `public/app.css`, `public/app.js`), routing hash (`#s/…`, `#r/…`, `#rute`, `#moda`, `#favorit`, `#data`) |
| Mesin transportasi | `src/lib/*.mjs`: `gtfs` (unzip+CSV+validasi), `schedule` (kalender, keberangkatan, countdown), `planner` (RAPTOR sederhana + graf jalan kaki), `simulate` (posisi estimasi), `search` (toleransi salah ketik), `fare` (tarif dari fare_rules) |
| Pipeline data | `scripts/build.mjs` membaca 5 ZIP GTFS, memvalidasi, menulis JSON per operator + `manifest.json`, menyalin `src/lib` ke `public/lib`; `scripts/report.mjs` menulis `COVERAGE.md` |
| CLI bantu | `scripts/next.mjs` (keberangkatan berikutnya), `scripts/plan.mjs` (uji perencana) |
| Penyimpanan lokal | localStorage (favorit, riwayat, stasiun utama, tema) + Cache Storage lewat service worker (`public/sw.js`) |
| Tes | `node --test tests/*.test.mjs` (Node ≥ 22; terverifikasi di Node 24) |
| Deploy | Vercel statis, tanpa environment variable |

Penyimpangan sadar dari stack pilihan master prompt (sudah dicatat di README
sebelumnya dan dipertahankan agar tidak menulis ulang): bukan Astro/TypeScript,
ikon Phosphor tertanam sebagai inline SVG (sejak rombak UI 2026-12-13), dan belum memakai IndexedDB.

## Data yang tersedia (terverifikasi dari isi ZIP sumber)

| Operator | Sumber di repo | Rute | Stop | Trip | Catatan |
|---|---|---:|---:|---:|---|
| Transjakarta (`tj`) | `file_gtfs.zip`, resmi, diunduh pengguna; feed 20 Nov 2026 | 241 | 8.149 | 694 | Termasuk Mikrotrans (98), Royaltrans (13), Transjabodetabek (18), BRT, Angkutan Umum Integrasi, Rusun, Bus Wisata; berbasis frequencies/headway |
| KRL (`krl`) | `GTFS_KRL_Gapeka_2026.zip`, olahan pihak ketiga (SK KP-DJKA 116–119/2026 via 168Railway; update 7 Des 2026 dari PDF resmi KAI Commuter via jaGOdetabek; kode/koordinat open-krl), feed `gapeka-2026-7des2026` | 6 | 94 | 1.177 | Bukan publikasi resmi operator; tanpa data tarif |
| MRT (`mrt`) | `mrt-jakarta.zip`, komunitas ModaHub/PetakPeta `modahub-20261114`, tidak resmi | 1 | 86 | 502 | 13 stasiun layanan; sisanya record stasiun induk/pintu masuk |
| LRT Jakarta (`lrtj`) | `lrt-jakarta.zip`, komunitas ModaHub, tidak resmi | 1 | 24 | 167 | Matraman & Proklamasi pickup/drop-off = 1 (lintasan saja) menurut README feed |
| LRT Jabodebek (`lrtjbd`) | `lrt-jabodebek.zip`, komunitas ModaHub, tidak resmi | 2 | 49 | 700 | — |

Belum tersedia dan tidak dikarang: Commuter Line Basoetta, GTFS-Realtime
(trip updates/vehicle positions/service alerts), kalender hari libur nasional
yang lengkap, tarif integrasi JakLingko, tarif KRL.

## Fitur yang sudah terimplementasi (terverifikasi)

Verifikasi 13 Des 2026: `npm run build:data` sukses, `npm test` 37/37 lolos (termasuk tes edisi 7 Desember),
sintaks semua file JS valid, server statis lokal menyajikan `public/` (HTTP 200).

- Pipeline GTFS: unzip (stored/deflate), parser CSV berkutip/BOM/CRLF/Unicode,
  ID stabil berawalan operator (`tj:…`, `krl:…`), JSON terpisah per operator dan
  per rute (`schedules/<route>.json`), manifest berisi sumber, versi feed,
  rentang kalender, hitungan, kategori rute, dan temuan validasi.
- Validasi: ID kosong/duplikat, referensi trip→rute/kalender,
  stop_time→trip/stop, koordinat di luar Jabodetabek, urutan stop ganda, waktu
  mundur/format salah, trip tanpa stop_times. Kelima feed: tanpa temuan.
  Validasi tidak membuktikan kebenaran jadwal.
- Pencarian: overlay fullscreen, placeholder beranimasi tiga frasa master
  prompt, nama stasiun/halte, kode/nama rute, operator pada hasil rute,
  toleransi salah ketik dan huruf tertukar, kode rute persis didahulukan.
  Terukur di data penuh (desktop): ±30–65 ms per kueri atas 7.755 grup stasiun.
- Terdekat: geolokasi hanya setelah tombol ditekan, filter radius
  (500 m–3 km) dan moda, urut jarak, pesan fallback manual.
- Detail stasiun (grup per operator+nama): keberangkatan berikutnya terhitung
  dari jadwal/headway dengan label terjadwal/estimasi, pembaruan 30 detik,
  favorit, stasiun utama, sumber dan tanggal proses data.
- Countdown: menangani hari layanan kemarin (trip lewat tengah malam),
  pengecualian kalender, frequencies (label estimasi), dedupe, batas 3–4+
  keberangkatan berikutnya di mesin (`nextDepartures`).
- Detail rute: pola/arah, urutan stop lengkap beserta ID, jam layanan dan hari
  operasi gabungan pola, lama perjalanan, tarif dari fare_rules bila ada,
  favorit, simulasi penanda kendaraan dari jadwal dengan label
  “Estimasi, bukan posisi GPS”, banyak trip sekaligus, `prefers-reduced-motion`
  untuk transisi.
- Perencana perjalanan: RAPTOR sederhana (putaran = jumlah naik kendaraan,
  maks. 6), antarmoda, jalan kaki antarsimpang ≤ 400 m garis lurus
  (estimasi ×1,3 pada 1,2 m/dtk + 60 dtk), headway = tunggu rata-rata setengah
  interval, pickup/drop-off dihormati, asal dari lokasi pengguna ≤ 800 m,
  alternatif per jumlah transfer, label tercepat/transfer tersedikit/termurah
  (termurah hanya bila semua tarif lengkap dan pasti), tarif sebagian
  dinyatakan sebagian. Contoh terverifikasi (Senin 14 Des 2026 07.00 WIB):
  Manggarai → Bundaran HI Bank Jakarta 19 mnt, 1 transfer (KRL + jalan +
  MRT); Blok M → Kota 71–80 mnt — rute 1 langsung memang tidak ada pada pola
  GTFS saat ini (pola terputus di Monas; stop Kota hanya dilayani pola arah
  selatan), jadi hasil memutar itu sesuai data, bukan bug planner.
- Direktori moda: 9 moda master prompt; Basoetta dinyatakan tidak tersedia;
  Mikrotrans/Royaltrans/Transjabodetabek dipisah dari kategori GTFS
  Transjakarta.
- Favorit stasiun/rute, riwayat terakhir dilihat, stasiun utama, tema
  terang/gelap/otomatis, hapus riwayat/favorit — semua lokal.
- PWA: manifest, service worker network-first dengan fallback cache, shell dan
  daftar stop/rute disimpan sejak awal, unduhan jadwal per moda untuk offline,
  indikator offline, tanggal data ditampilkan.
- Aksesibilitas dasar: label ARIA pada kontrol, `aria-live`, fokus terlihat,
  kontras tema terang/gelap, target sentuh navigasi bawah, reduced motion.
- Sesi kelanjutan 13 Des 2026 (lihat `CHANGELOG.md`): dialog pencarian
  tertutup saat hasil diklik; daftar terdekat dihitung ulang saat radius/moda
  berubah dan fallback manual membuka pencarian; beranda punya akses cepat
  moda dan catatan info gangguan jujur + tautan resmi operator dari
  `agency.txt`; pencarian stasiun ikut mencocokkan nama operator.
- Detail stasiun kini menampilkan koordinat, ID/kode stop, rute yang melayani,
  keberangkatan pertama/terakhir hari ini, sambungan terdekat ≤ 400 m berlabel
  estimasi, aksesibilitas dari `wheelchair_boarding` bila terisi, nomor KA
  untuk KRL, dan tombol rencanakan dari/ke stasiun ini. Pembaruan 30 detik
  hanya menggambar ulang daftar keberangkatan.
- Perencana menerima pilihan tanggal/jam berangkat (WIB), menyertakan trip
  besok pagi, memakai sambungan resmi `transfers.txt`, jalan kaki berantai
  terbatas 20 menit per fase, dan menampilkan kartu ringkasan (label
  Rekomendasi/Tercepat/Transfer paling sedikit/Termurah bersyarat, moda,
  total jalan kaki, titik transfer) dengan detail per leg di “Lihat detail”.
- Pipeline mempertahankan `location_type`, `wheelchair_boarding`, `stop_code`,
  `platform_code`, `stop_desc`, warna teks/tipe/URL rute, dan
  `trip_short_name`; manifest memuat agency, penerbit feed, dan daftar tabel
  GTFS yang tersedia (termasuk keberadaan `shapes.txt`); validasi memeriksa
  referensi fare/frekuensi/transfer/stasiun induk; output lama dibersihkan
  setelah semua feed berhasil diparsing.
- PWA: ikon PNG 192/512 + maskable, precache data best-effort (kegagalannya
  tidak menggagalkan instalasi service worker), fallback navigasi offline ke
  shell, dan `transfers.json` ikut diunduhan untuk offline (opsional bagi
  cache versi lama).

## Sebagian terimplementasi / keterbatasan yang diketahui

1. **Sumber data belum lengkap**: Basoetta dan GTFS-Realtime belum ada karena
   belum ada dataset terverifikasi di repo; aplikasi menyatakannya tidak
   tersedia dan menautkan pengumuman resmi operator. Lisensi beberapa sumber
   belum terkonfirmasi (lihat README) — harus dikonfirmasi sebelum repo/situs
   dibuka untuk umum; ini perlu pemilik proyek.
2. **Kalender**: hari libur nasional belum lengkap (layanan fakultatif dan
   5 perjalanan tambahan Bogor hari kerja KRL hanya dikecualikan
   25 Des 2026); feed Transjakarta tanpa calendar_dates. Sembilan kereta
   Cikarang yang berganti nomor/jam bergeser maks. 2 menit di edisi
   7 Desember belum diterapkan karena nomor KA-nya tidak tersedia di API
   publik jaGOdetabek dan baseline SK DJKA berbeda dari PDF 1 Desember
   (rincian di README di dalam ZIP GTFS KRL).
3. **Tarif**: perkiraan dari fare_rules; KRL tanpa data; integrasi JakLingko
   belum dimodelkan; tarif di detail rute adalah rentang semua aturan rute
   itu (termasuk berbasis zona).
4. **Jalan kaki**: estimasi garis lurus, akses nyata belum diverifikasi.
   Sambungan resmi `transfers.txt` ditandai, tetapi waktunya tetap estimasi
   bila `min_transfer_time` kosong. Belum ada panduan interchange resmi
   terverifikasi di luar itu.
5. **Aksesibilitas**: hanya `wheelchair_boarding` GTFS; lift/eskalator/toilet
   dan fasilitas lain tidak ada di data.
6. **Performa**: halaman awal memuat seluruh `stops.json` semua operator
   (Transjakarta 868 KB mentah / ±161 KB gzip); detail stasiun dan planner
   memuat `trips.json` satu operator penuh (Transjakarta 896 KB / ±218 KB
   gzip) padahal JSON per rute sudah tersedia. Planner terukur 140–380 ms di
   desktop untuk contoh antarmoda; di Android kelas menengah bisa lebih lama.
   Datalist perencana berisi ±7.700 nama.
7. **Penyimpangan stack**: bukan Astro/TypeScript,
   belum memakai IndexedDB (Cache Storage + localStorage). Dipertahankan agar
   tidak menulis ulang implementasi yang bekerja.
8. **Pengujian UI**: belum ada tes browser otomatis yang menetap di repo
   untuk UI/offline/service worker; verifikasi UI dilakukan dengan Chromium
   headless (screenshot tiap layar + alur perencana) dan pemeriksaan HTTP. Mesin
   transportasi ter-cover 28 tes unit.
9. `shapes.txt` ada di 4 feed tetapi geometri rute belum dipakai; pathways/
   levels/fare_products/fare_leg_rules/fare_transfer_rules tidak ada di feed
   mana pun (pipeline sudah menoleransi dan mencatat keberadaannya).

## Asumsi (belum terverifikasi)

- URL/ketersediaan GTFS-Realtime publik ber-CORS belum diteliti ulang pada
  sesi ini; aplikasi jujur menyatakan tidak ada data langsung.
- Ketepatan jadwal feed komunitas dan olahan pihak ketiga tidak diverifikasi
  terhadap operator; hanya konsistensi internal yang diperiksa.
- Koneksi jalan kaki ≤ 400 m adalah estimasi geografis; akses nyata
  (pagar, jembatan, pintu masuk) belum diverifikasi lapangan.
- Deploy Vercel belum dijalankan dari sesi ini; yang terverifikasi adalah
  konfigurasi dan build lokal yang setara perintahnya.

## File penting

| File | Tanggung jawab |
|---|---|
| `public/app.js` | Seluruh UI dan routing hash |
| `public/app.css` | Sistem desain (hijau Transumin, tema terang/gelap, navigasi bawah, timeline) |
| `public/sw.js`, `public/manifest.webmanifest`, `public/icon.svg` | PWA/offline |
| `src/lib/gtfs.mjs` | Unzip, parser CSV, validasi GTFS |
| `src/lib/schedule.mjs` | Kalender layanan, keberangkatan, countdown |
| `src/lib/planner.mjs` | Graf jalan kaki, trip harian, RAPTOR |
| `src/lib/simulate.mjs` | Posisi estimasi kendaraan dari jadwal |
| `src/lib/search.mjs` | Pencarian toleran salah ketik |
| `src/lib/fare.mjs` | Tarif leg/perjalanan dari fare_rules |
| `scripts/build.mjs` | Pipeline GTFS → JSON + manifest (+ salin lib ke `public/lib`) |
| `scripts/report.mjs` | `COVERAGE.md` dari manifest |
| `scripts/next.mjs`, `scripts/plan.mjs` | CLI verifikasi countdown/planner di data asli |
| `data/sources/*.zip` | GTFS sumber (jangan diekstrak/diubah isinya) |
| `public/data/**` | Hasil build; jangan diedit manual |
| `tests/*.test.mjs` | Tes mesin transportasi |
| `docs/MASTER_PROMPT.md` | Persyaratan asli proyek |

Catatan: `public/lib/*.mjs` adalah salinan `src/lib/*.mjs` hasil build —
selalu edit `src/lib`, lalu jalankan `npm run build:data`.

## Langkah berikutnya (berurutan)

1. Pemilik proyek: konfirmasi lisensi sumber data; putuskan apakah situs
   dibuka untuk umum; deploy ke Vercel (impor repo, tanpa env var) dan uji
   instalasi PWA + offline di perangkat Android nyata.
2. Bila ada dataset terverifikasi: tambahkan Basoetta sebagai feed baru di
   `scripts/build.mjs` (pola yang sama) dan/atau GTFS-Realtime publik ber-CORS
   sebagai lapisan opsional berlabel, tanpa mengubah jalur jadwal statis.
3. Lengkapi kalender hari libur nasional dari sumber resmi ke
   `calendar_dates` feed terkait, lalu build ulang.
4. Optimasi muatan: detail stasiun/rute memakai JSON per rute
   (`schedules/<route>.json`) dan indeks stop→rute agar tidak memuat
   `trips.json` penuh; pertimbangkan IndexedDB bila dataset tumbuh.
5. Tambah tes browser otomatis (navigasi, dialog pencarian, offline) dan,
   bila diinginkan, migrasi TypeScript secara bertahap
   tanpa mengubah perilaku.
