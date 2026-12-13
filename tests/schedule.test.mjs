import test from 'node:test';
import assert from 'node:assert';
import { activeServices, nextDepartures } from '../src/lib/schedule.mjs';
const cal = [{ service_id: 'w', monday:'1', tuesday:'1', wednesday:'1', thursday:'1', friday:'1', saturday:'0', sunday:'0', start_date:'20260101', end_date:'20271231' }];
const trip = (dep, frequencies = []) => ({ trips: [{ id: 't', service: 'w', stops: [['a', dep, dep, 0], ['b', dep + 600, dep + 600, 0]], frequencies }], calendar: cal, calendar_dates: [] });
const at = s => new Date(s + '+07:00');
test('pengecualian libur', () => assert.equal(activeServices(cal, [{ service_id:'w', date:'20261225', exception_type:'2' }], '20261225').size, 0));
test('lewat tengah malam memakai hari layanan kemarin', () => assert.equal(nextDepartures(trip(87000), ['a'], at('2026-12-19T00:00:00'))[0].minutes, 10));
test('headway diberi label estimasi', () => {
  const r = nextDepartures(trip(0, [[18000, 21600, 600, 0]]), ['a'], at('2026-12-14T05:05:00'));
  assert.deepEqual(r.map(d => d.minutes), [5, 15, 25, 35]); assert.equal(r[0].type, 'estimated');
});
test('stop terakhir bukan keberangkatan', () => assert.equal(nextDepartures(trip(3600), ['b'], at('2026-12-14T00:00:00')).length, 0));

test('dayRange: pertama dan terakhir hari layanan', async () => {
  const { dayRange } = await import('../src/lib/schedule.mjs');
  const data = { trips: [
    { id: '1', service: 'w', stops: [['a', 18000, 18000, 0], ['b', 18600, 18600, 0]], frequencies: [] },
    { id: '2', service: 'w', stops: [['a', 82800, 82800, 0], ['b', 83400, 83400, 0]], frequencies: [] }],
    calendar: cal, calendar_dates: [] };
  assert.deepEqual(dayRange(data, ['a'], '20261214'), { first: 18000, last: 82800, count: 2 });
  assert.equal(dayRange(data, ['a'], '20261213'), null); // Minggu: layanan hari kerja mati
});
test('nama trip (nomor KA) diteruskan ke keberangkatan', () => {
  const data = trip(36000); data.trips[0].name = '1000'; data.trips[0].route = 'krl:BOGOR'; data.trips[0].headsign = 'Bogor';
  assert.equal(nextDepartures(data, ['a'], at('2026-12-14T09:00:00'))[0].tripName, '1000');
});
