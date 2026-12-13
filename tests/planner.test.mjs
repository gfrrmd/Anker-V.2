import test from 'node:test';
import assert from 'node:assert';
import { plan, walkGraph } from '../src/lib/planner.mjs';
const trip = (route, seq, extra = {}) => ({ route, shift: 0, stops: seq.map(([s, t]) => [s, t, t, 0]), frequencies: [], ...extra });
test('transfer lebih cepat dan opsi langsung tetap ada', () => {
  const r = plan([trip('slow', [['a', 100], ['c', 2000]]), trip('x', [['a', 100], ['b', 300]]), trip('y', [['b', 400], ['c', 600]])], new Map(), ['a'], ['c'], 0);
  assert.deepEqual(r.map(j => [j.transfers, j.arrival]), [[0, 2000], [1, 600]]);
});
test('sambungan jalan kaki', () => {
  const walks = walkGraph([{ id: 'b', lat: -6.2, lon: 106.8 }, { id: 'c', lat: -6.201, lon: 106.8 }, { id: 'z', lat: -6.3, lon: 106.8 }]);
  assert.equal(walks.get('z').length, 0);
  assert.equal(plan([trip('x', [['a', 100], ['b', 300]])], walks, ['a'], ['c'], 0)[0].legs[1].mode, 'walk');
});
test('headway: tunggu setengah interval', () => {
  const t = trip('bus', [['a', 0], ['b', 600]], { frequencies: [[0, 3600, 600]] });
  assert.equal(plan([t], new Map(), ['a'], ['b'], 1000)[0].arrival, 1900);
});
test('tidak turun di stop tanpa drop off', () => {
  const t = { route: 'x', shift: 0, frequencies: [], stops: [['a', 100, 100, 0, 0], ['b', 200, 200, 1, 1], ['c', 300, 300, 0, 0]] };
  assert.equal(plan([t], new Map(), ['a'], ['b'], 0).length, 0);
  assert.equal(plan([t], new Map(), ['a'], ['c'], 0)[0].arrival, 300);
});
test('asal dari lokasi menambah waktu jalan', () => {
  const r = plan([trip('x', [['a', 100], ['b', 300]]), trip('y', [['a', 500], ['b', 900]])], new Map(), [['a', 200]], ['b'], 0);
  assert.equal(r[0].arrival, 900); assert.equal(r[0].legs[0].from, 'me');
});

test('jalan kaki berantai digabung jadi satu leg', () => {
  // a -> b (naik), lalu jalan b -> c -> d; b-d langsung > 400 m
  const stops = [
    { id: 'b', lat: -6.2000, lon: 106.8 }, { id: 'c', lat: -6.2030, lon: 106.8 }, { id: 'd', lat: -6.2060, lon: 106.8 }];
  const walks = walkGraph(stops);
  assert.ok(!walks.get('b').some(e => e[0] === 'd'));
  const r = plan([trip('x', [['a', 100], ['b', 300]])], walks, ['a'], ['d'], 0);
  assert.equal(r.length, 1);
  assert.deepEqual(r[0].legs.map(l => l.mode), ['ride', 'walk']);
  assert.equal(r[0].legs[1].from, 'b'); assert.equal(r[0].legs[1].to, 'd');
});
test('sambungan resmi transfers.txt dipakai walau di atas 400 m', () => {
  const stops = [{ id: 'b', lat: -6.2000, lon: 106.8 }, { id: 'd', lat: -6.2100, lon: 106.8 }];
  const walks = walkGraph(stops, 400, [['b', 'd', 600]]);
  const r = plan([trip('x', [['a', 100], ['b', 300]])], walks, ['a'], ['d'], 0);
  assert.equal(r[0].legs[1].official, true);
  assert.equal(r[0].arrival, 900);
});
test('dailyTrips menyertakan layanan besok untuk berangkat larut malam', async () => {
  const { dailyTrips } = await import('../src/lib/planner.mjs');
  const cal = [{ service_id: 'd', monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '1', sunday: '1', start_date: '20260101', end_date: '20271231' }];
  const feed = { calendar: cal, calendar_dates: [], trips: [{ id: 't', service: 'd', route: 'r', stops: [['a', 18000, 18000, 0], ['b', 18600, 18600, 0]], frequencies: [] }] };
  const trips = dailyTrips([feed], '20261214', '20261213', '20261215');
  assert.deepEqual(trips.map(t => t.shift).sort((x, y) => x - y), [-86400, 0, 86400]);
  // berangkat 23.50, kereta besok 05.00 tetap ditemukan
  const r = plan(trips, new Map(), ['a'], ['b'], 23 * 3600 + 50 * 60);
  assert.equal(r[0].arrival, 86400 + 18600);
});
