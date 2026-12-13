const DAYS = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const WIB = 7 * 3600e3;
const ymd = d => d.toISOString().slice(0, 10).replaceAll('-', '');

export function activeServices(calendar, exceptions, date) {
  const day = DAYS[new Date(`${date.slice(0,4)}-${date.slice(4,6)}-${date.slice(6)}T00:00:00Z`).getUTCDay()];
  const on = new Set(calendar.filter(c => c.start_date <= date && date <= c.end_date && c[day] === '1').map(c => c.service_id));
  for (const e of exceptions) if (e.date === date) e.exception_type === '1' ? on.add(e.service_id) : on.delete(e.service_id);
  return on;
}

// Semua keberangkatan satu hari layanan; `sec` dihitung dari 00:00 hari layanan (bisa > 86400)
export function departuresOn({ trips, calendar, calendar_dates }, stopIds, date) {
  const on = activeServices(calendar, calendar_dates, date), ids = new Set(stopIds), out = [];
  for (const t of trips) {
    if (!on.has(t.service)) continue;
    t.stops.forEach(([stop, , dep, noPickup], i) => {
      if (!ids.has(stop) || i === t.stops.length - 1 || noPickup || dep === null) return;
      const base = { trip: t.id, route: t.route, headsign: t.headsign, tripName: t.name ?? null, stop };
      if (!t.frequencies?.length) return out.push({ ...base, sec: dep, type: 'scheduled' });
      const offset = dep - t.stops[0][2];
      for (const [start, end, headway, exact] of t.frequencies) {
        if (headway <= 0) continue;
        for (let s = start; s < end; s += headway)
          out.push({ ...base, sec: s + offset, type: exact ? 'scheduled' : 'estimated', headway });
      }
    });
  }
  return out.sort((a, b) => a.sec - b.sec);
}

export function nextDepartures(data, stopIds, now = new Date(), limit = 4) {
  const local = new Date(now.getTime() + WIB);
  const midnight = Date.parse(local.toISOString().slice(0, 10) + 'T00:00:00Z') - WIB;
  const out = [];
  // -1 menangkap trip lewat tengah malam, +1 untuk layanan besok
  for (const offset of [-1, 0, 1]) {
    const date = ymd(new Date(local.getTime() + offset * 86400e3));
    for (const d of departuresOn(data, stopIds, date)) {
      const at = midnight + offset * 86400e3 + d.sec * 1000;
      if (at >= now.getTime()) out.push({ ...d, at: new Date(at), minutes: Math.floor((at - now.getTime()) / 60e3) });
    }
  }
  const seen = new Set();
  return out.sort((a, b) => a.at - b.at).filter(d => {
    const key = `${d.route}|${d.headsign}|${d.at.getTime()}`;
    return !seen.has(key) && seen.add(key);
  }).slice(0, limit);
}

// Keberangkatan pertama/terakhir pada satu hari layanan (detik dari 00:00
// hari layanan, bisa > 86400). null bila tidak ada layanan hari itu.
export function dayRange(data, stopIds, date) {
  const all = departuresOn(data, stopIds, date);
  return all.length ? { first: all[0].sec, last: all.at(-1).sec, count: all.length } : null;
}
