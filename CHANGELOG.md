# Changelog

Semua perubahan penting proyek dicatat di sini. Format tanggal: YYYY-MM-DD.

## 2026-12-13 — Jadwal KRL Gapeka 2026 edisi 7 Desember

### Diubah
- Data KRL diperbarui ke edisi 7 Desember 2026 (feed
  `gapeka-2026-7des2026`), di GTFS sumber, hasil build `public/data`,
  dan data tertanam `public/index.html` (Ruang/web deploy):
  - 5 perjalanan tambahan Bogor hanya hari kerja (Sabtu/Minggu/libur
    nasional batal): KA 1047A Depok 13.23–Manggarai 13.59,
    KA 1461A Bogor 15.46–Jakarta Kota 17.09,
    KA 1462A Jakarta Kota 17.28–Bogor 18.53,
    KA 1046A Manggarai 19.10–Bogor 20.13,
    KA 1045A Bogor 20.25–Tebet 21.23.
  - 3 perpanjangan Cikarang setiap hari: KA 6058A Kampung Bandan
    17.35–Cikarang 18.55 (menggantikan feeder 5758 ke Manggarai),
    KA 5200A Angke 18.02–Cikarang 19.13 (menggantikan feeder 5760),
    KA 6075A Cikarang 19.02–Kampung Bandan 20.30 via Pasar Senen
    (Bekasi 19.42).
  - Jam per stasiun dari dataset jaGOdetabek yang menyatakan sumbernya
    PDF jadwal resmi KAI Commuter edisi 7 Desember 2026 (1.084
    perjalanan), diverifikasi terhadap penanda jam berangkat/tiba dan
    ketiadaan perjalanan Bogor tambahan di akhir pekan. Bukan interpolasi.
- Versi naik ke 0.12.0.

### Belum termasuk
- Sembilan kereta Cikarang lain yang berganti nomor/jam bergeser maks.
  2 menit: nomor KA tidak tersedia di API publik jaGOdetabek dan
  baseline SK DJKA berbeda dari PDF 1 Desember, jadi belum bisa
  diidentifikasi dengan pasti tanpa PDF resmi (situs kci.id 403).

### Diverifikasi
- `npm run build:data` sukses (KRL 1.177 trip, tanpa temuan validasi);
  `npm test` 37/37 lolos, termasuk 5 tes baru edisi 7 Desember.

## 2026-12-13 — Web deploy disamakan dengan Ruang preview

### Diubah
- `public/index.html` kini versi Ruang Transumin yang disetujui pemilik
  (3 tab Jadwal/Rute/Jalur, pencarian ala Google, navigation bar pill
  blur, logo PNG kode KRL, favorit + riwayat lokal, MRT/LRT) sebagai satu
  file mandiri; font ikon Phosphor dan logo KRL tertanam di dalamnya.
- Tanpa GPS dan tanpa informasi tarif untuk semua moda, sesuai keputusan
  pemilik di Ruang preview.
- `public/sw.js` kini membersihkan cache PWA lama dan melepas service
  worker versi sebelumnya agar pengguna langsung melihat tampilan baru.

### Dihapus
- UI web lama `public/app.js`, `public/app.css`, dan salinan browser
  `public/lib/*.mjs` yang tergantikan versi Ruang. Mesin `src/lib`,
  pipeline data, dan tes tetap dipertahankan sebagai sumber data.

## 2026-12-13 — Pencarian awalan, tarif KRL jarak, bersih-bersih kode

### Ditambah
- Pencarian mengenali awalan jenis tempat: "stasiun sudirman",
  "halte blok m", "bus stop <pemberhentian Mikrotrans>".
- Estimasi tarif KRL rumus resmi KAI Commuter berbasis jarak rel
  (Rp3.000/25 km pertama + Rp1.000/10 km berikutnya); leg KRL bersambung
  dihitung sekali dari total jarak. Terverifikasi contoh resmi
  Jakarta Kota–Bogor ±54 km = Rp6.000.

### Dihapus
- Ikon Phosphor yang tidak terpakai (`dots`, `homeFill`, `gearFill`).
- `public/lib/gtfs.mjs`: modul khusus build tidak lagi disalin ke browser.
- Output `agency.json`/`attributions.json` per operator yang tidak dipakai
  UI (info agency sudah ada di `manifest.json`).

### Diverifikasi
- `npm run build:data` sukses; `npm test` 32/32 lolos.

## 2026-12-13 — Rombak UI: ikon Phosphor dan animasi

### Ditambah
- Ikon Phosphor asli (@phosphor-icons/core 2.1.1, MIT) tertanam sebagai
  inline SVG di `src/lib/icons.mjs` (27 ikon regular + fill untuk keadaan
  aktif), dipakai di navigasi, pencarian, chip moda, daftar, detail stasiun,
  rute, perencana, favorit, dan halaman offline. Lisensi di
  `THIRD_PARTY_LICENSES.md`. Tetap jalan offline tanpa dependensi runtime.
- Animasi: transisi antarlayar, daftar muncul bertahap (stagger), dialog
  pencarian meluncur naik, indikator navigasi aktif, penanda kendaraan
  berdenyut, indikator loading, dan umpan balik sentuh. Semua menghormati
  `prefers-reduced-motion`.
- Sistem desain baru di `public/app.css`: token warna terang/gelap, hero
  stasiun/rute (hero rute memakai warna GTFS), badge rute berwarna dengan
  teks kontras otomatis, tile ikon moda, dan kartu daftar.

### Diverifikasi
- `npm run build:data` sukses; `npm test` 28/28 lolos.
- Aplikasi dijalankan di Chromium headless (viewport HP): beranda, pencarian,
  stasiun Manggarai, rute Transjakarta 1, perencana Manggarai → Bundaran HI
  (19 mnt, 1 transfer), direktori moda, dan mode gelap tampil benar tanpa
  error halaman. Font Overpass dari Google Fonts terblokir di lingkungan uji,
  jadi screenshot memakai font fallback; di perangkat pengguna font termuat
  normal.

## 2026-12-13 — Kelanjutan dari transumin-app-v8.zip

### Ditambah
- `PROJECT_STATUS.md`: penilaian progres hasil audit ZIP terhadap master
  prompt (fitur terverifikasi, sebagian, bug, keterbatasan, langkah berikutnya).
- `CHANGELOG.md` (file ini).
- `docs/MASTER_PROMPT.md`: salinan master prompt asli agar persyaratan proyek
  ikut terbawa di repo/ZIP.

### Diverifikasi (tanpa perubahan perilaku)
- `npm run build:data` sukses untuk kelima feed GTFS; validasi tanpa temuan.
- `npm test`: 20/20 lolos.
- Contoh data asli: planner Manggarai → Bundaran HI Bank Jakarta dan
  Blok M → Kota; countdown KRL Manggarai dan Transjakarta Blok M.

### Diperbaiki
- Overlay pencarian kini tertutup saat hasil diklik (sebelumnya dialog tetap
  menutupi halaman tujuan).
- Daftar stasiun terdekat dihitung ulang saat radius/moda berubah; kegagalan
  lokasi menawarkan pencarian manual yang membuka overlay.
- Penanda simulasi rute memakai ulang elemen yang sama sehingga geraknya
  benar-benar beranimasi; jam layanan berbasis frequencies memakai
  keberangkatan terakhir sebenarnya, bukan `end_time`.
- Pembaruan countdown stasiun tidak lagi menggambar ulang seluruh halaman
  (posisi scroll dan fokus tombol aman).
- Build membersihkan `public/data/` lama setelah semua feed berhasil
  diparsing, sehingga file rute usang tidak tertinggal.
- Instalasi service worker tidak gagal total bila precache data gagal;
  navigasi offline jatuh ke shell tersimpan.

### Ditambah
- Beranda: akses cepat moda, catatan info gangguan yang jujur, dan tautan
  pengumuman resmi operator dari `agency.txt`. Pencarian stasiun ikut
  mencocokkan nama operator (mis. "krl manggarai").
- Detail stasiun: koordinat, ID/kode stop, rute yang melayani, keberangkatan
  pertama/terakhir hari ini, sambungan terdekat berlabel estimasi,
  aksesibilitas dari `wheelchair_boarding`, nomor KA, dan tombol
  rencanakan dari/ke stasiun ini.
- Perencana: pilihan tanggal/jam berangkat, trip besok pagi untuk berangkat
  larut malam, sambungan resmi `transfers.txt`, jalan kaki berantai terbatas,
  kartu ringkasan dengan label Rekomendasi dan "Lihat detail", total jalan
  kaki, titik transfer, dan tombol tukar asal/tujuan.
- Favorit dapat dihapus satu per satu; halaman Data offline menampilkan
  operator, sumber, dan versi feed.
- Pipeline: field stop/rute/trip tambahan dipertahankan, agency dan penerbit
  feed masuk manifest, daftar tabel GTFS yang tersedia dicatat, validasi
  referensi fare/frekuensi/transfer/stasiun induk.
- PWA: ikon PNG 192/512 dan maskable; `transfers.json` ikut unduhan offline.
- `.gitignore`; 8 tes baru (total 28) untuk planner, jadwal, validasi, dan
  pencarian.

### Diverifikasi ulang
- `npm run build:data` dan `npm test` (28/28) lolos; `src/lib` dan
  `public/lib` sinkron.
- Data asli: Manggarai → Bundaran HI Bank Jakarta 19 mnt/1 transfer;
  Blok M → Kota menemukan opsi 0–3 transfer (rute 1 langsung memang tidak ada
  pada pola GTFS saat ini); Manggarai → Bogor berangkat 23.50 menemukan kereta
  lewat tengah malam; countdown Manggarai menampilkan nomor KA.
- Aset aplikasi dan data tersaji HTTP 200 dari server statis lokal.
