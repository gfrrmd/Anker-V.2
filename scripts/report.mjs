import { readFileSync, writeFileSync } from 'node:fs';
const m = JSON.parse(readFileSync('public/data/manifest.json', 'utf8'));
const row = x => `| ${x.operator} | ${x.source} | ${x.counts.routes} | ${x.counts.stops} | ${x.counts.trips} | ${x.counts.fare_rules} | ${x.validFrom}–${x.validTo} | ${Object.keys(x.issues).join(', ') || 'tidak ada'} |`;
writeFileSync('COVERAGE.md', `# Cakupan data\n\nDibuat otomatis ${m[0].generated.slice(0, 10)}.\n\n| Operator | Sumber | Rute | Stop | Trip | Aturan tarif | Kalender | Temuan validasi |\n|---|---|---|---|---|---|---|---|\n${m.map(row).join('\n')}\n\nBelum tersedia: Commuter Line Basoetta, GTFS-Realtime, data aksesibilitas terverifikasi.\n\nValidasi hanya memeriksa ID, referensi, koordinat, dan urutan waktu, bukan kebenaran jadwal.\n`);
