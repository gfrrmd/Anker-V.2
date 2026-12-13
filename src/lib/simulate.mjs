import { activeServices } from './schedule.mjs';
const ymd = d => d.toISOString().slice(0, 10).replaceAll('-', '');

// Posisi perkiraan semua trip satu pola: indeks stop terakhir + kemajuan 0..1 ke stop berikutnya
export function positions(trips, calendar, exceptions, now = new Date()) {
  const local = new Date(now.getTime() + 7 * 3600e3);
  const sec = local.getUTCHours() * 3600 + local.getUTCMinutes() * 60 + local.getUTCSeconds();
  const out = [];
  for (const back of [0, 1]) {
    const on = activeServices(calendar, exceptions, ymd(new Date(local - back * 86400e3))), t0 = sec + back * 86400;
    for (const t of trips) {
      if (!on.has(t.service) || t.stops.some(s => s[1] === null || s[2] === null)) continue;
      const first = t.stops[0][2], starts = [];
      if (!t.frequencies.length) starts.push(first);
      else for (const [a, b, h] of t.frequencies) if (h > 0) for (let s = a; s < b; s += h) starts.push(s);
      for (const start of starts) {
        const x = t0 - start + first;
        if (x < first || x >= t.stops.at(-1)[1]) continue;
        const i = t.stops.findLastIndex((s, n) => n < t.stops.length - 1 && s[2] <= x);
        const span = t.stops[i + 1][1] - t.stops[i][2];
        out.push({ index: i, progress: span > 0 ? Math.min(1, Math.max(0, (x - t.stops[i][2]) / span)) : 0, headway: t.frequencies.length > 0 });
      }
    }
  }
  return out;
}
