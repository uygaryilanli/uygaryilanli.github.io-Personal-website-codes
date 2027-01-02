// Tavla kuralları: sunucu ve ekran aynı dosyayı kullanır.
// b: 24 hane. Artı sayılar 0. oyuncunun, eksi sayılar 1. oyuncunun pulları. Herkes haneleri kendi gözünden sayar:
// 0-5 kendi evi, 23 en uzak hane, 24 kırık pulların beklediği yer, -1 toplanan pullar.
export const hane = (o, r) => (o ? 23 - r : r);
export const say = (g, o, r) => { const v = g.b[hane(o, r)]; return o ? -v : v; }; // artı: benim, eksi: rakibin
export const kopya = (g) => ({ b: [...g.b], kir: [...g.kir], top: [...g.top] });
export function dizilis() {
  const b = Array(24).fill(0);
  for (const [r, n] of [[23, 2], [12, 5], [7, 3], [5, 5]]) { b[r] += n; b[23 - r] -= n; }
  return { b, kir: [0, 0], top: [0, 0] };
}
const enUzak = (g, o) => { if (g.kir[o]) return 24; for (let r = 23; r >= 0; r--) if (say(g, o, r) > 0) return r; return -1; };
// Bu pul bu zarla gidebilir mi? (yalnızca yerine bakar, zar kullanma zorunluluğuna bakmaz)
export function olur(g, o, f, d) {
  if (f === 24 ? !g.kir[o] : g.kir[o] || say(g, o, f) <= 0) return false;
  const t = f - d;
  if (t >= 0) return say(g, o, t) >= -1;
  const u = enUzak(g, o);
  return u <= 5 && (t === -1 || f === u);
}
export function oyna(g, o, f, d) { // yeni tahtayı ve kırılan pulu döndürür
  const y = kopya(g), s = o ? -1 : 1, t = f - d;
  if (f === 24) y.kir[o]--; else y.b[hane(o, f)] -= s;
  let kirdi = false;
  if (t < 0) y.top[o]++;
  else { const h = hane(o, t); if (y.b[h] === -s) { y.b[h] = 0; y.kir[1 - o]++; kirdi = true; } y.b[h] += s; }
  return { g: y, kirdi };
}
function enCok(g, o, zar) { // kalan zarların en çok kaçı oynanabilir
  let m = 0;
  for (const d of new Set(zar)) {
    const kal = [...zar]; kal.splice(kal.indexOf(d), 1);
    for (let f = 24; f >= 0; f--) if (olur(g, o, f, d)) { m = Math.max(m, 1 + (kal.length ? enCok(oyna(g, o, f, d).g, o, kal) : 0)); if (m === zar.length) return m; }
  }
  return m;
}
// İki zar da oynanabiliyorsa ikisi de oynanmalı; yalnızca biri oynanabiliyorsa büyük olan oynanır
export function izinli(g, o, zar) {
  if (!zar.length) return [];
  const m = enCok(g, o, zar), l = [];
  if (!m) return l;
  for (const d of new Set(zar)) {
    const kal = [...zar]; kal.splice(kal.indexOf(d), 1);
    for (let f = 24; f >= 0; f--) if (olur(g, o, f, d) && (m === 1 || 1 + enCok(oyna(g, o, f, d).g, o, kal) >= m)) l.push([f, d]);
  }
  if (m === 1 && zar.length === 2 && zar[0] !== zar[1]) { const b = Math.max(...l.map((x) => x[1])); return l.filter((x) => x[1] === b); }
  return l;
}
