import test from 'node:test';
import assert from 'node:assert';
import { search } from '../src/lib/search.mjs';
const names = ['Manggarai', 'Mangga Besar', 'Bundaran HI', 'Blok M'];
const find = q => search(names, q, x => x);
test('salah ketik dan huruf tertukar', () => { assert.ok(find('mangarai').includes('Manggarai')); assert.ok(find('bundraan').includes('Bundaran HI')); });
test('cocok persis didahulukan', () => assert.equal(find('mangga b')[0], 'Mangga Besar'));
test('tidak cocok kosong', () => assert.deepEqual(find('xyzq'), []));

test('cache teks objek tidak mengubah hasil', () => {
  const items = [{ name: 'Manggarai', op: 'KRL' }, { name: 'Blok M', op: 'Transjakarta' }];
  const text = x => `${x.name} ${x.op}`;
  assert.equal(search(items, 'krl manggarai', text)[0].name, 'Manggarai');
  assert.equal(search(items, 'krl manggarai', text)[0].name, 'Manggarai'); // panggilan kedua memakai cache
  assert.equal(search(items, 'blok', x => x.name)[0].name, 'Blok M');
});

test('awalan stasiun/halte/bus stop dikenali', () => {
  const items = [{ name: 'Sudirman', op: 'KRL' }, { name: 'Kejaksaan Agung', op: 'Transjakarta' }];
  const text = s => `${s.name} ${s.op}`;
  assert.equal(search(items, 'stasiun sudirman', text)[0].name, 'Sudirman');
  assert.equal(search(items, 'halte kejaksaan agung', text)[0].name, 'Kejaksaan Agung');
  assert.equal(search(items, 'bus stop kejaksaan', text)[0].name, 'Kejaksaan Agung');
  assert.equal(search(items, 'sudirman', text)[0].name, 'Sudirman');
});
