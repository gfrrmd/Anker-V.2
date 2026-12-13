// Pakai: node scripts/plan.mjs "<asal>" "<tujuan>" [YYYY-MM-DD] [HH:MM]
import { readFileSync, readdirSync } from 'node:fs';
import { plan, walkGraph, dailyTrips } from '../src/lib/planner.mjs';
const [a, b, day = '2026-12-14', hm = '07:00'] = process.argv.slice(2);
const json = p => JSON.parse(readFileSync('public/data/' + p, 'utf8'));
const stops = [], feeds = [];
for (const { operator: op } of json('manifest.json')) {
  stops.push(...json(op + '/stops.json'));
  feeds.push({ op, calendar: json(op + '/calendar.json'), calendar_dates: json(op + '/calendar_dates.json'), transfers: json(op + '/transfers.json'),
    trips: readdirSync(`public/data/${op}/schedules`).flatMap(f => json(`${op}/schedules/${f}`).map(t => ({ ...t, route: `${op}:${decodeURIComponent(f.slice(0, -5))}` }))) });
}
const ymd = d => d.toISOString().slice(0, 10).replaceAll('-', ''), date = new Date(day + 'T00:00:00Z');
const find = n => stops.filter(s => s.name.toLowerCase() === n.toLowerCase()).map(s => s.id);
const names = new Map(stops.map(s => [s.id, s.name]));
const clock = s => new Date(Math.round(s) * 1000).toISOString().slice(11, 16);
const [h, m] = hm.split(':');
const official = feeds.flatMap(f => f.transfers.filter(t => t.transfer_type !== '3').map(t => [`${f.op}:${t.from_stop_id}`, `${f.op}:${t.to_stop_id}`, t.min_transfer_time ? +t.min_transfer_time : null]));
const out = plan(dailyTrips(feeds, ymd(date), ymd(new Date(date - 86400e3)), ymd(new Date(+date + 86400e3))), walkGraph(stops, 400, official), find(a), find(b), h * 3600 + m * 60);
console.log(`\n${a} -> ${b} (${find(a).length}/${find(b).length} stop)`);
if (!out.length) console.log('  Tidak ditemukan rute.');
for (const r of out.slice(-2)) {
  console.log(` ${Math.round(r.duration / 60)} mnt, tiba ${clock(r.arrival)}, ${r.transfers} transfer`);
  for (const l of r.legs) console.log(`   ${clock(l.dep)}-${clock(l.arr)} ${l.mode === 'walk' ? 'jalan kaki' + (l.official ? ' (resmi)' : '') : l.route}${l.estimated ? ' (est)' : ''}: ${names.get(l.from)} -> ${names.get(l.to)}`);
}
