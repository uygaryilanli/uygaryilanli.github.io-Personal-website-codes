// Papaz kimde kaldı ekranı. Rakiplerin kartları buraya hiç gelmez; kapalı kartlar yalnızca sayıdan çizilir.
const el = (c, tag = 'div', t) => { const e = document.createElement(tag); e.className = c; if (t != null) e.textContent = t; return e; };
const NS = 'http://www.w3.org/2000/svg';
export const SEKIL = [
  'M50 6C38 30 10 42 10 64c0 20 24 26 35 11-1 10-5 15-12 19h34c-7-4-11-9-12-19 11 15 35 9 35-11C90 42 62 30 50 6z',
  'M50 92C20 66 8 50 8 32 8 8 40 4 50 28 60 4 92 8 92 32c0 18-12 34-42 60z',
  'M50 4 86 50 50 96 14 50z',
  'M50 6a21 21 0 0 0-18 32 21 21 0 1 0 13 34c-1 11-5 17-12 22h34c-7-5-11-11-12-22a21 21 0 1 0 13-34A21 21 0 0 0 50 6z',
];
export const TAC = 'M8 30l22 22L50 14l20 38 22-22-9 50H17zM17 86h66v9H17z';
export const svg = (d) => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
export const AD = ['', 'as', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'vale', 'kız', 'papaz'];
export const RENK = ['maça', 'kupa', 'karo', 'sinek'];
export const YAZI = (r) => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[r] || String(r);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const sakin = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

function yuz(c, tag = 'div') {
  const e = el('kart ' + (c.r === 13 ? 'papazk' : c.s === 1 || c.s === 2 ? 'al' : 'kara'), tag);
  e.append(el('', 'b', YAZI(c.r)), svg(c.r === 13 ? TAC : SEKIL[c.s]));
  e.setAttribute('aria-label', RENK[c.s] + ' ' + AD[c.r]);
  if (tag === 'button') e.type = 'button';
  return e;
}
const sirt = (o, tag = 'div') => { const e = el('kart sirt p' + o, tag); if (tag === 'button') e.type = 'button'; e.append(svg(TAC)); return e; };

export function papaz({ root, hand, act, send, ses, buzz, done, toast }) {
  let S = null, queue = [], busy = false, ver = 0, seen = 0, asked = 0, sel = null, ilk = null, sira = [], atilan = new Set();
  const baslik = el('pz-ad', 'p'), fan = el('pz-fan'), yigin = el('pz-yigin'), say = el('pz-say', 'p'), sira_ = el('pz-orta');
  const yerler = ['', 'sag', 'ust', 'sol'].map((c) => c && el('pz-kisi ' + c)); // herkes masanın etrafında: kartlar oturduğu yere gider
  sira_.append(yerler[3], yigin, yerler[1]); root.append(yerler[2], baslik, fan, sira_, say);
  const konum = (i) => { const k = S.players.length, d = (i - mi() + k) % k; return k === 2 ? 1 : k === 3 && d === 2 ? 3 : d; };
  const yerOf = (i) => (i === mi() ? hand : yerler[konum(i)]);
  const mi = () => S.players.findIndex((p) => p.id === S.me);
  const mine = () => !!S && S.phase === 'play' && !S.ayik && S.turn === S.me && !busy && !asked;
  const es = (c) => S.rack.find((x) => x.r === c.r && x.id !== c.id && !atilan.has(x.id));
  const isim = (i) => S.players[i]?.name || '?';
  // Ortada kimin kartları duruyor: çekilecek kişi; o bensem çeken kişi
  const gosterilen = () => {
    if (S.ayik || S.phase !== 'play') return -1;
    const me = mi(), t = S.players.findIndex((p) => p.id === S.turn), f = S.players.findIndex((p) => p.id === S.from);
    return f >= 0 && f !== me ? f : t !== me ? t : -1;
  };
  function draw() {
    const me = mi(), g = gosterilen(), cek = mine() && !S.es;
    if (!cek) sel = null;
    const n = g < 0 ? 0 : S.players[g].tiles;
    const key = g + ':' + n;
    if (fan.dataset.k !== key) {
      fan.dataset.k = key;
      const row = n > 7 ? Math.ceil(n / 2) : n;
      fan.style.setProperty('--k', Math.max(row, 5));
      fan.replaceChildren(...Array.from({ length: n }, (_, i) => {
        const b = sirt(g, 'button'), r = i < row ? i : i - row, m = i < row ? row : n - row, x = r - (m - 1) / 2;
        b._i = i; b.style.setProperty('--r', x * (18 / Math.max(m, 3)) + 'deg'); b.style.setProperty('--y', x * x * (14 / Math.max(m, 3)) + 'px');
        b.style.gridRow = i < row ? 1 : 2; b.style.gridColumn = `${(i < row ? 0 : row - m) + r * 2 + 1} / span 2`;
        b.setAttribute('aria-label', (i + 1) + '. kapalı kart');
        return b;
      }));
    }
    fan.classList.toggle('acik', cek);
    [...fan.children].forEach((b, i) => { b.disabled = !cek; b.classList.toggle('secili', i === sel); });
    root.classList.toggle('dort', S.players.length === 4);
    for (const y of yerler.slice(1)) y.replaceChildren();
    S.players.forEach((p, i) => {
      if (i === me) return; const y = yerler[konum(i)];
      y.className = 'pz-kisi ' + ['', 'sag', 'ust', 'sol'][konum(i)] + ' p' + i + (S.phase === 'play' && !S.ayik && S.turn === p.id ? ' turn' : '');
      y.append(el('', 'b', p.name), el('', 'small', p.tiles ? p.tiles + ' kart' : 'kurtuldu'));
    });
    const bana = S.from === S.me;
    yigin.replaceChildren(...(S.pile.length ? S.pile.map((c) => yuz(c)) : [el('kart yer'), el('kart yer')]));
    say.textContent = S.piles ? S.piles + ' çift yerde' : '';
    // elim: dağıtıldığı sırada durur, yeni kart sona gelir. Çiftleri bulmak oyuncunun işi
    sira = [...sira.filter((id) => S.rack.some((c) => c.id === id)), ...S.rack.map((c) => c.id).filter((id) => !sira.includes(id))];
    const el1 = sira.map((id) => S.rack.find((c) => c.id === id)).filter((c) => !atilan.has(c.id)), sat = el1.length > 16 ? 9 : el1.length > 14 ? 8 : 7;
    hand.style.setProperty('--k', sat);
    const cift = S.ayik ? el1.filter((c) => es(c)).length : 0, sec = S.phase === 'play' && (S.ayik ? cift > 0 : mine() && !!S.es);
    if (!sec || !el1.some((c) => c.id === ilk)) ilk = null;
    hand.replaceChildren(...el1.map((c) => {
      const b = yuz(c, 'button');
      b._c = c; b.disabled = !sec; b.classList.toggle('secili', c.id === ilk); b.setAttribute('aria-pressed', c.id === ilk);
      return b;
    }));
    if (!el1.length) hand.append(el('pz-bos', 'p', S.phase === 'play' ? 'Kartın bitti, kurtuldun!' : ''));
    baslik.textContent = S.phase === 'over' ? '' : S.ayik ? (cift ? 'Çiftlerini bul: aynı iki kartı seç' : 'Çiftin kalmadı') : g < 0 ? '' : bana ? isim(g) + ' senden kart çekiyor' : isim(g) + ': ' + n + ' kart';
    act.hidden = S.phase !== 'play';
    act.disabled = S.ayik || !mine() || !!S.es || sel == null;
    act.textContent = sec ? (ilk == null ? 'Çiftin ilk kartını seç' : 'Şimdi eşini seç') : S.ayik ? 'Diğerleri bekleniyor' : !S.rack.length ? 'Oyunu izliyorsun' : !mine() ? (S.turn === S.me ? 'Bekle…' : 'Sıranı bekle') : sel == null ? 'Bir kart seç' : 'Bu kartı çek';
  }
  // Uçan kart: bir kopya iki yer arasında kayar, arkada asıl ekran bekler
  async function uc(kart, a, b, { don, ms = 430 } = {}) {
    if (!a || !b || sakin()) return;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), w = Math.min(64, Math.max(40, A.width > 90 ? 48 : A.width));
    kart.classList.add('ucan'); kart.style.width = w + 'px'; document.body.append(kart);
    const at = (R, e) => `translate(${R.x + R.width / 2 - w / 2}px,${R.y + R.height / 2 - w * 0.7}px) ${e}`;
    const X = { width: 0, height: 0, x: (A.x + A.width / 2 + B.x + B.width / 2) / 2, y: (A.y + A.height / 2 + B.y + B.height / 2) / 2 - 26 };
    try { await kart.animate([{ transform: at(A, 'scale(1)') }, { transform: at(X, don ? 'scale(1.5) rotateY(90deg)' : 'scale(1.25) rotate(6deg)') }], { duration: ms / 2, easing: 'ease-out', fill: 'forwards' }).finished; } catch {}
    if (don) { const y = yuz(don); y.classList.add('ucan'); y.style.width = w + 'px'; y.style.transform = at(X, 'scale(1.5)'); kart.replaceWith(y); kart = y; try { await y.animate([{ transform: at(X, 'scale(1.5) rotateY(-90deg)') }, { transform: at(X, 'scale(1.5)') }], { duration: 170, fill: 'forwards' }).finished; } catch {} await wait(don.r === 13 ? 750 : 380); }
    try { await kart.animate([{ transform: at(X, don ? 'scale(1.5)' : 'scale(1.25) rotate(6deg)') }, { transform: at(B, 'scale(1)') }], { duration: ms / 2, easing: 'ease-in', fill: 'forwards' }).finished; } catch {}
    kart.remove();
  }
  async function play(e, s, v) {
    const me = mi();
    if (e.t === 'cek') {
      const g = gosterilen(), src = e.v === me ? [...hand.children].find((b) => b._c?.id === e.card?.id) : g === e.v ? fan.children[e.i] : yerOf(e.v);
      if (src && e.v === me) { src.classList.add('secili'); await wait(260); if (v !== ver) return; }
      if (src && src !== yerOf(e.v)) src.style.visibility = 'hidden';
      ses('kart');
      const kart = e.v === me && e.card ? yuz(e.card) : sirt(e.v);
      await uc(kart, src, yerOf(e.o), { don: e.o === me ? e.card : null });
      if (v !== ver) return;
      if (e.card?.r === 13) {
        if (e.o === me) { ses('yanlis'); buzz([70, 60, 120]); toast('Eyvah, papaz sana geldi!'); } else { ses('kabul'); toast('Papazdan kurtuldun!'); }
      }
      return;
    }
    const src = e.o === me ? [...hand.children].filter((b) => e.cards.some((c) => c.id === b._c?.id)) : [];
    for (const b of src) b.style.visibility = 'hidden';
    ses('kart');
    await Promise.all(e.cards.map((c, i) => uc(yuz(c), src[i] || yerOf(e.o), yigin, { ms: 380 + i * 60 })));
  }
  async function loop() {
    busy = true; const v = ver;
    while (queue.length) {
      const s = queue.shift();
      if (s.ev && s.ev.k !== seen) { const art = s.ev.k > seen; seen = s.ev.k; if (art && !document.hidden && queue.length < 4) await play(s.ev, s, v); if (v !== ver) return; }
      const was = S; S = s; busy = queue.length > 0;
      for (const id of atilan) if (!s.rack.some((c) => c.id === id)) atilan.delete(id);
      draw(); done(s, was);
    }
    busy = false;
  }
  const ask = (o) => { if (!send({ ...o, n: S.n })) return; const t = asked = Date.now(); buzz(8); draw(); setTimeout(() => { if (asked === t) { asked = 0; draw(); } }, 7000); };
  const cek = () => { if (mine() && !S.es && sel != null) ask({ t: 'draw', i: sel }); };
  act.onclick = () => { if (!S || S.phase !== 'play') return; cek(); };
  fan.onclick = (e) => { // araya dokunulursa en yakın kart seçilir
    if (!mine() || S.es) return;
    let best = e.target.closest?.('.kart'), d = 1e9;
    if (!best) for (const b of fan.children) { const r = b.getBoundingClientRect(), x = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY); if (x < d && x < r.height) { d = x; best = b; } }
    if (!best) return;
    if (best._i === sel) return cek();
    sel = best._i; buzz(8); ses('koy'); draw();
  };
  hand.onclick = (e) => {
    const c = e.target.closest?.('.kart')?._c;
    if (!c || !S || S.phase !== 'play') return;
    if (!S.ayik && !(mine() && S.es)) return;
    if (ilk == null || ilk === c.id) { ilk = ilk == null ? c.id : null; buzz(8); ses('koy'); return draw(); }
    const d = S.rack.find((x) => x.id === ilk);
    if (d.r !== c.r) { // eş değil: iki kart sallanır, seçim sıfırlanır
      ilk = null; draw(); ses('yanlis'); buzz([40, 40, 40]);
      for (const b of hand.children) if (b._c === c || b._c === d) b.classList.add('olmaz');
      return;
    }
    ilk = null;
    if (!S.ayik) return ask({ t: 'pair', ids: [d.id, c.id] });
    if (!send({ t: 'pair', ids: [c.id, d.id] })) return;
    const A = [...hand.children].filter((b) => b._c === c || b._c === d);
    buzz(8); ses('kart'); for (const b of A) uc(yuz(b._c), b, yigin);
    atilan.add(c.id); atilan.add(d.id); draw();
    setTimeout(() => { if (atilan.delete(c.id) | atilan.delete(d.id)) S && draw(); }, 7000);
  };
  return {
    busy: () => busy,
    show(s, fresh) {
      asked = 0;
      if (fresh || !S) { ver++; queue = []; busy = false; atilan.clear(); sel = ilk = null; sira = []; seen = s.ev?.k || 0; fan.dataset.k = ''; S = s; draw(); return done(s, null); }
      if (s.ev?.t === 'at' && s.ayik && s.players[s.ev.o].id === s.me && !s.ev.cards.some((c) => S.rack.some((x) => x.id === c.id && !atilan.has(x.id)))) seen = s.ev.k; // kendi attığım çift zaten uçtu
      queue.push(s); if (!busy) loop();
    },
    stop() { ver++; queue = []; busy = false; S = null; for (const k of document.querySelectorAll('.ucan')) k.remove(); },
  };
}
