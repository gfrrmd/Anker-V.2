import test from 'node:test';
import assert from 'node:assert';
import { parseCSV, toSeconds, validate } from '../src/lib/gtfs.mjs';
test('CSV berkutip, CRLF, BOM', () => assert.deepEqual(parseCSV('\uFEFFa,b\r\n"x, ""y""",é\r\n'), [{ a: 'x, "y"', b: 'é' }]));
test('waktu lewat tengah malam', () => { assert.equal(toSeconds('24:04:00'), 86640); assert.equal(toSeconds('5:99:00'), null); });
test('referensi rusak terdeteksi', () => {
  const { issues } = validate({ stops: [], routes: [], trips: [{ trip_id: 't', route_id: 'r', service_id: 's' }], calendar: [], calendar_dates: [], stop_times: [] });
  assert.ok(issues.trip_tanpa_rute && issues.trip_tanpa_kalender && issues.trip_tanpa_stop_times);
});

test('referensi fare/frekuensi/transfer/induk rusak terdeteksi', () => {
  const { issues } = validate({
    stops: [{ stop_id: 'a', stop_name: 'A', stop_lat: '-6.2', stop_lon: '106.8', parent_station: 'hilang' }],
    routes: [{ route_id: 'r' }], trips: [], calendar: [], calendar_dates: [], stop_times: [],
    fare_attributes: [], fare_rules: [{ fare_id: 'F' }],
    frequencies: [{ trip_id: 'x', start_time: 'salah', end_time: '06:00:00', headway_secs: '0' }],
    transfers: [{ from_stop_id: 'a', to_stop_id: 'z' }] });
  for (const k of ['stop_induk_tidak_dikenal', 'rute_tanpa_nama', 'fare_rule_tanpa_tarif', 'frekuensi_tanpa_trip', 'frekuensi_tidak_valid', 'transfer_tanpa_halte'])
    assert.ok(issues[k], k);
});
test('validate tahan tabel opsional yang tidak ada', () => {
  assert.deepEqual(validate({}).issues, {});
});
