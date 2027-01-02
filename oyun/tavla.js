// Tavla ekranı. Herkes kendi evini sağ altta görür. Pula dokununca gidebileceği yerler yanar; oynatan hep oyuncudur.
import { say, izinli, oyna } from './tavla-kural.js';
const SURE = 300, sakin = () => matchMedia('(prefers-reduced-motion:reduce)').matches, bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export function tavla({ board, side, el, button, send, ses, buzz, who, renkAd, toast }) {
  let S = null, sec = null, ver = 0, gorulen = 0, soruldu = 0, dongu = false, surukle = null;
  const ben = () => Math.max(0, S.players.findIndex((p) => p.id === S.me)), bende = () => S && S.phase === 'play' && S.turn === S.me && !soruldu && !dongu;
  /* tahta: her hanenin yeri kendi gözünden sayılır (0 sağ alt, 23 sağ üst) */
  const tb = el('div', 'tv'), H = [], ust = el('div', 'tv-top ust'), alt = el('div', 'tv-top alt'), orta = el('div', 'tv-orta'), kirU = el('div', 'tv-kir ust'), kirA = el('div', 'tv-kir alt'), zarS = el('div', 'tv-zarlar sol'), zarR = el('div', 'tv-zarlar sag');
  for (let r = 0; r < 24; r++) { const h = el('div', 'tv-h ' + (r < 12 ? 'alt' : 'ust') + (r % 2 ? ' tek' : '')), k = r < 12 ? 11 - r : r - 12; h.style.gridColumn = k < 6 ? k + 1 : k + 2; h._r = r; H[r] = h; tb.append(h); }
  kirU._r = kirA._r = 24; alt._r = -1;
  orta.append(zarS, zarR); tb.append(el('div', 'tv-bar'), kirU, kirA, orta, ust, alt); board.append(tb);
  const at = button('Zar at', 'btn green tv-at', () => iste({ t: 'zar' })), geri = button('Geri al', 'btn', () => iste({ t: 'geri' })), son = button('Bitir', 'btn green', () => iste({ t: 'bitir' })), iki = el('div', 'tv-iki');
  iki.append(geri, son); side.append(at, iki);
  function iste(o) { if (!bende() || !send({ ...o, n: S.n })) return; const t = soruldu = Date.now(); buzz(8); dugme(); setTimeout(() => { if (soruldu === t) { soruldu = 0; if (S) ciz(); } }, 7000); }

  const pul = (o) => el('i', 'pul ' + renkAd(S.players[o].id));
  const ZN = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const zar = (v, c = '') => { const d = el('div', 'zar ' + c); for (let i = 0; i < 9; i++) d.append(el('i', ZN[v].includes(i) ? 'n' : '')); d.setAttribute('aria-label', 'Zar: ' + v); return d; };
  const yol = () => { // seçili pulun gidebileceği yerler: hedef -> zarların sırası (iki zarı birden de kullanabilir)
    const m = new Map(); if (sec == null || !bende() || S.tv.asama !== 'oyna') return m;
    const o = ben(), ara = (g, f, kal, h) => { for (const [x, d] of izinli(g, o, kal)) { if (x !== f) continue; const t = Math.max(-1, f - d), y = [...h, [f, d]]; if (!m.has(t) || m.get(t).length > y.length) m.set(t, y); if (t >= 0) { const k = [...kal]; k.splice(k.indexOf(d), 1); ara(oyna(g, o, f, d).g, t, k, y); } } };
    ara(S.tv.g, sec, S.tv.kal, []); return m;
  };
  const diz = (kut, o, n, sinir = 5) => { kut.replaceChildren(...Array.from({ length: n }, (_, i) => { const p = pul(o); p.style.setProperty('--i', n > sinir ? (i * (sinir - 1)) / (n - 1) : i); if (i === n - 1 && n > sinir) p.textContent = n; return p; })); };
  function dugme() {
    const b = bende(), t = S.tv, a = S.phase === 'play' && t.asama !== 'oyna', l = b && !a ? izinli(t.g, ben(), t.kal) : [];
    at.hidden = !a; at.disabled = !b; at.textContent = S.turn === S.me ? 'Zar at' : 'Sıra: ' + who(S.turn);
    iki.hidden = S.phase !== 'play' || a; geri.disabled = !b || !t.gecmis; son.disabled = !b || l.length > 0; son.textContent = b && !t.gecmis && !l.length ? 'Oynayamıyorsun, sırayı ver' : 'Bitir'; iki.classList.toggle('yok', b && !t.gecmis && !l.length);
    return l;
  }
  function ciz() {
    const o = ben(), r = 1 - o, { g, zar: z, kal, asama, ilk, ev } = S.tv, l = dugme(), oynar = new Set(l.map((x) => x[0]));
    if (sec != null && !oynar.has(sec)) sec = null;
    const y = yol(), goster = S.ayar.goster;
    for (let i = 0; i < 24; i++) { const n = say(g, o, i); diz(H[i], n > 0 ? o : r, Math.abs(n)); isle(H[i], i); }
    diz(kirA, o, g.kir[o], 3); diz(kirU, r, g.kir[r], 3); isle(kirA, 24);
    function isle(k, i) { k.classList.toggle('sec', sec === i); k.classList.toggle('oynar', !!goster && sec == null && oynar.has(i)); k.classList.toggle('hedef', y.has(i)); k.classList.toggle('vur', y.has(i) && i >= 0 && i < 24 && say(g, o, i) === -1); }
    for (const [k, w] of [[alt, o], [ust, r]]) { k.replaceChildren(el('span', '', 'Toplanan'), ...Array.from({ length: g.top[w] }, () => el('i', renkAd(S.players[w].id))), el('b', '', g.top[w] + '/15')); }
    isle(alt, -1);
    zarS.replaceChildren(); zarR.replaceChildren();
    if (S.phase !== 'play') return;
    if (asama === 'ilk' || ev.t === 'ilk') { if (ilk[o]) zarR.append(zar(ilk[o], renkAd(S.players[o].id))); if (ilk[r]) zarS.append(zar(ilk[r], renkAd(S.players[r].id))); return; }
    const sira = S.players.findIndex((p) => p.id === S.turn), kutu = sira === o ? zarR : zarS, kalan = [...kal];
    if (z.length) kutu.append(...(z[0] === z[1] ? Array(4).fill(z[0]) : z).map((v) => { const i = kalan.indexOf(v); if (i >= 0) kalan.splice(i, 1); return zar(v, renkAd(S.turn) + (i < 0 ? ' bitti' : '')); }));
  }
  /* hareketler */
  const kutuOf = (o, r) => { const b = ben(); if (r === 24) return o === b ? kirA : kirU; if (r < 0) return o === b ? alt : ust; return H[o === b ? r : 23 - r]; };
  const sonPul = (k) => { const x = k.querySelectorAll('.pul'); return x[x.length - 1]; };
  async function uc(o, a, k) { // pulun kopyası bir yerden ötekine kayar
    const b = sonPul(k) || k, B = b.getBoundingClientRect(), w = H[0].clientWidth, p = pul(o); if (b !== k) b.style.visibility = 'hidden';
    p.classList.add('ucan'); p.style.width = p.style.height = w + 'px'; document.body.append(p);
    const yer = (R) => `translate(${R.x + R.width / 2 - w / 2}px,${R.y + R.height / 2 - w / 2}px)`;
    try { await p.animate([{ transform: yer(a) + ' scale(1)' }, { transform: yer(a) + ' scale(1.18)', offset: 0.15 }, { transform: yer(B) + ' scale(1.18)', offset: 0.85 }, { transform: yer(B) + ' scale(1)' }], { duration: SURE, easing: 'ease-in-out', fill: 'forwards' }).finished; } catch {}
    p.remove(); if (b !== k) b.style.visibility = '';
  }
  async function oynat(s, v) { // yeni durumu hareketle göster; v değişirse yarıda bırakılır
    const e = s.tv.ev;
    if (e.t === 'zar' || e.t === 'ilk') {
      ses('zar'); S = s; ciz();
      const ds = e.t === 'ilk' ? [...(e.o === ben() ? zarR : zarS).children] : [...zarS.children, ...zarR.children];
      if (!sakin()) { const g = ds.map((d) => d.cloneNode(true)); ds.forEach((d) => d.classList.add('don')); for (let i = 0; i < 5; i++) { ds.forEach((d) => d.replaceChildren(...zar(1 + Math.floor(Math.random() * 6)).children)); await bekle(95); if (v !== ver) return; } ds.forEach((d, i) => { d.replaceChildren(...g[i].children); d.classList.remove('don'); }); await bekle(150); }
      return;
    }
    if (e.t === 'tas' && !sakin()) {
      let g = S.tv.g; const taban = S;
      for (const [f, d, kir] of e.h) {
        const src = sonPul(kutuOf(e.o, f)) || kutuOf(e.o, f), A = src.getBoundingClientRect(), hedefK = kutuOf(e.o, f - d), kirK = kir ? sonPul(hedefK)?.getBoundingClientRect() : null;
        g = oyna(g, e.o, f, d).g; S = { ...taban, tv: { ...taban.tv, g, kal: [], zar: s.tv.zar } }; sec = null; ciz();
        await Promise.all([uc(e.o, A, hedefK), ...(kirK ? [uc(1 - e.o, kirK, kutuOf(1 - e.o, 24))] : [])]); ses(kir ? 'kir' : 'pul');
        if (kir) buzz(1 - e.o === ben() ? [50, 40, 50] : 20);
        if (v !== ver) return;
      }
    }
  }
  let sira = [];
  async function calistir(bitti) {
    dongu = true; const v = ver;
    while (sira.length) {
      const [s, old] = sira.shift(), e = s.tv.ev;
      if (S && e.k !== gorulen && !document.hidden && sira.length < 3 && old) await oynat(s, v);
      if (v !== ver) return;
      gorulen = e.k; S = s;
      dongu = sira.length > 0; ciz(); bitti(s, old);
    }
    dongu = false; ciz();
  }

  /* dokunma: pula dokun, sonra yere; ya da pulu sürükle. Tek yer varsa pula ikinci dokunuş da yeter */
  const bul = (x, y, ad) => { let iyi = null, m = 1e9; for (const k of ad) { const R = k.getBoundingClientRect(), dx = Math.max(R.left - x, 0, x - R.right), dy = Math.max(R.top - y, 0, y - R.bottom), d = dx + dy; if (d < m) { m = d; iyi = k; } } return m < 26 ? iyi : null; };
  const git = (t) => { const h = yol().get(t); if (h) { sec = null; iste({ t: 'oyna', h }); ciz(); } return !!h; };
  tb.addEventListener('pointerdown', (e) => {
    if (!bende() || S.tv.asama !== 'oyna' || surukle || e.button > 0) return;
    e.preventDefault();
    const y = yol(), hedef = sec == null ? null : bul(e.clientX, e.clientY, [...H, kirA, alt].filter((k) => y.has(k._r)));
    const l = new Set(izinli(S.tv.g, ben(), S.tv.kal).map((x) => x[0])), k = bul(e.clientX, e.clientY, [...H, kirA]), r = k?._r;
    if (hedef && (k === hedef || !l.has(r))) return void git(hedef._r);
    if (r == null || !l.has(r)) {
      if (k && (r === 24 ? S.tv.g.kir[ben()] : say(S.tv.g, ben(), r)) > 0) { buzz(30); toast(S.tv.g.kir[ben()] ? 'Önce kırık pulunu oyuna sok.' : S.tv.kal.length ? 'Bu pul bu zarla oynayamaz.' : 'Zarların bitti, Bitir\'e bas.'); }
      sec = null; return ciz();
    }
    const ayni = sec === r; sec = r; ses('piyon'); buzz(8); ciz();
    surukle = { id: e.pointerId, x: e.clientX, y: e.clientY, r, ayni, p: null }; try { tb.setPointerCapture(e.pointerId); } catch {}
  });
  tb.addEventListener('pointermove', (e) => {
    const d = surukle; if (!d || e.pointerId !== d.id) return;
    if (!d.p) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) return; const w = H[0].clientWidth; d.p = pul(ben()); d.p.classList.add('ucan'); d.p.style.width = d.p.style.height = w + 'px'; d.w = w; d.k = sonPul(d.r === 24 ? kirA : H[d.r]); if (d.k) d.k.style.opacity = 0.3; document.body.append(d.p); }
    d.p.style.transform = `translate(${e.clientX - d.w / 2}px,${e.clientY - d.w * (e.pointerType === 'mouse' ? 0.5 : 1.2)}px) scale(1.2)`; d.ex = e.clientX; d.ey = e.clientY - (e.pointerType === 'mouse' ? 0 : d.w * 0.6);
  });
  const birak = (e) => {
    const d = surukle; if (!d || e.pointerId !== d.id) return; surukle = null;
    if (d.p) { d.p.remove(); if (d.k) d.k.style.opacity = ''; if (e.type === 'pointerup' && bende()) { const y = yol(), k = bul(d.ex, d.ey, [...H, alt].filter((x) => y.has(x._r))); if (k) git(k._r); } return; }
    if (e.type !== 'pointerup' || !d.ayni) return;
    const y = yol(); if (y.size === 1) git([...y.keys()][0]); else { sec = null; ciz(); }
  };
  for (const t of ['pointerup', 'pointercancel']) tb.addEventListener(t, birak);

  return {
    kendi: true, // ekran hareket bitince güncellenir
    busy: () => dongu,
    show(s, old, bitti) {
      soruldu = 0;
      if (!old) { ver++; sira = []; dongu = false; sec = null; S = s; gorulen = s.tv.ev.k; ciz(); return bitti(s, null); }
      sira.push([s, old]); if (!dongu) calistir(bitti);
    },
    status(s) {
      const t = s.tv, b = s.turn === s.me;
      if (s.phase === 'over') return who(s.players[s.son.o].id) + (s.bitti ? ' oyunu kazandı!' : ' eli aldı!');
      if (t.asama === 'ilk') return t.ilk[0] && t.ilk[0] === t.ilk[1] && !(t.ev.t === 'ilk' && t.ev.o === 0) ? 'Eşit geldi, yeniden!' : b ? 'Büyük atan başlar, zar at!' : who(s.turn) + ' zar atacak';
      if (!b) return 'Sıra: ' + who(s.turn);
      if (t.asama === 'at') return t.ev.t === 'ilk' ? 'Sen başlıyorsun, zar at!' : 'Sıra sende, zar at!';
      const l = izinli(t.g, s.players.findIndex((p) => p.id === s.me), t.kal).length;
      return l ? (t.g.kir[s.players.findIndex((p) => p.id === s.me)] ? 'Kırık pulunu oyuna sok!' : 'Pulunu seç, oynat!') : t.gecmis ? 'Tamamsa Bitir\'e bas' : 'Oynayacak yer yok';
    },
    deger: (s, p) => p.score + ' / ' + (s.ayar?.hedef ?? ''),
    sonuc(s) { // el ve oyun sonu penceresi
      const k = s.players[s.son.o], b = k.id === s.me;
      return { k: 'tavla' + s.el + s.bitti, baslik: s.bitti ? (b ? 'Oyunu kazandın!' : k.name + ' oyunu kazandı!') : b ? 'Eli aldın!' : k.name + ' eli aldı!', alt: (s.son.mars ? 'Mars! ' : '') + '+' + s.son.puan + ' puan', yine: s.bitti ? 'Yeni oyun' : 'Sonraki el' };
    },
    stop() { ver++; sira = []; dongu = false; S = null; sec = null; soruldu = 0; surukle = null; },
  };
}
