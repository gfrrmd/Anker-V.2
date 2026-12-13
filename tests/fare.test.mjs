import test from 'node:test';
import assert from 'node:assert';
import { journeyFare } from '../src/lib/fare.mjs';
const tj = { fare_attributes: [{ fare_id: 'F', price: '3500', transfers: '', transfer_duration: '10800' }], fare_rules: [{ fare_id: 'F', route_id: '' }] };
const ride = (route, dep = 0) => ({ mode: 'ride', route, from: 'a', to: 'b', dep });
test('transfer flat berurutan dihitung sekali', () => assert.equal(journeyFare([ride('tj:1'), ride('tj:2', 600)], { tj }, new Map()).max, 3500));
test('lewat batas waktu bayar lagi', () => assert.equal(journeyFare([ride('tj:1'), ride('tj:2', 20000)], { tj }, new Map()).max, 7000));
test('tanpa data tarif ditandai sebagian', () => assert.equal(journeyFare([ride('tj:1'), ride('krl:B')], { tj }, new Map()).complete, false));

import { krlFare, railDistanceKm } from '../src/lib/fare.mjs';
test('tarif KRL rumus jarak resmi', () => {
  assert.equal(krlFare(7), 3000);
  assert.equal(krlFare(25), 3000);
  assert.equal(krlFare(35), 4000);
  assert.equal(krlFare(44.1), 5000); // Manggarai-Bogor
  assert.equal(krlFare(53.6), 6000); // Jakarta Kota-Bogor, contoh resmi ±54 km
  assert.equal(krlFare(70.1), 8000); // Tanah Abang-Rangkasbitung
});
test('jarak rel mengikuti graf stasiun berurutan', () => {
  const g = new Map([['a', [['b', 10]]], ['b', [['a', 10], ['c', 20]]], ['c', [['b', 20]]]]);
  assert.equal(railDistanceKm('a', 'c', g), 30);
  assert.equal(railDistanceKm('a', 'x', g), null);
});
test('leg KRL bersambung dihitung sekali dari total jarak', () => {
  const g = new Map([['a', [['b', 20]]], ['b', [['a', 20], ['c', 20]]], ['c', [['b', 20]]]]);
  const legs = [{ mode: 'ride', route: 'krl:B', from: 'a', to: 'b', dep: 0 }, { mode: 'ride', route: 'krl:C', from: 'b', to: 'c', dep: 600 }];
  assert.deepEqual(journeyFare(legs, {}, new Map(), g), { min: 5000, max: 5000, complete: true });
});
