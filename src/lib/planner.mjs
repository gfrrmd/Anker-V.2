import { activeServices } from './schedule.mjs';

export function meters(a, b) {
  const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) * r / 2), y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371000;
}
// Perkiraan jalan kaki: garis lurus x 1,3 pada 1,2 m/detik + 60 detik.
// Akses nyata belum diverifikasi, jadi leg jalan kaki selalu berlabel estimasi.
// `official` = sambungan dari transfers.txt GTFS: [dariId, keId, detik|null].
// Sambungan resmi tetap dimasukkan walau jaraknya di atas `max`, dan ditandai
// official=1 pada sisi graf agar UI bisa membedakannya dari tebakan geografis.
export function walkGraph(stops, max = 400, official = []) {
  const sorted = [...stops].sort((a, b) => a.lat - b.lat), graph = new Map(stops.map(s => [s.id, []]));
  const estimate = d => Math.round(d * 1.3 / 1.2) + 60;
  for (let i = 0; i < sorted.length; i++)
    for (let j = i + 1; j < sorted.length && (sorted[j].lat - sorted[i].lat) * 111000 <= max; j++) {
      const d = meters(sorted[i], sorted[j]);
      if (d > max) continue;
      const sec = estimate(d);
      graph.get(sorted[i].id).push([sorted[j].id, sec, 0]);
      graph.get(sorted[j].id).push([sorted[i].id, sec, 0]);
    }
  const byId = new Map(stops.map(s => [s.id, s]));
  for (const [from, to, sec] of official) {
    if (!graph.has(from) || !graph.has(to) || from === to) continue;
    const walk = sec > 0 ? sec : estimate(meters(byId.get(from), byId.get(to)));
    // ganti sisi geografis yang sama agar tanda resminya tidak hilang
    for (const [a, b] of [[from, to], [to, from]]) {
      const edges = graph.get(a), at = edges.findIndex(e => e[0] === b);
      if (at >= 0) edges[at] = [b, Math.min(edges[at][1], walk), 1];
      else edges.push([b, walk, 1]);
    }
  }
  return graph;
}
// Trip untuk satu hari layanan beserta ekor kemarin (lewat tengah malam,
// shift -86400) dan awal besok (shift +86400, untuk berangkat larut malam).
export function dailyTrips(feeds, date, previous, next) {
  const days = [[date, 0], [previous, -86400], ...(next ? [[next, 86400]] : [])];
  return feeds.flatMap(f => days.flatMap(([d, shift]) => {
    const on = activeServices(f.calendar, f.calendar_dates, d);
    return f.trips.filter(t => on.has(t.service)).map(t => ({ ...t, shift }));
  }));
}
// waktu berangkat paling awal dari indeks i setelah `ready`
function board(t, i, ready) {
  const [, , dep, noPickup] = t.stops[i];
  if (noPickup || dep === null) return null;
  if (!t.frequencies?.length) return dep + t.shift >= ready ? { delta: t.shift, at: dep + t.shift } : null;
  let best = null;
  for (const [start, end, headway] of t.frequencies) {
    const offset = dep - t.stops[0][2] + t.shift;
    const at = Math.max(ready, start + offset) + headway / 2; // rata-rata tunggu
    if (at < end + offset && (!best || at < best.at)) best = { at, delta: at - dep, headway };
  }
  return best;
}
// RAPTOR sederhana: putaran ke-k = maksimal k kali naik kendaraan.
// Jalan kaki boleh berantai beberapa sisi (mis. platform -> pintu -> halte
// seberang) dengan total maks. 20 menit per fase, agar tidak berubah menjadi
// rute jalan kaki jarak jauh yang menggantikan kendaraan.
const MAX_WALK = 1200;
export function plan(trips, walks, from, to, start, maxRides = 6) {
  const goal = new Set(to), best = new Map(), results = [];
  let frontier = new Map(), target = Infinity;
  const put = (map, stop, label) => {
    if (label.time >= (best.get(stop) ?? Infinity) || label.time >= target) return false;
    best.set(stop, label.time); map.set(stop, label); return true;
  };
  const walk = (map, seeds) => {
    const queue = [...seeds];
    while (queue.length) {
      let at = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i][1].time < queue[at][1].time) at = i;
      const [stop, label] = queue.splice(at, 1)[0];
      if (map.get(stop) !== label) continue; // sudah diganti label lebih awal
      for (const [next, sec, official] of walks.get(stop) ?? []) {
        // biaya tetap 60 detik pada estimasi sisi hanya dihitung sekali per
        // fase jalan kaki, bukan di setiap hop berantai
        const step = label.leg?.mode === 'walk' && !official ? Math.max(30, sec - 60) : sec;
        const walked = (label.walked ?? 0) + step;
        if (walked > MAX_WALK) continue;
        const nextLabel = { time: label.time + step, walked, prev: label, leg: { mode: 'walk', from: stop, to: next, dep: label.time, arr: label.time + step, estimated: true, official: !!official } };
        if (put(map, next, nextLabel)) queue.push([next, nextLabel]);
      }
    }
  };
  // asal berupa id stop, atau [id, detikJalan] untuk asal dari lokasi pengguna
  for (const s of from) {
    if (!Array.isArray(s)) put(frontier, s, { time: start, walked: 0 });
    else put(frontier, s[0], { time: start + s[1], walked: s[1], prev: { time: start }, leg: { mode: 'walk', from: 'me', to: s[0], dep: start, arr: start + s[1], estimated: true } });
  }
  walk(frontier, [...frontier]);
  for (let k = 1; k <= maxRides && frontier.size; k++) {
    const rides = new Map();
    for (const t of trips) {
      let on = null;
      t.stops.forEach(([stop, arr, , , noDrop], i) => {
        if (on && arr !== null && !noDrop) {
          const time = arr + on.delta;
          put(rides, stop, { time, walked: 0, prev: on.label, leg: { mode: 'ride', route: t.route, headsign: t.headsign, tripName: t.name ?? null, from: on.stop, to: stop, dep: on.at, arr: time, headway: on.headway, estimated: !!on.headway } });
        }
        const label = frontier.get(stop);
        if (!label) return;
        const b = board(t, i, label.time + (label.leg?.mode === 'ride' ? 60 : 0));
        if (b && (!on || b.delta < on.delta)) on = { ...b, stop, label };
      });
    }
    frontier = new Map(rides);
    walk(frontier, rides);
    const hit = [...frontier].filter(([s]) => goal.has(s)).sort((a, b) => a[1].time - b[1].time)[0];
    if (hit) {
      target = hit[1].time;
      const raw = [];
      for (let l = hit[1]; l.leg; l = l.prev) raw.unshift(l.leg);
      // gabung jalan kaki berantai menjadi satu leg agar mudah dibaca
      const legs = [];
      for (const leg of raw) {
        const last = legs.at(-1);
        if (leg.mode === 'walk' && last?.mode === 'walk' && last.to === leg.from)
          legs[legs.length - 1] = { ...last, to: leg.to, arr: leg.arr, official: last.official || leg.official };
        else legs.push(leg);
      }
      results.push({ arrival: target, duration: target - start, transfers: legs.filter(l => l.mode === 'ride').length - 1, legs });
    }
  }
  return results; // urut: transfer tersedikit -> tiba tercepat
}
