// Okey kuralları: sunucu ve ekran aynı dosyayı kullanır. Taş: {id, c: renk 0-3, r: sayı 1-13} ya da sahte okey {id, f: 1}.
export const YER = 22, SIRA = 11; // ıstaka: 2 sıra, 11'er yer
export const RENK = ['kırmızı', 'siyah', 'mavi', 'sarı'];
export const taslar = () => [...Array.from({ length: 104 }, (_, i) => ({ id: i + 1, c: (i >> 1) % 4, r: Math.floor(i / 8) + 1 })), { id: 105, f: 1 }, { id: 106, f: 1 }];
export const okeyTasi = (g) => ({ c: g.c, r: (g.r % 13) + 1 }); // göstergenin bir büyüğü, 13'ten sonra 1
export const joker = (t, ok) => !t.f && t.c === ok.c && t.r === ok.r;
export const yuz = (t, ok) => (t.f ? ok : t); // sahte okey, okey taşının kendisi sayılır
export const ciftMi = (p, ok) => {
  if (p.length !== 2) return false;
  const [a, b] = p.filter((t) => !joker(t, ok)).map((t) => yuz(t, ok));
  return !a || !b || (a.c === b.c && a.r === b.r);
};
export function perMi(p, ok) {
  const n = p.length, t = p.filter((x) => !joker(x, ok)).map((x) => yuz(x, ok));
  if (n < 3 || n > 13 || !t.length) return false;
  if (n <= 4 && t.every((x) => x.r === t[0].r) && new Set(t.map((x) => x.c)).size === t.length) return true;
  if (t.some((x) => x.c !== t[0].c) || new Set(t.map((x) => x.r)).size !== t.length) return false;
  return [1, 14].some((as) => { const r = t.map((x) => (x.r === 1 ? as : x.r)); return Math.max(...r) - Math.min(...r) < n; }); // 12-13-1 olur, 13-1-2 olmaz
}
// Dizilmiş el bitmiş mi: {ok, cift} ya da {bad: [olmayan perlerin sırası]}
export function elKontrol(g, ok) {
  if (g.length === 7 && g.every((p) => ciftMi(p, ok))) return { ok: true, cift: true };
  const bad = g.map((p, i) => (perMi(p, ok) ? -1 : i)).filter((i) => i >= 0);
  return bad.length || !g.length ? { bad } : { ok: true, cift: false };
}
