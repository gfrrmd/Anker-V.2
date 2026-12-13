import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

export function unzip(path) {
  const b = readFileSync(path), out = {};
  let e = b.length - 22;
  while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Bukan ZIP: ' + path);
  let p = b.readUInt32LE(e + 16);
  for (let i = 0; i < b.readUInt16LE(e + 10); i++) {
    const method = b.readUInt16LE(p + 10), size = b.readUInt32LE(p + 20);
    const n = b.readUInt16LE(p + 28), local = b.readUInt32LE(p + 42);
    const name = b.toString('utf8', p + 46, p + 46 + n);
    const start = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const raw = b.subarray(start, start + size);
    out[name] = (method === 8 ? inflateRawSync(raw) : raw).toString('utf8');
    p += 46 + n + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return out;
}

export function parseCSV(text = '') {
  const rows = []; let row = [], f = '', q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c !== '"') f += c; else if (s[i + 1] === '"') { f += '"'; i++; } else q = false; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const head = (rows.shift() ?? []).map(h => h.trim());
  return rows.filter(r => r.some(Boolean)).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

export function toSeconds(t) {
  const m = /^(\d{1,2}):([0-5]\d):([0-5]\d)$/.exec((t ?? '').trim());
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
}

export function validate(g) {
  const issues = {}, add = (k, id) => { (issues[k] ??= { count: 0, examples: [] }).count++; if (issues[k].examples.length < 3) issues[k].examples.push(id); };
  const index = (rows, key) => { const m = new Map(); for (const r of rows) { if (!r[key]) add('id_kosong_' + key, ''); else if (m.has(r[key])) add('duplikat_' + key, r[key]); m.set(r[key], r); } return m; };
  const stops = index(g.stops ?? [], 'stop_id'), routes = index(g.routes ?? [], 'route_id'), trips = index(g.trips ?? [], 'trip_id');
  const services = new Set([...(g.calendar ?? []), ...(g.calendar_dates ?? [])].map(r => r.service_id));
  for (const s of g.stops ?? []) {
    if (!s.stop_name) add('stop_tanpa_nama', s.stop_id);
    if (s.parent_station && !stops.has(s.parent_station)) add('stop_induk_tidak_dikenal', s.stop_id);
    const la = Number(s.stop_lat), lo = Number(s.stop_lon);
    if (!(la > -7.2 && la < -5.8 && lo > 105.9 && lo < 107.6)) add('koordinat_di_luar_jabodetabek', s.stop_id);
  }
  for (const r of g.routes ?? []) if (!r.route_short_name && !r.route_long_name) add('rute_tanpa_nama', r.route_id);
  const fares = new Set((g.fare_attributes ?? []).map(f => f.fare_id));
  for (const f of g.fare_rules ?? []) if (!fares.has(f.fare_id)) add('fare_rule_tanpa_tarif', f.fare_id);
  for (const f of g.frequencies ?? []) {
    if (!trips.has(f.trip_id)) add('frekuensi_tanpa_trip', f.trip_id);
    if (toSeconds(f.start_time) === null || toSeconds(f.end_time) === null || !(+f.headway_secs > 0)) add('frekuensi_tidak_valid', f.trip_id);
  }
  for (const t of g.transfers ?? [])
    if (!stops.has(t.from_stop_id) || !stops.has(t.to_stop_id)) add('transfer_tanpa_halte', `${t.from_stop_id}->${t.to_stop_id}`);
  for (const t of g.trips ?? []) {
    if (!routes.has(t.route_id)) add('trip_tanpa_rute', t.trip_id);
    if (!services.has(t.service_id)) add('trip_tanpa_kalender', t.trip_id);
  }
  const byTrip = new Map();
  for (const st of g.stop_times ?? []) {
    if (!trips.has(st.trip_id)) add('stop_time_tanpa_trip', st.trip_id);
    if (!stops.has(st.stop_id)) add('stop_time_tanpa_halte', st.stop_id);
    if (!byTrip.has(st.trip_id)) byTrip.set(st.trip_id, []);
    byTrip.get(st.trip_id).push(st);
  }
  for (const [id, list] of byTrip) {
    list.sort((a, b) => a.stop_sequence - b.stop_sequence);
    let last = 0, seq = null;
    for (const st of list) {
      if (seq === +st.stop_sequence) add('urutan_halte_ganda', id);
      seq = +st.stop_sequence;
      for (const v of [st.arrival_time, st.departure_time]) {
        const x = toSeconds(v);
        if (x === null) add(v ? 'format_waktu_salah' : 'waktu_kosong', id);
        else { if (x < last) add('waktu_mundur', id); last = x; }
      }
    }
  }
  for (const id of trips.keys()) if (!byTrip.has(id)) add('trip_tanpa_stop_times', id);
  return { issues, byTrip };
}
