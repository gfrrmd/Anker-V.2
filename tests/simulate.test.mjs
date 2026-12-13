import test from 'node:test';
import assert from 'node:assert';
import { positions } from '../src/lib/simulate.mjs';
const cal = [{ service_id: 'd', monday: '1', start_date: '20260101', end_date: '20271231' }];
const trip = { service: 'd', frequencies: [], stops: [['a', 25200, 25200], ['b', 25800, 25800]] };
test('bus di tengah segmen', () => assert.equal(positions([trip], cal, [], new Date('2026-12-14T07:05:00+07:00'))[0].progress, 0.5));
test('di luar jam layanan kosong', () => assert.equal(positions([trip], cal, [], new Date('2026-12-14T09:00:00+07:00')).length, 0));
