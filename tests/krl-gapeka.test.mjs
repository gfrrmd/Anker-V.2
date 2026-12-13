import test from 'node:test';
import assert from 'node:assert';
import { unzip, parseCSV } from '../src/lib/gtfs.mjs';

// Jadwal KRL Gapeka 2026 edisi 7 Desember 2026 di GTFS sumber:
// 5 perjalanan tambahan Bogor hanya hari kerja + 3 perpanjangan Cikarang.
const files = unzip('data/sources/GTFS_KRL_Gapeka_2026.zip');
const trips = parseCSV(files['trips.txt']);
const stopTimes = parseCSV(files['stop_times.txt']);
const calendar = parseCSV(files['calendar.txt']);
const byId = new Map(trips.map(t => [t.trip_id, t]));
const stopsOf = id => stopTimes.filter(s => s.trip_id === id)
  .sort((a, b) => +a.stop_sequence - +b.stop_sequence);

test('feed KRL edisi 7 Desember 2026', () => {
  assert.equal(parseCSV(files['feed_info.txt'])[0].feed_version, 'gapeka-2026-7des2026');
});

test('KA 1462A Jakarta Kota 17.28 ke Bogor 18.53 hanya hari kerja', () => {
  const t = byId.get('1462A');
  assert.ok(t, '1462A ada');
  assert.equal(t.service_id, 'HARI_KERJA');
  const cal = calendar.find(c => c.service_id === 'HARI_KERJA');
  assert.deepEqual([cal.monday, cal.friday, cal.saturday, cal.sunday], ['1', '1', '0', '0']);
  const s = stopsOf('1462A');
  assert.deepEqual([s[0].stop_id, s[0].departure_time], ['JAKK', '17:28:00']);
  assert.deepEqual([s.at(-1).stop_id, s.at(-1).arrival_time], ['BOO', '18:53:00']);
});

test('5 perjalanan tambahan Bogor hari kerja', () => {
  for (const id of ['1047A', '1461A', '1462A', '1046A', '1045A'])
    assert.equal(byId.get(id)?.service_id, 'HARI_KERJA', id);
  const s = stopsOf('1045A');
  assert.deepEqual([s.at(-1).stop_id, s.at(-1).arrival_time], ['TEB', '21:23:00']);
});

test('perpanjangan Cikarang sampai Cikarang/Kampung Bandan setiap hari', () => {
  for (const [id, from, dep, to, arr] of [
    ['6058A', 'KPB', '17:35:00', 'CKR', '18:55:00'],
    ['5200A', 'AK', '18:02:00', 'CKR', '19:13:00'],
    ['6075A', 'CKR', '19:02:00', 'KPB', '20:30:00']]) {
    assert.equal(byId.get(id)?.service_id, 'SETIAP_HARI', id);
    const s = stopsOf(id);
    assert.deepEqual([s[0].stop_id, s[0].departure_time], [from, dep], id);
    assert.deepEqual([s.at(-1).stop_id, s.at(-1).arrival_time], [to, arr], id);
  }
  // feeder lama yang diperpanjang sudah tidak ada
  assert.ok(!byId.has('5758') && !byId.has('5760'));
  // 6075A lewat Pasar Senen, Bekasi 19.42
  const s = stopsOf('6075A');
  assert.equal(s.find(x => x.stop_id === 'BKS').departure_time, '19:42:00');
  assert.ok(s.some(x => x.stop_id === 'PSE'));
});

test('penanda lama tetap: KA 1100 Depok 03.52, terakhir Jakarta Kota-Nambo 21.15', () => {
  assert.equal(stopsOf('1100')[0].departure_time, '03:52:00');
  const nambo = trips.filter(t => t.trip_headsign === 'Nambo')
    .map(t => stopsOf(t.trip_id)).filter(s => s[0].stop_id === 'JAKK')
    .map(s => s[0].departure_time).sort();
  assert.equal(nambo.at(-1), '21:15:00');
});
