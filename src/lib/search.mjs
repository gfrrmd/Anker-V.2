const clean = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').trim();

// Awalan jenis tempat yang sering diketik pengguna ("stasiun sudirman",
// "halte blok m", "bus stop ...") dibuang dari query agar nama tempatnya
// tetap ketemu, termasuk pemberhentian Mikrotrans.
const PLACE_PREFIX = /^(stasiun|halte|bus stop|busstop)\s+/;
const cleanQuery = s => clean(s).replace(PLACE_PREFIX, '');

// jarak edit dengan huruf tertukar, dibandingkan terhadap awalan kata
function near(q, word, max) {
  if (Math.abs(word.length - q.length) > max && word.length < q.length) return false;
  let prev2, prev = Array.from({ length: word.length + 1 }, (_, j) => j);
  for (let i = 1; i <= q.length; i++) {
    const row = [i];
    for (let j = 1; j <= word.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (q[i - 1] === word[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && q[i - 1] === word[j - 2] && q[i - 2] === word[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    prev2 = prev; prev = row;
  }
  return Math.min(...prev.slice(Math.max(0, q.length - max))) <= max;
}

function scoreClean(q, t) {
  if (!q) return -1;
  if (t.includes(q)) return 0;
  const words = t.split(' ');
  return q.split(' ').every(p => words.some(w => w.includes(p) || (p.length >= 4 && near(p, w, p.length >= 7 ? 2 : 1)))) ? 1 : -1;
}

// skor: 0 cocok persis sebagian, 1 salah ketik, -1 tidak cocok
export function score(query, text) {
  return scoreClean(cleanQuery(query), clean(text));
}

// Teks bersih tiap item di-cache per objek agar pencarian per ketikan tidak
// membersihkan ulang ribuan nama. Item non-objek (string) tidak di-cache.
const prepared = new WeakMap();
function cleanOf(item, text) {
  if (!item || typeof item !== 'object') return clean(text(item));
  let byText = prepared.get(item);
  if (!byText) prepared.set(item, byText = new Map());
  const raw = text(item);
  if (!byText.has(raw)) byText.set(raw, clean(raw));
  return byText.get(raw);
}

export function search(items, query, text, limit = 30) {
  const q = cleanQuery(query);
  return items.map(x => [scoreClean(q, cleanOf(x, text)), x]).filter(r => r[0] >= 0).sort((a, b) => a[0] - b[0] || text(a[1]).length - text(b[1]).length).slice(0, limit).map(r => r[1]);
}
