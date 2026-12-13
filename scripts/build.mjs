import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync } from 'node:fs';
import { unzip, parseCSV, validate, toSeconds } from '../src/lib/gtfs.mjs';
const FEEDS = [
  ['tj', 'file_gtfs.zip', 'resmi (diunduh pengguna)'], ['krl', 'GTFS_KRL_Gapeka_2026.zip', 'olahan pihak ketiga'],
  ['mrt', 'mrt-jakarta.zip', 'komunitas'], ['lrtj', 'lrt-jakarta.zip', 'komunitas'], ['lrtjbd', 'lrt-jabodebek.zip', 'komunitas']];
// Tabel GTFS yang diparsing bila ada di feed; file opsional yang tidak ada
// menghasilkan array kosong, bukan kegagalan build.
const TABLES = ['agency','routes','stops','trips','stop_times','calendar','calendar_dates','frequencies','transfers',
  'fare_attributes','fare_rules','fare_products','fare_leg_rules','fare_transfer_rules','pathways','levels','attributions','feed_info'];
const save = (p, d) => writeFileSync(p, JSON.stringify(d));
const num = v => v === '' || v == null || Number.isNaN(+v) ? null : +v;
const generated = new Date().toISOString(), manifest = [];

// Parse dan validasi semua feed dulu; output lama hanya dibersihkan setelah
// seluruh sumber terbukti bisa dibaca, agar build gagal tidak menghapus data.
const parsed = FEEDS.map(([op, file, source]) => {
  const files = unzip('data/sources/' + file);
  const g = Object.fromEntries(TABLES.map(t => [t, parseCSV(files[t + '.txt'])]));
  // shapes.txt besar dan belum dipakai UI: catat keberadaan/jumlah barisnya saja
  const tables = TABLES.filter(t => files[t + '.txt'] !== undefined);
  if (files['shapes.txt'] !== undefined) tables.push('shapes');
  return { op, file, source, g, tables, shapes: files['shapes.txt'] ? files['shapes.txt'].split('\n').filter(Boolean).length - 1 : 0, ...validate(g) };
});

rmSync('public/data', { recursive: true, force: true });
mkdirSync('public/data', { recursive: true });
for (const { op, file, source, g, tables, shapes, issues, byTrip } of parsed) {
  const dir = `public/data/${op}`; mkdirSync(dir + '/schedules', { recursive: true });
  const id = x => `${op}:${x}`;
  save(dir + '/stops.json', g.stops.map(s => ({ id: id(s.stop_id), name: s.stop_name, code: s.stop_code || null,
    desc: s.stop_desc || null, zone: s.zone_id || null, lat: +s.stop_lat, lon: +s.stop_lon,
    type: num(s.location_type), wheelchair: num(s.wheelchair_boarding), platform: s.platform_code || null,
    parent: s.parent_station ? id(s.parent_station) : null })));
  save(dir + '/routes.json', g.routes.map(r => ({ id: id(r.route_id), code: r.route_short_name, name: r.route_long_name,
    category: r.route_desc || null, color: r.route_color || null, textColor: r.route_text_color || null,
    type: num(r.route_type), url: r.route_url || null })));
  const freq = Map.groupBy(g.frequencies, f => f.trip_id), byRoute = Map.groupBy(g.trips, t => t.route_id);
  for (const [route, trips] of byRoute) save(`${dir}/schedules/${encodeURIComponent(route)}.json`, trips.map(t => ({
    id: id(t.trip_id), service: t.service_id, headsign: t.trip_headsign, name: t.trip_short_name || null, direction: t.direction_id,
    stops: (byTrip.get(t.trip_id) ?? []).map(s => [id(s.stop_id), toSeconds(s.arrival_time), toSeconds(s.departure_time), s.pickup_type === '1' ? 1 : 0, s.drop_off_type === '1' ? 1 : 0]),
    frequencies: (freq.get(t.trip_id) ?? []).map(f => [toSeconds(f.start_time), toSeconds(f.end_time), +f.headway_secs, +f.exact_times || 0]) })));
  save(dir + '/trips.json', [...byRoute.keys()].flatMap(r => JSON.parse(readFileSync(`${dir}/schedules/${encodeURIComponent(r)}.json`)).map(t => ({ ...t, route: id(r) }))));
  for (const t of ['calendar','calendar_dates','transfers','fare_attributes','fare_rules']) save(`${dir}/${t}.json`, g[t]);
  const categories = {}; for (const r of g.routes) if (r.route_desc) categories[r.route_desc] = (categories[r.route_desc] ?? 0) + 1;
  const agency = g.agency[0] ?? {}, info = g.feed_info[0] ?? {};
  manifest.push({ operator: op, source, file, generated, version: info.feed_version || null,
    agency: { name: agency.agency_name || null, url: agency.agency_url || null, phone: agency.agency_phone || null },
    publisher: info.feed_publisher_name || null, publisherUrl: info.feed_publisher_url || null,
    validFrom: g.calendar.map(c => c.start_date).sort()[0], validTo: g.calendar.map(c => c.end_date).sort().at(-1),
    counts: { ...Object.fromEntries(['routes','stops','trips','stop_times','frequencies','transfers','fare_rules'].map(t => [t, g[t].length])), shapes },
    tables, categories, issues });
}
save('public/data/manifest.json', manifest);
console.log(JSON.stringify(manifest.map(({ generated, file, ...m }) => m)));
// gtfs.mjs hanya dipakai build (node:fs/zlib), tidak disalin ke browser
rmSync('public/lib', { recursive: true, force: true });
cpSync('src/lib', 'public/lib', { recursive: true, filter: src => !src.endsWith('gtfs.mjs') });
