// Pakai: node scripts/next.mjs <operator> "<nama stop>" [waktu ISO]
import { readFileSync, readdirSync } from 'node:fs';
import { nextDepartures } from '../src/lib/schedule.mjs';
const [op, name, when] = process.argv.slice(2), dir = `public/data/${op}`;
const load = p => JSON.parse(readFileSync(`${dir}/${p}`, 'utf8'));
const stops = load('stops.json').filter(s => s.name.toLowerCase() === name.toLowerCase());
const trips = readdirSync(dir + '/schedules').flatMap(f => load('schedules/' + f).map(t => ({ ...t, route: decodeURIComponent(f.slice(0, -5)) })));
const data = { trips, calendar: load('calendar.json'), calendar_dates: load('calendar_dates.json') };
console.log(`${op} ${name}: ${stops.length} stop`);
for (const d of nextDepartures(data, stops.map(s => s.id), when ? new Date(when) : new Date()))
  console.log(`  ${d.route} → ${d.headsign}${d.tripName && op === 'krl' ? ' (KA ' + d.tripName + ')' : ''}: ${d.type === "estimated" ? `±${d.minutes} mnt, headway ${Math.round(d.headway / 60)} mnt (estimasi)` : `${d.minutes} mnt (terjadwal)`}`);
