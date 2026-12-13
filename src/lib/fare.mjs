const raw = id => id.slice(id.indexOf(':') + 1);

// Tarif satu naik kendaraan menurut fare_rules; null jika tidak ada data
export function legFare(leg, feed, zones) {
  const route = raw(leg.route), from = zones.get(leg.from), to = zones.get(leg.to);
  const rules = feed.fare_rules.filter(r => (!r.route_id || r.route_id === route) && (!r.origin_id || r.origin_id === from) && (!r.destination_id || r.destination_id === to));
  const fares = rules.map(r => ({ ...feed.fare_attributes.find(a => a.fare_id === r.fare_id), flat: !r.origin_id && !r.destination_id })).filter(f => f.price);
  if (!fares.length) return null;
  const prices = fares.map(f => +f.price);
  return { min: Math.min(...prices), max: Math.max(...prices), fare: fares.length === 1 ? fares[0] : null };
}

// Tarif resmi KAI Commuter berbasis jarak: Rp3.000 untuk 25 km pertama,
// tambahan Rp1.000 tiap 10 km berikutnya.
export function krlFare(km) {
  return 3000 + Math.max(0, Math.ceil((km - 25) / 10)) * 1000;
}

// Jarak rel terpendek antarstasiun KRL mengikuti graf pemberhentian
// berurutan (km), atau null bila tidak terhubung.
export function railDistanceKm(from, to, graph) {
  if (!graph) return null;
  const dist = new Map([[from, 0]]), seen = new Set();
  for (;;) {
    let cur = null, best = Infinity;
    for (const [id, d] of dist) if (!seen.has(id) && d < best) { cur = id; best = d; }
    if (cur === null) return null;
    if (cur === to) return best;
    seen.add(cur);
    for (const [next, km] of graph.get(cur) ?? []) if (best + km < (dist.get(next) ?? Infinity)) dist.set(next, best + km);
  }
}

export function journeyFare(legs, feeds, zones, krlGraph = null) {
  let min = 0, max = 0, complete = true, known = false, open = null, krlKm = null;
  const flushKrl = () => { if (krlKm !== null) { const f = krlFare(krlKm); min += f; max += f; krlKm = null; } };
  for (const leg of legs.filter(l => l.mode === 'ride')) {
    const op = leg.route.split(':')[0];
    if (op === 'krl') {
      const km = railDistanceKm(leg.from, leg.to, krlGraph);
      if (km === null) { flushKrl(); complete = false; open = null; continue; }
      // leg KRL bersambung (transit antarjalur tanpa keluar) dihitung sekali
      krlKm = (krlKm ?? 0) + km; known = true; open = null; continue;
    }
    flushKrl();
    const f = feeds[op] && legFare(leg, feeds[op], zones);
    if (!f) { complete = false; open = null; continue; }
    known = true;
    // tarif flat yang sama, berurutan, dalam transfer_duration dan tanpa batas transfer: dihitung sekali
    const x = f.fare, key = x?.flat && x.transfers === '' && +x.transfer_duration ? `${op}:${x.fare_id}` : null;
    if (key && open?.key === key && leg.dep <= open.until) continue;
    open = key ? { key, until: leg.dep + +x.transfer_duration } : null;
    min += f.min; max += f.max;
  }
  flushKrl();
  return known ? { min, max, complete } : null;
}

export function formatFare(f) {
  if (!f) return 'Tarif tidak tersedia';
  const rp = n => 'Rp' + n.toLocaleString('id-ID');
  const range = f.min === f.max ? rp(f.min) : `${rp(f.min)}–${rp(f.max)}`;
  return f.complete === false ? `Sebagian: ${range}, belum termasuk moda tanpa data tarif` : `Perkiraan tarif ${range}`;
}
